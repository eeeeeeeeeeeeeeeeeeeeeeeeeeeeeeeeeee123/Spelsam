"""Level 5, white water rafting: a river through a wooded canyon, raft, crew and paddle."""
from body import *
from terrain import *

reset()
rr = np.random.default_rng(55)
SUN = json.load(open(OUT + "/sky/canyon.json"))["sun"]
STEP = 2.0
L = 1260
s = np.arange(0, L, STEP)
kv = 0.0052 * np.sin(s / 62.0) + 0.0045 * np.sin(s / 37.0 + 1.3) + 0.0030 * np.sin(s / 23.0 + 4)
kv *= sst(0, 60, s)
hd = math.pi / 2 + np.cumsum(kv) * STEP
hd -= gaussian_filter1d(hd - math.pi / 2, 160, mode="nearest") * 0.75
xy = np.stack([np.cumsum(np.cos(hd)), np.cumsum(np.sin(hd))], -1) * STEP
wd = 9.0 + 2.6 * np.sin(s / 71.0 + 2) + 1.6 * np.sin(s / 29.0)  # half width of the water
# rapids 0..1 and three real drops
rap = np.clip(sst(-0.1, 0.8, np.sin(s / 48.0 - 1.1)) * 0.9 + 0.10, 0, 1) * sst(40, 120, s) * sst(L - 40, L - 130, s)
DROPS = [(330, 1.5), (690, 2.1), (1010, 2.6)]
g = 0.004 + 0.022 * rap
z = -np.cumsum(g) * STEP
for a, h_ in DROPS:
    z -= h_ * sst(a - 3.0, a + 4.0, s)
    rap = np.maximum(rap, np.exp(-(((s - a - 9) / 13.0) ** 2)))
    wd = wd * (1 - 0.30 * np.exp(-(((s - a) / 22.0) ** 2)))
river = np.column_stack([xy, z])
print("drop", round(-z[-1], 1), "bounds", xy.min(0).round(), xy.max(0).round())

G = 2.5
x0, y0 = xy[:, 0].min() - 190, -110.0
nx, ny = int((np.ptp(xy[:, 0]) + 380) / G), int((xy[:, 1].max() + 230) / G)
X, Y = np.meshgrid(x0 + np.arange(nx) * G, y0 + np.arange(ny) * G, indexing="ij")
ext = np.vstack([[xy[0] - (0, 2.0 * i) for i in range(60, 0, -1)], xy, [xy[-1] + (0, 2.0 * i) for i in range(1, 80)]])
ez = np.concatenate([np.full(60, z[0]), z, np.full(79, z[-1])])
ew = np.concatenate([np.full(60, wd[0]), wd, np.full(79, wd[-1])])
tr = cKDTree(ext)
d, k = tr.query(np.stack([X, Y], -1).reshape(-1, 2))
d, k = d.reshape(X.shape), k.reshape(X.shape)
zw, ww = gaussian_filter(ez[k], 2), ew[k]
o = d - ww
n1 = fbm(X / 60, Y / 60, 7, 2, ridged=True)
n2 = fbm(X / 11, Y / 11, 5, 3)
side = np.where(fbm(X / 170, Y / 170, 3, 9) > 0.5, 1.0, 0.45)
side = gaussian_filter(side, 9)
bank = 0.9 * sst(-2.5, 5.0, o) * 2.0 - 1.9 + 1.5 * (n2 - 0.35) * sst(-1, 6, o)
wall = (sst(6, 26, o) * 24 + sst(20, 70, o) * 26 + sst(60, 190, o) * 52) * side
h = zw + bank + wall * (0.72 + 0.65 * (n1 - 0.35)) + sst(3, 25, o) * (n2 - 0.5) * 5
# rock terraces in the walls
q = h - zw
h = zw + np.where(q > 5, 5 + (q - 5) * 0.72 + 0.28 * 7.0 * (np.floor((q - 5) / 7.0) + sst(0.25, 0.85, ((q - 5) / 7.0) % 1)), q)

# rocks in the stream: always one way through
rocks = []
lane = 0.0
a = 70.0
while a < L - 90:
    i = int(a / STEP)
    w = wd[i]
    r_ = rap[i]
    if min(abs(a - q_[0]) for q_ in DROPS) > 22:
        lane = np.clip(lane + rr.uniform(-0.75, 0.75), -0.55, 0.55)
        for _ in range(1 + int(rr.random() < 0.35 + 0.35 * r_)):
            for _t in range(12):
                f = rr.uniform(-0.92, 0.92)
                sz = rr.uniform(0.9, 1.9)
                if abs(f - lane) * w > sz + 2.7:
                    rocks.append((a + rr.uniform(-3, 3), f * w, sz, rr.uniform(0, 6.28), int(rr.integers(0, 3))))
                    break
    a += rr.uniform(15, 27)
print("rocks", len(rocks))

sl = slope(h, G)


def spread(n, ok, seed, a_, b_, sink=0.0):
    r = np.random.default_rng(seed)
    x, y = r.uniform(x0 + 6, x0 + nx * G - 6, n), r.uniform(y0 + 6, y0 + ny * G - 6, n)
    dd, kk = tr.query(np.stack([x, y], -1))
    oo = dd - ew[kk]
    zz, ss_ = sample(h, x0, y0, G, x, y), sample(sl, x0, y0, G, x, y)
    m = ok(oo, ss_, r.random(n), zz - ez[kk])
    x, y, zz = x[m], y[m], zz[m]
    return items(x, y, zz - sink, r.uniform(0, 6.28, len(x)), r.uniform(a_, b_, len(x)))


T = {
    "den1": spread(9000, lambda o_, s_, q_, u: (o_ > 7) & (s_ < 1.0) & (q_ < 0.62), 1, 0.6, 1.2, 0.3),
    "den3": spread(5000, lambda o_, s_, q_, u: (o_ > 8) & (s_ < 1.1) & (q_ < 0.5), 2, 0.6, 1.15, 0.3),
    "struik": spread(5200, lambda o_, s_, q_, u: (o_ > 2.6) & (o_ < 40) & (s_ < 1.1) & (q_ < 0.4), 3, 0.5, 1.2, 0.1),
    "gras2": spread(60000, lambda o_, s_, q_, u: (o_ > 1.8) & (o_ < 9) & (s_ < 1.0) & (q_ < 0.5), 4, 0.8, 1.6, 0.05),
    "kei1": spread(16000, lambda o_, s_, q_, u: (o_ > -0.8) & (o_ < 9) & (q_ < 0.5), 5, 0.3, 1.5, 0.15),
    "kei2": spread(16000, lambda o_, s_, q_, u: (o_ > -0.8) & (o_ < 9) & (q_ < 0.5), 6, 0.25, 1.7, 0.15),
}
print({a_: len(b_) // 5 for a_, b_ in T.items()})
save("level5", dict(river=path_json(river, STEP, wd), rap=[round(float(v), 2) for v in rap], drops=[a_ for a_, _ in DROPS], rocks=[round(float(v), 2) for q_ in rocks for v in q_], h=height_json(h, x0, y0, G, SUN), items=T))

# ---------------------------------------------------------------- models
RK = mat("rots", (0.9, 0.9, 0.9), 0.9, tex="rock", uv=0.35)
RW = mat("rots_nat", (0.42, 0.42, 0.42), 0.35, tex="rock", uv=0.45)
YE, BU = mat("rubber_geel", hexc("eda417"), 0.42), mat("rubber_blauw", hexc("1d4f91"), 0.42)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)
W_ = mat("wit", hexc("e9e7e1"), 0.45)


def raft():
    p = []
    ring = []
    for t in np.linspace(0, 2 * math.pi, 48, endpoint=False):
        c, s_ = math.cos(t), math.sin(t)
        y = 2.05 * np.sign(s_) * abs(s_) ** 0.62
        ring.append((0.86 * np.sign(c) * abs(c) ** 0.62, y, 0.34 + 0.20 * (abs(y) / 2.05) ** 4))
    for off, r_, m in ((0, 0.265, YE),):
        n = len(ring)
        P_ = np.array(ring + [ring[0]])
        p.append(tube(P_, r=r_, seg=18, m=m, sm=False, caps=False))
    for y in (-0.75, 0.55):
        p.append(cyl(0.21, 1.5, (0, y, 0.36), "x", seg=18, m=BU))
    fl = [(x * 0.92, y * 0.95, 0.10 + 0.012 * math.cos(x * 40)) for x, y, _ in ring]
    p.append(mesh("vloer", [(0, 0, 0.10)] + fl, [(0, i + 1, (i + 1) % 48 + 1) for i in range(48)], mat("vloer", hexc("5a5c60"), 0.7, tex="fabric", uv=22, double=True)))
    out = [(x * 1.27, y * 1.10, zz + 0.10) for x, y, zz in ring]
    for i in range(0, 48, 6):  # rope with loops
        a_, b_ = np.array(out[i]), np.array(out[(i + 6) % 48])
        m = (np.array(out[(i + 3) % 48])) * (1.02, 1.02, 1) - (0, 0, 0.12)
        p.append(tube([a_, m, b_], r=0.011, seg=6, n=7, m=W_))
        p.append(box((0.09, 0.09, 0.03), a_ * (0.985, 0.985, 1), bv=0.01, m=DK))
    for x in (-1, 1):
        p.append(text("WILD WATER", 0.26, 0.004, BU, (x * 1.128, 0, 0.36), (math.pi / 2, 0, x * math.pi / 2)))
    return join(p, "raft")


def paddle(col="d8321c"):
    C_ = mat("blad_" + col, hexc(col), 0.4)
    S_ = mat("steel_alu", hexc("b4b8bc"), 0.35, 0.8)
    p = [cyl(0.0155, 1.10, (0, 0, 0), seg=12, m=S_), cyl(0.018, 0.13, (0, 0, 0.56), "x", seg=12, bv=0.006, m=DK)]
    v = []
    b = loft([[(w * a_, 0.006 * (1 - abs(a_)) + yy, zz) for a_ in np.linspace(-1, 1, 7)] + [(w * a_, -0.006 * (1 - abs(a_)) - yy, zz) for a_ in np.linspace(1, -1, 7)] for zz, w, yy in ((-0.50, 0.02, 0.012), (-0.58, 0.075, 0.007), (-0.72, 0.105, 0.004), (-0.92, 0.10, 0.003), (-1.0, 0.07, 0.002))], C_, "blad")
    return p + [b]


def crew(name, x, top, helm, **kw):
    """sits on the tube, faces forward, paddle on the outside. Origin at the hips."""
    sd = 1 if x > 0 else -1
    P = dict(pelvis=(0, 0, 0.12), chest=(0, 0.06, 0.46), neck=(0, 0.10, 0.66), shL=(-0.185, 0.08, 0.60), shR=(0.185, 0.08, 0.60), hipL=(-0.09, 0, 0.10), hipR=(0.09, 0, 0.10), knL=(-0.12, 0.46, 0.10), knR=(0.12, 0.46, 0.10), anL=(-0.10, 0.52, -0.30), anR=(0.10, 0.50, -0.30))
    top_, bot = np.array((sd * 0.10, 0.46, 0.62)), np.array((sd * 0.42, 0.50, 0.12))
    inn, outt = ("L", "R") if sd > 0 else ("R", "L")
    P["wr" + inn], P["wr" + outt] = tuple(top_), tuple(bot)
    P["el" + inn] = tuple((np.array(P["sh" + inn]) + top_) / 2 + np.array((-sd * 0.10, 0.0, -0.05)))
    P["el" + outt] = tuple((np.array(P["sh" + outt]) + bot) / 2 + np.array((sd * 0.10, -0.08, -0.03)))

    def ex(P_):
        ax = bot - top_
        ax /= np.linalg.norm(ax)
        M = Matrix.Translation(Vector(top_ + ax * 0.56 + np.array((0, 0.05, 0)))) @ Vector((0, 0, -1)).rotation_difference(Vector(ax)).to_matrix().to_4x4()
        q_ = paddle()
        for o_ in q_:
            o_.data.transform(M)
        return q_
    return person(name, pose=P, top=top, legs="1a1c20", gloves="1a1a1c", vest="d8321c", helm=helm, extra=ex, tris=9500, fist=True, **kw)


def own():
    """your own paddle with two gloved hands; shaft along z, blade down, for the right side"""
    G1, G2 = mat("handschoen", hexc("17181a"), 0.62, tex="leather", uv=5), mat("handschoen2", hexc("26282b"), 0.75, tex="fabric", uv=22)
    A_ = mat("neopreen", hexc("23262b"), 0.6, tex="fabric", uv=22)
    p = paddle("f0b81c")
    h1 = hand("h1", curl=(75, 85, 55), m=G1, m2=G2, arm=A_, armlen=0.42, tris=5200)
    # bar axis (x) through (0,.040,-.036) -> shaft
    M0 = Matrix.Translation(Vector((0, -0.040, 0.036)))
    a_ = h1
    b_ = mirror_x(h1, "h2")
    turn = Matrix.Rotation(math.radians(-48), 4, "Z")  # the arms come from the middle of the raft
    a_.data.transform(Matrix.Translation(Vector((0, 0, -0.12))) @ turn @ Euler((0, math.pi / 2, 0)).to_matrix().to_4x4() @ Euler((0.9, 0, 0)).to_matrix().to_4x4() @ M0)
    b_.data.transform(Matrix.Translation(Vector((0, 0, 0.56))) @ turn @ Euler((0.5, 0, 0)).to_matrix().to_4x4() @ M0)
    return join(p + [a_, b_], "peddel")


def swimmer():
    P = dict(pelvis=(0, 0, -0.55), chest=(0, 0.03, -0.18), neck=(0, 0.04, 0.03), shL=(-0.185, 0.02, -0.04), shR=(0.185, 0.02, -0.04), elL=(-0.34, 0.12, 0.16), wrL=(-0.30, 0.20, 0.42), elR=(0.34, 0.12, 0.10), wrR=(0.36, 0.26, 0.32), hipL=(-0.09, 0, -0.57), hipR=(0.09, 0, -0.57), knL=(-0.12, 0.2, -0.9), knR=(0.12, 0.2, -0.9), anL=(-0.12, 0.0, -1.2), anR=(0.12, 0.0, -1.2))
    return person("zwemmer", pose=P, top="2a5a8c", legs="1a1c20", gloves="1a1a1c", vest="d8321c", helm="f2f0ea", headkw=dict(style="kaal", beard="6a4a30"), tris=8000, split=("armL", "armR"))


def banner():
    p = [tube([(-15, 0, 9.5), (0, 0, 7.6), (15, 0, 9.5)], r=0.03, seg=6, n=12, m=DK)]
    c = mesh("doek", [(-5, 0, 7.75), (5, 0, 7.75), (5, 0, 5.9), (-5, 0, 5.9)], [(0, 3, 2, 1)], mat("doek_blauw", hexc("1d4f91"), 0.8, tex="fabric", uv=3, double=True))
    p.append(c)
    p.append(text("EINDE  WILDWATER", 0.86, 0.01, W_, (0, -0.02, 6.8), (math.pi / 2, 0, 0)))
    return join(p, "spandoek")


def jetty():
    WO = mat("hout", (0.62, 0.50, 0.40), 0.8, tex="wood", uv=0.8)
    p = [box((3.0, 9, 0.16), (0, 0, 0.55), m=WO)]
    for x in (-1.3, 1.3):
        for y in (-4, 0, 4):
            p.append(cyl(0.11, 3.0, (x, y, -0.5), seg=10, m=WO))
    for y in (-4, 4):
        p.append(cyl(0.10, 1.2, (-1.3, y, 1.1), seg=10, m=WO))
    return join(p, "steiger")


def trunk():
    BK = mat("schors", hexc("8a7a68"), 0.95, tex="bark", uv=0.8)
    p = [tube([(0, 0, 0), (0.1, 3, 0.25), (0, 6.5, 0.3)], r=[0.34, 0.28, 0.18], seg=12, n=5, m=BK)]
    for y, a_ in ((2, 0.6), (3.6, 2.6), (5, 1.2)):
        p.append(tube([(0, y, 0.25), (math.cos(a_) * 0.8, y + 0.6, 0.25 + math.sin(a_) * 0.9)], r=[0.09, 0.03], seg=7, n=3, m=BK, sm=False))
    return join(p, "stam")


c1 = crew("maat1", -1, "26487a", "e8e6e0", headkw=dict(style="kaal"))
c2 = crew("maat2", 1, "7a2a5a", "f0b81c", female=True, headkw=dict(style="paard", hair="5a3a20"), skin="midden")
c3 = crew("maat3", -1, "2a5a8c", "f2f0ea", headkw=dict(style="kaal", beard="6a4a30"))
c4 = crew("maat4", 1, "2f6a3a", "c8281c", headkw=dict(style="kaal"), skin="donker")
obs = [boulder("kei1", RK, 3, (0.8, 0.7, 0.55), 0.045, 500), boulder("kei2", RK, 8, (0.7, 0.85, 0.6), 0.045, 500), boulder("rots1", RW, 13, (1.0, 1.1, 1.1), 0.05, 1500), boulder("rots2", RW, 18, (1.15, 0.9, 1.0), 0.05, 1500), boulder("rots3", RW, 27, (0.95, 1.2, 0.9), 0.05, 1500), raft(), c1, c2, c3, c4, own(), swimmer(), banner(), jetty(), trunk()]
bake_ao([o_ for o_ in obs], dist=0.5, samples=12, strength=0.85)
if "-s" in sys.argv:
    home = {o_.name: o_.location.copy() for o_ in obs}
    for o_ in obs:
        o_.location = (0, 200, 0)
    obs[5].location = (0, 0, 0)
    for o_, x, y in ((c1, -0.82, 0.95), (c2, 0.82, 0.95), (c3, -0.86, -0.25), (c4, 0.86, -0.25)):
        o_.location = (x, y, 0.60)
    bpy.data.objects["peddel"].location = (0.42, -1.2, 0.95)
    bpy.data.objects["peddel"].rotation_euler = (0.25, 0.35, 0)
    shot(OUT + "/l5.png", cam=(0, -1.75, 1.45), look=(0, 1.2, 0.75), fov=95, res=(1000, 562), spp=16)
    for o_ in obs:
        o_.location, o_.rotation_euler = home[o_.name], (0, 0, 0)
export("level5", obs)
