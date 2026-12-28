"""Cars seen from the driver's seat: the little old Italian, the pick-up, the safari jeep.
Driver on the left, +y is forward, wheels on z = 0. Objects: <name> (body + dashboard), <name>_stuur (wheel with
hands around its own axle), needle_speed, <name>_spiegel (mirror glass with uv 0..1)."""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from parijs import *

LAK = lambda c, r=0.28: mat("lak_" + c, hexc(c), r, 0.12)
ZW = lambda: mat("zwart", (0.012, 0.012, 0.013), 0.5)
RUB = lambda: mat("rubber", (0.016, 0.016, 0.017), 0.88)
STOF = lambda c="8a7458", uv=8: mat("bekl_" + c, hexc(c), 0.85, tex="fabric", uv=uv)
LEER = lambda c="6a3a20", uv=4: mat("leer_" + c, hexc(c), 0.6, tex="leather", uv=uv)
JAS = lambda c: mat("mouw_" + c, hexc(c), 0.9, tex="fabric", uv=14)


def grid(rows, m, name="g", closed=False, flip=False, smooth=40):
    """surface through rows of points, seen from both sides"""
    o = loft([list(map(tuple, r)) for r in rows], m, name, closed=closed, caps=False, smooth=smooth)
    return o


def stuurwiel(name, R_=0.20, rim="efe6cc", spoke="c4c6c9", mouw="8a8468", thin=0.0115, hub="efe6cc", at=(0.30, 2.84)):
    """wheel in the xy plane (axle = z, towards the driver), old hands at a quarter to three"""
    M = KL(rim, 0.35)
    p = [tube([(R_ * math.cos(a), R_ * math.sin(a), 0) for a in np.linspace(0, 2 * P, 49)], r=thin, seg=10, n=1, m=M)]
    for a in (-P / 2, 0.42, P - 0.42):
        p.append(tube([(0.03 * math.cos(a), 0.03 * math.sin(a), -0.028), (R_ * 0.5 * math.cos(a), R_ * 0.5 * math.sin(a), -0.02), (R_ * math.cos(a), R_ * math.sin(a), 0)], r=0.008, seg=8, n=4, m=mat("spaak_" + spoke, hexc(spoke), 0.25, 0.9)))
    p.append(lathe([(0, 0.006), (0.030, 0.004), (0.042, -0.008), (0.046, -0.03), (0.02, -0.05), (0.02, -0.30)], 24, KL(hub, 0.35), loc=(0, 0, -0.018)))
    p.append(cyl(0.020, 0.005, (0, 0, -0.010), seg=18, m=CHR()))
    out = []
    for a in at:
        s = 1 if math.cos(a) > 0 else -1
        h = hand("hand", curl=(62, 80, 52), m=mat("oudhand", hexc("c89a7c"), 0.55), arm=JAS(mouw), wrist=-14, thumb=((-0.5, 0.7, -0.6), (0.2, 0.9, -0.35), (0.5, 0.8, -0.2)))
        if s < 0:
            co = getco(h)
            co[:, 0] *= -1
            setco(h, co)
            h.data.flip_normals()
        # the bar axis of the hand (x) follows the rim, the fingers close round it from the far side
        c = np.array((R_ * math.cos(a), R_ * math.sin(a), 0))
        B_ = Matrix(((0, 0, s), (-s, 0, 0), (0, -1, 0))).to_4x4()  # thumbs up, backs of the hands outside
        M_ = Matrix.Translation(Vector(c)) @ Matrix.Rotation(a if s > 0 else a - P, 4, "Z") @ Matrix.Rotation(0.72, 4, "X") @ B_ @ Matrix.Translation(Vector((0, -0.040, 0.034)))
        h.data.transform(M_)
        out.append(h)
    return join(p + out, name)


def glasvlak(name, w, h, loc, rot):
    """mirror glass: a plane with its own uv (the game shows the view to the rear in it)"""
    r = 0.35 * h
    v, uv = [(0, 0, 0)], [(0.5, 0.5)]
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, P / 2), (-w / 2 + r, -h / 2 + r, P), (w / 2 - r, -h / 2 + r, 1.5 * P)):
        for t in np.linspace(a0, a0 + P / 2, 5):
            x, z = cx + r * math.cos(t), cy + r * math.sin(t)
            v.append((x, 0, z))
            uv.append((0.5 - x / w, 0.5 - z / h))
    n = len(v) - 1
    o = mesh(name, v, [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], mat("spiegelglas_echt", (0.6, 0.65, 0.7), 0.05), smooth=False, uv=uv)
    o.location = loc
    o.rotation_euler = rot
    return o


def karretje():
    """the little old car: cream paint, one round clock, pizza on the dashboard"""
    C = "e9d9a6"
    L, IN, Z = LAK(C), STOF("a8552e", 7), ZW()
    L.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 1.0
    p = []
    # bonnet, round, with a ridge and a chrome strip
    rows = []
    for y, w, zt, zs in ((0.80, 0.600, 0.955, 0.80), (1.00, 0.590, 0.950, 0.79), (1.25, 0.565, 0.925, 0.75), (1.50, 0.520, 0.870, 0.68), (1.66, 0.455, 0.795, 0.58), (1.76, 0.36, 0.69, 0.45)):
        rows.append([(w * math.sin(t), y - 0.05 * abs(math.sin(t)) ** 3, zs + (zt - zs) * math.cos(t) ** 0.7 + 0.012 * math.exp(-((t / 0.05) ** 2))) for t in np.linspace(-1.55, 1.55, 25)])
    p.append(grid(rows, L, "kap"))
    p.append(tube([(0, y, z) for y, z in ((0.92, 0.970), (1.25, 0.945), (1.5, 0.893), (1.68, 0.80))], r=0.007, seg=6, n=5, m=CHR()))
    for s in (-1, 1):  # wings with lamps
        rows = []
        for y, h, w in ((0.72, 0.66, 0.12), (1.0, 0.74, 0.15), (1.3, 0.78, 0.17), (1.55, 0.74, 0.165), (1.70, 0.66, 0.13)):
            rows.append([(s * (0.60 + w * math.sin(t)), y, h - 0.30 * (1 - math.cos(t))) for t in np.linspace(-1.35, 1.7, 13)])
        p.append(grid(rows, L, "spat"))
        p.append(lathe([(0.0, 0.03), (0.07, 0.015), (0.083, 0.0), (0.088, -0.02), (0.075, -0.06)], 24, CHR(), loc=(s * 0.60, 1.74, 0.62), rot=(-P / 2, 0, 0)))
        # doors
        p.append(box((0.045, 1.10, 0.46), (s * 0.655, 0.12, 0.60), bv=0.015, m=L))
        p.append(box((0.012, 1.00, 0.34), (s * 0.628, 0.12, 0.58), bv=0.004, seg=1, m=IN))
        p.append(tube([(s * 0.632, 0.64, 0.835), (s * 0.632, -0.42, 0.835)], r=0.014, seg=8, n=1, m=CHR()))
        p.append(tube([(s * 0.600, 0.42, 0.70), (s * 0.580, 0.30, 0.685), (s * 0.600, 0.24, 0.70)], r=0.008, seg=8, n=5, m=CHR()))
        p.append(cyl(0.020, 0.03, (s * 0.61, 0.02, 0.60), "x", seg=12, m=Z))
        # pillars, roof edge
        p.append(tube([(s * 0.610, 0.775, 0.900), (s * 0.592, 0.70, 1.02), (s * 0.545, 0.43, 1.385), (s * 0.50, 0.33, 1.435)], r=0.021, seg=8, n=6, m=L))
        p.append(tube([(s * 0.50, 0.33, 1.435), (s * 0.545, 0.0, 1.45), (s * 0.55, -0.45, 1.43)], r=0.024, seg=8, n=5, m=L))
        p.append(box((0.05, 0.10, 0.66), (s * 0.60, -0.44, 1.12), (0, s * -0.16, 0), bv=0.012, seg=1, m=L))
    p.append(tube([(-0.53, 0.385, 1.418), (0, 0.425, 1.425), (0.53, 0.385, 1.418)], r=0.022, seg=8, n=8, m=L))
    p.append(tube([(-0.605, 0.755, 0.925), (0, 0.84, 0.955), (0.605, 0.755, 0.925)], r=0.014, seg=8, n=8, m=RUB()))
    p.append(grid([[(x, y, z - 0.05 * (x / 0.54) ** 2) for x in np.linspace(-0.54, 0.54, 9)] for y, z in ((0.38, 1.435), (0.1, 1.475), (-0.3, 1.480), (-0.75, 1.44))], STOF("d8cba8", 9), "hemel"))
    p.append(grid([[(x, y, z - 0.05 * (x / 0.56) ** 2 + 0.012) for x in np.linspace(-0.56, 0.56, 9)][::-1] for y, z in ((0.38, 1.435), (0.1, 1.475), (-0.3, 1.480), (-0.75, 1.44))], L, "dak"))
    # sun visors, mirror
    for x in (-0.29, 0.29):
        p.append(box((0.34, 0.12, 0.016), (x, 0.325, 1.405), (0.32, 0, 0), bv=0.007, m=STOF("b8a888", 9)))
    p.append(tube([(0, 0.40, 1.425), (0, 0.375, 1.385), (0, 0.365, 1.352)], r=0.006, seg=8, n=4, m=CHR()))
    p.append(box((0.235, 0.022, 0.066), (0, 0.360, 1.325), (0.10, 0, 0.24), bv=0.010, seg=3, m=CHR()))
    # dashboard: painted steel with a shelf
    dr = []
    for y, z in ((0.80, 0.930), (0.62, 0.925), (0.565, 0.910), (0.545, 0.88), (0.550, 0.80), (0.60, 0.755), (0.70, 0.745)):
        dr.append([(x, y - 0.03 * (1 - (x / 0.62) ** 2), z) for x in np.linspace(-0.625, 0.625, 13)])
    p.append(grid(dr, L, "dash", smooth=50))
    p.append(box((1.24, 0.20, 0.012), (0, 0.63, 0.66), bv=0.004, seg=1, m=IN))
    p.append(tube([(-0.62, 0.53, 0.668), (0, 0.505, 0.668), (0.62, 0.53, 0.668)], r=0.010, seg=8, n=6, m=CHR()))
    p.append(tube([(-0.60, 0.516, 0.862), (0, 0.492, 0.862), (0.60, 0.516, 0.862)], r=0.0035, seg=6, n=6, m=CHR()))
    rot = (1.22, 0, 0)
    p1, nd = dial("needle_speed", 0.062, 120, 20, 2, (-0.30, 0.500, 0.905), rot, "km/h", face="f4eeda", fmt=lambda v: str(v))
    for o in p1:
        for i, m in enumerate(o.data.materials):
            if m and m.name == "opdruk":
                o.data.materials[i] = KL("1a1a1a", 0.5)
    p += p1
    p.append(lathe([(0.066, 0.004), (0.076, 0.0), (0.082, -0.02), (0.080, -0.09)], 32, L, loc=(-0.30, 0.500, 0.903), rot=rot))
    for i, x in enumerate((-0.14, -0.08, -0.02, 0.04)):
        p.append(cyl(0.011, 0.018, (x, 0.500, 0.825), "y", seg=12, bv=0.003, m=KL("f0e8d0", 0.35)))
    p.append(cyl(0.007, 0.02, (0.10, 0.505, 0.825), "y", seg=10, m=CHR()))
    p.append(text("Nonna 500", 0.035, 0.003, CHR(), (0.36, 0.500, 0.835), (P / 2, 0, 0)))
    # pizza box, sunglasses, a little saint
    PZ = KL("d8cdb4", 0.8)
    p.append(box((0.30, 0.17, 0.035), (0.33, 0.690, 0.952), (0.03, 0, 0.12), bv=0.004, seg=1, m=PZ))
    p.append(text("PIZZA", 0.075, 0.002, KL("b82a1a", 0.7), (0.33, 0.690, 0.9715), (0.03, 0, 0.12)))
    p.append(join([cyl(0.017, 0.008, (0.03, 0.665, 0.936), seg=12, m=CHR()), Sdf(0.008).cap((0.03, 0.665, 0.945), (0.03, 0.665, 0.985), 0.014, 0.010).ell((0.03, 0.663, 1.003), (0.0085, 0.009, 0.011)).mesh(0.003, KL("6a90b8", 0.5), "heilig")]))
    # gear stick, handbrake, seats
    p.append(tube([(0.0, 0.42, 0.30), (0.0, 0.36, 0.50), (-0.01, 0.33, 0.60)], r=0.007, seg=8, n=5, m=CHR()))
    p.append(sphere(0.024, (-0.01, 0.33, 0.615), seg=16, rings=10, m=Z))
    for s in (-1, 1):
        p.append(box((0.46, 0.50, 0.16), (s * 0.31, -0.10, 0.36), bv=0.05, m=IN))
        p.append(box((0.45, 0.13, 0.56), (s * 0.31, -0.42, 0.68), (-0.16, 0, 0), bv=0.05, m=IN))
    p.append(box((1.24, 1.5, 0.02), (0, 0.0, 0.22), m=RUB()))
    p.append(box((1.24, 0.03, 0.55), (0, 0.80, 0.50), m=RUB()))
    # own legs
    lg = Sdf(0.03)
    for x in (-0.10, 0.10):
        lg.cap((-0.30 + x, -0.12, 0.50), (-0.30 + x * 1.5, 0.36, 0.56), 0.082, 0.064).cap((-0.30 + x * 1.5, 0.36, 0.56), (-0.30 + x * 1.3, 0.62, 0.28), 0.062, 0.05)
    b = lg.mesh(0.014, STOF("6a6a58", 16), "benen", noise=folds([(-0.45, 0.36, 0.56), (-0.15, 0.36, 0.56)], 0.007))
    decimate(b, 0.4)
    boxuv(b)
    p.append(b)
    a = join(p, "kar")
    w = stuurwiel("kar_stuur")
    w.location = (-0.30, 0.345, 0.835)
    w.rotation_euler = (1.02, 0, 0)
    m = glasvlak("kar_spiegel", 0.222, 0.056, (0, 0.3465, 1.325), (0.10, 0, 0.24))
    bake_ao([a], dist=0.22, samples=20, strength=0.85, spread=False)
    return [a, w, nd, m]


if __name__ == "__main__":
    reset()
    k = sys.argv[1]
    o = dict(kar=karretje)[k]()
    export("r_" + k, o)
    if SHOW:
        e = dict(kar=(-0.30, -0.10, 1.17))[k]
        shot(OUT + f"/img/r_{k}.png", cam=e, look=(e[0] * 0.7, 1.0, e[2] - 0.12), fov=100, res=(1100, 620), spp=24)
