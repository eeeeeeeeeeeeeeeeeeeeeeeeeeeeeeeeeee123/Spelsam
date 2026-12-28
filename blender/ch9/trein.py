"""Level 5: India, the train. Rails on z = 0, forward is +y, roofs are 3.95 - 0.18 x^2 high."""
from voertuig import *
import bpy

GL = LIJN = None
GOUD = lambda: mat("goudverf", hexc("d8a83a"), 0.35, 0.7)
IJ = lambda c="22201e": mat("ijzer_" + c, hexc(c), 0.55, 0.6)
RST = lambda: mat("roest_", hexc("4a3020"), 0.85, 0.3)
DAKH = lambda x: 3.95 - 0.18 * x * x


def spoorwiel(x, y, r=0.46):
    return [lathe([(0, -0.06), (r * 0.3, -0.07), (r * 0.36, -0.03), (r * 0.8, -0.03), (r * 0.86, -0.06), (r, -0.06), (r, 0.05), (r + 0.03, 0.06), (r + 0.03, 0.08), (0, 0.08)], 20, IJ("3a3632"), loc=(s * x, y, r), rot=(0, -s * P / 2, 0)) for s in (-1, 1)]


def bogie(y):
    p = []
    for d in (-1.05, 1.05):
        p += spoorwiel(0.80, y + d)
        p.append(cyl(0.07, 1.9, (0, y + d, 0.46), "x", seg=8, m=IJ()))
    for s in (-1, 1):
        p += [box((0.12, 3.0, 0.24), (s * 1.02, y, 0.60), bv=0.03, seg=1, m=IJ()), box((0.18, 0.5, 0.42), (s * 1.04, y, 0.72), bv=0.03, seg=1, m=IJ())]
        for d in (-1.05, 1.05):
            p.append(box((0.2, 0.26, 0.26), (s * 1.05, y + d, 0.48), bv=0.03, seg=1, m=IJ("2c2824")))
    p.append(box((1.9, 0.6, 0.2), (0, y, 0.8), m=IJ()))
    return p


def buffers(L):
    p = []
    for e in (-1, 1):
        for s in (-1, 1):
            p += [cyl(0.07, 0.42, (s * 0.88, e * (L / 2 + 0.2), 1.06), "y", seg=10, m=IJ()), cyl(0.21, 0.05, (s * 0.88, e * (L / 2 + 0.42), 1.06), "y", seg=16, m=IJ("4a4642"))]
        p.append(tube([(0, e * L / 2, 1.05), (0, e * (L / 2 + 0.35), 0.95), (0, e * (L / 2 + 0.7), 1.03)], r=0.05, seg=6, n=3, m=RST()))
    return p


def dakje(L, m, zed=0.0, x1=1.5):
    v, f = [], []
    ys = np.linspace(-L / 2 - 0.12, L / 2 + 0.12, 41)
    xs = np.linspace(-x1, x1, 13)
    for j, y in enumerate(ys):
        for x in xs:
            v.append((x, y, DAKH(x) + zed - (0.02 if j % 2 else 0)))
    n = len(xs)
    f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)]
    o = mesh("dak", v, f, m, smooth=False)
    boxuv(o, 0.5)
    return o


def ladder(x, y, z0, z1, m, s=1):
    p = [tube([(x + d, y, z0), (x + d, y, z1), (x + d, y - s * 0.35, z1 + 0.25)], r=0.022, seg=6, n=2, m=m) for d in (-0.2, 0.2)]
    for z in np.arange(z0 + 0.15, z1, 0.32):
        p.append(tube([(x - 0.2, y, z), (x + 0.2, y, z)], r=0.016, seg=6, n=1, m=m))
    return p


def wagon(name, c, band="efe4c4", seed=1, gat=False):
    """twenty metres, windows with bars, doors open, plank and ventilators on the roof"""
    r = np.random.default_rng(seed)
    L = 20.0
    C, B, q, p = LAK(c, 0.4), LAK(band, 0.45), Q(), []
    DK = mat("dakblik_" + c, hexc("9a9488"), 0.6, 0.35, tex="z_staal", uv=0.5)
    p.append(box((2.96, L, 2.36), (0, 0, 2.30), m=C))
    p.append(box((2.7, L - 0.3, 0.3), (0, 0, 1.02), m=IJ()))
    # ends follow the roof
    for e in (-1, 1):
        xs = np.linspace(-1.48, 1.48, 9)
        V = [(x, e * (L / 2 - 0.02), 3.4) for x in xs] + [(x, e * (L / 2 - 0.02), DAKH(x)) for x in xs]
        F = [(i, i + 1, 10 + i, 9 + i) for i in range(8)]
        o = mesh("kop", V, [f[::-1] for f in F] if e > 0 else F, C, smooth=False)
        boxuv(o)
        p.append(o)
    p.append(dakje(L, DK))
    for s in (-1, 1):
        side = 2 if s > 0 else 3
        q.wall(B, 0, s * 1.48, 2.02, L, 0.95, side, 0.006)
        q.wall(GOUD(), 0, s * 1.48, 1.98, L, 0.035, side, 0.012)
        q.wall(GOUD(), 0, s * 1.48, 2.97, L, 0.035, side, 0.012)
        for i in range(11):
            y = -8.0 + i * 1.6
            q.wall(KL("5a4a34"), y, s * 1.48, 2.12, 1.10, 0.74, side, 0.014)
            q.wall(RUIT() if r.random() < 0.7 else KL("14100c", 0.9), y, s * 1.48, 2.17, 0.98, 0.64, side, 0.02)
            for k in range(3):
                p.append(box((0.02, 1.0, 0.022), (s * 1.515, y, 2.30 + k * 0.17), m=IJ("8a8478")))
        for y in (-9.3, 9.3):
            q.wall(KL("0c0a08", 0.9), y, s * 1.48, 1.2, 0.9, 2.05, side, 0.016)
            p += [tube([(s * 1.56, y + d, 1.3), (s * 1.56, y + d, 2.7)], r=0.02, seg=6, n=1, m=GOUD()) for d in (-0.52, 0.52)] + [box((0.35, 0.9, 0.05), (s * 1.5, y, 0.80), m=RST())]
        p.append(box((0.10, L + 0.2, 0.08), (s * 1.51, 0, 3.50), m=B))
        p.append(text("INDIAN EXPRESS" if s > 0 else "MASALA EXPRESS", 0.30, 0.01, GOUD(), (s * 1.50, 0, 3.22), (P / 2, 0, s * P / 2)))
    # plank and ventilators
    H_ = HOUT("8a6a44")
    for k in range(5):
        p.append(box((0.56, 3.92, 0.05), (0, -8 + k * 4, 4.0), m=H_))
    for i in range(6):
        for s in (-1, 1):
            y = -8.4 + i * 3.3 + 0.6 * s
            p += [cyl(0.10, 0.16, (s * 0.98, y, 3.84), seg=10, m=DK), lathe([(0, 0.10), (0.12, 0.07), (0.19, 0.0), (0.17, -0.01)], 14, DK, loc=(s * 0.98, y, 3.90))]
    p += bogie(-6.8) + bogie(6.8) + buffers(L)
    p += [box((1.8, 2.6, 0.5), (0, 0, 0.72), bv=0.04, seg=1, m=IJ()), cyl(0.3, 1.8, (0.7, 3, 0.68), "y", seg=14, m=IJ())]
    for e in (-1, 1):
        p += ladder(0.95 * e, e * (L / 2 + 0.05), 1.2, 3.7, IJ("6a6258"), e)
    return join(p + q.obs(), name)


def goederen():
    """open goods wagon: floor at 1.30, sides up to 2.35, ladders at both ends"""
    L = 20.0
    H_, B = HOUT("7a5a38"), LAK("7a3a24", 0.6)
    p = [box((2.9, L, 0.12), (0, 0, 1.24), m=H_), box((2.6, L - 0.3, 0.26), (0, 0, 1.04), m=IJ())]
    for s in (-1, 1):
        for k in range(4):
            p.append(box((0.06, L, 0.24), (s * 1.46, 0, 1.44 + k * 0.262), m=B if k % 2 else HOUT("6a4028")))
        for y in np.linspace(-9.7, 9.7, 11):
            p.append(box((0.09, 0.10, 1.25), (s * 1.53, y, 1.80), m=IJ("3a342e")))
    for e in (-1, 1):
        p.append(box((2.9, 0.08, 1.05), (0, e * (L / 2 - 0.04), 1.82), m=B))
        p += ladder(0, e * (L / 2 - 0.25), 1.3, 3.55, IJ("8a7a60"), -e)
        p += [box((0.08, 0.08, 2.3), (s * 0.35, e * (L / 2 - 0.18), 2.4), m=IJ("3a342e")) for s in (-1, 1)]
    p += bogie(-6.8) + bogie(6.8) + buffers(L)
    return join(p, "goederen")


def tender():
    """8 m; coal up to about 3.5"""
    C = LAK("1c2a22", 0.4)
    L = 8.0
    p = [box((2.9, L, 0.3), (0, 0, 1.05), m=IJ())]
    for s in (-1, 1):
        p += [box((0.08, L, 1.9), (s * 1.42, 0, 2.15), m=C), tube([(s * 1.42, -L / 2, 3.1), (s * 1.42, L / 2, 3.1)], r=0.05, seg=8, n=1, m=GOUD())]
        p.append(text("MASALA EXPRESS", 0.42, 0.01, GOUD(), (s * 1.465, 0, 2.2), (P / 2, 0, s * P / 2)))
    for e in (-1, 1):
        p.append(box((2.9, 0.08, 1.9 if e < 0 else 1.2), (0, e * (L / 2 - 0.04), 2.15 if e < 0 else 1.8), m=C))
    # coal
    r = np.random.default_rng(3)
    KO = mat("kolen", hexc("15151a"), 0.45, 0.1)
    v, f = [], []
    nx, ny = 15, 40
    for j in range(ny):
        for i in range(nx):
            x, y = -1.38 + 2.76 * i / (nx - 1), -L / 2 + 0.1 + (L - 0.2) * j / (ny - 1)
            v.append((x + r.uniform(-0.05, 0.05), y + r.uniform(-0.05, 0.05), KOOL(x, y) + r.uniform(-0.09, 0.09)))
    f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    p.append(mesh("kool", v, f, KO, smooth=False))
    for i in range(130):
        x, y = r.uniform(-1.25, 1.25), r.uniform(-3.8, 3.8)
        p.append(sphere(r.uniform(0.06, 0.13), (x, y, KOOL(x, y) + 0.03), (1, r.uniform(0.7, 1.2), r.uniform(0.6, 0.9)), seg=5, rings=4, m=KO, rot=tuple(r.uniform(0, 3, 3))))
    p += bogie(-2.2) + bogie(2.2) + buffers(L)[:7]
    return join(p, "tender")


KOOL = lambda x, y: 3.35 - 0.10 * x * x - 1.0 * max(0.0, (y - 1.5) / 2.5) ** 1.5


def loco():
    """steam engine; the cab (y -7.2 .. -4.4) has its floor at 1.60 and is open at the back"""
    C, Z, G_, R_ = LAK("7a1f1c", 0.3), LAK("141414", 0.35), GOUD(), LAK("b82a1a", 0.4)
    p = [box((2.5, 13.6, 0.32), (0, -0.2, 1.22), m=Z)]
    ZB = 2.75
    p.append(cyl(0.98, 8.6, (0, 0.2, ZB), "y", seg=36, m=Z))
    p.append(cyl(1.04, 1.7, (0, 5.2, ZB), "y", seg=36, m=IJ("1a1a1c")))
    for y in (-3.6, -2.0, -0.4, 1.2, 2.8, 4.35, 6.05):
        p.append(cyl(1.012 if y < 4 else 1.062, 0.07, (0, y, ZB), "y", seg=36, m=G_))
    p.append(lathe([(0, 0.22), (0.5, 0.16), (0.88, 0.02), (0.92, -0.05)], 36, IJ("26262a"), loc=(0, 6.05, ZB), rot=(-P / 2, 0, 0)))
    p += [cyl(0.05, 0.12, (0, 6.32, ZB), "y", seg=12, m=G_), tube([(-0.3, 6.32, ZB - 0.1), (0.3, 6.32, ZB + 0.1)], r=0.025, seg=6, n=1, m=G_)]
    # chimney, domes, lamp, bell
    p.append(lathe([(0.34, -0.05), (0.24, 0.12), (0.22, 0.75), (0.30, 0.92), (0.34, 1.0), (0.27, 1.0), (0.2, 0.7)], 28, Z, loc=(0, 5.35, ZB + 0.98)))
    p.append(lathe([(0.35, 0.965), (0.36, 0.90), (0.31, 0.88)], 28, G_, loc=(0, 5.35, ZB + 0.98)))
    for y, r in ((2.0, 0.42), (-1.2, 0.36)):
        p.append(lathe([(r + 0.1, -0.1), (r, 0.05), (r, 0.34), (r * 0.8, 0.52), (r * 0.4, 0.62), (0, 0.65)], 28, G_ if r > 0.4 else C, loc=(0, y, ZB + 0.92)))
    p += [box((0.42, 0.34, 0.46), (0, 6.15, ZB + 1.18), bv=0.03, seg=1, m=Z), cyl(0.18, 0.04, (0, 6.34, ZB + 1.18), "y", seg=20, m=LICHT("fff0c8", 2.0)), cyl(0.21, 0.03, (0, 6.325, ZB + 1.18), "y", seg=20, m=G_)]
    # running boards, splashers, tank rails
    for s in (-1, 1):
        p += [box((0.55, 9.8, 0.06), (s * 1.18, 0.9, 1.72), m=C), box((0.05, 9.8, 0.22), (s * 1.44, 0.9, 1.62), m=R_), tube([(s * 1.06, -4.2, 3.35), (s * 1.06, 4.6, 3.35)], r=0.022, seg=8, n=1, m=G_), tube([(s * 1.02, -4.2, 2.45), (s * 1.02, 4.4, 2.5), (s * 0.95, 4.9, 2.2)], r=0.035, seg=8, n=4, m=mat("koperpijp", hexc("b8683a"), 0.25, 1.0))]
        for y in (-2.9, -0.9, 1.1):
            q = spoorwiel(0.82, y, 0.84)
            p.append(q[0 if s < 0 else 1])
            bpy_rm(q[1 if s < 0 else 0])
            for k in range(10):
                a = 2 * P * k / 10
                p.append(box((0.05, 0.06, 0.62), (s * 0.90, y + 0.42 * math.sin(a), 0.84 + 0.42 * math.cos(a)), (-a, 0, 0), m=R_))
            p.append(cyl(0.10, 0.14, (s * 1.0, y, 0.55), "x", seg=10, m=CHR()))
        p += [box((0.07, 4.3, 0.12), (s * 1.06, -0.9, 0.55), bv=0.01, seg=1, m=CHR()), box((0.06, 3.2, 0.09), (s * 1.12, 2.7, 0.72), (0.09, 0, 0), m=CHR()), cyl(0.30, 1.1, (s * 1.15, 4.6, 0.95), "y", seg=20, m=C), cyl(0.33, 0.06, (s * 1.15, 5.15, 0.95), "y", seg=20, m=G_)]
        for y in (4.0, 5.5):
            q = spoorwiel(0.80, y, 0.45)
            p.append(q[0 if s < 0 else 1])
            bpy_rm(q[1 if s < 0 else 0])
    p.append(box((2.7, 0.14, 0.4), (0, 6.65, 1.12), m=R_))
    for i in range(9):
        x = -1.2 + i * 0.3
        p.append(tube([(x, 6.72, 1.0), (x * 0.6, 7.6 - abs(x) * 0.5, 0.22)], r=0.035, seg=6, n=1, m=R_))
    # garland of marigolds, a painted sun
    for i in range(46):
        a = P + P * i / 45
        d = 0.80 + 0.05 * math.sin(i * 3)
        p.append(sphere(0.10, (d * 1.18 * math.cos(a), 6.18, ZB + 0.25 + d * 1.35 * math.sin(a)), seg=7, rings=5, m=KL("f08a1a" if i % 3 else "f8c820", 0.8)))
    for s in (-1, 1):
        p += [tube([(s * 0.9, 6.0, ZB + 0.6), (s * 1.25, 6.35, ZB + 1.5)], r=0.02, seg=6, n=1, m=G_), mesh("vlag", [(s * 1.25, 6.35, ZB + 1.5), (s * 1.25, 5.75, ZB + 1.42), (s * 1.17, 5.78, ZB + 1.1), (s * 1.12, 6.24, ZB + 1.12)], [(0, 1, 2, 3), (3, 2, 1, 0)], KL("f08a1a", 0.8), smooth=False)]
    p += cabine(C, Z, G_)
    # tail: buffer beam to the tender
    p.append(box((2.7, 0.14, 0.4), (0, -7.25, 1.12), m=R_))
    return join(p, "loco")


def bpy_rm(o):
    import bpy
    bpy.data.objects.remove(o, do_unlink=True)


def cabine(C, Z, G_):
    y0, y1, F_ = -7.2, -4.4, 1.60
    p = [box((2.9, y1 - y0, 0.08), (0, (y0 + y1) / 2, F_ - 0.04), m=HOUT("5a4630"))]
    KO = mat("koperpijp", hexc("b8683a"), 0.25, 1.0)
    CR = LAK("d8c89a", 0.5)
    for s in (-1, 1):
        # side: low wall, posts, open window
        p += [box((0.08, y1 - y0, 1.0), (s * 1.42, (y0 + y1) / 2, F_ + 0.5), m=C), box((0.04, y1 - y0 - 0.1, 0.9), (s * 1.365, (y0 + y1) / 2, F_ + 0.5), m=CR), box((0.14, y1 - y0, 0.06), (s * 1.42, (y0 + y1) / 2, F_ + 1.03), bv=0.015, seg=1, m=HOUT("6a4028"))]
        for y in (y0 + 0.06, y1 - 0.06):
            p.append(box((0.09, 0.10, 1.2), (s * 1.42, y, F_ + 1.6), m=C))
        p.append(box((0.08, y1 - y0, 0.24), (s * 1.42, (y0 + y1) / 2, F_ + 2.06), m=C))
        # front wall with a tall window beside the boiler
        p += [box((0.46, 0.06, 1.25), (s * 1.18, y1, F_ + 0.55), m=CR), box((0.46, 0.06, 0.30), (s * 1.18, y1, F_ + 2.05), m=CR), box((0.05, 0.08, 1.0), (s * 0.94, y1, F_ + 1.5), m=G_)]
    p.append(box((1.96, 0.06, 0.55), (0, y1, F_ + 2.0), m=CR))
    # roof, a little longer than the cab
    v, f = [], []
    for j, y in enumerate((y0 - 0.25, y1 + 0.2)):
        for t in (0.0, -0.05):
            for x in np.linspace(-1.6, 1.6, 13):
                v.append((x, y, 4.02 - 0.16 * x * x + t))
    f = [(i, i + 1, 27 + i, 26 + i) for i in range(12)] + [(13 + i + 1, 13 + i, 39 + i, 40 + i) for i in range(12)] + [(i + 1, i, 13 + i, 14 + i) for i in range(12)] + [(26 + i, 27 + i, 40 + i, 39 + i) for i in range(12)]
    o = mesh("cabdak", v, f, C, smooth=False)
    boxuv(o)
    p.append(o)
    # backhead: round plate, fire door with a glow, gauges, taps
    p += [cyl(1.0, 0.10, (0, y1 - 0.10, 2.75), "y", seg=36, m=IJ("201e1e")), box((1.7, 0.5, 0.9), (0, y1 - 0.2, F_ + 0.40), bv=0.04, seg=1, m=IJ("201e1e"))]
    p += [box((0.60, 0.05, 0.42), (0, y1 - 0.48, F_ + 0.50), bv=0.02, seg=1, m=IJ("3a3430")), box((0.44, 0.03, 0.28), (0, y1 - 0.50, F_ + 0.50), m=mat("vuurdeur", hexc("ff7a20"), 0.5, emit=(1.0, 0.30, 0.05, 3.0)))]
    for a in np.linspace(0, 2 * P, 18, endpoint=False):
        p.append(sphere(0.03, (0.93 * math.cos(a), y1 - 0.16, 2.75 + 0.93 * math.sin(a)), seg=7, rings=5, m=G_))
    for x, z, r in ((-0.42, 3.22, 0.15), (0.0, 3.36, 0.18), (0.42, 3.22, 0.15), (-0.60, 2.82, 0.11), (0.58, 2.82, 0.11)):
        p += [lathe([(r * 1.15, -0.06), (r * 1.15, 0.03), (r, 0.035)], 24, G_, loc=(x, y1 - 0.18, z), rot=(P / 2, 0, 0)), cyl(r, 0.02, (x, y1 - 0.20, z), "y", seg=24, m=KL("f4eeda", 0.4)), box((0.012, 0.01, r * 0.8), (x + r * 0.25, y1 - 0.215, z + r * 0.18), (0, 0.9, 0), m=KL("b01a10")), tube([(x, y1 - 0.15, z - r), (x * 0.8, y1 - 0.14, z - r - 0.25), (x * 0.5, y1 - 0.12, 2.35)], r=0.014, seg=6, n=4, m=KO)]
    p += [tube([(-0.75, y1 - 0.22, 2.3), (-0.75, y1 - 0.25, 3.4), (0.75, y1 - 0.25, 3.4), (0.75, y1 - 0.22, 2.3)], r=0.03, seg=8, n=1, m=KO, sm=False), tube([(-0.35, y1 - 0.2, 2.62), (0.05, y1 - 0.42, 2.66), (0.42, y1 - 0.30, 2.56)], r=0.022, seg=8, n=4, m=CHR())]
    for i, x in enumerate((-0.5, -0.3, 0.3, 0.5)):
        p.append(lathe([(0.05, 0), (0.055, 0.012), (0.05, 0.024)], 12, KL(["b01a10", "2a6a3a", "b01a10", "2a4a8a"][i]), loc=(x, y1 - 0.30, 2.50), rot=(P / 2, 0, 0)))
    # seat of the driver, a picture and a garland, tea
    p += [box((0.40, 0.40, 0.06), (-1.08, y0 + 0.9, F_ + 0.55), bv=0.01, seg=1, m=HOUT("8a5a30")), box((0.06, 0.06, 0.55), (-1.08, y0 + 0.9, F_ + 0.27), m=IJ()), cyl(0.035, 0.09, (-1.38, y0 + 1.7, F_ + 1.10), seg=12, m=KL("d8d4c8")), cyl(0.031, 0.006, (-1.38, y0 + 1.7, F_ + 1.147), seg=12, m=KL("b87a3a"))]
    for i in range(15):
        x = -0.9 + i * 1.8 / 14
        p.append(sphere(0.035, (x, y1 - 0.12, 3.72 - 0.16 * math.cos(x * 1.5) * 1.0), seg=6, rings=5, m=KL("f08a1a" if i % 2 else "f8c820", 0.8)))
    return p


def rem():
    """the big brake lever; turns about its foot (pivot in the origin)"""
    p = [tube([(0, 0, 0), (0, 0, 1.25)], r=0.026, seg=10, n=1, m=CHR()), tube([(0, 0, 1.22), (0, 0, 1.44)], r=0.036, seg=10, n=1, m=KL("b01a10", 0.4)), cyl(0.09, 0.10, (0, 0, 0), "x", seg=16, m=IJ("5a5048")), tube([(0, 0.055, 0.75), (0, 0.06, 1.2)], r=0.010, seg=6, n=1, m=CHR())]
    hendel = join(p, "remhendel")
    b = [box((0.30, 0.6, 0.10), (0, 0, 0.05), bv=0.015, seg=1, m=IJ("3a3430"))]
    for s in (-1, 1):
        b.append(tube([(s * 0.06, 0.55 * math.sin(a), 0.62 * math.cos(a) + 0.05) for a in np.linspace(-0.95, 0.95, 13)], r=0.018, seg=6, n=1, m=IJ("5a5048")))
    for a in np.linspace(-0.95, 0.95, 21):
        b.append(box((0.10, 0.022, 0.03), (0, 0.56 * math.sin(a), 0.64 * math.cos(a) + 0.05), (-a, 0, 0), m=IJ("7a7068")))
    b.append(text("REM", 0.10, 0.01, KL("f8e8c0"), (0, -0.31, 0.055), (P / 2, 0, 0)))
    return [hendel, join(b, "remvoet")]


def spullen():
    o = []
    H_ = HOUT("8a6238")
    r = np.random.default_rng(5)
    def koffer(c, w, d, h, at, rz=0.0):
        L_ = LEER(c)
        q = [box((w, d, h), (0, 0, h / 2), bv=0.03, m=L_)] + [box((0.05, d + 0.01, h + 0.01), (x, 0, h / 2), bv=0.01, seg=1, m=LEER("3a2414")) for x in (-w * 0.3, w * 0.3)] + [tube([(-0.08, -d / 2 - 0.01, h * 0.6), (-0.07, -d / 2 - 0.05, h * 0.68), (0.07, -d / 2 - 0.05, h * 0.68), (0.08, -d / 2 - 0.01, h * 0.6)], r=0.012, seg=6, n=3, m=LEER("3a2414"))]
        g = join(q)
        return place(g, at, (0, 0, rz))
    # stack of luggage 1.3 wide, 1.1 high
    o.append(join([koffer("7a4a28", 0.95, 0.55, 0.30, (-0.1, 0, 0), 0.1), koffer("4a5a3a", 0.80, 0.48, 0.26, (0.05, 0.02, 0.30), -0.15), koffer("8a2a2a", 0.62, 0.42, 0.22, (-0.05, 0, 0.56), 0.3), tube([(-0.5, -0.2, 0.78), (0.5, -0.15, 0.80)], r=0.09, seg=10, n=3, m=STOF("c87a2a"))], "bagage"))
    # basket with a rooster on it
    b = [lathe([(0.30, 0), (0.42, 0.25), (0.44, 0.42), (0.40, 0.44)], 18, mat("riet_", hexc("b88a4a"), 0.9, tex="fabric", uv=5))]
    b += [sphere(0.13, (r.uniform(-0.2, 0.2), r.uniform(-0.2, 0.2), 0.42), seg=8, rings=6, m=KL(["e07a1a", "c8302a", "6a9a2a"][i % 3], 0.6)) for i in range(12)]
    o.append(join(b, "mand"))
    b = []
    for i, (x, y, z, a) in enumerate(((-0.35, 0, 0.16, 0.1), (0.35, 0.1, 0.16, 1.5), (0, 0, 0.44, 0.7))):
        b.append(place(sphere(1, (0, 0, 0), (0.42, 0.27, 0.17), seg=12, rings=8, m=STOF("c8b48a", 6)), (x, y, z), (0, 0, a)))
    o.append(join(b, "zakken"))
    b = [box((1.25, 0.75, 0.62), (0, 0, 0.31), bv=0.05, m=mat("stro", hexc("c8a850"), 0.95, tex="z_stoppel", uv=1.4))] + [tube([(x, -0.385, 0.0), (x, -0.385, 0.63), (x, 0.385, 0.63), (x, 0.385, 0.0)], r=0.012, seg=5, n=1, m=KL("8a5a2a")) for x in (-0.35, 0.35)]
    o.append(join(b, "strobaal"))
    b = [box((1.1, 0.8, 0.85), (0, 0, 0.425), m=H_)] + [box((1.14, 0.10, 0.10), (0, s * 0.38, z), m=HOUT("6a4828")) for s in (-1, 1) for z in (0.05, 0.80)] + [text("CHILI", 0.24, 0.01, KL("a82018"), (0, -0.405, 0.42), (P / 2, 0, 0))]
    o.append(join(b, "krat_"))
    # a mat with people things: teapot, plates
    b = [box((1.1, 0.8, 0.02), (0, 0, 0.01), m=STOF("a82a3a", 5)), box((0.9, 0.6, 0.022), (0, 0, 0.011), m=STOF("d8a02a", 5)), lathe([(0, 0.17), (0.02, 0.165), (0.05, 0.13), (0.08, 0.06), (0.06, 0.0)], 16, CHR(), loc=(0.1, 0.1, 0.02))]
    o.append(join(b, "kleed"))
    return o


if __name__ == "__main__":
    reset()
    a = [wagon("wagon_a", "1f4a7a", seed=1), wagon("wagon_b", "7a2420", "ecd9a8", seed=2), goederen(), tender(), loco()] + rem() + spullen()
    bake_ao(a, dist=0.7, samples=10, strength=0.85)
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 1500:
            print(o.name, t, flush=True)
    export("r_trein", a)
    if SHOW:
        X = dict(wagon_a=(-3, 0, 0), wagon_b=(-3, 21.4, 0), goederen=(5, -4, 0), tender=(5, 12, 0), loco=(5, 23.5, 0), remhendel=(10, 10, 0.1), remvoet=(10, 10, 0), bagage=(9, 14, 0), mand=(9, 16, 0), zakken=(9, 18, 0), strobaal=(9, 20, 0), krat_=(9, 22, 0), kleed=(9, 24, 0))
        for n, l in X.items():
            bpy.data.objects[n].location = l
        box((400, 300, 0.02), (0, 0, -0.02), m=mat("zand_", hexc("a89a70"), 0.9))
        shot(OUT + "/img/r_trein.png", (24, 34, 9), (1, 13, 1.6), 62, (1700, 800), 18)
        shot(OUT + "/img/r_trein2.png", (5.2, 23.5 - 9.6, 3.5), (5.0, 23.5 - 4.4, 2.9), 80, (900, 600), 18)
