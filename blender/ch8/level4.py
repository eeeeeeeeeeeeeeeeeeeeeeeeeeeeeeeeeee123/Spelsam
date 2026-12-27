"""Level 4: a combine harvester seen from its cab, and an old farm that needs defending.
Blender axes: y forward, z up. The driver sits over the origin."""
from wapens import grip
from zbody import *
import spul as sp

P = math.pi
ROOD = lambda: mat("lakrood", hexc("a3231a"), 0.38, 0.1, tex="z_staal", uv=0.33, bump=0.25)
GEEL = lambda: mat("lakgeel", hexc("d8a51e"), 0.42, 0.1, tex="z_staal", uv=0.33, bump=0.25)
STL = lambda: mat("staal_kaal", hexc("9a9c9c"), 0.38, 0.8, tex="z_staal", uv=0.33, bump=0.5)
ZWP = lambda: mat("kunststof", (0.020, 0.021, 0.023), 0.6)
GRP = lambda: mat("binnenbekleding", hexc("55585a"), 0.8, tex="fabric", uv=3.0, bump=0.4)
RUB = lambda: mat("rubberzwart", (0.014, 0.014, 0.015), 0.92)


def cabine():
    p = []
    Z, G_ = ZWP(), GRP()
    fl = 1.55  # floor of the cab, the eyes are at 3.05
    p += [box((1.9, 1.75, 0.08), (0, 0.05, fl), bv=0.02, m=RUB()), box((2.1, 1.95, 0.16), (0, 0.10, 3.72), bv=0.06, m=ROOD()), box((1.9, 1.7, 0.03), (0, 0.05, 3.62), m=G_)]
    # window frame in front: lower beam, corner posts that lean forward
    p.append(tube([(-0.93, 0.92, fl + 0.04), (-0.4, 1.02, fl + 0.04), (0.4, 1.02, fl + 0.04), (0.93, 0.92, fl + 0.04)], r=0.05, seg=8, n=5, m=Z))
    p.append(tube([(-0.95, 1.06, 3.60), (-0.4, 1.17, 3.62), (0.4, 1.17, 3.62), (0.95, 1.06, 3.60)], r=0.055, seg=8, n=5, m=Z))
    for s in (-1, 1):
        p.append(tube([(s * 0.94, 0.90, fl), (s * 0.96, 1.05, 3.62)], r=0.042, seg=8, n=3, m=Z))
        p.append(tube([(s * 0.97, -0.70, fl), (s * 0.97, -0.72, 3.62)], r=0.045, seg=8, n=2, m=Z))
        p.append(tube([(s * 0.96, 0.92, fl + 0.05), (s * 0.97, 0.1, fl + 0.05), (s * 0.97, -0.7, fl + 0.05)], r=0.035, seg=6, n=2, m=Z))
        p.append(tube([(s * 0.95, 0.7, 3.0), (s * 0.90, 0.72, 2.6), (s * 0.95, 0.76, 2.2)], r=0.014, seg=8, n=5, m=GEEL()))  # grab rail
        # mirrors on long arms
        p.append(tube([(s * 1.0, 1.0, 3.3), (s * 1.30, 1.30, 3.35), (s * 1.42, 1.34, 3.15)], r=0.014, seg=8, n=5, m=Z))
        p.append(box((0.26, 0.05, 0.46), (s * 1.44, 1.35, 2.90), (0, 0, -s * 0.35), bv=0.02, m=Z))
        p.append(box((0.23, 0.004, 0.42), (s * 1.44 - s * 0.012, 1.322, 2.90), (0, 0, -s * 0.35), m=mat("spiegel", hexc("b8c4cc"), 0.04, 1.0)))
        for x in (0.35, 0.72):  # work lights
            p.append(box((0.17, 0.09, 0.12), (s * x, 1.20, 3.72), bv=0.015, m=Z))
            p.append(box((0.14, 0.01, 0.09), (s * x, 1.247, 3.72), m=mat("werklicht", hexc("f4f0dc"), 0.15, emit=(1.0, 0.92, 0.72, 3.0))))
    # steering column and wheel support, small dash
    p.append(tube([(0, 0.80, fl), (0, 0.66, fl + 0.55), (0, 0.52, fl + 0.86)], r=0.055, seg=12, n=6, m=Z))
    p.append(box((0.34, 0.10, 0.16), (0, 0.60, fl + 0.90), (-0.55, 0, 0), bv=0.03, m=Z))
    for x in (-0.09, 0.0, 0.09):
        p.append(cyl(0.038, 0.012, (x, 0.548, fl + 0.915), rot=(P / 2 - 0.55, 0, 0), seg=20, m=mat("klokglas", hexc("e8e4d4"), 0.3, emit=(0.8, 0.85, 0.75, 0.25))))
        p.append(box((0.004, 0.004, 0.032), (x + 0.008, 0.540, fl + 0.925), (-0.55, 0.6, 0), m=mat("wijzer", hexc("c02010"), 0.4, emit=(1, 0.05, 0.02, 0.6))))
    # console on the right with a screen and levers
    p.append(box((0.24, 0.85, 0.55), (0.52, 0.18, fl + 0.40), bv=0.04, m=Z))
    p.append(box((0.22, 0.30, 0.05), (0.52, 0.28, fl + 0.70), bv=0.02, m=G_))
    p.append(tube([(0.55, 0.62, fl + 0.6), (0.60, 0.70, fl + 0.85)], r=0.014, seg=8, n=2, m=Z))
    p.append(box((0.27, 0.035, 0.19), (0.60, 0.72, fl + 0.95), (-0.25, 0, -0.35), bv=0.012, m=Z))
    p.append(box((0.235, 0.004, 0.155), (0.594, 0.702, fl + 0.951), (-0.25, 0, -0.35), m=mat("scherm_aan", hexc("203a2a"), 0.2, emit=(0.10, 0.45, 0.20, 0.8))))
    for i in range(4):
        p.append(box((0.03 + 0.018 * i, 0.003, 0.012), (0.575, 0.699, fl + 0.905 + i * 0.026), (-0.25, 0, -0.35), m=mat("scherm_balk", hexc("d8a51e"), 0.3, emit=(1.0, 0.62, 0.1, 1.2))))
    for i, c in enumerate(("c02a1a", "d8a51e", "2c2c2e")):
        p.append(tube([(0.45 + i * 0.055, 0.02, fl + 0.72), (0.45 + i * 0.055, 0.04, fl + 0.82)], r=0.006, seg=6, n=2, m=STL()))
        p.append(sphere(0.018, (0.45 + i * 0.055, 0.042, fl + 0.83), seg=10, rings=8, m=mat("knop_" + c, hexc(c), 0.4)))
    # a rosary of old things: air freshener tree, sticker, dangling dice
    p.append(tube([(-0.35, 1.05, 3.55), (-0.35, 1.05, 3.36)], r=0.002, seg=4, n=1, m=Z))
    p.append(extrude([(-0.045, 0), (0.045, 0), (0.02, 0.05), (0.034, 0.05), (0.0, 0.12), (-0.034, 0.05), (-0.02, 0.05)], 0.004, mat("dennetje", hexc("2a6a34"), 0.7), loc=(-0.35, 1.05, 3.25), rot=(P / 2, 0, 0.3)))
    # wiper
    # outside: steps, edge of the hull, feeder house going down to the header
    p.append(box((1.35, 1.9, 0.9), (0, 1.75, 0.98), (-0.42, 0, 0), bv=0.05, m=ROOD()))
    p.append(box((1.0, 1.4, 0.03), (0, 1.80, 1.44), (-0.42, 0, 0), bv=0.01, m=ZWP()))
    for s in (-1, 1):
        w = lathe([(0.42, -0.34), (0.86, -0.34), (0.95, -0.28), (0.95, 0.28), (0.86, 0.34), (0.42, 0.34)], 30, RUB())
        place(w, (s * 1.62, 0.25, 0.95), (0, P / 2, 0))
        p.append(w)
        p.append(lathe([(0.0, 0.05), (0.18, 0.05), (0.40, 0.20), (0.44, 0.30), (0.44, -0.30)], 24, GEEL(), loc=(s * 1.62, 0.25, 0.95), rot=(0, s * P / 2, 0)))
        for i in range(18):
            a = i * P / 9
            p.append(box((0.62, 0.09, 0.07), (s * 1.62, 0.25 + 0.95 * math.cos(a), 0.95 + 0.95 * math.sin(a)), (a - P / 2, 0, 0.35 * s), bv=0.01, m=RUB()))
        p.append(box((0.75, 1.5, 0.06), (s * 1.55, 0.2, 2.02), bv=0.03, m=ROOD()))
    p.append(box((3.0, 4.8, 1.9), (0, -3.4, 2.1), bv=0.15, m=ROOD()))
    p.append(box((2.9, 2.6, 0.5), (0, -2.9, 3.2), bv=0.05, m=ZWP()))
    return join(p, "cabine")


def stuur():
    """steering wheel around its own axle (z), with two old hands on it"""
    Z = ZWP()
    R_ = 0.205
    p = [tube([(R_ * math.cos(a), R_ * math.sin(a), 0) for a in np.linspace(0, 2 * P, 33)], r=0.0155, seg=12, n=1, m=Z), cyl(0.05, 0.035, (0, 0, -0.01), seg=20, bv=0.008, m=Z)]
    for a in (P / 2 + P, 0.5, P - 0.5):
        p.append(tube([(0.04 * math.cos(a), 0.04 * math.sin(a), -0.01), (R_ * math.cos(a), R_ * math.sin(a), 0)], r=0.011, seg=8, n=2, m=STL()))
    p.append(cyl(0.030, 0.010, (0, 0, 0.012), seg=20, m=GEEL()))
    for s in (-1, 1):
        p += grip("hand" + ("R" if s > 0 else "L"), (s * R_ * 0.985, 0.03, 0.0), (0.0 * s, 0.30, 0.95), (s * 0.95, -0.12, 0.10), side="R" if s > 0 else "L", curl=(66, 84, 46), shoulder=(s * 0.27, -0.42, -0.10), armlen=0.34, tris=4200)
    return join(p, "stuur")


def maaibord(W=7.6):
    p = []
    R_, S_, Z = ROOD(), STL(), ZWP()
    # trough seen from behind and above
    prof = [(-0.05, 1.20), (-0.05, 0.45), (0.15, 0.22), (0.55, 0.14), (1.05, 0.12), (1.25, 0.13)]
    v, f = [], []
    for x in (-W / 2, W / 2):
        v += [(x, y, z) for y, z in prof]
    n = len(prof)
    f = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    t = mesh("bak", v, f, STL(), smooth=False)
    t.data.materials[0].use_backface_culling = False
    p.append(t)
    p.append(box((W, 0.12, 0.14), (0, -0.10, 1.24), bv=0.02, m=R_))
    p.append(box((W, 0.10, 0.90), (0, -0.12, 0.75), bv=0.01, m=R_))
    for x in np.linspace(-W / 2 + 0.6, W / 2 - 0.6, 7):
        p.append(box((0.08, 0.08, 1.0), (x, -0.20, 0.75), bv=0.01, m=R_))
    for s in (-1, 1):  # ends with long pointed dividers
        e = extrude([(-0.2, 0.10), (1.3, 0.08), (2.0, 0.10), (1.5, 0.62), (0.9, 1.10), (0.0, 1.30), (-0.2, 1.25)], 0.10, R_, bv=0.015)
        place(e, (s * (W / 2 + 0.05), 0, 0), (P / 2, 0, P / 2))
        p.append(e)
        p.append(tube([(s * (W / 2 + 0.05), 1.2, 0.95), (s * (W / 2 + 0.10), 2.0, 0.30), (s * (W / 2 + 0.02), 2.35, 0.12)], r=0.025, seg=8, n=5, m=GEEL()))
        p.append(box((0.10, 0.10, 0.9), (s * (W / 2 - 0.05), 0.35, 1.45), (0.5, 0, 0), bv=0.02, m=GEEL()))
    k = int(W / 0.152)
    for i in range(k):  # knife fingers
        p.append(cyl(0.022, 0.16, (-W / 2 + 0.076 + i * 0.152, 1.32, 0.115), "y", seg=5, r2=0.004, m=Z))
    p.append(box((W, 0.07, 0.012), (0, 1.27, 0.14), m=STL()))
    return join(p, "maaibord")


def vijzel(W=7.4):
    """auger: a tube with a left and a right hand screw, turns around x"""
    S_ = STL()
    p = [cyl(0.13, W, (0, 0, 0), "x", seg=20, m=S_)]
    v, f = [], []
    for s in (-1, 1):
        N = 150
        b = len(v)
        for i in range(N + 1):
            t = i / N
            a = t * 2 * P * 7
            x = s * (0.55 + t * (W / 2 - 0.6))
            for r in (0.12, 0.27):
                v.append((x, r * math.cos(a), r * math.sin(a)))
        for i in range(N):
            f.append((b + 2 * i, b + 2 * i + 1, b + 2 * i + 3, b + 2 * i + 2))
    m = mat("schroef", hexc("a8aaa8"), 0.32, 0.85, double=True)
    p.append(mesh("schroef", v, f, m))
    for i in range(8):
        a = i * P / 4
        p.append(cyl(0.008, 0.30, (-0.35 + 0.1 * i, 0.15 * math.cos(a), 0.15 * math.sin(a)), rot=(a - P / 2, 0, 0), seg=6, m=S_))
    return join(p, "vijzel")


def haspel(W=7.3):
    """reel with six bats and tines, turns around x"""
    p = [cyl(0.06, W, (0, 0, 0), "x", seg=12, m=STL())]
    R_ = 0.52
    for i in range(6):
        a = i * P / 3
        c, s = math.cos(a), math.sin(a)
        p.append(cyl(0.028, W, (0, R_ * c, R_ * s), "x", seg=8, m=GEEL()))
        for x in np.linspace(-W / 2 + 0.05, W / 2 - 0.05, 6):
            p.append(tube([(x, 0, 0), (x, R_ * c, R_ * s)], r=0.018, seg=6, n=1, m=GEEL(), sm=False))
        for x in np.linspace(-W / 2 + 0.12, W / 2 - 0.12, 42):
            p.append(tube([(x, R_ * c, R_ * s), (x, R_ * c, R_ * s - 0.0) + np.array((0, 0.17 * math.cos(a + 0.5), 0.17 * math.sin(a + 0.5)))], r=0.0045, seg=4, n=1, m=ZWP(), sm=False))
    return join(p, "haspel")


def tarwe(seed=0, n=34, gem=False):
    r = sp.rnd(seed)
    v, f, c = [], [], []
    C0, C1, C2 = np.array(hexc("a07a34")), np.array(hexc("d0a64e")), np.array(hexc("e0be6e"))
    for i in range(n):
        x, y = r.uniform(-0.42, 0.42), r.uniform(-0.42, 0.42)
        a, h = r.uniform(0, 2 * P), r.uniform(0.70, 0.92) * (0.18 if gem else 1)
        lx, ly = 0.09 * math.cos(a), 0.09 * math.sin(a)
        w = 0.010
        b = r.uniform(0, 2 * P)
        ux, uy = w * math.cos(b), w * math.sin(b)
        k = len(v)
        v += [(x - ux, y - uy, 0), (x + ux, y + uy, 0), (x + lx, y + ly, h)]
        f.append((k, k + 1, k + 2))
        s = r.uniform(0.75, 1.15)
        c += [C0 * 0.45 * s, C0 * 0.45 * s, C1 * s]
        if not gem:
            e = np.array((lx, ly, h * 0.0)) * 1.6
            k = len(v)
            q = np.array((x + lx, y + ly, h))
            t = q + (lx * 0.9, ly * 0.9, 0.055)
            u = np.array((-ly, lx, 0)) / 0.09 * 0.022
            v += [tuple(q - (0, 0, 0.015)), tuple((q + t) / 2 + u), tuple(t), tuple((q + t) / 2 - u)]
            f.append((k, k + 1, k + 2, k + 3))
            c += [C1 * s, C2 * s, C2 * 1.1 * s, C1 * 0.9 * s]
    if not gem:  # a dense, dark heart, so that you cannot look through it
        k = len(v)
        for z, q in ((0.0, 0.43), (0.50, 0.36)):
            v += [(-q, -q, z), (q, -q, z), (q, q, z), (-q, q, z)]
            c += [C0 * (0.18 if z == 0 else 0.62)] * 4
        f += [(k, k + 1, k + 5, k + 4), (k + 1, k + 2, k + 6, k + 5), (k + 2, k + 3, k + 7, k + 6), (k + 3, k, k + 4, k + 7), (k + 4, k + 5, k + 6, k + 7)]
    return mesh("tarwe" if not gem else "stoppels", v, f, mat("tarwe", (1, 1, 1), 0.85, double=True), smooth=False, col=np.array(c))


def baal():
    m = mat("stro", hexc("c8a050"), 0.95, tex="z_stoppel", uv=0.8, bump=1.2)
    o = lathe([(0.0, -0.60), (0.55, -0.60), (0.70, -0.58), (0.75, -0.50), (0.76, 0.0), (0.75, 0.50), (0.70, 0.58), (0.55, 0.60), (0.0, 0.60)], 34, m, caps=False)
    jitter(o, 0.018, 9, 3)
    place(o, (0, 0, 0.74), (0, P / 2, 0))
    r = [o]
    for x in np.linspace(-0.5, 0.5, 9):
        r.append(tube([(x, 0.762 * math.cos(a), 0.74 + 0.762 * math.sin(a)) for a in np.linspace(0, 2 * P, 25)], r=0.004, seg=4, n=1, m=mat("net", hexc("d8d4c4"), 0.6)))
    return join(r, "baal")


def raam(w=1.1, h=1.3, planken=0, seed=0):
    """old window with shutters"""
    W, r = mat("kozijnwit", hexc("e4e0d2"), 0.6), sp.rnd(seed)
    p = [box((w + 0.16, 0.10, h + 0.16), (0, 0, h / 2), bv=0.01, m=W), box((w, 0.02, h), (0, -0.045, h / 2), m=mat("ruitdonker", (0.010, 0.013, 0.017), 0.05)), box((w + 0.3, 0.20, 0.06), (0, -0.08, -0.08), bv=0.01, m=mat("dorpel", hexc("6a6a68"), 0.8))]
    for x in (-w / 4, 0, w / 4):
        p.append(box((0.035 if x else 0.055, 0.03, h), (x, -0.055, h / 2), m=W))
    for z in (h / 3, 2 * h / 3):
        p.append(box((w, 0.03, 0.035), (0, -0.055, z), m=W))
    G_ = mat("luikgroen", hexc("1f4a34"), 0.55, tex="wood", uv=1.0, bump=0.5)
    for s in (-1, 1):
        p.append(box((w * 0.52, 0.045, h + 0.08), (s * (w / 2 + 0.10 + w * 0.26), -0.04, h / 2), bv=0.008, m=G_))
        for z in (0.2, h - 0.2):
            p.append(box((w * 0.46, 0.02, 0.09), (s * (w / 2 + 0.10 + w * 0.26), -0.068, z), bv=0.005, m=G_))
    for i in range(planken):
        p.append(box((w + 0.5, 0.03, 0.17), (r.uniform(-0.05, 0.05), -0.105 - 0.012 * (i % 2), 0.2 + i * (h - 0.3) / max(1, planken - 1)), (0, r.uniform(-0.14, 0.14), 0), bv=0.005, m=mat("plankhout", hexc("b08a5c"), 0.8, tex="wood", uv=0.8, bump=0.6)))
    return join(p, "raam")


def dak(L, D, zg, zn, m, ov=0.5, th=0.12, uv=None):
    """gable roof along x"""
    p = []
    sl = (zn - zg) / (D / 2)
    a = math.atan(sl)
    ln = math.hypot(D / 2 + ov, (D / 2 + ov) * sl)
    for s in (-1, 1):
        o = box((L + 2 * ov, ln, th), (0, 0, 0), m=m)
        place(o, (0, s * (D / 2 + ov) / 2, zn - sl * (D / 2 + ov) / 2 + 0.05), (-s * a, 0, 0))
        p.append(o)
    p.append(tube([(-L / 2 - ov, 0, zn + 0.10), (L / 2 + ov, 0, zn + 0.10)], r=0.13, seg=10, n=1, m=m))
    return p


def huis():
    """farmhouse: bricks, tiled roof, a green door, everything nailed shut"""
    S_ = mat("baksteen", hexc("c8b8a8"), 1.0, tex="z_baksteen", uv=0.5)
    D_ = mat("dakpan", hexc("b05a3c"), 0.85, tex="z_golf", uv=2.6, bump=1.4)
    L, B, zg, zn = 13.0, 8.5, 3.0, 7.6
    p = [box((L, B, zg), (0, 0, zg / 2), m=S_)]
    for s in (-1, 1):
        x = s * L / 2
        p.append(mesh("gevel", [(x, -B / 2, zg - 0.02), (x, B / 2, zg - 0.02), (x, 0, zn)], [(0, 1, 2) if s > 0 else (0, 2, 1)], S_, smooth=False))
        for y in (-1.6, 1.6):
            w = raam(0.9, 1.2, 0, 3)
            p.append(place(w, (x + s * 0.03, y, 3.7), (0, 0, s * P / 2)))
    p += dak(L, B, zg, zn, D_)
    for i, x in enumerate((-4.7, -2.0, 2.6, 5.0)):
        for s in (-1, 1):
            p.append(place(raam(1.0, 1.35, (3, 2, 4, 3)[i], i), (x, s * (B / 2 + 0.03), 0.95), (0, 0, 0 if s < 0 else P)))
    G_, W = mat("deurgroen", hexc("1f4a34"), 0.5, tex="wood", uv=1.0, bump=0.4), mat("kozijnwit", hexc("e4e0d2"), 0.6)
    for s in (-1, 1):
        t = join([box((1.35, 0.14, 2.65), (0, 0, 1.3), bv=0.01, m=W), box((1.05, 0.08, 2.05), (0, -0.05, 1.03), bv=0.01, m=G_), box((1.05, 0.05, 0.36), (0, -0.05, 2.34), m=mat("ruitdonker", (0.01, 0.013, 0.017), 0.05)), sphere(0.03, (0.40, -0.12, 1.05), seg=10, rings=8, m=sp.m_("koper", "b08a3a", 0.3, 0.9)), box((1.7, 0.6, 0.14), (0, -0.3, 0.07), bv=0.02, m=mat("dorpel", hexc("6a6a68"), 0.8)), box((1.9, 0.05, 0.18), (0, -0.12, 1.45), (0, 0.10, 0), m=mat("plankhout", hexc("b08a5c"), 0.8, tex="wood", uv=0.8, bump=0.6)), box((1.9, 0.05, 0.18), (0, -0.13, 0.75), (0, -0.12, 0), m=mat("plankhout", hexc("b08a5c"), 0.8))])
        p.append(place(t, (0.3, s * (B / 2 + 0.02), 0), (0, 0, 0 if s < 0 else P)))
    for x in (-4.6, 4.2):
        p.append(box((0.8, 0.65, 1.7), (x, 0.2, zn + 0.35), bv=0.03, m=S_))
        p.append(box((0.95, 0.8, 0.12), (x, 0.2, zn + 1.22), bv=0.02, m=mat("dorpel", hexc("6a6a68"), 0.8)))
    ob = join(p, "boerderij")
    return ob


def schuur():
    """big barn of tarred boards with an iron roof and an open hay loft"""
    W, D_ = mat("teerhout", hexc("4a3c30"), 0.95, tex="wood", uv=0.6, bump=1.3), mat("golfdak", hexc("b8b2a8"), 0.9, tex="z_golf", uv=0.66, bump=1.4)
    L, B, zg, zn = 17.0, 10.0, 4.4, 8.6
    p = [box((L, B, zg), (0, 0, zg / 2), m=W)]
    for i in range(int(L / 0.32)):
        x = -L / 2 + 0.16 + i * 0.32
        for s in (-1, 1):
            p.append(box((0.045, 0.035, zg), (x, s * (B / 2 + 0.012), zg / 2), m=W))
    for s in (-1, 1):
        x = s * L / 2
        p.append(mesh("gevel", [(x, -B / 2, zg - 0.02), (x, B / 2, zg - 0.02), (x, 0, zn)], [(0, 1, 2) if s > 0 else (0, 2, 1)], W, smooth=False))
        for i in range(int(B / 0.32)):
            y = -B / 2 + 0.16 + i * 0.32
            h = zg + (zn - zg) * (1 - abs(y) / (B / 2)) - 0.1
            p.append(box((0.035, 0.045, h), (x + s * 0.012, y, h / 2), m=W))
    p += dak(L, B, zg, zn, D_, 0.6, 0.06)
    DO = mat("staldeur", hexc("7a2a20"), 0.85, tex="wood", uv=0.6, bump=1.0)
    for s in (-1, 1):
        d = join([box((2.0, 0.10, 3.6), (0, 0, 1.8), m=DO)] + [box((2.0, 0.05, 0.20), (0, -0.07, z), m=mat("kozijnwit", hexc("e4e0d2"), 0.6)) for z in (0.2, 1.8, 3.4)] + [box((0.18, 0.05, 2.2), (0, -0.07, z), (0, s * 0.85 * q, 0), m=mat("kozijnwit", hexc("e4e0d2"), 0.6)) for z, q in ((1.0, 1), (2.6, -1))])
        p.append(place(d, (s * 1.03, -B / 2 - 0.08, 0)))
    # hay loft: a dormer in the front roof with a platform where somebody can stand
    KW = mat("kozijnwit", hexc("e4e0d2"), 0.6)
    yf = -B / 2 + 0.35
    for s in (-1, 1):
        p.append(box((0.10, 3.6, 2.5), (s * 1.45, yf + 1.75, zg + 1.05), m=W))
        p.append(box((0.16, 0.10, 2.2), (s * 1.32, yf - 0.06, zg + 1.0), bv=0.01, m=KW))
        o = box((1.95, 4.6, 0.06), (0, 0, 0), m=D_)
        p.append(place(o, (s * 0.80, yf + 1.7, zg + 2.62), (0, s * 0.52, 0)))
    p.append(box((2.9, 0.10, 0.16), (0, yf - 0.06, zg + 2.12), bv=0.01, m=KW))
    p.append(mesh("dakje", [(-1.5, yf + 0.02, zg + 2.15), (1.5, yf + 0.02, zg + 2.15), (0, yf + 0.02, zg + 3.0)], [(0, 1, 2)], W, smooth=False))
    p.append(box((2.7, 0.06, 2.2), (0, yf + 1.5, zg + 1.0), m=mat("zolderdonker", (0.016, 0.013, 0.010), 1.0)))
    p.append(box((3.1, 2.2, 0.10), (0, yf + 0.2, zg - 0.18), bv=0.01, m=W))
    for x, y, r in ((-0.85, 0.8, 0.2), (0.75, 0.9, -0.3), (-0.1, 1.15, 0.05)):
        p.append(box((0.9, 0.5, 0.45), (x, yf + y, zg + 0.10), (0, 0, r), bv=0.06, m=mat("stro", hexc("c8a050"), 0.95, tex="z_stoppel", uv=0.8, bump=1.2)))
    p.append(tube([(1.0, yf - 0.95, 0.0), (1.0, yf - 0.55, zg)], r=0.035, seg=6, n=1, m=W))
    p.append(tube([(0.55, yf - 0.95, 0.0), (0.55, yf - 0.55, zg)], r=0.035, seg=6, n=1, m=W))
    for i in range(12):
        p.append(box((0.45, 0.04, 0.05), (0.775, yf - 0.92 + i * 0.033, 0.35 + i * 0.36), m=W))
    return join(p, "schuur")


def silo():
    S_ = mat("silostaal", hexc("b4b8b8"), 0.42, 0.7, tex="z_golf", uv=1.6, bump=0.7)
    p = [cyl(2.1, 9.0, (0, 0, 5.4), seg=36, m=S_), cyl(2.1, 1.6, (0, 0, 10.7), seg=36, r2=0.35, m=S_), cyl(0.4, 0.3, (0, 0, 11.6), seg=16, m=S_)]
    for i in range(8):
        p.append(tube([(2.12 * math.cos(a), 2.12 * math.sin(a), 1.2 + i * 1.15) for a in np.linspace(0, 2 * P, 37)], r=0.03, seg=6, n=1, m=S_))
    for i in range(5):
        a = i * 2 * P / 5
        p.append(box((0.14, 0.14, 1.2), (1.9 * math.cos(a), 1.9 * math.sin(a), 0.6), m=S_))
    for x in (-0.2, 0.2):
        p.append(box((0.05, 0.05, 9.4), (x, -2.25, 5.6), m=S_))
    for i in range(26):
        p.append(box((0.4, 0.03, 0.03), (0, -2.25, 1.2 + i * 0.35), m=S_))
    return join(p, "silo")


def tractor():
    """an old tractor that will never run again"""
    G_, R_ = mat("oudgroen", hexc("3a5a34"), 0.6, 0.1, tex="z_staal", uv=0.4, bump=0.8), RUB()
    p = [box((0.62, 1.5, 0.62), (0, 0.95, 1.05), bv=0.07, m=G_), box((0.55, 0.05, 0.5), (0, 1.72, 1.0), bv=0.02, m=ZWP()), box((0.5, 1.3, 0.35), (0, 0.4, 0.65), bv=0.04, m=ZWP()), box((0.5, 0.45, 0.12), (0, -0.55, 1.15), bv=0.05, m=ZWP()), cyl(0.03, 0.9, (0.18, 1.0, 1.75), seg=10, m=ZWP())]
    for s in (-1, 1):
        for (y, r, w, x) in ((-0.55, 0.78, 0.36, 0.85), (1.45, 0.42, 0.20, 0.62)):
            t = lathe([(r * 0.55, -w / 2), (r * 0.92, -w / 2), (r, -w * 0.35), (r, w * 0.35), (r * 0.92, w / 2), (r * 0.55, w / 2)], 26, R_)
            p.append(place(t, (s * x, y, r), (0, P / 2, 0)))
            p.append(cyl(r * 0.56, w * 0.5, (s * x, y, r), "x", seg=20, m=GEEL()))
        p.append(box((0.42, 1.0, 0.06), (s * 0.82, -0.5, 1.62), bv=0.03, m=G_))
    p.append(tube([(0.16 * math.cos(a), 0.12 + 0.08 * math.sin(a), 1.55 + 0.14 * math.sin(a)) for a in np.linspace(0, 2 * P, 21)], r=0.012, seg=6, n=1, m=ZWP()))
    return join(p, "tractor")


def hek():
    W = mat("weipaal", hexc("7a6a56"), 0.95, tex="wood", uv=1.0, bump=1.2)
    p = [cyl(0.055, 1.35, (0, 0, 0.6), seg=8, m=W)] + [box((3.0, 0.035, 0.13), (1.5, 0.05, z), (0, 0.01 * i, 0), bv=0.005, m=W) for i, z in enumerate((0.40, 0.75, 1.08))]
    return join(p, "hek")


if __name__ == "__main__":
    reset()
    a = [cabine(), stuur(), maaibord(), vijzel(), haspel(), baal(), huis(), schuur(), silo(), tractor(), hek()]
    bake_ao([a[0]], dist=0.7, samples=24, strength=0.8)
    bake_ao(a[2:3] + a[5:], dist=1.6, samples=24, strength=0.8, ground=0.0)
    a += [tarwe(0), tarwe(1, 22, True)]
    for o in a:
        o["name"] = o.name
    export("z_level4", a)
    if os.environ.get("SHOW"):
        far = {o.name: o for o in a}
        for n in ("stuur",):
            far[n].matrix_basis = Matrix.Translation((0, 0.47, 1.55 + 0.94)) @ Matrix.Rotation(-0.55 + 1.0, 4, "X")
        far["maaibord"].location = (0, 2.75, 0.05)
        far["vijzel"].location = (0, 3.15, 0.55)
        far["haspel"].location = (0, 3.85, 1.15)
        for n, x, y in (("boerderij", 14, 30), ("schuur", -12, 34), ("silo", -25, 34), ("tractor", 4, 18), ("baal", -4, 16), ("hek", 7, 18), ("tarwe", 1, 14), ("stoppels", 3, 14)):
            far[n].location = (x, y, 0)
        gr = box((200, 200, 0.02), (0, 50, -0.02), m=mat("grond", hexc("a08a50"), 0.9))
        shot(OUT + "/img/l4a.png", cam=(0, 0.0, 3.05), look=(0, 6, 1.3), fov=82, res=(960, 540), spp=24)
        shot(OUT + "/img/l4b.png", cam=(8, 8, 4), look=(0, 3, 1), fov=60, res=(960, 540), spp=24)
        shot(OUT + "/img/l4c.png", cam=(0, 4, 4), look=(0, 30, 2.5), fov=70, res=(960, 540), spp=24)
