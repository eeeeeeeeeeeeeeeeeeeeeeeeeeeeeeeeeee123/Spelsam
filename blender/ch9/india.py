"""Level 5: India beside the track. Rails on z = 0.0 (top of the sleepers), +y is forward."""
import bpy
from trein import *
from italie import NAT
from dieren import part, cut, paint_
from kenia import vier
from mensen import plat
from terrain import boulder
from lib import fbm, setcol

STU = lambda c: mat("stuc9_" + c, hexc(c), 0.92, tex="z_stuc", uv=0.4, bump=0.7)
RIET_ = lambda: mat("rietdak", hexc("a88848"), 0.98, tex="z_stoppel", uv=0.9)
ROT = lambda c="a08a6e": mat("rots9_" + c, hexc(c), 0.95, tex="rock", uv=0.22)


def spoor():
    """24 m: ballast, sleepers, rails"""
    G_ = mat("ballast", hexc("8a8078"), 0.98, tex="gravel", uv=0.5)
    p = [loft([[(-2.6, y, -0.75), (-1.75, y, -0.10), (1.75, y, -0.10), (2.6, y, -0.75)] for y in (-12, 12)], G_, "ballast", closed=False, caps=False, smooth=20)]
    boxuv(p[0], 1.0)
    H_ = HOUT("4a3828")
    for i in range(36):
        p.append(box((2.7, 0.24, 0.14), (0, -12 + (i + 0.5) * 24 / 36, -0.06), m=H_))
    for s in (-1, 1):
        p += [box((0.07, 24, 0.10), (s * 0.80, 0, 0.10), m=mat("rail", hexc("a8a49c"), 0.28, 0.9)), box((0.14, 24, 0.05), (s * 0.80, 0, 0.03), m=RST())]
    return join(p, "spoor")


def viaduct():
    """low old bridge across the track; the underside is at 5.12"""
    N = NAT("b89a78")
    a = [(-14, 0), (-3.6, 0), (-3.6, 3.6)] + [(-3.6 * math.cos(t), 3.6 + 1.52 * math.sin(t)) for t in np.linspace(0.25, P - 0.25, 11)] + [(3.6, 3.6), (3.6, 0), (14, 0), (14, 6.5), (-14, 6.5)]
    o = extrude(a, 5.0, N, rot=(P / 2, 0, 0))
    boxuv(o)
    p = [o]
    for s in (-1, 1):
        p += [box((28.4, 0.4, 0.8), (0, s * 2.45, 6.8), m=N), box((28.6, 0.6, 0.14), (0, s * 2.45, 7.26), bv=0.02, seg=1, m=N)]
        p += [box((7.0, 0.05, 0.30), (0, s * 2.52, 5.50), m=KL("f0c020")), text("LET OP UW HOOFD" if s < 0 else "HOOFD OMLAAG", 0.30, 0.02, KL("1a1a1a"), (0, s * 2.56, 5.50), (P / 2, 0, 0 if s < 0 else P))]
        for k in range(-6, 7):
            p.append(box((0.26, 0.03, 0.30), (k * 0.58, s * 2.54, 5.20), (0, 0.6, 0), m=KL("1a1a1a" if k % 2 else "f0c020")))
    p += [box((0.9, 5.4, 3.7), (s * 4.0, 0, 1.8), m=N) for s in (-1, 1)]
    return join(p, "viaduct")


def leiding():
    """water pipe across the track on two posts; underside 5.12"""
    p = [cyl(0.34, 11, (0, 0, 5.48), "x", seg=20, m=mat("pijp", hexc("5a8a92"), 0.5, 0.3))]
    for x in (-4, -1.4, 1.4, 4):
        p.append(cyl(0.40, 0.12, (x, 0, 5.48), "x", seg=20, m=RST()))
    for s in (-1, 1):
        p += [box((0.34, 0.34, 7.2), (s * 4.6, 0, 3.0), m=RST()), box((0.9, 0.9, 0.6), (s * 4.6, 0, -0.3), m=NAT()), tube([(s * 4.6, 0, 6.4), (s * 1.6, 0, 5.85)], r=0.04, seg=6, n=1, m=RST()), cyl(0.33, 6.0, (s * 5.4, 0, 2.6), seg=16, m=mat("pijp", hexc("5a8a92"), 0.5, 0.3))]
    for k in range(-8, 9):
        p.append(cyl(0.346, 0.24, (k * 0.24, 0, 5.48), "x", seg=20, m=KL("1a1a1a" if k % 2 else "f0c020")))
    return join(p, "leiding")


def sein():
    """signal post on the left with an arm across the left half of the roof, up to x = 0.15"""
    W, I = KL("e8e4d8"), IJ("3a3632")
    p = [box((0.30, 0.30, 8.6), (-3.5, 0, 4.0), m=I), box((3.9, 0.22, 0.22), (-1.75, 0, 6.3), m=I)]
    for x in (-2.9, -2.0, -1.0, -0.1):
        p.append(box((0.07, 0.07, 2.2), (x, 0, 5.2), m=I))
    p += [box((3.2, 0.10, 1.55), (-1.45, 0.0, 4.95), bv=0.02, seg=1, m=W)]
    for k in range(5):
        p += [box((0.34, 0.02, 1.9), (-2.7 + k * 0.62, s * 0.06, 4.95), (0, 0.55, 0), m=KL("b8201a")) for s in (-1, 1)]
    p += [box((3.3, 0.14, 0.12), (-1.45, 0, z), m=I) for z in (4.14, 5.76)]
    p += [cyl(0.20, 0.10, (0.05, s * 0.12, 6.3), "y", seg=18, m=LICHT("ff3020", 3.0)) for s in (-1, 1)]
    p.append(tube([(-3.5, 0, 8.1), (0.15, 0, 6.4)], r=0.025, seg=6, n=1, m=I))
    return join(p, "sein")


def truss():
    """24 m of steel bridge with stone piers"""
    I = mat("brugstaal", hexc("8a3a28"), 0.7, 0.3)
    p = [box((5.6, 24, 0.35), (0, 0, -0.95), m=I)]
    for s in (-1, 1):
        p += [box((0.34, 24, 0.40), (s * 2.9, 0, -0.6), m=I), box((0.34, 24, 0.40), (s * 2.9, 0, 6.9), m=I)]
        for k in range(5):
            y = -12 + k * 6
            p.append(box((0.24, 0.26, 7.4), (s * 2.9, y, 3.1), m=I))
            if k < 4:
                d = 1 if k % 2 else -1
                p.append(box((0.16, 0.22, math.hypot(6, 7.2)), (s * 2.9, y + 3, 3.1), (d * math.atan2(6, 7.2), 0, 0), m=I))
    for k in range(5):
        y = -12 + k * 6
        p.append(box((5.8, 0.24, 0.30), (0, y, 6.95), m=I))
        if k < 4:
            p.append(box((0.12, math.hypot(5.8, 6), 0.12), (0, y + 3, 6.95), (0, 0, math.atan2(5.8, 6) * (1 if k % 2 else -1)), m=I))
    N = NAT("a8947a")
    p += [box((7.0, 2.6, 16), (0, 0, -9.2), m=N), box((7.8, 3.2, 0.7), (0, 0, -1.5), m=N), box((8.4, 4.4, 4), (0, 0, -15), m=N)]
    return join(p, "truss")


def tunnel():
    N, R_ = NAT("8a7a66"), ROT("8a765c")
    # portal
    a = [(-9, -1), (-2.6, -1), (-2.6, 3.6)] + [(-2.6 * math.cos(t), 3.6 + 1.52 * math.sin(t)) for t in np.linspace(0.2, P - 0.2, 11)] + [(2.6, 3.6), (2.6, -1), (9, -1), (9, 8.4), (-9, 8.4)]
    o = extrude(a, 1.6, N, rot=(P / 2, 0, 0))
    boxuv(o)
    p = [o, box((18.6, 2.0, 0.6), (0, 0, 8.6), bv=0.05, seg=1, m=N), box((5.0, 0.06, 0.6), (0, -0.84, 6.4), m=NAT("c8b898")), text("BUKKEN 1887", 0.42, 0.03, KL("2a1a10"), (0, -0.88, 6.4), (P / 2, 0, 0)), box((5.0, 0.06, 0.6), (0, 0.84, 6.4), m=NAT("c8b898"))]
    mond = join(p, "tunnelmond")
    # 24 m inside: vault, seen from within; rock on top
    pr = [(-2.6, -0.8), (-2.6, 3.6)] + [(-2.6 * math.cos(t), 3.6 + 1.52 * math.sin(t)) for t in np.linspace(0.2, P - 0.2, 9)] + [(2.6, 3.6), (2.6, -0.8)]
    v = [(x, y, z) for y in np.linspace(-12, 12, 9) for x, z in pr]
    n = len(pr)
    f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(8) for i in range(n - 1)]
    b = mesh("buis", v, f, NAT("6a5e50"), smooth=False)
    boxuv(b)
    q = [b]
    for y in (-8, 0, 8):
        q += [box((0.16, 0.16, 0.22), (-2.5, y, 3.3), m=LICHT("ffb860", 5.0)), box((0.06, 0.3, 0.3), (-2.57, y, 3.3), m=IJ())]
    return [mond, join(q, "tunnel")]


def berg_op():
    """rock that lies over 24 m of tunnel: from x = -13 to 13"""
    v, f = [], []
    n, m = 25, 13
    r = np.random.default_rng(4)
    for j in range(m):
        y = -12 + 24 * j / (m - 1)
        for i in range(n):
            x = -13 + 26 * i / (n - 1)
            z = 8.2 + 1.2 * math.cos(x / 13 * P / 2) + (0.5 * math.sin(x * 1.3 + j) + 0.4 * math.sin(y * 0.52 + x)) * (0.2 < j / (m - 1) < 0.8) * math.cos(x / 13 * P / 2)
            v.append((x, y, z))
    f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(m - 1) for i in range(n - 1)]
    o = mesh("tunneldak", v, f, mat("dakgras", hexc("ffffff"), 0.95, tex="meadow", uv=0.36), smooth=True)
    boxuv(o)
    return o


def tempel():
    """gopuram: a tower full of coloured figures"""
    r = np.random.default_rng(8)
    ST = STU("d8b888")
    COL = ["2a8a9a", "d8482a", "e8b02a", "3a9a4a", "d85a8a", "e8dcc0", "4a5ab8"]
    p = [box((13, 9, 5.2), (0, 0, 2.4), m=ST), box((13.6, 9.6, 0.5), (0, 0, 5.1), bv=0.05, seg=1, m=STU("c85a3a")), box((3.0, 0.3, 3.8), (0, -4.5, 1.8), m=KL("1a1008", 0.95)), box((3.8, 0.4, 0.5), (0, -4.6, 3.9), m=GOUD())]
    for s in (-1, 1):
        p.append(cyl(0.32, 3.8, (s * 1.8, -4.8, 1.9), seg=12, m=STU("c85a3a")))
        for k in range(3):
            p.append(cyl(0.22, 4.2, (s * (3.0 + k * 1.4), -4.7, 2.4), seg=8, m=STU("e8dcc0")))
    z = 5.3
    for k in range(7):
        w, d, h = 12 - k * 1.25, 7.8 - k * 0.72, 2.0 - k * 0.09
        p += [box((w * 0.93, d * 0.9, h), (0, 0, z + h / 2), m=STU("c8a878" if k % 2 else "d8c098")), box((w, d, 0.26), (0, 0, z + h), bv=0.03, seg=1, m=KL(COL[k % 7], 0.8))]
        n = max(3, 11 - k)
        for i in range(n):
            x = -w * 0.43 + w * 0.86 * i / (n - 1)
            for s in (-1, 1):
                c, y = KL(COL[int(r.integers(7))], 0.8), s * d * 0.46
                p += [cyl(0.20, h * 0.55, (x, y, z + h * 0.30), seg=7, r2=0.13, m=c), sphere(0.15, (x, y, z + h * 0.68), seg=7, rings=5, m=KL(["6a4a8a", "c88a5a", "3a7a9a"][i % 3], 0.8)), cyl(0.10, 0.2, (x, y, z + h * 0.84), seg=6, r2=0.02, m=GOUD())]
        z += h + 0.1
    p.append(place(cyl(1.25, 4.4, (0, 0, 0), "x", seg=20, m=KL("d8482a", 0.8)), (0, 0, z + 0.3), (0, 0, 0)))
    for i in range(7):
        p.append(lathe([(0.02, 1.5), (0.09, 1.1), (0.24, 0.75), (0.12, 0.5), (0.22, 0.2), (0.1, 0)], 10, GOUD(), loc=(-1.8 + i * 0.6, 0, z + 1.4)))
    return join(p, "tempel")


def koepel(r, at, m, top=True):
    x, y, z = at
    q = [lathe([(r * 0.86, -0.02), (r * 0.98, r * 0.25), (r * 1.0, r * 0.55), (r * 0.86, r * 0.95), (r * 0.52, r * 1.32), (r * 0.16, r * 1.58), (0.0, r * 1.7)], 28, m, loc=at)]
    if top:
        q.append(lathe([(0, r * 0.62), (r * 0.03, r * 0.42), (r * 0.09, r * 0.28), (r * 0.03, r * 0.16), (r * 0.10, 0.0)], 10, GOUD(), loc=(x, y, z + r * 1.62)))
    return q


def paleis():
    """white marble with domes, 92 m wide; stands far away"""
    M, S = STU("f0ebe0"), KL("6a5a4a", 0.9)
    q, p = Q(), [box((92, 60, 5), (0, 0, 2), m=STU("e0d8c8")), box((40, 40, 20), (0, 0, 14.5), m=M)]
    p += koepel(9.6, (0, 0, 29), M) + [cyl(9.0, 5, (0, 0, 27), seg=36, m=M)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            p += koepel(3.4, (sx * 13, sy * 13, 27.5), M) + [cyl(3.2, 3.2, (sx * 13, sy * 13, 26), seg=20, m=M)]
            p += [cyl(1.9, 36, (sx * 42, sy * 26, 22), seg=18, r2=1.4, m=M)] + koepel(1.8, (sx * 42, sy * 26, 41), M) + [cyl(2.4, 0.5, (sx * 42, sy * 26, zz), seg=18, m=M) for zz in (15, 27, 39.5)]
        p.append(box((18, 34, 13), (sx * 28, 0, 11), m=M))
        p += koepel(3.0, (sx * 28, 0, 18.5), M)
    for side, s in ((0, -1), (1, 1)):
        q.wall(KL("d8c8b0"), 0, s * 20, 6, 15, 17, side, 0.2)
        q.wall(S, 0, s * 20, 6, 10, 12.5, side, 0.4)
        for x in (-14, 14):
            for z in (6.5, 15.5):
                q.wall(S, x, s * 20, z, 5, 6.5, side, 0.2)
        for x in (-33, -23, 23, 33):
            q.wall(S, x, s * 17, 6, 5, 8, side, 0.2)
    p += [mesh("punt", [(-5, -20.45, 18.5), (5, -20.45, 18.5), (0, -20.45, 22)], [(0, 1, 2)], S, smooth=False)]
    return join(p + q.obs(), "paleis")


def hut(name, c, seed, plat_=False):
    r = np.random.default_rng(seed)
    W, D, H = 6.4, 5.0, 2.8
    q, p = Q(), [box((W, D, H + 0.6), (0, 0, H / 2 - 0.3), m=STU(c)), box((W + 0.4, D + 1.8, 0.3), (0, -0.5, 0.0), m=STU("a87a58"))]
    q.wall(KL("2a5a8a" if seed % 2 else "2a7a4a"), -0.4, -D / 2, 0.15, 1.05, 2.0, 0, 0.03)
    for x in (-2.3, 1.7):
        q.wall(KL("f0e0c0"), x, -D / 2, 1.0, 1.05, 1.05, 0, 0.02)
        q.wall(KL("14100c", 0.9), x, -D / 2, 1.08, 0.85, 0.9, 0, 0.04)
    q.wall(KL("f0e6d0"), 0, -D / 2, 0.15, W, 0.45, 0, 0.012)
    for i in range(12):  # painted border
        q.wall(KL(["c8302a", "e8a82a", "2a7a8a"][i % 3]), -W / 2 + 0.3 + i * W / 12.4, -D / 2, 2.35, 0.28, 0.28, 0, 0.02)
    for s, side in ((-1, 3), (1, 2)):
        q.wall(KL("14100c", 0.9), 0.3, s * W / 2, 1.0, 0.9, 0.9, side, 0.03)
    if plat_:
        p += [box((W + 0.5, D + 0.5, 0.22), (0, 0, H + 0.1), m=STU("c8a888"))] + [box((W + 0.5, 0.18, 0.5), (0, s * (D / 2 + 0.16), H + 0.4), m=STU(c)) for s in (-1, 1)] + [box((0.18, D + 0.5, 0.5), (s * (W / 2 + 0.16), 0, H + 0.4), m=STU(c)) for s in (-1, 1)]
        p += [tube([(-2.6, 0.5, H + 0.2), (-2.6, 0.5, H + 2.1)], r=0.03, seg=5, n=1, m=HOUT()), tube([(2.6, 0.9, H + 0.2), (2.6, 0.9, H + 2.1)], r=0.03, seg=5, n=1, m=HOUT())]
        for i in range(6):
            a = -2.2 + i * 0.85
            p.append(box((0.66, 0.02, 1.0 + 0.2 * (i % 2)), (a, 0.6 + 0.06 * i, H + 1.42), m=KL(["c8302a", "f0a02a", "3a8aa8", "e8e0d0", "a83a8a", "3a9a4a"][i], 0.9)))
        p.append(cyl(0.6, 1.2, (1.9, 1.5, H + 0.8), seg=16, m=KL("1a1a1a")))
    else:
        R_ = RIET_()
        v = [(-3.8, -3.4, H - 0.25), (3.8, -3.4, H - 0.25), (3.8, 3.1, H - 0.25), (-3.8, 3.1, H - 0.25), (-2.2, -0.1, H + 2.1), (2.2, -0.1, H + 2.1)]
        v += [(x, y, z - 0.28) for x, y, z in v[:4]]
        o = mesh("riet", v, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (6, 7, 1, 0), (7, 8, 2, 1), (8, 9, 3, 2), (9, 6, 0, 3), (9, 8, 7, 6)], R_, smooth=False)
        boxuv(o)
        p += [o] + [cyl(0.08, H, (x, -3.15, H / 2 - 0.1), seg=7, m=HOUT()) for x in (-3.2, 0.9, 3.2)]
    p += [lathe([(0.12, 0), (0.24, 0.18), (0.2, 0.36), (0.12, 0.42), (0.16, 0.46)], 12, KL("a8583a", 0.8), loc=(1.0 + k * 0.5, -3.0, 0.15)) for k in range(3)]
    return join(p + q.obs(), name)


def stal():
    p = [cyl(0.05, 2.5, (x, y, 1.25), seg=6, m=HOUT()) for x in (-1.6, 1.6) for y in (-0.9, 0.9)]
    for i in range(8):
        a = -1.8 + i * 0.45
        p.append(mesh("doek", [(a, -1.25, 2.25), (a + 0.45, -1.25, 2.25), (a + 0.45, 1.1, 2.75), (a, 1.1, 2.75)], [(0, 1, 2, 3), (3, 2, 1, 0)], KL("d8482a" if i % 2 else "f0e6d0", 0.9), smooth=False))
    p.append(box((3.3, 1.2, 0.8), (0, 0, 0.4), m=HOUT("8a6238")))
    r = np.random.default_rng(2)
    for i in range(7):
        x = -1.4 + i * 0.47
        p.append(lathe([(0.2, 0), (0.2, 0.08), (0.12, 0.2), (0.0, 0.3)], 12, KL(["d87a1a", "a82018", "e8c020", "6a8a2a", "7a3a1a", "e05a20", "c8a85a"][i], 0.95), loc=(x, -0.2, 0.82)))
        p += [sphere(0.07, (x + r.uniform(-0.15, 0.15), 0.3 + r.uniform(-0.1, 0.1), 0.86), seg=6, rings=5, m=KL(["e07a1a", "c8302a", "6a9a2a"][i % 3], 0.6)) for _ in range(4)]
    return join(p, "stal")


def station():
    """platform 40 m along the track on the right, roof on posts"""
    N, C = NAT("a89a88"), KL("b8483a", 0.7)
    p = [box((7, 40, 1.9), (6.1, 0, 0.2), m=N), box((0.4, 40, 0.06), (2.85, 0, 1.17), m=KL("f0e8d8"))]
    for y in np.linspace(-16, 16, 9):
        p += [cyl(0.12, 4.0, (5.4, y, 3.1), seg=10, m=KL("2a5a7a")), box((4.4, 0.12, 0.14), (6.2, y, 5.0), m=KL("2a5a7a"))]
    p += [box((5.6, 36, 0.12), (6.2, 0, 5.2), (0, 0.06, 0), m=C), box((0.05, 36, 0.4), (3.42, 0, 5.2), m=KL("f0dca0"))]
    p += [box((4.6, 0.14, 1.2), (6.4, s * 17.5, 3.4), bv=0.02, seg=1, m=KL("f0c020")) for s in (-1, 1)]
    p += [text("MASALAPUR", 0.62, 0.03, KL("1a1a1a"), (6.4, s * 17.5 - 0.09, 3.4), (P / 2, 0, 0)) for s in (-1, 1)]
    p += [box((0.5, 1.9, 0.08), (7.6, y, 1.6), m=HOUT()) for y in (-9, -3, 3, 9)]
    q = Q()
    p.append(box((5, 20, 5.2), (12.0, 0, 2.6), m=STU("e0a868")))
    for y in (-7, -3.5, 0, 3.5, 7):
        q.wall(KL("5a2a1a"), y, 9.5, 1.2, 1.4, 2.6, 3, 0.03)
    return join(p + q.obs(), "station")


def koe():
    W = KL("e8e2d4", 0.9)
    b = Sdf(0.12).ell((0, 0, 1.05), (0.33, 0.72, 0.36)).ell((0, -0.5, 1.10), (0.31, 0.34, 0.32)).ell((0, 0.48, 1.42), (0.15, 0.24, 0.22)).cap((0, 0.62, 1.18), (0, 0.98, 1.38), 0.21, 0.14).cap((0, 1.02, 1.42), (0, 1.38, 1.14), 0.145, 0.09, k=0.05).cap((0, 0.62, 0.95), (0, 0.9, 1.05), 0.10, 0.06)
    for s in (-1, 1):
        b.cap((s * 0.12, 1.0, 1.46), (s * 0.34, 0.95, 1.36), 0.05, 0.03, k=0.03)
    o = cut(b.mesh(0.035, W, "lijf"), 2600)
    paint_(o, lambda co: (np.clip(0.93 + 0.25 * fbm(co[:, 1] * 3, co[:, 2] * 3, 3, 2), 0.5, 1.05) * np.where(co[:, 1] > 1.32, 0.35, 1))[:, None] * np.ones(3))
    ex = [tube([(s * 0.09, 0.98, 1.54), (s * 0.24, 0.94, 1.72), (s * 0.20, 1.02, 1.98)], r=[0.035, 0.028, 0.008], seg=7, n=5, m=KL(c)) for s, c in ((-1, "e0702a"), (1, "2a8a9a"))]
    ex += [sphere(0.025, (s * 0.125, 1.17, 1.40), seg=7, rings=5, m=KL("0a0806", 0.2)) for s in (-1, 1)]
    ex += [sphere(0.05, (0.23 * math.sin(a), 0.80 + 0.06 * math.cos(a), 1.25 + 0.22 * math.cos(a)), seg=6, rings=5, m=KL("f08a1a" if i % 2 else "f8c820", 0.8)) for i, a in enumerate(np.linspace(0, 2 * P, 18, endpoint=False))]
    ex.append(tube([(0, -0.82, 1.2), (0, -0.92, 0.85), (0, -0.9, 0.5)], r=[0.03, 0.018, 0.045], seg=6, n=3, m=KL("2a2018")))
    L = lambda co: (np.clip(0.75 + 0.3 * co[:, 2], 0.4, 1))[:, None] * np.ones(3)
    return [join([o] + ex, "koe")] + vier("koe", W, L, [("LV", -0.17, 0.48, 0.92), ("RV", 0.17, 0.48, 0.92), ("LA", -0.17, -0.56, 0.95), ("RA", 0.17, -0.56, 0.95)], 0.075)


def kapot():
    """the end of the bridge: torn steel, bent rails, and a pier without a bridge further on"""
    I = mat("brugstaal", hexc("8a3a28"), 0.7, 0.3)
    N = NAT("a8947a")
    p = [box((5.6, 4, 0.35), (0, -2, -0.95), m=I), box((7.0, 3.4, 16), (0, -3, -9.2), m=N)]
    r = np.random.default_rng(1)
    for s in (-1, 1):
        p += [tube([(s * 0.8, -4, 0.10), (s * 0.8, 0, 0.10), (s * 1.0, 2.2, -0.35), (s * 1.5, 3.6, -1.7)], r=0.05, seg=6, n=5, m=mat("rail", hexc("a8a49c"), 0.28, 0.9)), tube([(s * 2.9, -4, 6.9), (s * 2.9, -0.5, 6.8), (s * 3.3, 1.6, 6.0), (s * 3.8, 2.6, 4.6)], r=0.16, seg=6, n=5, m=I), box((0.24, 0.26, 7.4), (s * 2.9, -4, 3.1), m=I), box((0.24, 0.26, 5.0), (s * 3.1, 0.4, 1.7), (-0.35, s * 0.12, 0), m=I), tube([(s * 2.9, -4, -0.6), (s * 2.9, 0, -0.65), (s * 3.0, 2.8, -1.6), (s * 2.8, 3.8, -3.4)], r=0.17, seg=6, n=5, m=I)]
    for i in range(7):
        p.append(box((2.7, 0.24, 0.14), (r.uniform(-0.1, 0.1), -3.6 + i * 0.66, -0.06 - 0.02 * i * i * (i > 5)), (0, 0, r.uniform(-0.1, 0.1)), m=HOUT("4a3828")))
    k = join(p, "kapot")
    q = [box((7.0, 2.6, 13), (0, 0, -10.7), m=N)] + [tube([(s * 2.5, 0.5, -4.4), (s * 2.7, 0.8, -2.4), (s * 2.2, 1.5, -1.2)], r=0.16, seg=6, n=4, m=I) for s in (-1, 1)] + [box((7.8, 3.2, 0.5), (0, 0, -4.6), (0.05, 0.03, 0), m=N)]
    b = [box((0.12, 0.12, 3.4), (-3.0, 0, 1.7), m=HOUT()), box((2.6, 0.08, 1.7), (-3.0, -0.08, 3.4), bv=0.02, seg=1, m=KL("f0c020")), text("STOP!", 0.62, 0.02, KL("b01a10"), (-3.0, -0.14, 3.75), (P / 2, 0, 0)), text("BRUG KAPOT", 0.34, 0.02, KL("1a1a1a"), (-3.0, -0.14, 3.1), (P / 2, 0, 0))]
    return [k, join(q, "pijler"), join(b, "stopbord")]


if __name__ == "__main__":
    reset()
    a = [spoor(), viaduct(), leiding(), sein(), truss()] + tunnel() + [berg_op(), tempel(), paleis(), hut("hut1", "d89a5a", 1), hut("hut2", "4a9ab0", 2, True), hut("hut3", "d87a8a", 3, True), stal(), station()] + kapot()
    RK = ROT()
    a.append(boulder("rotsblok", RK, 3, (3.2, 2.6, 2.4), 0.3, 700))
    bake_ao([o for o in a if o.name not in ("tunneldak",)], dist=1.0, samples=8, strength=0.8)
    g = koe()
    bake_ao(g, dist=0.5, samples=10, strength=0.8, spread=False)
    for o in g:
        plat(o)
    for o in g[1:]:
        o.parent = g[0]
    a += g
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 1500:
            print(o.name, t, flush=True)
    export("r_india", a)
    if SHOW:
        X = dict(spoor=(0, 0, 0), viaduct=(0, 26, 0), leiding=(0, 12, 0), sein=(0, 2, 0), truss=(0, 52, 0), tunnelmond=(-32, 30, 0), tunnel=(-32, 43, 0), tunneldak=(-32, 43, 0), tempel=(20, 24, 0), hut1=(12, 4, 0), hut2=(20, 3, 0), hut3=(28, 5, 0), stal=(9, -6, 0), station=(-22, 0, 0), kapot=(-14, -2, 6), pijler=(34, -900, 0), stopbord=(6, -6, 0), rotsblok=(14, -9, 0), koe=(5, -10, 0), paleis=(60, 160, 0))
        m = bpy.data.materials["mens"]
        at = m.node_tree.nodes.new("ShaderNodeVertexColor")
        at.layer_name = "Col"
        m.node_tree.links.new(at.outputs[0], next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED").inputs["Base Color"])
        for n, l in X.items():
            bpy.data.objects[n].location = l
        box((900, 900, 0.02), (0, 0, -0.8), m=mat("zand_", hexc("9a9058"), 0.9))
        shot(OUT + "/img/r_india.png", (2, -30, 14), (0, 20, 3), 70, (1700, 850), 16)
