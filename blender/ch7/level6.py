"""Level 6, motocross: a muddy closed circuit with jumps, whoops and banked corners, plus four rivals."""
from body import *
from terrain import *

reset()
rr = np.random.default_rng(66)
SUN = json.load(open(OUT + "/sky/cross.json"))["sun"]
cp = [(0, 0), (95, -4), (158, 16), (172, 66), (128, 96), (76, 82), (34, 100), (40, 150), (100, 168), (165, 152), (212, 176), (196, 222), (120, 232), (30, 222), (-46, 206), (-70, 152), (-36, 104), (-62, 52), (-52, 10)]
p = spline(np.array([(x * 1.12, y * 1.12, 0) for x, y in cp]), 40, closed=True)
p = np.vstack([p, p[:1]])
p = resample(p[:, :2], 1.0)
for i in (0, 1):
    p[:, i] = gaussian_filter1d(p[:, i], 5, mode="wrap")
LAP = len(p)
s = np.arange(LAP)
base = lambda x, y: 5.0 * (fbm(np.asarray(x) / 130 + 3, np.asarray(y) / 130, 3, 4) - 0.5) * 2
z = gaussian_filter1d(base(p[:, 0], p[:, 1]), 10, mode="wrap")
hd = np.unwrap(np.arctan2(np.gradient(p[:, 1]), np.gradient(p[:, 0])))
k = gaussian_filter1d(np.gradient(hd), 3, mode="wrap")

# straights get obstacles
free = np.abs(gaussian_filter1d(k, 4, mode="wrap")) < 0.016
runs, a = [], None
for i in range(LAP + 1):
    if i < LAP and free[i]:
        a = i if a is None else a
    elif a is not None:
        runs.append((a, i - a))
        a = None
print("lap", LAP, "straights", runs)


def table(x, h, up, top, dn):
    # a kicker with a sharp lip, a flat top and a smooth landing
    return np.where(x < up, h * np.clip(x / up, 0, 1) ** 1.7, h * (1 - sst(up + top, up + top + dn, x)))


jumps = []
kinds = ["table", "whoops", "double", "big", "table", "whoops", "double"]
n = 0
for a, l in runs:
    pos = a + 9
    while l - (pos - a) > 34 and pos < LAP - 24:
        kd = kinds[n % len(kinds)]
        L_ = {"table": 34, "whoops": 38, "double": 36, "big": 44}[kd]
        if l - (pos - a) < L_ + 2:
            kd = "table"
            L_ = 32
            if l - (pos - a) < L_:
                break
        x = s - pos
        if kd == "table":
            z = z + table(x, 1.7, 8, 9, 10)
        elif kd == "big":
            z = z + table(x, 2.7, 11, 12, 15)
        elif kd == "double":
            z = z + np.maximum(table(x, 1.35, 7, 0.8, 5), table(x - 14, 1.35, 7, 0.8, 9))
        else:
            w = sst(0, 5, x) * (1 - sst(31, 36, x))
            z = z + 0.40 * w * (0.5 - 0.5 * np.cos(x * 2 * np.pi / 5.8))
        jumps.append((int(pos), kd, L_))
        pos += L_ + 12
        n += 1
print("jumps", jumps)
bank = np.clip(gaussian_filter1d(k, 3, mode="wrap") * 9.0, -0.42, 0.42)  # > 0: left bend, right side up
lap = np.column_stack([p, z])
road = np.vstack([lap, lap, lap[:140]])

# ---------------------------------------------------------------- land
G = 1.5
x0, y0 = p[:, 0].min() - 75, p[:, 1].min() - 75
nx, ny = int((np.ptp(p[:, 0]) + 150) / G), int((np.ptp(p[:, 1]) + 150) / G)
X, Y = np.meshgrid(x0 + np.arange(nx) * G, y0 + np.arange(ny) * G, indexing="ij")
tr = cKDTree(p)
d, i = tr.query(np.stack([X, Y], -1).reshape(-1, 2))
d, i = d.reshape(X.shape), i.reshape(X.shape)
t = np.stack([np.cos(hd), np.sin(hd)], -1)
sd = (X - p[i, 0]) * t[i, 1] - (Y - p[i, 1]) * t[i, 0]  # right is positive
h = base(X, Y) + 0.5 * (fbm(X / 9, Y / 9, 4, 5) - 0.5)
edge = z[i] + bank[i] * np.clip(sd, -6.5, 6.5) - 0.55
e = sst(5.0, 13.0, d)
h = edge * (1 - e) + h * e + 0.5 * np.exp(-(((d - 9.0) / 1.8) ** 2))
far = sst(28, 80, np.maximum(np.maximum(x0 + 75 - X, X - (x0 + nx * G - 75)), np.maximum(y0 + 75 - Y, Y - (y0 + ny * G - 75))))
print("grid", nx, ny)

mud = []
for _ in range(17):
    q = int(rr.integers(20, LAP - 20))
    if any(-4 < q - a < L_ + 3 for a, _, L_ in jumps):
        continue
    mud.append((q, rr.uniform(-2.6, 2.6)))


def spread(n, ok, seed, a_, b_, sink=0.0, ext=0):
    r = np.random.default_rng(seed)
    x, y = r.uniform(x0 - ext, x0 + nx * G + ext, n), r.uniform(y0 - ext, y0 + ny * G + ext, n)
    dd = tr.query(np.stack([x, y], -1))[0]
    inside = (x > x0 + 2) & (x < x0 + nx * G - 4) & (y > y0 + 2) & (y < y0 + ny * G - 4)
    zz = np.where(inside, sample(h, x0, y0, G, x, y), base(x, y) - 0.4)
    m = ok(dd, r.random(n), x, y)
    x, y, zz = x[m], y[m], zz[m]
    return items(x, y, zz - sink, r.uniform(0, 6.28, len(x)), r.uniform(a_, b_, len(x)))


T = {
    "loof1": spread(1500, lambda d_, q, x, y: (d_ > 26) & (q < 0.30) & (fbm(x / 60, y / 60, 3, 3) > 0.47), 1, 0.7, 1.25, 0.2, 150),
    "loof2": spread(1300, lambda d_, q, x, y: (d_ > 20) & (q < 0.30) & (fbm(x / 60, y / 60, 3, 3) > 0.45), 2, 0.7, 1.25, 0.2, 150),
    "struik": spread(1400, lambda d_, q, x, y: (d_ > 13) & (q < 0.22), 3, 0.6, 1.3, 0.1),
    "gras1": spread(42000, lambda d_, q, x, y: (d_ > 7.4) & (d_ < 24) & (q < 0.34), 4, 0.7, 1.4, 0.03),
    "gras2": spread(26000, lambda d_, q, x, y: (d_ > 7.8) & (d_ < 28) & (q < 0.3), 5, 0.7, 1.4, 0.03),
}
print({a_: len(b_) // 5 for a_, b_ in T.items()})
save("level6", dict(lap=LAP, road=path_json(road, 1.0), bank=[round(float(v), 3) for v in np.concatenate([bank, bank, bank[:140]])], jumps=[[a, kd, L_] for a, kd, L_ in jumps], mud=[[int(a), round(float(b), 2)] for a, b in mud], h=height_json(h, x0, y0, G, SUN), items=T))

# ---------------------------------------------------------------- models
W_ = mat("wit", hexc("e9e7e1"), 0.45)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)
RB = mat("rubber", (0.018, 0.018, 0.019), 0.9)


def bale():
    o = box((1.25, 0.62, 0.58), (0, 0, 0.29), bv=0.07, seg=3, m=mat("stro", hexc("c9a652"), 0.95, tex="wood", uv=2.2))
    subsurf(o, 1)
    jitter(o, 0.025, 9)
    return join([o] + [box((0.025, 0.65, 0.61), (x, 0, 0.29), bv=0.008, m=mat("touw", hexc("d8601c"), 0.8)) for x in (-0.32, 0.32)], "baal")


def tyres():
    out = []
    for i, (x, y, zz) in enumerate(((0, 0, 0), (0, 0, 1), (0, 0, 2), (0.62, 0, 0), (0.62, 0, 1), (-0.62, 0, 0), (-0.62, 0, 1), (-0.62, 0, 2))):
        out.append(lathe([(0.19, -0.09), (0.29, -0.10), (0.315, -0.05), (0.315, 0.05), (0.29, 0.10), (0.19, 0.09), (0.20, 0.0), (0.19, -0.09)], 22, RB if (i % 3) else W_, loc=(x, y + 0.02 * math.sin(i * 3), 0.10 + zz * 0.195)))
    return join(out, "banden")


def arch(name, txt, col):
    m = mat("boog_" + col, hexc(col), 0.5)
    q = [tube([(-7.4, 0, -0.3), (-7.4, 0, 3.6), (-6.2, 0, 5.4), (-3.5, 0, 6.0), (3.5, 0, 6.0), (6.2, 0, 5.4), (7.4, 0, 3.6), (7.4, 0, -0.3)], r=0.62, seg=20, n=7, m=m)]
    q.append(box((8.2, 0.05, 1.0), (0, -0.64, 5.95), m=W_))
    q.append(box((8.2, 0.05, 1.0), (0, 0.64, 5.95), m=W_))
    q.append(text(txt, 0.85, 0.012, mat("zwart", (0.012, 0.012, 0.013), 0.45), (0, -0.675, 5.95), (math.pi / 2, 0, 0)))
    q.append(text(txt, 0.85, 0.012, mat("zwart", (0.012, 0.012, 0.013), 0.45), (0, 0.675, 5.95), (math.pi / 2, 0, math.pi)))
    return join(q, name)


def flag():
    v, f = [], []
    for i in range(9):
        for j in range(4):
            v.append((0.02 + i * 0.13, 0.09 * math.sin(i * 0.9 + j * 0.3) * i / 8, 2.0 + j * 0.24 - 0.03 * i))
    f = [(i * 4 + j, i * 4 + 4 + j, i * 4 + 5 + j, i * 4 + 1 + j) for i in range(8) for j in range(3)]
    return join([cyl(0.02, 2.9, (0, 0, 1.3), seg=8, m=W_), mesh("v", v, f, mat("vlag", hexc("f0b81c"), 0.8, double=True))], "vlag")


def post():
    """stake with tape to the next one, 4 m along y"""
    q = [cyl(0.022, 1.15, (0, 0, 0.5), seg=7, m=mat("paal", hexc("d8601c"), 0.6))]
    p_ = [(0, y, 0.95 - 0.10 * math.sin(math.pi * y / 4)) for y in np.linspace(0, 4, 6)]
    v = [(x, y, zz + o) for x, y, zz in p_ for o in (-0.035, 0.035)]
    q.append(mesh("l", v, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(5)], mat("lint", hexc("e8e4da"), 0.5, double=True)))
    return join(q, "lint")


def tent():
    C_ = mat("tentdoek", hexc("c8281c"), 0.7, double=True)
    q = [mesh("dak", [(-2, -2, 2.3), (2, -2, 2.3), (2, 2, 2.3), (-2, 2, 2.3), (0, 0, 3.4)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], C_, smooth=False)]
    for x in (-1.95, 1.95):
        for y in (-1.95, 1.95):
            q.append(cyl(0.03, 2.3, (x, y, 1.15), seg=8, m=W_))
    q.append(box((3.2, 0.7, 0.9), (0, -1.3, 0.45), m=W_))
    q.append(text("SOEP & BIER", 0.36, 0.01, W_, (0, -2.03, 2.12), (math.pi / 2, 0, 0)))
    return join(q, "tent")


def crossbike(paint):
    """whole motocross bike, wheels on the ground, front towards +y"""
    P_, A_, G_ = mat("lak_" + paint, hexc(paint), 0.35), mat("alu", hexc("a9adb2"), 0.35, 0.95), mat("goud", hexc("b8872f"), 0.3, 1.0)
    q = []
    for y, r in ((0.74, 0.345), (-0.70, 0.33)):
        q.append(lathe([(r * 0.80, -0.045), (r * 0.96, -0.055), (r, -0.035), (r, 0.035), (r * 0.96, 0.055), (r * 0.80, 0.045), (r * 0.78, 0)], 26, RB, loc=(0, y, r), rot=(0, math.pi / 2, 0)))
        for a in range(26):  # knobs
            t_ = a * 2 * math.pi / 26
            q.append(box((0.10, 0.03, 0.035), (0, y + math.cos(t_) * r, r + math.sin(t_) * r), (t_ + math.pi / 2, 0, 0), m=RB))
        for a in range(12):
            t_ = a * math.pi / 6
            q.append(tube([(0.02 * (-1) ** a, y, r), (0, y + math.cos(t_) * r * 0.8, r + math.sin(t_) * r * 0.8)], r=0.0035, seg=4, m=A_, sm=False))
        q.append(cyl(0.05, 0.14, (0, y, r), "x", seg=14, m=A_))
    for x in (-0.10, 0.10):
        q.append(tube([(x, 0.74, 0.345), (x, 0.60, 0.80), (x, 0.50, 1.05)], r=[0.027, 0.03, 0.024], seg=10, m=G_, sm=False))
        q.append(tube([(x * 0.8, -0.70, 0.33), (x * 0.8, -0.20, 0.44)], r=0.03, seg=8, m=A_, sm=False))
        q.append(tube([(x * 0.6, 0.48, 1.0), (x * 1.2, 0.15, 0.62), (x * 1.0, -0.15, 0.40)], r=0.028, seg=8, m=mat("frame", (0.03, 0.03, 0.032), 0.5)))
        q.append(tube([(x * 0.6, 0.46, 0.98), (x * 0.9, -0.1, 0.86), (x * 0.8, -0.72, 0.98)], r=0.022, seg=8, m=mat("frame", (0.03, 0.03, 0.032), 0.5)))
    e_ = Sdf(0.03).ell((0, 0.12, 0.52), (0.13, 0.17, 0.17)).ell((0, 0.20, 0.70), (0.09, 0.09, 0.12)).ell((0.03, -0.02, 0.42), (0.14, 0.16, 0.10)).mesh(0.02, mat("motorblok", hexc("5a5d60"), 0.45, 0.8), "blok")
    decimate(e_, 0.5)
    q.append(e_)
    q.append(tube([(0.05, 0.28, 0.66), (0.14, 0.30, 0.45), (0.15, -0.05, 0.55), (0.16, -0.45, 0.82), (0.16, -0.70, 0.90)], r=[0.022, 0.025, 0.03, 0.05, 0.05], seg=12, n=6, m=A_))
    t_ = Sdf(0.04).ell((0, 0.20, 0.92), (0.13, 0.24, 0.11)).ell((0.11, 0.30, 0.80), (0.05, 0.16, 0.14)).ell((-0.11, 0.30, 0.80), (0.05, 0.16, 0.14)).mesh(0.018, P_, "tank")
    decimate(t_, 0.4)
    q.append(t_)
    q.append(place(sphere(1, seg=18, rings=8, m=DK), (0, -0.30, 0.955), (0.05, 0, 0), (0.11, 0.40, 0.055)))
    for y0_, z0_, y1_, z1_ in ((0.46, 0.93, 1.10, 0.86), (-0.50, 0.98, -1.05, 1.13)):  # fenders
        q.append(place(box((0.17, 1, 0.012), bv=0.005, m=P_), (0, (y0_ + y1_) / 2, (z0_ + z1_) / 2), (math.atan2(z1_ - z0_, y1_ - y0_), 0, 0), (1, math.hypot(y1_ - y0_, z1_ - z0_), 1)))
    q.append(extrude([(-0.11, -0.10), (0.11, -0.10), (0.12, 0.05), (0.09, 0.12), (-0.09, 0.12), (-0.12, 0.05)], 0.012, W_, loc=(0, 0.66, 1.02), rot=(1.25, 0, 0)))
    q.append(tube([(-0.40, 0.36, 1.12), (-0.2, 0.42, 1.14), (0, 0.45, 1.10), (0.2, 0.42, 1.14), (0.40, 0.36, 1.12)], r=0.013, seg=8, m=A_))
    return q


def rival(name, c1, c2, helm, num):
    P = dict(pelvis=(0, -0.30, 1.13), chest=(0, -0.05, 1.45), neck=(0, 0.08, 1.63), shL=(-0.19, 0.04, 1.55), shR=(0.19, 0.04, 1.55), elL=(-0.44, 0.14, 1.36), elR=(0.44, 0.14, 1.36), wrL=(-0.36, 0.31, 1.17), wrR=(0.36, 0.31, 1.17), hipL=(-0.10, -0.28, 1.10), hipR=(0.10, -0.28, 1.10), knL=(-0.22, 0.12, 0.88), knR=(0.22, 0.12, 0.88), anL=(-0.19, -0.10, 0.46), anR=(0.19, -0.10, 0.46))

    def ex(P_):
        nk = P_["neck"] + np.array((0, 0.022, 0.065))
        gm = mat("bril", (0.02, 0.03, 0.05), 0.05, 0.3)
        g_ = place(sphere(1, seg=18, rings=9, m=gm), nk + np.array((0, 0.083, 0.094)), (0, 0, 0), (0.075, 0.032, 0.036))
        hm = mat("helm_" + helm, hexc(helm), 0.25)
        s_ = Sdf(0.02).ell(nk + np.array((0, -0.004, 0.115)), (0.118, 0.138, 0.125)).cap(nk + np.array((0, 0.10, 0.035)), nk + np.array((0, 0.145, 0.045)), 0.055, 0.035)
        s_.sub(nk + np.array((0, 0.13, 0.094)), (0.088, 0.09, 0.040), k=0.01).sub(nk + np.array((0, -0.01, -0.03)), (0.10, 0.10, 0.09), k=0.01)
        a_ = s_.mesh(0.0065, hm, "h")
        decimate(a_, 0.5)
        pk = box((0.19, 0.16, 0.012), nk + np.array((0, 0.155, 0.185)), (0.18, 0, 0), bv=0.005, m=hm)
        nm = text(str(num), 0.26, 0.004, W_, tuple(P_["chest"] + np.array((0, -0.150, 0.03))), (math.pi / 2 - 0.55, 0, 0))
        return [g_, a_, pk, nm] + crossbike(c1)
    return person(name, pose=P, top=c1, legs=c2, shoes="e8e6e0", gloves="1a1a1c", headkw=dict(style="kaal"), extra=ex, tris=16000, fist=True, headrot=(-0.1, 0, 0))


def crowd(name, seed):
    """a row of four people behind the tape, light enough to use many times"""
    r = np.random.default_rng(seed)
    out = []
    for i in range(4):
        up_ = r.random() < 0.55
        P = {}
        if up_:
            P = dict(elL=(-0.31, 0.02, 1.62), wrL=(-0.34, 0.06, 1.90))
            if r.random() < 0.6:
                P.update(elR=(0.31, 0.02, 1.62), wrR=(0.30, 0.08, 1.90))
        fm = bool(r.random() < 0.5)
        o = person("p%d%d" % (seed, i), pose=P, female=fm, scale=r.uniform(0.92, 1.03), top=["a03a2a", "2a5a8c", "d8b02c", "3a6a3a", "8a8a90", "c8603a", "5a3a7a"][int(r.integers(0, 7))], legs=["2a3448", "3a3630", "1e2024"][int(r.integers(0, 3))],
                   skin=["licht", "midden", "donker"][int(r.integers(0, 3))], headkw=dict(style=["kort", "lang", "paard", "kaal"][int(r.integers(1 if fm else 0, 3)) if fm else (0 if r.random() < 0.7 else 3)], hair=["3a2a1c", "8a6234", "1c1814", "8c8a86"][int(r.integers(0, 4))]), fat=r.uniform(0.95, 1.15), tris=2600, res=0.016)
        place(o, (i * 0.72 - 1.1 + r.uniform(-0.1, 0.1), r.uniform(-0.25, 0.25), 0), (0, 0, r.uniform(-0.3, 0.3)))
        out.append(o)
    return join(out, name)


obs = [bale(), tyres(), arch("boog_finish", "FINISH", "d8281c"), arch("boog_bocht", "MODDERBEKER", "e8a81c"), flag(), post(), tent(), rival("rivaal1", "1c4fa8", "1a2a4a", "e8e6e0", 7), rival("rivaal2", "e87a12", "26282c", "e87a12", 23), rival("rivaal3", "2a8a3a", "e8e6e0", "1a1a1c", 88), rival("rivaal4", "e0c01c", "1a1a1c", "c8281c", 41), crowd("publiek1", 1), crowd("publiek2", 5), crowd("publiek3", 9)]
bake_ao(obs, dist=0.5, samples=10, strength=0.85, ground=0.0)
if "-s" in sys.argv:
    for i_, o_ in enumerate(obs):
        o_.location = ((i_ % 5) * 3.2 - 6, (i_ // 5) * 3.5, 0) if i_ not in (2, 3) else (0, 16 + i_ * 4, 0)
        o_.rotation_euler = (0, 0, 2.6 if i_ in (7, 8, 9, 10) else math.pi if i_ > 10 else 0)
    box((80, 80, 0.02), (0, 0, -0.02), m=mat("grond", (0.12, 0.09, 0.06), 0.9))
    shot(OUT + "/l6.png", cam=(1, -7.5, 2.6), look=(1, 3, 1.0), fov=62, res=(1100, 560), spp=16)
    for o_ in obs:
        o_.location, o_.rotation_euler = (0, 0, 0), (0, 0, 0)
export("level6", obs)
