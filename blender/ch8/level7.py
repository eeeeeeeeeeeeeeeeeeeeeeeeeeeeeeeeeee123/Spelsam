"""Level 7: the camp. A watchtower to stand in, a palisade with a gate, containers and tents, cover for
the raiders, a red barrel that goes off, a ram for the lorry and an old windmill in the mist."""
from zbody import *
import spul as sp
from spul import soft

SHOW = os.environ.get("SHOW")
P = math.pi
HOUT = lambda: mat("balk", hexc("8a6a4a"), 0.85, tex="wood", uv=0.8, bump=0.7)
HOUTD = lambda: mat("balk_oud", hexc("5e4c3a"), 0.9, tex="wood", uv=0.8, bump=0.8)
STAM = lambda: mat("stam", hexc("7a6650"), 0.95, tex="bark", uv=0.9, bump=0.9)
KOP = lambda: mat("kops", hexc("b0905e"), 0.9, tex="wood", uv=2.0, bump=0.4)
ZAK = lambda: mat("jute", hexc("8f7f5c"), 0.98, tex="fabric", uv=5.0, bump=1.0)
ZAKD = lambda: mat("jute_d", hexc("716448"), 0.98, tex="fabric", uv=5.0, bump=1.0)
STEEL = lambda: mat("staalgrijs", hexc("7c8082"), 0.5, 0.6, tex="z_staal", uv=0.333, bump=0.5)
ROEST = lambda: mat("roestig", hexc("7a4a30"), 0.85, 0.2, tex="z_staal", uv=0.333, bump=0.8)
GOLF = lambda c="8a8f8c": mat("golf_" + c, hexc(c), 0.6, 0.35, tex="z_golf", uv=1 / 1.52, bump=1.0)
BETON = lambda: mat("beton", hexc("b9b6ae"), 0.95, tex="concrete", uv=0.6, bump=0.8)
ZEIL = lambda c="5a6048": mat("zeil_" + c, hexc(c), 0.9, tex="fabric", uv=2.0, bump=0.6, double=True)
TOUW = lambda: mat("touw", hexc("b09a6a"), 0.9)


def zak(x, y, z, a=0.0, seed=0, l=0.66):
    """sandbag: a flat pillow with corners, a seam and a dent where the next one lies on it"""
    r = sp.rnd(seed)
    o = sphere(1.0, seg=20, rings=10, m=ZAK() if r.random() < 0.6 else ZAKD())
    c = getco(o)
    h = np.linalg.norm(c[:, :2], axis=1)
    k = h / np.maximum((np.abs(c[:, 0]) ** 4.5 + np.abs(c[:, 1]) ** 4.5) ** (1 / 4.5), 1e-6)
    q = c.copy()
    q[:, :2] *= k[:, None] ** 1.0
    q[:, :2] = np.sign(q[:, :2]) * np.abs(q[:, :2]) ** 0.75
    q[:, 2] = np.sign(c[:, 2]) * np.abs(c[:, 2]) ** 0.7 * (1 - 0.30 * np.abs(q[:, 0]) ** 4) * (1 - 0.15 * np.abs(q[:, 1]) ** 4)
    q *= np.array((l / 2, 0.19, 0.092))
    n = n3(q + seed * 3.1, 9, 3, seed % 50, True) - 0.45
    q += c * n[:, None] * np.array((0.018, 0.018, 0.022))
    setco(o, q)
    return place(o, (x, y, z), (r.uniform(-0.04, 0.04), r.uniform(-0.04, 0.04), a + r.uniform(-0.06, 0.06)))


def toren():
    """platform at z=0 of this model (the game puts it five metres up); posts go down, a roof above"""
    p = []
    H_ = HOUT()
    r = sp.rnd(3)
    W = 1.75
    for i in range(13):  # floor boards
        p.append(box((0.262, 3.6, 0.045), (-1.62 + i * 0.27, r.uniform(-0.03, 0.03), -0.025), (0, r.uniform(-0.006, 0.006), 0), bv=0.006, m=H_ if i % 3 else HOUTD()))
    for y in (-1.5, 0, 1.5):
        p.append(box((3.7, 0.14, 0.20), (0, y, -0.15), bv=0.01, m=HOUTD()))
    for x in (-1, 1):
        for y in (-1, 1):
            p.append(cyl(0.10, 7.9, (x * W, y * W, -1.25), seg=10, m=STAM()))
        for k in range(2):
            p.append(tube([(x * W, -W, -5.0 + k * 2.4), (x * W, W, -2.8 + k * 2.4)], r=0.055, seg=6, n=1, m=STAM()))
            p.append(tube([(-W, x * W, -5.0 + k * 2.4), (W, x * W, -2.8 + k * 2.4)], r=0.055, seg=6, n=1, m=STAM()))
    # parapet: rail, boards on the outside, sandbags on top towards the field and on the sides
    for x, y, a, l in ((0, W, 0, 3.5), (-W, 0, P / 2, 3.5), (W, 0, P / 2, 3.5), (0, -W, 0, 3.5)):
        for z in (0.18, 0.42, 0.66):
            if y == -W and z > 0.5:
                continue
            p.append(box((l, 0.035, 0.21), (x + (0.09 if x > 0 else -0.09 if x < 0 else 0), y + (0.09 if y > 0 else -0.09 if y < 0 else 0), z), (r.uniform(-0.02, 0.02), r.uniform(-0.012, 0.012), a), bv=0.006, m=HOUTD() if z == 0.42 else H_))
    n = 0
    for lay in range(2):
        for i in range(6):
            n += 1
            p.append(zak(-1.50 + (i + 0.5 * (lay % 2)) * 0.60, W - 0.02, 0.86 + lay * 0.15, 0, n)) if i < 5 + (lay % 2 == 0) else None
        for s in (-1, 1):
            for i in range(4):
                n += 1
                if lay and i > 2:
                    continue
                p.append(zak(s * (W - 0.02), 1.12 - i * 0.62 - 0.27 * lay, 0.86 + lay * 0.15, P / 2, n))
    # roof of corrugated iron, a tarpaulin at the back
    rf = box((4.3, 4.3, 0.03), (0, 0, 0), m=GOLF("8a6a58"))
    p.append(place(rf, (0, 0.1, 2.72), (-0.10, 0, 0)))
    for x in (-1.6, 0, 1.6):
        p.append(place(box((0.09, 4.1, 0.11), (0, 0, 0), m=HOUTD()), (x, 0.1, 2.64), (-0.10, 0, 0)))
    for y, z in ((W, 2.36), (-W, 2.70)):
        p.append(cyl(0.07, 3.8, (0, y, z), "x", seg=8, m=STAM()))
    # odds and ends: a lamp, a mug, ammunition crate, bench, binoculars hanging down
    p += [tube([(0.55, 1.2, 2.55), (0.55, 1.2, 2.25)], r=0.004, seg=4, n=1, m=ZAKD()), lathe([(0.0, 0.10), (0.05, 0.10), (0.11, 0.0), (0.105, 0.0)], 16, STEEL(), loc=(0.55, 1.2, 2.14)), sphere(0.035, (0.55, 1.2, 2.15), seg=10, rings=8, m=mat("peertje", hexc("ffe0a0"), 0.3, emit=(1.0, 0.7, 0.35, 5.0)))]
    p += [box((0.55, 0.34, 0.30), (-1.35, -1.35, 0.15), (0, 0, 0.1), bv=0.01, m=mat("munitiekist", hexc("4a5238"), 0.7, tex="wood", uv=1.2, bump=0.4)), text("BUKS", 0.09, 0.003, mat("wit_verf", hexc("d8d4c4"), 0.8), (-1.34, -1.175, 0.16), (P / 2, 0, P + 0.1))]
    p += [box((1.3, 0.32, 0.05), (0.8, -1.45, 0.45), bv=0.01, m=H_), box((0.06, 0.28, 0.45), (0.25, -1.45, 0.22), m=H_), box((0.06, 0.28, 0.45), (1.35, -1.45, 0.22), m=H_)]
    # ladder at the back
    for x in (-0.95, -0.45):
        p.append(tube([(x, -1.9, 0.9), (x, -2.75, -5.2)], r=0.035, seg=6, n=1, m=STAM()))
    for i in range(17):
        k = i / 17
        p.append(cyl(0.022, 0.56, (-0.7, -2.03 - 0.72 * k, -0.05 - 5.0 * k), "x", seg=6, m=STAM()))
    return join(p, "toren")


def palissade(name, seed, l=4.0):
    r = sp.rnd(seed)
    p = []
    n = int(l / 0.235)
    for i in range(n):
        h = r.uniform(2.7, 3.25)
        x = -l / 2 + (i + 0.5) * l / n
        a = r.uniform(0.095, 0.125)
        p.append(cyl(a, h, (x, r.uniform(-0.03, 0.03), h / 2 - 0.15), seg=8, m=STAM()))
        p.append(cyl(a, 0.38, (x, 0, h + 0.03), seg=8, r2=0.012, m=KOP()))
    for z in (0.7, 2.0):
        p.append(cyl(0.075, l, (0, -0.19, z), "x", seg=8, m=STAM()))
    # barbed wire along the top
    q = [(-l / 2 + l * k / 90, 0.10 + 0.16 * math.cos(k * 0.9), 2.95 + 0.17 * math.sin(k * 0.9)) for k in range(91)]
    p.append(tube(q, r=0.004, seg=4, n=1, m=STEEL(), sm=False))
    for s in (-1, 1):  # sharp stakes pointing out
        p.append(cyl(0.07, 2.4, (s * l * 0.27, 0.85, 0.65), rot=(-0.95, 0, 0), seg=8, r2=0.02, m=STAM()))
    return join(p, name)


def poort():
    """one leaf of the gate, hinge at x=0, 2.6 m wide"""
    p = [box((2.55, 0.04, 2.7), (1.3, 0, 1.45), m=GOLF("7a6a5a")), box((1.1, 0.03, 1.2), (0.75, 0.05, 0.95), (0, 0.06, 0), m=GOLF("5a6a70")), box((0.9, 0.03, 0.8), (1.9, 0.05, 1.9), (0, -0.09, 0), m=GOLF("8a4a34"))]
    for z in (0.25, 1.45, 2.65):
        p.append(box((2.55, 0.09, 0.14), (1.3, -0.07, z), bv=0.01, m=HOUTD()))
    p.append(place(box((3.35, 0.07, 0.13), (0, 0, 0), bv=0.01, m=HOUTD()), (1.3, -0.10, 1.45), (0, -0.75, 0)))
    for i in range(7):
        p.append(cyl(0.05, 0.75, (0.25 + i * 0.35, 0.25, 2.55), rot=(-1.1, 0, 0), seg=6, r2=0.008, m=STAM()))
    return join(p, "poort")


def poortpaal():
    p = [cyl(0.17, 4.2, (0, 0, 1.9), seg=12, m=STAM()), cyl(0.17, 0.35, (0, 0, 4.17), seg=12, r2=0.02, m=KOP())]
    return join(p, "poortpaal")


def container(name, c, txt=None):
    G_ = GOLF(c)
    F = mat("rand_" + c, hexc(c), 0.55, 0.3, tex="z_staal", uv=0.333, bump=0.5)
    L, W, H_ = 6.06, 2.44, 2.6
    p = [box((L - 0.1, W - 0.06, H_ - 0.12), (0, 0, H_ / 2), m=G_)]
    for y in (-1, 1):
        for z in (0.07, H_ - 0.07):
            p.append(box((L, 0.10, 0.14), (0, y * (W / 2 - 0.04), z), bv=0.01, m=F))
    for x in (-1, 1):
        for z in (0.07, H_ - 0.07):
            p.append(box((0.10, W, 0.14), (x * (L / 2 - 0.04), 0, z), bv=0.01, m=F))
        for y in (-1, 1):
            p.append(box((0.14, 0.14, H_), (x * (L / 2 - 0.06), y * (W / 2 - 0.06), H_ / 2), bv=0.012, m=F))
    for y in (-0.55, 0.55):  # doors with bars
        p.append(box((0.05, 1.06, H_ - 0.3), (L / 2 - 0.01, y, H_ / 2), bv=0.01, m=F))
        for d in (-0.28, 0.28):
            p.append(cyl(0.018, H_ - 0.25, (L / 2 + 0.05, y + d, H_ / 2), seg=8, m=STEEL()))
    if txt:
        p.append(text(txt, 0.55, 0.004, mat("wit_verf", hexc("d8d4c4"), 0.8), (0, -W / 2 + 0.02, 1.5), (P / 2, 0, 0)))
    return join(p, name)


def tent():
    Z = ZEIL()
    L, W, H0, H1 = 5.0, 3.6, 1.25, 2.5
    pr = [(-W / 2 - 0.25, 0.0), (-W / 2, H0), (0, H1), (W / 2, H0), (W / 2 + 0.25, 0.0)]
    n = 12
    V, F = [], []
    for i in range(n + 1):
        y = -L / 2 + L * i / n
        sag = 0.10 * math.sin(P * i / n) + 0.03 * math.sin(i * 2.3)
        for k, (x, z) in enumerate(pr):
            V.append((x, y, z - (sag if k == 2 else sag * 0.6 if k in (1, 3) else 0)))
        if i:
            a, b = (i - 1) * 5, i * 5
            F += [(a + k, a + k + 1, b + k + 1, b + k) for k in range(4)]
    p = [mesh("doek", V, F, Z, smooth=False)]
    for y, op in ((-L / 2, True), (L / 2, False)):
        q = [(x, y, z) for x, z in pr]
        if op:  # open front: two flaps tied back
            p.append(mesh("flap", [q[0], q[1], q[2], (-0.65, y - 0.05, 0.02)], [(0, 1, 2, 3)], Z, smooth=False))
            p.append(mesh("flap", [q[4], q[3], q[2], (0.65, y - 0.05, 0.02)], [(0, 3, 2, 1)], Z, smooth=False))
        else:
            p.append(mesh("wand", q, [(0, 1, 2, 3, 4)], Z, smooth=False))
        p.append(cyl(0.03, H1, (0, y, H1 / 2), seg=8, m=HOUT()))
        for s in (-1, 1):
            p.append(tube([(s * W / 2, y, H0), (s * (W / 2 + 1.1), y + (0.3 if y > 0 else -0.3), 0)], r=0.008, seg=4, n=1, m=TOUW()))
    p.append(tube([(0, -L / 2, H1), (0, -L / 2 - 1.6, 0)], r=0.008, seg=4, n=1, m=TOUW()))
    p.append(box((0.8, 1.9, 0.25), (-1.0, 0.8, 0.14), bv=0.05, m=mat("matje", hexc("6a3a34"), 0.95, tex="fabric", uv=4)))
    p.append(box((0.8, 1.9, 0.25), (1.0, 0.7, 0.14), bv=0.05, m=mat("matje2", hexc("3a4a5a"), 0.95, tex="fabric", uv=4)))
    return join(p, "tent")


def kampvuur():
    p = []
    r = sp.rnd(2)
    for i in range(11):
        a = i * 2 * P / 11
        p.append(sphere(0.15, (0.55 * math.cos(a), 0.55 * math.sin(a), 0.06), (1, r.uniform(0.7, 1), 0.75), seg=9, rings=6, m=BETON()))
    for i in range(6):
        a = i * P / 3 + 0.2
        p.append(cyl(0.05, 0.75, (0.18 * math.cos(a), 0.18 * math.sin(a), 0.20), rot=(0, 0.95, a), seg=7, m=mat("houtskool", hexc("1c1613"), 0.95, tex="bark", uv=1.5, bump=0.8)))
    p.append(sphere(0.30, (0, 0, 0.0), (1, 1, 0.35), seg=14, rings=8, m=mat("gloed", hexc("301008"), 0.9, emit=(1.0, 0.22, 0.04, 2.6))))
    for i in range(3):
        a = i * 2 * P / 3 + 0.5
        p.append(tube([(0.8 * math.cos(a), 0.8 * math.sin(a), 0), (0, 0, 1.45)], r=0.018, seg=6, n=1, m=STEEL()))
    p += [tube([(0, 0, 1.42), (0, 0, 0.85)], r=0.006, seg=4, n=1, m=STEEL()), lathe([(0, 0.0), (0.15, 0.02), (0.19, 0.12), (0.18, 0.28), (0.19, 0.29), (0.17, 0.29), (0.165, 0.12), (0, 0.04)], 20, mat("pan", hexc("1a1a1b"), 0.6, 0.5), loc=(0, 0, 0.55))]
    for a, l in ((0.3, 1.5), (2.3, 1.7), (4.3, 1.4)):
        p.append(cyl(0.17, l, (1.75 * math.cos(a), 1.75 * math.sin(a), 0.16), rot=(P / 2, 0, a), seg=10, m=STAM()))
    return join(p, "kampvuur")


def watertank():
    p = [box((1.0, 1.2, 1.0), (0, 0, 2.05), bv=0.08, m=mat("tankwit", hexc("c8ccc4"), 0.35))]
    for z in (1.58, 1.9, 2.22, 2.53):
        p.append(tube([(-0.53, -0.63, z), (0.53, -0.63, z), (0.53, 0.63, z), (-0.53, 0.63, z), (-0.53, -0.63, z)], r=0.013, seg=5, n=1, m=STEEL(), sm=False))
    for x in (-0.53, -0.18, 0.18, 0.53):
        for y in (-0.63, 0.63):
            p.append(cyl(0.013, 1.0, (x, y, 2.05), seg=5, m=STEEL()))
    for x in (-0.55, 0.55):
        for y in (-0.6, 0.6):
            p.append(box((0.12, 0.12, 1.5), (x, y, 0.75), bv=0.01, m=HOUTD()))
    p += [box((1.3, 1.4, 0.10), (0, 0, 1.5), bv=0.01, m=HOUTD()), tube([(0, -0.62, 1.65), (0, -0.75, 1.6), (0, -0.75, 1.4)], r=0.03, seg=8, n=3, m=STEEL())]
    return join(p, "watertank")


def barriere():
    p = [extrude([(-0.30, 0), (0.30, 0), (0.30, 0.10), (0.13, 0.32), (0.09, 0.95), (-0.09, 0.95), (-0.13, 0.32), (-0.30, 0.10)], 2.6, BETON(), bv=0.012, rot=(P / 2, 0, 0))]
    o = join(p, "barriere")
    c = getco(o)
    place(o, (0, -float(c[:, 1].mean()), 0))
    o = place(o, (0, 0, 0), (0, 0, P / 2))
    return o


def zakmuur():
    p = []
    n = 0
    for lay in range(6):
        k = 5 if lay % 2 == 0 else 4
        for i in range(k):
            n += 1
            for y in ((-0.17, 0.17) if lay < 3 else (0,)):
                p.append(zak((i - (k - 1) / 2) * 0.62, y, 0.09 + lay * 0.155, 0, n * 2 + (y > 0)))
    o = join(p, "zakmuur")
    decimate(o, 0.4)
    return o


def boomstam():
    r = sp.rnd(8)
    p = [tube([(-2.6, 0, 0.42), (-0.8, 0.08, 0.44), (1.0, -0.03, 0.40), (2.6, 0.05, 0.36)], r=[0.44, 0.40, 0.36, 0.30], seg=14, n=5, m=STAM())]
    for i in range(12):  # torn roots
        a = r.uniform(0, 6.28)
        l = r.uniform(0.5, 1.1)
        c, s = math.cos(a), math.sin(a)
        p.append(tube([(-2.5, 0.2 * c, 0.42 + 0.2 * s), (-2.75, 0.5 * l * c, 0.42 + 0.5 * l * s), (-2.7 - 0.2 * r.random(), l * c, max(0.05, 0.42 + l * s))], r=[0.12, 0.07, 0.015], seg=6, n=3, m=STAM()))
    for i in range(5):
        x, a = r.uniform(-0.5, 2.3), r.uniform(0.3, 2.8)
        l = r.uniform(0.5, 1.4)
        p.append(tube([(x, 0.3 * math.cos(a), 0.4 + 0.3 * math.sin(a)), (x + 0.3 * l, 0.7 * l * math.cos(a), 0.4 + 0.8 * l * math.sin(a)), (x + 0.7 * l, 1.0 * l * math.cos(a), 0.45 + 1.1 * l * math.sin(a))], r=[0.08, 0.05, 0.01], seg=6, n=3, m=STAM()))
    p.append(cyl(0.29, 0.01, (2.61, 0.05, 0.36), "x", seg=14, m=KOP()))
    return join(p, "boomstam")


def vat_rood():
    r = mat("vatrood", hexc("a81c12"), 0.38, 0.2, tex="z_staal", uv=0.333, bump=0.4)
    Y = mat("vatgeel", hexc("e0b020"), 0.5)
    p = [lathe([(0, 0), (0.28, 0), (0.29, 0.02), (0.285, 0.03), (0.285, 0.28), (0.297, 0.30), (0.285, 0.32), (0.285, 0.57), (0.297, 0.59), (0.285, 0.61), (0.285, 0.86), (0.29, 0.88), (0.28, 0.88), (0.27, 0.86), (0, 0.86)], 26, r)]
    for a in (0, P / 2, P, 3 * P / 2):
        p.append(place(extrude([(-0.085, -0.075), (0.085, -0.075), (0, 0.075)], 0.004, Y, rot=(P / 2, 0, 0)), (0.293 * math.sin(a), -0.293 * math.cos(a), 0.45), (0, 0, a)))
    return join(p, "vat_rood")


def ram():
    """steel plates and spikes for the front of the lorry; two red barrels sit on it"""
    p = [box((2.7, 0.07, 1.5), (0, 0.25, 1.05), (0.18, 0, 0), bv=0.02, m=ROEST()), box((1.4, 0.05, 0.9), (-0.5, 0.33, 1.25), (0.18, 0.1, 0), bv=0.01, m=GOLF("7a6a5a"))]
    for i in range(6):
        p.append(cyl(0.07, 1.1, (-1.1 + i * 0.44, 0.75, 0.75 + 0.25 * (i % 2)), rot=(-P / 2 - 0.1, 0, 0), seg=8, r2=0.01, m=STEEL()))
    for s in (-1, 1):
        p.append(box((0.10, 0.9, 0.12), (s * 1.0, -0.15, 0.7), bv=0.01, m=STEEL()))
        p.append(box((0.10, 0.9, 0.12), (s * 1.0, -0.15, 1.5), bv=0.01, m=STEEL()))
    p.append(box((2.4, 0.75, 0.06), (0, -0.25, 1.78), m=STEEL()))
    return join(p, "ram")


def roverbuks():
    """rifle for the forearm of a raider: barrel along -z, sights towards +y"""
    H_, S_ = mat("kolf", hexc("5a3a22"), 0.5, tex="wood", uv=2.0, bump=0.3), mat("loop", hexc("26282a"), 0.4, 0.7)
    p = [cyl(0.011, 0.62, (0, 0.035, -0.50), seg=8, m=S_), box((0.035, 0.055, 0.30), (0, 0.015, -0.12), bv=0.006, m=S_), box((0.034, 0.045, 0.34), (0, 0.005, -0.34), bv=0.008, m=H_), box((0.036, 0.10, 0.30), (0, -0.035, 0.18), (0.22, 0, 0), bv=0.012, m=H_), box((0.026, 0.11, 0.05), (0, -0.06, -0.14), bv=0.004, m=S_), box((0.008, 0.02, 0.008), (0, 0.055, -0.79), m=S_)]
    return join(p, "roverbuks")


def molen():
    """octagonal smock mill, one sail broken off"""
    R_ = mat("riet", hexc("5a5040"), 1.0, tex="grass", uv=0.3, bump=0.6)
    B = mat("molensteen", hexc("9a8a7c"), 0.95, tex="z_baksteen", uv=0.5)
    W = mat("molenwit", hexc("b8b2a2"), 0.7)
    Z = ZEIL("8a7f6a")
    p = [lathe([(4.6, 0), (4.3, 3.2), (4.35, 3.3)], 8, B, angle=20), lathe([(4.2, 3.2), (3.3, 7.0), (2.5, 12.0)], 8, R_, angle=20)]
    p += [box((9.6, 9.6, 0.14), (0, 0, 3.35), bv=0.02, m=HOUTD())]
    for i in range(24):
        a = i * P / 12
        k = 4.7 / max(abs(math.cos(a)), abs(math.sin(a)))
        p.append(box((0.07, 0.07, 1.0), (k * math.cos(a), k * math.sin(a), 3.9), m=HOUT()))
    for x, y, l, h in ((0, 4.7, 9.4, 0), (0, -4.7, 9.4, 0), (4.7, 0, 9.4, P / 2), (-4.7, 0, 9.4, P / 2)):
        p.append(place(box((l, 0.06, 0.08), (0, 0, 0), m=HOUT()), (x, y, 4.4), (0, 0, h)))
    cap = sphere(2.9, (0, 0, 12.1), (0.95, 1.2, 0.85), seg=16, rings=10, m=R_)
    p.append(cap)
    p.append(cyl(0.30, 3.2, (0, -3.0, 13.0), "y", seg=10, m=HOUTD()))
    r = sp.rnd(1)
    for k in range(4):
        a = 0.45 + k * P / 2
        L_ = 9.5 if k != 2 else 4.6
        d, n = np.array((math.cos(a), 0, math.sin(a))), np.array((-math.sin(a), 0, math.cos(a)))
        o = np.array((0, -4.6, 13.0))
        p.append(tube([tuple(o), tuple(o + d * L_)], r=0.14, seg=5, n=1, m=W))
        for j in range(int(L_ / 0.55) - 2):
            if r.random() < 0.18:
                continue
            c = o + d * (1.6 + j * 0.55)
            p.append(tube([tuple(c - n * 0.3), tuple(c + n * 1.75)], r=0.035, seg=4, n=1, m=HOUTD()))
        for w in (0.85, 1.75):
            p.append(tube([tuple(o + d * 1.5 + n * w), tuple(o + d * (L_ - 0.4) + n * w)], r=0.035, seg=4, n=1, m=HOUTD()))
        if k in (0, 1):  # rags of the sail
            q = [o + d * 1.6 + n * 0.1 + (0, 0.06, 0), o + d * 1.6 + n * 1.7 + (0, 0.06, 0), o + d * 5.6 + n * 1.2 + (0, 0.10, 0), o + d * 6.4 + n * 0.1 + (0, 0.06, 0)]
            p.append(mesh("zeil", [tuple(v) for v in q], [(0, 1, 2, 3)], Z))
    p.append(box((1.3, 0.12, 2.2), (0, -4.25, 1.1), bv=0.02, m=mat("molendeur", hexc("2a4a34"), 0.7)))
    for a in (0.4, 1.9, 3.6):
        p.append(place(box((0.8, 0.2, 1.0), (0, 0, 0), m=mat("ruitdonker", (0.010, 0.013, 0.017), 0.1)), (3.05 * math.cos(a), 3.05 * math.sin(a), 8.0), (0, 0, a + P / 2)))
    return join(p, "molen")


def waslijn():
    p = [cyl(0.05, 2.1, (s * 2.2, 0, 1.0), seg=8, m=STAM()) for s in (-1, 1)]
    ln = lambda x: 2.0 - 0.16 * (1 - (x / 2.2) ** 2)
    p.append(tube([(x, 0, ln(x)) for x in np.linspace(-2.2, 2.2, 12)], r=0.005, seg=4, n=1, m=TOUW()))
    for i, (x, w, h, c) in enumerate(((-1.6, 0.62, 0.75, "8a3a30"), (-0.8, 0.5, 0.95, "3a4a6a"), (0.0, 0.7, 0.7, "c8c0aa"), (0.85, 0.35, 0.4, "c8c0aa"), (1.5, 0.6, 0.9, "4a5a3a"))):
        V, F = [], []
        for j in range(5):
            for k in range(5):
                u, v = j / 4 - 0.5, k / 4
                V.append((x + u * w * (1 + 0.08 * v), 0.03 * math.sin(j * 2 + i) * v, ln(x) - v * h))
                if j and k:
                    a = j * 5 + k
                    F.append((a, a - 1, a - 6, a - 5))
        p.append(mesh("was", V, F, mat("was_" + c, hexc(c), 0.95, tex="fabric", uv=5, double=True)))
    return join(p, "waslijn")


if __name__ == "__main__":
    reset()
    obs = [toren(), palissade("pal1", 1), palissade("pal2", 2), poort(), poortpaal(), container("cont1", "8a3a2c", "MAERSJ"), container("cont2", "3f5f72"), container("cont3", "6a7048"), tent(), kampvuur(), watertank(), barriere(), zakmuur(), boomstam(), vat_rood(), ram(), roverbuks(), molen(), waslijn()]
    bake_ao(obs, dist=1.0, samples=12, strength=0.85, ground=-0.02)
    export("z_level7", obs)
    if SHOW:
        for i, o in enumerate(obs):
            o.location = ((i % 6) * 9 - 22, (i // 6) * 12, 5.2 if o.name == "toren" else 0)
        mesh("vloer", [(-90, -90, -0.03), (90, -90, -0.03), (90, 90, -0.03), (-90, 90, -0.03)], [(0, 1, 2, 3)], mat("vloer", (0.2, 0.2, 0.19), 0.9))
        shot(f"{OUT}/img/l7a.png", (-4, -20, 13), (0, 12, 1), 70, (1000, 560), 16)
        shot(f"{OUT}/img/l7b.png", (-22, -1.2, 6.9), (-22, 6, 6.2), 75, (1100, 640), 24)
