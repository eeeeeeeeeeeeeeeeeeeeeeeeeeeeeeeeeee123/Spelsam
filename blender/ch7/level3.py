"""Level 3, skydiving: plane, fellow jumpers, hands with altimeter, ram-air canopy, drop zone."""
from body import *

reset()
W = mat("wit", hexc("e9e7e1"), 0.45)
AL = mat("romp", hexc("c9ccd0"), 0.45, 0.5)
IN = mat("binnen", hexc("8d9296"), 0.7)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)
YE = mat("geel", hexc("f0b81c"), 0.5)
RD = mat("rood", hexc("c0221a"), 0.45)
SUIT = mat("pak", hexc("b8281e"), 0.75, tex="fabric", uv=22)
GLOVE = mat("handschoen", hexc("17181a"), 0.62, tex="leather", uv=5)


def fus(y):
    """half width, bottom, top of the fuselage at y"""
    ys = [-7.2, -5.5, -3.0, -1.0, 1.6, 2.6, 3.6, 4.4]
    return [float(np.interp(y, ys, q)) for q in ((0.12, 0.42, 0.80, 0.85, 0.85, 0.78, 0.52, 0.30), (0.75, 0.35, 0.02, -0.05, -0.05, 0.05, 0.18, 0.35), (1.35, 1.40, 1.52, 1.62, 1.62, 1.45, 1.10, 0.85))]


DOOR = (-1.75, -0.45, 0.02, 1.38)  # y0, y1, z0, z1 on the left side


def skin(name, off, m, y0, y1, n, door=True):
    v, f = [], []
    ys = sorted(set(list(np.linspace(y0, y1, n)) + [DOOR[0], DOOR[1]]))
    K = 36
    for y in ys:
        w, a, b = fus(y)
        for i in range(K):
            t = i / K * 2 * math.pi
            c, s = math.cos(t), math.sin(t)
            e = 0.62
            v.append(((w + off) * np.sign(c) * abs(c) ** e, y, (a + b) / 2 + ((b - a) / 2 + off) * np.sign(s) * abs(s) ** e))
    for j in range(len(ys) - 1):
        for i in range(K):
            k = (i + 1) % K
            q = (j * K + i, j * K + k, (j + 1) * K + k, (j + 1) * K + i)
            c = np.mean([v[p] for p in q], 0)
            if door and c[0] < -0.5 and DOOR[0] < c[1] < DOOR[1] and DOOR[2] < c[2] < DOOR[3]:
                continue
            f.append(q)
    return mesh(name, v, f, m)


def plane():
    out = [skin("s", 0.0, AL, -7.2, 4.4, 34)]
    # stripes
    for z, c in ((0.62, "1c3f8c"), (0.50, "d8a01c")):
        for s in (-1, 1):
            p = []
            for y in np.linspace(-6.8, 4.2, 30):
                w, a, b = fus(y)
                h = (z - (a + b) / 2) / ((b - a) / 2)
                x = w * math.sqrt(max(0.02, 1 - abs(np.clip(h, -0.97, 0.97)) ** 3.2)) + 0.012
                p.append((s * x, y, z))
            if s < 0:
                p1 = [q for q in p if q[1] < DOOR[0] - 0.05]
                p2 = [q for q in p if q[1] > DOOR[1] + 0.05]
                for q in (p1, p2):
                    out.append(tube(q, r=0.035, seg=6, m=mat("st" + c, hexc(c), 0.4), flat=2.0, sm=False))
            else:
                out.append(tube(p, r=0.035, seg=6, m=mat("st" + c, hexc(c), 0.4), flat=2.0, sm=False))
    # wing, struts, tail
    def wing(span, y, z, c0, c1, th, m, dihed=0.03, name="w", vert=False):
        secs = []
        for u in np.linspace(-1, 1, 15):
            c = c0 + (c1 - c0) * abs(u)
            q = []
            for t in np.linspace(0, 2 * math.pi, 18, endpoint=False):
                a = 0.5 * (1 + math.cos(t))
                q.append((a, th * c * math.sin(t) * (0.35 + 0.9 * a)))
            if vert:
                if u < -0.02:
                    continue
                secs.append([(zz, y - c0 * 0.55 * abs(u) + (a - 0.5) * c, z + u * span) for a, zz in q])
            else:
                secs.append([(u * span, y + (a - 0.5) * c, z + abs(u) * span * dihed + zz) for a, zz in q])
        return loft(secs, m, name)
    out.append(wing(7.8, 0.55, 1.74, 1.75, 1.15, 0.075, W))
    out.append(wing(2.6, -6.7, 1.25, 1.05, 0.7, 0.05, W))
    out.append(wing(2.1, -6.6, 1.2, 1.5, 0.75, 0.05, mat("staart", hexc("1c3f8c"), 0.4), vert=True))
    for s in (-1, 1):
        out.append(tube([(s * 0.84, 0.75, 0.10), (s * 4.2, 0.72, 1.80)], r=0.06, seg=10, m=W, sm=False, flat=0.4))
        out.append(tube([(s * 0.55, 0.3, 0.0), (s * 1.35, 0.25, -0.62)], r=0.045, seg=8, m=AL, sm=False))
        out.append(place(lathe([(0.12, -0.09), (0.25, -0.09), (0.27, 0), (0.25, 0.09), (0.12, 0.09)], 20, DK), (s * 1.42, 0.25, -0.66), (0, math.pi / 2, 0)))
    out.append(place(lathe([(0.0, 0.42), (0.10, 0.32), (0.19, 0.12), (0.22, 0.0)], 20, YE), (0, 4.42, 0.60), (-math.pi / 2, 0, 0)))
    # cockpit windows
    out.append(place(sphere(1, seg=20, rings=10, m=mat("raam", (0.012, 0.016, 0.02), 0.05)), (0, 2.35, 1.18), (0, 0, 0), (0.80, 0.75, 0.42)))
    for s in (-1, 1):
        for y in (0.6, -2.6, -3.5):
            if s < 0 and y == 0.6 or True:
                w, a, b = fus(y)
                out.append(box((0.03, 0.42, 0.34), (s * (w - 0.004), y, 1.05), bv=0.012, m=mat("raam", (0.012, 0.016, 0.02), 0.05)))
    return join(out, "vliegtuig")


def cabin():
    out = [skin("c", -0.045, IN, -4.2, 1.7, 22)]
    fl = mat("vloer", (0.16, 0.165, 0.17), 0.8, tex="fabric", uv=5)
    out.append(box((1.52, 5.9, 0.04), (0, -1.25, 0.05), m=fl))
    for y in np.arange(-4.0, 1.7, 0.55):  # frames
        w, a, b = fus(y)
        p = []
        for t in np.linspace(-0.5, math.pi + 0.5, 30):
            c, s = math.cos(t), math.sin(t)
            q = ((w - 0.05) * np.sign(c) * abs(c) ** 0.62, y, (a + b) / 2 + ((b - a) / 2 - 0.05) * np.sign(s) * abs(s) ** 0.62)
            if q[0] < -0.5 and DOOR[0] < y < DOOR[1] and q[2] < DOOR[3] + 0.05:
                continue
            p.append(q)
        if len(p) > 4:
            out.append(tube(p, r=0.018, seg=6, m=AL, sm=False))
    d = DOOR
    x = -0.835
    out.append(tube([(x, d[0], d[2]), (x, d[0], d[3] - 0.12), (x + 0.02, d[0] + 0.12, d[3]), (x + 0.02, d[1] - 0.12, d[3]), (x, d[1], d[3] - 0.12), (x, d[1], d[2])], r=0.032, seg=8, n=5, m=YE))
    out.append(box((0.10, d[1] - d[0], 0.05), (x, (d[0] + d[1]) / 2, 0.045), bv=0.01, m=YE))
    out.append(tube([(-0.62, -1.9, 1.50), (-0.62, -0.2, 1.50)], r=0.017, seg=8, m=AL, sm=False))
    out.append(box((0.36, 3.6, 0.07), (0.55, -2.2, 0.46), bv=0.02, m=mat("bank", hexc("2f4a6a"), 0.8, tex="fabric", uv=6)))
    for y in (-3.8, -2.2, -0.6):
        out.append(box((0.30, 0.04, 0.42), (0.55, y, 0.24), m=AL))
    for i in range(4):
        out.append(tube([(0.72, -3.4 + i * 0.8, 0.50), (0.5, -3.35 + i * 0.8, 0.52), (0.42, -3.3 + i * 0.8, 0.36)], r=0.022, seg=6, m=YE, flat=0.3))
    out.append(box((0.06, 0.16, 0.26), (-0.70, -0.30, 1.24), bv=0.015, m=DK))
    out.append(text("SPRINGDEUR", 0.075, 0.003, W, (-0.745, -1.1, 1.455), (math.pi / 2 - 0.5, 0, math.pi / 2)))
    o = join(out, "cabine")
    ls = []
    for n, z, c in (("sein_rood", 1.30, "4a0806"), ("sein_groen", 1.18, "063a10")):
        q = sphere(0.035, seg=14, rings=8, m=mat(n, hexc(c), 0.3))
        q.name = n
        q.location = (-0.665, -0.30, z)
        q.parent = o
        ls.append(q)
    return [o] + ls


def pack(P):
    b = box((0.30, 0.17, 0.52), P["chest"] + np.array((0, -0.18, 0.02)), bv=0.06, seg=3, m=mat("rugzak", (0.03, 0.03, 0.035), 0.75, tex="fabric", uv=6))
    s = []
    for x in (-1, 1):
        s.append(tube([(x * 0.11, -0.10, 1.50), (x * 0.12, 0.09, 1.44), (x * 0.12, 0.135, 1.25), (x * 0.14, 0.12, 1.02), (x * 0.17, 0.0, 0.93)], r=0.022, seg=6, n=5, m=mat("harnas", (0.015, 0.015, 0.017), 0.8), flat=0.35))
    s.append(tube([(-0.12, 0.137, 1.27), (0.12, 0.137, 1.27)], r=0.02, seg=6, m=mat("harnas", (0.015, 0.015, 0.017), 0.8), flat=0.35, sm=False))
    return [b] + s


def goggles(P):
    g = place(sphere(1, seg=20, rings=10, m=mat("bril", (0.02, 0.03, 0.05), 0.05, 0.3)), P["neck"] + np.array((0, 0.022 + 0.080, 0.065 + 0.096)), (0, 0, 0), (0.062, 0.030, 0.030))
    return pack(P) + [g]


SPREAD = dict(elL=(-0.44, 0.06, 1.44), wrL=(-0.52, 0.10, 1.70), elR=(0.44, 0.06, 1.44), wrR=(0.52, 0.10, 1.70), knL=(-0.24, -0.02, 0.53), knR=(0.24, -0.02, 0.53), anL=(-0.30, -0.36, 0.28), anR=(0.30, -0.36, 0.28))
j1 = person("springer1", pose=SPREAD, top="1c5fb0", legs="1c5fb0", gloves="1a1a1c", headkw=dict(style="kaal"), helm="e8e6e0", extra=goggles, tris=11000, headrot=(0.5, 0, 0))
j2 = person("springer2", pose=SPREAD, top="e07a18", legs="26282c", gloves="1a1a1c", female=True, headkw=dict(style="paard", hair="5a3a20"), helm="f0b81c", extra=goggles, tris=11000, headrot=(0.5, 0, 0))
ins = person("instructeur3", pose=dict(pelvis=(0, -0.05, 0.72), chest=(0, 0.05, 1.04), neck=(0, 0.08, 1.24), shL=(-0.185, 0.07, 1.17), shR=(0.185, 0.07, 1.17), elL=(-0.36, 0.05, 1.02), wrL=(-0.52, 0.12, 1.24), elR=(0.30, 0.20, 0.95), wrR=(0.22, 0.42, 1.06), hipL=(-0.1, -0.05, 0.70), hipR=(0.1, -0.05, 0.70), knL=(-0.16, 0.22, 0.42), knR=(0.16, 0.22, 0.42), anL=(-0.15, 0.0, 0.09), anR=(0.15, 0.0, 0.09)),
              top="26282c", legs="26282c", gloves="1a1a1c", headkw=dict(style="kaal", beard="3a2a20"), helm="1a1a1c", tris=13000, fist=True, split=("armR",))

# ---------------------------------------------------------------- your own arms
hr = hand("arm_rechts", curl=(14, 16, 12), spread=9, thumb=((-0.75, 0.6, -0.1), (-0.45, 0.85, -0.1), (-0.25, 0.95, -0.05)), m=GLOVE, m2=mat("manchet", hexc("26282b"), 0.75, tex="fabric", uv=22), arm=SUIT, armlen=0.5, tris=6500)
hl = mirror_x(hr, "arm_links0")


def altimeter():
    p = [cyl(0.047, 0.024, seg=40, bv=0.005, m=DK), cyl(0.0425, 0.002, (0, 0, 0.0125), seg=40, m=W)]
    # red and yellow arcs, figures 0..4 (thousands of metres)
    for a0, a1, c in ((0.0, 0.9, RD), (0.9, 1.5, YE)):
        t = np.linspace(a0, a1, 14) / 4.5 * 2 * math.pi
        v = [(math.sin(a) * r, math.cos(a) * r, 0.0140) for r in (0.029, 0.041) for a in t]
        k = len(t)
        p.append(recalc(mesh("arc", v, [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], c, smooth=False)))
    for i in range(45):
        a = i / 45 * 2 * math.pi
        big = i % 10 == 0
        p.append(box((0.0022 if big else 0.001, 0.008 if big else 0.004, 0.0006), (math.sin(a) * 0.0375, math.cos(a) * 0.0375, 0.0146), (0, 0, -a), m=DK))
        if big:
            p.append(text(str(i // 10), 0.014, 0.0006, DK, (math.sin(a) * 0.0265, math.cos(a) * 0.0265, 0.0146)))
    p.append(lathe([(0.043, 0.011), (0.048, 0.010), (0.049, 0.016), (0.044, 0.018), (0.043, 0.011)], 40, DK))
    p.append(tube([(-0.043, 0, -0.01), (-0.05, 0, -0.035), (0, 0, -0.085), (0.05, 0, -0.035), (0.043, 0, -0.01)], r=0.012, seg=8, n=6, m=DK, flat=0.3, up=(0, 1, 0)))
    n = extrude([(-0.0016, -0.010), (0.0016, -0.010), (0.0005, 0.036), (-0.0005, 0.036)], 0.001, RD)
    n.data.transform(Matrix.Translation((0, 0, 0.0158)))
    n.name = "alt_naald"
    return join(p, "hoogtemeter"), n


al, nd = altimeter()
# on the back of the left wrist
al.location = (0.0, -0.075, 0.046)
nd.parent = al
al.parent = hl
hl.name = "arm_links"

# hands on the steering toggles
hg = hand("stuurhand_rechts", curl=(75, 85, 55), m=GLOVE, m2=mat("manchet", hexc("26282b"), 0.75, tex="fabric", uv=22), arm=SUIT, armlen=0.5, tris=6000)
tg = [cyl(0.014, 0.125, (0, 0.040, -0.036), "x", m=YE, bv=0.003), tube([(-0.062, 0.040, -0.036), (-0.03, 0.10, -0.03), (0, 0.16, -0.03), (0.03, 0.10, -0.03), (0.062, 0.040, -0.036)], r=0.006, seg=6, m=YE, n=5)]
hg = join([hg] + tg, "stuurhand_rechts")
hg2 = mirror_x(hg, "stuurhand_links")
lg = Sdf(0.03)
for x in (-1, 1):
    lg.cap((x * 0.10, 0, 0.0), (x * 0.13, 0.12, -0.42), 0.085, 0.063, k=0.02).cap((x * 0.13, 0.12, -0.42), (x * 0.13, 0.06, -0.86), 0.062, 0.050, k=0.02)
legs = lg.mesh(0.010, SUIT, "b", noise=folds([(-0.13, 0.12, -0.42), (0.13, 0.12, -0.42)], 0.007))
decimate(legs, 0.35)
sh = Sdf(0.02)
for x in (-1, 1):
    sh.cap((x * 0.13, 0.04, -0.93), (x * 0.14, 0.21, -0.98), 0.047, 0.038).cap((x * 0.13, 0.05, -0.86), (x * 0.13, 0.05, -0.93), 0.05, 0.05)
sh = sh.mesh(0.008, mat("schoen", (0.75, 0.75, 0.72), 0.6), "sh")
decimate(sh, 0.5)
legs = join([legs, sh], "benen")


def canopy(name, cols, lines=True):
    """nine-cell ram-air canopy, 6.4 m above the harness (origin), flying towards +y"""
    C = [mat("doek_" + c, hexc(c), 0.75, double=True, tex="fabric", uv=3) for c in cols]
    R, zc = 7.4, 6.6 - 7.4
    nu, nv = 9 * 6, 16
    v, f, mi = [], [], []
    us = np.linspace(-1, 1, nu + 1)
    for u in us:
        th = u * 0.60
        b = abs(math.sin((u + 1) / 2 * 9 * math.pi)) ** 0.7
        ch = 3.5 * (1 - 0.22 * u * u)
        for j in range(nv + 1):  # around the profile: nose, top, tail, bottom
            t = j / nv
            if t < 0.56:
                q = t / 0.56
                a = q
                h = 0.44 * (math.sqrt(q) * 1.35 * (1 - q) + 0.10 * q * (1 - q)) + 0.075 * b * math.sin(math.pi * min(1, q * 1.1 + 0.05))
            else:
                q = (t - 0.56) / 0.44
                a = 1 - q * 0.94
                h = -0.05 * b * math.sin(q * math.pi) - 0.03
            r = R + h * 1.0
            v.append((r * math.sin(th), 1.35 - a * ch, zc + r * math.cos(th) - a * 0.42))
    k = nv + 1
    for i in range(nu):
        for j in range(nv):
            f.append((i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1))
            cell = i // 6
            mi.append(0 if cell in (0, 8, 4) else 1 if cell in (1, 3, 5, 7) else 2)
    o = mesh(name, v, f, C[0])
    for m_ in C[1:]:
        o.data.materials.append(m_)
    o.data.polygons.foreach_set("material_index", mi)
    parts = [o]
    if lines:
        LN = mat("lijn", (0.75, 0.75, 0.72), 0.6)
        BK = mat("harnas", (0.015, 0.015, 0.017), 0.8)
        for s in (-1, 1):
            for row, (yy, za) in enumerate(((1.0, 0.0), (0.1, 0.0), (-0.8, 0.0), (-1.7, 0.0))):
                rs = np.array((s * (0.20 + 0.02 * row), 0.10 - 0.06 * row, 0.95))
                for c in range(5):
                    u = s * (0.02 + c * 0.235)
                    th = u * 0.60
                    p = np.array((R * math.sin(th), yy * (1 - 0.15 * u * u), zc + R * math.cos(th) - 0.05 - (1.35 - yy) / 3.5 * 0.42))
                    parts.append(tube([rs, p], r=0.0042, seg=3, m=LN, sm=False, caps=False))
            for row in range(2):
                parts.append(tube([(s * 0.16, 0.03, 0.05), (s * 0.18, 0.06 - row * 0.1, 0.5), (s * (0.20 + 0.04 * row), 0.10 - 0.12 * row, 0.97)], r=0.02, seg=6, n=4, m=BK, flat=0.25))
        sl = box((0.62, 0.42, 0.01), (0, 0.0, 1.35), m=C[0])
        parts.append(sl)
    return join(parts, name)


can = canopy("scherm", ("d8261c", "f2efe6", "1c4f9c"))
c2 = canopy("scherm2", ("f0a81c", "1f7a4a", "f2efe6"), False)

# ---------------------------------------------------------------- drop zone


def target():
    out = []
    for i, (r, c) in enumerate(((14, "e8e6e0"), (10.5, "d8261c"), (7, "e8e6e0"), (3.6, "d8261c"), (1.0, "f0c01c"))):
        out.append(cyl(r, 0.05, (0, 0, 0.03 + i * 0.012), seg=48, m=mat("doel_" + c, hexc(c), 0.8, tex="fabric", uv=2)))
    return join(out, "doel")


def hangar():
    G_ = mat("golfplaat", hexc("8fa0a8"), 0.5, 0.4)
    p = []
    arc = [(math.cos(a) * 11, math.sin(a) * 7.5) for a in np.linspace(0, math.pi, 25)]
    v, f = [], []
    for i in range(41):
        y = -11 + i * 0.55
        for x, z in arc:
            k = 1 + 0.012 * (i % 2)
            v.append((x * k, y, z * k))
    for i in range(40):
        for j in range(24):
            f.append((i * 25 + j, i * 25 + j + 1, (i + 1) * 25 + j + 1, (i + 1) * 25 + j))
    p.append(mesh("h", v, f, mat("golfplaat_d", hexc("8fa0a8"), 0.5, 0.4, double=True), smooth=False))
    for y in (-10.6, 10.9):
        p.append(extrude(arc, 0.15, G_, loc=(0, y, 0), rot=(math.pi / 2, 0, 0)))
    p.append(box((13, 0.2, 5.2), (0, -10.75, 2.6), m=DK))
    p.append(box((6.0, 0.14, 5.0), (-3.2, -10.95, 2.5), m=mat("deur_h", hexc("6a7a84"), 0.5, 0.3)))
    p.append(text("PARACENTRUM", 1.25, 0.06, W, (0, -10.86, 6.0), (math.pi / 2, 0, 0)))
    return join(p, "hangar")


def sock():
    p = [cyl(0.05, 5.5, (0, 0, 2.75), m=W, seg=10)]
    for i in range(5):
        r0, r1 = 0.42 - i * 0.055, 0.42 - (i + 1) * 0.055
        p.append(place(lathe([(r0, 0), (r1, 0.62)], 18, mat("zak%d" % (i % 2), hexc("f0601c" if i % 2 == 0 else "f2efe6"), 0.8, double=True)), (0.1 + i * 0.6, 0, 5.35 - i * 0.07), (0, math.pi / 2 + 0.11, 0)))
    return join(p, "windzak")


def house(name, w, l, h, wall, roof, farm=False):
    B, R_ = mat("steen_" + wall, hexc(wall), 0.9), mat("pan_" + roof, hexc(roof), 0.85)
    p = [box((w, l, h), (0, 0, h / 2), m=B)]
    g = w * 0.42
    p.append(extrude([(-w / 2, 0), (w / 2, 0), (0, g)], l - 0.02, B, loc=(0, 0, h), rot=(math.pi / 2, 0, 0)))
    a = math.atan2(g, w / 2)
    L = math.hypot(g, w / 2) + 0.35
    for s in (-1, 1):
        p.append(box((L, l + 0.6, 0.16), (s * (w / 4 + 0.10), 0, h + g / 2 + 0.02), (0, s * a, 0), m=R_))
    wn = mat("raam", (0.012, 0.016, 0.02), 0.05)
    for s in (-1, 1):
        for x in (-w * 0.25, w * 0.25):
            p.append(box((1.3, 0.1, 1.3), (x, s * l / 2, 1.6), m=wn))
            p.append(box((1.5, 0.12, 0.1), (x, s * (l / 2 + 0.02), 2.3), m=W))
        for y in np.arange(-l / 2 + 2, l / 2 - 1, 3.2):
            p.append(box((0.1, 1.3, 1.2), (s * w / 2, y, 1.6), m=wn))
    p.append(box((1.0, 0.12, 2.1), (0, -l / 2, 1.05), m=mat("deur_" + wall, hexc("1f4a3a"), 0.5)))
    p.append(box((0.7, 0.7, 1.4), (w * 0.12, l * 0.25, h + g * 0.95), m=B))
    return join(p, name)


k1 = person("fan1", split=("armR", "armL"), headkw=dict(style="kort", hair="2a2018"), top="2f6a4a", legs="2a3448", tris=9000, pose=dict(elL=(-0.30, 0.0, 1.66), wrL=(-0.36, 0.02, 1.92), elR=(0.30, 0.0, 1.66), wrR=(0.36, 0.02, 1.92)))
k2 = person("fan2", split=("armR",), female=True, scale=0.95, headkw=dict(style="lang", hair="a87a3a"), top="c0407a", legs="2a3448", tris=9000, pose=dict(elR=(0.30, 0.0, 1.66), wrR=(0.36, 0.02, 1.92)))

cb = cabin()
obs = [plane()] + cb + [j1, j2, ins, hr, hl, al, nd, hg, hg2, legs, can, c2, target(), hangar(), sock(), house("huis", 8.5, 11, 3.4, "a86a4a", "8a3f28"), house("huis2", 8.5, 11, 3.4, "d8d2c6", "4a4a4e"), house("boerderij", 17, 38, 4.5, "8a4a34", "7a4630", True), k1, k2]
ao = [o for o in obs if o.type == "MESH" and o.name not in ("scherm", "scherm2", "alt_naald")] + [c for o in (ins, k1, k2) for c in o.children]
bake_ao(ao, dist=0.7, samples=12, strength=0.8)
if "-s" in sys.argv:
    home = {o.name: o.location.copy() for o in obs}
    for n_ in ("hangar", "huis", "huis2", "boerderij", "doel", "windzak"):
        bpy.data.objects[n_].location = (0, 300, 0)
    can.location = (14, 0, 0)
    j1.location, j2.location = (3.5, -4, 0), (5, -4, 0)
    hr.location, hl.location = (2.6, -5.6, 1.4), (2.2, -5.6, 1.4)
    shot(OUT + "/l3a.png", cam=(4, -13, 3.0), look=(5, 0, 2.6), fov=70, res=(1000, 560), spp=16)
    hr.location, hl.location = (400, 0, 0), (400, 0, 0)
    ins.location = (-0.35, 0.05, 0.06)
    ins.rotation_euler = (0, 0, 2.4)
    shot(OUT + "/l3b.png", cam=(0.45, -1.35, 1.25), look=(-1.2, -0.9, 0.85), fov=80, res=(1000, 560), spp=24)
    ins.rotation_euler = (0, 0, 0)
    for o in obs:
        o.location = home[o.name]
for o in obs:
    o.hide_set(False)
export("level3", list({o.name: o for o in obs + [c for o in obs for c in o.children]}.values()))
