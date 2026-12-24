"""Level 7, diving with sharks: cage, great white, reef with corals, wreck, fish, turtle, manta."""
from body import *
from terrain import *

reset()
rr = np.random.default_rng(77)
ST = mat("kooi", hexc("c8ccd0"), 0.4, 0.7)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)
W_ = mat("wit", hexc("e9e7e1"), 0.45)
YE = mat("geel", hexc("f0b81c"), 0.45)


def vm(name, rough=0.6, double=False):
    m = mat(name, (1, 1, 1), rough, double=double)
    return m


def ringed(path, rs, sq=1.0, seg=22):
    """body of a fish along y with radii (width, height)"""
    secs = []
    for (y, z), (a, b) in zip(path, rs):
        t = np.linspace(0, 2 * math.pi, seg, endpoint=False)
        secs.append(np.stack([a * np.cos(t), np.full(seg, y), z + b * np.sin(t)], -1))
    return secs


def fin(pts, th, m, name="fin", tip=0.15):
    """flat fin from a root line and a tip line: pts = (root front, root back, tip back, tip front)"""
    a, b, c, d = [np.array(q, float) for q in pts]
    n = np.cross(b - a, d - a)
    n /= np.linalg.norm(n)
    secs = []
    for v in np.linspace(0, 1, 9):
        f, r = a + (d - a) * v + (b - a) * 0.10 * math.sin(v * math.pi), b + (c - b) * v - (b - a) * 0.13 * math.sin(v * math.pi)
        ring = []
        for t in np.linspace(0, 2 * math.pi, 14, endpoint=False):
            u = 0.5 - 0.5 * math.cos(t)
            ring.append(f + (r - f) * u + n * th * (1 - v * (1 - tip)) * math.sin(t) * (0.35 + (1 - u)))
        secs.append(ring)
    return loft(secs, m, name)


def shark(name, L, fat, top, belly, snout=1.0, tips=None, teeth=True):
    """snout towards +y, centre of the body at the origin; the game bends it along y"""
    M = vm("haaihuid", 0.42)
    k = L / 4.4
    P = [(2.20, 0.02), (2.12, 0.02), (1.95, 0.03), (1.65, 0.04), (1.25, 0.03), (0.75, 0.0), (0.2, -0.02), (-0.4, 0.0), (-1.0, 0.03), (-1.5, 0.07), (-1.85, 0.10), (-2.05, 0.12)]
    R_ = [(0.03, 0.02), (0.11, 0.08), (0.21, 0.17), (0.32, 0.29), (0.42, 0.42), (0.47, 0.50), (0.46, 0.50), (0.38, 0.41), (0.25, 0.28), (0.15, 0.16), (0.10, 0.085), (0.07, 0.06)]
    P = [(y * k * (snout if y > 1.25 else 1), z * k) for y, z in P]
    R_ = [(a * k * fat, b * k * fat) for a, b in R_]
    body = loft(ringed(P, R_, seg=26), M, name)
    subsurf(body, 1)
    # mouth: cut under the snout, with teeth
    mc = Sdf(0.03 * k)
    mc.ell((0, 1.60 * k, -0.20 * k * fat), (0.235 * k * fat, 0.25 * k, 0.085 * k), rot=(0.20, 0, 0))
    cut = mc.mesh(0.022 * k, mat("bek", hexc("5a1614"), 0.4), "mond")
    decimate(cut, 0.4)
    boolean(body, cut)
    parts = [body]
    if teeth:
        T_ = mat("tand", hexc("f2efe4"), 0.25)
        for row, (z0, s_) in enumerate(((-0.150, -1), (-0.265, 1))):
            for i in range(-7, 8):
                a = i / 7 * 1.25
                x, y = math.sin(a) * 0.205 * k * fat, 1.60 * k + math.cos(a) * 0.215 * k
                h = 0.045 * k * (1 - 0.35 * abs(i) / 7)
                parts.append(mesh("t", [(x - 0.013 * k, y, z0 * k * fat), (x + 0.013 * k, y, z0 * k * fat), (x, y + 0.008 * k, z0 * k * fat + s_ * h), (x, y - 0.010 * k, z0 * k * fat)], [(0, 1, 2), (1, 3, 2), (3, 0, 2)], T_, smooth=False))
    q = lambda *v: [tuple(np.array(p_) * k) for p_ in v]
    f = [fin(q((0, 0.42, 0.40 * fat), (0, -0.18, 0.42 * fat), (0, -0.40, 0.98), (0, -0.10, 1.02)), 0.035 * k, M), fin(q((0, -1.18, 0.20), (0, -1.36, 0.17), (0, -1.46, 0.33), (0, -1.36, 0.33)), 0.012 * k, M)]
    for s_ in (-1, 1):
        f.append(fin(q((s_ * 0.36 * fat, 0.95, -0.24), (s_ * 0.34 * fat, 0.42, -0.24), (s_ * 1.18, 0.02, -0.52), (s_ * 1.22, 0.34, -0.50)), 0.035 * k, M))
        f.append(fin(q((s_ * 0.18 * fat, -0.82, -0.18), (s_ * 0.16 * fat, -1.06, -0.16), (s_ * 0.36, -1.20, -0.34), (s_ * 0.38, -1.05, -0.34)), 0.014 * k, M))
        f.append(sphere(0.034 * k, (s_ * 0.268 * k * fat, 1.72 * k * (0.5 + snout / 2), 0.095 * k), seg=12, rings=8, m=mat("haaioog", (0.004, 0.004, 0.005), 0.06)))
    f.append(fin(q((0, -1.93, 0.13), (0, -2.12, 0.10), (0, -2.62, 0.92), (0, -2.48, 0.98)), 0.024 * k, M))
    f.append(fin(q((0, -1.93, 0.09), (0, -2.10, 0.12), (0, -2.42, -0.48), (0, -2.30, -0.52)), 0.022 * k, M))
    o = join(parts + f, name)
    co = getco(o) / k
    nz = np.zeros(len(co) * 3)
    o.data.vertices.foreach_get("normal", nz)
    nz = nz.reshape(-1, 3)[:, 2]
    n = fbm(co[:, 1] * 3.2, co[:, 0] * 3 + co[:, 2] * 3, 4, 3) - 0.5
    line = -0.03 + n * 0.12 + 0.03 * co[:, 1]
    w = np.clip((co[:, 2] - line) * 14 + 0.5, 0, 1)
    finp = np.abs(co[:, 0]) > 0.50
    w = np.where(finp, np.clip(nz * 3 + 0.5, 0, 1), w)
    w = np.where(co[:, 1] < -1.9, 0.9, w)
    c = np.array(hexc(belly)) * (1 - w[:, None]) + np.array(hexc(top)) * w[:, None]
    c *= (0.86 + 0.5 * (fbm(co[:, 1] * 7, co[:, 0] * 7 + co[:, 2] * 9, 5, 8) - 0.35))[:, None]
    for g in range(5):  # gill slits
        d = np.abs(co[:, 1] - (1.02 - g * 0.075) - 0.05 * co[:, 2]) / 0.013
        m = (np.abs(co[:, 2] - 0.02) < 0.20) & (np.abs(co[:, 0]) > 0.2) & ~finp
        c = np.where((m & (d < 1.4))[:, None], c * 0.35, c)
    if tips:
        t = np.clip((np.abs(co[:, 0]) - 1.0) * 8, 0, 1) + np.clip((co[:, 2] - 0.86) * 9, 0, 1) * (co[:, 1] > -1) + np.clip((co[:, 2] - 0.8) * 9, 0, 1) * (co[:, 1] < -2)
        c = c * (1 - np.clip(t, 0, 1)[:, None]) + np.array(hexc(tips)) * np.clip(t, 0, 1)[:, None]
    # materials other than the skin keep their own colour
    keep = np.zeros(len(co), bool)
    for p_ in o.data.polygons:
        if o.data.materials[p_.material_index].name != "haaihuid":
            for v in p_.vertices:
                keep[v] = True
    c[keep] = 1
    setcol(o, c)
    return o


def cage():
    """2.3 x 1.7 x 2.4 m, opening on the +y side in the middle; origin at the floor"""
    p = []
    X, Y, H = 1.15, 0.85, 2.4
    for x in (-X, X):
        for y in (-Y, Y):
            p.append(cyl(0.035, H, (x, y, H / 2), seg=12, m=ST))
    for z in (0.03, 0.75, 1.85, H):
        for y in (-Y, Y):
            p.append(cyl(0.028, 2 * X, (0, y, z), "x", seg=10, m=ST))
        for x in (-X, X):
            p.append(cyl(0.028, 2 * Y, (x, 0, z), "y", seg=10, m=ST))
    for x in np.linspace(-X, X, 12)[1:-1]:
        for y in (-Y, Y):
            p.append(cyl(0.011, 0.75, (x, y, 0.39), seg=6, m=ST))
            p.append(cyl(0.011, 0.55, (x, y, 2.12), seg=6, m=ST))
    for y in np.linspace(-Y, Y, 9)[1:-1]:
        for x in (-X, X):
            p.append(cyl(0.011, 0.75, (x, y, 0.39), seg=6, m=ST))
            p.append(cyl(0.011, 0.55, (x, y, 2.12), seg=6, m=ST))
        p.append(cyl(0.011, 2 * X, (0, y, H), "x", seg=6, m=ST))
        p.append(cyl(0.014, 2 * X, (0, y, 0.03), "x", seg=6, m=ST))
    for x in (-X, X):
        p.append(cyl(0.16, 1.5, (x, 0, H + 0.14), "y", seg=16, bv=0.05, m=YE))
    p.append(tube([(-X, -Y, H), (0, 0, H + 1.3), (X, Y, H)], r=0.012, seg=6, m=DK, sm=False))
    p.append(tube([(X, -Y, H), (0, 0, H + 1.3), (-X, Y, H)], r=0.012, seg=6, m=DK, sm=False))
    p.append(cyl(0.012, 14, (0, 0, H + 8.3), seg=6, m=DK))
    return join(p, "kooi")


def rig():
    """underwater camera with two gloved hands, lens towards +y"""
    H_ = mat("huis", hexc("1c1e21"), 0.45, 0.3)
    p = [box((0.19, 0.10, 0.145), (0, 0, 0), bv=0.02, seg=3, m=H_), lathe([(0.0, 0.0), (0.075, 0.0), (0.075, 0.05), (0.066, 0.07), (0.062, 0.05), (0.0, 0.045)], 26, H_, loc=(0, 0.05, 0), rot=(-math.pi / 2, 0, 0)), sphere(0.058, (0, 0.085, 0), (1, 0.6, 1), seg=20, rings=10, m=mat("lens", (0.01, 0.015, 0.03), 0.03, 0.4))]
    p.append(box((0.135, 0.006, 0.09), (0, -0.052, 0.005), bv=0.004, m=mat("schermpje", (0.01, 0.03, 0.05), 0.1, emit=(0.10, 0.45, 0.60, 0.8))))
    for i, x in enumerate((-0.06, -0.02, 0.02, 0.06)):
        p.append(cyl(0.008, 0.012, (x, -0.052, -0.055), "y", seg=10, m=mat("knop%d" % (i % 2), hexc("c8261d" if i == 3 else "9a9ea2"), 0.4)))
    for s_ in (-1, 1):
        p.append(tube([(s_ * 0.095, 0, -0.05), (s_ * 0.17, 0, -0.06), (s_ * 0.18, 0, 0.02), (s_ * 0.165, 0, 0.08), (s_ * 0.09, 0, 0.07)], r=0.016, seg=12, n=6, m=DK))
        p.append(tube([(s_ * 0.165, 0, 0.08), (s_ * 0.30, 0.0, 0.12), (s_ * 0.33, 0.05, 0.17)], r=0.010, seg=8, m=mat("arm_alu", hexc("b0b4b8"), 0.35, 0.8)))
        p.append(place(lathe([(0.0, 0.0), (0.05, 0.0), (0.055, 0.10), (0.05, 0.11), (0.0, 0.108)], 20, H_), (s_ * 0.33, 0.03, 0.19), (-math.pi / 2 - 0.1, 0, 0)))
        p.append(cyl(0.044, 0.004, (s_ * 0.33, 0.142, 0.201), "y", seg=20, m=mat("flitser", (0.8, 0.8, 0.8), 0.2, emit=(1, 1, 0.95, 0.8))))
        h = hand("h", curl=(72, 80, 50), m=mat("neo_hand", hexc("15171a"), 0.7, tex="fabric", uv=22), m2=mat("neo_rand", hexc("1f4a8a"), 0.7), arm=mat("neo_mouw", hexc("1a1c20"), 0.7, tex="fabric", uv=22), armlen=0.40, tris=5000, thumb=((-0.5, 0.75, -0.5), (0.3, 0.8, -0.6), (0.75, 0.45, -0.6)))
        if s_ < 0:
            co = getco(h)
            co[:, 0] *= -1
            setco(h, co)
            h.data.flip_normals()
        M = Matrix.Translation(Vector((s_ * 0.180, 0.0, 0.02))) @ Euler((0.35, 0, s_ * -0.35)).to_matrix().to_4x4() @ Euler((0, s_ * math.pi / 2, 0)).to_matrix().to_4x4() @ Matrix.Translation(Vector((0, -0.040, 0.036)))
        h.data.transform(M)
        p.append(h)
    return join(p, "camera")


def arm():
    h = hand("arm_grijp", curl=(28, 34, 24), spread=6, thumb=((-0.7, 0.6, -0.3), (-0.2, 0.85, -0.4), (0.1, 0.9, -0.4)), m=mat("neo_hand", hexc("15171a"), 0.7, tex="fabric", uv=22), m2=mat("neo_rand", hexc("1f4a8a"), 0.7), arm=mat("neo_mouw", hexc("1a1c20"), 0.7, tex="fabric", uv=22), armlen=0.5, tris=5000)
    return h


# ---------------------------------------------------------------- reef life
def staghorn(name, col, seed):
    r = np.random.default_rng(seed)
    M = vm("koraal", 0.85)
    p = []

    def br(a, d, w, l, lv):
        b = a + d * l
        p.append(tube([a, (a + b) / 2 + r.normal(0, l * 0.06, 3), b], r=[w, w * 0.75, w * 0.55], seg=6, n=2, m=M))
        if lv < 3:
            for _ in range(2 + int(r.random() < 0.5)):
                e = d + r.normal(0, 0.55, 3)
                e[2] = abs(e[2]) * 0.8 + 0.25
                br(b, e / np.linalg.norm(e), w * 0.7, l * 0.78, lv + 1)

    for i in range(6):
        a = i * 1.05
        d = np.array((math.cos(a) * 0.8, math.sin(a) * 0.8, 0.9))
        br(np.array((math.cos(a) * 0.08, math.sin(a) * 0.08, -0.1)), d / np.linalg.norm(d), 0.045, 0.30, 0)
    o = join(p, name)
    co = getco(o)
    t = np.clip(np.linalg.norm(co, axis=1) / 1.0, 0, 1)[:, None]
    setcol(o, np.array(hexc(col)) * (0.45 + 0.6 * t) + np.array((0.6, 0.6, 0.55)) * np.clip(t - 0.75, 0, 1) * 1.5)
    decimate(o, 0.8)
    return o


def tablecoral(name, col, seed):
    p = [lathe([(0.12, -0.2), (0.09, 0.2), (0.16, 0.42)], 12, vm("koraal", 0.85))]
    for i, (z, r_) in enumerate(((0.45, 0.95), (0.72, 0.60))):
        a = np.linspace(0, 2 * math.pi, 48, endpoint=False)
        rad = r_ * (1 + 0.14 * np.sin(a * 3 + seed) + 0.07 * np.sin(a * 7 + seed * 2) + 0.03 * np.sin(a * 23))
        v = [(0, 0, z - 0.03), (0, 0, z - 0.10)] + [(math.cos(t) * q * f, math.sin(t) * q * f, z + dz + 0.03 * math.sin(t * 5 + seed)) for f, dz in ((0.5, 0.0), (1.0, 0.07), (0.98, 0.03), (0.5, -0.06)) for t, q in zip(a, rad)]
        f = [(0, 2 + j, 2 + (j + 1) % 48) for j in range(48)] + [(1, 2 + 144 + (j + 1) % 48, 2 + 144 + j) for j in range(48)]
        for k_ in range(3):
            f += [(2 + k_ * 48 + j, 2 + k_ * 48 + 48 + j, 2 + k_ * 48 + 48 + (j + 1) % 48, 2 + k_ * 48 + (j + 1) % 48) for j in range(48)]
        q_ = recalc(mesh("t", v, f, vm("koraal", 0.85)))
        p.append(place(q_, (i * 0.25, i * 0.1, 0)))
    o = join(p, name)
    co = getco(o)
    n = fbm(co[:, 0] * 16, co[:, 1] * 16, 3, seed)
    e = np.clip(np.hypot(co[:, 0], co[:, 1]) - 0.55, 0, 1) * 0.8
    setcol(o, np.array(hexc(col)) * (0.45 + 0.9 * n)[:, None] + e[:, None] * 0.35)
    return o


def brain(name, col, seed):
    s_ = Sdf(0.05).ell((0, 0, 0.12), (0.55, 0.5, 0.42))
    groove = lambda P: 0.018 * np.sin(38 * fbm(P[..., 0] * 2.6 + seed, P[..., 1] * 2.6 + P[..., 2] * 2.2, 3, seed)) + 0
    o = s_.mesh(0.026, vm("koraal", 0.85), name, noise=groove)
    decimate(o, 0.4)
    co = getco(o)
    g = 0.5 + 0.5 * np.sin(38 * fbm(co[:, 0] * 2.6 + seed, co[:, 1] * 2.6 + co[:, 2] * 2.2, 3, seed))
    setcol(o, np.array(hexc(col)) * (0.45 + 0.75 * (1 - g))[:, None])
    return o


def sponge(name, col, seed):
    r = np.random.default_rng(seed)
    p = []
    for i in range(7):
        a, d, h_ = r.uniform(0, 6.28), r.uniform(0.02, 0.24), r.uniform(0.4, 1.0)
        w = r.uniform(0.06, 0.10)
        o = lathe([(w * 0.7, -0.1), (w, h_ * 0.4), (w * 1.15, h_), (w * 0.95, h_ + 0.02), (w * 0.72, h_ - 0.03), (w * 0.5, h_ * 0.5)], 14, vm("koraal", 0.85))
        p.append(place(o, (math.cos(a) * d, math.sin(a) * d, 0), (r.normal(0, 0.16), r.normal(0, 0.16), 0)))
    o = join(p, name)
    jitter(o, 0.012, 14, seed)
    co = getco(o)
    setcol(o, np.array(hexc(col)) * (0.5 + 0.55 * np.clip(co[:, 2], 0, 1) + 0.35 * (fbm(co[:, 0] * 30, co[:, 2] * 30, 3) - 0.5))[:, None])
    return o


def seafan(name, col, seed):
    r = np.random.default_rng(seed)
    M = vm("waaier", 0.85)
    p = []

    def br(a, ang, l, w, lv):
        b = a + np.array((math.sin(ang), 0, math.cos(ang))) * l
        p.append(tube([a, b], r=[w, w * 0.7], seg=4, m=M, sm=False, caps=False))
        if lv < 6:
            for s_ in (-1, 1):
                if r.random() < 0.94:
                    br(b, ang + s_ * r.uniform(0.18, 0.5), l * 0.80, w * 0.70, lv + 1)

    br(np.array((0.0, 0, -0.1)), 0, 0.26, 0.020, 0)
    o = join(p, name)
    setcol(o, np.tile(np.array(hexc(col)), (len(o.data.vertices), 1)) * (0.8 + 0.5 * getco(o)[:, 2:3]))
    return o


def grasses(name, seed):
    r = np.random.default_rng(seed)
    V, F, C = [], [], []
    for i in range(18):
        a, d, h_ = r.uniform(0, 6.28), r.uniform(0, 0.25), r.uniform(0.5, 1.3)
        c, s_, w = math.cos(a), math.sin(a), 0.018
        k = len(V)
        for j in range(5):
            t = j / 4
            x, y, z = math.cos(a * 3) * d + 0.12 * t * t * c, math.sin(a * 3) * d + 0.12 * t * t * s_, h_ * t
            V += [(x - s_ * w * (1 - t * 0.7), y + c * w * (1 - t * 0.7), z), (x + s_ * w * (1 - t * 0.7), y - c * w * (1 - t * 0.7), z)]
            q = np.array(hexc("3f5a2a")) * (0.4 + 0.9 * t) + np.array((0.10, 0.09, 0.0)) * t
            C += [q, q]
        F += [(k + j * 2, k + j * 2 + 1, k + j * 2 + 3, k + j * 2 + 2) for j in range(4)]
    return mesh(name, V, F, vm("zeegras", 0.8, True), col=np.array(C))


def fish(name, L, prof, cols, mat_="vis"):
    """nose +y; cols = function(y/L, z) -> colour"""
    ys = np.linspace(0.5, -0.36, 9)
    secs = ringed([(y * L, 0) for y in ys], [(max(0.004, 0.10 * L * math.sin(math.pi * np.clip((0.5 - y) / 0.86, 0.02, 0.98)) ** 0.7), max(0.006, prof * L * math.sin(math.pi * np.clip((0.5 - y) / 0.86, 0.03, 0.95)) ** 0.8)) for y in ys], seg=10)
    M = vm(mat_, 0.35, True)
    p = [loft(secs, M, name)]
    t = lambda *v: [(0, y * L, z * L) for y, z in v]
    p.append(mesh("s", t((-0.33, 0), (-0.52, 0.20), (-0.46, 0), (-0.52, -0.20)), [(0, 1, 2), (0, 2, 3)], M))
    p.append(mesh("r", t((0.18, prof * 0.92), (-0.05, prof + 0.10), (-0.28, prof * 0.62)), [(0, 1, 2)], M))
    p.append(mesh("o", t((0.02, -prof * 0.95), (-0.12, -prof - 0.08), (-0.28, -prof * 0.6)), [(0, 1, 2)], M))
    for s_ in (-1, 1):
        p.append(sphere(0.020 * L * 1.4, (s_ * 0.062 * L, 0.36 * L, 0.04 * L), seg=6, rings=4, m=mat("visoog", (0.005, 0.005, 0.006), 0.1)))
    o = join(p, name)
    co = getco(o) / L
    setcol(o, np.array([cols(y, z, x) for x, y, z in co]))
    return o


def turtle():
    s_ = Sdf(0.05)
    s_.ell((0, 0, 0.02), (0.42, 0.52, 0.20)).sub((0, 0, -0.38), (0.9, 0.9, 0.32), k=0.05)
    sh = s_.mesh(0.022, vm("schildpad", 0.55), "schild")
    b = Sdf(0.04)
    b.cap((0, 0.45, 0.0), (0, 0.72, 0.05), 0.085, 0.085).ell((0, 0.80, 0.06), (0.085, 0.12, 0.08))
    for x in (-1, 1):
        b.cap((x * 0.34, 0.33, 0), (x * 0.66, 0.40, 0.0), 0.075, 0.07, k=0.05).cap((x * 0.66, 0.40, 0), (x * 1.0, 0.02, -0.02), 0.07, 0.025, k=0.05)
        b.cap((x * 0.24, -0.42, 0), (x * 0.40, -0.68, -0.02), 0.07, 0.035)
    fl = b.mesh(0.02, vm("schildpad", 0.55), "f")
    co = getco(fl)
    out = np.abs(co[:, 0]) > 0.3
    co[:, 2] = np.where(out, co[:, 2] * 0.35, co[:, 2])
    setco(fl, co)
    o = join([sh, fl], "schildpad")
    decimate(o, 0.45)
    co = getco(o)
    from_, _, cid = None, None, None
    n = fbm(co[:, 0] * 5, co[:, 1] * 5, 2, 3)
    cell = np.abs(np.sin(co[:, 0] * 14) * np.sin(co[:, 1] * 11 + np.floor(co[:, 0] * 4) * 1.5))
    top = (co[:, 2] > 0.02) & (np.abs(co[:, 0]) < 0.45) & (np.abs(co[:, 1]) < 0.53)
    c = np.where(top[:, None], np.array(hexc("6a4a24")) * (0.35 + 1.0 * np.clip(cell * 3, 0, 1))[:, None], np.array(hexc("7a8250")) * (0.5 + n)[:, None])
    c = np.where((co[:, 2] < -0.06)[:, None], np.array(hexc("d8cfa0")), c)
    setcol(o, c)
    return o


def manta():
    v = []
    na, nb = 25, 9
    f = []
    for side in (1, -1):
        base = len(v)
        for i in range(na):
            u = i / (na - 1) * 2 - 1
            w = 1.7 * u
            ch = 1.25 * (1 - abs(u) ** 1.35) ** 0.8 + 0.03
            y0 = 0.62 - 0.55 * abs(u) ** 1.5
            for j in range(nb):
                t = j / (nb - 1)
                th = 0.16 * (1 - abs(u)) ** 1.1 * math.sin(math.pi * t ** 0.7) + 0.004
                v.append((w, y0 - ch * t, side * th))
        for i in range(na - 1):
            for j in range(nb - 1):
                a = base + i * nb + j
                q = (a, a + nb, a + nb + 1, a + 1)
                f.append(q if side < 0 else q[::-1])
    M = vm("manta", 0.5)
    p = [mesh("m", v, f, M), tube([(0, -0.6, 0.02), (0, -1.2, 0.02), (0, -2.2, 0.0)], r=[0.03, 0.012, 0.004], seg=6, m=M)]
    for x in (-1, 1):
        p.append(tube([(x * 0.24, 0.55, 0.0), (x * 0.26, 0.78, -0.03), (x * 0.18, 0.95, -0.08)], r=[0.05, 0.045, 0.02], seg=8, m=M, flat=0.4))
    o = join(p, "manta")
    recalc(o)
    co = getco(o)
    n = np.zeros(len(co) * 3)
    o.data.vertices.foreach_get("normal", n)
    w = np.clip(n.reshape(-1, 3)[:, 2] * 4 + 0.5, 0, 1)[:, None]
    sp = (np.hypot(np.abs(co[:, 0]) - 0.42, co[:, 1] - 0.25) < 0.22)[:, None]
    setcol(o, np.where(w > 0.5, np.where(sp, np.array(hexc("9aa2a8")), np.array(hexc("1c2024"))), np.array(hexc("d8dcdc"))))
    return o


def wreck():
    """broken fishing boat lying on its keel, bow towards +y"""
    R_ = mat("roest", (0.42, 0.30, 0.22), 0.9, tex="reef", uv=0.5)
    R2 = mat("roest2", (0.30, 0.26, 0.24), 0.9, tex="reef", uv=0.7, double=True)
    secs = []
    for y, w, zk, zt in ((-9, 2.1, 0.5, 3.3), (-8, 2.6, 0.2, 3.2), (-5, 3.0, 0.0, 3.0), (-1.5, 3.1, 0.0, 3.0)):
        secs.append((y, w, zk, zt))
    p = []

    def hull(st):
        s_ = []
        for y, w, zk, zt in st:
            pr = [(-w, zt), (-w * 0.98, zt * 0.6 + zk * 0.4), (-w * 0.75, zk + (zt - zk) * 0.22), (-w * 0.25, zk + 0.05), (0, zk), (w * 0.25, zk + 0.05), (w * 0.75, zk + (zt - zk) * 0.22), (w * 0.98, zt * 0.6 + zk * 0.4), (w, zt)]
            pr = spline(np.array([(x, y, z) for x, z in pr]), 3)
            s_.append(pr)
        o = loft(s_, R2, "hull", closed=False)
        md = o.modifiers.new("s", "SOLIDIFY")
        md.thickness = 0.07
        apply_mods(o)
        return o

    a = hull(secs)
    b = hull([(1.2, 3.0, 0.0, 3.0), (4, 2.7, 0.0, 3.1), (6.5, 1.8, 0.3, 3.5), (8.3, 0.7, 0.9, 3.9), (9.2, 0.08, 1.6, 4.2)])
    place(b, (0.8, 0.6, -0.3), (0.05, 0.16, 0.16))
    p += [a, b]
    p.append(box((5.2, 6.4, 0.12), (0, -5.2, 2.55), m=R_))
    p.append(box((3.2, 2.8, 2.3), (0, -6.6, 3.8), m=R_))
    for x in (-0.9, 0.0, 0.9):
        p.append(box((0.65, 0.12, 0.6), (x, -5.18, 4.25), m=DK))
    p.append(box((3.6, 3.2, 0.12), (0, -6.6, 5.0), m=R_))
    p.append(cyl(0.12, 5.5, (0.2, -3.6, 4.6), rot=(0.5, 0.2, 0), seg=10, m=R_))
    p.append(cyl(0.35, 1.6, (0, -7.8, 5.4), rot=(0.1, 0.1, 0), seg=14, m=R_))
    r = np.random.default_rng(4)
    for i in range(7):
        y = -1.2 + i * 0.4
        p.append(box((r.uniform(0.3, 1.2), r.uniform(0.3, 0.9), 0.05), (r.uniform(-2, 2), y, r.uniform(0.0, 0.35)), (r.normal(0, 0.5), r.normal(0, 0.5), r.uniform(0, 3)), m=R_))
    for y in np.arange(-8, -1.6, 1.0):
        w = 2.9
        p.append(tube([(-w * 0.95, y, 2.6), (-w * 0.75, y, 0.8), (0, y, 0.15), (w * 0.75, y, 0.8), (w * 0.95, y, 2.6)], r=0.05, seg=6, m=R_))
    o = join(p, "wrak")
    boxuv(o, 1.0)
    return o


def ring_box():
    p = [lathe([(0.0085, -0.002), (0.0105, -0.002), (0.0110, 0.0), (0.0105, 0.002), (0.0085, 0.002), (0.0085, -0.002)], 40, mat("goud", hexc("e0a83a"), 0.12, 1.0, emit=(1.0, 0.62, 0.12, 0.6)))]
    for q in p:
        q.data.transform(Matrix.Scale(3.2, 4))
    return join(p, "ring")


def boat():
    """hull seen from below, keel down, at z=0 the water line"""
    B_ = mat("romp_blauw", hexc("1c3f6a"), 0.5)
    s_ = []
    for y, w, zk in ((-4.2, 1.35, -0.45), (-2, 1.45, -0.6), (1, 1.35, -0.62), (3, 0.85, -0.5), (4.4, 0.10, -0.15)):
        s_.append([(w * math.cos(t), y, 0.35 if math.sin(t) > 0 else zk * abs(math.sin(t)) ** 0.8) for t in np.linspace(0, 2 * math.pi, 24, endpoint=False)])
    p = [loft(s_, B_, "h"), box((0.10, 0.9, 0.5), (0, -4.4, -0.75), m=DK), lathe([(0.0, -0.05), (0.26, -0.03), (0.26, 0.03), (0.0, 0.05)], 14, ST, loc=(0, -4.95, -0.85), rot=(math.pi / 2, 0, 0))]
    p.append(tube([(1.2, -3.6, 0.2), (1.35, -3.9, -1.6)], r=0.02, seg=6, m=ST, sm=False))
    p.append(tube([(0.8, -3.6, 0.2), (0.95, -3.9, -1.6)], r=0.02, seg=6, m=ST, sm=False))
    for i in range(5):
        p.append(cyl(0.018, 0.4, (1.1 + i * 0.02, -3.65 - i * 0.055, -0.1 - i * 0.33), "x", seg=6, m=ST))
    return join(p, "boot")


tang = lambda y, z, x: np.array(hexc("f2c41c")) * (1.0 if y > -0.40 else 1.15)
blue = lambda y, z, x: np.array(hexc("1c5fd0")) if abs(z + 0.02) > 0.045 else np.array(hexc("f0d040"))
silver = lambda y, z, x: np.array(hexc("4a6a7c")) * (1 if z > 0.03 else 2.6)
obs = [shark("haai_wit", 4.6, 1.08, "4a5258", "d8dcda"), shark("haai_rif", 2.5, 0.80, "5d6b70", "ccd4d2", 0.96, tips="1a1c1e", teeth=False), cage(), rig(), arm(), staghorn("kor_tak1", "c8783a", 1), staghorn("kor_tak2", "6a7ac0", 2), tablecoral("kor_tafel1", "a8885a", 1), tablecoral("kor_tafel2", "8a5a78", 4), brain("kor_brein", "8a9a4a", 2), sponge("spons1", "d8a82c", 1), sponge("spons2", "a0408a", 6), seafan("waaier", "a83a5a", 3), grasses("zeegras", 2),
       fish("vis_geel", 0.20, 0.30, tang), fish("vis_blauw", 0.24, 0.17, blue), fish("vis_zilver", 0.34, 0.12, silver), turtle(), manta(), wreck(), ring_box(), boat()]
bake_ao([o for o in obs if not o.name.startswith(("vis_", "ring", "zeegras"))], dist=0.5, samples=12, strength=0.75)
if "-s" in sys.argv:
    for i_, o_ in enumerate(obs):
        o_.location = ((i_ % 8) * 3.0 - 10, (i_ // 8) * 5.0, 0)
        o_.rotation_euler = (0, 0, 2.2)
    bpy.data.objects["wrak"].location = (0, 40, 0)
    bpy.data.objects["camera"].location = (0.0, -7.0, 2.6)
    bpy.data.objects["camera"].rotation_euler = (0, 0, 2.6)
    shot(OUT + "/l7.png", cam=(0.5, -9.5, 4.0), look=(0.5, 3, 0.2), fov=66, res=(1200, 600), spp=16)
    for o_ in obs:
        o_.location, o_.rotation_euler = (0, 0, 0), (0, 0, 0)
export("level7", obs)

# ---------------------------------------------------------------- the reef: sand gullies between ridges, drop-off on one side
G = 1.5
N = 200
x0 = y0 = -150.0
X, Y = np.meshgrid(x0 + np.arange(N) * G, y0 + np.arange(N) * G, indexing="ij")
WR = (92.0, 70.0)  # wreck
wx, wy = 14 * (fbm(X / 40, Y / 40, 3, 5) - 0.5), 14 * (fbm(X / 40 + 9, Y / 40, 3, 6) - 0.5)
rid = fbm((X + wx) / 26, (Y + wy) / 26, 5, 2, ridged=True)
h = -17.5 + 7.0 * sst(0.34, 0.70, rid) + 2.4 * (fbm(X / 9, Y / 9, 5, 7) - 0.5) * sst(0.3, 0.6, rid)
cl = np.minimum(np.hypot(X, Y) / 16, np.hypot(X - WR[0], Y - WR[1]) / 20)  # clearings: under the cage and around the wreck
# a sandy path from the cage to the wreck
t = np.clip((X * WR[0] + Y * WR[1]) / (WR[0] ** 2 + WR[1] ** 2), 0, 1)
wob = 12 * np.sin(t * 7) * np.sin(t * math.pi)
L_ = math.hypot(*WR)
nxp, nyp = -WR[1] / L_, WR[0] / L_
dp = np.hypot(X - WR[0] * t - nxp * wob, Y - WR[1] * t - nyp * wob)
cl = np.minimum(cl, dp / 4.6)
k = sst(0.55, 1.35, cl)
h = h * k + (-17.8 + 0.5 * fbm(X / 14, Y / 14, 3, 9)) * (1 - k)
h -= 38 * sst(70, 128, -Y + 12 * np.sin(X / 23)) ** 1.4  # the drop-off
sp = np.zeros((N, N, 4))
reef = sst(-17.4, -15.6, h) * sst(0.2, 0.5, k) + sst(-20, -26, h)
sp[..., 0] = 1 - np.clip(reef, 0, 1)
sp[..., 1] = np.clip(reef, 0, 1)
sl = slope(h, G)


def spread(n, ok, seed, a_, b_, sink=0.05):
    r = np.random.default_rng(seed)
    x, y = r.uniform(x0 + 8, x0 + N * G - 10, n), r.uniform(y0 + 40, y0 + N * G - 10, n)
    zz, ss_, kk, rf = sample(h, x0, y0, G, x, y), sample(sl, x0, y0, G, x, y), sample(cl, x0, y0, G, x, y), sample(sp[..., 1], x0, y0, G, x, y)
    m = ok(rf, ss_, kk, r.random(n), fbm(x / 13 + seed, y / 13, 3, seed))
    x, y, zz = x[m], y[m], zz[m]
    return items(x, y, zz - sink, r.uniform(0, 6.28, len(x)), r.uniform(a_, b_, len(x)))


T = {}
for i, (nm, n, a_, b_, lim) in enumerate((("kor_tak1", 5200, 0.8, 2.0, 0.52), ("kor_tak2", 4200, 0.8, 1.9, 0.53), ("kor_tafel1", 3600, 0.8, 2.2, 0.53), ("kor_tafel2", 2600, 0.8, 2.0, 0.55), ("kor_brein", 4200, 0.6, 2.2, 0.50), ("spons1", 2600, 0.8, 1.9, 0.54), ("spons2", 2600, 0.8, 1.9, 0.54), ("waaier", 3400, 0.8, 1.9, 0.52))):
    T[nm] = spread(n, lambda rf, s_, k_, q, c_, lim=lim: (rf > 0.35) & (k_ > 0.95) & (s_ < 1.5) & (c_ > lim - 0.055) & (q < 0.8), 20 + i, a_, b_)
T["zeegras"] = spread(9000, lambda rf, s_, k_, q, c_: (rf < 0.4) & (k_ > 0.75) & (c_ > 0.55) & (q < 0.6), 40, 0.5, 1.2)
print({a_: len(b_) // 5 for a_, b_ in T.items()})
save("level7", dict(h=height_json(h, x0, y0, G, None, sp), wreck=[WR[0], -WR[1]], items=T))
