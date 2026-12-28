"""Chapter 10, level 8: a night in the snow. Snowman and his scarf, the horse in its stable, the fire basket,
the stall on the ice, the graveyard, the police car, the rose.  -> b_winter"""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from dieren import *
from lib import fbm, setcol
import vehicles as vh

P = math.pi
SHOW = os.environ.get("SHOW")
KL = lambda c, r=0.7, m=0.0: mat("w_" + c, hexc(c), r, m)
HT = lambda c="6a4c32", uv=1.2: mat("whout_" + c, hexc(c), 0.8, tex="wood", uv=uv)
ST = lambda c, uv=5: mat("wstof_" + c, hexc(c), 0.95, tex="fabric", uv=uv)
STN = lambda c="7c7a74", uv=1.2: mat("wsteen_" + c, hexc(c), 0.9, tex="rock", uv=uv)
SN = lambda: mat("w_sneeuw", hexc("eef2f8"), 0.85)
IJZ = lambda: mat("w_ijzer", hexc("26282a"), 0.6, 0.6)
GLOED = lambda k=6.0: mat("w_gloed%d" % k, hexc("ff8a30"), 0.6, emit=(1.0, 0.42, 0.10, k))


def sneeuw(*bol, res=0.045, n=900, k=0.12):
    """a soft heap of snow made of ellipsoids: (centre, radii)"""
    s = Sdf(k)
    for c, r in bol:
        s.ell(c, r)
    return cut(s.mesh(res, SN(), "sneeuw", noise=lambda G: 0.010 * np.sin(G[..., 0] * 13 + 2 * np.sin(G[..., 1] * 9)) * np.sin(G[..., 1] * 11)), n)


def dakje(w, d, h, loc, rx=0.0):
    """a layer of snow on a flat or sloping surface"""
    o = box((w, d, h), loc, (rx, 0, 0), bv=h * 0.46, seg=3, m=SN())
    return o


def vier(name, m, L, legs, r=0.06):
    out = []
    for t, x, y, z in legs:
        k = 1 if "V" in t else -1
        s = Sdf(0.03).path([(x, y, z), (x, y - 0.03 * k, z * 0.52), (x, y, 0.06)], [r * 1.7, r * 0.75, r * 0.62])
        q = cut(s.mesh(0.022, m, "poot"), 300)
        if L:
            paint_(q, L)
        h = cyl(r * 0.85, 0.09, (x, y + 0.01, 0.045), seg=8, r2=r * 0.7, m=KL("1c1612"))
        out.append(part(join([q, h]), f"{name}_p_{t}", (x, y, z)))
    return out


def sneeuwpop():
    p = [sneeuw(((0, 0, 0.40), (0.50, 0.48, 0.45)), ((0, 0, 1.02), (0.34, 0.33, 0.33)), ((0, 0, 0.05), (0.66, 0.62, 0.12)), res=0.05, n=1500, k=0.06), sneeuw(((0, 0, 1.52), (0.235, 0.23, 0.235)), res=0.03, n=800)]
    W = KL("d86a1c", 0.7)
    p.append(cyl(0.030, 0.24, (0, -0.33, 1.52), "y", seg=10, r2=0.004, m=W, rot=None))
    Z = KL("141416", 0.8)
    for s in (-1, 1):
        p.append(sphere(0.026, (s * 0.085, -0.212, 1.585), seg=8, rings=6, m=Z))
        p.append(tube([(s * 0.30, 0, 1.12), (s * 0.55, -0.05, 1.30), (s * 0.78, -0.06, 1.42)], r=[0.016, 0.012, 0.007], seg=6, n=4, m=HT("4a3626")))
        p.append(tube([(s * 0.62, -0.05, 1.335), (s * 0.70, -0.02, 1.30)], r=0.006, seg=5, n=2, m=HT("4a3626")))
    for i in range(5):
        a = (i - 2) * 0.28
        p.append(sphere(0.016, (0.17 * math.sin(a), -0.205 - 0.012 * math.cos(a * 2), 1.455 - 0.045 * math.cos(a * 1.3) + 0.01), seg=7, rings=5, m=Z))
    for z in (0.86, 1.00, 1.14):
        p.append(sphere(0.028, (0, -0.335 + 0.02 * abs(z - 1.0) * 6, z), seg=8, rings=6, m=Z))
    kl = [tube([(0.27 * math.cos(a), 0.265 * math.sin(a), 1.30 + 0.02 * math.sin(a * 2)) for a in np.linspace(0, 2 * P, 17)[:-1]] + [(0.27, 0, 1.30)], r=0.055, seg=10, n=2, m=ST("a02424", 7)),
          box((0.15, 0.035, 0.46), (0.13, -0.33, 1.08), (-0.10, 0.10, 0), bv=0.015, seg=3, m=ST("a02424", 7)), box((0.15, 0.035, 0.40), (0.02, -0.35, 1.12), (-0.08, -0.12, 0), bv=0.015, seg=3, m=ST("8a1c1c", 7)),
          lathe([(0.246, 1.60), (0.252, 1.68), (0.235, 1.74), (0.20, 1.82), (0.11, 1.90), (0.0, 1.925)], 28, ST("23405e", 7)), lathe([(0.262, 1.585), (0.268, 1.62), (0.262, 1.665), (0.244, 1.67)], 28, ST("e8e4da", 9)), sphere(0.062, (0, 0, 1.955), seg=12, rings=8, m=ST("e8e4da", 9))]
    return [join(p, "sneeuwpop"), join(kl, "popkleren")]


def paard():
    W = KL("ffffff", 0.75)
    b = (Sdf(0.13).ell((0, 0, 1.28), (0.31, 0.74, 0.33)).ell((0, -0.56, 1.33), (0.31, 0.36, 0.34)).ell((0, 0.52, 1.30), (0.27, 0.32, 0.35)).cap((0, 0.66, 1.42), (0, 1.12, 1.92), 0.215, 0.135)
         .cap((0, 1.14, 1.96), (0, 1.50, 1.66), 0.125, 0.082, k=0.06).ell((0, 1.22, 1.88), (0.095, 0.15, 0.13)))
    for s in (-1, 1):
        b.cap((s * 0.065, 1.10, 2.06), (s * 0.085, 1.09, 2.21), 0.034, 0.010, k=0.02)
    o = b.mesh(0.034, W, "lijf")

    def col(co):
        x, y, z = co.T
        k = 0.85 + 0.35 * fbm(y * 3, z * 3 + x, 4, 5)
        bruin = np.array(hexc("6a3c1e")[:3])[None] * k[:, None]
        w = np.exp(-((x / 0.045) ** 2)) * (y > 1.20) * (z > 1.55)  # a white blaze
        w = np.clip(w * 1.4, 0, 1)[:, None]
        m = ((y > 1.44) * 0.75)[:, None]
        c = bruin * (1 - m) + np.array((0.05, 0.035, 0.03)) * m
        return c * (1 - w) + 0.85 * w

    paint_(o, col)
    cut(o, 5200)
    Z = KL("17110d", 0.9)
    ex = []
    r = np.random.default_rng(4)
    for i in range(46):  # the mane falls to the left, a lock at a time
        t = i / 45
        y, z = 0.56 + 0.60 * t, 1.60 + 0.52 * t
        l = 0.26 + 0.05 * r.random()
        ex.append(tube([(0.01, y, z), (-0.10 - 0.03 * r.random(), y - 0.02, z - 0.03), (-0.17 - 0.03 * t, y - 0.05 + 0.03 * r.normal(), z - l)], r=[0.022, 0.024, 0.004], seg=4, n=3, m=Z))
    for i in range(6):
        ex.append(tube([(0.012 * (i - 2.5), 1.13, 2.09), (0.018 * (i - 2.5), 1.26, 2.05), (0.020 * (i - 2.5), 1.33, 1.90 - 0.02 * (i % 3))], r=[0.018, 0.018, 0.004], seg=4, n=3, m=Z))
    for i in range(14):
        a = i / 14 * 2 * P
        ex.append(tube([(0, -0.88, 1.46), (0.03 * math.cos(a), -1.00 + 0.03 * math.sin(a), 1.20), (0.07 * math.cos(a), -0.99 + 0.05 * math.sin(a), 0.62 + 0.08 * r.random())], r=[0.025, 0.026, 0.005], seg=5, n=4, m=Z))
    for s in (-1, 1):
        ex.append(sphere(0.030, (s * 0.098, 1.215, 1.925), seg=10, rings=8, m=KL("0a0705", 0.12)))
        ex.append(sphere(0.020, (s * 0.045, 1.565, 1.66), (0.7, 1, 1.2), seg=8, rings=6, m=KL("050404", 0.5)))
    LR = mat("w_leer", hexc("3a2214"), 0.55, tex="leather", uv=4)
    for y0, z0, y1, z1, w in ((1.34, 1.905, 1.30, 1.63, 0.118), (1.12, 2.03, 1.13, 1.74, 0.135)):
        q = [(w * math.cos(a), (y0 + y1) / 2 + (y0 - y1) / 2 * math.sin(a), (z0 + z1) / 2 + (z0 - z1) / 2 * math.sin(a)) for a in np.linspace(0, 2 * P, 13)]
        ex.append(tube(q, r=0.012, seg=5, n=2, m=LR, flat=0.4))
    st = lambda co: np.where((co[:, 2:3] < 0.45), 0.055, 1.0) * np.array(hexc("5a3218")[:3])[None] * np.ones((len(co), 3))
    lg = vier("paard", W, st, [("LV", -0.16, 0.52, 1.12), ("RV", 0.16, 0.52, 1.12), ("LA", -0.17, -0.60, 1.14), ("RA", 0.17, -0.60, 1.14)], 0.072)
    dek = Sdf(0.10).ell((0, 0, 1.29), (0.325, 0.60, 0.345)).ell((0, -0.50, 1.34), (0.325, 0.34, 0.355)).mesh(0.034, ST("2c4a34", 4), "dek")
    co = getco(dek)
    # only the upper half of the shell is the horse blanket
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(dek.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 1.16), plane_no=(0, 0, -1), clear_outer=True)
    bm.to_mesh(dek.data)
    cut(dek, 1500)
    return [join([o] + ex + lg_join(lg), "paard"), join([dek], "paardendek")]


def lg_join(lg):
    """the horse stands still: legs back at their place and part of the body"""
    for q in lg:
        setco(q, getco(q) + np.array(q.location))
        q.location = (0, 0, 0)
    return lg


def stal():
    """open stable, 5 x 3.6 m, open side towards -y, snow on the roof, a lamp inside"""
    H, D = HT("5c4330", 0.7), HT("3e2c20", 0.8)
    p = []
    for i in range(18):
        p.append(box((0.27, 0.05, 2.7), (-2.42 + i * 0.285, 1.75, 1.35), (0, 0, 0), bv=0.006, m=H if i % 3 else D))
    for s in (-1, 1):
        for i in range(12):
            z = 2.7 - 0.5 * (1 - i / 11) * 0
            p.append(box((0.05, 0.285, z), (s * 2.5, -1.6 + i * 0.30, z / 2), bv=0.006, m=H if (i + 1) % 4 else D))
    for x in (-2.45, 0.35, 2.45):
        p.append(box((0.15, 0.15, 2.9), (x, -1.72, 1.45), bv=0.012, m=D))
    p.append(box((5.2, 0.16, 0.2), (0, -1.72, 2.86), bv=0.012, m=D))
    p.append(box((5.7, 4.5, 0.07), (0, -0.05, 3.02), (-0.09, 0, 0), m=KL("2a2624", 0.9)))
    p.append(dakje(5.8, 4.6, 0.24, (0, -0.05, 3.16), -0.09))
    p.append(box((0.08, 3.4, 1.35), (0.35, 0.02, 0.70), bv=0.01, m=H))
    for z in (0.55, 1.05):  # half door of the horse's box
        p.append(box((2.05, 0.05, 0.36), (1.42, -1.72, z), bv=0.008, m=H))
    r = np.random.default_rng(8)
    HO = mat("w_hooi", hexc("b8964a"), 0.95, tex="grass", uv=1.5)
    p.append(box((4.9, 3.4, 0.06), (0, 0.05, 0.03), bv=0.02, m=HO))
    for q, z, a in (((-1.7, 1.2), 0.27, 0.1), ((-0.7, 1.25), 0.27, -0.06), ((-1.2, 1.25), 0.77, 0.05)):
        p.append(box((0.96, 0.50, 0.46), (q[0], q[1], z), (0, 0, a), bv=0.03, m=HO))
        for d in (-0.22, 0.22):
            p.append(box((0.012, 0.52, 0.48), (q[0] + d, q[1], z), (0, 0, a), m=KL("d8743a", 0.8)))
    for i in range(70):
        a, x, y = r.uniform(0, P), r.uniform(-2.3, 2.3), r.uniform(-1.6, 1.6)
        p.append(box((0.22, 0.008, 0.006), (x, y, 0.066), (0, 0, a), m=HO))
    p += [cyl(0.004, 0.55, (-0.9, -0.2, 2.70), seg=5, m=IJZ()), lathe([(0.10, 2.40), (0.085, 2.43), (0.03, 2.46), (0.0, 2.47)], 16, IJZ(), loc=(-0.9, -0.2, 0)), sphere(0.055, (-0.9, -0.2, 2.375), seg=12, rings=9, m=mat("w_peer", hexc("ffe2b0"), 0.4, emit=(1.0, 0.72, 0.36, 7.0)))]
    p += [cyl(0.17, 0.34, (-0.05, -1.35, 0.17), seg=20, r2=0.20, m=KL("7a8288", 0.4, 0.8)), tube([(-0.25, -1.35, 0.34), (-0.05, -1.35, 0.50), (0.15, -1.35, 0.34)], r=0.006, seg=5, n=6, m=IJZ())]
    p += [sneeuw(((-2.7, 0.2, 0.0), (0.45, 1.9, 0.42)), ((2.7, 0.3, 0.0), (0.42, 1.8, 0.35)), res=0.10, n=500)]
    return [join(p, "stal")]


def vuurkorf():
    p = []
    for i in range(14):
        a = i / 14 * 2 * P
        p.append(tube([(0.20 * math.cos(a), 0.20 * math.sin(a), 0.30), (0.31 * math.cos(a), 0.31 * math.sin(a), 0.86)], r=0.009, seg=5, n=1, m=IJZ()))
    for z, q in ((0.30, 0.20), (0.56, 0.255), (0.85, 0.31)):
        p.append(tube([(q * math.cos(a), q * math.sin(a), z) for a in np.linspace(0, 2 * P, 21)], r=0.012, seg=6, n=1, m=IJZ()))
    for i in range(3):
        a = i / 3 * 2 * P
        p.append(tube([(0.17 * math.cos(a), 0.17 * math.sin(a), 0.31), (0.28 * math.cos(a), 0.28 * math.sin(a), 0.0)], r=0.014, seg=6, n=1, m=IJZ()))
    r = np.random.default_rng(2)
    for i in range(12):
        a, z = r.uniform(0, 2 * P), 0.36 + 0.035 * i
        d = r.uniform(0, 0.08)
        p.append(cyl(0.035 + 0.02 * r.random(), 0.36, (d * math.cos(a), d * math.sin(a), z), seg=7, m=HT("2a1a12") if i % 3 else GLOED(3), rot=(r.uniform(1.0, 1.9), 0, a)))
    p.append(cyl(0.17, 0.10, (0, 0, 0.36), seg=14, m=GLOED(5)))
    return [join(p, "vuurkorf")]


def zopie():
    """the stall beside the ice"""
    H, D = HT("7a5232", 0.8), HT("4c3422", 0.9)
    p = [box((3.0, 0.10, 0.95), (0, -0.85, 0.50), bv=0.01, m=H), box((3.2, 0.50, 0.06), (0, -0.90, 1.0), bv=0.012, m=D), box((3.0, 0.08, 2.4), (0, 0.95, 1.2), m=H)]
    for s in (-1, 1):
        p += [box((0.08, 1.8, 1.0), (s * 1.48, 0.05, 0.5), m=H), box((0.11, 0.11, 2.5), (s * 1.48, -0.86, 1.25), bv=0.01, m=D), box((0.08, 0.9, 2.3), (s * 1.48, 0.50, 1.15), m=H)]
    for i in range(9):
        p.append(box((0.02, 0.012, 0.90), (-1.35 + i * 0.34, -0.905, 0.5), m=D))
    p += [box((3.5, 2.5, 0.06), (0, 0, 2.55), (0.12, 0, 0), m=D), dakje(3.6, 2.6, 0.22, (0, 0, 2.68), 0.12)]
    p += [box((2.6, 0.05, 0.42), (0, -1.02, 2.12), bv=0.01, m=KL("b3261e", 0.7)), text("KOEK & ZOPIE", 0.27, 0.012, KL("fff4dc", 0.6), (0, -1.052, 2.03), (P / 2, 0, 0), bold=True)]
    E = KL("d86a1c", 0.35)
    p += [lathe([(0.0, 1.03), (0.17, 1.03), (0.185, 1.06), (0.185, 1.30), (0.175, 1.32)], 24, E, loc=(-0.75, -0.85, 0)), lathe([(0.19, 1.32), (0.19, 1.335), (0.06, 1.37), (0.0, 1.375)], 24, E, loc=(-0.75, -0.85, 0)), sphere(0.02, (-0.75, -0.85, 1.39), seg=8, rings=6, m=KL("141416"))]
    for x in (-0.25, -0.10, 0.05):
        p.append(lathe([(0.0, 1.035), (0.036, 1.035), (0.042, 1.12), (0.038, 1.12), (0.034, 1.05)], 14, KL("e8e4da", 0.4), loc=(x, -0.90 + 0.05 * (x > -0.2), 0)))
    for i in range(6):  # a string of lights
        x = -1.4 + i * 0.56
        p.append(sphere(0.035, (x, -1.12, 2.40 - 0.07 * math.sin(P * i / 5)), seg=8, rings=6, m=mat("w_peer", hexc("ffe2b0"), 0.4, emit=(1.0, 0.72, 0.36, 7.0))))
    p += [box((1.5, 0.34, 0.05), (2.6, -1.0, 0.45), bv=0.01, m=H), box((1.55, 0.36, 0.07), (2.6, -1.0, 0.50), bv=0.03, m=SN())]
    for s in (-1, 1):
        p.append(box((0.06, 0.30, 0.44), (2.6 + s * 0.6, -1.0, 0.22), m=D))
    return [join(p, "zopie")]


def graven():
    out = []
    G_ = STN("5c5e62", 1.4)
    # Marie
    pr = [(-0.42, 0.0), (0.42, 0.0), (0.42, 0.72)] + [(0.42 * math.cos(a), 0.72 + 0.24 * math.sin(a)) for a in np.linspace(0, P, 13)[1:-1]] + [(-0.42, 0.72)]
    s = extrude(pr, 0.13, mat("w_graniet", hexc("3c4046"), 0.35, tex="rock", uv=1.6), "steen", bv=0.012)
    setco(s, getco(s)[:, [0, 2, 1]] * (1, -1, 1) + (0, 0.065, 0.10))
    recalc(s)
    GD = KL("e0c890", 0.4, 0.2)
    p = [s, box((1.0, 0.34, 0.12), (0, 0, 0.06), bv=0.015, m=G_), text("MARIE JANSEN", 0.098, 0.004, GD, (0, -0.072, 0.74), (P / 2, 0, 0), bold=True), text("mijn alles", 0.085, 0.004, GD, (0, -0.072, 0.57), (P / 2, 0, 0)), box((0.30, 0.006, 0.006), (0, -0.069, 0.69), m=GD)]
    p.append(sneeuw(((0, 0.0, 1.06), (0.30, 0.10, 0.055)), ((0.24, 0, 0.98), (0.16, 0.09, 0.05)), ((-0.24, 0, 0.98), (0.16, 0.09, 0.05)), res=0.022, n=500, k=0.05))
    p.append(sneeuw(((0.0, -0.55, 0.0), (0.52, 0.62, 0.10)), ((0.45, 0.0, 0.05), (0.18, 0.3, 0.12)), ((-0.45, 0.02, 0.05), (0.18, 0.3, 0.14)), res=0.05, n=600))
    VA = KL("8a8e92", 0.4, 0.3)
    p.append(lathe([(0.0, 0.12), (0.045, 0.12), (0.055, 0.20), (0.040, 0.27), (0.050, 0.30), (0.044, 0.30), (0.034, 0.27), (0.0, 0.16)], 18, VA, loc=(0.27, -0.20, 0.0)))
    out.append(join(p, "graf_marie"))
    # others: a cross, a low slab, a slanted stone
    c = [box((0.14, 0.12, 1.05), (0, 0, 0.55), bv=0.012, m=G_), box((0.62, 0.12, 0.14), (0, 0, 0.78), bv=0.012, m=G_), box((0.7, 0.4, 0.14), (0, 0, 0.07), bv=0.015, m=G_), sneeuw(((0, 0, 1.085), (0.09, 0.075, 0.035)), ((0.24, 0, 0.865), (0.09, 0.07, 0.03)), ((-0.24, 0, 0.865), (0.09, 0.07, 0.03)), res=0.022, n=300, k=0.02)]
    out.append(join(c, "graf1"))
    c = [box((0.72, 0.14, 0.86), (0, 0, 0.43), (0.06, 0.03, 0), bv=0.02, m=STN("6e6a62")), box((0.5, 0.004, 0.02), (0, -0.095, 0.62), (0.06, 0, 0), m=KL("3a3a38")), box((0.42, 0.004, 0.02), (0, -0.091, 0.54), (0.06, 0, 0), m=KL("3a3a38")), sneeuw(((0, 0.03, 0.88), (0.36, 0.09, 0.05)), ((0, -0.4, 0), (0.45, 0.4, 0.08)), res=0.03, n=400, k=0.03)]
    out.append(join(c, "graf2"))
    pr = [(-0.32, 0.0), (0.32, 0.0), (0.32, 0.95), (0.0, 1.22), (-0.32, 0.95)]
    s = extrude(pr, 0.12, STN("787670"), "steen", bv=0.012)
    setco(s, getco(s)[:, [0, 2, 1]] * (1, -1, 1) + (0, 0.06, 0.0))
    recalc(s)
    c = [s, sneeuw(((0.16, 0, 1.10), (0.16, 0.08, 0.045)), ((-0.16, 0, 1.10), (0.16, 0.08, 0.045)), ((0, 0, 1.22), (0.07, 0.07, 0.04)), res=0.022, n=400, k=0.03), sneeuw(((0, -0.4, 0), (0.42, 0.45, 0.09)), res=0.05, n=200)]
    out.append(join(c, "graf3"))
    m = [box((2.52, 0.32, 0.86), (0, 0, 0.43), bv=0.02, m=mat("w_bak", hexc("6a4438"), 0.9, tex="rock", uv=1.0)), dakje(2.56, 0.44, 0.16, (0, 0, 0.93))]
    out.append(join(m, "kerkmuur"))
    k = [box((0.42, 0.42, 1.5), (0, 0, 0.75), bv=0.02, m=mat("w_bak", hexc("6a4438"), 0.9, tex="rock", uv=1.0)), box((0.54, 0.54, 0.10), (0, 0, 1.53), bv=0.02, m=G_), sneeuw(((0, 0, 1.62), (0.27, 0.27, 0.11)), res=0.05, n=200)]
    out.append(join(k, "kerkzuil"))
    return out


def klein():
    out = [join([sneeuw(((0, 0, 0), (1.25, 0.72, 0.85)), ((0.8, 0.2, 0), (0.7, 0.6, 0.55)), ((-0.8, -0.1, 0), (0.8, 0.6, 0.62)), res=0.08, n=700)], "sneeuwhoop")]
    # the rose from the vase at the front desk
    R_, G_ = KL("a81226", 0.55), KL("2f5a2a", 0.7)
    p = [tube([(0, 0, -0.30), (0.01, 0.005, -0.12), (0, 0, 0.0)], r=0.0035, seg=6, n=5, m=G_)]
    for i in range(16):
        a, k = i * 2.4, i / 15
        r = 0.006 + 0.020 * k
        q = sphere(1, seg=8, rings=6, m=R_)
        place(q, (r * math.cos(a), r * math.sin(a), 0.024 - 0.010 * k), (0.25 + 0.55 * k, 0, a + P / 2), (0.017 + 0.007 * k, 0.005, 0.021 + 0.004 * k))
        p.append(q)
    for a, z in ((0.4, -0.13), (3.3, -0.17), (5.0, -0.09)):
        q = sphere(1, seg=8, rings=5, m=G_)
        place(q, (0.035 * math.cos(a), 0.035 * math.sin(a), z + 0.012), (0, -0.5, a), (0.034, 0.016, 0.003))
        p.append(q)
    out.append(join(p, "roos"))
    # a grey blanket, held out
    D = ST("5a6a78", 5)
    b = box((1.1, 0.05, 0.9), (0, 0, 0), bv=0.02, seg=3, m=D)
    import bpy
    out.append(join([b, box((1.1, 0.054, 0.06), (0, 0, 0.36), bv=0.006, m=ST("c8c4b8", 5))], "deken"))
    # a sign: thin ice
    p = [box((0.07, 0.07, 1.3), (0, 0, 0.65), bv=0.01, m=HT("6a4c32")), box((0.86, 0.03, 0.40), (0, -0.045, 1.22), bv=0.01, m=KL("f0ece0", 0.7)), text("DUN IJS", 0.17, 0.006, KL("b3261e", 0.6), (0, -0.064, 1.16), (P / 2, 0, 0), bold=True), sneeuw(((0, -0.02, 1.44), (0.42, 0.05, 0.035)), res=0.022, n=250, k=0.02)]
    out.append(join(p, "bordijs"))
    return out


def politie():
    """a Dutch patrol car: white with blue and orange stripes, blue lights on the roof. Front towards +y."""
    import bmesh
    o = vh.car("politie", "eef0f2")
    o = o[0] if isinstance(o, list) else o
    me = o.data
    B_, O_ = KL("16386e", 0.35), KL("e2561a", 0.35)
    n0 = [m.name for m in me.materials]
    lak = next(i for i, m in enumerate(n0) if m.startswith("lak_"))
    me.materials.append(B_)
    me.materials.append(O_)
    ib, io = len(n0), len(n0) + 1
    bm = bmesh.new()
    bm.from_mesh(me)
    sl = 0.9
    BND = [(y0 + d, y0 + d + 0.17, c) for y0 in (-1.75, -1.05, -0.35, 0.35, 1.05) for d, c in ((0, ib), (0.17, io))]
    pl = sorted({q for a, b, _ in BND for q in (a, b)})
    side = lambda f: abs(f.normal.x) > 0.7 and f.material_index == lak
    for q in pl:
        g = [f for f in bm.faces if side(f)]
        es = {e for f in g for e in f.edges}
        vs = {v for f in g for v in f.verts}
        bmesh.ops.bisect_plane(bm, geom=list(vs) + list(es) + g, plane_co=(0, q, 0.5), plane_no=(0, 1, -sl), dist=1e-5)
    for z in (0.44, 0.74):
        g = [f for f in bm.faces if side(f)]
        es = {e for f in g for e in f.edges}
        vs = {v for f in g for v in f.verts}
        bmesh.ops.bisect_plane(bm, geom=list(vs) + list(es) + g, plane_co=(0, 0, z), plane_no=(0, 0, 1), dist=1e-5)
    for f in bm.faces:
        if side(f):
            c = f.calc_center_median()
            t = c.y - sl * (c.z - 0.5)
            if 0.44 < c.z < 0.74:
                for a, b, i in BND:
                    if a < t < b:
                        f.material_index = i
    bm.to_mesh(me)
    bm.free()
    BL = mat("w_blauwlicht", hexc("1a4ae0"), 0.15, emit=(0.08, 0.25, 1.0, 5.0))
    p = [o, box((1.05, 0.20, 0.05), (0, -0.35, 1.50), bv=0.02, m=KL("1a1c20", 0.5))]
    for s in (-1, 1):
        p.append(box((0.42, 0.17, 0.085), (s * 0.30, -0.35, 1.555), bv=0.03, seg=3, m=BL))
        p.append(text("POLITIE", 0.17, 0.004, KL("16386e", 0.4), (s * 0.905, -0.42, 0.80), (P / 2 - 0.05, 0, s * P / 2), bold=True))
    p.append(text("POLITIE", 0.16, 0.004, KL("16386e", 0.4), (0, 1.52, 0.885), (0.16, 0, P), bold=True))
    return [join(p, "politie")]


if __name__ == "__main__":
    reset()
    al = sneeuwpop() + paard() + stal() + vuurkorf() + zopie() + graven() + klein() + politie()
    bake_ao(al, dist=0.6, samples=10, strength=0.8, spread=True)
    print([(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in al], flush=True)
    export("b_winter", al)
    if SHOW:
        pos = dict(sneeuwpop=(-5, 0), popkleren=(-5, 0), paard=(-2.2, 0), paardendek=(-2.2, 0), stal=(-4, 7), vuurkorf=(-0.4, -1.5), zopie=(3, 7), graf_marie=(1, -1.5), graf1=(2.2, -1.5), graf2=(3.3, -1.5), graf3=(4.4, -1.5), kerkmuur=(2, 0.6), kerkzuil=(3.6, 0.6), sneeuwhoop=(6, -1), roos=(0.4, -3.6), deken=(-3.6, -2), bordijs=(-6.4, -1), politie=(8, 2))
        for o in al:
            o.location = (*pos[o.name], 0.5 if o.name == "roos" else 0.6 if o.name == "deken" else 0)
        box((90, 90, 0.02), (0, 0, -0.02), m=KL("9aa4b4", 0.9))
        shot(OUT + "/img/b_winter.png", (1, -13, 5.0), (0.6, 2, 0.9), 50, (1700, 850), 14)
