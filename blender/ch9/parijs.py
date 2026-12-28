"""Level 1: Paris. Haussmann blocks, cafes, monuments, the scooter of the player and the one of the thief.
Buildings have their foot at z = 0 and their front to -y."""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from stad import Q, RUIT, GRIND, mat, hexc, box, cyl, tube, join, lathe, mesh, bake_ao, export, shot, reset, text, sphere, boxuv, extrude, loft, spline, getco, setco, place, OUT, np, math, setuv, copy, decimate
import common as cm
from common import person, hand, dial, Sdf, folds, bevel, subsurf, apply_mods
from mathutils import Matrix, Vector, Euler

P = math.pi
SHOW = os.environ.get("SHOW", "")
KALK = lambda c="d9cbab": mat("kalk_" + c, hexc(c), 0.92, tex="z_stuc", uv=0.35, bump=0.6)
ZINK = lambda: mat("zink", hexc("6f7c88"), 0.5, 0.35, tex="z_golf", uv=0.9, bump=0.5)
IJZER = lambda: mat("smeed", (0.012, 0.014, 0.016), 0.5, 0.4)
WIT = lambda: mat("kozijn_p", hexc("ece8dc"), 0.55)
HOUT = lambda c="6a4a2c": mat("hout_" + c, hexc(c), 0.7, tex="wood", uv=1.2)
CHR = lambda: mat("chroom", hexc("c4c6c9"), 0.15, 1.0)
KL = lambda c, r=0.6: mat("kl_" + c, hexc(c), r)
LICHT = lambda: mat("winkellicht", hexc("ffe2a8"), 0.4, emit=(1.0, 0.66, 0.32, 0.30))


def reling(x0, x1, y, z, h=0.95, dy=0.55):
    """balcony with wrought iron"""
    I, p = IJZER(), []
    p.append(box((x1 - x0, 0.05, 0.05), ((x0 + x1) / 2, y - dy, z + h), m=I))
    p.append(box((x1 - x0, 0.03, 0.03), ((x0 + x1) / 2, y - dy, z + 0.12), m=I))
    n = max(2, int((x1 - x0) / 0.16))
    v, f = [], []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        k = len(v)
        v += [(x - 0.013, y - dy, z + 0.1), (x + 0.013, y - dy, z + 0.1), (x + 0.013, y - dy, z + h), (x - 0.013, y - dy, z + h)]
        f += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 1, k)]
        if i < n and i % 2 == 0:
            xm = x + (x1 - x0) / n
            k = len(v)
            a = 0.10
            v += [(xm, y - dy - 0.005, z + 0.40), (xm + a, y - dy - 0.005, z + 0.40 + a), (xm, y - dy - 0.005, z + 0.40 + 2 * a), (xm - a, y - dy - 0.005, z + 0.40 + a)]
            f += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 1, k)]
    p.append(mesh("spijl", v, f, I, smooth=False))
    for x in (x0, x1):
        p.append(box((0.04, dy, 0.05), (x, y - dy / 2, z + h), m=I))
    return p


W_N = {}
SHOPS = [("BOULANGERIE", "7a1f22"), ("CAFÉ DES ARTS", "1f4a34"), ("TABAC", "8a2a1a"), ("LIBRAIRIE", "20386a"), ("FROMAGERIE", "a8842a"), ("PHARMACIE", "2a6a3a"), ("BRASSERIE", "5a1a2a"), ("FLEURISTE", "3a5a4a"), ("ANTIQUITÉS", "3a2a1a"), ("CHOCOLATERIE", "4a2a1a")]


def pand(name, W, seed, col="d9cbab", back=11.0):
    """six floors, stone front, shops, long balconies on 2 and 5, zinc mansard"""
    rng = np.random.default_rng(seed)
    K, q, p = KALK(col), Q(), []
    D = back
    zf = [0, 4.3, 7.6, 10.9, 14.0, 16.9]
    top = 19.6
    p.append(box((W, D, top), (0, D / 2, top / 2), m=K))
    n = max(3, round(W / 2.5))
    dx = W / n
    # ground floor: shops
    i = 0
    while i < n:
        k = min(n - i, int(rng.integers(2, 4)))
        x0, x1 = -W / 2 + i * dx, -W / 2 + (i + k) * dx
        nm, c = SHOPS[(seed * 3 + i * 7 + W_N.setdefault(name, len(W_N)) * 4) % len(SHOPS)]
        F = KL(c, 0.45)
        w = x1 - x0 - 0.5
        xm = (x0 + x1) / 2
        p.append(box((w, 0.24, 0.75), (xm, -0.12, 3.25), bv=0.02, seg=1, m=F))
        p.append(text(nm, 0.40, 0.02, KL("f0dca0", 0.4), (xm, -0.255, 3.25), (P / 2, 0, 0)))
        p.append(box((w, 0.16, 0.5), (xm, -0.08, 0.25), m=F))
        for j in range(k + 1):
            p.append(box((0.16, 0.18, 2.9), (x0 + 0.25 + 0.08 + (w - 0.16) * j / k, -0.09, 1.45), m=F))
        q.wall(RUIT() if rng.random() < 0.72 else LICHT(), xm, 0, 0.5, w, 2.4, 0, 0.03)
        for j in range(k * 5):  # the things in the window
            xx = xm + rng.uniform(-w / 2 + 0.3, w / 2 - 0.3)
            hh = rng.uniform(0.12, 0.42)
            p.append(box((rng.uniform(0.1, 0.34), 0.05, hh), (xx, -0.055, [0.55, 0.55, 1.35][j % 3] + hh / 2), m=KL(["7a3a22", "c8a860", "3a5a6a", "8a2a3a", "4a6a3a", "e0d8c4"][int(rng.integers(6))], 0.7)))
        p.append(box((w - 0.4, 0.05, 0.04), (xm, -0.05, 1.33), m=F))
        # awning
        if rng.random() < 0.7:
            a, b = KL(c, 0.8), KL("e8e2d2", 0.8)
            ns = int(w / 0.45)
            for j in range(ns):
                xa, xb = xm - w / 2 + w * j / ns, xm - w / 2 + w * (j + 1) / ns
                m = a if j % 2 else b
                v = [(xa, -0.24, 3.0), (xb, -0.24, 3.0), (xb, -1.55, 2.45), (xa, -1.55, 2.45), (xa, -1.55, 2.22), (xb, -1.55, 2.22)]
                p.append(mesh("zon", v, [(3, 2, 1, 0), (0, 1, 2, 3), (4, 5, 2, 3), (3, 2, 5, 4)], m, smooth=False))
        i += k
    p.append(box((W + 0.1, 0.5, 0.28), (0, -0.12, 4.15), bv=0.05, seg=1, m=K))
    # floors with french windows
    for fl in range(1, 6):
        z, h = zf[fl], (2.5, 2.4, 2.3, 2.1, 1.75)[fl - 1]
        for j in range(n):
            x = -W / 2 + (j + 0.5) * dx
            q.wall(WIT(), x, 0, z + 0.15, 1.24, h, 0, 0.02)
            lit = rng.random() < 0.07
            for s in (-1, 1):
                q.wall(LICHT() if lit else RUIT(), x + s * 0.30, 0, z + 0.55, 0.50, h - 0.5, 0, 0.04)
            for s in (-1, 1):  # shutters or stone frame
                if (seed + fl) % 3 == 0:
                    q.wall(KL("8a9a9a", 0.7), x + s * 0.90, 0, z + 0.15, 0.50, h, 0, 0.05)
                else:
                    p.append(box((0.14, 0.10, h + 0.1), (x + s * 0.72, -0.03, z + 0.15 + h / 2), m=K))
            if fl in (1, 2, 3):
                p.append(box((1.75, 0.24, 0.14), (x, -0.10, z + h + 0.30), bv=0.03, seg=1, m=K))
            if fl in (3, 4):
                p += reling(x - 0.66, x + 0.66, 0, z + 0.05, 0.85, 0.16)
        if fl in (2, 5):
            p.append(box((W - 0.2, 0.75, 0.16), (0, -0.36, z - 0.02), bv=0.03, seg=1, m=K))
            for j in range(n + 1):
                p.append(box((0.18, 0.55, 0.32), (max(-W / 2 + 0.25, min(W / 2 - 0.25, -W / 2 + j * dx)), -0.25, z - 0.24), bv=0.05, seg=1, m=K))
            p += reling(-W / 2 + 0.15, W / 2 - 0.15, -0.14, z + 0.06, 0.92, 0.55)
        elif fl != 1:
            p.append(box((W, 0.12, 0.10), (0, -0.04, z), m=K))
    p.append(box((W + 0.3, 0.9, 0.34), (0, -0.28, top), bv=0.10, seg=1, m=K))
    for j in range(int(W / 0.6)):
        p.append(box((0.16, 0.42, 0.18), (-W / 2 + 0.3 + j * 0.6, -0.28, top - 0.26), m=K))
    # mansard
    Z = ZINK()
    a, b, c = top + 0.17, top + 3.4, top + 4.9
    x = W / 2
    prof = [(0.05, a), (1.05, b), (D / 2, c), (D - 1.05, b), (D - 0.05, a)]
    v = [(s * x, y, z) for s in (-1, 1) for y, z in prof]
    m_ = 5
    p.append(mesh("dak", v, [(i, i + m_, i + m_ + 1, i + 1) for i in range(4)] + [tuple(range(4, -1, -1)), tuple(range(5, 10))], Z, smooth=False))
    for j in range(n):
        xx = -W / 2 + (j + 0.5) * dx
        p.append(box((1.15, 1.2, 2.0), (xx, 0.62, a + 1.05), m=K))
        q.wall(RUIT(), xx, 0.02, a + 0.35, 0.80, 1.45, 0, 0.03)
        p.append(extrude([(-0.68, 0), (0.68, 0), (0.45, 0.28), (0, 0.40), (-0.45, 0.28)], 1.35, Z, loc=(xx, 0.62, a + 2.02), rot=(P / 2, 0, 0)))
    for s in (-1, 1):  # chimneys on the party walls
        p.append(box((0.55, 3.4, 3.2), (s * (W / 2 - 0.28), D * 0.45, c - 0.2), m=KALK("b8a688")))
        for j in range(6):
            p.append(cyl(0.12, 0.62, (s * (W / 2 - 0.28), D * 0.45 - 1.3 + j * 0.52, c + 1.7), seg=8, r2=0.09, m=KL("b0603a", 0.9)))
    return join(p + q.obs(), name)


def pand_ver(name, W, col, zink=True):
    """the same house for far away: walls, windows, roof"""
    K, q = KALK(col), Q()
    D, top, n = 11.0, 19.6, max(3, round(W / 2.5))
    p = [box((W, D, top), (0, D / 2, top / 2), m=K), box((W + 0.3, 0.9, 0.3), (0, -0.28, top), m=K)]
    for z in (7.6, 16.9):
        p.append(box((W - 0.2, 0.7, 0.9), (0, -0.3, z + 0.35), m=KL("6a665c")))
    for fl, z in enumerate((4.4, 7.7, 11.0, 14.1, 17.0)):
        for j in range(n):
            q.wall(RUIT(), -W / 2 + (j + 0.5) * W / n, 0, z + 0.3, 1.1, 2.2 - fl * 0.1, 0, 0.12)
    q.wall(RUIT(), 0, 0, 0.4, W - 0.6, 2.4, 0, 0.12)
    q.wall(KL("5a1a2a", 0.45), 0, 0, 2.8, W - 0.6, 0.8, 0, 0.2)
    x, a, b, c = W / 2, top + 0.17, top + 3.4, top + 4.9
    prof = [(0.05, a), (1.05, b), (D / 2, c), (D - 1.05, b), (D - 0.05, a)]
    p.append(mesh("dak", [(s * x, y, z) for s in (-1, 1) for y, z in prof], [(i, i + 5, i + 6, i + 1) for i in range(4)] + [tuple(range(4, -1, -1)), tuple(range(5, 10))], ZINK(), smooth=False))
    for j in range(n):
        q.wall(RUIT(), -W / 2 + (j + 0.5) * W / n, 0.3, a + 0.5, 0.9, 1.5, 0, 0.32)
    for s in (-1, 1):
        p.append(box((0.55, 3.4, 3.2), (s * (W / 2 - 0.28), D * 0.45, c - 0.2), m=KALK("b8a688")))
    return join(p + q.obs(), name)


def brugdeel():
    """one arch of a stone bridge, 24 m long (along y), road 17.6 m wide at z = 0"""
    K = KALK("c4b898")
    pts = [(-12, 0), (-12, -7.5), (-10.4, -7.5)] + [(-10.4 * math.cos(a), -7.0 + 5.4 * math.sin(a)) for a in np.linspace(0, P, 15)] + [(10.4, -7.5), (12, -7.5), (12, 0)]
    a = extrude(pts, 17.6, K, loc=(0, 0, 0), rot=(P / 2, 0, P / 2))
    p = [a]
    for s in (-1, 1):
        p.append(box((0.5, 24, 0.35), (s * 8.95, 0, -0.35), m=K))
        for y in (-12, 12):
            p.append(cyl(1.5, 5.5, (s * 8.9, y, -5.6), seg=12, m=K))
            p.append(cyl(1.6, 0.8, (s * 8.9, y, -2.6), seg=12, r2=0.2, m=K))
    return join(p, "brugdeel")


def eiffel():
    """300 m of iron as crossed beams"""
    M = mat("eiffel", hexc("5e4630"), 0.7, 0.2)
    p = []
    f = lambda z: 62.5 * math.exp(-z / 82.0) * 0.96 + 2.2
    w = lambda z: max(1.6, 12.5 * (1 - z / 150)) if z < 130 else 1.2
    lv = [0, 14, 28, 42, 57, 72, 88, 102, 116, 130, 146, 162, 178, 194, 210, 226, 242, 258, 276]

    def bar(a, b, r):
        p.append(tube([a, b], r=r, seg=4, n=1, m=M, sm=False, caps=False))

    for i in range(len(lv) - 1):
        z0, z1 = lv[i], lv[i + 1]
        r = 1.15 if z0 < 57 else 0.85 if z0 < 116 else 0.7
        for sx in (-1, 1):
            for sy in (-1, 1):
                A = lambda z, ax, ay: (sx * (f(z) - ax * w(z)), sy * (f(z) - ay * w(z)), z)
                if z0 < 116:
                    cs = [(0, 0), (1, 0), (1, 1), (0, 1)]
                    for k in range(4):
                        c0, c1 = cs[k], cs[(k + 1) % 4]
                        bar(A(z0, *c0), A(z1, *c0), r)
                        bar(A(z0, *c0), A(z1, *c1), r * 0.55)
                        bar(A(z0, *c1), A(z1, *c0), r * 0.55)
                        bar(A(z1, *c0), A(z1, *c1), r * 0.6)
                else:
                    bar(A(z0, 0, 0), A(z1, 0, 0), r * 1.3)
        if z0 >= 116:
            for (ax, ay), (bx, by) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
                bar((ax * f(z0), ay * f(z0), z0), (bx * f(z1), by * f(z1), z1), r * 0.7)
                bar((bx * f(z0), by * f(z0), z0), (ax * f(z1), ay * f(z1), z1), r * 0.7)
                bar((ax * f(z1), ay * f(z1), z1), (bx * f(z1), by * f(z1), z1), r * 0.7)
    for z, h, e in ((57, 5.5, 4.5), (115.5, 4.5, 2.5), (276, 4.5, 3.0)):
        s = 2 * (f(z) + e)
        p.append(box((s, s, h * 0.5), (0, 0, z + h * 0.25), m=M))
        p.append(box((s * 0.94, s * 0.94, h * 0.6), (0, 0, z + h * 0.75), m=M))
    # arches under the first floor
    for k in range(4):
        pts = []
        for a in np.linspace(0.10, P - 0.10, 22):
            pts.append((-math.cos(a) * 41, -(f(20) + 3 + 10 * (1 - math.sin(a))), 8 + 41 * math.sin(a)))
        for off, r in ((0, 0.9), (3.2, 0.6)):
            o = tube([(x * (1 + off / 41), y, z + off) for x, y, z in pts], r=r, seg=4, n=1, m=M, sm=False)
            p.append(place(o, rot=(0, 0, k * P / 2)))
    p.append(cyl(1.8, 10, (0, 0, 286), seg=8, r2=0.8, m=M))
    p.append(cyl(0.5, 20, (0, 0, 300), seg=6, r2=0.1, m=M))
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.append(box((17, 17, 4), (sx * (f(0) - 6), sy * (f(0) - 6), 1.6), m=KALK("b8a888")))
    return join(p, "eiffel")


def boog():
    """triumphal arch over a square"""
    K = KALK("d4c6a4")
    p = []
    H, W, D = 49.5, 45, 22
    R_ = 7.3
    pts = [(-W / 2, 0), (-R_, 0), (-R_, 21.5)] + [(-R_ * math.cos(a), 21.5 + R_ * math.sin(a)) for a in np.linspace(0, P, 15)[1:-1]] + [(R_, 21.5), (R_, 0), (W / 2, 0), (W / 2, 36), (-W / 2, 36)]
    p.append(extrude(pts, D, K, loc=(0, 0, 0), rot=(P / 2, 0, 0)))
    p.append(box((W + 2.2, D + 2.2, 2.2), (0, 0, 37), bv=0.5, seg=1, m=K))
    p.append(box((W - 0.5, D - 0.5, 9.5), (0, 0, 42.5), m=K))
    p.append(box((W + 0.6, D + 0.6, 1.4), (0, 0, 47.4), bv=0.3, seg=1, m=K))
    for s in (-1, 1):
        for x in (-15, 15):
            p.append(box((8.5, 1.2, 4.6), (x, s * (D / 2 + 0.2), 30.5), bv=0.2, seg=1, m=K))
            p.append(box((8.5, 2.6, 2.4), (x, s * (D / 2 + 0.9), 5.0), bv=0.2, seg=1, m=K))
            for i in range(9):  # groups of figures
                a = np.random.default_rng(i + int(x) + 40).random(3)
                p.append(sphere(1.0, (x - 3 + i * 0.75, s * (D / 2 + 1.0 + a[0] * 0.6), 9.2 + 2.6 * math.sin(i / 8 * P) + a[1]), (0.75, 0.7, 2.6 + a[2]), seg=8, rings=6, m=K))
        for i in range(24):
            p.append(box((0.9, 0.5, 1.6), (-20.7 + i * 1.8, s * (D / 2), 34.6), m=K))
        for i in range(12):
            p.append(cyl(1.3, 0.4, (-19.8 + i * 3.6, s * (D / 2 - 0.1), 42.5), "y", seg=12, m=K))
    return join(p, "boog")


def terras(seed):
    rng = np.random.default_rng(seed)
    p = []
    R1, I = KL("a83a2a", 0.6), IJZER()
    for i in range(3):
        for j in range(2):
            x, y = (i - 1) * 1.75 + rng.uniform(-0.1, 0.1), j * 1.5 + rng.uniform(-0.1, 0.1)
            p += [cyl(0.33, 0.03, (x, y, 0.74), seg=18, m=KL("d8d2c4", 0.25)), cyl(0.03, 0.72, (x, y, 0.37), seg=8, m=I), cyl(0.22, 0.03, (x, y, 0.02), seg=12, m=I)]
            p += [cyl(0.035, 0.10, (x + 0.1, y, 0.80), seg=8, m=KL("f4f0e8", 0.3)), cyl(0.03, 0.22, (x - 0.12, y + 0.06, 0.86), seg=8, r2=0.012, m=KL("1c3a20", 0.15))]
            for s in (-1, 1):
                a = rng.uniform(-0.5, 0.5)
                c = [box((0.38, 0.38, 0.035), (0, 0, 0.45), bv=0.015, seg=1, m=R1), tube([(-0.17, 0.17, 0), (-0.18, 0.19, 0.5), (-0.16, 0.24, 0.86), (0.16, 0.24, 0.86), (0.18, 0.19, 0.5), (0.17, 0.17, 0)], r=0.014, seg=5, n=2, m=HOUT("a87a44"))]
                c += [box((0.32, 0.02, 0.10), (0, 0.232, 0.62 + k * 0.13), m=R1) for k in range(2)]
                c += [tube([(sx * 0.16, -0.16, 0), (sx * 0.17, -0.17, 0.45)], r=0.013, seg=5, n=1, m=HOUT("a87a44")) for sx in (-1, 1)]
                o = join(c)
                p.append(place(o, (x + s * 0.62, y, 0), (0, 0, -s * P / 2 + a)))
    return join(p, "terras")


def klein():
    I, out = IJZER(), []
    # advertising column
    G = KL("24483a", 0.45)
    p = [cyl(0.72, 0.4, (0, 0, 0.2), seg=16, m=G), cyl(0.62, 2.4, (0, 0, 1.6), seg=20, m=KL("e8dcc0", 0.8)), lathe([(0.66, 2.75), (0.85, 2.85), (0.85, 3.05), (0.6, 3.15), (0.55, 3.5), (0.3, 3.85), (0.08, 3.95), (0.04, 4.3), (0, 4.32)], 16, G)]
    rng = np.random.default_rng(4)
    for i, c in enumerate(("c23a22", "2a5a8a", "e0a830", "3a6a3a")):
        a = i * P / 2 + 0.3
        s = [(0.635 * math.cos(a + t), 0.635 * math.sin(a + t)) for t in np.linspace(-0.55, 0.55, 7)]
        v = [(x, y, 0.75) for x, y in s] + [(x, y, 2.45) for x, y in s]
        p.append(mesh("poster", v, [(j, j + 1, j + 8, j + 7) for j in range(6)], KL(c, 0.7)))
        for k in range(3):
            w = [(0.645 * math.cos(a + t), 0.645 * math.sin(a + t)) for t in np.linspace(-0.4 + 0.1 * k, 0.4 - 0.05 * k, 5)]
            z = 0.95 + k * 0.5
            v = [(x, y, z) for x, y in w] + [(x, y, z + 0.16) for x, y in w]
            p.append(mesh("poster", v, [(j, j + 1, j + 6, j + 5) for j in range(4)], KL("f4ecd8", 0.7)))
    out.append(join(p, "zuil"))
    # metro entrance
    G = KL("2f6a4a", 0.45)
    p = []
    for s in (-1, 1):
        p.append(tube([(s * 1.3, 0, 0), (s * 1.35, 0, 1.4), (s * 1.5, 0, 2.6), (s * 1.25, 0, 3.4), (s * 0.95, 0, 3.3)], r=[0.09, 0.07, 0.06, 0.05, 0.03], seg=8, n=5, m=G))
        p.append(sphere(0.14, (s * 0.92, 0, 3.16), (1, 1, 1.4), seg=10, rings=8, m=mat("lampje", hexc("ffb060"), 0.3, emit=(1.0, 0.45, 0.1, 3.0))))
        for i in range(12):
            p.append(tube([(s * 1.3, 0.3 + i * 0.32, 0), (s * 1.3, 0.38 + i * 0.32, 0.5), (s * 1.3, 0.3 + i * 0.32, 1.05)], r=0.022, seg=4, n=2, m=G))
        p.append(tube([(s * 1.3, 0, 1.05), (s * 1.3, 4.1, 1.05)], r=0.04, seg=6, n=1, m=G))
        p.append(box((0.25, 4.2, 0.22), (s * 1.3, 2.05, 0.11), m=KALK()))
    p.append(box((2.7, 0.08, 0.62), (0, 0, 2.55), bv=0.02, seg=1, m=KL("e8d890", 0.5)))
    p.append(text("MÉTRO", 0.46, 0.03, G, (0, -0.06, 2.55), (P / 2, 0, 0)))
    p.append(box((2.4, 4.0, 0.02), (0, 2.1, 0.02), m=KL("050505", 1)))
    out.append(join(p, "metro"))
    # street lamp
    p = [lathe([(0.22, 0), (0.22, 0.25), (0.12, 0.35), (0.10, 0.9), (0.06, 1.1), (0.05, 3.3), (0.08, 3.4), (0.04, 3.5)], 12, I)]
    for s in (-1, 0, 1):
        if s:
            p.append(tube([(0, 0, 3.2), (s * 0.3, 0, 3.35), (s * 0.55, 0, 3.55)], r=0.025, seg=6, n=4, m=I))
        x, z = s * 0.55, 3.6 if s else 3.95
        p += [cyl(0.10, 0.36, (x, 0, z + 0.18), seg=6, r2=0.17, m=mat("lampglas", hexc("fff0d0"), 0.3, emit=(1, 0.8, 0.5, 0.8))), cyl(0.20, 0.14, (x, 0, z + 0.43), seg=6, r2=0.03, m=I)]
    p.append(cyl(0.03, 0.5, (0, 0, 3.7), seg=6, m=I))
    out.append(join(p, "lamp"))
    # bench, bookstalls, bollard, bin, tree grille
    p = [box((1.9, 0.09, 0.035), (0, -0.2 + i * 0.12, 0.45), bv=0.01, seg=1, m=HOUT("2f5a3c")) for i in range(4)] + [box((1.9, 0.035, 0.10), (0, 0.24 + i * 0.03, 0.62 + i * 0.14), bv=0.01, seg=1, m=HOUT("2f5a3c")) for i in range(3)]
    p += [tube([(s * 0.75, -0.22, 0), (s * 0.75, -0.2, 0.43), (s * 0.75, 0.2, 0.43), (s * 0.75, 0.32, 0.98)], r=0.025, seg=6, n=3, m=I) for s in (-1, 1)]
    out.append(join(p, "bank"))
    p = [box((2.0, 0.75, 0.55), (0, 0, 1.15), m=HOUT("1f4a30")), box((2.0, 0.75, 0.06), (0, 0.45, 1.75), (1.15, 0, 0), m=HOUT("1f4a30")), box((2.2, 0.3, 0.9), (0, 0.1, 0.45), m=KALK("b8ac94"))]
    for i in range(22):
        p.append(box((0.06, rng.uniform(0.18, 0.30), rng.uniform(0.18, 0.28)), (-0.92 + i * 0.087, -0.15, 1.52), (0, 0, 0), m=KL(["7a2a22", "2a4a6a", "c8a860", "3a5a3a", "d8d0c0", "5a3a5a"][i % 6], 0.8)))
    out.append(join(p, "boeken"))
    out.append(join([cyl(0.07, 0.95, (0, 0, 0.475), seg=10, m=I), sphere(0.09, (0, 0, 0.98), seg=10, rings=8, m=I)], "paaltje"))
    # market stall
    p = [box((2.6, 1.3, 0.06), (0, 0, 0.85), m=HOUT()), box((2.6, 0.04, 0.75), (0, -0.62, 0.5), m=KL("2a6a3a", 0.9))]
    p += [cyl(0.03, 2.3, (sx * 1.28, sy * 0.62, 1.15), seg=6, m=CHR()) for sx in (-1, 1) for sy in (-1, 1)]
    for j in range(8):
        m = KL("c8402a", 0.85) if j % 2 else KL("f0e8d8", 0.85)
        xa, xb = -1.45 + 2.9 * j / 8, -1.45 + 2.9 * (j + 1) / 8
        v = [(xa, -0.95, 2.2), (xb, -0.95, 2.2), (xb, 0.8, 2.55), (xa, 0.8, 2.55), (xa, -0.95, 1.98), (xb, -0.95, 1.98)]
        p.append(mesh("zeil", v, [(0, 1, 2, 3), (3, 2, 1, 0), (4, 5, 1, 0), (0, 1, 5, 4)], m, smooth=False))
    for i in range(5):
        p.append(box((0.46, 0.75, 0.16), (-1.02 + i * 0.51, -0.18, 0.98), (0.18, 0, 0), m=HOUT("b08a54")))
        c = ["d8401a", "e8c020", "4a9a2a", "8a1a2a", "e88a20"][i]
        for k in range(14):
            p.append(sphere(0.065, (-1.02 + i * 0.51 + rng.uniform(-0.17, 0.17), -0.18 + rng.uniform(-0.3, 0.3), 1.10 + rng.uniform(-0.02, 0.05)), seg=8, rings=6, m=KL(c, 0.45)))
    out.append(join(p, "kraam"))
    # things that fly about: baguette, crate, pigeon parts, suitcase
    B = mat("korst", hexc("b87a34"), 0.75)
    b = sphere(0.05, (0, 0, 0), (1, 6.2, 0.9), seg=12, rings=18, m=B)
    co = getco(b)
    co[:, 2] += 0.006 * np.sin(co[:, 1] * 55) * (co[:, 2] > 0)
    setco(b, co)
    b.name = "baguette"
    out.append(b)
    H_ = HOUT("b8905a")
    p = [box((0.6, 0.02, 0.09), (0, sy * 0.2, 0.05 + k * 0.11), m=H_) for sy in (-1, 1) for k in range(3)] + [box((0.02, 0.4, 0.09), (sx * 0.29, 0, 0.05 + k * 0.11), m=H_) for sx in (-1, 1) for k in range(3)] + [box((0.6, 0.4, 0.015), (0, 0, 0.01), m=H_)]
    p += [sphere(0.06, (rng.uniform(-0.22, 0.22), rng.uniform(-0.14, 0.14), 0.30 + rng.uniform(0, 0.05)), seg=8, rings=6, m=KL("d8401a", 0.45)) for _ in range(16)]
    out.append(join(p, "krat"))
    S = Sdf(0.02).ell((0, 0, 0), (0.055, 0.12, 0.055), (0.2, 0, 0)).ell((0, 0.11, 0.055), (0.030, 0.034, 0.032)).cap((0, 0.06, 0.02), (0, 0.10, 0.05), 0.035, 0.026).cap((0, -0.10, -0.02), (0, -0.19, -0.035), 0.03, 0.022)
    d = S.mesh(0.012, KL("7c8490", 0.8), "duif")
    d = join([d, cyl(0.007, 0.03, (0, 0.152, 0.052), "y", seg=5, r2=0.002, m=KL("3a3028"))], "duif")
    out.append(d)
    out.append(mesh("duif_vleugel", [(0, 0.05, 0), (0, -0.07, 0), (0.17, -0.05, 0.0), (0.24, -0.10, 0.0), (0.15, 0.05, 0)], [(0, 1, 2, 4), (2, 3, 4), (4, 2, 1, 0), (4, 3, 2)], KL("9aa2ac", 0.8), smooth=False))
    # bag with the passports
    L = mat("tasleer", hexc("6a3a1c"), 0.6, tex="leather", uv=4)
    out.append(join([box((0.34, 0.13, 0.26), (0, 0, 0), bv=0.035, m=L), box((0.35, 0.05, 0.14), (0, -0.06, 0.06), bv=0.02, m=L), tube([(-0.16, 0, 0.12), (-0.1, 0, 0.42), (0.1, 0, 0.42), (0.16, 0, 0.12)], r=0.012, seg=6, n=5, m=L), box((0.05, 0.02, 0.05), (0, -0.09, 0.0), m=mat("goud", hexc("b8872f"), 0.28, 1.0))], "tas"))
    # stone parapet along the river (4 m) and a boat
    K = KALK("c4b898")
    out.append(join([box((4.0, 0.42, 0.85), (0, 0, 0.42), m=K), box((4.0, 0.55, 0.16), (0, 0, 0.90), bv=0.03, seg=1, m=K)], "muurtje"))
    W_ = KL("e8ecec", 0.4)
    hull = [[(s * w, y, z) for s, z in ((-1, 1.3), (-0.85, 0.1), (0.85, 0.1), (1, 1.3))] for y, w in ((-19, 2.6), (-18, 3.0), (10, 3.0), (16, 2.2), (19, 0.3))]
    p = [loft(hull, W_, "romp", smooth=30), box((5.4, 24, 1.9), (0, -4, 2.2), bv=0.1, seg=1, m=RUIT()), box((5.7, 25, 0.12), (0, -4, 3.2), m=W_), box((3, 3, 1.4), (0, 10.5, 2.0), m=W_)]
    p += [box((0.12, 0.14, 1.9), (s * 2.72, -15.5 + i * 2.9, 2.2), m=W_) for s in (-1, 1) for i in range(9)]
    out.append(join(p, "boot"))
    # bridge lamps with statues: pillar with golden top
    out.append(join([box((1.8, 1.8, 6.5), (0, 0, 3.25), bv=0.15, seg=1, m=K), box((2.3, 2.3, 0.5), (0, 0, 6.6), bv=0.1, seg=1, m=K), Sdf(0.1).ell((0, 0, 7.7), (0.4, 1.0, 0.5)).cap((0, 0.7, 7.9), (0, 1.15, 8.6), 0.28, 0.18).ell((0, 1.3, 8.7), (0.16, 0.35, 0.18)).cap((0.2, 0.7, 7.4), (0.25, 1.1, 6.9), 0.12, 0.08).cap((-0.2, 0.7, 7.4), (-0.25, 1.3, 7.3), 0.12, 0.08).cap((0.2, -0.6, 7.4), (0.2, -0.8, 6.85), 0.14, 0.08).cap((-0.2, -0.6, 7.4), (-0.2, -0.6, 6.85), 0.14, 0.08).mesh(0.10, mat("goud", hexc("b8872f"), 0.28, 1.0), "paard")], "zuil_goud"))
    return out


def scooter_body(col="5f8f8a", full=True):
    """step-through scooter, wheels on z = 0, front to +y. Origin under the seat."""
    L = mat("lak_" + col, hexc(col), 0.25, 0.1)
    B, CH, Z = mat("band", (0.016, 0.016, 0.017), 0.9), CHR(), mat("zadelbruin", hexc("5a3018"), 0.6, tex="leather", uv=4)
    p = []
    for y in (-0.42, 0.80):
        p.append(lathe([(0.13, -0.045), (0.20, -0.05), (0.225, -0.03), (0.23, 0), (0.225, 0.03), (0.20, 0.05), (0.13, 0.045)], 22, B, loc=(0, y, 0.23), rot=(0, P / 2, 0)))
        p.append(lathe([(0.13, -0.03), (0.10, -0.015), (0.03, -0.03), (0.0, -0.03)], 16, CH, loc=(0, y, 0.23), rot=(0, P / 2, 0)))
        p.append(lathe([(0.13, 0.03), (0.10, 0.015), (0.03, 0.03), (0.0, 0.03)], 16, CH, loc=(0, y, 0.23), rot=(0, P / 2, 0)))
    s = Sdf(0.05).ell((0, -0.42, 0.50), (0.20, 0.40, 0.22)).ell((0.13, -0.40, 0.42), (0.10, 0.28, 0.15)).ell((-0.13, -0.40, 0.42), (0.10, 0.28, 0.15)).sub((0, -0.42, 0.18), (0.10, 0.30, 0.20), k=0.03)
    a = s.mesh(0.022, L, "kont")
    p.append(a)
    p.append(box((0.34, 0.62, 0.05), (0, 0.18, 0.27), bv=0.02, m=L))
    p += [box((0.02, 0.5, 0.012), (x, 0.18, 0.30), m=B) for x in (-0.1, -0.05, 0, 0.05, 0.1)]
    ring = []
    for z, y, w in ((0.28, 0.46, 0.18), (0.45, 0.52, 0.22), (0.70, 0.545, 0.23), (0.90, 0.53, 0.17), (1.0, 0.50, 0.07)):
        ring.append([(w * u, y - 0.10 * u * u * 0.9, z) for u in np.linspace(-1, 1, 11)])
    sh = loft(ring, L, "schild", closed=False)
    md = sh.modifiers.new("s", "SOLIDIFY")
    md.thickness = 0.02
    apply_mods(sh)
    p.append(sh)
    p.append(Sdf(0.03).ell((0, 0.80, 0.42), (0.085, 0.26, 0.13)).sub((0, 0.80, 0.20), (0.06, 0.3, 0.22), k=0.02).mesh(0.018, L, "spat"))
    p.append(tube([(0, 0.79, 0.35), (0, 0.62, 0.8), (0, 0.55, 1.0)], r=0.03, seg=8, n=3, m=L))
    p.append(sphere(1, (0, -0.30, 0.755), (0.135, 0.36, 0.06), seg=18, rings=10, m=Z))
    p.append(sphere(0.05, (0, -0.83, 0.55), (1, 0.4, 0.8), seg=12, rings=8, m=mat("achterlicht", hexc("8a0a08"), 0.2, emit=(1.0, 0.03, 0.01, 1.6))))
    p.append(box((0.19, 0.012, 0.13), (0, -0.84, 0.42), m=KL("f0e8c8", 0.5)))
    p.append(tube([(0.12, -0.25, 0.20), (0.16, -0.5, 0.20), (0.16, -0.75, 0.24)], r=0.032, seg=8, n=3, m=CH))
    return p


def stuur_scooter(col):
    """thief's bars"""
    L, CH, B = mat("lak_" + col, hexc(col), 0.25, 0.1), CHR(), mat("rubber", (0.016, 0.016, 0.017), 0.85)
    return [Sdf(0.03).ell((0, 0.53, 1.04), (0.10, 0.09, 0.07)).cap((-0.24, 0.48, 1.05), (0.24, 0.48, 1.05), 0.03, 0.03).mesh(0.014, L, "kop"), sphere(0.065, (0, 0.615, 1.045), (1, 0.4, 1), seg=14, rings=8, m=mat("koplamp", hexc("f4f4ee"), 0.1, emit=(1.0, 0.95, 0.82, 3.0)))] + [cyl(0.018, 0.13, (s * 0.31, 0.46, 1.05), "x", seg=10, m=B) for s in (-1, 1)]


ZIT = dict(pelvis=(0, -0.28, 0.88), chest=(0, -0.20, 1.20), neck=(0, -0.13, 1.42), shL=(-0.19, -0.16, 1.36), shR=(0.19, -0.16, 1.36), elL=(-0.30, 0.08, 1.20), elR=(0.30, 0.08, 1.20), wrL=(-0.32, 0.36, 1.08), wrR=(0.32, 0.36, 1.08),
           hipL=(-0.10, -0.26, 0.84), hipR=(0.10, -0.26, 0.84), knL=(-0.16, 0.16, 0.80), knR=(0.16, 0.16, 0.80), anL=(-0.13, 0.12, 0.38), anR=(0.13, 0.12, 0.38))


def dief():
    """he can look round and throw things: right arm loose"""
    b = join(scooter_body("1c1c20") + stuur_scooter("1c1c20"), "dief_scooter")
    man = person("dief", ZIT, top="23262c", legs="2a3040", shoes="d8d4cc", headkw=dict(hair="1a1410", style="kort", beard="1a1410"), gloves="141414", split=("armR",), extra=lambda Q_: [
        Sdf(0.03).ell(Q_["neck"] + (0, 0.02, 0.155), (0.108, 0.125, 0.09)).sub(Q_["neck"] + (0, 0.05, 0.055), (0.2, 0.2, 0.085), k=0.01).mesh(0.010, KL("8a1a1a", 0.9), "muts")])
    return [b, man]


def scoot():
    """what the player sees: teal scooter with round clock, hands with thin leather gloves. Same layout as `bike`."""
    col = "5f8f8a"
    L = mat("lak_" + col, hexc(col), 0.25, 0.1)
    L.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 1.0
    CH, B, Z = CHR(), mat("rubber", (0.016, 0.016, 0.017), 0.85), mat("zwart", (0.012, 0.012, 0.013), 0.45)
    bd = [o for o in scooter_body(col)]
    bars = []
    z0 = 1.02
    bars.append(Sdf(0.04).ell((0, 0.60, z0), (0.125, 0.115, 0.075)).cap((-0.27, 0.52, z0 + 0.015), (0.27, 0.52, z0 + 0.015), 0.034, 0.034).cap((0, 0.60, z0 - 0.05), (0, 0.62, z0 - 0.30), 0.06, 0.045).mesh(0.009, L, "kop"))
    bars.append(lathe([(0, 0.002), (0.062, 0.002), (0.070, 0.0), (0.072, -0.02), (0.062, -0.05)], 28, CH, loc=(0, 0.705, z0 + 0.0), rot=(-P / 2, 0, 0)))
    bars.append(sphere(0.060, (0, 0.70, z0), (1, 0.35, 1), seg=18, rings=10, m=mat("koplamp", hexc("f4f4ee"), 0.1, emit=(1.0, 0.95, 0.82, 3.0))))
    rot = (0.55, 0, 0)
    p1, nd = dial("needle_speed", 0.050, 120, 20, 2, (0, 0.575, z0 + 0.083), rot, "km/h", face="f0ead8", fmt=lambda v: str(v))
    for o in p1:
        for i, m in enumerate(o.data.materials):
            if m and m.name == "opdruk":
                o.data.materials[i] = KL("1a1a1a", 0.5)
    bars += p1
    bars.append(lathe([(0.052, -0.03), (0.060, -0.02), (0.058, 0.002), (0.05, 0.004)], 32, CH, loc=(0, 0.575, z0 + 0.080), rot=rot))
    # the needle turns with the bars: it stays a separate object below
    MI = mat("spiegelglas", hexc("cfd6dc"), 0.03, 1.0)
    for x in (-1, 1):
        d = np.array((x * 0.15, -0.045, -0.004))
        d /= np.linalg.norm(d)
        c = np.array((x * 0.325, 0.50, z0 + 0.018))
        rr = Vector((0, 0, 1)).rotation_difference(Vector(d)).to_euler()
        prof = [(0.0, -0.062), (0.0225, -0.062), (0.0225, -0.057)]
        for i in range(12):
            zz = -0.055 + i * 0.0095
            prof += [(0.0168, zz), (0.0182, zz + 0.002), (0.0182, zz + 0.006), (0.0168, zz + 0.008)]
        bars.append(lathe(prof + [(0.0, 0.061)], 18, B, loc=c, rot=rr))
        q = c - d * 0.10
        pv = q + np.array((0, 0.035, -0.004))
        lv = [pv, pv + d * 0.05 + (0, 0.022, -0.004), pv + d * 0.12 + (0, 0.020, -0.012), pv + d * 0.185 + (0, 0.004, -0.016)]
        bars.append(tube(lv, r=[0.009, 0.0075, 0.006, 0.0075], seg=10, n=6, m=CH, flat=0.65))
        b = c - d * 0.13
        bars.append(tube([b + (0, 0.0, 0.01), b + (x * 0.02, 0.03, 0.10), b + (x * 0.10, 0.04, 0.17)], r=0.0052, seg=8, n=8, m=CH))
        mc = b + np.array((x * 0.135, 0.04, 0.19))
        bars.append(place(lathe([(0, -0.012), (0.045, -0.010), (0.056, 0), (0.054, 0.005)], 26, CH), mc, (P / 2 - 0.17, 0, x * 0.20)))
        g = place(lathe([(0.0, 0.0), (0.052, 0.0), (0.054, -0.002)], 26, MI), mc + (0, -0.006, 0.001), (P / 2 - 0.17, 0, x * 0.20))
        g.name = "mirror"
        bars.append(g)
        h = hand("hand", curl=(62, 78, 52), m=mat("rijhand", hexc("7a5432"), 0.62, tex="leather", uv=5), m2=mat("rijhand2", hexc("5a3c22"), 0.75, tex="leather", uv=5), armor=None, arm=mat("trui", hexc("8a8468"), 0.9, tex="fabric", uv=9), wrist=-24, thumb=((-0.55, 0.7, -0.6), (0.2, 0.75, -0.75), (0.75, 0.35, -0.55)))
        if x < 0:
            co = getco(h)
            co[:, 0] *= -1
            setco(h, co)
            h.data.flip_normals()
        M = Matrix.Translation(Vector(c + d * 0.004)) @ Euler((0.30, 0, x * -0.24)).to_matrix().to_4x4() @ Matrix.Translation(Vector((0, -0.040, 0.034)))
        h.data.transform(M)
        bars.append(h)
    # wind screen
    GL = mat("ruit", hexc("a9b7bd"), 0.05, 0.0, alpha=0.16, double=True)
    J = mat("bandplooi", hexc("8a7a5a"), 0.85, tex="fabric", uv=22)
    lg = Sdf(0.03)
    for x in (-1, 1):
        lg.cap((x * 0.10, -0.16, 0.83), (x * 0.150, 0.22, 0.80), 0.088, 0.066, k=0.02).cap((x * 0.150, 0.22, 0.80), (x * 0.13, 0.20, 0.38), 0.066, 0.052, k=0.02)
    legs = lg.mesh(0.010, J, "legs", noise=folds([(-0.15, 0.22, 0.80), (0.15, 0.22, 0.80)], 0.007))
    decimate(legs, 0.4)
    boxuv(legs)
    shoes = Sdf(0.02)
    for x in (-1, 1):
        shoes.cap((x * 0.13, 0.17, 0.33), (x * 0.135, 0.34, 0.32), 0.044, 0.036)
    legs = join([legs, shoes.mesh(0.010, KL("3a2418", 0.45), "schoen")], "legs")
    body = join(bd, "bike")
    br = join(bars, "bars")
    bake_ao([body, br, legs], dist=0.14, samples=20, strength=0.85, spread=False)
    piv = np.array((0, 0.575, 1.05))
    setco(br, getco(br) - piv)
    br.location = piv
    return [body, br, legs, nd]


if __name__ == "__main__":
    reset()
    what = sys.argv[1]
    if what == "scooter":
        a = scoot()
        export("r_scooter", a)
        if SHOW:
            shot(OUT + "/img/r_scooter.png", cam=(0, 0.02, 1.50), look=(0, 0.9, 1.22), fov=90, res=(1100, 620), spp=24)
    elif what == "stad":
        a = [pand("pand1", 15.0, 1), pand("pand2", 12.5, 5, "e0d4b8"), pand("pand3", 17.5, 9, "cfc0a0"), pand("pand4", 10.0, 14, "ddcfae"), pand_ver("pand1_ver", 15.0, "d9cbab"), pand_ver("pand2_ver", 12.5, "e0d4b8"), pand_ver("pand3_ver", 17.5, "cfc0a0"), pand_ver("pand4_ver", 10.0, "ddcfae"), brugdeel(), eiffel(), boog(), terras(2)] + klein()
        for o in a:
            print(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons), flush=True)
        bake_ao([o for o in a if o.name.startswith(("pand", "terras", "kraam", "metro", "boog"))], dist=1.6, samples=16, strength=0.85, ground=0.0)
        d = dief()
        bake_ao(d + [o for x in d for o in x.children], dist=0.3, samples=16, strength=0.8, spread=False)
        a += d + [o for x in d for o in x.children]
        export("r_parijs", a)
        if SHOW:
            X = {"pand1": (-16, 0), "pand2": (-2, 0), "pand3": (13.2, 0), "pand4": (27, 0), "eiffel": (90, 330), "boog": (-75, 90), "terras": (-3, -3), "zuil": (6, -4.5), "metro": (10, -5), "lamp": (-9, -5), "bank": (-13, -5), "boeken": (16, -5), "paaltje": (4, -6), "kraam": (-18, -4), "baguette": (1, -9), "krat": (2, -9), "duif": (0, -9), "duif_vleugel": (0.5, -9), "tas": (3, -9), "muurtje": (22, -6), "boot": (-60, -20), "zuil_goud": (27, -8), "dief_scooter": (-1.5, -8.5), "dief": (-1.5, -8.5)}
            for o in a:
                if o.name in X:
                    o.location = (*X[o.name], 0.02 if o.name not in ("duif", "tas", "duif_vleugel", "baguette") else 0.3)
            box((900, 900, 0.02), (0, 50, -0.02), m=mat("straat", hexc("6a6864"), 0.9))
            shot(OUT + "/img/r_parijs1.png", (4, -26, 5.0), (3, 0, 8.5), 78, (1500, 800), 20)
            shot(OUT + "/img/r_parijs2.png", (1.5, -14, 1.7), (-1.2, -5, 1.0), 62, (1300, 750), 24)
