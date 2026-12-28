"""Level 10: home. Sandbags on the dike, the rescue boat, things that float through the street, the old ship with its wheelhouse, a windmill, and the hall where the party is."""
import bpy
from voertuig import *
from mensen import plat
from dieren import cut, paint_
from lib import fbm, setcol

SHOW = os.environ.get("SHOW")
WIT = lambda: KL("ece8de", 0.6)
JUTE = lambda: mat("jute", hexc("b09a68"), 0.95, tex="fabric", uv=7)
GRAS = lambda: mat("gras10", hexc("8a9a5a"), 0.95, tex="grass", uv=0.4)
KLEI = lambda: mat("klei10", hexc("8a7660"), 0.95, tex="dirt", uv=0.4)
HT = lambda c="8a6a44", uv=1.2: mat("hout10_" + c, hexc(c), 0.75, tex="wood", uv=uv)
STAAL = lambda c, r=0.5: mat("staal10_" + c, hexc(c), r, 0.35)
RUIT = lambda: mat("ruit10", hexc("141c22"), 0.08, 0.2)


def zak(at=(0, 0, 0), rz=0.0, seed=0, sx=1.0, k=0.16):
    r = np.random.default_rng(seed)
    b = Sdf(0.05).ell((0, 0, 0.09), (0.33 * sx, 0.20, 0.095)).ell((0.12, 0.02, 0.10), (0.22, 0.18, 0.10)).ell((-0.12, -0.01, 0.10), (0.22, 0.18, 0.095)).cap((0.30, 0, 0.09), (0.40, 0.02, 0.11), 0.05, 0.075)
    o = b.mesh(0.022, JUTE(), "zak", noise=lambda q: 0.010 * np.sin(q[..., 0] * 21 + seed) * np.sin(q[..., 1] * 26 + 2 * seed))
    decimate(o, k)
    boxuv(o)
    co = getco(o)
    c, s = math.cos(rz), math.sin(rz)
    setco(o, np.stack([co[:, 0] * c - co[:, 1] * s + at[0], co[:, 0] * s + co[:, 1] * c + at[1], co[:, 2] + at[2]], 1))
    return o


def zakken():
    o = [join([zak()], "zandzak")]
    r = np.random.default_rng(4)
    p, k = [], 0
    for lz, (nx, ny) in enumerate(((5, 3), (4, 3), (4, 2), (2, 1))):
        for i in range(nx):
            for j in range(ny):
                p.append(zak(((i - (nx - 1) / 2) * 0.68 + r.normal(0, 0.03), (j - (ny - 1) / 2) * 0.42 + r.normal(0, 0.02), lz * 0.165), r.normal(0, 0.08), k % 5, 1.0, 0.055))
                k += 1
    o.append(join(p, "stapel"))
    # carried in front of you
    p = [zak((0, 0.50, -0.42), 0.05, 2, 1.05)]
    for s in (-1, 1):
        a = Sdf(0.03).cap((s * 0.34, 0.02, -0.56), (s * 0.335, 0.36, -0.44), 0.062, 0.050)
        m = a.mesh(0.014, JAS("d8a020"), "mouw", noise=folds([(s * 0.335, 0.30, -0.45), (s * 0.34, 0.12, -0.52)], 0.007))
        decimate(m, 0.5)
        boxuv(m)
        h = Sdf(0.02).ell((s * 0.325, 0.43, -0.415), (0.034, 0.056, 0.05)).cap((s * 0.30, 0.42, -0.375), (s * 0.23, 0.47, -0.335), 0.017, 0.013)
        for f in range(4):
            h.cap((s * 0.33, 0.42 + f * 0.024, -0.43), (s * 0.29, 0.43 + f * 0.025, -0.49), 0.013, 0.011)
        p += [m, h.mesh(0.006, mat("oudhand", hexc("c89a7c"), 0.55), "hand")]
    o.append(join(p, "zakhand"))
    # work lamp on a tripod
    p = [tube([(0.36 * math.cos(a), 0.36 * math.sin(a), 0), (0, 0, 1.1)], r=0.014, seg=6, n=1, m=ZW()) for a in (0.5, 2.6, 4.7)] + [cyl(0.02, 0.7, (0, 0, 1.4), seg=8, m=ZW()), box((0.34, 0.09, 0.26), (0, 0, 1.85), bv=0.015, seg=1, m=KL("e0a818", 0.5)), box((0.29, 0.02, 0.21), (0, -0.045, 1.85), m=LICHT("ffe2b0", 5))]
    o.append(join(p, "werklamp"))
    return o


def prop():
    """the piece of dike that goes: 23 m"""
    pr = [(-16.6, 0), (16.6, 0), (2.6, 5.62), (-2.6, 5.62)]
    a = extrude(pr, 23.6, GRAS(), rot=(P / 2, 0, P / 2))
    co = getco(a)
    a_ = join([a, box((23.6, 2.9, 0.05), (0, 0, 5.63), m=mat("weg10", hexc("9a9486"), 0.9, tex="asphalt", uv=0.4))], "prop")
    boxuv(a_)
    print("prop", getco(a_).min(0), getco(a_).max(0))
    return a_


def vlet():
    """orange rescue boat: you stand at the wheel, the others sit in front of you; the deck is z = 0"""
    OR, GR, Z = LAK("e8641a"), KL("8a8e8c", 0.8), ZW()
    p = []
    rows = []
    for y, w, zb, zt in ((-1.55, 1.02, -0.36, 0.42), (-0.5, 1.10, -0.38, 0.42), (0.8, 1.12, -0.38, 0.45), (2.0, 1.02, -0.34, 0.53), (3.0, 0.74, -0.24, 0.66), (3.7, 0.36, -0.05, 0.78), (4.05, 0.03, 0.25, 0.86)):
        rows.append([(w * a, y, zb + (zt - zb) * b) for a, b in ((-1.0, 1.0), (-0.97, 0.55), (-0.82, 0.18), (-0.45, 0.0), (0.0, -0.06), (0.45, 0.0), (0.82, 0.18), (0.97, 0.55), (1.0, 1.0))])
    p.append(grid(rows, OR, "romp", smooth=50))
    p.append(grid([[(q[0] * 0.95, q[1] - 0.02, max(q[2], -0.02) + 0.01) for q in r] for r in rows], KL("c8ccc8", 0.7), "binnen", smooth=50))
    for s in (-1, 1):  # rubber fender with a rope
        L_ = [(s * w, y, z) for w, y, z in ((1.04, -1.55, 0.42), (1.12, -0.5, 0.42), (1.14, 0.8, 0.45), (1.04, 2.0, 0.53), (0.76, 3.0, 0.66), (0.38, 3.7, 0.78), (0.0, 4.10, 0.86))]
        p.append(tube(L_, r=0.085, seg=10, n=28, m=mat("fender", (0.02, 0.02, 0.022), 0.8)))
        p.append(tube([(a[0] * 1.06, a[1], a[2] - 0.12 - 0.05 * (i % 2)) for i, a in enumerate(L_)], r=0.014, seg=6, n=28, m=KL("e8e0d0", 0.9)))
    p.append(box((2.0, 3.6, 0.03), (0, 0.4, -0.02), m=mat("antislip", hexc("5a6062"), 0.95, tex="concrete", uv=1.5)))
    for y in (1.75, 2.6):
        p.append(box((1.85 if y < 2 else 1.45, 0.30, 0.05), (0, y, 0.36), bv=0.012, seg=1, m=HT("b08a58", 1.6)))
        p += [box((0.06, 0.24, 0.34), (s * 0.55, y, 0.18), m=GR) for s in (-1, 1)]
    # console with wheel, throttle, compass
    p += [box((0.62, 0.30, 0.90), (0, 0.80, 0.45), bv=0.03, seg=2, m=OR), box((0.68, 0.34, 0.05), (0, 0.80, 0.92), (0.35, 0, 0), bv=0.012, seg=1, m=Z), tube([(-0.31, 0.92, 0.90), (-0.29, 1.00, 1.22), (0.29, 1.00, 1.22), (0.31, 0.92, 0.90)], r=0.013, seg=8, n=8, m=RVS())]
    p += [cyl(0.052, 0.02, (-0.17, 0.715, 0.925), "z", seg=20, m=RVS()), cyl(0.045, 0.024, (-0.17, 0.715, 0.927), "z", seg=20, m=KL("f0ece0", 0.3)), box((0.05, 0.07, 0.03), (0.24, 0.72, 0.93), m=GR), tube([(0.24, 0.72, 0.94), (0.24, 0.78, 1.05)], r=0.010, seg=6, n=1, m=RVS()), sphere(0.022, (0.24, 0.785, 1.06), seg=10, rings=7, m=KL("c8241a", 0.4))]
    p += [cyl(0.016, 0.02, (x, 0.70, 0.915), "z", seg=10, m=LICHT(c, 1.6)) for x, c in ((0.10, "30ff60"), (0.14, "ff4030"))]
    # number and lamp on the bow
    p += [cyl(0.02, 0.35, (0, 3.75, 0.98), seg=8, m=RVS()), sphere(0.04, (0, 3.75, 1.17), seg=10, rings=7, m=LICHT("fff0c0", 4))]
    p += [text("REDDING", 0.2, 0.004, WIT(), (s * 1.115, 0.6 * s + 0.6, 0.12), (P / 2 + 0.12, 0, s * P / 2)) for s in (-1, 1)]
    a = join(p, "vlet")
    w = stuurwiel("vlet_stuur", R_=0.185, rim="1a1a1a", spoke="c4c6c9", hub="1a1a1a", mouw="d8a020")
    w.location = (0, 0.60, 1.00)
    w.rotation_euler = (0.95, 0, 0)
    bake_ao([a], dist=0.4, samples=14, strength=0.8, spread=False)
    # life buoy
    RO, WI = KL("e8481a", 0.6), KL("f0ece4", 0.6)
    ring = lambda a0, a1, m, r=0.062: tube([(0.29 * math.cos(t), 0.29 * math.sin(t), 0) for t in np.linspace(a0, a1, 9)], r=r, seg=12, n=1, m=m)
    q = []
    for k in range(4):
        q += [ring(k * P / 2 + 0.2, (k + 1) * P / 2 - 0.2, RO), ring((k + 1) * P / 2 - 0.2, (k + 1) * P / 2 + 0.2, WI, 0.064)]
        t = k * P / 2 + 0.785
        q.append(tube([(0.36 * math.cos(k * P / 2), 0.36 * math.sin(k * P / 2), 0), (0.43 * math.cos(t), 0.43 * math.sin(t), 0), (0.36 * math.cos((k + 1) * P / 2), 0.36 * math.sin((k + 1) * P / 2), 0)], r=0.011, seg=6, n=6, m=KL("e8e0d0", 0.9)))
    return [a, w, join(q, "boei")]


def drijf():
    o = []
    G_, Z = KL("2a4a3a", 0.5), ZW()
    p = [loft([[(-0.24, -0.28, 0), (0.24, -0.28, 0), (0.24, 0.24, 0), (-0.24, 0.24, 0)], [(-0.29, -0.36, 0.98), (0.29, -0.36, 0.98), (0.29, 0.36, 0.98), (-0.29, 0.36, 0.98)]], G_, "bak", closed=True, caps=True), box((0.62, 0.78, 0.05), (0, 0, 1.02), (0.06, 0, 0), bv=0.015, seg=1, m=KL("e88a1a", 0.5)), cyl(0.02, 0.5, (0, 0.42, 0.95), "x", seg=8, m=Z)] + [cyl(0.10, 0.05, (s * 0.26, 0.26, 0.10), "x", seg=14, m=Z) for s in (-1, 1)]
    o.append(join(p, "kliko"))
    B = mat("bast10", hexc("7a6450"), 0.95, tex="bark", uv=0.8)
    p = [tube([(-2.6, 0, 0), (-1, 0.05, 0.04), (1.0, -0.03, 0), (2.6, 0.08, 0.05)], r=[0.34, 0.30, 0.26, 0.20], seg=12, n=8, m=B)]
    r = np.random.default_rng(3)
    for k in range(9):
        a = 2 * P * k / 9 + r.uniform(-0.2, 0.2)
        p.append(tube([(-2.5, 0.2 * math.cos(a), 0.2 * math.sin(a)), (-2.9, 0.6 * math.cos(a), 0.6 * math.sin(a)), (-3.0 - r.uniform(0, 0.4), r.uniform(0.8, 1.3) * math.cos(a), r.uniform(0.8, 1.3) * math.sin(a))], r=[0.12, 0.06, 0.02], seg=6, n=4, m=B))
    for x, a in ((0.6, 0.9), (1.5, 2.4), (2.2, 0.4)):
        p.append(tube([(x, 0, 0), (x + 0.5, 0.7 * math.cos(a), 0.7 * math.sin(a)), (x + 1.2, 1.2 * math.cos(a), 1.3 * math.sin(a))], r=[0.10, 0.06, 0.015], seg=6, n=4, m=B))
    b = join(p, "boomstam")
    boxuv(b)
    o.append(b)
    # shed roof that floats, bus shelter, van, foot bridge
    H, D = HT("8a6a4a"), mat("dak10", hexc("5a5450"), 0.95, tex="r_blok", uv=1.2)
    p = [box((3.4, 1.45, 0.08), (0, s * 0.68, 0.36), (-s * 0.35, 0, 0), m=D) for s in (-1, 1)] + [box((3.2, 2.5, 0.5), (0, 0, -0.1), m=H), box((3.45, 0.18, 0.07), (0, 0, 0.62), m=KL("3a3634", 0.9))]
    o.append(join(p, "schuurdak"))
    ST = STAAL("2a5a8a")
    p = [box((4.2, 1.7, 0.14), (0, 0, 2.74), bv=0.03, seg=1, m=ST), box((4.25, 0.06, 0.26), (0, -0.86, 2.74), m=KL("f0c818", 0.5))] + [box((0.08, 0.08, 2.7), (x, 0.72, 1.35), m=ST) for x in (-2, -0.7, 0.7, 2)] + [box((0.08, 0.08, 2.7), (x, -0.5, 1.35), m=ST) for x in (-2, 2)] + [text("BUS 80", 0.2, 0.01, KL("141414"), (0, -0.895, 2.68), (P / 2, 0, 0))]
    o.append(join(p, "bushokje"))
    W = LAK("e4e4e0")
    p = [profiel([(-2.7, 0.35), (2.5, 0.35), (2.7, 0.9), (2.55, 1.2), (1.75, 1.35), (1.05, 2.42), (-2.65, 2.5), (-2.72, 0.6)], 1.95, W, bv=0.08, arches=[(1.7, 0.36, 0.42), (-1.6, 0.36, 0.42)]), profiel([(1.68, 1.42), (1.10, 2.28), (1.16, 2.31), (1.76, 1.45)], 1.7, RUIT(), bv=0)] + [box((0.02, 0.85, 0.72), (s * 0.985, 0.75, 1.82), m=RUIT()) for s in (-1, 1)] + [text("BAKKER BAS", 0.42, 0.01, KL("c8541a"), (s * 0.99, -1.2, 1.5), (P / 2, 0, s * P / 2)) for s in (-1, 1)]
    o.append(join(p, "busje"))
    BR = STAAL("4a6a4a")
    p = [box((22, 1.9, 0.18), (0, 0, 3.62), m=HT("7a5a3c"))] + [box((22, 0.10, 0.28), (0, s * 0.95, 3.58), m=BR) for s in (-1, 1)] + [box((22, 0.05, 0.05), (0, s * 0.95, 4.65), m=BR) for s in (-1, 1)] + [box((0.05, 0.05, 1.0), (x, s * 0.95, 4.15), m=BR) for s in (-1, 1) for x in np.linspace(-10.9, 10.9, 19)] + [box((5.0, 0.04, 0.62), (0, 1.0, 4.05), m=KL("f0c818", 0.5)), text("LAGE BRUG", 0.42, 0.02, KL("141414"), (0, 1.03, 3.9), (P / 2, 0, P))]
    o.append(join(p, "loopbrug"))
    # sea marks, container
    for n, c, k in (("ton_r", "c8241a", 0), ("ton_g", "1a7a3a", 1)):
        m = KL(c, 0.5)
        p = [lathe([(0, -0.9), (0.7, -0.7), (0.95, 0.0), (0.95, 0.5), (0.8, 0.7), (0, 0.72)], 20, m)] + [tube([(0.7 * math.cos(a), 0.7 * math.sin(a), 0.6), (0.14 * math.cos(a), 0.14 * math.sin(a), 2.5)], r=0.035, seg=5, n=1, m=m) for a in (0.4, 2.5, 4.6)] + [cyl(0.42, 0.7, (0, 0, 2.05), seg=14, r2=0.0 if k else None, m=m), sphere(0.13, (0, 0, 2.75), seg=10, rings=7, m=LICHT("60ff80" if k else "ff5040", 6))]
        o.append(join(p, n))
    C = STAAL("a8482a", 0.7)
    p = [box((6.0, 2.4, 2.4), (0, 0, 0), bv=0.03, seg=1, m=C)] + [box((0.10, 2.46, 2.1), (x, 0, 0), m=STAAL("8a3a22", 0.7)) for x in np.arange(-2.7, 2.8, 0.3)] + [box((0.09, 2.3, 0.06), (x, 0, 1.22), m=STAAL("8a3a22", 0.7)) for x in np.arange(-2.7, 2.8, 0.3)]
    o.append(join(p, "container"))
    return o


def schaap():
    W = KL("d8d0bc", 0.95)
    b = Sdf(0.08).ell((0, 0, 0.66), (0.25, 0.44, 0.27)).ell((0, 0.30, 0.76), (0.18, 0.22, 0.20))
    o = b.mesh(0.03, W, "wol", noise=lambda q: 0.028 * np.sin(q[..., 0] * 31) * np.sin(q[..., 1] * 29) * np.sin(q[..., 2] * 33))
    cut(o, 1500)
    K = KL("2a2420", 0.8)
    h = Sdf(0.03).cap((0, 0.48, 0.92), (0, 0.72, 0.80), 0.085, 0.055)
    for s in (-1, 1):
        h.cap((s * 0.07, 0.48, 0.96), (s * 0.20, 0.46, 0.90), 0.028, 0.018)
    p = [o, h.mesh(0.014, K, "kop")] + [cyl(0.035, 0.45, (x, y, 0.23), seg=7, m=K) for x in (-0.13, 0.13) for y in (-0.26, 0.28)] + [sphere(0.017, (s * 0.062, 0.60, 0.90), seg=7, rings=5, m=KL("e8c040", 0.2)) for s in (-1, 1)]
    return join(p, "schaap")


def molen():
    ST, RI, W, GN = mat("steen10", hexc("9a6048"), 0.95, tex="z_baksteen", uv=0.5), mat("riet10", hexc("7a6a50"), 0.95, tex="z_stoppel", uv=0.6), WIT(), KL("1e4a34", 0.6)
    ring = lambda r, z: [(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(P / 8, 2 * P + P / 8, 9)[:-1]]
    p = [loft([ring(4.6, 0), ring(4.2, 4.6)], ST, "voet", closed=True, caps=True, smooth=20), loft([ring(4.2, 4.6), ring(3.3, 9), ring(2.55, 14.2)], RI, "lijf", closed=True, caps=True, smooth=20), cyl(6.0, 0.18, (0, 0, 4.7), seg=8, m=HT("8a7a62"))]
    for a in np.linspace(P / 8, 2 * P + P / 8, 9)[:-1]:
        p += [tube([(4.35 * math.cos(a), 4.35 * math.sin(a), 2.6), (5.8 * math.cos(a), 5.8 * math.sin(a), 4.6)], r=0.08, seg=5, n=1, m=GN), box((0.09, 0.09, 1.0), (5.8 * math.cos(a), 5.8 * math.sin(a), 5.2), m=W)]
    p.append(tube([(5.8 * math.cos(a), 5.8 * math.sin(a), 5.7) for a in np.linspace(P / 8, 2 * P + P / 8, 9)], r=0.05, seg=5, n=1, m=W))
    p += [loft([[(x * w, y, z0 + zz * h) for x, zz in ((-1, 0), (-0.92, 0.45), (-0.5, 0.85), (0, 1), (0.5, 0.85), (0.92, 0.45), (1, 0))] for y, w, z0, h in ((-3.2, 1.9, 14.2, 2.2), (-1.0, 2.7, 14.1, 3.0), (1.6, 2.5, 14.1, 2.7), (3.3, 1.3, 14.3, 1.5))], RI, "kap", caps=True, smooth=50), cyl(0.25, 2.4, (0, -3.6, 15.4), "y", seg=10, m=HT("5a4030"))]
    q = Q()
    for z in (6.8, 10.6):
        for k in range(0, 8, 2):
            pass
    for x, z in ((0, 6.6), (0, 10.4)):
        rr = 3.62 if z < 8 else 2.86
        p += [box((1.0, 0.2, 1.4), (x, -rr, z), (-0.17, 0, 0), m=W), box((0.8, 0.22, 1.2), (x, -rr - 0.01, z), (-0.17, 0, 0), m=mat("raam10", hexc("e8b860"), 0.3, emit=(*hexc("ffb860")[:3], 1.6)))]
    p += [box((1.5, 0.3, 2.4), (0, -4.15, 1.2), m=GN)]
    a = join(p, "molen")
    p = [cyl(0.42, 0.6, (0, 0, 0), "y", seg=10, m=HT("5a4030"))]
    for k in range(4):
        t = k * P / 2
        q = [box((0.24, 0.24, 11.5), (0, 0, 5.8), m=HT("5a4030"))] + [box((1.9, 0.05, 0.07), (0.75, -0.10, 1.8 + i * 0.62), m=W) for i in range(16)] + [box((0.06, 0.05, 9.6), (x, -0.10, 6.45), m=W) for x in (0.65, 1.15, 1.68)] + [box((1.5, 0.03, 9.3), (0.95, -0.05, 6.5), m=KL("a8482a", 0.9))]
        g = join(q, "w")
        co = getco(g)
        c, s = math.cos(t), math.sin(t)
        setco(g, np.stack([co[:, 0] * c + co[:, 2] * s, co[:, 1], -co[:, 0] * s + co[:, 2] * c], 1))
        p.append(g)
    return [a, join(p, "wieken")]


def schip():
    """old sailing barge with a wheelhouse; you stand at (0, 0), the bow is at y = 21, the water line at z = 0, the floor at 1.9"""
    HO, HL, GN, RD, Z = HT("6a4a30"), mat("vernis", hexc("8a5228"), 0.28, 0.0, tex="wood", uv=1.0), STAAL("1e3a2e", 0.45), STAAL("8a2a1e", 0.6), ZW()
    p = []
    st = ((-6.0, 1.9, 1.35), (-4.5, 2.7, 1.3), (0, 3.05, 1.25), (8, 3.1, 1.25), (14, 3.0, 1.45), (18, 2.4, 1.85), (20.5, 1.2, 2.3), (21.5, 0.10, 2.6))
    rows = [[(-w, y, z), (-w * 1.02, y, z * 0.5), (-w * 0.94, y, -0.4), (0, y, -1.0), (w * 0.94, y, -0.4), (w * 1.02, y, z * 0.5), (w, y, z)] for y, w, z in st]
    p.append(grid(rows, GN, "romp", smooth=60))
    p.append(grid([[(-w * 0.98, y, z - 0.35), (0, y, z - 0.28), (w * 0.98, y, z - 0.35)] for y, w, z in st], HT("9a8468", 0.8), "dek", smooth=60))
    for s in (-1, 1):
        p.append(tube([(s * w, y, z + 0.05) for y, w, z in st], r=0.09, seg=8, n=30, m=RD))
        p.append(box((0.10, 11, 0.7), (s * 2.1, 7.5, 1.25), m=GN))
        # leeboards
        p.append(extrude([(0, 0), (1.5, 0.3), (2.9, -0.2), (3.1, -1.4), (1.6, -1.9), (0.1, -0.5)], 0.12, HO, loc=(s * 3.22, 5.0, 1.3), rot=(P / 2, 0, P / 2)))
    # hatches
    p += [box((4.3, 0.98, 0.09), (0, 2.5 + k * 1.0, 1.66 + 0.02 * (k % 2)), bv=0.02, seg=1, m=HT("a88a5a", 0.8)) for k in range(11)]
    # mast lowered? no: standing, with rolled sail
    p += [cyl(0.17, 11, (0, 14.2, 6.5), seg=12, r2=0.10, m=HL), tube([(0, 14.1, 2.6), (0, 9.5, 3.0), (0, 4.6, 3.35)], r=0.10, seg=8, n=6, m=HL), tube([(0, 14.0, 2.85), (0, 11.5, 3.12), (0, 9.0, 3.28), (0, 5.2, 3.55)], r=[0.20, 0.27, 0.25, 0.12], seg=10, n=14, m=mat("zeil", hexc("8a3a20"), 0.95, tex="fabric", uv=3))]
    p += [tube([(0, 14.2, 11.5), (s * 2.7, 13.0, 1.4)], r=0.018, seg=5, n=1, m=Z) for s in (-1, 1)] + [tube([(0, 14.2, 11.6), (0, 21.2, 2.7)], r=0.02, seg=5, n=1, m=Z)]
    # anchor winch, bollards
    p += [cyl(0.25, 1.3, (0, 18.0, 2.05), "x", seg=12, m=RD)] + [box((0.12, 0.5, 0.9), (s * 0.75, 18.0, 1.9), m=GN) for s in (-1, 1)] + [cyl(0.10, 0.5, (s * 1.7, 16.3, 1.7), seg=10, m=Z) for s in (-1, 1)]
    p += [text("VROUWE HENKA", 0.42, 0.02, KL("e8d8a8"), (s * 2.93, 12.5, 0.78), (P / 2, 0, s * P / 2)) for s in (-1, 1)]
    # wheelhouse: x +-1.35, y -1.5 .. 1.25, floor 1.9
    F = 1.9
    p += [box((2.8, 2.9, 0.06), (0, -0.15, F - 0.03), m=HT("7a5a3a", 1.2)), box((2.95, 3.1, 0.10), (0, -0.15, F + 2.12), bv=0.03, seg=1, m=GN), box((2.7, 2.8, 0.03), (0, -0.15, F + 2.05), m=WIT())]
    p += [box((2.8, 0.07, 1.02), (0, 1.25, F + 0.51), m=HL), box((2.8, 0.07, 0.24), (0, 1.25, F + 1.98), m=HL)] + [box((0.075, 0.09, 1.0), (x, 1.25, F + 1.45), m=HL) for x in (-1.36, -0.46, 0.46, 1.36)]
    for s in (-1, 1):
        p += [box((0.07, 2.8, 1.02), (s * 1.37, -0.15, F + 0.51), m=HL), box((0.07, 2.8, 0.24), (s * 1.37, -0.15, F + 1.98), m=HL)] + [box((0.09, 0.08, 1.0), (s * 1.37, y, F + 1.45), m=HL) for y in (-1.5, -0.2, 1.2)]
    p += [box((2.8, 0.07, 2.1), (0, -1.55, F + 1.05), m=HL)]
    # shelf with compass, throttle, coffee, lamp, photo
    p += [box((2.7, 0.36, 0.05), (0, 1.04, F + 1.02), bv=0.012, seg=1, m=HL), lathe([(0.13, 0), (0.14, 0.05), (0.11, 0.11), (0, 0.14)], 20, mat("koper", hexc("c89040"), 0.3, 0.8), loc=(0, 1.02, F + 1.045)), cyl(0.09, 0.012, (0, 1.00, F + 1.175), seg=20, m=KL("f0ece0", 0.3))]
    p += [box((0.10, 0.16, 0.12), (0.62, 0.98, F + 1.10), m=mat("koper", hexc("c89040"), 0.3, 0.8)), tube([(0.62, 0.98, F + 1.14), (0.62, 1.08, F + 1.32)], r=0.011, seg=6, n=1, m=RVS()), sphere(0.03, (0.62, 1.085, F + 1.33), seg=10, rings=7, m=KL("c8241a", 0.4))]
    p += [lathe([(0.032, 0), (0.038, 0.09), (0.034, 0.09), (0.028, 0.01)], 16, KL("e8e4da", 0.4), loc=(-0.62, 1.0, F + 1.045)), box((0.16, 0.02, 0.21), (-0.95, 1.08, F + 1.16), (-0.25, 0, 0.2), m=mat("koper", hexc("c89040"), 0.3, 0.8)), box((0.13, 0.022, 0.18), (-0.95, 1.077, F + 1.16), (-0.25, 0, 0.2), m=KL("d8c8a8"))]
    p += [cyl(0.05, 0.16, (0.0, 0.2, F + 1.92), seg=12, m=mat("koper", hexc("c89040"), 0.3, 0.8)), sphere(0.045, (0.0, 0.2, F + 1.80), seg=10, rings=7, m=LICHT("ffd890", 3))]
    p += [box((0.13, 0.16, 0.95), (0, 0.72, F + 0.47), bv=0.02, seg=1, m=HL)]
    a = join(p, "schip")
    # the wheel
    R_ = 0.40
    q = [tube([(R_ * math.cos(t), R_ * math.sin(t), 0) for t in np.linspace(0, 2 * P, 49)], r=0.024, seg=10, n=1, m=HL), lathe([(0, 0.05), (0.06, 0.045), (0.085, 0.02), (0.085, -0.03), (0, -0.04)], 20, mat("koper", hexc("c89040"), 0.3, 0.8)), cyl(0.025, 0.3, (0, 0, -0.15), seg=10, m=Z)]
    for k in range(8):
        t = 2 * P * k / 8 + P / 8
        c, s = math.cos(t), math.sin(t)
        q.append(tube([(0.06 * c, 0.06 * s, 0), (0.22 * c, 0.22 * s, 0), (R_ * c, R_ * s, 0), (0.46 * c, 0.46 * s, 0), (0.54 * c, 0.54 * s, 0)], r=[0.014, 0.020, 0.013, 0.021, 0.015], seg=8, n=10, m=HL))
    hd = stuurwiel("tmp", R_=R_, rim="6a4020", spoke="c89040", hub="c89040", mouw="d8a020", thin=0.018, at=(0.30, 2.84))
    w = join(q + [hd], "schip_stuur")
    w.location = (0, 0.58, F + 1.0)
    w.rotation_euler = (P / 2 - 0.10, 0, 0)
    bake_ao([a], dist=0.6, samples=10, strength=0.75, spread=False)
    return [a, w]


VLAG = dict(fr=[("v", "1e3a8a", "f0ece4", "c8242a")], it=[("v", "1a8a4a", "f0ece4", "c8242a")], eg=[("h", "c8242a", "f0ece4", "141414")], ke=[("h", "141414", "b82a2a", "1a6a3a")], ind=[("h", "f08a2a", "f0ece4", "1a7a3a")], jp=[("h", "f0ece4", "f0ece4", "f0ece4")], au=[("h", "1a2a6a", "1a2a6a", "1a2a6a")], br=[("h", "1a8a4a", "1a8a4a", "1a8a4a")], us=[("s", "b82a3a", "f0ece4", "b82a3a")], nl=[("h", "b8242a", "f0ece4", "1e3a8a")])


def feest():
    o = []
    # the hall: 11 x 9, table in the middle, you look at -y -> +y is the far wall
    WA, PL, FL, HL = KL("e8dcc0", 0.9), KL("f2eee4", 0.8), HT("a87a48", 0.7), HT("6a4428", 1.0)
    p = [box((11, 9.4, 0.1), (0, 0, -0.05), m=FL), box((11, 9.4, 0.1), (0, 0, 3.75), m=PL), box((11, 0.2, 3.8), (0, 4.7, 1.85), m=WA), box((11, 0.2, 3.8), (0, -4.7, 1.85), m=WA)] + [box((0.2, 9.4, 3.8), (s * 5.5, 0, 1.85), m=WA) for s in (-1, 1)]
    p += [box((11, 0.06, 1.05), (0, 4.58, 0.52), m=HL), box((11, 0.10, 0.07), (0, 4.56, 1.07), m=HL)] + [box((0.06, 9.4, 1.05), (s * 5.38, 0, 0.52), m=HL) for s in (-1, 1)] + [box((0.10, 9.4, 0.07), (s * 5.36, 0, 1.07), m=HL) for s in (-1, 1)]
    p += [box((0.22, 9.4, 0.26), (x, 0, 3.6), m=HL) for x in (-3.6, 0, 3.6)]
    SK = mat("ochtend", hexc("cfe2f0"), 0.5, emit=(*hexc("bcdcf4")[:3], 1.7))
    for x in (-3.9, 3.9):
        p += [box((1.5, 0.05, 1.7), (x, 4.60, 2.15), m=SK), box((1.7, 0.10, 0.10), (x, 4.57, 1.27), m=PL), box((1.7, 0.08, 0.10), (x, 4.57, 3.04), m=PL), box((0.07, 0.09, 1.7), (x, 4.57, 2.15), m=PL), box((1.5, 0.09, 0.06), (x, 4.57, 2.45), m=PL)] + [box((0.10, 0.10, 1.8), (x + s * 0.8, 4.57, 2.15), m=PL) for s in (-1, 1)]
    p += [cyl(0.02, 0.5, (x, 0.5, 3.3), seg=6, m=ZW()) for x in (-1.8, 1.8)] + [lathe([(0.05, 0.16), (0.26, 0.0), (0.24, 0.0), (0.04, 0.13)], 20, KL("2a4a3a", 0.5), loc=(x, 0.5, 2.92)) for x in (-1.8, 1.8)] + [sphere(0.07, (x, 0.5, 2.97), seg=12, rings=8, m=LICHT("ffe0a0", 7)) for x in (-1.8, 1.8)]
    o.append(join(p, "zaal"))
    # flags of ten countries on a cord
    p = [tube([(-5.0 + i * 0.5, 0, 0.10 * ((i % 4 - 2) / 2) ** 2) for i in range(21)], r=0.008, seg=5, n=1, m=KL("e8e0d0"))]
    for i, (n, d) in enumerate(VLAG.items()):
        k, a, b, c = d[0]
        x, z, W_, H_ = -4.5 + i * 1.0, -0.33, 0.78, 0.52
        if k == "v":
            p += [box((W_ / 3, 0.012, H_), (x + (j - 1) * W_ / 3, 0, z), m=KL(q, 0.85)) for j, q in enumerate((a, b, c))]
        elif k == "h":
            p += [box((W_, 0.012, H_ / 3), (x, 0, z + (1 - j) * H_ / 3), m=KL(q, 0.85)) for j, q in enumerate((a, b, c))]
        else:
            p += [box((W_, 0.012, H_ / 9), (x, 0, z + (4 - j) * H_ / 9), m=KL(a if j % 2 == 0 else b, 0.85)) for j in range(9)] + [box((W_ * 0.42, 0.016, H_ * 0.55), (x - W_ * 0.29, 0, z + H_ * 0.222), m=KL("1e2a5a", 0.85))]
            p += [sphere(0.013, (x - W_ * 0.29 + (u - 1) * 0.09, -0.010, z + H_ * 0.222 + (v - 0.5) * 0.12), seg=5, rings=4, m=KL("f0ece4")) for u in range(3) for v in range(2)]
        dot = lambda r, col, dy=0.0, dx=0.0, dz=0.0: cyl(r, 0.018 + dy, (x + dx, 0, z + dz), "y", seg=20, m=KL(col, 0.85))
        if n == "jp":
            p.append(dot(0.15, "c8242a"))
        if n == "ind":
            p.append(dot(0.075, "1e3a8a"))
        if n == "eg":
            p.append(dot(0.055, "c89a2a"))
        if n == "ke":
            p += [box((W_, 0.014, 0.022), (x, 0, z + s * H_ / 6), m=KL("f0ece4")) for s in (-1, 1)] + [sphere(0.11, (x, 0, z), (0.6, 0.12, 1.5), seg=10, rings=8, m=KL("b82a2a"))]
        if n == "br":
            p += [box((0.33, 0.015, 0.33), (x, 0, z), (0, P / 4, 0), m=KL("f0c818", 0.85)), dot(0.105, "1e3a8a")]
        if n == "au":
            p += [box((0.30, 0.015, 0.05), (x - 0.2, 0, z + 0.13), m=KL("f0ece4")), box((0.05, 0.015, 0.22), (x - 0.2, 0, z + 0.13), m=KL("f0ece4")), box((0.30, 0.016, 0.025), (x - 0.2, 0, z + 0.13), m=KL("c8242a")), box((0.025, 0.016, 0.22), (x - 0.2, 0, z + 0.13), m=KL("c8242a"))] + [sphere(0.026, (x + a_, -0.004, z + b_), seg=6, rings=5, m=KL("f0ece4")) for a_, b_ in ((-0.2, -0.12), (0.2, 0.17), (0.2, -0.17), (0.11, 0.03), (0.29, 0.06), (0.24, -0.05))]
    o.append(join(p, "vlaggen"))
    # table and cake
    p = [box((3.2, 1.25, 0.04), (0, 0, 0.75), bv=0.01, seg=1, m=KL("f4f0e6", 0.85)), box((3.24, 1.29, 0.30), (0, 0, 0.59), m=KL("ece6d8", 0.85))] + [box((0.08, 0.08, 0.7), (x, y, 0.35), m=HL) for x in (-1.45, 1.45) for y in (-0.5, 0.5)]
    r = np.random.default_rng(5)
    for x, y in ((-1.3, -0.3), (-0.85, 0.38), (0.9, 0.36), (1.3, -0.28), (-1.35, 0.2), (1.35, 0.22)):
        p += [lathe([(0, 0), (0.09, 0.002), (0.115, 0.014), (0.11, 0.016), (0, 0.006)], 20, KL("f0f4f8", 0.25), loc=(x, y, 0.772))]
        p += [lathe([(0.026, 0), (0.034, 0.10), (0.031, 0.10), (0.022, 0.006)], 14, mat("limo", hexc("f0a030"), 0.15), loc=(x + 0.17, y + 0.05, 0.772))]
    # Henk's plate: ten dishes from ten countries: a pile of food
    p += [lathe([(0, 0), (0.16, 0.002), (0.19, 0.02), (0, 0.008)], 24, KL("f0f4f8", 0.25), loc=(1.02, 0.05, 0.772))] + [sphere(0.05 + 0.02 * r.random(), (1.02 + r.normal(0, 0.055), 0.05 + r.normal(0, 0.055), 0.80 + 0.02 * i), seg=8, rings=6, m=KL(("c8843a", "5aa03a", "e8c878", "b84a2a", "f0e0b0", "8a4a2a")[i % 6], 0.7)) for i in range(9)]
    p += [text("HOERA!  80 JAAR!", 0.24, 0.012, KL("c8541a", 0.5), (0, -0.655, 0.52), (P / 2, 0, 0))]
    o.append(join(p, "tafel"))
    RO, SL, CH = KL("f0dcd0", 0.55), KL("fbf7ee", 0.45), KL("e85a7a", 0.4)
    p = [lathe([(0, 0), (0.56, 0), (0.56, 0.012), (0, 0.012)], 36, KL("d8b050", 0.3))]
    z = 0.012
    for R_, h, m in ((0.46, 0.15, RO), (0.33, 0.14, SL), (0.20, 0.13, RO)):
        p.append(lathe([(0, 0), (R_, 0), (R_, h - 0.02), (R_ - 0.02, h), (0, h)], 44, m, loc=(0, 0, z)))
        n = int(R_ * 70)
        p += [sphere(0.022, (R_ * math.cos(a), R_ * math.sin(a), z + 0.014), seg=7, rings=5, m=SL if m is RO else CH) for a in np.linspace(0, 2 * P, n, endpoint=False)]
        p.append(tube([(R_ * 1.005 * math.cos(a), R_ * 1.005 * math.sin(a), z + h * 0.62 - 0.028 * abs(math.sin(a * 6))) for a in np.linspace(0, 2 * P, 97)], r=0.008, seg=6, n=1, m=CH if m is SL else SL))
        z += h
    p += [text("80", 0.24, 0.035, KL("c8241a", 0.35), (0, 0, z - 0.012), (P / 2, 0, 0)), text("80", 0.105, 0.006, KL("c8541a", 0.4), (0, -0.458, 0.045), (P / 2, 0, 0))]
    o.append(join(p, "taart80"))
    # party hat
    o.append(join([lathe([(0.085, 0), (0.0, 0.20)], 18, KL("2a7ac8", 0.5)), sphere(0.02, (0, 0, 0.20), seg=8, rings=6, m=KL("f8d030", 0.6))] + [tube([(0.086 * (1 - k / 4.2) * math.cos(a), 0.086 * (1 - k / 4.2) * math.sin(a), 0.02 + 0.20 * k / 4.2) for a in np.linspace(0, 2 * P, 15)], r=0.005, seg=5, n=1, m=KL("f8d030", 0.6)) for k in range(4)], "hoedje"))
    bake_ao(o[:1], dist=1.0, samples=10, strength=0.7, spread=False)
    bake_ao(o[2:4], dist=0.25, samples=12, strength=0.7, spread=False)
    return o


if __name__ == "__main__":
    reset()
    a = zakken()
    bake_ao(a, dist=0.2, samples=12, strength=0.75, spread=False)
    d = drijf() + [schaap()] + molen()
    bake_ao(d, dist=0.6, samples=8, strength=0.7, spread=False)
    a += d + [prop()] + vlet() + schip() + feest()
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 3500:
            print(o.name, t, flush=True)
    if not SHOW:
        export("r_holland", a)
    if SHOW:
        m = bpy.data.materials.get("mens")
        X = dict(zandzak=(-1.6, 1, 0), stapel=(-4, 2, 0), zakhand=(-2, 2, 1.2), werklamp=(-5.6, 2.6, 0), kliko=(0.6, 0.6, 0), boomstam=(5, -1.0, 0.35), schuurdak=(9, 2, 0.4), bushokje=(2, 6, 0), busje=(8, 7, 0), loopbrug=(100, 0, 0), ton_r=(14, 4, 0), ton_g=(16.5, 4, 0), container=(21, 7, 1.2), schaap=(1.8, 0.6, 0), molen=(-14, 26, 0), wieken=(-14, 21.2, 15.4), prop=(200, 0, 0), vlet=(-9, 2, 0.4), vlet_stuur=(-9, 2.6, 1.4), boei=(-1.0, 0.6, 1), zaal=(300, 0, 0), vlaggen=(300, 4.4, 3.35), tafel=(300, 0, 0), taart80=(300, 0, 0.77), hoedje=(0.6, 0.6, 1.05))
        for n, l in X.items():
            bpy.data.objects[n].location = l
        for n in ("schip", "schip_stuur"):
            bpy.data.objects[n].location.x += 30
            bpy.data.objects[n].location.y += 22
        box((900, 900, 0.02), (0, 0, -0.02), m=mat("zand_", hexc("6a7a4a"), 0.9))
        W_ = os.environ.get("CAM", "1")
        if "1" in W_:
            shot(OUT + "/img/r_hol1.png", (4, -13, 5.2), (4, 8, 2.6), 74, (1600, 760), 12)
        if "2" in W_:
            shot(OUT + "/img/r_hol2.png", (30, 22 - 0.35, 1.9 + 1.62), (30, 40, 2.9), 74, (1100, 620), 14)
        if "3" in W_:
            bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.6
            lamp = bpy.data.lights.new("l", "POINT")
            lamp.energy = 500
            lo = bpy.data.objects.new("l", lamp)
            lo.location = (300, -1, 3.2)
            bpy.context.collection.objects.link(lo)
            shot(OUT + "/img/r_hol3.png", (300, -2.6, 1.62), (300, 4, 1.55), 80, (1100, 620), 14)
        if "4" in W_:
            shot(OUT + "/img/r_hol4.png", (-9, 2.0 - 0.15, 0.4 + 1.62), (-9, 8, 0.9), 74, (1100, 620), 14)
