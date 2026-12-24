"""Level 10, wingsuit: from a cliff through a gorge and a rock arch to the birthday party in the meadow."""
from body import *
from terrain import *

reset()
rr = np.random.default_rng(1010)
SUN = json.load(open(OUT + "/sky/fjord.json"))["sun"]
TURN = math.radians(32)  # the game turns the sky so that the sun shines down the length of the valley
SUN = [SUN[0] * math.cos(TURN) - SUN[1] * math.sin(TURN), SUN[0] * math.sin(TURN) + SUN[1] * math.cos(TURN), SUN[2]]
# ---------------------------------------------------------------- the ideal line through the valley
STEP = 10.0
END = 3420
s = np.arange(0, END + 700, STEP)
x = (130 * np.sin(s / 430.0) + 62 * np.sin(s / 205.0 + 0.8)) * sst(0, 420, s) * sst(3350, 2500, s)
line = np.column_stack([x, s, 1290 - 0.335 * s])
line[:, 2] = np.maximum(line[:, 2], 60)
GORGE = (1180, 2080)
ARCH = 1690
G = 7.0
x0, y0 = -840.0, -420.0
nx, ny = 241, int((END + 700 + 420 + 500) / G)
X, Y = np.meshgrid(x0 + np.arange(nx) * G, y0 + np.arange(ny) * G, indexing="ij")
xl = np.interp(Y, s, x)
zl = np.interp(Y, s, 1290 - 0.335 * s)
a = X - xl
go = sst(GORGE[0] - 160, GORGE[0] + 60, Y) * sst(GORGE[1] + 160, GORGE[1] - 60, Y)
clear = 78 - 38 * go - 40 * np.exp(-(((Y - 2580) / 150.0) ** 2))
floor = zl - clear
floor = floor * sst(3330, 3000, Y)  # flat meadow at height 0
w = 170 - 128 * go + 190 * sst(2900, 3300, Y) - 40 * np.exp(-(((Y - 2580) / 200.0) ** 2))
n1 = fbm(X / 210, Y / 210, 8, 4, ridged=True)
n2 = fbm(X / 60, Y / 60, 7, 5, ridged=True)
nf = fbm(X / 17, Y / 17, 5, 6) - 0.5
wob = (fbm(X / 90 + 5, Y / 70, 4, 7) - 0.5) * (70 - 34 * go)
t = np.abs(a) + wob
wall = (180 + 120 * go) * sst(w * 0.95, w * 1.35 + 40 - 12 * go, t) + 420 * sst(w + 60, w + 620, t)
rough = sst(w * 0.75, w * 1.7, t)
h = floor + wall * (0.72 + 0.62 * (n1 - 0.32)) + rough * ((n2 - 0.4) * 62) + nf * (4 + 16 * rough) * sst(3380, 3200, Y - 0 * X) + nf * 1.2
# ledges in the walls of the gorge
q = h - floor
led = 26.0
h = np.where((go > 0.2) & (q > 20), floor + (q * 0.6 + 0.4 * led * (np.floor(q / led) + sst(0.35, 0.9, (q / led) % 1))), h)
# the cliff you jump from
top = 1395 + (n2 - 0.4) * 22 * sst(8, 60, np.hypot(X, Y + 20)) + 0.16 * np.maximum(0, -Y - 20)
c = sst(26, 1, Y + 8 * np.sin(X / 40.0) * sst(12, 50, np.abs(X)))
h = h * (1 - c) + top * c
# meadow and lake
me = sst(3150, 3320, Y) * sst(300, 230, np.abs(a))
h = h * (1 - me) + me * (nf * 1.0 + 0.004 * np.abs(X))
lake = sst(70, 130, X - 15 * np.sin(Y / 60.0)) * sst(3230, 3330, Y) * sst(560, 470, X)
h = h - 9 * lake
back = sst(3850, 4300, Y)
h = h + back * (520 * n1 + 60)
sl = slope(h, G)
SL = 860
snow = np.clip(sst(SL - 60, SL + 200, h + (n2 - 0.4) * 260) * sst(1.9, 1.0, sl), 0, 1)
rock = np.clip(sst(0.80, 1.20, sl + (n2 - 0.4) * 0.3), 0, 1) * (1 - snow)
scree = np.clip(sst(0.62, 0.85, sl) * 0.8, 0, 1) * (1 - rock) * (1 - snow)
sp = np.stack([(1 - rock) * (1 - snow) * (1 - scree), rock, scree, snow], -1)
print("grid", nx, ny, "height", h.min().round(), h.max().round())

# how far the line stays above the ground
al = np.arange(120, END, 40.0)
gap = np.interp(al, s, line[:, 2]) - sample(h, x0, y0, G, np.interp(al, s, x), al)
print("clearance", gap.round().astype(int).tolist())

gates = []
for gs in (330, 640, 930, 1230, 1470, 1930, 2200, 2480, 2740, 3010):
    xx = float(np.interp(gs, s, x)) + rr.uniform(-14, 14) * (0.3 if GORGE[0] < gs < GORGE[1] else 1)
    gates += [round(xx, 1), round(float(np.interp(gs, s, line[:, 2])) - 4 + rr.uniform(-6, 6), 1), -gs]


def spread(n, ok, seed, a_, b_, sink=0.3):
    r = np.random.default_rng(seed)
    x_, y_ = r.uniform(x0 + 10, x0 + nx * G - 14, n), r.uniform(-300, END + 620, n)
    zz, ss_ = sample(h, x0, y0, G, x_, y_), sample(sl, x0, y0, G, x_, y_)
    off = np.abs(x_ - np.interp(y_, s, x))
    m = ok(off, ss_, r.random(n), zz, x_, y_, fbm(x_ / 80, y_ / 80, 3, 12))
    x_, y_, zz = x_[m], y_[m], zz[m]
    return items(x_, y_, zz - sink, r.uniform(0, 6.28, len(x_)), r.uniform(a_, b_, len(x_)))


party = lambda x_, y_: (np.hypot(x_ - 0, y_ - END) < 120)
T = {
    "den1": spread(42000, lambda o, s_, q_, z, x_, y_, c_: (s_ < 1.12) & (z < 930) & (z > 1) & (o < 420) & ((y_ < 3200) | (o > 150)) & ~party(x_, y_) & (q_ < 0.8 * sst(0.42, 0.55, c_)), 1, 0.7, 1.25),
    "den3": spread(32000, lambda o, s_, q_, z, x_, y_, c_: (s_ < 1.15) & (z < 880) & (z > 1) & (o < 420) & ((y_ < 3200) | (o > 150)) & ~party(x_, y_) & (q_ < 0.7 * sst(0.42, 0.55, c_)), 2, 0.7, 1.2),
    "rotsf1": spread(5200, lambda o, s_, q_, z, x_, y_, c_: (s_ < 1.3) & (o < 260) & (z > 6) & ((y_ < 3150)) & (q_ < 0.7), 3, 0.8, 4.5, 0.4),
    "rotsf2": spread(5200, lambda o, s_, q_, z, x_, y_, c_: (s_ < 1.3) & (o < 260) & (z > 6) & ((y_ < 3150)) & (q_ < 0.7), 4, 0.8, 5.0, 0.4),
}


def ring(n, r0, r1, seed, a_, b_):
    r = np.random.default_rng(seed)
    an, d_ = r.uniform(0, 6.28, n), r0 + (r1 - r0) * r.random(n) ** 0.7
    x_, y_ = np.cos(an) * d_, END + np.sin(an) * d_
    z_ = sample(h, x0, y0, G, x_, y_)
    m = z_ > -0.8
    return items(x_[m], y_[m], z_[m] - 0.03, r.uniform(0, 6.28, m.sum()), r.uniform(a_, b_, m.sum()))


T["gras1"] = ring(4200, 3, 75, 5, 0.5, 1.1)
T["bloem1"] = ring(1200, 4, 75, 6, 0.6, 1.1)
T["bloem2"] = ring(1200, 4, 75, 7, 0.6, 1.1)
print({k_: len(v) // 5 for k_, v in T.items()})
falls = []
for fy, sg in ((1330, 1), (1560, -1), (2010, 1)):
    xc = float(np.interp(fy, s, x))
    xs = xc + sg * np.arange(20, 150, 3.0)
    hh = sample(h, x0, y0, G, xs, np.full(len(xs), fy))
    i1 = int(np.argmax(hh > hh.min() + 150)) or len(xs) - 1
    i0 = int(np.argmax(hh > hh.min() + 14))
    falls += [round(float(v), 1) for v in (xs[i1] - sg * 3, hh[i1], -fy, xs[i0] - sg * 7, hh[i0] - 6, -fy)]
save("level10", dict(line=[round(float(v), 1) for q_ in line for v in (q_[0], q_[2], -q_[1])], step=STEP, gates=gates, arch=[round(float(np.interp(ARCH, s, x)), 1), round(float(np.interp(ARCH, s, line[:, 2])), 1), -ARCH], falls=falls, end=END, h=height_json(h, x0, y0, G, SUN, sp), items=T))

# ---------------------------------------------------------------- models
RK = mat("rots", (0.95, 0.95, 0.95), 0.95, tex="rock", uv=0.16)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)
W_ = mat("wit", hexc("e9e7e1"), 0.45)
WO = mat("hout", (0.60, 0.46, 0.33), 0.85, tex="wood", uv=0.7)


def bigarch():
    """rock bridge across the gorge; the hole is about 56 wide and 44 high, its middle at the origin"""
    sd = Sdf(9)
    sd.path([(-74, 2, -60), (-52, 0, 2), (-32, -2, 34), (0, 0, 43), (30, 2, 35), (52, 0, 4), (76, -2, -60)], [34, 23, 17, 13, 17, 24, 36], k=8)

    def nz(P):
        lay = np.floor(P[..., 2] / 7 + 1.3 * fbm(P[..., 0] * 0.03, P[..., 1] * 0.03, 3))
        return 2.0 * (np.mod(np.sin(lay * 12.9898) * 43758.5, 1) - 0.5) + 9.0 * (fbm(P[..., 0] * 0.055 + P[..., 2] * 0.03, P[..., 1] * 0.055 + P[..., 2] * 0.05, 6, 3, ridged=True) - 0.42)
    o = sd.mesh(2.4, RK, "boog", noise=nz, pad=6)
    decimate(o, 0.32)
    boxuv(o)
    return o


def balloon(col, r=0.55):
    m = mat("ballon_" + col, hexc(col), 0.18)
    return lathe([(0, -r * 1.22), (r * 0.10, -r * 1.16), (r * 0.35, -r * 0.92), (r * 0.78, -r * 0.42), (r, r * 0.08), (r * 0.90, r * 0.52), (r * 0.52, r * 0.90), (0, r * 1.02)], 14, m, angle=180)


COLS = ["e02838", "f0b81c", "2a7ad8", "38a84a", "e85a9c", "f07a1c", "8a4ac0"]


def gate():
    """ring of balloons, 11 m radius, in the x-z plane"""
    p = []
    n = 34
    for i in range(n):
        t_ = i / n * 2 * math.pi
        o = balloon(COLS[i % 7], 1.05)
        p.append(place(o, (math.cos(t_) * 11 + rr.normal(0, 0.12), rr.normal(0, 0.25), math.sin(t_) * 11 + rr.normal(0, 0.12)), (rr.normal(0, 0.25), rr.normal(0, 0.25), 0)))
    p.append(tube([(math.cos(t_) * 10.6, 0, math.sin(t_) * 10.6) for t_ in np.linspace(0, 2 * math.pi, 40)], r=0.06, seg=5, m=W_, sm=False, caps=False))
    return join(p, "poort")


def bunch():
    p = []
    r_ = np.random.default_rng(3)
    for i in range(9):
        q_ = r_.normal(0, 0.24, 3) + (0, 0, 2.6 + r_.uniform(0, 0.7))
        p.append(place(balloon(COLS[i % 7], 0.17), q_))
        p.append(tube([(0, 0, 0.9), q_ * (0.5, 0.5, 0.7), q_ - (0, 0, 0.2)], r=0.003, seg=3, m=W_, n=3))
    return join(p, "ballonnen")


def wing():
    """right arm of the wingsuit with the wing down to the hip. Origin = right shoulder, arm along +x"""
    S1, S2 = mat("pak_rood", hexc("c81e1e"), 0.6, tex="fabric", uv=16, double=True), mat("pak_zwart", hexc("1a1c20"), 0.6, tex="fabric", uv=16, double=True)
    p = []
    # inflated cells between arm and body
    nu, nv = 22, 14
    v, f, mi = [], [], []
    for side in (1, -1):
        b = len(v)
        for i in range(nu + 1):
            u = i / nu
            for j in range(nv + 1):
                t_ = j / nv
                lead = np.array((0.04 + 0.62 * u, 0.02 + 0.05 * math.sin(u * 3), 0.02 - 0.05 * u))
                tr_ = np.array((-0.06 + 0.40 * u ** 1.5, -0.86 + 0.62 * u ** 1.7, -0.10 + 0.03 * u))
                q_ = lead * (1 - t_) + tr_ * t_
                bu = 0.045 * math.sin(math.pi * min(1, t_ * 1.05 + 0.02)) * (0.45 + 0.55 * abs(math.sin(u * math.pi * 6)) ** 0.6) * (1 - u * 0.35)
                v.append(q_ + (0, 0, side * bu))
        for i in range(nu):
            for j in range(nv):
                k_ = b + i * (nv + 1) + j
                fq = (k_, k_ + nv + 1, k_ + nv + 2, k_ + 1)
                f.append(fq if side < 0 else fq[::-1])
                mi.append(0 if (i // 4) % 2 == 0 else 1)
    o = mesh("wing", v, f, S1)
    o.data.materials.append(S2)
    o.data.polygons.foreach_set("material_index", mi)
    p.append(o)
    h_ = hand("h", curl=(30, 34, 24), spread=5, thumb=((-0.7, 0.6, -0.3), (-0.2, 0.85, -0.4), (0.1, 0.9, -0.4)), m=mat("handschoen", hexc("17181a"), 0.62, tex="leather", uv=5), m2=mat("manchet", hexc("26282b"), 0.75, tex="fabric", uv=22), armor=mat("kap", (0.012, 0.012, 0.013), 0.28), arm=S1, armlen=0.50, tris=5200)
    h_.data.transform(Matrix.Translation(Vector((0.68, 0.0, -0.02))) @ Matrix.Rotation(-math.pi / 2, 4, "Z"))
    p.append(h_)
    return join(p, "vleugel_rechts")


def canopy():
    C = [mat("doek_" + c, hexc(c), 0.75, double=True, tex="fabric", uv=3) for c in ("f0b81c", "e8e6e0", "c81e1e")]
    R_, zc = 7.4, 6.6 - 7.4
    nu, nv = 54, 16
    v, f, mi = [], [], []
    for u in np.linspace(-1, 1, nu + 1):
        th = u * 0.60
        b = abs(math.sin((u + 1) / 2 * 9 * math.pi)) ** 0.7
        ch = 3.4 * (1 - 0.22 * u * u)
        for j in range(nv + 1):
            t_ = j / nv
            if t_ < 0.56:
                q_ = t_ / 0.56
                a_, hh = q_, 0.44 * (math.sqrt(q_) * 1.35 * (1 - q_) + 0.10 * q_ * (1 - q_)) + 0.075 * b * math.sin(math.pi * min(1, q_ * 1.1 + 0.05))
            else:
                q_ = (t_ - 0.56) / 0.44
                a_, hh = 1 - q_ * 0.94, -0.05 * b * math.sin(q_ * math.pi) - 0.03
            v.append(((R_ + hh) * math.sin(th), 1.35 - a_ * ch, zc + (R_ + hh) * math.cos(th) - a_ * 0.42))
    k_ = nv + 1
    for i in range(nu):
        for j in range(nv):
            f.append((i * k_ + j, (i + 1) * k_ + j, (i + 1) * k_ + j + 1, i * k_ + j + 1))
            mi.append((i // 6) % 3)
    o = mesh("scherm10", v, f, C[0])
    for m_ in C[1:]:
        o.data.materials.append(m_)
    o.data.polygons.foreach_set("material_index", mi)
    p = [o]
    LN = mat("lijn", (0.75, 0.75, 0.72), 0.6)
    for sd in (-1, 1):
        for row, yy in enumerate((1.0, 0.1, -0.8, -1.7)):
            rs = np.array((sd * (0.20 + 0.02 * row), 0.10 - 0.06 * row, 0.95))
            for c in range(5):
                u = sd * (0.02 + c * 0.235)
                th = u * 0.60
                p.append(tube([rs, (R_ * math.sin(th), yy, zc + R_ * math.cos(th) - 0.05 - (1.35 - yy) / 3.5 * 0.42)], r=0.0042, seg=3, m=LN, sm=False, caps=False))
        p.append(tube([(sd * 0.16, 0.03, 0.05), (sd * 0.18, 0.02, 0.5), (sd * 0.22, 0.05, 0.97)], r=0.02, seg=6, n=4, m=DK, flat=0.25))
    return join(p, "scherm10")


def toggles():
    h_ = hand("stuur10", curl=(75, 85, 55), m=mat("handschoen", hexc("17181a"), 0.62, tex="leather", uv=5), m2=mat("manchet", hexc("26282b"), 0.75, tex="fabric", uv=22), arm=mat("pak_rood", hexc("c81e1e"), 0.6, tex="fabric", uv=16, double=True), armlen=0.5, tris=5000)
    YE = mat("geel", hexc("f0b81c"), 0.5)
    return join([h_, cyl(0.014, 0.125, (0, 0.040, -0.036), "x", m=YE, bv=0.003), tube([(-0.062, 0.040, -0.036), (0, 0.16, -0.03), (0.062, 0.040, -0.036)], r=0.006, seg=6, m=YE, n=6)], "stuur_rechts")


def platform():
    p = [box((2.2, 4.6, 0.09), (0, -1.6, -0.05), bv=0.01, m=WO)]
    for x_ in (-0.95, 0.95):
        p.append(box((0.14, 5.0, 0.16), (x_, -1.8, -0.17), m=WO))
        p.append(tube([(x_, 0.4, -0.2), (x_, -2.6, -2.2)], r=0.06, seg=8, m=WO, sm=False))
        for y_ in (-3.6, -2.0, -0.6):
            p.append(cyl(0.03, 1.05, (x_ * 1.1, y_, 0.5), seg=8, m=mat("staal", hexc("8f9498"), 0.45, 0.7)))
        p.append(tube([(x_ * 1.1, -3.6, 1.0), (x_ * 1.1, -0.6, 1.0)], r=0.02, seg=6, m=mat("touw", hexc("d8601c"), 0.7), sm=False))
    p.append(text("SPRING!", 0.34, 0.004, mat("verf_geel", hexc("e0a818"), 0.7), (0, -0.35, 0.0), (0, 0, 0)))
    return join(p, "plank10")


def eagle():
    M_ = mat("veren", (1, 1, 1), 0.8, double=True)
    b = Sdf(0.05).ell((0, 0, 0), (0.12, 0.34, 0.11)).ell((0, 0.36, 0.05), (0.065, 0.09, 0.06)).cap((0, 0.44, 0.04), (0, 0.51, 0.015), 0.025, 0.010).ell((0, -0.42, 0), (0.14, 0.20, 0.018)).mesh(0.022, M_, "lijf")
    p = [b]
    v, f = [], []
    for sd in (-1, 1):
        for i in range(13):
            u = i / 12
            xx = sd * (0.06 + 1.05 * u)
            zz_ = 0.04 + 0.10 * math.sin(u * 2.2)
            ch = 0.40 * (1 - 0.35 * u) + (0.10 * (i % 2) if u > 0.65 else 0)
            v += [(xx, 0.17 - 0.10 * u * u, zz_), (xx, 0.17 - 0.10 * u * u - ch * 0.5, zz_ + 0.012), (xx + sd * 0.02 * u, 0.17 - 0.10 * u * u - ch, zz_ - 0.01)]
        k_ = len(v) - 39
        for i in range(12):
            for j in range(2):
                a_ = k_ + i * 3 + j
                f.append((a_, a_ + 3, a_ + 4, a_ + 1))
    p.append(mesh("vl", v, f, M_))
    o = join(p, "arend")
    c = getco(o)
    q_ = np.where((c[:, 1] > 0.27)[:, None], np.array(hexc("e8dcc0")), np.array(hexc("4a3222")) * (0.6 + 0.8 * fbm(c[:, 0] * 14, c[:, 1] * 20, 3, 2))[:, None])
    q_ = np.where((c[:, 1] > 0.46)[:, None], np.array(hexc("e0a81c")), q_)
    setcol(o, np.where((c[:, 1] < -0.45)[:, None], np.array(hexc("d8ccb0")), q_))
    return o


def cake():
    """table with a three-tier cake; candles are separate objects"""
    p = [cyl(0.62, 0.05, (0, 0, 0.76), seg=40, bv=0.01, m=WO), cyl(0.05, 0.75, (0, 0, 0.38), seg=12, m=WO), cyl(0.30, 0.04, (0, 0, 0.02), seg=20, bv=0.01, m=WO)]
    cl = []
    for i in range(48):  # cloth
        t0, t1 = i / 48 * 2 * math.pi, (i + 1) / 48 * 2 * math.pi
        r0, r1 = 0.66 + 0.035 * math.sin(i * 1.4), 0.66 + 0.035 * math.sin((i + 1) * 1.4)
        cl.append(((math.cos(t0) * 0.63, math.sin(t0) * 0.63, 0.79), (math.cos(t1) * 0.63, math.sin(t1) * 0.63, 0.79), (math.cos(t1) * r1, math.sin(t1) * r1, 0.48), (math.cos(t0) * r0, math.sin(t0) * r0, 0.48)))
    v = [q_ for f_ in cl for q_ in f_]
    TC = mat("tafelkleed", hexc("e8e4da"), 0.8, tex="fabric", uv=22, double=True)
    p.append(mesh("kleed", v, [(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3) for i in range(48)], TC))
    p.append(cyl(0.63, 0.006, (0, 0, 0.792), seg=48, m=TC))
    CR, PK = mat("room", hexc("f4ead8"), 0.42), mat("glazuur", hexc("d83a5a"), 0.25)
    z = 0.80
    for r_, h_ in ((0.36, 0.17), (0.255, 0.15), (0.155, 0.13)):
        p.append(cyl(r_, h_, (0, 0, z + h_ / 2), seg=48, bv=0.018, m=CR))
        dr = []
        for i in range(60):
            a_ = i / 60 * 2 * math.pi
            d_ = 0.028 + 0.026 * math.sin(i * 2.1) * math.sin(i * 0.7)
            dr.append((math.cos(a_) * (r_ + 0.004), math.sin(a_) * (r_ + 0.004), z + h_ - 0.012, z + h_ - 0.012 - max(0.012, d_)))
        vv = [(x_, y_, za) for x_, y_, za, zb in dr] + [(x_, y_, zb) for x_, y_, za, zb in dr]
        p.append(mesh("dr", vv, [(i, i + 60, (i + 1) % 60 + 60, (i + 1) % 60) for i in range(60)], mat("glazuur_d", hexc("d83a5a"), 0.25, double=True)))
        p.append(cyl(r_ + 0.003, 0.010, (0, 0, z + h_ - 0.003), seg=48, bv=0.004, m=PK))
        for i in range(int(r_ * 48)):
            a_ = i / int(r_ * 48) * 2 * math.pi
            p.append(sphere(0.016, (math.cos(a_) * (r_ + 0.008), math.sin(a_) * (r_ + 0.008), z + 0.014), seg=8, rings=5, m=W_))
        z += h_
    p.append(text("60", 0.17, 0.02, mat("goud_cijfer", hexc("e0a83a"), 0.2, 1.0), (0, -0.262, 1.045), (math.pi / 2, 0, 0)))
    for i in range(6):
        a_ = i * 1.047 + 0.5
        p.append(sphere(0.020, (math.cos(a_) * 0.115, math.sin(a_) * 0.115, z + 0.012), seg=10, rings=7, m=mat("aardbei", hexc("c81a1a"), 0.3)))
    o = join(p, "taart")
    out = [o]
    for i in range(6):
        a_ = i * 1.047
        c = join([cyl(0.006, 0.09, (0, 0, 0.045), seg=8, m=mat("kaars%d" % (i % 3), hexc(["2a7ad8", "f0b81c", "38a84a"][i % 3]), 0.4)), cyl(0.0012, 0.012, (0, 0, 0.095), seg=4, m=DK)], f"kaars{i}")
        c.location = (math.cos(a_) * 0.075, math.sin(a_) * 0.075, z)
        fl = lathe([(0, 0), (0.0065, 0.010), (0.0055, 0.020), (0, 0.040)], 8, mat("vlam", (1, 0.6, 0.2), 0.5, emit=(1.0, 0.45, 0.10, 14)), angle=180)
        fl.name = f"vlam{i}"
        fl.location = (0, 0, 0.098)
        c.parent, fl.parent = o, c
        out += [c, fl]
    return out


def banner():
    p = []
    for x_ in (-4.3, 4.3):
        p.append(cyl(0.05, 4.2, (x_, 0, 2.0), seg=10, m=WO))
    v, f = [], []
    for i in range(21):
        u = i / 20 * 2 - 1
        for j in range(4):
            v.append((u * 4.1, 0.10 * math.sin(i * 0.7 + j), 2.35 + j * 0.42 + 0.20 * u * u))
    f = [(i * 4 + j, i * 4 + 4 + j, i * 4 + 5 + j, i * 4 + 1 + j) for i in range(20) for j in range(3)]
    p.append(mesh("d", v, f, mat("spandoek", hexc("f2efe6"), 0.8, tex="fabric", uv=6, double=True)))
    tx = "HOERA! 60 JAAR"
    for i, ch in enumerate(tx):
        if ch == " ":
            continue
        u = (i - (len(tx) - 1) / 2) / 7.4
        p.append(text(ch, 0.92, 0.012, mat("letter_" + COLS[i % 7], hexc(COLS[i % 7]), 0.6), (u * 4.0, -0.13, 2.98 + 0.20 * u * u), (math.pi / 2, 0, 0)))
    return join(p, "spandoek")


def tent():
    C_ = mat("partytent", hexc("e8e6e0"), 0.7, double=True)
    p = [mesh("dak", [(-3, -2, 2.4), (3, -2, 2.4), (3, 2, 2.4), (-3, 2, 2.4), (-1.6, 0, 3.6), (1.6, 0, 3.6)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], C_, smooth=False)]
    for x_ in (-2.95, 2.95):
        for y_ in (-1.95, 1.95):
            p.append(cyl(0.035, 2.4, (x_, y_, 1.2), seg=8, m=W_))
    p.append(box((4.6, 0.8, 0.06), (0, 0.8, 0.86), bv=0.01, m=WO))
    for x_ in (-2.1, 2.1):
        p.append(box((0.08, 0.7, 0.84), (x_, 0.8, 0.42), m=WO))
    r_ = np.random.default_rng(2)
    for i in range(12):
        p.append(cyl(0.035, 0.11, (-2 + i * 0.36, 0.7 + r_.uniform(-0.2, 0.2), 0.945), seg=10, m=mat("glas%d" % (i % 3), hexc(["e0a81c", "c83a2a", "e8e6e0"][i % 3]), 0.1)))
    for i in range(16):  # bunting
        x_ = -3 + i * 0.4
        p.append(mesh("vl", [(x_, -2.03, 2.40), (x_ + 0.3, -2.03, 2.40), (x_ + 0.15, -2.03, 2.08)], [(0, 1, 2)], mat("vlag_" + COLS[i % 7], hexc(COLS[i % 7]), 0.7, double=True), smooth=False))
    return join(p, "partytent")


def hut():
    p = [box((9, 7, 2.9), (0, 0, 1.45), m=mat("blokhut", (0.55, 0.36, 0.25), 0.85, tex="wood", uv=0.55))]
    RF = mat("grasdak", (0.55, 0.62, 0.42), 0.95, tex="grass", uv=0.6)
    for sd in (-1, 1):
        p.append(box((10.4, 4.6, 0.28), (0, sd * 1.95, 3.9), (sd * -0.55, 0, 0), m=RF))
    p.append(extrude([(-3.5, 0), (3.5, 0), (0, 2.15)], 9.0, mat("blokhut", (0.55, 0.36, 0.25), 0.85, tex="wood", uv=0.55), loc=(0, 0, 2.9), rot=(math.pi / 2, 0, math.pi / 2)))
    gl = mat("raam", (0.015, 0.02, 0.024), 0.06)
    for x_ in (-2.8, 2.8):
        p.append(box((1.3, 0.1, 1.1), (x_, -3.52, 1.7), m=gl))
        for q_ in (-0.68, 0.68):
            p.append(box((0.08, 0.14, 1.2), (x_ + q_, -3.54, 1.7), m=W_))
        for z_ in (1.12, 2.28):
            p.append(box((1.44, 0.14, 0.08), (x_, -3.54, z_), m=W_))
    p.append(box((1.0, 0.12, 2.05), (0, -3.53, 1.02), m=mat("deur_rood", hexc("a8281c"), 0.5)))
    p.append(box((0.8, 0.8, 1.9), (2.6, 1.0, 5.0), m=mat("schoorsteen", (0.6, 0.58, 0.55), 0.9, tex="rock", uv=0.8)))
    return join(p, "hut")


UP = dict(elL=(-0.31, 0.02, 1.62), wrL=(-0.34, 0.06, 1.90), elR=(0.31, 0.02, 1.62), wrR=(0.34, 0.06, 1.90))
CLAP = dict(elL=(-0.26, 0.10, 1.20), wrL=(-0.06, 0.32, 1.28), elR=(0.26, 0.10, 1.20), wrR=(0.06, 0.32, 1.28))
fam = [
    person("vrouw", pose=UP, female=True, scale=0.96, headkw=dict(style="lang", hair="8c8a86"), top="2a6a8c", legs="e8e4da", split=("armL", "armR"), tris=15000),
    person("dochter", pose=UP, female=True, scale=0.97, headkw=dict(style="paard", hair="7a5230"), top="d8b02c", legs="2a3448", split=("armL", "armR"), tris=12000),
    person("zoon", pose=CLAP, headkw=dict(style="kort", hair="4a3222", beard="4a3222"), top="3a6a3a", legs="3a3630", split=("armL", "armR"), tris=12000),
    person("kleinkind", pose=UP, female=True, scale=0.62, headkw=dict(style="paard", hair="a87a3a"), top="e85a9c", legs="4a3a7a", split=("armL", "armR"), tris=9000),
    person("henk", pose=CLAP, headkw=dict(style="kaal", beard="6a4a30"), top="8a3a2a", legs="2a2c30", fat=1.14, split=("armL", "armR"), tris=12000),
    person("schoondochter", pose=CLAP, female=True, scale=0.98, skin="donker", headkw=dict(style="lang", hair="14100e"), top="b83a5a", legs="1e2430", split=("armL", "armR"), tris=12000),
]
wg = wing()
tg = toggles()
obs = [bigarch(), gate(), bunch(), wg, mirror_x(wg, "vleugel_links"), canopy(), tg, mirror_x(tg, "stuur_links"), platform(), eagle()] + cake() + [banner(), tent(), hut(), boulder("rotsf1", RK, 3, (1.0, 0.8, 0.7), 0.06, 500), boulder("rotsf2", RK, 9, (0.9, 1.1, 0.8), 0.06, 500)] + fam
allo = obs + [c for o in fam for c in o.children]
bake_ao([o for o in allo if not o.name.startswith(("vlam", "kaars", "scherm", "poort", "boog"))], dist=0.5, samples=12, strength=0.8)
if "-s" in sys.argv:
    bpy.context.view_layer.update()
    sh = {"taart": (0, 0, 0), "spandoek": (0, 3.4, 0), "partytent": (-6.5, 4, 0), "vrouw": (-1.5, 0.6, 0), "dochter": (1.5, 0.8, 0), "zoon": (2.5, 0.9, 0), "kleinkind": (-0.85, 0.1, 0), "henk": (-2.6, 1.2, 0), "schoondochter": (3.5, 1.2, 0), "ballonnen": (4.4, 1.6, 0), "hut": (12, 14, 0)}
    for o in obs:
        if o.parent:
            continue
        o.location = sh.get(o.name, (0, 900, 0))
        if o in fam:
            o.rotation_euler = (0, 0, math.pi)
    box((90, 90, 0.02), (0, 0, -0.02), m=mat("grond", (0.10, 0.16, 0.05), 0.9))
    shot(OUT + "/l10.png", cam=(0, -4.4, 1.62), look=(0, 0.5, 1.45), fov=74, res=(1200, 640), spp=20)
    for o in obs:
        if not o.parent:
            o.location, o.rotation_euler = (0, 0, 0), (0, 0, 0)
export("level10", list({o.name: o for o in allo}.values()))
