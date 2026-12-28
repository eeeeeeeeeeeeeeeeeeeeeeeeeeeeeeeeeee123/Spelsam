"""Level 4: Kenya. Open safari jeep, the poachers' trucks, elephants, zebra, giraffe, termite hill, snow on the mountain."""
from voertuig import *
import bpy
from dieren import part, cut, paint_
from mensen import plat
from lib import fbm, setcol
from terrain import boulder

SHOW = os.environ.get("SHOW")


def jeep():
    """you stand in the back and look over the roll bar; Henk drives (right-hand drive)"""
    L, D, Z = LAK("b8a67a", 0.45), LAK("4a5236", 0.5), ZW()
    ar = [(1.28, 0.42, 0.52), (-1.28, 0.42, 0.52)]
    p = [profiel([(-2.0, 0.48), (1.95, 0.48), (1.95, 0.92), (0.62, 0.96), (0.56, 0.98), (-2.0, 0.98)], 1.70, L, 0.02, arches=ar)]
    # hollow: inner floor and walls drawn over it
    p += [box((1.50, 2.36, 0.03), (0, -0.70, 0.995), m=BAND())]
    for s in (-1, 1):
        p += [box((0.08, 2.5, 0.34), (s * 0.80, -0.75, 1.13), bv=0.02, seg=1, m=L), tube([(s * 0.80, 0.5, 1.32), (s * 0.80, -2.0, 1.32)], r=0.022, seg=8, n=1, m=D), box((0.30, 1.10, 0.05), (s * 0.70, 1.28, 0.99), bv=0.015, seg=1, m=L)]
        p += [box((0.02, 0.8, 0.30), (s * 0.858, 0.05, 0.74), bv=0.006, seg=1, m=D), box((0.05, 0.14, 0.03), (s * 0.87, -0.25, 0.82), bv=0.008, seg=1, m=Z)]
    p.append(box((1.70, 0.08, 0.34), (0, -2.0, 1.13), bv=0.02, seg=1, m=L))
    # bonnet with spare wheel, grille, bumper with winch
    p.append(profiel([(0.55, 0.94), (1.90, 0.94), (1.90, 1.08), (0.55, 1.20)], 1.08, L, 0.03))
    p.append(place(wiel("w", 0.38, 0.20, "b8a67a", 16), (0, 1.18, 1.27), (0, P / 2 + 0.0, 0)))
    for i in range(9):
        p.append(box((0.03, 0.03, 0.34), (-0.36 + i * 0.09, 1.965, 0.80), m=D))
    lampen(p, 1.97, 0.80, 0.62, 0.095)
    p += [box((1.74, 0.12, 0.14), (0, 2.08, 0.58), bv=0.02, seg=1, m=D), cyl(0.08, 0.5, (0, 2.16, 0.70), "x", seg=14, m=RVS())]
    # windscreen
    for s in (-1, 1):
        p.append(box((0.05, 0.05, 0.56), (s * 0.80, 0.50, 1.50), (0.10, 0, 0), bv=0.01, seg=1, m=L))
    for z, y in ((1.24, 0.525), (1.77, 0.472)):
        p.append(box((1.64, 0.05, 0.05), (0, y, z), bv=0.01, seg=1, m=L))
    p.append(box((0.04, 0.04, 0.52), (0, 0.50, 1.50), (0.10, 0, 0), m=L))
    # dashboard, wheel, seats
    p += [box((1.5, 0.16, 0.20), (0, 0.40, 1.14), bv=0.02, seg=1, m=D), cyl(0.06, 0.02, (0.40, 0.315, 1.16), "y", seg=18, m=KL("e8e4d8")), cyl(0.045, 0.02, (0.22, 0.315, 1.16), "y", seg=18, m=KL("e8e4d8"))]
    p += [tube([(0.40 + 0.20 * math.cos(a), 0.12 + 0.20 * math.sin(a) * 0.45, 1.34 + 0.20 * math.sin(a) * 0.89) for a in np.linspace(0, 2 * P, 25)], r=0.014, seg=8, n=1, m=Z), tube([(0.40, 0.12, 1.34), (0.40, 0.42, 1.18)], r=0.018, seg=8, n=1, m=Z), box((0.38, 0.02, 0.03), (0.40, 0.12, 1.34), (0.45, 0, 0), m=Z)]
    p += stoel(-0.40, -0.18, 1.14) + stoel(0.40, -0.18, 1.14)
    # roll bar with padding: you lean on it
    p += [tube([(-0.80, -0.62, 1.0), (-0.80, -0.62, 1.72), (-0.70, -0.62, 1.84), (0.70, -0.62, 1.84), (0.80, -0.62, 1.72), (0.80, -0.62, 1.0)], r=0.032, seg=10, n=4, m=D), tube([(-0.55, -0.62, 1.84), (0.55, -0.62, 1.84)], r=0.055, seg=10, n=1, m=STOF("5a4a30"))]
    for s in (-1, 1):
        p.append(tube([(s * 0.80, -0.62, 1.70), (s * 0.80, -1.95, 1.30)], r=0.025, seg=8, n=1, m=D))
    # load: jerrycans, rolled canvas, box, shovel
    p += [box((0.34, 0.17, 0.46), (-0.60, -1.80, 1.24), bv=0.03, m=KL("5a6236", 0.6)), box((0.34, 0.17, 0.46), (-0.22, -1.80, 1.24), bv=0.03, m=KL("5a6236", 0.6)), tube([(0.05, -1.80, 1.10), (0.72, -1.80, 1.10)], r=0.10, seg=12, n=2, m=STOF("8a7a50")), box((0.42, 0.30, 0.28), (0.52, -1.45, 1.15), bv=0.015, seg=1, m=HOUT())]
    p += [tube([(-0.92, -0.5, 0.80), (-0.92, -1.6, 0.80)], r=0.018, seg=8, n=1, m=HOUT()), box((0.03, 0.30, 0.22), (-0.92, -0.35, 0.80), bv=0.01, seg=1, m=RVS())]
    p.append(text("SAFARI HENK", 0.13, 0.01, D, (0, -2.045, 1.14), (P / 2, 0, 0)))
    return [join(p, "jeep"), wiel("jeepwiel", 0.42, 0.24)]


def pickup(name="stropers", c="5a4a30", roest="6a3a20"):
    """rusty pick-up with a load bed; bed floor at z = 0.92, y -2.45 .. -0.35"""
    L, Z = LAK(c, 0.6), ZW()
    ar = [(1.55, 0.44, 0.54), (-1.45, 0.44, 0.54)]
    p = [profiel([(-2.5, 0.55), (2.35, 0.55), (2.35, 1.02), (2.20, 1.12), (0.98, 1.20), (-0.28, 1.20), (-0.28, 0.92), (-2.5, 0.92)], 1.80, L, 0.03, arches=ar)]
    p.append(profiel([(-0.28, 1.18), (0.98, 1.18), (0.48, 1.80), (0.35, 1.84), (-0.20, 1.84), (-0.28, 1.78)], 1.62, L, 0.04))
    G_ = GLAS()
    w = mesh("vr", [(-0.70, 0.935, 1.26), (0.70, 0.935, 1.26), (0.66, 0.52, 1.775), (-0.66, 0.52, 1.775)], [(0, 1, 2, 3)], G_, smooth=False)
    setco(w, getco(w) + (0, 0.02, 0.02))
    p += [w, box((1.30, 0.02, 0.38), (0, -0.285, 1.54), m=G_)]
    for s in (-1, 1):
        q = mesh("zr", [(s * 0.815, -0.12, 1.24), (s * 0.815, 0.78, 1.24), (s * 0.815, 0.42, 1.74), (s * 0.815, -0.12, 1.74)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], G_, smooth=False)
        p += [q, box((0.04, 2.16, 0.40), (s * 0.88, -1.42, 1.12), bv=0.012, seg=1, m=L), box((0.03, 0.12, 0.03), (s * 0.915, 0.0, 1.08), m=CHR()), box((0.10, 0.05, 0.16), (s * 0.98, 0.82, 1.34), bv=0.01, seg=1, m=Z), tube([(s * 0.86, -0.38, 1.34), (s * 0.86, -2.46, 1.34)], r=0.025, seg=8, n=1, m=Z)]
    p.append(box((1.80, 0.04, 0.36), (0, -2.49, 1.10), bv=0.012, seg=1, m=KL(roest, 0.9)))
    # rack behind the cab with lamps, bull bar, skull
    p += [tube([(-0.80, -0.36, 1.0), (-0.80, -0.36, 1.98), (0.80, -0.36, 1.98), (0.80, -0.36, 1.0)], r=0.03, seg=8, n=1, m=Z, sm=False)]
    for x in (-0.5, -0.17, 0.17, 0.5):
        p += [cyl(0.09, 0.08, (x, -0.33, 2.08), "y", seg=16, m=Z), cyl(0.08, 0.02, (x, -0.285, 2.08), "y", seg=16, m=LICHT("fff4d8", 0.8))]
    lampen(p, 2.36, 0.86, 0.66, 0.10)
    for z in (0.62, 0.82, 1.02):
        p.append(tube([(-0.72, 2.46, z), (0.72, 2.46, z)], r=0.028, seg=8, n=1, m=Z))
    for x in (-0.42, 0.42):
        p.append(tube([(x, 2.40, 0.55), (x, 2.48, 0.7), (x, 2.46, 1.10)], r=0.03, seg=8, n=2, m=Z))
    B_ = KL("e0d8c0", 0.7)
    p += [sphere(1, (0, 2.42, 1.14), (0.11, 0.08, 0.15), seg=12, rings=8, m=B_)] + [tube([(s * 0.08, 2.42, 1.24), (s * 0.30, 2.44, 1.30), (s * 0.44, 2.46, 1.52)], r=[0.035, 0.026, 0.006], seg=7, n=5, m=B_) for s in (-1, 1)] + [sphere(0.026, (s * 0.045, 2.49, 1.17), seg=7, rings=5, m=Z) for s in (-1, 1)]
    for s in (-1, 1):  # tail lights, mud flaps, exhaust
        p += [box((0.12, 0.03, 0.10), (s * 0.80, -2.52, 0.98), bv=0.01, seg=1, m=mat("achterlicht", hexc("a01810"), 0.3, emit=(0.6, 0.03, 0.01, 1.2))), box((0.26, 0.02, 0.30), (s * 0.72, -1.98, 0.34), m=BAND())]
    p += [box((1.7, 0.10, 0.12), (0, -2.56, 0.62), bv=0.02, seg=1, m=Z), tube([(0.5, -1.2, 0.45), (0.5, -2.62, 0.40)], r=0.035, seg=8, n=1, m=KL(roest))]
    # net launcher
    if name == "stropers":
        p += [cyl(0.05, 0.9, (0, -1.0, 1.37), seg=8, m=Z), box((0.24, 0.5, 0.22), (0, -1.0, 1.88), bv=0.02, seg=1, m=KL("4a5236")), cyl(0.10, 0.5, (0, -0.62, 1.90), "y", seg=14, r2=0.14, m=Z)]
    o = join(p, name)
    setcol(o, np.repeat(np.clip(0.80 + 0.5 * fbm(getco(o)[:, 1] * 2 + getco(o)[:, 0], getco(o)[:, 2] * 3, 4, 5) - 0.3 * np.clip(0.8 - getco(o)[:, 2], 0, 1), 0.3, 1.1)[:, None], 3, 1) * (1, 0.96, 0.88))
    return [o, wiel(name + "wiel", 0.44, 0.27, "6a5a44")]


def vracht():
    """truck with a cage on the back (8 m); floor of the cage at z = 1.25, y -4.4 .. 0.2, bars 2.3 m high"""
    L, Z = LAK("3a4a3a", 0.6), ZW()
    p = [profiel([(0.55, 0.75), (3.25, 0.75), (3.25, 1.45), (3.05, 1.56), (2.05, 1.66), (1.72, 2.40), (1.58, 2.46), (0.62, 2.46), (0.55, 2.38)], 2.10, L, 0.05, arches=[(2.55, 0.55, 0.68)])]
    p += [box((0.9, 7.6, 0.24), (0, -0.6, 0.78), m=Z), box((2.4, 4.8, 0.16), (0, -2.1, 1.17), bv=0.02, seg=1, m=HOUT("5a4028"))]
    G_ = GLAS()
    w = mesh("vr", [(-0.92, 2.045, 1.74), (0.92, 2.045, 1.74), (0.88, 1.775, 2.32), (-0.88, 1.775, 2.32)], [(0, 1, 2, 3)], G_, smooth=False)
    setco(w, getco(w) + (0, 0.02, 0.01))
    p.append(w)
    for s in (-1, 1):
        p += [mesh("zr", [(s * 1.058, 0.80, 1.70), (s * 1.058, 1.88, 1.70), (s * 1.058, 1.62, 2.30), (s * 1.058, 0.80, 2.30)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], G_, smooth=False), box((0.14, 0.06, 0.34), (s * 1.24, 1.95, 1.95), bv=0.015, seg=1, m=Z), box((0.12, 0.04, 0.10), (s * 1.0, -4.52, 1.10), m=mat("achterlicht", hexc("a01810"), 0.3, emit=(0.6, 0.03, 0.01, 1.2)))]
        p += [box((0.45, 0.04, 0.45), (s * 0.86, -4.25, 0.50), m=BAND())]
    lampen(p, 3.27, 1.12, 0.78, 0.12)
    for i in range(7):
        p.append(box((1.05, 0.04, 0.05), (0, 3.27, 0.86 + i * 0.09), m=CHR()))
    p.append(box((2.3, 0.18, 0.22), (0, 3.40, 0.66), bv=0.03, seg=1, m=Z))
    IJ = mat("roestijzer", hexc("5a3a28"), 0.75, 0.5)
    for z in (1.30, 2.35, 3.45):
        p.append(tube([(-1.12, -4.4, z), (-1.12, 0.22, z), (1.12, 0.22, z), (1.12, -4.4, z), (-1.12, -4.4, z)], r=0.035, seg=6, n=1, m=IJ, sm=False))
    for y in np.arange(-4.4, 0.3, 0.42):
        p += [tube([(s * 1.12, y, 1.25), (s * 1.12, y, 3.45)], r=0.022, seg=6, n=1, m=IJ) for s in (-1, 1)] + [tube([(-1.12, y, 3.45), (1.12, y, 3.45)], r=0.018, seg=5, n=1, m=IJ)]
    for x in np.arange(-0.84, 1.0, 0.28):
        p += [tube([(x, y, 1.25), (x, y, 3.45)], r=0.022, seg=6, n=1, m=IJ) for y in (0.22,)]
    # the back of the cage: hinge at the bottom, it falls down and is a ramp
    h = [tube([(x, 0, 0.03), (x, 0, 2.16)], r=0.024, seg=6, n=1, m=IJ) for x in np.arange(-0.98, 1.0, 0.28)] + [tube([(-1.06, 0, z), (1.06, 0, z)], r=0.034, seg=6, n=1, m=IJ) for z in (0.03, 0.7, 1.4, 2.16)] + [box((1.7, 0.03, 0.62), (0, 0.03, 0.35), m=HOUT("5a4028"))]
    hek = join(h, "vrachthek")
    slot = join([box((0.24, 0.09, 0.26), (0, 0, 0), bv=0.02, seg=1, m=mat("slot", hexc("d8a82a"), 0.3, 1.0)), tube([(-0.08, 0, 0.12), (-0.08, 0, 0.24), (0, 0, 0.30), (0.08, 0, 0.24), (0.08, 0, 0.12)], r=0.022, seg=7, n=4, m=RVS())], "slot")
    return [join(p, "vracht"), hek, slot, wiel("vrachtwiel", 0.55, 0.34, "5a6a5a")]


def huid(c, n1=1.0):
    def f(co):
        a = fbm(co[:, 0] * 2.2 + co[:, 1] * 1.3, co[:, 2] * 2.6 + co[:, 1], 5, 3)
        w = np.abs(fbm(co[:, 1] * 3 + co[:, 0] * 2, co[:, 2] * 9, 4, 8))
        d = np.clip((0.9 - co[:, 2]) / 0.9, 0, 1)
        k = np.clip(0.92 + 0.35 * a - 0.55 * np.clip(0.10 - w, 0, 0.1) / 0.1 * n1, 0.35, 1.2)
        return k[:, None] * (1 + d[:, None] * np.array((0.10, 0.0, -0.10)))
    return f


def olifant():
    """bull with tusks, 3.2 m at the shoulder; ears, trunk, tail and legs loose"""
    G_ = KL("84796c", 0.95)
    b = Sdf(0.34).ell((0, -0.25, 1.95), (0.88, 1.30, 0.92)).ell((0, 0.75, 2.20), (0.78, 0.72, 0.86)).ell((0, -1.10, 1.98), (0.74, 0.60, 0.80)).cap((0, 1.25, 2.45), (0, 1.60, 2.55), 0.56, 0.50)
    b.ell((0, 1.78, 2.62), (0.46, 0.46, 0.60), k=0.2).ell((0, 1.72, 3.02), (0.34, 0.30, 0.24), k=0.16).cap((0, 1.98, 2.35), (0, 2.18, 2.05), 0.31, 0.25, k=0.15).cap((0, 1.70, 2.12), (0, 1.90, 1.95), 0.22, 0.13, k=0.12)
    wr = lambda G: 0.014 * np.sin(G[..., 2] * 34 + 5 * np.sin(G[..., 1] * 5) + 3 * np.sin(G[..., 0] * 7)) * (0.5 + 0.5 * np.sin(G[..., 1] * 11))
    o = cut(b.mesh(0.06, G_, "lijf", noise=wr), 3000)
    paint_(o, huid(1))
    ex = []
    for s in (-1, 1):
        ex += [tube([(s * 0.26, 2.05, 2.05), (s * 0.34, 2.40, 1.72), (s * 0.33, 2.82, 1.66), (s * 0.27, 3.10, 1.86)], r=[0.075, 0.070, 0.055, 0.014], seg=10, n=6, m=KL("e8dcc0", 0.4)), sphere(0.045, (s * 0.415, 1.98, 2.66), seg=10, rings=8, m=KL("120c08", 0.15)), tube([(s * 0.40, 1.92, 2.74), (s * 0.45, 2.00, 2.72), (s * 0.42, 2.07, 2.66)], r=0.03, seg=6, n=3, m=G_)]
    out = [join([o] + ex, "olifant")]
    # ears: a bent sheet
    for s, t in ((-1, "oorL"), (1, "oorR")):
        out_l = [(0.0, 0.55), (0.25, 0.68), (0.62, 0.62), (0.90, 0.36), (0.98, 0.0), (0.86, -0.36), (0.62, -0.66), (0.36, -0.92), (0.16, -0.78), (0.05, -0.40), (0, 0)]
        ol = np.array(spline([(x, z, 0) for x, z in out_l], 3))[:, :2]
        n = len(ol)
        v, f = [], []
        for d in (0.02, -0.02):
            for r in (1.0, 0.72, 0.4):
                for x, z in ol:
                    X, Z = 0.36 + (x - 0.36) * r, z * r
                    v.append((s * X * 0.93, -0.30 * X - 0.10 * math.sin(X * 5 + Z * 3) + d * (1 if r < 1 else 0.3), Z))
            v.append((s * 0.36 * 0.93, -0.11 + d, 0))
        N = 3 * n + 1
        for k in (0, 1):
            q = []
            for r in range(2):
                q += [(k * N + r * n + i, k * N + r * n + (i + 1) % n, k * N + (r + 1) * n + (i + 1) % n, k * N + (r + 1) * n + i) for i in range(n)]
            q += [(k * N + 2 * n + i, k * N + 2 * n + (i + 1) % n, k * N + 3 * n) for i in range(n)]
            f += [a[::-1] for a in q] if (k == 0) == (s > 0) else q
        f += [(i, (i + 1) % n, N + (i + 1) % n, N + i) for i in range(n)]
        e = mesh("oor", v, f, KL("8c7e70", 0.95))
        recalc(e)
        co = getco(e)
        setcol(e, np.clip(0.9 + 0.3 * fbm(co[:, 0] * 5, co[:, 2] * 5, 4, 3), 0.4, 1.15)[:, None] * np.array((1.03, 0.97, 0.94)))
        e.location = (s * 0.42, 1.62, 2.72)
        e.name = f"olifant_p_{t}"
        out.append(e)
    # trunk in two pieces would be better; one piece that swings is enough
    pts = [(0, 2.16, 2.12), (0, 2.36, 1.72), (0, 2.42, 1.20), (0, 2.40, 0.70), (0, 2.52, 0.34), (0, 2.70, 0.30)]
    t = tube(pts, r=[0.25, 0.20, 0.155, 0.12, 0.095, 0.085], seg=14, n=7, m=G_)
    co = getco(t)
    setco(t, co + (co - (0, 2.4, 0)) * (1, 0.3, 0) * 0.10 * np.sin(co[:, 2:3] * 48))
    paint_(t, huid(1))
    out.append(part(t, "olifant_p_slurf", (0, 2.10, 2.20)))
    st = join([tube([(0, -1.62, 2.10), (0, -1.76, 1.6), (0, -1.74, 1.10)], r=[0.06, 0.035, 0.028], seg=7, n=4, m=G_), cyl(0.05, 0.30, (0, -1.74, 0.98), seg=7, r2=0.01, m=KL("1c1612"))])
    out.append(part(st, "olifant_p_staart", (0, -1.60, 2.10)))
    for tg, x, y in (("LV", -0.44, 0.82), ("RV", 0.44, 0.82), ("LA", -0.42, -1.05), ("RA", 0.42, -1.05)):
        s = Sdf(0.10).path([(x, y, 1.75), (x, y + (0.02 if "V" in tg else 0.06), 0.95), (x, y, 0.14)], [0.36 if "A" in tg else 0.31, 0.235, 0.235]).ell((x, y + 0.03, 0.08), (0.27, 0.29, 0.12))
        q = cut(s.mesh(0.05, G_, "poot", noise=wr), 420)
        paint_(q, huid(1))
        nl = [sphere(0.055, (x + 0.24 * math.sin(a), y + 0.02 + 0.26 * math.cos(a), 0.06), (1, 0.7, 1), seg=6, rings=5, m=KL("c8b898", 0.6)) for a in (-0.7, -0.25, 0.25, 0.7)]
        out.append(part(join([q] + nl), f"olifant_p_{tg}", (x, y, 1.70)))
    return out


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


def zebra():
    W = KL("f0ece0", 0.9)
    b = Sdf(0.12).ell((0, 0, 1.02), (0.27, 0.60, 0.29)).ell((0, -0.42, 1.06), (0.26, 0.30, 0.28)).ell((0, 0.42, 1.04), (0.23, 0.26, 0.28)).cap((0, 0.55, 1.12), (0, 0.92, 1.52), 0.18, 0.12).cap((0, 0.94, 1.55), (0, 1.26, 1.32), 0.11, 0.070, k=0.05)
    for s in (-1, 1):
        b.cap((s * 0.06, 0.90, 1.66), (s * 0.085, 0.87, 1.80), 0.032, 0.014, k=0.02)
    o = b.mesh(0.030, W, "lijf")

    def col(co):
        x, y, z = co.T
        body = np.sin((y * 1.0 + 0.35 * np.abs(z - 1.0) * np.sign(-y - 0.2) * (y < -0.1)) * 38 + 2.0 * fbm(y * 3, z * 3, 3, 2))
        nk = np.sin((y * 0.55 + z * 0.85) * 40)
        hd = np.sin((y * 0.7 - z * 0.6) * 60)
        s_ = np.where(y > 0.95, hd, np.where(y > 0.55, nk, body))
        k = np.clip(0.5 + s_ * 2.2, 0, 1)
        k = np.where((z < 0.78) & (np.abs(y) < 0.55), 1, k)
        k = np.where(y > 1.19, 0.06, k)
        return (0.045 + 0.95 * k)[:, None] * np.ones(3)
    paint_(o, col)
    cut(o, 5200)
    mn = mesh("manen", [q for i in range(12) for q in ((0, 0.50 + 0.040 * i, 1.26 + 0.045 * i), (0, 0.44 + 0.040 * i, 1.36 + 0.045 * i))], [q for i in range(11) for q in ((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1), (2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i))], KL("2a2420"))
    ex = [mn, tube([(0, -0.70, 1.12), (0, -0.80, 0.85), (0, -0.79, 0.60)], r=[0.035, 0.02, 0.04], seg=6, n=3, m=KL("1c1612"))] + [sphere(0.022, (s * 0.092, 1.06, 1.54), seg=7, rings=6, m=KL("0a0806", 0.2)) for s in (-1, 1)]
    st = lambda co: (0.045 + 0.95 * np.clip(0.5 + 2.2 * np.sin(co[:, 2] * 52), 0, 1))[:, None] * np.ones(3)
    return [join([o] + ex, "zebra")] + vier("zebra", W, st, [("LV", -0.14, 0.44, 0.90), ("RV", 0.14, 0.44, 0.90), ("LA", -0.14, -0.48, 0.92), ("RA", 0.14, -0.48, 0.92)])


def giraf():
    W = KL("d8b06a", 0.9)
    b = Sdf(0.16).ell((0, 0, 2.35), (0.38, 0.72, 0.42)).ell((0, 0.45, 2.55), (0.34, 0.40, 0.48)).cap((0, 0.62, 2.75), (0, 1.35, 4.55), 0.27, 0.14).cap((0, 1.36, 4.66), (0, 1.80, 4.42), 0.13, 0.085, k=0.06)
    for s in (-1, 1):
        b.cap((s * 0.06, 1.34, 4.76), (s * 0.075, 1.30, 4.95), 0.028, 0.030, k=0.02).cap((s * 0.10, 1.28, 4.70), (s * 0.24, 1.22, 4.74), 0.035, 0.018, k=0.02)
    o = b.mesh(0.05, W, "lijf")
    r = np.random.default_rng(3)
    P_ = np.stack([r.uniform(-0.5, 0.5, 420), r.uniform(-0.9, 1.6, 420), r.uniform(1.5, 4.7, 420)], 1)

    def col(co):
        q = co * 1.0
        d = np.sort(np.stack([np.linalg.norm(q - p, axis=1) for p in P_], 1), 1)[:, :2]
        k = np.clip((d[:, 1] - d[:, 0] - 0.030) / 0.03, 0, 1) * np.clip((co[:, 2] - 1.95) / 0.15, 0, 1) * (co[:, 1] < 1.45)
        return (1 - k)[:, None] * np.array((1.0, 0.95, 0.85)) + k[:, None] * np.array((0.50, 0.33, 0.22))
    paint_(o, col)
    cut(o, 4200)
    ex = [sphere(0.03, (s * 0.115, 1.50, 4.70), seg=7, rings=6, m=KL("0a0806", 0.2)) for s in (-1, 1)] + [tube([(0, -0.72, 2.5), (0, -0.82, 2.0), (0, -0.80, 1.55)], r=[0.04, 0.02, 0.045], seg=6, n=3, m=KL("2a1c12"))]
    st = lambda co: (np.clip(0.85 + 0.4 * fbm(co[:, 0] * 9, co[:, 2] * 5, 3, 4), 0.5, 1.1))[:, None] * np.ones(3)
    return [join([o] + ex, "giraf")] + vier("giraf", W, st, [("LV", -0.20, 0.52, 2.15), ("RV", 0.20, 0.52, 2.15), ("LA", -0.20, -0.52, 2.10), ("RA", 0.20, -0.52, 2.10)], 0.085)


def los():
    o = []
    A = mat("termiet", hexc("a0583a"), 0.95, tex="dirt", uv=0.6)
    s = Sdf(0.18).cap((0, 0, -0.2), (0.05, 0.05, 1.9), 0.62, 0.16).cap((0.4, 0.1, -0.2), (0.45, 0.1, 1.1), 0.40, 0.12).cap((-0.35, -0.2, -0.2), (-0.42, -0.2, 0.9), 0.38, 0.10)
    t = cut(s.mesh(0.07, A, "termiet", noise=lambda G: 0.05 * np.sin(G[..., 0] * 11 + 2 * np.sin(G[..., 2] * 5)) * np.sin(G[..., 1] * 13)), 700)
    boxuv(t, 0.6)
    o.append(t)
    RK = mat("kopje", hexc("b09a80"), 0.92, tex="rock", uv=0.35)
    o += [boulder("rots1", RK, 3, (3.2, 2.6, 2.4), 0.3, 900), boulder("rots2", RK, 8, (1.0, 0.8, 0.62), 0.10, 380)]
    H_ = HOUT("a07848")
    o.append(join([box((0.66, 0.66, 0.60), (0, 0, 0), m=HOUT("8a6238"))] + [box((0.70, 0.70, 0.07), (0, 0, z), m=H_) for z in (-0.28, 0.28)] + [box((0.09, 0.70, 0.60), (x, 0, 0), m=H_) for x in (-0.31, 0.31)], "kist"))
    p = [cyl(0.09, 4.4, (s * 3.2, 0, 2.2), seg=8, m=H_) for s in (-1, 1)] + [cyl(0.08, 7.4, (0, 0, 4.2), "x", seg=8, m=H_), box((4.4, 0.08, 0.9), (0, 0, 3.55), bv=0.02, seg=1, m=HOUT("6a4a28")), text("NATIONAAL PARK", 0.40, 0.03, KL("f0e8d0"), (0, -0.05, 3.62), (P / 2, 0, 0)), text("Niet voeren. Niet jagen.", 0.20, 0.03, KL("f0e8d0"), (0, -0.05, 3.28), (P / 2, 0, 0))]
    o.append(join(p, "poortpark"))
    # nets fly as a flat piece
    p = []
    for i in range(9):
        a = -2 + i * 0.5
        p += [tube([(a, -2, 0.25 * math.cos(a)), (a, 0, 0.6 * math.cos(a * 0.7)), (a, 2, 0.25 * math.cos(a))], r=0.02, seg=4, n=3, m=KL("d8c8a0")), tube([(-2, a, 0.25 * math.cos(a)), (0, a, 0.6 * math.cos(a * 0.7)), (2, a, 0.25 * math.cos(a))], r=0.02, seg=4, n=3, m=KL("d8c8a0"))]
    o.append(join(p, "net"))
    # the mountain with snow, radius 1
    n, m = 40, 72
    v, f, c = [], [], []
    for i in range(n + 1):
        r = i / n
        for j in range(m):
            a = 2 * P * j / m
            x, y = r * math.cos(a), r * math.sin(a)
            h = 0.36 * (1 - ss_(r)) ** 1.35 + 0.03 * float(fbm(np.array([x * 5 + 3]), np.array([y * 5]), 5, 4)[0]) * min(1, r * 4) * (1 - r)
            h = min(h, 0.300 + 0.02 * math.sin(a * 3) * r)
            v.append((x, y, h))
            sn = np.clip((h - 0.180 - 0.05 * float(fbm(np.array([math.cos(a) * 3]), np.array([math.sin(a) * 3]), 4, 9)[0]) + 0.02 * math.sin(a * 17)) / 0.02, 0, 1)
            k = np.array((0.30, 0.33, 0.42)) * (0.85 + 0.3 * math.sin(a * 23 + 4 * r))
            c.append(tuple(k * (1 - sn) + sn * np.array((0.95, 0.96, 1.0))))
        if i:
            b0, b1 = (i - 1) * m, i * m
            f += [(b0 + j, b1 + j, b1 + (j + 1) % m, b0 + (j + 1) % m) for j in range(m)]
    k = mesh("kilimanjaro", v, f, mat("berg", (1, 1, 1), 1.0))
    setcol(k, np.array(c))
    o.append(k)
    return o


ss_ = lambda t: max(0.0, min(1.0, t)) ** 0.72

if __name__ == "__main__":
    reset()
    a = jeep() + pickup() + vracht() + los()
    bake_ao([o for o in a if o.name != "kilimanjaro"], dist=0.6, samples=12, strength=0.85)
    for g in (olifant(), zebra(), giraf()):
        bake_ao(g, dist=0.5, samples=12, strength=0.8, spread=False)
        for o in g:
            plat(o)
        for o in g[1:]:
            o.parent = g[0]
        a += g
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 1500:
            print(o.name, t, flush=True)
    export("r_kenia", a)
    if SHOW:
        X = dict(jeep=(-9, 0), stropers=(-5, 0), vracht=(0, 0), olifant=(5, -1), zebra=(8, -2), giraf=(10.5, 0), termiet=(-12, -1), kist=(-7, -4), rots1=(16, 8), rots2=(3, -4), poortpark=(-4, 9), net=(11, -4))
        W_ = dict(jeep=("jeepwiel", 0.74, 1.28, -1.28, 0.42), stropers=("stroperswiel", 0.80, 1.55, -1.45, 0.44), vracht=("vrachtwiel", 0.95, 2.55, -2.9, 0.55))
        m = bpy.data.materials["mens"]
        at = m.node_tree.nodes.new("ShaderNodeVertexColor")
        at.layer_name = "Col"
        m.node_tree.links.new(at.outputs[0], next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED").inputs["Base Color"])
        for n, (x, y) in X.items():
            o = bpy.data.objects[n]
            o.location = (x, y, 0.6 if n in ("kist", "rots2") else 0)
            if n in W_:
                w, wx, y0, y1, r = W_[n]
                for s in (-1, 1):
                    for yy in (y0, y1):
                        q = copy(bpy.data.objects[w])
                        q.location = (x + s * wx, y + yy, r)
        for n in ("jeepwiel", "stroperswiel", "vrachtwiel", "kilimanjaro"):
            bpy.data.objects[n].location = (0, 900, 0)
        box((400, 300, 0.02), (0, 0, -0.02), m=mat("zand_", hexc("b89a60"), 0.9))
        shot(OUT + "/img/r_kenia.png", (6, 17, 5.5), (0.5, 0, 1.4), 74, (1700, 760), 20)
        shot(OUT + "/img/r_kenia2.png", (-9.0, -5.2, 3.6), (-4, 0, 1.0), 60, (900, 560), 16)
