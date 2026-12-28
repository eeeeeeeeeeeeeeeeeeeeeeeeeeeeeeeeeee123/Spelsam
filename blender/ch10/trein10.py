"""Chapter 10, level 9: the evening train to the sea. Station, coach outside and inside, dunes, gull. -> b_trein
Coach length along y, 22 m; platforms are 0.9 m above the rails, floor of the train 0.95 m. Origin of the coaches: rail level;
of the interior (binnen) and the platform pieces: the walking surface."""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from dieren import *
from lib import fbm, setcol

P = math.pi
SHOW = os.environ.get("SHOW")
KL = lambda c, r=0.7, m=0.0: mat("q_" + c, hexc(c), r, m)
HT = lambda c="8a6a48", uv=1.2: mat("qhout_" + c, hexc(c), 0.8, tex="wood", uv=uv)
BT = lambda c="9a978e", uv=0.6: mat("qbeton_" + c, hexc(c), 0.9, tex="concrete", uv=uv)
IJ = lambda c="3a3c40": mat("qijzer_" + c, hexc(c), 0.45, 0.7)
GEEL, BLAUW, WIT = lambda: KL("e8b21c", 0.35), lambda: KL("1c3a78", 0.35), lambda: KL("e6e6e2", 0.45)
GLAS = lambda: mat("q_glas", (0.012, 0.016, 0.02), 0.06)
LMP = lambda k=5.0: mat("q_tl", hexc("fff6e4"), 0.4, emit=(1.0, 0.95, 0.85, k))
LEN, W = 22.0, 1.42
RAM = [-7.35 + i * 1.838 for i in range(9)]  # middle of each window
DEUR = (-9.45, 9.45)


def schil(z0=0.95):
    """section of the body, half: (x, z) from the sill to the roof, z above the rails"""
    return [(1.30, 0.62), (1.40, 0.80), (W, 1.3), (W, 1.95), (W - 0.01, 2.0), (W - 0.06, 2.95), (W - 0.09, 3.05), (1.22, 3.38), (0.95, 3.62), (0.55, 3.76), (0.0, 3.80)]


def rijtuig(kop=False):
    h = schil()
    prof = [(x, z) for x, z in h] + [(-x, z) for x, z in h[-2::-1]]
    ys = sorted({-LEN / 2, LEN / 2, *[y + s * 0.74 for y in RAM for s in (-1, 1)], *[y + s * 0.70 for y in DEUR for s in (-1, 1)]})
    Y1 = LEN / 2
    if kop:
        ys = [y for y in ys if y <= DEUR[1] + 0.75]
        Y1 = ys[-1]
    v, f, mi = [], [], []
    n = len(prof)
    for y in ys:
        v += [(x, y, z) for x, z in prof]
    M = [GEEL(), BLAUW(), GLAS(), KL("8a8c90", 0.6), KL("2a2c30", 0.6)]
    for j in range(len(ys) - 1):
        a, b = ys[j], ys[j + 1]
        c = (a + b) / 2
        ruit = any(abs(c - y) < 0.3 for y in RAM)
        deur = any(abs(c - y) < 0.3 for y in DEUR)
        for i in range(n - 1):
            z = (prof[i][1] + prof[i + 1][1]) / 2
            f.append((j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1))
            k = 0 if z < 3.0 else 3
            if 2.0 <= z < 2.95:
                k = 2 if ruit else 1
            if deur and z < 3.0:
                k = 1
            mi.append(k)
    o = mesh("bak", v, f, M[0], smooth=False)
    for m in M[1:]:
        o.data.materials.append(m)
    for p_, k in zip(o.data.polygons, mi):
        p_.material_index = k
    recalc(o)
    sharp(o, 30)
    p = [o]
    # window rubbers, blue and white lines, doors with their own small windows
    for s in (-1, 1):
        for y in RAM:
            for z in (2.0, 2.95):
                p.append(box((0.02, 1.52, 0.03), (s * (W - 0.005 if z < 2.5 else W - 0.06), y, z), m=KL("1a1b1d", 0.7)))
        for y in DEUR:
            for d in (-0.345, 0.345):
                p.append(box((0.03, 0.62, 0.78), (s * (W - 0.032), y + d, 2.42), (0, s * -0.055, 0), bv=0.05, m=GLAS()))
            p.append(box((0.03, 0.014, 2.0), (s * W, y, 1.95), m=KL("0c0d10", 0.8)))
            for d in (-0.70, 0.70):
                p.append(box((0.03, 0.03, 2.05), (s * W, y + d, 1.95), m=KL("0c0d10", 0.8)))
            p.append(box((0.24, 1.30, 0.05), (s * (W + 0.02), y, 0.90), bv=0.01, m=IJ("6a6c70")))
            p.append(cyl(0.035, 0.03, (s * (W + 0.01), y + 0.86, 1.95), "x", seg=14, m=KL("3ad070", 0.4)))
        p.append(box((0.012, LEN if not kop else Y1 + LEN / 2, 0.07), (s * (W + 0.004), (Y1 - LEN / 2) / 2, 1.42), m=WIT()))
    e = [(-LEN / 2, -1)] + ([] if kop else [(LEN / 2, 1)])
    for y, s in e:
        c = mesh("eind", [(x, y, z) for x, z in prof], [tuple(range(n))], KL("c89a18", 0.5), smooth=False)
        p.append(c)
        p.append(box((0.95, 0.40, 2.15), (0, y + s * 0.18, 2.02), bv=0.05, m=KL("1a1b1d", 0.9)))
    if kop:  # a rounded nose with a big windscreen
        sec = []
        for t in np.linspace(0, 1, 9):
            y = Y1 + 2.35 * t
            k = 1 - 0.30 * t ** 2.6
            top = 1 - 0.42 * max(0, t - 0.12) ** 1.35
            sec.append([(x * k, y - (0.55 * (z - 0.9) / 2.9 if t > 0.99 else 0), 0.62 + (z - 0.62) * top) for x, z in prof])
        nose = loft([[q for q in s_] for s_ in sec], GEEL(), "neus", closed=True, caps=True)
        nose.data.materials.append(GLAS())
        nose.data.materials.append(BLAUW())
        for p_ in nose.data.polygons:
            c = p_.center
            if c.z > 1.95 and c.z < 3.0 and c.y > Y1 + 0.55 and p_.normal.y > 0.12:
                p_.material_index = 1
            elif c.z < 1.0:
                p_.material_index = 2
        sharp(nose, 40)
        p.append(nose)
        for s in (-1, 1):
            p.append(sphere(1, (s * 0.72, Y1 + 2.18, 1.28), (0.15, 0.10, 0.07), seg=14, rings=8, m=mat("q_kop", hexc("fff4dc"), 0.2, emit=(1.0, 0.94, 0.8, 8.0))))
        p.append(box((1.5, 0.2, 0.22), (0, Y1 + 2.15, 0.72), bv=0.05, m=KL("1a1b1d", 0.8)))
    for y in np.arange(-8, 8.1, 4):
        p.append(box((1.1, 1.8, 0.20), (0, float(y), 3.84), bv=0.05, m=KL("6a6c70", 0.7)))
    p.append(box((2.2, 12.6, 0.42), (0, 0, 0.62), bv=0.04, m=KL("2a2c30", 0.8)))
    for y in (-7.9, 7.9):
        for d in (-1.2, 1.2):
            for s in (-1, 1):
                p.append(lathe([(0, -0.05), (0.40, -0.05), (0.44, -0.04), (0.44, 0.05), (0.47, 0.06), (0.47, 0.08), (0, 0.08)], 20, IJ("4a4642"), loc=(s * 0.74, y + d, 0.46), rot=(0, -s * P / 2, 0)))
        for s in (-1, 1):
            p.append(box((0.14, 3.2, 0.26), (s * 0.98, y, 0.50), bv=0.04, m=IJ("2a2c30")))
    return join(p, "treinkop" if kop else "rijtuig")


def bankstel(x, y, s):
    """two seats side by side, looking to s*y; blue cloth"""
    ST, G_ = mat("q_stof", hexc("23457e"), 0.95, tex="fabric", uv=6), KL("8e9094", 0.5, 0.3)
    p = []
    for d in (-0.245, 0.245):
        p += [box((0.46, 0.46, 0.13), (x + d, y, 0.44), (0.06 * s, 0, 0), bv=0.05, seg=3, m=ST), box((0.46, 0.13, 0.66), (x + d, y - s * 0.245, 0.80), (0.12 * s, 0, 0), bv=0.05, seg=3, m=ST), box((0.27, 0.10, 0.20), (x + d, y - s * 0.30, 1.20), (0.10 * s, 0, 0), bv=0.04, seg=3, m=KL("d8d4c8", 0.8))]
    p += [box((0.96, 0.05, 0.50), (x, y - s * 0.32, 0.62), (0.12 * s, 0, 0), bv=0.02, m=G_), box((0.80, 0.36, 0.06), (x, y, 0.35), bv=0.01, m=G_), box((0.08, 0.34, 0.34), (x, y - s * 0.02, 0.17), bv=0.01, m=G_)]
    return p


def binnen():
    """the coach inside: floor on z = 0, with real openings where the windows are"""
    WD, VL, PL = KL("d9d6ca", 0.65), KL("5c6068", 0.9), KL("ecebe4", 0.8)
    G_ = KL("e0a81c", 0.4)
    Z = lambda z: z - 0.95
    wi = 1.36
    p = [box((2 * wi, LEN, 0.04), (0, 0, -0.02), m=VL)]
    for y in np.arange(-LEN / 2 + 0.5, LEN / 2, 1.0):
        p.append(box((0.62, 0.012, 0.004), (0, float(y), 0.001), m=KL("4a4e56", 0.9)))
    for s in (-1, 1):
        p.append(box((0.05, 16.9, 0.98), (s * (wi + 0.02), 0, 0.49), m=WD))  # below the windows
        p.append(box((0.05, 16.9, 0.34), (s * (wi - 0.03), 0, Z(3.10)), (0, s * 0.06, 0), m=WD))
        e = [-8.45] + [a for y in RAM for a in (y - 0.72, y + 0.72)] + [8.45]
        for a, b in zip(e[::2], e[1::2]):  # posts
            p.append(box((0.07, b - a, 1.05), (s * (wi + 0.01), (a + b) / 2, 1.48), m=WD))
        for y in RAM:
            p.append(box((0.09, 1.46, 0.03), (s * (wi - 0.01), y, 1.0), bv=0.008, m=KL("8e9094", 0.4, 0.4)))
            p.append(box((0.02, 1.44, 0.02), (s * (wi + 0.03), y, 1.70), m=KL("2a2c30", 0.6)))
        # luggage rack
        for k in range(4):
            p.append(tube([(s * (wi - 0.10 - 0.10 * k), -8.3, 1.86 + 0.01 * k), (s * (wi - 0.10 - 0.10 * k), 8.3, 1.86 + 0.01 * k)], r=0.010, seg=6, n=1, m=IJ("a8aab0")))
        p.append(tube([(s * (wi - 0.44), -8.3, 1.90), (s * (wi - 0.44), 8.3, 1.90)], r=0.020, seg=8, n=1, m=G_))
        for y in np.arange(-8.3, 8.4, 2.075):
            p.append(box((0.42, 0.03, 0.03), (s * (wi - 0.22), float(y), 1.845), m=IJ("a8aab0")))
        # the entrance: wall beside the doors, bars to hold
        for y in DEUR:
            q = 1 if y > 0 else -1
            for d in (-0.86, 0.86):
                p.append(box((0.06, 0.32, 2.15), (s * (wi + 0.01), y + d, 1.075), m=WD))
            p.append(box((0.06, 2.06, 0.25), (s * (wi - 0.03), y, 2.12), m=WD))
            p.append(tube([(s * 1.24, y - q * 0.98, 0.1), (s * 1.24, y - q * 0.98, 2.1)], r=0.018, seg=8, n=1, m=G_))
            p.append(cyl(0.03, 0.02, (s * 1.32, y - q * 0.80, 1.15), "x", seg=12, m=KL("3ad070", 0.4)))
    cs = [(-wi - 0.05, Z(3.12)), (-1.10, Z(3.32)), (-0.75, Z(3.42)), (0.75, Z(3.42)), (1.10, Z(3.32)), (wi + 0.05, Z(3.12))]
    v = [(x, y, z) for y in (-LEN / 2, LEN / 2) for x, z in cs]
    c = mesh("plafond", v, [(i, i + 1, 7 + i, 6 + i) for i in range(5)], PL, smooth=False)
    recalc(c)
    c.data.flip_normals() if c.data.polygons[2].normal.z > 0 else None
    p.append(c)
    for x in (-0.55, 0.55):
        p.append(box((0.10, 20.0, 0.02), (x, 0, Z(3.415)), m=LMP(4.0)))
    # glass screens between the entrance and the seats, an end wall with a doorway
    for y in (-8.42, 8.42):
        for s in (-1, 1):
            p += [box((0.86, 0.05, 1.0), (s * 0.93, y, 0.5), m=WD), box((0.05, 0.06, 2.3), (s * 0.50, y, 1.15), bv=0.01, m=G_), box((0.86, 0.05, 0.4), (s * 0.93, y, 2.2), m=WD)]
    for y in (-LEN / 2 + 0.03, LEN / 2 - 0.03):
        for s in (-1, 1):
            p.append(box((0.92, 0.06, 2.45), (s * 0.92, y, 1.22), m=WD))
        p.append(box((1.0, 0.06, 0.40), (0, y, 2.27), m=WD))
    # bays: seats facing each other with a little table at the window
    for i in range(4):
        y = -5.52 + i * 3.676
        for s in (-1, 1):
            for d in (-1, 1):
                p += bankstel(s * 0.84, y + d * 1.02, -d)
            p.append(box((0.42, 0.34, 0.03), (s * 1.12, y, 0.72), bv=0.012, m=KL("c9c6ba", 0.4)))
            p.append(box((0.03, 0.05, 0.70), (s * 1.30, y, 0.36), m=IJ("8e9094")))
    o = join(p, "binnen")
    # toilet at one end (left of the aisle), with its own door
    q = [box((0.92, 0.05, 2.35), (-0.90, 7.0, 1.17), m=KL("c9ccd0", 0.5)), box((0.05, 1.36, 2.35), (-0.46, 7.70, 1.17), m=KL("c9ccd0", 0.5)), box((0.015, 0.70, 1.98), (-0.427, 7.72, 1.0), bv=0.004, m=BLAUW()), cyl(0.02, 0.10, (-0.40, 7.46, 1.02), "z", seg=8, m=IJ("a8aab0")), text("WC", 0.15, 0.003, WIT(), (-0.417, 7.72, 1.60), (P / 2, 0, P / 2), bold=True)]
    t = join(q, "wc")
    # one leaf of a sliding door, seen from inside and outside: middle of the sill in the origin, 0.70 wide along y
    d = [box((0.045, 0.70, 0.98), (0, 0, 0.51), bv=0.006, m=BLAUW()), box((0.045, 0.70, 0.22), (0, 0, 1.94), bv=0.006, m=BLAUW()), cyl(0.02, 0.012, (-0.03, 0.26, 1.05), "x", seg=10, m=G_)]
    for a in (-0.31, 0.31):
        d.append(box((0.045, 0.08, 0.86), (0, a, 1.42), m=BLAUW()))
    return [o, t, join(d, "deurblad")]


def station():
    out = []
    # platform, 10 m long and 6 wide, walking surface on z = 0
    TG = mat("q_tegel", hexc("8f8d86"), 0.9, tex="concrete", uv=0.9)
    p = [box((6.0, 10.0, 0.9), (0, 0, -0.45), m=TG)]
    for s in (-1, 1):
        p += [box((0.42, 10.0, 0.10), (s * 2.86, 0, -0.045), bv=0.012, m=BT("c4c0b4")), box((0.10, 10.0, 0.006), (s * 2.55, 0, 0.003), m=KL("f0f0ea", 0.7)), box((0.30, 10.0, 0.008), (s * 2.20, 0, 0.003), m=KL("d8d4c4", 0.9))]
        for i in range(5):
            p.append(box((0.03, 10.0, 0.012), (s * 2.20 + (i - 2) * 0.06, 0, 0.006), m=KL("c0bcac", 0.9)))
    for y in np.arange(-5, 5.1, 1.25):
        p.append(box((4.0, 0.012, 0.003), (0, float(y), 0.001), m=KL("6a6862", 0.9)))
    out.append(join(p, "perron"))
    # the canopy, 10 m
    G_ = KL("24483a", 0.5, 0.2)
    p = [box((6.6, 10.0, 0.10), (0, 0, 3.72), m=KL("d8d6cc", 0.8)), box((0.22, 10.0, 0.26), (0, 0, 3.54), bv=0.02, m=G_)]
    for s in (-1, 1):
        p += [box((0.08, 10.0, 0.42), (s * 3.30, 0, 3.72), m=G_), box((0.10, 4.6, 0.05), (s * 1.6, 0, 3.64), m=LMP(3.5))]
        for i in range(20):
            p.append(extrude([(-0.24, 0), (0.24, 0), (0, -0.20)], 0.03, G_, "tand", loc=(s * 3.30 + 0.015, -4.75 + i * 0.5, 3.52), rot=(P / 2, 0, P / 2)))
    for y in (-2.5, 2.5):
        p += [cyl(0.085, 3.6, (0, y, 1.8), seg=16, m=G_), cyl(0.15, 0.30, (0, y, 0.15), seg=16, r2=0.11, m=G_)]
        for s in (-1, 1):
            p.append(tube([(0, y, 2.7), (s * 0.55, y, 3.12), (s * 1.35, y, 3.50)], r=0.035, seg=8, n=6, m=G_))
    out.append(join(p, "kap"))
    # platform bench, back to back
    p = []
    for s in (-1, 1):
        for i in range(4):
            p.append(box((1.8, 0.085, 0.03), (0, s * (0.13 + i * 0.105), 0.45), bv=0.008, m=HT("9a6a3a")))
        for i in range(3):
            p.append(box((1.8, 0.03, 0.09), (0, s * (0.06 - 0.012 * i), 0.56 + i * 0.125), (s * 0.12, 0, 0), bv=0.008, m=HT("9a6a3a")))
    for x in (-0.75, 0, 0.75):
        p += [box((0.05, 0.92, 0.05), (x, 0, 0.41), m=G_), box((0.05, 0.06, 0.92), (x, 0, 0.46), m=G_)]
        for s in (-1, 1):
            p.append(box((0.05, 0.05, 0.42), (x, s * 0.40, 0.21), m=G_))
    out.append(join(p, "perronbank"))
    # kiosk 2.4 x 1.8, open towards -y
    B_ = KL("7a1c22", 0.5)
    p = [box((2.4, 0.08, 2.5), (0, 0.86, 1.25), m=B_), box((2.4, 0.08, 1.0), (0, -0.86, 0.5), m=B_), box((2.5, 0.36, 0.05), (0, -0.96, 1.02), bv=0.01, m=HT("c0a070")), box((2.9, 2.5, 0.12), (0, -0.05, 2.56), bv=0.03, m=KL("e4dfd0", 0.7)), box((2.3, 0.10, 0.36), (0, -1.02, 2.28), bv=0.01, m=B_), text("KRANTEN · KOFFIE", 0.19, 0.01, KL("fff4d8", 0.6), (0, -1.08, 2.21), (P / 2, 0, 0), bold=True), box((1.6, 0.6, 0.02), (0, 0, 2.47), m=LMP(3.0))]
    for s in (-1, 1):
        p.append(box((0.08, 1.7, 2.5), (s * 1.16, 0, 1.25), m=B_))
    r = np.random.default_rng(5)
    KO = ["d8d4c8", "c03a2a", "2a5a9a", "e0b030", "3a7a4a", "e8e4da", "8a3a7a"]
    for k in range(3):
        p.append(box((2.2, 0.26, 0.03), (0, 0.68, 1.15 + k * 0.42), m=HT("9a7a50")))
        for i in range(12):
            p.append(box((0.13, 0.02, 0.24), (-1.0 + i * 0.18, 0.62, 1.29 + k * 0.42), (-0.15, 0, 0), m=KL(KO[int(r.integers(7))], 0.6)))
    for i in range(5):
        for k in range(3):
            p.append(box((0.30, 0.22, 0.018), (-0.95 + i * 0.36, -0.98, 1.055 + k * 0.018), (0, 0, 0.04 * r.normal()), m=KL("d8d6ce" if k % 2 else "c8c6be", 0.9)))
    out.append(join(p, "kiosk"))
    # ticket machine, front at -y
    p = [box((0.72, 0.46, 1.75), (0, 0, 0.875), bv=0.03, m=GEEL()), box((0.60, 0.03, 0.38), (0, -0.235, 1.28), (0.12, 0, 0), bv=0.01, m=mat("q_scherm", hexc("2a4a8a"), 0.2, emit=(0.25, 0.42, 0.9, 1.4))), box((0.60, 0.03, 0.26), (0, -0.235, 0.52), bv=0.01, m=KL("1a1b1d", 0.5)), box((0.10, 0.03, 0.16), (0.2, -0.24, 0.92), bv=0.006, m=KL("1a1b1d", 0.5)), box((0.74, 0.48, 0.16), (0, 0, 1.70), bv=0.02, m=BLAUW())]
    out.append(join(p, "automaat"))
    # buffer stop
    p = [box((2.5, 0.5, 0.34), (0, 0, 1.0), bv=0.03, m=KL("b0281e", 0.6)), box((2.5, 0.52, 0.10), (0, -0.01, 1.0), m=KL("f0f0ea", 0.6))]
    for s in (-1, 1):
        p += [box((0.16, 0.3, 1.2), (s * 0.75, 0, 0.5), m=IJ()), box((0.14, 2.0, 0.14), (s * 0.75, 0.9, 0.55), (-0.55, 0, 0), m=IJ()), cyl(0.18, 0.4, (s * 0.88, -0.4, 1.02), "y", seg=16, m=IJ("5a5c60"))]
    out.append(join(p, "stootjuk"))
    # a double clock on a post
    p = [cyl(0.05, 3.0, (0, 0, 1.5), seg=12, m=G_), box((0.8, 0.05, 0.05), (0.35, 0, 2.95), m=G_), cyl(0.36, 0.16, (0.75, 0, 2.75), "y", seg=32, bv=0.01, m=KL("1c3a78", 0.4))]
    for s in (-1, 1):
        p.append(cyl(0.32, 0.01, (0.75, s * 0.084, 2.75), "y", seg=32, m=mat("q_wijzer", hexc("fffbf0"), 0.5, emit=(1.0, 0.98, 0.92, 0.9))))
        for i in range(12):
            a = i * P / 6
            p.append(box((0.018, 0.004, 0.05), (0.75 + 0.27 * math.sin(a), s * 0.091, 2.75 + 0.27 * math.cos(a)), (0, a, 0), m=KL("141416")))
        p.append(box((0.03, 0.004, 0.17), (0.75 + s * -0.075 * -1, s * 0.093, 2.70), (0, 2.6 * (1 if s < 0 else -1), 0), m=KL("141416")))
        p.append(box((0.022, 0.004, 0.24), (0.75 + (0.10 if s < 0 else -0.10), s * 0.095, 2.79), (0, 1.25 * (1 if s < 0 else -1), 0), m=KL("141416")))
    out.append(join(p, "klok"))
    # track, 10 m; rails on z = 0 (top)
    p = []
    for i in range(16):
        p.append(box((2.5, 0.24, 0.12), (0, -4.7 + i * 0.627, -0.20), bv=0.015, m=BT("7a766c", 1.0)))
    for s in (-1, 1):
        p += [box((0.065, 10.0, 0.045), (s * 0.75, 0, -0.022), m=mat("q_rail", hexc("a8a6a2"), 0.25, 0.9)), box((0.025, 10.0, 0.09), (s * 0.75, 0, -0.085), m=IJ("5a4030")), box((0.13, 10.0, 0.02), (s * 0.75, 0, -0.135), m=IJ("5a4030"))]
    out.append(join(p, "spoor10"))
    # overhead line mast
    p = [box((0.22, 0.22, 7.0), (-3.2, 0, 3.5), m=IJ("6a7076")), box((3.6, 0.08, 0.08), (-1.5, 0, 6.3), m=IJ("6a7076")), tube([(-3.2, 0, 7.0), (0.2, 0, 6.34)], r=0.025, seg=6, n=1, m=IJ("6a7076")), box((0.06, 0.06, 0.9), (0, 0, 5.85), m=IJ("8a4a2a"))]
    p.append(tube([(0, -15, 5.35), (0, 15, 5.35)], r=0.012, seg=4, n=1, m=IJ("5a3a2a")))
    out.append(join(p, "mast"))
    # a name board: blue, blank (the game writes on it)
    p = [box((2.6, 0.06, 0.56), (0, 0, 2.3), bv=0.02, m=BLAUW()), cyl(0.04, 2.6, (-1.15, 0, 1.3), seg=10, m=IJ()), cyl(0.04, 2.6, (1.15, 0, 1.3), seg=10, m=IJ())]
    out.append(join(p, "naambord"))
    return out


def kust():
    out = []
    r = np.random.default_rng(11)
    # wooden path through the dunes, 2.4 m long, 1.9 wide
    p = []
    for i in range(14):
        p.append(box((1.9 + 0.03 * r.normal(), 0.155, 0.045), (0.01 * r.normal(), -1.11 + i * 0.171, 0.022 + 0.004 * r.normal()), (0.01 * r.normal(), 0, 0.008 * r.normal()), bv=0.008, m=HT("a08a6c" if i % 3 else "8a765a", 1.0)))
    for s in (-1, 1):
        p.append(box((0.09, 2.4, 0.08), (s * 0.75, 0, -0.03), m=HT("6a5844")))
    out.append(join(p, "vlonder"))
    # chestnut paling fence, 2.4 m
    p = []
    for i in range(20):
        h = 0.92 + 0.10 * r.random()
        p.append(box((0.035, 0.018, h), (-1.14 + i * 0.12, 0.01 * r.normal(), h / 2 - 0.08), (0.04 * r.normal(), 0.05 * r.normal(), 0), m=HT("8a7a62", 2.0)))
    for z in (0.25, 0.65):
        p.append(tube([(-1.2, 0.012, z), (0, -0.012, z - 0.02), (1.2, 0.012, z)], r=0.005, seg=4, n=4, m=IJ("7a7268")))
    p.append(cyl(0.045, 1.25, (-1.2, 0, 0.5), seg=8, m=HT("6a5844")))
    out.append(join(p, "duinhek"))
    # marram grass: a tuft
    v, f, c = [], [], []
    for i in range(46):
        a, d = r.uniform(0, 2 * P), 0.16 * r.random() ** 0.5
        h, b = r.uniform(0.45, 0.85), r.uniform(0.10, 0.42)
        x, y = d * math.cos(a), d * math.sin(a)
        dx, dy = math.cos(a) * b, math.sin(a) * b + 0.10
        w = 0.008
        k = len(v)
        for t in (0, 0.5, 1):
            w_ = w * (1 - 0.85 * t)
            X, Y, Z = x + dx * t * t, y + dy * t * t, h * (t - 0.18 * t * t)
            v += [(X - w_ * math.sin(a), Y + w_ * math.cos(a), Z), (X + w_ * math.sin(a), Y - w_ * math.cos(a), Z)]
            q = np.array((0.30, 0.36, 0.13)) * (0.55 + 0.7 * t) * r.uniform(0.85, 1.15)
            c += [tuple(q)] * 2
        f += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4)]
    o = mesh("helm", v, f, mat("q_helm", (1, 1, 1), 0.8, double=True), smooth=False)
    setcol(o, np.array(c))
    o.name = "helmgras"
    out.append(o)
    # gull: body, and a wing (origin in the shoulder)
    WT = KL("f4f4f0", 0.8)
    b = Sdf(0.03).ell((0, 0, 0), (0.075, 0.19, 0.07)).ell((0, 0.19, 0.035), (0.045, 0.06, 0.045)).cap((0, -0.16, 0.0), (0, -0.31, 0.01), 0.045, 0.018).mesh(0.014, WT, "lijf")
    cut(b, 500)
    q = [b, cyl(0.014, 0.07, (0, 0.27, 0.028), "y", seg=7, r2=0.004, m=KL("e8a020", 0.5))] + [sphere(0.008, (s * 0.036, 0.215, 0.048), seg=6, rings=5, m=KL("0a0a0a", 0.2)) for s in (-1, 1)]
    out.append(join(q, "meeuw"))
    pts = [(0, 0.06, 0), (0.28, 0.10, 0.05), (0.52, 0.03, 0.03), (0.74, -0.12, 0.0), (0.50, -0.10, 0.02), (0.27, -0.07, 0.035), (0, -0.10, 0)]
    w = mesh("vleugel", pts, [(0, 1, 5, 6), (1, 2, 4, 5), (2, 3, 4)], mat("q_vleugel", (1, 1, 1), 0.8, double=True), smooth=False)
    setcol(w, np.array([(0.62, 0.65, 0.70)] * 3 + [(0.06, 0.06, 0.07)] + [(0.70, 0.73, 0.78)] * 3))
    w.name = "meeuw_vleugel"
    out.append(w)
    return out


if __name__ == "__main__":
    reset()
    al = [rijtuig(), rijtuig(True)] + binnen() + station() + kust()
    bake_ao([o for o in al if o.name not in ("helmgras", "meeuw_vleugel")], dist=0.7, samples=8, strength=0.7, spread=True)
    print([(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in al], flush=True)
    export("b_trein", al)
    if SHOW:
        pos = dict(rijtuig=(-9, 0, 0), treinkop=(-9, 23, 0), binnen=(4, 8, 0.0), wc=(4, 8, 0), perron=(-4.5, 0, 0.9), kap=(-4.5, 0, 0.9), perronbank=(-4.5, -1, 0.9), kiosk=(0, -4, 0), automaat=(2.4, -4, 0), stootjuk=(-9, -13, 0), klok=(3.6, -4, 0), spoor10=(-13, -5, 0), mast=(-13, 5, 0), naambord=(7, -5, 0), deurblad=(8, -7, 0), vlonder=(1, -8, 0), duinhek=(3.6, -8, 0), helmgras=(5.6, -8, 0), meeuw=(6.6, -8, 1), meeuw_vleugel=(6.65, -8, 1))
        for o in al:
            o.location = pos[o.name]
        box((200, 200, 0.02), (0, 0, -0.32), m=KL("8a8a7a", 0.9))
        shot(OUT + "/img/b_trein.png", (3, -21, 6.0), (-1.5, 0, 1.5), 50, (1500, 800), 10)
        shot(OUT + "/img/b_trein2.png", (4.0, -2.0, 1.6), (4.0, 8, 1.0), 68, (1100, 700), 10)
