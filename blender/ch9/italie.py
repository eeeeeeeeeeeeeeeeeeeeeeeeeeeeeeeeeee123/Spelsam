"""Level 2: Italy. The volcano, a village of stucco and terracotta, a viaduct, the three-wheeler."""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from parijs import *
from stad import PAN, STUC, dak
from lib import fbm, setcol
from terrain import boulder
from dieren import maak

NAT = lambda c="a89878": mat("natsteen_" + c, hexc(c), 0.95, tex="r_blok", uv=0.42, bump=1.0)
GRO = lambda c="3f6a44": KL(c, 0.75)
LAVA = lambda: mat("lava", hexc("ffffff"), 0.8, tex="r_lava", uv=0.5)


def huis(name, W, D, fl, seed, col, lu="3f6a44", door="5a3a22"):
    """stucco house: shutters, balcony, tiles; the foot goes 4 m below the ground because of the slope"""
    r = np.random.default_rng(seed)
    H = 3.1 * fl + 0.3
    S, q = STUC(col), Q()
    p = [box((W, D, H + 4), (0, D / 2, H / 2 - 2), m=S), box((W + 0.05, D + 0.05, 1.0), (0, D / 2, 0.1), m=NAT())]
    p += dak(W, D, H, H + D * 0.17, PAN("b5623c"), 0.45, D / 2)
    x = W / 2
    for s in (-1, 1):
        o = mesh("gevel", [(s * x, 0, H), (s * x, D, H), (s * x, D / 2, H + D * 0.17)], [(0, 1, 2), (2, 1, 0)], S, smooth=False)
        boxuv(o)
        p.append(o)
    n = max(2, round(W / 2.4))
    dx = W / n
    dd = int(r.integers(n))
    for f in range(fl):
        z = f * 3.1
        for i in range(n):
            xx = -W / 2 + (i + 0.5) * dx
            if f == 0 and i == dd:
                q.wall(NAT("c8b898"), xx, 0, 0, 1.5, 2.6, 0, 0.03)
                q.wall(HOUT(door), xx, 0, 0, 1.05, 2.25, 0, 0.05)
                p.append(cyl(0.02, 0.06, (xx + 0.36, -0.07, 1.1), "y", seg=6, m=CHR()))
                continue
            big = f == 0 and r.random() < 0.35
            w, h, z0 = (1.7, 2.2, 0.2) if big else (0.95, 1.45, z + 0.95)
            q.wall(NAT("d8c8a8"), xx, 0, z0 - 0.08, w + 0.24, h + 0.18, 0, 0.02)
            q.wall(RUIT(), xx, 0, z0, w, h, 0, 0.04)
            q.wall(KL("e8e0cc"), xx, 0, z0, 0.06, h, 0, 0.055)
            if not big:
                a = r.random()
                for s in (-1, 1):
                    if a < 0.75:  # open shutters
                        p.append(box((w / 2, 0.05, h), (xx + s * (w * 0.75 + 0.06), -0.06, z0 + h / 2), m=GRO(lu)))
                        for k in range(5):
                            q.wall(KL("2a4a30"), xx + s * (w * 0.75 + 0.06), -0.06, z0 + 0.12 + k * h / 5.2, w / 2 - 0.10, 0.10, 0, 0.032)
                if f and r.random() < 0.5:  # balcony with flowers
                    p.append(box((w + 0.9, 0.75, 0.10), (xx, -0.38, z + 0.55), m=NAT("c8b898")))
                    p += reling(xx - w / 2 - 0.4, xx + w / 2 + 0.4, 0, z + 0.6, 0.85, 0.70)
                    for k in range(7):
                        p.append(sphere(0.12, (xx - w / 2 - 0.3 + k * 0.25, -0.74, z + 1.25), (1, 0.8, 0.8), seg=6, rings=5, m=KL(["c02a3a", "e06a8a", "3f6a2a"][k % 3], 0.8)))
    for s, side in ((-1, 3), (1, 2)):
        for f in range(fl):
            for y in np.arange(1.8, D - 1, 3.2):
                q.wall(RUIT(), y, s * W / 2, f * 3.1 + 1.0, 0.85, 1.3, side, 0.03)
    if r.random() < 0.7:
        p.append(box((0.8, 0.8, 1.6), (W * 0.25, D * 0.62, H + D * 0.17 - 0.2), m=NAT()))
        p.append(box((1.0, 1.0, 0.12), (W * 0.25, D * 0.62, H + D * 0.17 + 0.65), m=PAN("b5623c")))
    return join(p + q.obs(), name)


def toren():
    """bell tower, about to fall. Foot at the origin."""
    N, S = NAT("c0ae8c"), STUC("dcc49a")
    p, q = [box((4.6, 4.6, 22), (0, 0, 9), m=S)], Q()
    for z in (0.6, 7, 13.5, 20):
        p.append(box((5.0, 5.0, 0.45), (0, 0, z), bv=0.08, seg=1, m=N))
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.append(box((1.0, 1.0, 4.2), (sx * 1.8, sy * 1.8, 22.1), m=S))
    p.append(box((5.2, 5.2, 0.5), (0, 0, 24.4), bv=0.08, seg=1, m=N))
    p.append(cyl(3.5, 3.2, (0, 0, 26.2), seg=4, r2=0.05, rot=(0, 0, P / 4), m=PAN("b5623c")))
    p.append(lathe([(0.0, 1.2), (0.3, 1.15), (0.45, 0.6), (0.75, 0.1), (0.8, 0.0), (0.7, 0.0)], 18, mat("brons", hexc("8a6a2c"), 0.4, 0.9), loc=(0, 0, 21.4)))
    p.append(box((0.10, 0.10, 1.6), (0, 0, 28.4), m=IJZER()))
    p.append(box((0.8, 0.10, 0.10), (0, 0, 28.7), m=IJZER()))
    for s in range(4):
        q.wall(RUIT(), 0, 2.3 if s in (1, 2) else -2.3, 9, 0.8, 2.0, s, 0.03)
    p.append(cyl(1.3, 0.1, (0, -2.32, 16.6), "y", seg=28, m=KL("efe8d4", 0.5)))
    p.append(box((0.10, 0.08, 0.95), (0, -2.42, 16.95), m=IJZER()))
    p.append(box((0.7, 0.08, 0.10), (0.3, -2.42, 16.6), m=IJZER()))
    return join(p + q.obs(), "toren")


def kerk():
    S, N, q = STUC("e2cfa8"), NAT("c0ae8c"), Q()
    p = [box((13, 22, 14), (0, 11, 3), m=S)] + dak(13, 22, 10, 10.05, PAN("b5623c"), 0.1, 11)[:0]
    v = [(-6.9, -0.3, 9.9), (0, -0.3, 13.6), (6.9, -0.3, 9.9), (-6.9, 22.3, 9.9), (0, 22.3, 13.6), (6.9, 22.3, 9.9)]
    o = mesh("d", v, [(0, 1, 4, 3), (1, 2, 5, 4)], PAN("b5623c"), smooth=False)
    setuv(o, np.array([(a[1], a[0]) for a in v]))
    g = mesh("g", [(-6.5, 0, 9.9), (6.5, 0, 9.9), (0, 0, 13.4), (-6.5, 22, 9.9), (6.5, 22, 9.9), (0, 22, 13.4)], [(0, 1, 2), (5, 4, 3)], S, smooth=False)
    boxuv(g)
    p += [o, g]
    for s in (-1, 1):
        p.append(box((0.9, 0.35, 10), (s * 6.0, -0.15, 5), m=N))
        p.append(box((0.7, 0.35, 8.5), (s * 2.6, -0.15, 4.2), m=N))
    p.append(box((13.6, 0.6, 0.6), (0, -0.2, 9.9), bv=0.08, seg=1, m=N))
    q.wall(HOUT("5a3a22"), 0, 0, 0, 2.6, 4.2, 0, 0.05)
    p.append(cyl(1.3, 0.12, (0, -0.02, 4.2), "y", seg=24, m=HOUT("5a3a22")))
    p.append(cyl(1.25, 0.15, (0, -0.02, 8.0), "y", seg=28, m=RUIT()))
    p.append(lathe([(1.25, -0.1), (1.5, -0.1), (1.5, 0.1), (1.25, 0.1)], 28, N, loc=(0, -0.05, 8.0), rot=(P / 2, 0, 0)))
    for i in range(3):
        p.append(box((6 - i * 0.7, 1.4 - i * 0.4, 0.18), (0, -0.5, 0.09 + i * 0.18), m=N))
    return join(p + q.obs(), "kerk")


def ape():
    """three-wheeled van with crates of lemons, front to +y"""
    L, G = mat("lak_6f9a8a", hexc("6f9a8a"), 0.35, 0.1), mat("glas_d", (0.02, 0.03, 0.035), 0.06)
    B = mat("band", (0.016, 0.016, 0.017), 0.9)
    p = []
    rows = [[(w * math.sin(t), y, 0.42 + (h - 0.42) * (0.5 + 0.5 * math.cos(t)) ** 0.42) for t in np.linspace(-P, P, 25)[:-1]] for y, w, h in ((0.25, 0.63, 1.60), (0.55, 0.64, 1.62), (0.95, 0.60, 1.50), (1.18, 0.50, 1.05), (1.32, 0.34, 0.85))]
    p.append(loft(rows, L, "cab", smooth=40))
    p.append(mesh("ruit", [(-0.46, 1.03, 1.05), (0.46, 1.03, 1.05), (0.42, 0.94, 1.44), (-0.42, 0.94, 1.44)], [(1, 0, 3, 2)], G, smooth=False))
    p[-1].location.y = 0.09
    for s in (-1, 1):
        p.append(box((0.02, 0.42, 0.42), (s * 0.625, 0.55, 1.20), (0, s * -0.05, 0), m=G))
        p.append(lathe([(0.12, -0.05), (0.21, -0.05), (0.23, 0), (0.21, 0.05), (0.12, 0.05), (0.02, 0.03)], 18, B, loc=(s * 0.60, -0.85, 0.23), rot=(0, P / 2, 0)))
    p.append(box((0.50, 0.02, 0.32), (0, 0.235, 1.28), m=G))
    p.append(lathe([(0.12, -0.05), (0.21, -0.05), (0.23, 0), (0.21, 0.05), (0.12, 0.05), (0.02, 0.03)], 18, B, loc=(0, 1.12, 0.23), rot=(0, P / 2, 0)))
    p.append(sphere(0.08, (0, 1.34, 0.72), (1, 0.4, 1), seg=14, rings=8, m=mat("koplamp", hexc("f4f4ee"), 0.1, emit=(1.0, 0.95, 0.82, 2.0))))
    p.append(box((1.34, 1.55, 0.06), (0, -0.62, 0.50), m=L))
    p += [box((1.34, 0.04, 0.32), (0, y, 0.66), m=L) for y in (-1.38,)] + [box((0.04, 1.55, 0.32), (s * 0.66, -0.62, 0.66), m=L) for s in (-1, 1)]
    r = np.random.default_rng(2)
    for i in range(4):
        x, y = (i % 2 - 0.5) * 0.62, -0.30 - (i // 2) * 0.66
        z = 0.54
        p += [box((0.56, 0.03, 0.30), (x, y + s * 0.28, z + 0.15), m=HOUT("b8905a")) for s in (-1, 1)] + [box((0.03, 0.56, 0.30), (x + s * 0.27, y, z + 0.15), m=HOUT("b8905a")) for s in (-1, 1)]
        p += [sphere(0.075, (x + r.uniform(-0.2, 0.2), y + r.uniform(-0.2, 0.2), z + 0.28), (1, 1.2, 1), seg=7, rings=6, m=KL("f0c820", 0.5)) for _ in range(9)]
    for s in (-1, 1):
        p.append(box((0.10, 0.02, 0.07), (s * 0.55, -1.41, 0.50), m=mat("achterlicht", hexc("8a0a08"), 0.2, emit=(1.0, 0.03, 0.01, 1.6))))
    p.append(box((0.30, 0.012, 0.10), (0, -1.41, 0.50), m=KL("f0e8c8", 0.5)))
    return join(p, "ape")


def brug():
    """20 m of viaduct with a tall arch pier in the middle; deck top at z = 0, along y"""
    N = NAT("b8a684")
    p = [box((11.4, 20, 1.3), (0, 0, -0.68), m=N)]
    for s in (-1, 1):
        p.append(box((0.45, 20, 1.0), (s * 5.45, 0, 0.45), m=N))
        p.append(box((0.62, 20, 0.16), (s * 5.45, 0, 1.0), bv=0.03, seg=1, m=N))
    pr = [(-10, -1.2), (10, -1.2), (10, -10)] + [(7.6 * math.cos(a) + 0.0, -9.5 + 7.6 * math.sin(a)) for a in np.linspace(0, P, 13)] + [(-10, -10)]
    a = extrude([(y, z) for y, z in pr], 9.6, N, rot=(P / 2, 0, P / 2))
    co = getco(a)
    setco(a, co - (co[:, 0].mean(), 0, 0))
    p.append(a)
    p += [box((9.6, 2.4, 34), (0, s * 8.8, -26), m=N) for s in (-1, 1)]
    return join(p, "brugstuk")


def vulkaan():
    r = np.random.default_rng(3)
    na, nr = 128, 46
    R0, H = 1900.0, 960.0

    def hh(x, y):
        d = np.hypot(x, y)
        a = np.arctan2(y, x)
        t = np.clip(d / R0, 0, 1)
        h = H * (1 - t) ** 2.1 * 1.08
        rim = 150
        h = np.where(d < rim, H * (1 - rim / R0) ** 2.1 * 1.08 - (rim - d) * 0.75, h)
        n = fbm(x / 420 + 9, y / 420, 5, 3) - 0.5
        g = fbm(np.cos(a) * 5 + 11, np.sin(a) * 5 + t * 1.4, 4, 8, ridged=True) - 0.5
        k = np.clip(d / 500, 0.15, 1) * (1 - t) ** 0.4
        return h + 190 * n * k + 150 * g * k
    v, f = [], []
    rs = np.concatenate([np.linspace(0, 200, 10), np.geomspace(230, R0, nr - 10)])
    for i, d in enumerate(rs):
        for j in range(na):
            a = 2 * P * j / na
            x, y = d * math.cos(a), d * math.sin(a)
            v.append((x, y, float(hh(np.array(x), np.array(y)))))
            if i:
                b, c = i * na, (j + 1) % na
                f.append((b - na + j, b + j, b + c, b - na + c))
    M = mat("vulkaan", hexc("5a504a"), 1.0, tex="rock", uv=0.006, bump=1.6)
    o = mesh("vulkaan", v, f, M)
    recalc_(o)
    co = getco(o)
    s = np.clip(1.15 - co[:, 2] / 800, 0.32, 1) * (0.75 + 0.5 * fbm(co[:, 0] / 160, co[:, 1] / 160, 4, 5))
    setcol(o, np.stack([s, s * 0.95, s * 0.86], -1).clip(0, 1))
    boxuv(o)
    # rivers of lava down the slope
    G = mat("gloei", (1.0, 0.25, 0.03), 0.8, emit=(1.0, 0.20, 0.02, 6.0))
    ob = [o]
    for a0, L_ in ((-1.95, 1100), (-1.50, 1450), (-1.10, 900), (-2.5, 700), (-0.5, 650), (0.6, 800)):
        a, d, vv, ff = a0, 135.0, [], []
        while d < 135 + L_:
            w = 26 * (1 - (d - 135) / L_) ** 0.5 * (0.6 + 0.8 * r.random()) + 3
            x, y = d * math.cos(a), d * math.sin(a)
            tx, ty = -math.sin(a), math.cos(a)
            for q in (-1, 0, 1):
                px, py = x + tx * w * q, y + ty * w * q
                vv.append((px, py, float(hh(np.array(px), np.array(py))) + 9 + (4 if q == 0 else 0)))
            k = len(vv)
            if k > 3:
                ff += [(k - 6, k - 3, k - 2, k - 5), (k - 5, k - 2, k - 1, k - 4)]
            a += r.normal(0, 0.028)
            d += 24
        ob.append(mesh("stroom", vv, ff, G))
        recalc_(ob[-1])
    return join(ob, "vulkaan")


def recalc_(o):
    from lib import recalc
    recalc(o)
    # up is outside
    import bmesh
    b = bmesh.new()
    b.from_mesh(o.data)
    if sum(f.normal.z * f.calc_area() for f in b.faces) < 0:
        bmesh.ops.reverse_faces(b, faces=b.faces[:])
    b.to_mesh(o.data)
    b.free()


def veer():
    """open car ferry, just leaving. Deck at z = 0 from y = 0 (ramp) to y = 58, 14 m wide"""
    W_, D, R_ = KL("eef0ee", 0.45), GRIND("5a6a62"), KL("1f4a86", 0.5)
    hull = [[(s * w, y, z) for s, z in ((-1, -0.22), (-0.96, -1.5), (-0.8, -4), (0.8, -4), (0.96, -1.5), (1, -0.22))] for y, w in ((2.5, 7.0), (12, 7.4), (46, 7.4), (56, 6.0), (63, 2.6), (66, 0.4))]
    p = [loft(hull, R_, "romp", smooth=30), box((14.0, 56, 0.24), (0, 30, -0.12), m=D), box((8.4, 5.6, 0.18), (0, 0.4, -0.22), (0.07, 0, 0), m=D)]
    for s in (-1, 1):
        p.append(box((0.30, 50, 2.3), (s * 7.05, 28, 1.1), m=W_))
        p.append(box((0.50, 50, 0.16), (s * 7.05, 28, 2.3), m=R_))
        p.append(box((1.2, 4.0, 5.0), (s * 6.4, 5, 2.5), bv=0.1, seg=1, m=W_))
        for i in range(9):
            p.append(cyl(0.35, 0.10, (s * 6.86, 12 + i * 4.4, 1.2), "x", seg=14, m=KL("e0522a" if i % 2 else "f2f0ea", 0.6)))
        p.append(tube([(s * 5.0, 41, 5.9), (s * 5.0, 50, 5.9)], r=[0.7, 0.7], seg=8, n=1, m=KL("e0522a", 0.6)))
    p.append(box((13.4, 13, 2.8), (0, 47, 3.9), m=W_))
    p.append(box((10.5, 9, 2.6), (0, 48, 6.6), bv=0.1, seg=1, m=W_))
    p.append(box((10.55, 0.3, 1.0), (0, 43.5, 6.9), m=RUIT()))
    for i in range(8):
        p.append(cyl(0.42, 0.12, (-5.4 + i * 1.55, 40.5, 4.1), "y", seg=14, m=RUIT()))
    p.append(cyl(1.3, 4.5, (0, 50, 9.8), seg=18, r2=1.15, m=R_))
    p.append(cyl(1.27, 0.9, (0, 50, 11.0), seg=18, r2=1.22, m=W_))
    for i, c in enumerate(("2a8a4a", "f2f0ea", "c8302a")):
        p.append(box((0.02, 0.8, 1.6), (0, 41.2 - 0.8 * i, 10.2), m=KL(c, 0.8)))
    p.append(cyl(0.06, 5, (0, 41.7, 9), seg=6, m=W_))
    p.append(box((9, 0.06, 1.1), (0, 40.45, 5.1 + 0.1), m=W_))
    p.append(text("STELLA DEL MARE", 0.9, 0.03, R_, (0, 40.40, 5.2), (P / 2, 0, 0)))
    return join(p, "veer")


def klein():
    out = []
    N = NAT()
    r = np.random.default_rng(5)
    out.append(join([box((0.5, 4.02, 1.5), (0, 0, 0.05), m=N), box((0.62, 4.02, 0.14), (0, 0, 0.84), bv=0.02, seg=1, m=N)], "muur"))
    out.append(boulder("bom", LAVA(), 3, (0.95, 0.85, 0.75), 0.07, 500))
    p = [cyl(0.05, 2.6, (0, 0, 1.3), seg=8, m=KL("8a8c8c")), extrude([(-0.75, -0.2), (0.55, -0.2), (0.85, 0), (0.55, 0.2), (-0.75, 0.2)], 0.04, KL("1f5a9a", 0.4), loc=(0.2, -0.06, 2.35), rot=(P / 2, 0, 0)), text("PORTO", 0.24, 0.01, KL("f4f4f0", 0.4), (0.12, -0.09, 2.35), (P / 2, 0, 0))]
    out.append(join(p, "bord_porto"))
    # laundry across the street, 8 m wide
    p = [tube([(-4.3, 0, 0.15), (0, 0, -0.25), (4.3, 0, 0.15)], r=0.012, seg=4, n=8, m=KL("d8d0c0"))]
    for i in range(9):
        x, w, h = -3.6 + i * 0.88, r.uniform(0.45, 0.8), r.uniform(0.6, 1.1)
        z = -0.24 + 0.022 * x * x
        c = KL(["f0ece0", "c84a3a", "4a7aa8", "e8c860", "f0ece0", "7a9a6a"][int(r.integers(6))], 0.9)
        v = [(x - w / 2 + w * u, 0.05 * math.sin(u * 7 + i), z - h * t) for t in (0, 0.5, 1) for u in np.linspace(0, 1, 5)]
        f = [(a + b * 5, a + b * 5 + 1, a + b * 5 + 6, a + b * 5 + 5) for a in range(4) for b in range(2)]
        p.append(mesh("was", v, f + [q[::-1] for q in f], c))
    out.append(join(p, "was"))
    # market umbrella with fruit, barrels
    p = [cyl(0.03, 2.4, (0, 0, 1.2), seg=8, m=HOUT())]
    for i in range(8):
        a, b = i * P / 4, (i + 1) * P / 4
        v = [(0, 0, 2.6), (1.7 * math.cos(a), 1.7 * math.sin(a), 2.1), (1.7 * math.cos(b), 1.7 * math.sin(b), 2.1)]
        p.append(mesh("z", v, [(0, 1, 2), (2, 1, 0)], KL("d8b040" if i % 2 else "f0e8d8", 0.85), smooth=False))
    for i in range(3):
        p.append(box((0.6, 0.5, 0.45), (-0.65 + i * 0.65, 0.1, 0.35), m=HOUT("b8905a")))
        p += [sphere(0.07, (-0.65 + i * 0.65 + r.uniform(-0.22, 0.22), 0.1 + r.uniform(-0.18, 0.18), 0.60), seg=7, rings=5, m=KL(["f0c820", "d8401a", "6a9a2a"][i], 0.5)) for _ in range(12)]
    out.append(join(p, "parasol"))
    H_ = HOUT("7a4a28")
    out.append(join([lathe([(0.0, 0.0), (0.27, 0.0), (0.33, 0.25), (0.35, 0.45), (0.33, 0.65), (0.27, 0.9), (0.0, 0.9)], 16, H_)] + [lathe([(0.300 + a, z - 0.03), (0.312 + a, z), (0.300 + a, z + 0.03)], 16, IJZER()) for z, a in ((0.12, 0.01), (0.33, 0.045), (0.57, 0.045), (0.78, 0.01))], "ton"))
    # quay with bollards (12 x 10, edge to +y at y = 0), lifebuoy ferry stays from chapter 8
    G_ = GRIND("9a9488")
    out.append(join([box((26, 60, 7), (0, -30, -3.5), m=G_), box((26, 0.5, 0.25), (0, -0.25, 0.12), m=N)][:1] + [cyl(0.22, 0.6, (x, -1.0, 0.3), seg=12, r2=0.28, m=IJZER()) for x in (-10, -7, 7, 10)], "kade"))
    return out


if __name__ == "__main__":
    reset()
    a = [huis("casa1", 8.4, 9, 2, 1, "dca85e"), huis("casa2", 10.5, 10, 3, 2, "c8704a", "5a7a8a"), huis("casa3", 7.0, 9, 3, 5, "e6cf98", "6a3a2a"), huis("casa4", 12.5, 11, 2, 7, "d88a6a", "3f6a44"), toren(), kerk(), ape(), brug(), veer()] + klein()
    for o in a:
        print(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons), flush=True)
    bake_ao([o for o in a if o.name not in ("bom",)], dist=1.4, samples=14, strength=0.85)
    a += [vulkaan()] + maak(["schaap"])
    export("r_italie", a)
    if SHOW:
        X = {"casa1": (-14, 0), "casa2": (-3.5, 0), "casa3": (6, 0), "casa4": (16.5, 0), "toren": (30, 6), "kerk": (42, 4), "ape": (2, -7), "brugstuk": (-60, 60), "muur": (-9, -5), "bom": (-6, -6), "bord_porto": (7, -5), "was": (-3, -4), "parasol": (-12, -4), "ton": (-10, -4), "kade": (0, 700), "veer": (80, 0), "vulkaan": (300, 3400), "schaap": (-1, -7.5)}
        for o in a:
            if o.name in X:
                o.location = (*X[o.name], 6 if o.name == "was" else 0.5 if o.name == "bom" else 0)
        box((400, 300, 0.02), (0, 0, -0.02), m=mat("straat", hexc("8a8272"), 0.9))
        shot(OUT + "/img/r_italie.png", (6, -26, 7.0), (6, 0, 6.5), 84, (1500, 800), 20)
