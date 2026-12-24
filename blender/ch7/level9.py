"""Level 9, Kilimanjaro: scree path, ice wall, crevasse with a ladder, storm ridge and the summit."""
from body import *
from terrain import *

reset()
rr = np.random.default_rng(99)
SUN = json.load(open(OUT + "/sky/kili.json"))["sun"]
TURN = math.radians(145)  # the game turns this sky so that the sun rises in front of you, on the open side
SUN = [SUN[0] * math.cos(TURN) - SUN[1] * math.sin(TURN), SUN[0] * math.sin(TURN) + SUN[1] * math.cos(TURN), SUN[2]]
STEP = 1.0
# ---------------------------------------------------------------- the route: lower part, wall, upper part
W1 = 170  # foot of the ice wall
HW = 13.0  # its height
CR = 60  # crevasse, metres after the wall
L2 = 330
s1 = np.arange(0, W1 + 1, STEP)
s2 = np.arange(0, L2 + 60, STEP)
k1 = 0.012 * np.sin(s1 / 17.0) + 0.009 * np.sin(s1 / 9.0 + 1)
k1 *= sst(W1, W1 - 30, s1)
h1 = math.pi / 2 + np.cumsum(k1)
h1 -= (h1 - math.pi / 2) * sst(W1 - 40, W1 - 8, s1)
p1 = np.stack([np.cumsum(np.cos(h1)), np.cumsum(np.sin(h1))], -1)
z1 = np.cumsum(0.27 + 0.06 * np.sin(s1 / 13.0)) * STEP * sst(-10, 10, s1)
z1 = z1 - z1[0]
top = p1[-1] + (0, 3.2)
k2 = 0.013 * np.sin(s2 / 21.0 + 0.6) * sst(CR + 14, CR + 45, s2) * sst(L2, L2 - 40, s2)
h2 = math.pi / 2 + np.cumsum(k2)
p2 = np.stack([np.cumsum(np.cos(h2)), np.cumsum(np.sin(h2))], -1) + top
g2 = 0.05 + 0.20 * sst(CR + 12, CR + 50, s2) * sst(L2 - 10, L2 - 60, s2)
z2 = z1[-1] + HW + np.cumsum(g2) * STEP
low, up = np.column_stack([p1, z1]), np.column_stack([p2, z2])
print("heights", z1[-1].round(1), z2[0].round(1), z2[L2].round(1))

G = 1.5
allp = np.vstack([low, up])
x0, y0 = allp[:, 0].min() - 130, -70.0
nx, ny = int((np.ptp(allp[:, 0]) + 260) / G), int((allp[:, 1].max() + 130) / G)
X, Y = np.meshgrid(x0 + np.arange(nx) * G, y0 + np.arange(ny) * G, indexing="ij")
tr = cKDTree(allp[:, :2])
d, k = tr.query(np.stack([X, Y], -1).reshape(-1, 2))
d, k = d.reshape(X.shape), k.reshape(X.shape)
zp = allp[k, 2]
n = fbm(X / 26, Y / 26, 7, 4, ridged=True)
nf = fbm(X / 6, Y / 6, 5, 5) - 0.5
yw = p1[-1][1]
ridge = Y > yw + CR + 26  # storm ridge: it drops away on both sides
sd = X - np.interp(Y, allp[:, 1], allp[:, 0])
h = zp + sst(1.8, 14, d) * ((n - 0.42) * 10 + nf * 2.6)
h += np.where(ridge, 0, sst(10, 60, sd) * 26 - sst(12, 70, -sd) * 34)
rg = sst(yw + CR + 14, yw + CR + 40, Y)
h = h * (1 - rg) + rg * (zp + sst(1.8, 9, d) * nf * 1.6 - 1.9 * np.maximum(0, d - 2.6) ** 1.12 * 0.62 + (n - 0.4) * 5 * sst(6, 30, d))
sm = sst(yw + L2 - 26, yw + L2 - 6, Y)  # the summit is a broad flat top
h = h * (1 - sm) + sm * (zp - 0.25 + nf * 0.5 - 0.02 * np.maximum(0, d - 14) ** 1.6)
# the cliff itself: everything below y = yw+1.4 belongs to the lower level
foot = z1[-1]
cl = sst(yw + 0.6, yw + 2.4, Y)
under = np.where(Y < yw + 1.5, 1.0, 0.0)
wallzone = sst(55, 25, np.abs(X - p1[-1][0]))
bl = foot + (n - 0.42) * 6 * sst(4, 20, np.abs(X - p1[-1][0]))
tp = foot + HW + (n - 0.42) * 5 * sst(4, 20, np.abs(X - p1[-1][0]))
near = sst(9, 3, np.abs(Y - yw - 1.5)) * wallzone
h = h * (1 - near) + (bl * (1 - cl) + tp * cl) * near
# crevasse
yc = yw + 3.2 + CR + 2.8 * np.sin(X / 13) + 1.2 * np.sin(X / 5)
yc0 = yw + 3.2 + CR + 2.8 * math.sin(up[CR][0] / 13) + 1.2 * math.sin(up[CR][0] / 5)
cw = 3.1 + 0.9 * np.sin(X / 9 + 1)
cw0 = 3.1 + 0.9 * math.sin(up[CR][0] / 9 + 1)
cr_ = sst(cw + 0.7, cw - 0.5, np.abs(Y - yc)) * sst(75, 50, np.abs(X - up[CR][0]))
h -= cr_ * (24 + 6 * n)
print("crevasse at", yc0 - (yw + 3.2), "half width", cw0)
sl = slope(h, G)
sp = np.zeros((nx, ny, 4))
snow = sst(yw - 46, yw - 6, Y + (n - 0.42) * 40 + nf * 14) * (1 - 0.85 * sst(1.0, 1.7, sl) * (1 - cr_))
ice = np.clip(cr_ * sst(0.05, 0.4, cr_) + near * sst(1.2, 2.2, sl), 0, 1)
rock = sst(0.75, 1.25, sl) * (1 - ice)
sp[..., 0] = np.clip(1 - snow - rock, 0, 1) * (1 - ice)
sp[..., 1] = rock * (1 - snow * 0.7) * (1 - ice)
sp[..., 2] = np.clip(snow, 0, 1) * (1 - ice)
sp[..., 3] = ice


def spread(n_, ok, seed, a_, b_, sink=0.05):
    r = np.random.default_rng(seed)
    x, y = r.uniform(x0 + 5, x0 + nx * G - 6, n_), r.uniform(y0 + 5, y0 + ny * G - 6, n_)
    dd = tr.query(np.stack([x, y], -1))[0]
    zz, ss_ = sample(h, x0, y0, G, x, y), sample(sl, x0, y0, G, x, y)
    m = ok(dd, ss_, r.random(n_), x, y)
    x, y, zz = x[m], y[m], zz[m]
    return items(x, y, zz - sink, r.uniform(0, 6.28, len(x)), r.uniform(a_, b_, len(x)))


T = {
    "lava1": spread(5200, lambda d_, s_, q, x, y: (d_ > 1.9) & (s_ < 1.4) & (y < yw - 12) & (q < 0.5), 1, 0.25, 1.9, 0.15),
    "lava2": spread(5200, lambda d_, s_, q, x, y: (d_ > 1.9) & (s_ < 1.4) & (y < yw - 12) & (q < 0.5), 2, 0.2, 2.2, 0.15),
    "lava3": spread(700, lambda d_, s_, q, x, y: (d_ > 2.6) & (s_ < 1.4) & (y > yw + 90) & (q < 0.35), 3, 0.3, 1.5, 0.3),
    "gletsjer1": [], "gletsjer2": [],
}
r = np.random.default_rng(5)
for nm, seed in (("gletsjer1", 1), ("gletsjer2", 2)):
    q = []
    for i in range(11):
        sgn = 1 if r.random() < 0.72 else -1
        x, y = up[0][0] + sgn * r.uniform(17, 62), yw + r.uniform(14, 230)
        dd = tr.query([(x, y)])[0][0]
        if dd < 15 or abs(y - yw - 3.2 - CR) < 12:
            continue
        q += items([x], [y], [float(sample(h, x0, y0, G, [x], [y])[0]) - 0.8], [r.uniform(0, 6.28)], [r.uniform(0.7, 1.4)])
    T[nm] = q
print({a_: len(b_) // 5 for a_, b_ in T.items()}, "grid", nx, ny)
save("level9", dict(low=path_json(low, STEP), up=path_json(up, STEP), wall=dict(x=float(p1[-1][0]), z=float(-(yw + 1.2)), y=float(foot), h=HW), crev=dict(s=float(yc0 - (yw + 3.2)), w=float(cw0)), top=L2, h=height_json(h, x0, y0, G, SUN, sp), items=T))

# ---------------------------------------------------------------- models
LV = mat("lava", (0.50, 0.44, 0.40), 0.95, tex="rock", uv=0.6)
IC = mat("ijs", (0.92, 0.97, 1.0), 0.28, tex="ice", uv=0.30)
AL = mat("alu", hexc("b9bcc0"), 0.35, 0.9)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)
W_ = mat("wit", hexc("e9e7e1"), 0.45)
WO = mat("hout", (0.55, 0.42, 0.30), 0.85, tex="wood", uv=0.7)
OR = mat("oranje", hexc("e8641c"), 0.6)
MIT = mat("want", hexc("1c1e22"), 0.7, tex="leather", uv=5)
JCK = mat("donsjas", hexc("d84a1c"), 0.55, tex="fabric", uv=22)


def icewall(name, w, hh, dp, seed, res=0.22, tris=9000):
    """fluted vertical ice, front towards -y"""
    def post(D, P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]
        fl = 0.55 * np.abs(np.sin(x * 1.15 + 1.6 * fbm(x * 0.4 + seed, z * 0.10, 3, seed))) + 0.8 * (fbm(x * 0.8, z * 0.14 + y * 0.2, 4, seed + 3) - 0.5) + 0.22 * (fbm(x * 3, z * 0.8 + y, 3, seed + 5) - 0.5)
        top_ = hh + 0.8 * (fbm(x * 0.5, y * 0.5, 3, seed + 7) - 0.5)
        d = np.maximum(np.maximum(np.abs(x) - w / 2 + 0.6 * np.sin(z * 0.7), np.abs(y) - dp / 2 - fl * 0.8 + 0.10 * np.maximum(0, z - hh * 0.8)), np.maximum(z - top_, -z - 1.5))
        return d * 0.6

    s = Sdf().ell((0, 0, hh / 2), (w / 2 + 2, dp / 2 + 2, hh / 2 + 2))
    s.parts = [("cap", np.array((-w / 2 - 1, 0, hh / 2.0)), np.array((w / 2 + 1, 0, hh / 2.0)), max(dp / 2 + 1.6, hh / 2 + 2), max(dp / 2 + 1.6, hh / 2 + 2), None, None)]
    lo, hi = np.array((-w / 2 - 1.5, -dp / 2 - 1.8, -1.8)), np.array((w / 2 + 1.5, dp / 2 + 1.8, hh + 1.2))
    from skimage.measure import marching_cubes

    ax = [np.arange(lo[i], hi[i], res) for i in range(3)]
    P = np.stack(np.meshgrid(*ax, indexing="ij"), -1)
    v, f, _, _ = marching_cubes(post(None, P), 0.0, spacing=(res,) * 3)
    o = recalc(mesh(name, v + lo, f[:, ::-1], IC))
    decimate(o, min(1, tris / len(o.data.polygons)))
    boxuv(o)
    return o


def icicles():
    r_ = np.random.default_rng(4)
    p = []
    for i in range(60):
        l = r_.uniform(0.25, 1.5) * (0.5 + 0.5 * math.sin(i * 0.7) ** 2)
        p.append(lathe([(0.0, -l), (0.018, -l * 0.6), (0.05, -l * 0.15), (0.075, 0.05)], 8, IC, loc=(-7 + i * 0.235 + r_.normal(0, 0.05), r_.normal(0, 0.08), 0)))
    return join(p, "ijspegels")


def ladder():
    """7.4 m along y, with rope hand lines"""
    p = []
    for x in (-0.21, 0.21):
        p.append(box((0.03, 8.4, 0.075), (x, 0, 0), bv=0.006, m=AL))
    for i in range(27):
        p.append(cyl(0.016, 0.42, (0, -4.05 + i * 0.311, 0), "x", seg=10, m=AL))
    for x in (-0.62, 0.62):
        p.append(tube([(x, -4.6, 1.0), (x * 0.95, -2, 0.90), (x * 0.92, 0, 0.86), (x * 0.95, 2, 0.90), (x, 4.6, 1.0)], r=0.011, seg=6, n=7, m=OR))
        for y in (-4.6, 4.6):
            p.append(cyl(0.022, 1.5, (x, y, 0.45), seg=8, m=AL))
    return join(p, "ladder")


def flag():
    v = [(0.012 + i * 0.05, 0.03 * math.sin(i * 1.1) * i / 7, 1.18 + j * 0.10 - 0.008 * i) for i in range(8) for j in range(3)]
    f = [(i * 3 + j, i * 3 + 3 + j, i * 3 + 4 + j, i * 3 + 1 + j) for i in range(7) for j in range(2)]
    return join([cyl(0.011, 1.75, (0, 0, 0.55), seg=6, m=mat("bamboe", hexc("c9a860"), 0.7)), mesh("v", v, f, mat("vlag_o", hexc("f0501c"), 0.7, double=True, emit=(1.0, 0.18, 0.03, 0.5)))], "vlaggetje")


def summit():
    p = []
    for x in (-1.45, 1.45):
        p.append(box((0.16, 0.16, 3.1), (x, 0, 1.4), bv=0.02, m=WO))
    for i, (t, c) in enumerate((("MOUNT KILIMANJARO", 0.21), ("GEFELICITEERD", 0.27), ("UHURU PEAK  5895 m", 0.27), ("HET DAK VAN AFRIKA", 0.21))):
        z = 2.72 - i * 0.44
        p.append(box((3.5, 0.06, 0.38), (0, -0.06, z), (0, 0.006 * (-1) ** i, 0), bv=0.012, m=WO))
        p.append(text(t, c, 0.012, mat("letters_geel", hexc("f0c81c"), 0.6), (0, -0.10, z), (math.pi / 2, 0, 0)))
    r_ = np.random.default_rng(3)
    for i in range(16):
        a = r_.uniform(0, 6.28)
        o = boulder("b", LV, 30 + i, (0.28, 0.22, 0.2), 0.05, 120)
        p.append(place(o, (math.cos(a) * r_.uniform(0.3, 1.9), math.sin(a) * r_.uniform(0.2, 0.7), 0.05)))
    for i in range(7):  # strings of prayer flags
        c = ["1c4fa8", "e8e6e0", "c8281c", "2a7a3a", "e0c01c"][i % 5]
        x = -1.4 + i * 0.47
        p.append(mesh("g", [(x - 0.13, 0.12, 2.98 - 0.1 * math.sin(i * 0.52)), (x + 0.13, 0.13, 2.98 - 0.1 * math.sin(i * 0.52)), (x + 0.15, 0.24, 2.70), (x - 0.10, 0.26, 2.70)], [(0, 1, 2, 3)], mat("gebed_" + c, hexc(c), 0.8, double=True)))
    return join(p, "topbord")


def mitten(name, curl, arm=0.5):
    return hand(name, curl=curl, fat=1.32, spread=1.2, m=MIT, m2=mat("want_rand", hexc("2f6ab0"), 0.7), armor=None, arm=JCK, armlen=arm, tris=5200, thumb=((-0.55, 0.7, -0.6), (0.2, 0.75, -0.75), (0.75, 0.35, -0.6)))


def pole_hand():
    """right hand on a trekking pole; pole along z"""
    h_ = mitten("stok_rechts", (72, 82, 50))
    h_.data.transform(Euler((0, math.pi / 2, 0)).to_matrix().to_4x4() @ Matrix.Rotation(-0.25, 4, "X") @ Matrix.Translation(Vector((0, -0.040, 0.036))))
    p = [cyl(0.0095, 1.05, (0, 0, -0.62), seg=10, m=mat("stok", hexc("2a5ab0"), 0.35, 0.5)), cyl(0.018, 0.16, (0, 0, 0.0), seg=12, bv=0.005, m=DK), sphere(0.022, (0, 0, 0.09), seg=12, rings=8, m=DK), cyl(0.045, 0.006, (0, 0, -1.10), seg=16, m=DK), cyl(0.005, 0.08, (0, 0, -1.17), seg=6, m=AL)]
    return join([h_] + p, "stok_rechts")


def axe_hand():
    """right hand with ice axe: shaft along z, pick towards +y"""
    h_ = mitten("bijl_rechts", (74, 84, 52), 0.55)
    h_.data.transform(Euler((0, math.pi / 2, 0)).to_matrix().to_4x4() @ Matrix.Rotation(0.15, 4, "X") @ Matrix.Translation(Vector((0, -0.040, 0.036))))
    S_ = mat("bijl_staal", hexc("8f9498"), 0.3, 0.95)
    p = [tube([(0, 0.0, -0.09), (0, -0.004, 0.10), (0, -0.03, 0.28), (0, -0.01, 0.42)], r=0.0135, seg=10, m=mat("bijl_steel", hexc("e0a81c"), 0.4), n=5), tube([(0, -0.10, 0.40), (0, 0.0, 0.43), (0, 0.10, 0.415), (0, 0.19, 0.365)], r=[0.016, 0.015, 0.011, 0.003], seg=8, m=S_, n=5, flat=0.35, up=(0, 0, 1))]
    p.append(box((0.055, 0.03, 0.035), (0, -0.115, 0.398), bv=0.004, m=S_))
    for i in range(4):
        p.append(box((0.006, 0.010, 0.012), (0, 0.09 + i * 0.022, 0.402 - i * 0.013), (0.5, 0, 0), m=S_))
    return join([h_] + p, "bijl_rechts")


def climber(name, top, pack, face):
    def ex(P_):
        c = P_["chest"]
        b = Sdf(0.05).ell(c + np.array((0, -0.24, 0.02)), (0.17, 0.12, 0.29)).ell(c + np.array((0, -0.33, -0.08)), (0.13, 0.08, 0.14)).mesh(0.018, mat("rugzak_" + pack, hexc(pack), 0.75, tex="fabric", uv=22), "rz")
        decimate(b, 0.4)
        roll = cyl(0.075, 0.42, c + np.array((0, -0.24, 0.36)), "x", seg=16, bv=0.02, m=OR)
        nk = P_["neck"] + np.array((0, 0.022, 0.065))
        ht = Sdf(0.02).ell(nk + np.array((0, -0.012, 0.150)), (0.090, 0.106, 0.090)).sub(nk + np.array((0, 0.06, 0.05)), (0.12, 0.12, 0.082), k=0.01).mesh(0.007, mat("muts_" + top, hexc(pack), 0.95, tex="fabric", uv=14), "m")
        decimate(ht, 0.5)
        g_ = place(sphere(1, seg=18, rings=9, m=mat("skibril", (0.05, 0.03, 0.015), 0.05, 0.5)), nk + np.array((0, 0.080, 0.096)), (0, 0, 0), (0.078, 0.030, 0.038))
        sc = lathe([(0.075, -0.05), (0.088, 0.0), (0.080, 0.045), (0.066, 0.03)], 20, mat("sjaal_" + pack, hexc("e8e6e0"), 0.95, tex="fabric", uv=14), loc=tuple(P_["neck"] + np.array((0, 0.01, 0.02))))
        return [b, roll, ht, g_, sc]
    return person(name, pose=dict(elL=(-0.30, 0.06, 1.18), wrL=(-0.30, 0.30, 1.10), elR=(0.30, 0.06, 1.18), wrR=(0.30, 0.30, 1.10)), top=top, legs="1e2228", shoes="3a2a1c", gloves="1c1e22", skin=face, headkw=dict(style="kaal", beard="1a1614" if face == "donker" else "8c8a86"), fat=1.16, tris=15000, split=("armL", "armR", "legL", "legR"), extra=ex, fist=True)


def tent():
    C_ = mat("tent_g", hexc("e8a81c"), 0.55, double=True)
    v, f = [], []
    for i in range(13):
        a = math.pi * i / 12
        for j in range(9):
            t = j / 8 * 2 - 1
            r_ = math.sqrt(max(0.0, 1 - t * t * 0.86))
            v.append((math.cos(a) * 1.25 * r_, t * 1.6, math.sin(a) * 1.25 * r_))
    f = [(i * 9 + j, i * 9 + 9 + j, i * 9 + 10 + j, i * 9 + 1 + j) for i in range(12) for j in range(8)]
    return join([mesh("t", v, f, C_), tube([(1.28, -1.5, 0), (0.6, 0, 1.22), (-1.28, 1.5, 0)], r=0.014, seg=6, m=DK), tube([(-1.28, -1.5, 0), (0, 0, 1.30), (1.28, 1.5, 0)], r=0.014, seg=6, m=DK)], "tentje")


pr = pole_hand()
ax_ = axe_hand()
obs = [boulder("lava1", LV, 3, (0.9, 0.7, 0.6), 0.05, 420), boulder("lava2", LV, 8, (0.7, 0.9, 0.75), 0.05, 420), boulder("lava3", LV, 15, (0.9, 0.8, 0.7), 0.05, 420), icewall("ijswand", 26, HW + 0.2, 2.6, 2, 0.20, 16000), icewall("gletsjer1", 15, 9, 6, 11, 0.24, 7000), icewall("gletsjer2", 9, 12, 5, 19, 0.24, 6000), icicles(), ladder(), flag(), summit(), tent(), pr, mirror_x(pr, "stok_links"), ax_, mirror_x(ax_, "bijl_links"), climber("gids", "1c5a9c", "c8281c", "donker"), climber("maat", "2a7a4a", "e0a81c", "licht")]
ao = [o for o in obs] + [c for o in obs for c in o.children]
bake_ao(ao, dist=0.6, samples=10, strength=0.8)
if "-s" in sys.argv:
    for i_, o_ in enumerate(obs):
        o_.location = ((i_ - 11) * 1.4 + 3, 0, 0.8) if 10 < i_ < 15 else ((i_ - 14) * 1.6, 2, 0) if i_ >= 15 else (60 + i_ * 40, 0, 0)
    obs[9].location = (-3, 3, 0)
    obs[4].location = (9, 16, 0)
    obs[15].rotation_euler = (0, 0, 2.6)
    shot(OUT + "/l9.png", cam=(1.8, -4.6, 1.9), look=(2.0, 3, 1.2), fov=70, res=(1100, 560), spp=16)
    for o_ in obs:
        o_.location, o_.rotation_euler = (0, 0, 0), (0, 0, 0)
export("level9", list({o.name: o for o in ao}.values()))
