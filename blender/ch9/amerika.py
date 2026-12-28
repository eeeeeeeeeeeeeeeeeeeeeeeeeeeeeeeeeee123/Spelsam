"""Level 9: tornado country. Old pick-up with cab, farmhouse, red barn, silo, water tower, trailer, petrol station, diner with a giant burger, storm shelter, cow, tractor."""
import bpy
from voertuig import *
from dieren import part, cut, paint_
from mensen import plat
from lib import fbm, setcol

SHOW = os.environ.get("SHOW")
WIT, ROOD = lambda: KL("e8e4d8", 0.75), lambda: KL("9a2a1e", 0.8)
SHING = lambda c="4a4644": mat("dak9_" + c, hexc(c), 0.95, tex="r_blok", uv=0.9)
BLIK = lambda c="b8babb": mat("blik9_" + c, hexc(c), 0.42, 0.7)


def pickup():
    """1950s pick-up, driver on the left; seat top at z = 0.72"""
    C = "2f6f6a"
    L, IN, Z = LAK(C), STOF("b89a6a", 7), ZW()
    L.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 1.0
    p = []
    rows = [[(w * math.sin(t), y - 0.06 * abs(math.sin(t)) ** 3, zs + (zt - zs) * math.cos(t) ** 0.6 + 0.012 * math.exp(-((t / 0.05) ** 2))) for t in np.linspace(-1.55, 1.55, 25)] for y, w, zt, zs in ((0.90, 0.660, 1.215, 1.00), (1.2, 0.655, 1.215, 0.99), (1.6, 0.63, 1.19, 0.94), (2.0, 0.58, 1.12, 0.86), (2.2, 0.51, 1.02, 0.72), (2.28, 0.42, 0.88, 0.60))]
    p.append(grid(rows, L, "kap"))
    p.append(tube([(0, y, z) for y, z in ((1.0, 1.232), (1.6, 1.208), (2.0, 1.140), (2.22, 1.02))], r=0.009, seg=6, n=5, m=CHR()))
    p.append(join([Sdf(0.02).cap((0, 1.98, 1.17), (0, 2.12, 1.20), 0.016, 0.024).cap((0, 2.0, 1.19), (0, 1.90, 1.235), 0.012, 0.005).mesh(0.006, CHR(), "beeld")]))
    for s in (-1, 1):
        rows = [[(s * (0.68 + w * math.sin(t)), y, h - 0.36 * (1 - math.cos(t))) for t in np.linspace(-1.35, 1.7, 13)] for y, h, w in ((0.80, 0.90, 0.14), (1.2, 1.00, 0.20), (1.6, 1.05, 0.22), (2.0, 1.01, 0.215), (2.25, 0.90, 0.17))]
        p.append(grid(rows, L, "spat"))
        p.append(lathe([(0.0, 0.03), (0.08, 0.015), (0.095, 0.0), (0.10, -0.02), (0.085, -0.06)], 24, CHR(), loc=(s * 0.70, 2.30, 0.86), rot=(-P / 2, 0, 0)))
        p.append(box((0.05, 1.36, 0.62), (s * 0.80, 0.16, 0.86), bv=0.015, m=L))
        p.append(box((0.012, 1.24, 0.46), (s * 0.770, 0.16, 0.84), bv=0.004, seg=1, m=IN))
        p.append(tube([(s * 0.785, 0.80, 1.18), (s * 0.785, -0.52, 1.18)], r=0.017, seg=8, n=1, m=CHR()))
        p.append(tube([(s * 0.745, 0.42, 1.02), (s * 0.715, 0.28, 1.00), (s * 0.745, 0.20, 1.02)], r=0.009, seg=8, n=5, m=CHR()))
        p.append(tube([(s * 0.765, 0.905, 1.17), (s * 0.745, 0.80, 1.32), (s * 0.690, 0.56, 1.70), (s * 0.64, 0.46, 1.755)], r=0.026, seg=8, n=6, m=L))
        p.append(tube([(s * 0.64, 0.46, 1.755), (s * 0.69, 0.1, 1.77), (s * 0.695, -0.55, 1.75)], r=0.028, seg=8, n=5, m=L))
        p.append(box((0.06, 0.13, 0.66), (s * 0.745, -0.53, 1.46), (0, s * -0.14, 0), bv=0.012, seg=1, m=L))
        # outside mirror
        p += [tube([(s * 0.80, 0.86, 1.18), (s * 0.95, 0.88, 1.30)], r=0.009, seg=6, n=2, m=CHR()), lathe([(0, 0.012), (0.072, 0.006), (0.078, -0.01), (0.05, -0.03)], 18, CHR(), loc=(s * 0.96, 0.87, 1.36), rot=(P / 2, 0, -s * 0.3))]
    p.append(tube([(-0.67, 0.515, 1.735), (0, 0.565, 1.745), (0.67, 0.515, 1.735)], r=0.026, seg=8, n=8, m=L))
    p.append(tube([(-0.76, 0.885, 1.19), (0, 0.99, 1.225), (0.76, 0.885, 1.19)], r=0.016, seg=8, n=8, m=RUB()))
    p.append(grid([[(x, y, z - 0.05 * (x / 0.68) ** 2) for x in np.linspace(-0.68, 0.68, 9)] for y, z in ((0.50, 1.755), (0.1, 1.800), (-0.3, 1.800), (-0.60, 1.75))], STOF("cfc0a0", 9), "hemel"))
    p.append(grid([[(x, y, z - 0.05 * (x / 0.70) ** 2 + 0.014) for x in np.linspace(-0.70, 0.70, 9)][::-1] for y, z in ((0.50, 1.755), (0.1, 1.800), (-0.3, 1.800), (-0.62, 1.75))], L, "dak"))
    # back of the cab with a window
    p += [box((1.42, 0.05, 0.56), (0, -0.60, 1.02), m=L), box((1.42, 0.05, 0.10), (0, -0.60, 1.72), m=L)]
    for x in (-0.36, 0.36):
        p.append(box((0.42, 0.13, 0.018), (x, 0.45, 1.700), (0.32, 0, 0), bv=0.007, m=STOF("b8a888", 9)))
    p.append(tube([(0, 0.53, 1.74), (0, 0.50, 1.69), (0, 0.485, 1.655)], r=0.007, seg=8, n=4, m=CHR()))
    p.append(box((0.285, 0.024, 0.082), (0, 0.480, 1.620), (0.10, 0, 0.20), bv=0.012, seg=3, m=CHR()))
    dr = [[(x, y - 0.03 * (1 - (x / 0.76) ** 2), z) for x in np.linspace(-0.765, 0.765, 13)] for y, z in ((0.92, 1.195), (0.74, 1.185), (0.67, 1.165), (0.645, 1.12), (0.655, 0.98), (0.71, 0.92), (0.82, 0.91))]
    p.append(grid(dr, L, "dash", smooth=50))
    p += [box((1.50, 0.26, 0.05), (0, 0.98, 1.155), m=RUB()), box((1.30, 0.20, 0.20), (0, 1.0, 1.06), m=RUB())]
    p.append(tube([(-0.74, 0.62, 1.142), (0, 0.592, 1.142), (0.74, 0.62, 1.142)], r=0.005, seg=6, n=6, m=CHR()))
    rot = (1.22, 0, 0)
    p1, nd = dial("needle_speed", 0.074, 160, 20, 2, (-0.40, 0.600, 1.150), rot, "km/h", face="f0e8d0", fmt=lambda v: str(v))
    for o in p1:
        for i, m in enumerate(o.data.materials):
            if m and m.name == "opdruk":
                o.data.materials[i] = KL("1a1a1a", 0.5)
    p += p1
    p.append(lathe([(0.079, 0.004), (0.090, 0.0), (0.096, -0.02), (0.094, -0.10)], 32, L, loc=(-0.40, 0.600, 1.148), rot=rot))
    # radio, glove box, knobs
    p += [box((0.26, 0.03, 0.085), (0.02, 0.606, 1.055), bv=0.008, seg=2, m=CHR()), box((0.20, 0.034, 0.03), (0.02, 0.604, 1.07), m=LICHT("ffd890", 0.9))] + [cyl(0.013, 0.03, (x, 0.585, 1.032), "y", seg=12, m=KL("1a1a1a", 0.4)) for x in (-0.075, 0.115)]
    p += [box((0.34, 0.02, 0.12), (0.46, 0.618, 1.05), bv=0.01, seg=1, m=L), cyl(0.010, 0.02, (0.46, 0.60, 1.09), "y", seg=10, m=CHR()), text("Stampede", 0.05, 0.003, CHR(), (0.46, 0.605, 1.045), (P / 2, 0, 0))]
    # a small cow with a wobbling head on the dashboard, a map, a coffee
    CW, CB = KL("f4f0e8", 0.5), KL("161414", 0.5)
    p += [cyl(0.026, 0.008, (0.10, 0.80, 1.203), seg=14, m=CB), Sdf(0.012).ell((0.10, 0.80, 1.250), (0.020, 0.032, 0.020)).ell((0.10, 0.765, 1.278), (0.016, 0.020, 0.017)).mesh(0.0045, CW, "koetje")] + [cyl(0.005, 0.03, (0.10 + a, 0.80 + b, 1.222), seg=6, m=CW) for a in (-0.012, 0.012) for b in (-0.018, 0.018)] + [sphere(0.012, (0.112, 0.81, 1.258), (0.8, 1.1, 0.9), seg=8, rings=6, m=CB), sphere(0.011, (0.09, 0.79, 1.262), (0.8, 1.1, 0.9), seg=8, rings=6, m=CB)]
    p += [box((0.30, 0.17, 0.006), (0.46, 0.79, 1.200), (0.03, 0, 0.18), m=KL("d8d0b0", 0.8)), tube([(0.36, 0.76, 1.206), (0.45, 0.80, 1.206), (0.50, 0.77, 1.206), (0.58, 0.83, 1.206)], r=0.003, seg=4, n=2, m=KL("c03a2a"))]
    p += [tube([(0.02, 0.60, 0.42), (0.02, 0.44, 0.74), (0.0, 0.40, 0.86)], r=0.009, seg=8, n=5, m=CHR()), sphere(0.030, (0.0, 0.40, 0.885), seg=16, rings=10, m=Z)]
    p += [box((1.44, 0.54, 0.18), (0, -0.14, 0.63), bv=0.05, m=IN), box((1.44, 0.14, 0.62), (0, -0.47, 0.98), (-0.14, 0, 0), bv=0.05, m=IN), box((1.5, 1.7, 0.02), (0, 0.1, 0.40), m=RUB()), box((1.5, 0.03, 0.7), (0, 0.94, 0.75), m=RUB())]
    lg = Sdf(0.03)
    for x in (-0.10, 0.10):
        lg.cap((-0.40 + x, -0.16, 0.78), (-0.40 + x * 1.5, 0.34, 0.86), 0.084, 0.066).cap((-0.40 + x * 1.5, 0.34, 0.86), (-0.40 + x * 1.3, 0.64, 0.50), 0.063, 0.05)
    b = lg.mesh(0.015, STOF("4a5a78", 16), "benen", noise=folds([(-0.55, 0.34, 0.86), (-0.25, 0.34, 0.86)], 0.007))
    decimate(b, 0.4)
    boxuv(b)
    p.append(b)
    a = join(p, "pickup")
    w = stuurwiel("pickup_stuur", R_=0.215, rim="1c1a18", hub="2f6f6a", mouw="a8803a")
    w.location = (-0.40, 0.395, 1.075)
    w.rotation_euler = (0.98, 0, 0)
    m = glasvlak("pickup_spiegel", 0.270, 0.070, (0, 0.4655, 1.620), (0.10, 0, 0.20))
    bake_ao([a], dist=0.22, samples=16, strength=0.85, spread=False)
    # the bed behind you: only the mirror sees it
    H = HOUT("8a6a44")
    q = [box((1.56, 2.2, 0.06), (0, -1.75, 0.80), m=H)] + [box((0.07, 2.2, 0.46), (s * 0.80, -1.75, 1.04), bv=0.02, seg=1, m=L) for s in (-1, 1)] + [box((1.62, 0.07, 0.46), (0, y, 1.04), bv=0.02, seg=1, m=L) for y in (-0.68, -2.84)] + [tube([(s * 0.80, -0.7, 1.28), (s * 0.80, -2.85, 1.28)], r=0.03, seg=8, n=1, m=L) for s in (-1, 1)]
    bak = join(q, "pickup_bak")
    return [a, w, nd, m, bak]


def planken(p, x0, x1, y, z0, z1, m, step=0.24, ax="x"):
    """horizontal boards on a wall"""
    z = z0
    while z < z1:
        p.append(box((x1 - x0, 0.03, 0.02) if ax == "x" else (0.03, x1 - x0, 0.02), ((x0 + x1) / 2, y, z) if ax == "x" else (y, (x0 + x1) / 2, z), m=m))
        z += step


def zadel(w, d, z0, z1, m, over=0.5, t=0.16):
    """gable roof, ridge along y"""
    v = []
    for y in (-d / 2 - over, d / 2 + over):
        for dz in (0, -t):
            k = over * (z1 - z0) / (w / 2)
            v += [(-w / 2 - over, y, z0 - k + dz), (0, y, z1 + dz), (w / 2 + over, y, z0 - k + dz)]
    f = [(0, 1, 7, 6), (1, 2, 8, 7), (3, 9, 10, 4), (4, 10, 11, 5), (0, 3, 4, 1), (1, 4, 5, 2), (6, 7, 10, 9), (7, 8, 11, 10), (0, 6, 9, 3), (2, 5, 11, 8)]
    o = mesh("zadel", v, f, m, smooth=False)
    recalc(o)
    boxuv(o)
    return o


def boerderij():
    W, G_ = WIT(), KL("1a2024", 0.2)
    q = Q()
    p = [box((9, 8, 6.2), (0, 0, 3.4), m=W), box((9.3, 8.3, 0.7), (0, 0, 0.25), m=KL("7a766e", 0.95)), extrude([(-4.5, 0), (4.5, 0), (0, 3.0)], 8, W, loc=(0, 0, 6.5), rot=(P / 2, 0, 0)), zadel(9, 8, 6.5, 9.5, SHING())]
    planken(p, -4.5, 4.5, -4.01, 0.8, 6.4, KL("c8c4b8", 0.8), 0.33)
    planken(p, -4, 4, -4.51, 0.8, 6.4, KL("c8c4b8", 0.8), 0.33, "y")
    planken(p, -4, 4, 4.51, 0.8, 6.4, KL("c8c4b8", 0.8), 0.33, "y")
    for x in (-3, 0, 3):
        for z in (1.4, 4.2):
            if x == 0 and z < 2:
                q.wall(KL("3a5a4a"), x, -4, 0.65, 1.1, 2.3, 0, 0.05)
                continue
            for sg in (0, 1):
                q.wall(KL("3a5a4a"), x, -4 if sg == 0 else 4, z - 0.1, 1.9, 1.75, sg, 0.03)
                q.wall(W, x, -4 if sg == 0 else 4, z - 0.06, 1.2, 1.65, sg, 0.045)
                q.wall(G_, x, -4 if sg == 0 else 4, z, 1.02, 1.5, sg, 0.06)
    for side, x in ((2, 4.5), (3, -4.5)):
        for y in (-2, 2):
            for z in (1.4, 4.2):
                q.wall(W, y, x, z - 0.06, 1.2, 1.65, side, 0.045)
                q.wall(G_, y, x, z, 1.02, 1.5, side, 0.06)
    p += q.obs()
    # porch
    p += [box((9, 2.4, 0.2), (0, -5.2, 0.6), m=HOUT("9a8a74")), box((9.4, 2.7, 0.14), (0, -5.25, 3.25), (0.10, 0, 0), m=SHING()), box((2, 0.7, 0.3), (0, -6.6, 0.25), m=HOUT("9a8a74"))] + [box((0.16, 0.16, 2.6), (x, -6.2, 1.9), m=W) for x in (-4.3, -1.5, 1.5, 4.3)] + [box((2.8, 0.06, 0.08), (s * 2.9, -6.2, z), m=W) for s in (-1, 1) for z in (1.1, 1.5)]
    p += [box((0.9, 0.9, 2.2), (2.4, 1, 9.0), m=mat("steen9", hexc("9a5a48"), 0.95, tex="z_baksteen", uv=0.6))]
    return join(p, "boerderij")


def schuur():
    R_, W = ROOD(), WIT()
    pr = [(-6, 0), (6, 0), (6, 5), (4.2, 8.2), (0, 10), (-4.2, 8.2), (-6, 5)]
    p = [extrude(pr, 16, R_, loc=(0, 0, 0), rot=(P / 2, 0, 0))]
    for s in (-1, 1):
        for (x0, z0), (x1, z1) in (((6.35, 4.65), (4.3, 8.3)), ((4.3, 8.3), (0, 10.14))):
            a, l = math.atan2(z1 - z0, x1 - x0), math.hypot(x1 - x0, z1 - z0)
            p.append(box((l + 0.1, 17.2, 0.14), (s * (x0 + x1) / 2, 0, (z0 + z1) / 2 + 0.06), (0, -a if s > 0 else a, 0), m=BLIK("8a8e90")))
            for y in (-8.06, 8.06):
                p.append(box((l, 0.12, 0.26), (s * (x0 + x1) / 2, y, (z0 + z1) / 2 - 0.12), (0, -a if s > 0 else a, 0), m=W))
        for k in range(20):
            p.append(box((0.04, 0.05, 4.9), (s * 6.01, -7.6 + k * 0.8, 2.5), m=KL("7a2016", 0.85)))
    for y, s in ((-8.03, -1), (8.03, 1)):
        for x in np.arange(-5.6, 5.7, 0.8):
            p.append(box((0.05, 0.04, 5.0 + 3.6 * max(0, 1 - abs(x) / 5.2)), (x, y, 2.5 + 1.8 * max(0, 1 - abs(x) / 5.2)), m=KL("7a2016", 0.85)))
        for d in (-1, 1):
            c = d * 1.45
            p += [box((2.7, 0.08, 4.0), (c, y + s * 0.04, 2.05), m=KL("862418", 0.8))] + [box((0.2, 0.06, 4.0), (c + e * 1.28, y + s * 0.10, 2.05), m=W) for e in (-1, 1)] + [box((2.7, 0.06, 0.2), (c, y + s * 0.10, z), m=W) for z in (0.15, 2.05, 3.95)] + [box((0.16, 0.05, math.hypot(2.5, 1.8)), (c, y + s * 0.09, z), (0, e * math.atan2(2.5, 1.8), 0), m=W) for z, e in ((1.1, 1), (3.0, -1))]
        p += [box((1.7, 0.06, 1.7), (0, y + s * 0.02, 6.9), m=W), box((1.4, 0.08, 1.4), (0, y + s * 0.03, 6.9), m=KL("1a1412"))]
    return join(p, "schuur")


def dingen():
    o = []
    B = BLIK()
    p = [cyl(2.2, 11, (0, 0, 5.5), seg=26, m=B), lathe([(2.3, 0), (2.0, 0.9), (1.2, 1.6), (0, 1.95)], 26, BLIK("9a9ea0"), loc=(0, 0, 11))] + [cyl(2.24, 0.06, (0, 0, 0.8 + i * 1.1), seg=26, m=BLIK("8a8e90")) for i in range(10)] + [box((0.05, 0.05, 10), (-0.25 + 0.5 * k, -2.32, 5.5), m=B) for k in (0, 1)] + [box((0.5, 0.04, 0.04), (0, -2.32, 0.6 + i * 0.6), m=B) for i in range(17)]
    o.append(join(p, "silo"))
    # water tower
    BL = KL("a8c0c8", 0.5)
    p = [cyl(3.4, 4.6, (0, 0, 19), seg=30, m=BL), lathe([(3.7, 0), (2.4, 1.3), (0, 2.1)], 30, KL("8a3a2a", 0.6), loc=(0, 0, 21.3)), lathe([(0.4, -1.7), (2.4, -0.9), (3.4, 0)], 30, BL, loc=(0, 0, 16.7)), cyl(0.35, 15.5, (0, 0, 7.7), seg=12, m=BL), cyl(3.9, 0.12, (0, 0, 16.75), seg=30, m=BLIK("7a7e80"))]
    for a in range(4):
        x, y = math.cos(P / 4 + a * P / 2), math.sin(P / 4 + a * P / 2)
        p.append(tube([(4.4 * x, 4.4 * y, 0), (2.9 * x, 2.9 * y, 16.8)], r=0.17, seg=8, n=1, m=BL))
        x2, y2 = math.cos(P / 4 + (a + 1) * P / 2), math.sin(P / 4 + (a + 1) * P / 2)
        for z0, z1 in ((0.5, 5.8), (5.8, 11.2), (11.2, 16.4)):
            k0, k1 = 4.4 - 1.5 * z0 / 16.8, 4.4 - 1.5 * z1 / 16.8
            p += [tube([(k0 * x, k0 * y, z0), (k1 * x2, k1 * y2, z1)], r=0.04, seg=5, n=1, m=BL), tube([(k0 * x2, k0 * y2, z0), (k1 * x, k1 * y, z1)], r=0.04, seg=5, n=1, m=BL), tube([(k1 * x, k1 * y, z1), (k1 * x2, k1 * y2, z1)], r=0.07, seg=5, n=1, m=BL)]
    t = text("LITTLE TOWN", 1.15, 0.02, KL("1e3a6a"), (0, 0, 0), (P / 2, 0, 0))
    co = getco(t)
    a = co[:, 0] / 3.45
    setco(t, np.stack([(3.43 - co[:, 1]) * np.sin(a), -(3.43 - co[:, 1]) * np.cos(a), co[:, 2] + 18.9], 1))
    p.append(t)
    o.append(join(p, "watertoren"))
    # mobile home
    W = KL("d8dcd8", 0.5)
    q, p = Q(), [box((10, 3.2, 2.7), (0, 0, 2.0), bv=0.18, seg=2, m=W), box((10.02, 3.22, 0.5), (0, 0, 1.35), m=KL("3a8a8a", 0.5)), box((9.6, 2.9, 0.5), (0, 0, 0.45), m=KL("5a5650", 0.95)), box((1.3, 0.9, 0.5), (1.0, -2.05, 0.3), m=HOUT("8a6a4a"))]
    q.wall(KL("8a4a2a"), 1.0, -1.6, 0.75, 0.9, 2.05, 0, 0.04)
    for x in (-3.6, -1.4, 3.4):
        q.wall(KL("f0f0ec"), x, -1.6, 1.75, 1.4, 1.0, 0, 0.03)
        q.wall(KL("1a2024", 0.2), x, -1.6, 1.83, 1.24, 0.84, 0, 0.05)
    p += q.obs() + [box((2.6, 1.7, 0.05), (1.0, -2.4, 3.05), (0.22, 0, 0), m=KL("c84a3a"))] + [cyl(0.03, 2.8, (x, -3.1, 1.4), seg=6, m=BLIK()) for x in (-0.2, 2.2)]
    p += [box((0.5, 0.5, 0.06), (-2.6 + i * 0.9, -3.4, 0.45), m=KL("e87ab0")) for i in range(1)] + [cyl(0.02, 0.9, (-2.0 - i * 1.0, -3.6, 0.45), seg=5, m=BLIK()) for i in range(2)] + [Sdf(0.05).ell((-2.0 - i * 1.0, -3.6, 1.0), (0.12, 0.26, 0.17)).path([(-2.0 - i * 1.0, -3.8, 1.05), (-2.0 - i * 1.0, -3.98, 1.35), (-2.0 - i * 1.0, -4.08, 1.42), (-2.0 - i * 1.0, -4.16, 1.30)], [0.05, 0.035, 0.05, 0.015]).mesh(0.04, KL("f078a8", 0.6), "flamingo") for i in range(2)]
    o.append(join(p, "caravan"))
    # petrol station
    q, p = Q(), [box((8, 5, 3.4), (0, 4, 1.7), m=WIT()), box((8.4, 5.4, 0.4), (0, 4, 3.5), m=ROOD()), box((9, 6, 0.45), (0, -2.6, 4.6), m=WIT()), box((9.05, 6.05, 0.2), (0, -2.6, 4.55), m=ROOD()), box((6, 1.4, 0.2), (0, -2.6, 0.1), m=KL("a8a49a", 0.95))] + [cyl(0.14, 4.4, (x, -2.6, 2.3), seg=10, m=WIT()) for x in (-3, 3)]
    q.wall(KL("1a2024", 0.15), -2, 1.5, 0.9, 3.2, 1.7, 0, 0.04)
    q.wall(KL("2a5a8a"), 1.6, 1.5, 0.1, 1.1, 2.3, 0, 0.04)
    p += q.obs()
    for x in (-1.2, 1.2):
        p += [box((0.7, 0.5, 1.5), (x, -2.6, 0.95), bv=0.06, seg=2, m=ROOD()), box((0.5, 0.52, 0.4), (x, -2.6, 1.35), m=WIT()), cyl(0.28, 0.14, (x, -2.6, 1.98), "y", seg=20, m=LICHT("fff4d8", 0.6)), tube([(x + 0.36, -2.6, 1.2), (x + 0.6, -2.6, 0.5), (x + 0.42, -2.75, 1.0)], r=0.025, seg=6, n=5, m=ZW())]
    p += [text("GAS", 0.9, 0.05, ROOD(), (0, -5.66, 4.62), (P / 2, 0, 0)), text("SNACKS", 0.42, 0.04, KL("2a5a8a"), (-2, 1.42, 2.95), (P / 2, 0, 0))]
    o.append(join(p, "tankstation"))
    # diner
    CR, TU, RD = BLIK("c8ccce"), KL("3aa8a0", 0.4), KL("c8241a", 0.4)
    q, p = Q(), [box((14, 6.4, 0.5), (0, 0, 0.25), m=KL("8a867c", 0.95)), box((13.6, 6, 3.0), (0, 0, 2.0), bv=0.5, seg=4, m=CR), box((13.9, 6.3, 0.35), (0, 0, 3.6), bv=0.15, seg=2, m=RD), box((13.75, 6.15, 0.22), (0, 0, 1.35), bv=0.08, seg=1, m=TU), box((13.75, 6.15, 0.22), (0, 0, 0.85), bv=0.08, seg=1, m=RD)]
    for x in (-5.2, -3.1, 3.1, 5.2):
        q.wall(LICHT("ffdf9a", 1.3), x, -3, 1.65, 1.8, 1.3, 0, 0.03)
        p.append(box((0.08, 0.08, 1.35), (x, -3.05, 2.3), m=CR))
    q.wall(KL("7a1a14"), 0, -3, 0.5, 1.9, 2.5, 0, 0.05)
    q.wall(LICHT("ffdf9a", 1.1), 0, -3, 0.7, 1.5, 2.1, 0, 0.07)
    p += q.obs() + [box((2.6, 1.2, 0.25), (0, -3.6, 0.15), m=KL("8a867c", 0.95)), box((9, 0.25, 1.35), (0, -2.9, 4.5), bv=0.06, seg=1, m=KL("1e2a44", 0.5)), text("BIG JOE'S DINER", 0.95, 0.06, LICHT("ff5a48", 2.2), (0, -3.05, 4.32), (P / 2, 0, 0))]
    # giant burger on the roof
    x, z = 0, 5.6
    BU, SL, VL, KA = KL("c8843a", 0.5), KL("5aa03a", 0.6), KL("5a2e1a", 0.8), KL("f4b82a", 0.45)
    p += [cyl(0.2, 1.2, (x, 0.4, 4.4), seg=8, m=CR), lathe([(0, 0), (1.5, 0.02), (1.72, 0.25), (1.7, 0.5), (0, 0.5)], 30, BU, loc=(x, 0.4, z - 0.6)), lathe([(0, 0), (1.75, 0), (1.82, 0.18), (1.75, 0.36), (0, 0.36)], 30, VL, loc=(x, 0.4, z - 0.1)), box((2.75, 2.75, 0.08), (x, 0.4, z + 0.30), (0, 0, 0.6), m=KA)]
    p += [mesh("sla", [((1.55 + 0.35 * (k % 2)) * math.cos(a), 0.4 + (1.55 + 0.35 * (k % 2)) * math.sin(a), z + 0.38 + 0.12 * ((k // 2) % 2)) for k, a in enumerate(np.linspace(0, 2 * P, 33)[:-1])] + [(0, 0.4, z + 0.45)], [(k, (k + 1) % 32, 32) for k in range(32)], SL, smooth=False), lathe([(1.7, 0.0), (1.78, 0.2), (1.55, 0.75), (0.95, 1.12), (0, 1.28)], 30, BU, loc=(x, 0.4, z + 0.42))]
    r = np.random.default_rng(2)
    p += [sphere(0.075, (x + 1.35 * math.cos(a) * k, 0.4 + 1.35 * math.sin(a) * k, z + 0.42 + 1.30 * math.sqrt(max(0, 1 - (0.93 * k * 1.35 / 1.55) ** 2)) * 0.98), (1, 1, 0.6), seg=6, rings=4, m=KL("f0e4c0")) for a, k in zip(r.uniform(0, 2 * P, 34), np.sqrt(r.uniform(0, 0.8, 34)))]
    o.append(join(p, "diner"))
    # storm shelter: grassy mound, concrete front, steel doors
    BT = mat("beton9", hexc("a8a49a"), 0.95, tex="concrete", uv=0.4)
    v, f = [], []
    for j in range(9):
        t = j / 8 * P / 2
        for i in range(25):
            a = P * i / 24
            v.append((5.4 * math.cos(a) * math.cos(t), -1.5 + 6.5 * math.sin(a) * math.cos(t), 2.7 * math.sin(t) ** 0.8))
    f = [(j * 25 + i, j * 25 + i + 1, (j + 1) * 25 + i + 1, (j + 1) * 25 + i) for j in range(8) for i in range(24)]
    mo = mesh("bult", v, f, mat("gras9", hexc("7a7a3a"), 0.95, tex="grass", uv=0.35))
    boxuv(mo)
    p = [mo, box((6.0, 0.5, 2.9), (0, -1.6, 1.35), m=BT), box((11, 0.45, 1.3), (0, -1.55, 0.6), m=BT), box((2.9, 0.1, 2.3), (0, -1.86, 1.15), m=KL("1a1412", 0.95))] + [box((3.9, 0.12, 0.8), (0, -1.95, 2.95), bv=0.02, seg=1, m=KL("f0c020", 0.6)), text("SCHUILKELDER", 0.42, 0.02, KL("141414"), (0, -2.03, 2.82), (P / 2, 0, 0))]
    o.append(join(p, "kelder"))
    ar = [(5.6 * math.cos(a), 2.95 * math.sin(a) ** 0.8) for a in np.linspace(0.001, P - 0.001, 21)]
    o[-1] = join([o[-1], extrude(ar, 0.4, BT, loc=(0, -1.5, 0), rot=(P / 2, 0, 0))], "kelder")
    # the doorway seen from inside
    d = [box((5.2, 0.5, 9.2), (s * 4.0, 0, 3.0), m=BT) for s in (-1, 1)] + [box((13.2, 0.5, 5.0), (0, 0, 4.8), m=BT), box((9.2, 0.5, 1.2), (0, 0, -0.6), m=BT), box((9, 5, 0.1), (0, -2.0, 0.0), m=BT)]
    o.append(join(d, "poort"))
    for s, n in ((-1, "L"), (1, "R")):
        d = [box((1.4, 0.08, 2.2), (-s * 0.7, 0, 1.1), m=KL("4a5a4a", 0.55)), tube([(-s * 1.15, -0.05, 0.9), (-s * 1.15, -0.14, 1.1), (-s * 1.15, -0.05, 1.3)], r=0.022, seg=6, n=3, m=BLIK())] + [box((1.3, 0.1, 0.09), (-s * 0.7, -0.01, z), m=KL("3a463a", 0.55)) for z in (0.3, 1.1, 1.9)]
        q_ = join(d, "kelderdeur" + n)
        o.append(q_)
    # loose things
    H, H2 = HOUT("9a8a74"), HOUT("6a543c")
    o.append(join([box((0.12, 0.12, 1.35), (x, 0, 0.6), m=H) for x in (-1.45, 1.45)] + [box((3.0, 0.05, 0.14), (0, -0.07, z), (0, r.uniform(-0.02, 0.02), 0), m=H) for z in (0.45, 0.8, 1.15)], "hek"))
    p = [cyl(0.15, 9.4, (0, 0, 4.6), seg=9, r2=0.11, m=H2), box((2.4, 0.12, 0.14), (0, -0.12, 8.7), m=H2)] + [cyl(0.05, 0.16, (x, -0.12, 8.85), seg=8, m=KL("4a7a6a", 0.2)) for x in (-1.1, 0, 1.1)]
    o.append(join(p, "stroompaal"))
    HO = mat("hooi9", hexc("c8a85a"), 0.95, tex="z_stoppel", uv=1.4)
    b = lathe([(0, 0.62), (0.70, 0.62), (0.78, 0.52), (0.78, -0.52), (0.70, -0.62), (0, -0.62)], 24, HO, rot=(0, P / 2, 0))
    boxuv(b)
    o.append(join([b] + [tube([((-0.62 if s < 0 else 0.63), 0.1 * k * math.cos(k), 0.1 * k * math.sin(k)) for k in np.linspace(0, 6.5, 24)], r=0.012, seg=4, n=1, m=KL("9a7a3a", 0.95)) for s in (-1, 1)], "hooibaal"))
    # tractor
    RT, GR = LAK("b82a1a", 0.4), KL("3a3a3a", 0.6)
    w1, w2 = wiel("a", 0.82, 0.42, "e8c030", 16), wiel("b", 0.42, 0.24, "e8c030", 12)
    p = [box((0.62, 1.7, 0.62), (0, 0.75, 1.10), bv=0.08, seg=2, m=RT), box((0.5, 0.06, 0.5), (0, 1.62, 1.08), m=GR), box((0.4, 2.6, 0.35), (0, 0.3, 0.7), m=GR), cyl(0.045, 0.9, (0.18, 0.9, 1.8), seg=8, m=GR), box((0.5, 0.45, 0.10), (0, -0.75, 1.25), bv=0.03, seg=1, m=ZW()), tube([(0.19 * math.cos(a), -0.28 + 0.06 * math.sin(a), 1.62 + 0.18 * math.sin(a)) for a in np.linspace(0, 2 * P, 15)], r=0.015, seg=5, n=1, m=ZW())] + [loft([[(s * 0.45, -0.75 + 0.95 * math.cos(a), 0.82 + 0.95 * math.sin(a)), (s * 0.95, -0.75 + 0.95 * math.cos(a), 0.82 + 0.95 * math.sin(a))] for a in np.linspace(0.3, 2.9, 9)], RT, "spat", closed=False, caps=False) for s in (-1, 1)]
    for s in (-1, 1):
        for w_, x, y, z in ((w1, 0.72, -0.75, 0.82), (w2, 0.62, 1.45, 0.42)):
            c = w_.copy()
            c.data = w_.data.copy()
            bpy.context.collection.objects.link(c)
            setco(c, getco(c) + np.array((s * x, y, z)))
            p.append(c)
    o.append(join(p, "tractor"))
    for w_ in (w1, w2):
        bpy.data.objects.remove(w_)
    # farm wind pump, wheel loose
    p = [tube([(sx * 1.1, sy * 1.1, 0), (sx * 0.2, sy * 0.2, 9.5)], r=0.05, seg=5, n=1, m=BLIK()) for sx in (-1, 1) for sy in (-1, 1)] + [tube([(sx * k, -k, z), (-sx * k * 0.7, -k * 0.7, z + 2.6)], r=0.025, seg=4, n=1, m=BLIK()) for sx in (-1, 1) for z, k in ((0.3, 1.07), (3.3, 0.79), (6.3, 0.5))] + [box((0.04, 1.3, 0.8), (0, 1.5, 9.9), m=ROOD()), cyl(0.05, 1.7, (0, 0.5, 9.9), "y", seg=6, m=BLIK())]
    o.append(join(p, "windmolen"))
    p = [cyl(0.12, 0.2, (0, 0, 0), "y", seg=10, m=BLIK())]
    for k in range(16):
        a = 2 * P * k / 16
        b = box((0.30, 0.02, 0.95), (0, 0, 0.92), (0, 0, 0.5), m=BLIK("d0d2d2"))
        co = getco(b)
        c_, s_ = math.cos(a), math.sin(a)
        setco(b, np.stack([co[:, 0] * c_ + co[:, 2] * s_, co[:, 1], -co[:, 0] * s_ + co[:, 2] * c_], 1))
        p.append(b)
    o.append(join(p, "molenrad"))
    p = [box((0.2, 0.2, 3.0), (x, 0, 1.3), m=H2) for x in (-2.2, 2.2)] + [box((5.4, 0.12, 2.2), (0, -0.12, 2.5), m=WIT()), box((5.2, 0.13, 2.0), (0, -0.13, 2.5), m=KL("2a5a3a", 0.6)), text("WELCOME TO", 0.36, 0.02, WIT(), (0, -0.21, 3.05), (P / 2, 0, 0)), text("LITTLE TOWN", 0.66, 0.02, KL("f8d85a"), (0, -0.21, 2.40), (P / 2, 0, 0)), text("INWONERS: 7", 0.34, 0.02, WIT(), (0, -0.21, 1.80), (P / 2, 0, 0))]
    o.append(join(p, "welkom"))
    b = [box((3.4, 0.18, 0.04), (0, 0, 0), m=HOUT("a89a84"))]
    o.append(join(b, "plank"))
    p = [lathe([(0, 0), (0.055, 0.002), (0.062, 0.016), (0, 0.018)], 16, KL("c8843a", 0.5)), lathe([(0, 0), (0.066, 0), (0.066, 0.014), (0, 0.014)], 14, KL("5a2e1a", 0.8), loc=(0, 0, 0.018)), lathe([(0, 0), (0.072, 0.002), (0, 0.006)], 10, KL("5aa03a", 0.6), loc=(0, 0, 0.032)), lathe([(0.064, 0), (0.062, 0.018), (0.035, 0.040), (0, 0.046)], 16, KL("c8843a", 0.5), loc=(0, 0, 0.036))]
    o.append(join(p, "burger"))
    return o


def mais_laag():
    """the same clump of maize for further away: few triangles"""
    from flora import vmat, collect, custom_normals
    r = np.random.default_rng(6)
    parts, cc = [], []
    for i in range(6):
        x, y, H = (i % 3 - 1) * 0.36 + r.normal(0, 0.06), (i // 3 - 0.5) * 0.55 + r.normal(0, 0.06), r.uniform(1.9, 2.4)
        o = np.array((x, y, 0))
        a0 = r.uniform(0, 6)
        parts.append((np.array([(-0.03, 0, 0), (0.03, 0, 0), (0, 0, H + 0.2)]) + o, [(0, 1, 2)]))
        cc.append(np.array([hexc("4a5a24"), hexc("4a5a24"), hexc("c8a860")]))
        for j in range(5):
            a, z = a0 + j * 2.6, 0.45 + j * 0.34
            d = np.array((math.cos(a), math.sin(a), 0)) * r.uniform(0.38, 0.55)
            q = np.array((-d[1], d[0], 0)) * 0.17
            up = np.array((0, 0, 1))
            parts.append((np.array([o + z * up, o + d * 0.55 - q + (z + 0.24) * up, o + d * 0.55 + q + (z + 0.24) * up, o + d * 1.1 + (z - 0.02) * up]), [(0, 1, 2), (1, 3, 2)]))
            g = r.random()
            c = np.array(hexc("4f7426")) * (1 - g) + np.array(hexc("93a64a")) * g
            cc.append(np.array([c * k * (0.6 + 0.4 * j / 4) for k in (0.55, 0.9, 0.9, 1.1)]))
    ob = collect(parts, vmat("spriet", 0.7), "mais_laag", cc)
    custom_normals(ob, getco(ob) * (0.5, 0.5, 0) + (0, 0, 0.9))
    boxuv(ob)
    return ob


def koe():
    W = KL("fffff2", 0.85)
    b = Sdf(0.12).ell((0, 0, 1.02), (0.34, 0.74, 0.37)).ell((0, -0.52, 1.06), (0.32, 0.34, 0.33)).cap((0, 0.60, 1.16), (0, 0.96, 1.36), 0.21, 0.14).cap((0, 1.00, 1.40), (0, 1.36, 1.12), 0.145, 0.095, k=0.05).ell((0, -0.48, 0.66), (0.15, 0.18, 0.13), k=0.05)
    for s in (-1, 1):
        b.cap((s * 0.12, 0.98, 1.44), (s * 0.34, 0.93, 1.40), 0.05, 0.03, k=0.03).cap((s * 0.08, 0.95, 1.50), (s * 0.15, 0.95, 1.66), 0.026, 0.012, k=0.02)
    o = b.mesh(0.034, W, "lijf")

    def vl(co):
        x, y, z = co.T
        n = fbm(y * 1.7 + 0.4 * np.sign(x), z * 1.9 + x * 0.8, 3, 11)
        z_ = np.clip((n - 0.50) * 26, 0, 1) * (y < 1.26)
        c = np.array((0.90, 0.88, 0.83)) * (1 - z_)[:, None] + np.array((0.018, 0.016, 0.016)) * z_[:, None]
        rz = ((y > 1.30) | ((z < 0.72) & (np.abs(y + 0.48) < 0.24)))[:, None]
        return np.where(rz, np.array((0.72, 0.38, 0.36)), c)
    paint_(o, vl)
    cut(o, 3200)
    ex = [sphere(0.027, (s * 0.125, 1.15, 1.38), seg=7, rings=5, m=KL("0a0806", 0.2)) for s in (-1, 1)] + [tube([(0, -0.84, 1.2), (0, -0.96, 0.9), (0.05, -0.94, 0.5)], r=[0.03, 0.018, 0.05], seg=6, n=3, m=KL("1a1614"))]
    L = lambda co: np.where((co[:, 2] > 0.62) & (np.sin(co[:, 1] * 9) > 0), 0.05, 0.88)[:, None] * np.ones(3)
    return [join([o] + ex, "koe9")] + vier("koe9", W, L, [("LV", -0.17, 0.48, 0.92), ("RV", 0.17, 0.48, 0.92), ("LA", -0.17, -0.56, 0.95), ("RA", 0.17, -0.56, 0.95)], 0.075)


if __name__ == "__main__":
    from kenia import vier
    reset()
    a = [boerderij(), schuur()] + dingen()
    bake_ao(a, dist=0.8, samples=8, strength=0.75)
    a += pickup()
    g = koe()
    bake_ao(g, dist=0.35, samples=12, strength=0.75, spread=False)
    for o in g:
        plat(o)
    for o in g[1:]:
        o.parent = g[0]
    a += g + [mais_laag()]
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 2500:
            print(o.name, t, flush=True)
    export("r_amerika", a)
    if SHOW:
        X = dict(boerderij=(-14, 14, 0), schuur=(2, 22, 0), silo=(14, 24, 0), watertoren=(24, 30, 0), caravan=(-14, -1, 0), tankstation=(13, 6, 0), diner=(-1, 3, 0), kelder=(24, 4, 0), kelderdeurL=(21, -2, 0), kelderdeurR=(19, -2, 0), hek=(8, -4, 0), stroompaal=(-6, 12, 0), hooibaal=(4.5, -5, 0.78), tractor=(12, -4, 0), windmolen=(33, 16, 0), molenrad=(33, 15.5, 9.9), welkom=(-7, -7, 0), plank=(1, -7, 0.1), burger=(1.5, -9.5, 1.6), koe9=(0, -7, 0))
        m = bpy.data.materials["mens"]
        at = m.node_tree.nodes.new("ShaderNodeVertexColor")
        at.layer_name = "Col"
        m.node_tree.links.new(at.outputs[0], next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED").inputs["Base Color"])
        for n, l in X.items():
            bpy.data.objects[n].location = l
        bpy.data.objects["koe9"].rotation_euler = (0, 0, -1.9)
        for n in ("pickup", "pickup_stuur", "pickup_spiegel", "pickup_bak", "needle_speed"):
            bpy.data.objects[n].location.x += 200
        box((900, 900, 0.02), (0, 0, -0.02), m=mat("zand_", hexc("8a7a4a"), 0.9))
        shot(OUT + "/img/r_amerika.png", (4, -24, 7.5), (4, 0, 3.4), 72, (1700, 850), 14)
        shot(OUT + "/img/r_amerika2.png", (199.60, -0.10, 1.47), (199.70, 3, 1.18), 78, (1300, 730), 18)
