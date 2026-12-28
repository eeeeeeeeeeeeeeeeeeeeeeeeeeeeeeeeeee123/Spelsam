"""Level 8: the Amazon. Machete, liana curtains, snake head, jaguar, monkey, balsa trees, raft, mossy rocks, macaws, and a hotel."""
import bpy
from voertuig import *
from dieren import part, cut, paint_
from mensen import plat
from terrain import boulder
from lib import fbm, setcol

SHOW = os.environ.get("SHOW")
BA = lambda: mat("bast8", hexc("8a7a64"), 0.95, tex="bark", uv=0.5)
MOS = lambda c="5a7a34": KL(c, 0.95)
RIET = lambda: mat("riet8", hexc("a08a5a"), 0.95, tex="z_stoppel", uv=0.6)
r = np.random.default_rng(8)


def kleur(c, a=0.8, b=0.35, f=8):
    h = np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2
    return lambda co: h * np.clip(a + b * fbm(co[:, 0] * f, co[:, 1] * f + co[:, 2] * 3, 4, 3), 0.3, 1.3)[:, None]


def blad(p, d, l, w, m, n=(0, 0, 1)):
    """one pointed leaf from p along d"""
    p, d, n = np.array(p, float), np.array(d, float), np.array(n, float)
    d /= np.linalg.norm(d) + 1e-9
    s = np.cross(d, n)
    s /= np.linalg.norm(s) + 1e-9
    u = np.cross(s, d)
    v = [p, p + d * l * 0.4 + s * w + u * 0.12 * l, p + d * l * 0.45 + u * 0.05 * l, p + d * l * 0.4 - s * w + u * 0.12 * l, p + d * l]
    o = mesh("blad", v, [(0, 1, 2), (0, 2, 3), (1, 4, 2), (2, 4, 3)], m, smooth=False)
    m.use_backface_culling = False
    return o


def gordijn(name, seed):
    """vines that hang across the path, 4.4 m wide, 3.4 m high; origin on the ground"""
    q = np.random.default_rng(seed)
    G1, G2, L = KL("5a6a2a", 0.9), KL("7a6a3e", 0.95), [KL(c, 0.7) for c in ("3a7a24", "4e9030", "2c6420")]
    p = []
    for i in range(15):
        x = -2.1 + 4.2 * i / 14 + q.uniform(-0.12, 0.12)
        z0 = q.uniform(0.15, 1.1)
        w = q.uniform(0.05, 0.22)
        pts = [(x + w * math.sin(t * 5 + i), q.uniform(-0.15, 0.15), 3.5 + (z0 - 3.5) * t) for t in np.linspace(0, 1, 6)]
        p.append(tube(pts, r=0.014 + 0.016 * q.random(), seg=5, n=3, m=G1 if i % 3 else G2))
        for k in range(11):
            t = q.uniform(0.05, 1)
            a = q.uniform(0, 2 * P)
            c = (x + w * math.sin(t * 5 + i), q.uniform(-0.1, 0.1), 3.5 + (z0 - 3.5) * t)
            p.append(blad(c, (math.cos(a), math.sin(a), -0.7), q.uniform(0.16, 0.34), q.uniform(0.04, 0.085), L[k % 3]))
    for i in range(4):  # loops from side to side
        z = 0.9 + i * 0.62
        p.append(tube([(-2.2, 0, z + 0.4), (-0.8, 0.08, z - 0.15), (0.7, -0.08, z - 0.1), (2.2, 0, z + 0.5)], r=0.022, seg=5, n=4, m=G2))
    return join(p, name)


def slangkop():
    """head looks along +y, neck at the origin; colours come from the vertices (the body is made in the game)"""
    M = KL("ffffff", 0.35)
    def verf(co):
        x, y, z = co.T
        g = np.array((0.055, 0.21, 0.03)) * (0.8 + 0.5 * fbm(x * 30, y * 24, 3, 2))[:, None]
        buik = np.array((0.62, 0.58, 0.20))
        k = np.clip((-z - 0.005) / 0.02, 0, 1)[:, None]
        st = np.clip(1.5 - np.abs(z - 0.012 - 0.03 * np.abs(y - 0.12)) / 0.006, 0, 1)[:, None]
        return (g * (1 - k) + buik * k) * (1 - 0.85 * st)
    b = Sdf(0.03).cap((0, -0.03, 0), (0, 0.06, 0.004), 0.050, 0.056).ell((0, 0.11, 0.010), (0.078, 0.085, 0.042)).cap((0, 0.15, 0.010), (0, 0.235, 0.006), 0.052, 0.034)
    for s in (-1, 1):
        b.ell((s * 0.045, 0.145, 0.040), (0.022, 0.028, 0.016), k=0.012)
    o = paint_(cut(b.mesh(0.0085, M, "kop"), 1100), verf)
    ex = []
    for s in (-1, 1):
        ex += [sphere(0.0135, (s * 0.056, 0.152, 0.040), seg=9, rings=7, m=KL("e8c020", 0.1)), sphere(0.008, (s * 0.0655, 0.155, 0.041), (0.5, 0.5, 1.3), seg=6, rings=5, m=KL("050403", 0.1)), cyl(0.006, 0.045, (s * 0.024, 0.205, -0.030), seg=5, r2=0.0012, rot=(P, 0, 0), m=KL("f4efe0", 0.2))]
    ex.append(box((0.06, 0.13, 0.010), (0, 0.165, -0.022), m=KL("d88a90", 0.4)))
    a = join([o] + ex, "slangkop")
    k = Sdf(0.02).cap((0, 0.04, -0.030), (0, 0.13, -0.036), 0.040, 0.044).cap((0, 0.13, -0.036), (0, 0.225, -0.030), 0.040, 0.026)
    kk = paint_(cut(k.mesh(0.009, M, "kaak"), 420), lambda co: np.array((0.60, 0.56, 0.22)) * np.ones((len(co), 1)))
    t = join([kk, box((0.052, 0.13, 0.008), (0, 0.155, -0.004), m=KL("d88a90", 0.4)), tube([(0, 0.18, 0.004), (0, 0.27, 0.004), (0.014, 0.31, 0.012)], r=0.004, seg=4, n=2, m=KL("a01818")), tube([(0, 0.27, 0.004), (-0.014, 0.31, 0.012)], r=0.004, seg=4, n=1, m=KL("a01818"))])
    return [a, part(t, "slangkop_p_kaak", (0, 0.05, -0.02))]


def jaguar():
    M = KL("fffff0", 0.7)
    q = np.random.default_rng(4)

    def vlek(co):
        x, y, z = co.T
        # rosettes: rings around jittered cells in (y, along the side)
        ang = np.arctan2(x, (z - 0.55)) * 0.24
        u, v = y / 0.115 + 0.5 * (np.floor(ang / 0.10) % 2), ang / 0.10
        cu, cv = np.floor(u), np.floor(v)
        h = np.sin(cu * 12.9 + cv * 78.2) * 43758.5
        jx, jy = (h % 1) * 0.36 - 0.18, ((h * 1.7) % 1) * 0.36 - 0.18
        d = np.hypot(u - cu - 0.5 - jx, v - cv - 0.5 - jy)
        ring = np.clip(1.4 - np.abs(d - 0.30) / 0.105, 0, 1)
        dot = np.clip(1.5 - d / 0.075, 0, 1) * (((h * 3.1) % 1) > 0.5)
        st = np.maximum(ring, dot)
        kop = (y > 0.62) | (z < 0.36)
        n = np.sin(y * 105 + 3 * np.sin(x * 60)) * np.sin(x * 95 + z * 60)
        st = np.where(kop, np.clip(n * 2.4 - 0.7, 0, 1), st)
        g = np.array((0.80, 0.44, 0.13)) * (0.88 + 0.25 * fbm(y * 7, z * 7, 3, 3))[:, None]
        w = np.clip((0.50 - z) / 0.10, 0, 1) * (np.abs(x) < 0.13) * (y < 0.66)
        w = np.maximum(w, np.clip((y - 0.93) / 0.05, 0, 1) * np.clip((0.80 - z) / 0.03, 0, 1))[:, None]
        g = g * (1 - w) + np.array((0.92, 0.86, 0.76)) * w
        return g * (1 - 0.93 * st[:, None])
    b = Sdf(0.09).ell((0, 0.30, 0.60), (0.165, 0.30, 0.20)).ell((0, -0.10, 0.575), (0.155, 0.38, 0.165)).ell((0, -0.44, 0.60), (0.16, 0.26, 0.19)).cap((0, 0.48, 0.68), (0, 0.74, 0.78), 0.13, 0.115)
    b.ell((0, 0.84, 0.81), (0.125, 0.135, 0.115), k=0.05).cap((0, 0.92, 0.775), (0, 1.00, 0.765), 0.070, 0.058, k=0.03)
    for s in (-1, 1):
        b.ell((s * 0.095, 0.80, 0.925), (0.038, 0.02, 0.042), k=0.02).ell((s * 0.13, 0.26, 0.52), (0.075, 0.13, 0.17)).ell((s * 0.12, -0.46, 0.50), (0.085, 0.15, 0.17))
    o = paint_(b.mesh(0.0165, M, "lijf"), vlek)
    cut(o, 9000)
    ex = []
    for s in (-1, 1):
        ex += [sphere(0.0185, (s * 0.057, 0.945, 0.845), seg=10, rings=8, m=KL("d8b020", 0.08)), sphere(0.0095, (s * 0.0615, 0.9605, 0.8465), seg=7, rings=6, m=KL("050403", 0.05))]
    ex += [sphere(0.021, (0, 1.052, 0.79), (1.3, 0.7, 0.8), seg=8, rings=6, m=KL("3a1c18", 0.4))]
    a = join([o] + ex, "jaguar")
    st = cut(Sdf(0.02).path([(0, -0.66, 0.66), (0, -0.90, 0.52), (0, -1.14, 0.34), (0, -1.36, 0.34)], [0.045, 0.036, 0.032, 0.026]).mesh(0.014, M, "staart"), 700)
    paint_(st, lambda co: np.where(np.sin(co[:, 1] * 48) > 0.35, 0.05, 1.0)[:, None] * np.array((0.80, 0.46, 0.15)))
    out = [a, part(st, "jaguar_p_staart", (0, -0.64, 0.66))]
    for t, x, y in (("LV", -0.12, 0.30), ("RV", 0.12, 0.30), ("LA", -0.12, -0.46), ("RA", 0.12, -0.46)):
        kk = 1 if "V" in t else -1
        pts = [(x, y, 0.50), (x, y - 0.045 * kk, 0.27), (x, y - (0 if kk > 0 else 0.03), 0.06), (x, y + 0.05, 0.035)]
        q_ = cut(Sdf(0.025).path(pts, [0.085, 0.052, 0.038, 0.045]).mesh(0.0145, M, "poot"), 900)
        paint_(q_, vlek)
        out.append(part(q_, f"jaguar_p_{t}", (x, y, 0.50)))
    return out


def aap():
    M = KL("fffff1", 0.9)
    verf = lambda co: np.where((co[:, 1] > 0.155) & (co[:, 2] > 0.40) & (co[:, 2] < 0.56), 1, 0)[:, None] * np.array((0.52, 0.30, 0.20)) + np.where((co[:, 1] > 0.155) & (co[:, 2] > 0.40) & (co[:, 2] < 0.56), 0, 1)[:, None] * np.array((0.115, 0.062, 0.03)) * np.clip(0.8 + 0.6 * fbm(co[:, 0] * 14, co[:, 2] * 14, 4, 2), 0.4, 1.5)[:, None]
    b = Sdf(0.05).ell((0, 0, 0.17), (0.125, 0.115, 0.17)).ell((0, 0.04, 0.33), (0.105, 0.09, 0.10)).ell((0, 0.09, 0.485), (0.088, 0.088, 0.092), k=0.03).ell((0, 0.165, 0.455), (0.042, 0.03, 0.034), k=0.02)
    for s in (-1, 1):
        b.ell((s * 0.092, 0.085, 0.495), (0.02, 0.014, 0.028), k=0.01).cap((s * 0.09, 0.02, 0.09), (s * 0.15, 0.20, 0.15), 0.05, 0.036, k=0.02).cap((s * 0.15, 0.20, 0.15), (s * 0.12, 0.23, -0.02), 0.034, 0.026, k=0.02)
    o = paint_(cut(b.mesh(0.0145, M, "lijf"), 2200), verf)
    ex = [sphere(0.0125, (s * 0.030, 0.172, 0.500), seg=7, rings=6, m=KL("080605", 0.1)) for s in (-1, 1)]
    ex += [tube([(0, -0.10, 0.06), (0, -0.24, -0.05), (0.04, -0.27, -0.28), (0.02, -0.16, -0.42), (-0.02, -0.10, -0.34)], r=[0.025, 0.02, 0.018, 0.016, 0.012], seg=7, n=4, m=KL("4a2c18", 0.9)), tube([(-0.09, 0.04, 0.35), (-0.19, 0.12, 0.24), (-0.14, 0.23, 0.17)], r=[0.036, 0.028, 0.024], seg=7, n=3, m=KL("4a2c18", 0.9))]
    arm = tube([(0.09, 0.04, 0.35), (0.20, 0.05, 0.47), (0.21, 0.09, 0.64)], r=[0.036, 0.028, 0.026], seg=7, n=3, m=KL("4a2c18", 0.9))
    return [join([o] + ex, "aap"), part(arm, "aap_p_arm", (0.09, 0.04, 0.35))]


def los():
    o = []
    # machete with your hand
    ST, HT = KL("9a8a70", 0.45), HOUT("5a3a22")
    p = [extrude([(-0.018, 0), (-0.030, 0.30), (-0.052, 0.42), (-0.030, 0.50), (0.012, 0.47), (0.022, 0.30), (0.018, 0)], 0.004, ST, bv=0.001, loc=(0, 0.002, 0.075), rot=(P / 2, 0, 0)), box((0.034, 0.026, 0.15), (0, 0, 0.0), bv=0.008, seg=2, m=HT)] + [cyl(0.005, 0.03, (0, 0, z), "y", seg=8, m=ST) for z in (-0.04, 0.035)]
    hd = Sdf(0.018).ell((0.014, -0.012, -0.012), (0.040, 0.034, 0.050))
    for k in range(4):
        z = 0.034 - k * 0.023
        hd.path([(0.036, -0.02, z), (0.020, 0.032, z), (-0.024, 0.028, z), (-0.028, -0.006, z)], [0.012, 0.0125, 0.011, 0.010])
    hd.path([(0.02, -0.04, 0.00), (-0.012, -0.036, 0.042), (-0.028, -0.004, 0.052)], [0.017, 0.013, 0.011]).cap((0.02, -0.03, -0.035), (0.05, -0.12, -0.12), 0.034, 0.030)
    p += [cut(hd.mesh(0.0065, KL("d8a078", 0.6), "hand"), 1500), tube([(0.045, -0.11, -0.11), (0.09, -0.26, -0.24), (0.15, -0.46, -0.40)], r=[0.043, 0.056, 0.066], seg=14, n=4, m=mat("mouw8", hexc("8a9a6a"), 0.95, tex="fabric", uv=3.0))]
    o.append(join(p, "machete"))
    o += [gordijn("gordijn1", 3), gordijn("gordijn2", 9)]
    # papaya
    o.append(join([sphere(0.10, (0, 0, 0), (1, 1, 1.35), seg=12, rings=9, m=KL("e89a2a", 0.4)), cyl(0.012, 0.03, (0, 0, 0.14), seg=5, m=KL("4a5a22"))], "papaja"))
    # balsa: a slim pale tree of 7 m; log; raft log
    B8 = KL("b8a888", 0.9)
    t = tube([(0.05 * math.sin(z * 0.9), 0.04 * math.sin(z * 1.4), z) for z in np.linspace(0.45, 7.2, 8)], r=np.linspace(0.155, 0.07, 8), seg=11, n=3, m=B8)
    co = getco(t)
    setcol(t, np.clip(0.80 + 0.5 * (fbm(co[:, 0] * 9, co[:, 2] * 2.2, 4, 3) - 0.5) - 0.35 * (np.sin(co[:, 2] * 9 + co[:, 0] * 8) > 0.93), 0.3, 1.1)[:, None] * np.ones(3))
    L = [KL(c, 0.7) for c in ("4a8a2c", "5ea03a", "347024")]
    p = [t]
    for i in range(58):
        a, k = r.uniform(0, 2 * P), r.random()
        c = np.array((0.05 + 0.9 * k * math.cos(a), 0.9 * k * math.sin(a), 6.6 + 0.9 * (1 - k) + r.uniform(-0.2, 0.2)))
        p.append(blad(c, (math.cos(a), math.sin(a), -0.35), r.uniform(0.55, 0.95), r.uniform(0.16, 0.27), L[i % 3]))
    o.append(join(p, "balsa"))
    s = cyl(0.17, 0.5, (0, 0, 0.23), seg=11, r2=0.155, m=B8)
    o.append(join([s, cyl(0.150, 0.02, (0, 0, 0.485), seg=11, m=HOUT("e0c898"))], "stronk"))
    b = cyl(0.18, 4.2, (0, 0, 0), "y", seg=12, bv=0.02, m=B8)
    setcol(b, np.clip(0.78 + 0.5 * (fbm(getco(b)[:, 0] * 8, getco(b)[:, 1] * 2, 4, 3) - 0.5), 0.3, 1.1)[:, None] * np.ones(3))
    o.append(join([b] + [cyl(0.165, 0.012, (0, sg * 2.104, 0), "y", seg=12, m=HOUT("e0c898")) for sg in (-1, 1)], "vlotbalk"))
    # lashings and steering oar for five logs next to each other
    TW = KL("8a9a4a", 0.95)
    p = []
    for y in (-1.5, 0.0, 1.5):
        p.append(cyl(0.075, 2.2, (0, y, 0.21), "x", seg=9, m=B8))
        for i in range(5):
            x = -0.76 + 0.38 * i
            p.append(tube([(x - 0.17, y - 0.03, 0.05), (x - 0.06, y - 0.09, 0.26), (x + 0.06, y + 0.09, 0.26), (x + 0.17, y + 0.03, 0.05)], r=0.016, seg=5, n=3, m=TW))
            p.append(tube([(x - 0.17, y + 0.05, 0.05), (x - 0.06, y + 0.10, 0.27), (x + 0.06, y - 0.10, 0.27), (x + 0.17, y - 0.05, 0.05)], r=0.016, seg=5, n=3, m=TW))
    o.append(join(p, "vlottouw"))
    # mossy trunk across the river, 26 m along x, axis at z = 0
    t = tube([(x, 0.25 * math.sin(x * 0.4), 0.35 * math.cos(x * 0.21) - 0.3) for x in np.linspace(-13, 13, 12)], r=np.linspace(0.55, 0.34, 12), seg=13, n=3, m=BA())
    co = getco(t)
    nn = fbm(co[:, 0] * 1.4, np.arctan2(co[:, 1], co[:, 2]) * 2, 4, 5)
    boxuv(t)
    p = [t]
    for i in range(90):  # moss and hanging beards
        x = r.uniform(-12.5, 12.5)
        z = 0.35 * math.cos(x * 0.21) - 0.3
        R0 = 0.55 - 0.21 * (x + 13) / 26
        if i % 3:
            p.append(sphere(r.uniform(0.15, 0.32), (x, 0.25 * math.sin(x * 0.4) + r.uniform(-0.25, 0.25), z + R0 * 0.80), (1.6, 1.0, 0.45), seg=7, rings=5, m=MOS(["5a7a34", "6a8a3a", "4a6a2c"][i % 3])))
        else:
            l = r.uniform(0.25, 0.95)
            p.append(blad((x, r.uniform(-0.2, 0.2), z - R0 * 0.7), (0.05, 0.02, -1), l, 0.10, MOS("6a8a3a"), n=(0, 1, 0)))
    o.append(join(p, "boombrug"))
    # rope-like liana with a loop at the bottom; hangs from the origin, 5.5 m
    p = [tube([(0.10 * math.sin(z * 1.7), 0.08 * math.sin(z * 2.3), -z) for z in np.linspace(0, 5.5, 9)], r=0.034, seg=7, n=3, m=KL("9a8a4a", 0.95)), tube([(0.10 * math.sin(z * 1.7 + 1.5), 0.08 * math.sin(z * 2.3 + 1.5), -z) for z in np.linspace(0, 5.3, 9)], r=0.022, seg=6, n=3, m=KL("6a7a34", 0.95)), tube([(0.02, 0, -5.4), (0.16, 0, -5.6), (0.0, 0, -5.8), (-0.14, 0, -5.6), (0.0, 0, -5.42)], r=0.03, seg=6, n=3, m=KL("9a8a4a", 0.95))]
    p += [blad((0.1 * math.sin(z * 1.7), 0, -z), (math.cos(z * 9), math.sin(z * 9), -0.5), 0.26, 0.07, L[int(z * 7) % 3]) for z in np.linspace(0.3, 5.2, 16)]
    o.append(join(p, "liaanlus"))
    for i, (sz, n) in enumerate((((1.25, 1.1, 0.95), 620), ((0.85, 1.05, 0.7), 440))):
        b = boulder(f"mosrots{i + 1}", mat("rots8", hexc("8a8a80"), 0.85, tex="rock", uv=0.35), 21 + i * 4, sz, 0.11, n)
        co = getco(b)
        k = np.clip((co[:, 2] / sz[2] - 0.35) / 0.3 + 0.8 * (fbm(co[:, 0] * 2, co[:, 1] * 2, 4, 3) - 0.5), 0, 1)[:, None]
        setcol(b, np.array((0.8, 0.8, 0.78)) * (1 - k) + np.array((0.34, 0.60, 0.15)) * k)
        o.append(b)
    # macaw and its wing
    d = Sdf(0.03).ell((0, 0, 0.0), (0.06, 0.13, 0.06)).ell((0, 0.14, 0.035), (0.045, 0.052, 0.048)).cap((0, -0.10, -0.005), (0, -0.46, -0.05), 0.03, 0.008)
    b = cut(d.mesh(0.0125, KL("c8180e", 0.7), "ara"), 420)
    p = [b, cyl(0.022, 0.06, (0, 0.20, 0.020), seg=6, r2=0.004, rot=(-2.2, 0, 0), m=KL("e8e0d0", 0.4))] + [sphere(0.007, (s * 0.04, 0.155, 0.05), seg=5, rings=4, m=KL("080808", 0.2)) for s in (-1, 1)] + [sphere(0.018, (s * 0.033, 0.165, 0.04), (0.6, 1, 1), seg=6, rings=5, m=KL("f0ece0", 0.6)) for s in (-1, 1)]
    o.append(join(p, "ara"))
    W3 = [KL("c8180e", 0.75), KL("f0b818", 0.75), KL("1a5ac0", 0.75)]
    X = [(0, 0.08, 0.17, 0.11, 0.17, 0.02, 0, 0.01), (0, 0.01, 0.17, 0.02, 0.18, -0.06, 0, -0.06), (0, -0.06, 0.18, -0.06, 0.20, -0.17, 0, -0.14)]
    p = []
    for k, (x0, y0, x1, y1, x2, y2, x3, y3) in enumerate(X):
        p.append(mesh("v", [(x0, y0, 0), (x1, y1, 0), (x1 + 0.17, y1 - 0.05, 0), (x2 + 0.15, y2 - 0.05, 0), (x2, y2, 0), (x3, y3, 0)], [(5, 4, 1, 0), (4, 3, 2, 1), (0, 1, 4, 5), (1, 2, 3, 4)], W3[k], smooth=False))
    o.append(join(p, "ara_vleugel"))
    return o


def hotel():
    """jungle lodge on poles, 11 m wide, front at -y; and its sign"""
    H1, H2, H3 = HOUT("8a5a34"), HOUT("6a4426"), HOUT("b88a54")
    q, p = Q(), [box((11, 7, 0.2), (0, 0, 0.9), m=H1), box((10, 4.6, 2.7), (0, 1.0, 2.35), m=H3), box((11, 1.0, 0.12), (0, -3.6, 0.55), m=H1), box((3, 0.9, 0.12), (0, -4.2, 0.25), m=H1)]
    p += [cyl(0.13, 1.6, (x, y, 0.2), seg=8, m=H2) for x in (-5.2, -1.8, 1.8, 5.2) for y in (-3.2, 0, 3.2)] + [cyl(0.09, 2.7, (x, -3.2, 2.3), seg=8, m=H2) for x in (-5.2, -1.8, 1.8, 5.2)]
    p += [cyl(0.045, 3.2, (x, -3.2, 1.85), "x", seg=6, m=H2) for x in (-3.5, 3.5)]
    q.wall(KL("3a2416"), 0, -1.3, 1.0, 1.5, 2.2, 0, 0.03)
    q.wall(LICHT("ffd890", 1.6), 0, -1.3, 1.05, 1.25, 2.05, 0, 0.05)
    for x in (-3.3, 3.3):
        q.wall(KL("3a2416"), x, -1.3, 1.65, 1.7, 1.35, 0, 0.03)
        q.wall(LICHT("ffd890", 1.3), x, -1.3, 1.75, 1.5, 1.15, 0, 0.05)
    p += q.obs()
    R_ = RIET()
    v = [(-6.4, -4.4, 3.3), (6.4, -4.4, 3.3), (6.4, 4.2, 3.3), (-6.4, 4.2, 3.3), (-3.6, -0.1, 6.0), (3.6, -0.1, 6.0)]
    v += [(x, y, z - 0.35) for x, y, z in v[:4]]
    f = mesh("dak", v, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (6, 7, 1, 0), (7, 8, 2, 1), (8, 9, 3, 2), (9, 6, 0, 3), (9, 8, 7, 6)], R_, smooth=False)
    boxuv(f)
    p.append(f)
    for x in (-3.6, 3.6):  # hammocks
        p.append(loft([[(x - 1.4 + 0.28 * i, -2.9 + dy, 2.2 - 1.05 * math.sin(P * i / 10) + 0.10 * abs(dy) * 4) for dy in (-0.35, 0, 0.35)] for i in range(11)], KL(["c83a2a", "2a7ab8"][x > 0], 0.95), "hang", closed=False, caps=False))
        p[-1].data.materials[0].use_backface_culling = False
    for x in np.linspace(-5, 5, 9):
        p.append(sphere(0.10, (x, -4.35, 2.82), seg=7, rings=6, m=LICHT(["ffd060", "ff8a50", "80e0a0"][int(x * 3) % 3], 2.0)))
    a = join(p, "hotel")
    p = [cyl(0.09, 3.4, (x, 0, 1.4), seg=8, m=H2) for x in (-2.2, 2.2)] + [box((5.4, 0.12, 1.75), (0, -0.08, 2.35), bv=0.04, seg=1, m=H1), box((5.1, 0.13, 1.45), (0, -0.09, 2.35), bv=0.03, seg=1, m=KL("1e5a3a", 0.6)), text("HOTEL AMAZONAS", 0.50, 0.02, KL("f8e8b0"), (0, -0.17, 2.72), (P / 2, 0, 0)), text("ALL INCLUSIVE", 0.40, 0.02, KL("ffc030"), (0, -0.17, 2.18), (P / 2, 0, 0))]
    for i in range(5):
        a_ = [((0.11 if k % 2 == 0 else 0.045) * math.sin(k * P / 5), (0.11 if k % 2 == 0 else 0.045) * math.cos(k * P / 5)) for k in range(10)]
        p.append(extrude(a_, 0.02, KL("ffc030"), loc=(-0.6 + 0.3 * i, -0.16, 1.80), rot=(P / 2, 0, 0)))
    return [a, join(p, "hotelbord")]


if __name__ == "__main__":
    reset()
    a = los() + hotel()
    bake_ao(a, dist=0.5, samples=10, strength=0.75)
    for g in (slangkop(), jaguar(), aap()):
        bake_ao(g, dist=0.2, samples=12, strength=0.7, spread=False)
        for o in g:
            plat(o)
        for o in g[1:]:
            o.parent = g[0]
        a += g
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 1500:
            print(o.name, t, flush=True)
    export("r_brazilie", a)
    if SHOW:
        X = dict(jaguar=(0, -3.2, 0), aap=(1.7, -3.4, 0.1), slangkop=(2.6, -4.6, 0.5), machete=(3.2, -4.4, 0.6), gordijn1=(-4, 1.5, 0), gordijn2=(-9, 3, 0), papaja=(2.2, -4.2, 0.15), balsa=(4, 3, 0), stronk=(4.6, -2, 0), vlotbalk=(6.4, 0, 0.2), vlottouw=(8, -0.5, 0.2), boombrug=(4, 16, 5), liaanlus=(1.2, 3, 6), mosrots1=(-2.4, -2, 0.2), mosrots2=(-4.2, -2.6, 0.2), ara=(3.9, -4.8, 0.8), ara_vleugel=(4.2, -4.8, 0.8), hotel=(12, 9, 0), hotelbord=(3.4, 7, 0))
        m = bpy.data.materials["mens"]
        at = m.node_tree.nodes.new("ShaderNodeVertexColor")
        at.layer_name = "Col"
        m.node_tree.links.new(at.outputs[0], next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED").inputs["Base Color"])
        for n, l in X.items():
            bpy.data.objects[n].location = l
        for n, z in (("jaguar", -2.2), ("aap", -2.6), ("slangkop", -2.0), ("ara", -2.0), ("machete", 0.6)):
            bpy.data.objects[n].rotation_euler = (0, 0, z)
        bpy.data.objects["slangkop_p_kaak"].rotation_euler = (-0.5, 0, 0)
        box((900, 900, 0.02), (0, 0, -0.02), m=mat("zand_", hexc("6a7a4a"), 0.9))
        shot(OUT + "/img/r_brazilie.png", (1.0, -11, 3.2), (1.6, 0, 1.6), 70, (1700, 900), 14)
        shot(OUT + "/img/r_brazilie2.png", (1.4, -7.6, 1.3), (1.4, -3.4, 0.55), 50, (1200, 640), 14)
