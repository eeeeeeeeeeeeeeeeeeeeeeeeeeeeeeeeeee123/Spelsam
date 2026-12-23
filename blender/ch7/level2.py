"""Level 2, the Alpine pass: hairpins up a steep mountainside above a deep valley."""
from body import *
from terrain import *

reset()
rr = np.random.default_rng(22)
SUN = json.load(open(OUT + "/sky/alpen.json"))["sun"]
STEP = 2.0

# ---------------------------------------------------------------- the road
SEP, N = 35.0, 7
ends = [(-150, 150), (-165, 128), (-140, 160), (-170, 120), (-150, 150), (-128, 165), (-150, 140)]
pts = []
hair = []
for i in range(N):
    a, b = ends[i]
    x0, x1 = (a, b) if i % 2 == 0 else (b, a)
    y = i * SEP
    xs = np.linspace(x0, x1, 80)
    t = np.linspace(0, 1, 80)
    wob = np.sin(t * np.pi) ** 0.8 * (6.5 * np.sin(t * (7 + i) + i * 1.7) + 3.0 * np.sin(t * 15 + i))
    pts += list(zip(xs, y + wob))
    if i < N - 1:
        s = 1 if i % 2 == 0 else -1
        nx = ends[i + 1][1] if s > 0 else ends[i + 1][0]
        for a_ in np.linspace(0, np.pi, 26)[1:-1]:
            pts.append((x1 + (nx - x1) * a_ / np.pi + s * 21 * np.sin(a_), y + SEP / 2 - SEP / 2 * np.cos(a_)))
p = resample(pts, 1.0)
p[:, 0] = gaussian_filter1d(p[:, 0], 4, mode="nearest")
p[:, 1] = gaussian_filter1d(p[:, 1], 4, mode="nearest")
# run-in and run-out
p = np.vstack([[p[0] - (60 - i, 0) for i in range(60)], p, [p[-1] + (np.sign(p[-1][0] - p[-2][0]) * (i + 1), 0.0022 * i * i) for i in range(110)]])
road = resample(p, STEP)
s = np.arange(len(road)) * STEP
grade = 0.074 + 0.018 * np.sin(s / 90.0)
z = np.concatenate([[0], np.cumsum(grade[:-1] * STEP)])
z = gaussian_filter1d(z, 6, mode="nearest") + 1700 * 0
road = np.column_stack([road, z])
L = s[-1]
print("road", round(L), "m, climbs", round(z[-1]))
# hairpin centres for the level: where the heading turns fast
hd = np.unwrap(np.arctan2(np.gradient(road[:, 1]), np.gradient(road[:, 0])))
curv = np.gradient(hd) / STEP

# ---------------------------------------------------------------- the mountain
G = 3.0
X0, Y0, NX, NY = -450.0, -420.0, 300, 330
gx, gy = X0 + np.arange(NX) * G, Y0 + np.arange(NY) * G
X, Y = np.meshgrid(gx, gy, indexing="ij")
base = np.zeros((NX, NY))
# road heights as a function of y for every column of the grid
for ix, xx in enumerate(gx):
    ys, zs = [], []
    xc = np.clip(xx, -118, 112)
    for i in range(N):
        a = i * SEP
        m = np.abs(road[:, 1] - a) < SEP * 0.5
        q = road[m]
        k = np.argmin(np.abs(q[:, 0] - xc))
        ys.append(q[k, 1])
        zs.append(q[k, 2])
    ys, zs = np.array(ys), np.array(zs)
    o = np.argsort(ys)
    ys, zs = ys[o], zs[o]
    j = np.clip(np.searchsorted(ys, gy) - 1, 0, N - 2)
    t = np.clip((gy - ys[j]) / (ys[j + 1] - ys[j]), 0, 1)
    t = 0.5 + 0.5 * np.sign(2 * t - 1) * np.abs(2 * t - 1) ** 2.0
    h = zs[j] + (zs[j + 1] - zs[j]) * t
    lo = ys[0] - gy
    h = np.where(gy < ys[0], zs[0] - 1.75 * np.minimum(lo, 130) - 0.95 * np.clip(lo - 130, 0, 200) - 0.25 * np.clip(lo - 330, 0, 1e9), h)
    hi_ = gy - ys[-1]
    h = np.where(gy > ys[-1], zs[-1] + 0.95 * np.minimum(hi_, 40) + 0.72 * np.clip(hi_ - 40, 0, 1e9), h)
    base[ix] = h
base = gaussian_filter(base, (3, 0.6))
# beyond the hairpins the slope folds into gullies and ribs
side = np.maximum(sst(150, 330, X), sst(170, 340, -X))
rib = fbm(X / 150, Y / 330, 6, 4, ridged=True) - 0.45
base += side * (rib * 95 + 25 * np.sin(Y / 80))
tree = cKDTree(road[:, :2])
d, k = tree.query(np.stack([X, Y], -1).reshape(-1, 2))
d, k = d.reshape(X.shape), k.reshape(X.shape)
n1 = fbm(X / 34, Y / 34, 6, 2, ridged=True) - 0.42
n2 = fbm(X / 9, Y / 9, 5, 3) - 0.5
free = sst(5, 26, d)
h = base + free * (n1 * 17 + n2 * 4) + sst(40, 140, d) * (fbm(X / 120, Y / 120, 6, 8, ridged=True) - 0.45) * 60
W = 7.6
rz = road[k, 2]
e = sst(W / 2 + 2.6, W / 2 + 8.5, d)
h = (rz - 0.55) * (1 - e) + h * e
save_h = h

# the wide valley around it, coarse
G2 = 30.0
nx2, ny2 = 256, 256
x2, y2 = -3800 + np.arange(nx2) * G2, -5200 + np.arange(ny2) * G2
XX, YY = np.meshgrid(x2, y2, indexing="ij")
m = fbm(XX / 1300 + 3, YY / 1300, 9, 5, ridged=True)
hillz = 620 * np.clip(m - 0.20, 0, 1) ** 1.25
far = -720 + hillz * (0.35 + 0.65 * sst(-900, -2300, YY) + 0.4 * sst(900, 2200, np.abs(XX)))
back = np.clip(YY + 330, 0, 1500)
far = far + back * (0.80 + 0.35 * (m - 0.4)) + sst(0, 400, back) * 260 * (m - 0.35)
near = np.interp(YY.ravel(), gy, h.mean(0)).reshape(XX.shape)
inside = sst(620, 420, np.abs(XX + 5)) * sst(-600, -400, YY) * sst(700, 540, YY)
far = far * (1 - inside) + (np.minimum(near, 400) - 60) * inside
river = np.exp(-(((YY + 1500 + 260 * np.sin(XX / 900)) / 150) ** 2))
far = far * (1 - river) + -760 * river

# ---------------------------------------------------------------- what stands on it
sl = slope(h, G)


def spread(n, ok, seed, smin, smax, sink=0.0):
    r = np.random.default_rng(seed)
    x, y = r.uniform(X0 + 5, -X0 - 5, n), r.uniform(Y0 + 5, Y0 + NY * G - 5, n)
    dd = tree.query(np.stack([x, y], -1))[0]
    zz, ss_ = sample(h, X0, Y0, G, x, y), sample(sl, X0, Y0, G, x, y)
    m_ = ok(x, y, zz, ss_, dd, r.random(n))
    x, y, zz = x[m_], y[m_], zz[m_]
    return items(x, y, zz - sink, r.uniform(0, 6.28, len(x)), r.uniform(smin, smax, len(x)))


clump = lambda x, y, s=60: fbm(np.asarray(x) / s, np.asarray(y) / s, 4, 12)
T = {
    "den1": spread(5200, lambda x, y, z, s, d, q: (d > 8.5) & (s < 1.15) & (q < np.clip(1.15 - (z + 40) / 210, 0.02, 1) * sst(0.38, 0.58, clump(x, y))), 1, 0.55, 1.05, 0.3),
    "den2": spread(4200, lambda x, y, z, s, d, q: (d > 7.5) & (s < 1.25) & (q < np.clip(1.25 - (z + 40) / 230, 0.03, 1) * sst(0.38, 0.55, clump(x, y))), 2, 0.4, 0.95, 0.3),
    "rots1": spread(2600, lambda x, y, z, s, d, q: (d > 6.2) & (d < 150) & (s < 1.5) & (q < 0.35), 3, 0.35, 1.5, 0.1),
    "rots2": spread(2600, lambda x, y, z, s, d, q: (d > 6.2) & (d < 150) & (s < 1.5) & (q < 0.35), 4, 0.3, 1.9, 0.1),
    "struik": spread(4200, lambda x, y, z, s, d, q: (d > 6.0) & (d < 70) & (s < 1.0) & (q < 0.5), 5, 0.35, 0.9, 0.05),
    "gras2": spread(90000, lambda x, y, z, s, d, q: (d > 5.2) & (d < 16) & (s < 1.2), 6, 0.6, 1.25, 0.03),
    "bloem1": spread(9000, lambda x, y, z, s, d, q: (d > 5.2) & (d < 14) & (s < 1.0), 7, 0.7, 1.2, 0.03),
    "bloem2": spread(9000, lambda x, y, z, s, d, q: (d > 5.2) & (d < 14) & (s < 1.0), 8, 0.7, 1.2, 0.03),
}
print({k_: len(v) // 5 for k_, v in T.items()})
save("level2", dict(road=path_json(road, STEP), h=height_json(h, X0, Y0, G, SUN), far=height_json(far, x2[0], y2[0], G2, SUN), items=T))

# ---------------------------------------------------------------- models
RK = mat("rots", (0.95, 0.95, 0.95), 0.95, tex="rock", uv=0.35)
CO = mat("beton", (0.85, 0.84, 0.80), 0.9, tex="concrete", uv=0.5)
ST = mat("staal", hexc("a9adb0"), 0.4, 0.85)
WO = mat("hout", (0.62, 0.46, 0.33), 0.85, tex="wood", uv=0.7)
W_ = mat("wit", hexc("e9e7e1"), 0.5)
RD = mat("rood", hexc("b81a14"), 0.45)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)


def rail():
    """4 m of steel crash barrier along y"""
    prof = [(0.0, 0.42), (0.035, 0.46), (0.035, 0.52), (0.0, 0.565), (0.0, 0.60), (0.035, 0.645), (0.035, 0.705), (0.0, 0.745)]
    v, f = [], []
    for y in (-2.02, 2.02):
        v += [(-x, y, z_) for x, z_ in prof]
    kk = len(prof)
    f = [(i, i + 1, kk + i + 1, kk + i) for i in range(kk - 1)]
    a = mesh("r", v, f, mat("staal_d", hexc("a9adb0"), 0.4, 0.85, double=True))
    ps = [box((0.06, 0.10, 0.95), (0.06, y, 0.28), bv=0.008, m=ST) for y in (-1.0, 1.0)]
    rf = [box((0.004, 0.07, 0.07), (-0.012, 0.0, 0.585), m=mat("reflector", hexc("e8a010"), 0.3, emit=(1, 0.5, 0.05, 0.5)))]
    return join([a] + ps + rf, "vangrail")


def stone():
    o = boulder("paal", mat("paalsteen", (1.05, 1.03, 1.0), 0.9, tex="rock", uv=0.8), 4, (0.22, 0.5, 0.52), 0.03, 260)
    return place(o, (0, 0, 0.18))


def gallery():
    """6 m of avalanche gallery along y: pillars on the valley side (+x), wall on the other"""
    q = [box((0.55, 6.02, 5.6), (-4.75, 0, 2.5), m=CO), box((10.4, 6.02, 0.55), (0.1, 0, 5.35), m=CO), box((0.6, 6.02, 0.5), (4.85, 0, 0.1), m=CO)]
    q.append(box((0.6, 0.75, 5.4), (4.75, 0, 2.6), bv=0.05, m=CO))
    q.append(extrude([(0, 0), (1.2, 0), (0, 1.0)], 0.75, CO, loc=(-4.5, 0, 5.1 - 0.0), rot=(math.pi / 2, 0, 0)))
    q.append(box((0.35, 6.02, 0.55), (5.2, 0, 5.75), m=CO))
    q.append(box((0.12, 1.2, 0.06), (-1.5, 0, 5.05), m=mat("tl", hexc("f4f0e0"), 0.4, emit=(1, 0.9, 0.7, 6))))
    return join(q, "galerij")


def chalet():
    PL = mat("pleister", (0.92, 0.90, 0.85), 0.9, tex="concrete", uv=0.4)
    q = [box((11, 8, 3.0), (0, 0, 1.5), m=PL), box((11.2, 8.2, 2.8), (0, 0, 4.4), m=WO)]
    RF = mat("dak", (0.42, 0.33, 0.28), 0.9, tex="wood", uv=1.2)
    for s_ in (-1, 1):
        q.append(box((13.4, 6.2, 0.22), (0, s_ * 2.55, 7.0), (s_ * -0.47, 0, 0), m=RF))
    q.append(extrude([(-4.1, 0), (4.1, 0), (0, 2.1)], 11.1, WO, loc=(0, 0, 5.75), rot=(math.pi / 2, 0, math.pi / 2)))
    GLw = mat("raam", (0.015, 0.02, 0.024), 0.06)
    for x in (-3.6, -1.2, 1.2, 3.6):
        for z_ in (1.6, 4.5):
            q.append(box((1.0, 0.08, 1.15), (x, -4.10, z_), m=GLw))
            for a in (-1, 1):
                q.append(box((0.38, 0.06, 1.2), (x + a * 0.72, -4.14, z_), m=mat("luik", hexc("2f5a3a"), 0.7)))
            q.append(box((1.1, 0.3, 0.2), (x, -4.25, z_ - 0.75), m=WO))
            for g_ in range(6):
                q.append(sphere(0.10, (x - 0.45 + g_ * 0.18, -4.3, z_ - 0.58), seg=8, rings=5, m=mat("geranium", hexc("c0182a"), 0.7)))
    q.append(box((11.6, 1.2, 0.12), (0, -4.7, 3.05), m=WO))
    for i in range(24):
        q.append(box((0.07, 0.05, 0.9), (-5.6 + i * 0.487, -5.25, 3.55), m=WO))
    q.append(box((11.6, 0.08, 0.1), (0, -5.25, 4.0), m=WO))
    q.append(box((0.9, 0.9, 1.9), (2.6, 1.6, 8.0), m=mat("schoorsteen", (0.6, 0.58, 0.55), 0.9, tex="rock", uv=0.8)))
    q.append(text("GASTHOF PASSHÖHE", 0.7, 0.05, W_, (0, -4.16, 6.35), (math.pi / 2, 0, 0)))
    return join(q, "chalet")


def cow():
    s_ = Sdf(0.05)
    s_.ell((0, 0, 1.02), (0.33, 0.80, 0.36)).ell((0, 0.62, 1.10), (0.26, 0.32, 0.36), k=0.1).ell((0, -0.66, 1.08), (0.29, 0.26, 0.32), k=0.1)
    s_.cap((0, 0.80, 1.25), (0, 1.12, 1.42), 0.19, 0.14, k=0.08).cap((0, 1.12, 1.46), (0, 1.50, 1.26), 0.125, 0.085, k=0.05)
    for x in (-1, 1):
        s_.cap((x * 0.10, 1.14, 1.53), (x * 0.27, 1.12, 1.54), 0.05, 0.035, k=0.02)
        for y, zz in ((0.62, 0.8), (-0.68, 0.85)):
            s_.path([(x * 0.18, y, zz), (x * 0.19, y + 0.03, 0.45), (x * 0.19, y, 0.06)], [0.11, 0.06, 0.055], k=0.05)
    s_.ell((0, -0.42, 0.68), (0.14, 0.17, 0.12), k=0.04)
    o = s_.mesh(0.028, mat("koe", (1, 1, 1), 0.85), "koe", smooth=1)
    decimate(o, 0.35)
    c_ = getco(o)
    n_ = fbm(c_[:, 0] * 1.6 + c_[:, 2], c_[:, 1] * 1.5 + 3, 3, 5)
    pt = np.where(n_[:, None] > 0.5, np.array(hexc("5a3018")), np.array(hexc("e8e2d8")))
    pt = np.where((c_[:, 1] > 1.36)[:, None] | (c_[:, 2] < 0.12)[:, None], np.array(hexc("3a2a22")), pt)
    setcol(o, pt)
    q = [o]
    for x in (-1, 1):
        q.append(tube([(x * 0.07, 1.12, 1.58), (x * 0.17, 1.14, 1.68), (x * 0.15, 1.18, 1.78)], r=[0.022, 0.016, 0.004], seg=6, m=W_))
    q.append(tube([(0, -0.90, 1.22), (0.02, -0.99, 0.95), (0, -0.97, 0.55)], r=[0.03, 0.015, 0.035], seg=6, m=DK))
    q.append(lathe([(0.0, 0.10), (0.05, 0.10), (0.075, -0.06), (0.07, -0.06)], 12, mat("bel", hexc("b8872f"), 0.3, 1.0), loc=(0, 0.98, 0.98)))
    q.append(tube([(-0.17, 0.95, 1.25), (0, 0.98, 1.08), (0.17, 0.95, 1.25)], r=0.02, seg=6, m=mat("halsband", hexc("6a1a12"), 0.7)))
    return join(q, "koe")


def sign(name, draw):
    q = [cyl(0.03, 2.2, (0, 0.03, 1.1), m=ST, seg=8)]
    tri = [(math.cos(a) * 0.52, math.sin(a) * 0.52) for a in (math.pi / 2, math.pi * 7 / 6, math.pi * 11 / 6)]
    q.append(extrude(tri, 0.012, RD, loc=(0, 0, 1.95), rot=(math.pi / 2, 0, 0)))
    q.append(extrude([(x * 0.80, y * 0.80) for x, y in tri], 0.006, W_, loc=(0, -0.008, 1.95), rot=(math.pi / 2, 0, 0)))
    if draw == "bocht":
        q.append(tube([(-0.08, -0.016, 1.76), (-0.08, -0.016, 2.02), (0.02, -0.016, 2.12), (0.10, -0.016, 2.02), (0.10, -0.016, 1.88)], r=0.022, seg=6, n=6, m=DK, flat=0.4, up=(0, 1, 0)))
        q.append(extrude([(-0.06, 0), (0.06, 0), (0, -0.09)], 0.008, DK, loc=(0.10, -0.016, 1.89), rot=(math.pi / 2, 0, 0)))
    else:
        q.append(text(draw, 0.2, 0.004, DK, (0, -0.014, 1.87), (math.pi / 2, 0, 0)))
    return join(q, name)


def arrows():
    """chevron board for the outside of a hairpin (arrow to +x)"""
    q = [box((2.4, 0.04, 0.62), (0, 0, 1.0), bv=0.01, m=W_)]
    for i in range(4):
        x = -0.85 + i * 0.58
        q.append(extrude([(x - 0.16, -0.29), (x + 0.06, -0.29), (x + 0.30, 0), (x + 0.06, 0.29), (x - 0.16, 0.29), (x + 0.08, 0)], 0.01, RD, loc=(0, -0.026, 1.0), rot=(math.pi / 2, 0, 0)))
    for x in (-0.9, 0.9):
        q.append(cyl(0.035, 1.3, (x, 0.05, 0.6), m=ST, seg=8))
    return join(q, "pijlbord")


def summit():
    q = [box((3.4, 0.10, 1.5), (0, 0, 2.2), bv=0.03, m=mat("bruin", hexc("5a3a20"), 0.6)), box((3.2, 0.02, 1.3), (0, -0.05, 2.2), m=mat("bruin2", hexc("6e4a2a"), 0.6)), text("PASSO DEL DIAVOLO", 0.29, 0.012, W_, (0, -0.07, 2.5), (math.pi / 2, 0, 0)), text("2461 m", 0.46, 0.012, W_, (0, -0.07, 1.98), (math.pi / 2, 0, 0))]
    for x in (-1.4, 1.4):
        q.append(cyl(0.07, 3.0, (x, 0.09, 1.4), m=WO, seg=10))
    return join(q, "topbord")


obs = [boulder("rots1", RK, 3, (1.0, 0.75, 0.6)), boulder("rots2", RK, 8, (0.8, 1.0, 0.85)), rail(), stone(), gallery(), chalet(), cow(), sign("bord_bocht", "bocht"), sign("bord_steil", "12%"), arrows(), summit()]
bake_ao(obs, dist=0.8, samples=12, strength=0.85, ground=0.0)
export("level2", obs)
