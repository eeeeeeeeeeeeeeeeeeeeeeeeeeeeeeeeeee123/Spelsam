"""Furniture and clutter. Everything stands on z=0 around the origin, front towards -y."""
from zbody import *

m_ = lambda n, h, r=0.6, me=0.0, **k: mat(n, hexc(h), r, me, **k)
HOUT = lambda: mat("hout_d", hexc("c9a27a"), 0.5, tex="wood", uv=0.9, bump=0.5)
HOUTL = lambda: mat("hout_l", hexc("f0dcb8"), 0.5, tex="wood", uv=0.9, bump=0.4)
WIT = lambda: m_("wit_lak", "d9d7cf", 0.4)
CHR = lambda: m_("chroom", "b4b6b9", 0.22, 1.0)
GRIJS = lambda: m_("grijs_staal", "6f7478", 0.45, 0.6)
ZW = lambda: m_("zwart_pl", "161718", 0.5)
RUB = lambda: m_("rubber", "0e0e0f", 0.85)


def rnd(seed):
    return np.random.default_rng(seed)


def pipe(p, r, m, seg=8, n=4, sm=True):
    return tube(p, r=r, seg=seg, n=n, m=m, sm=sm)


def soft(size, loc, m, puff=0.35, res=0.035, seed=0, wr=0.012):
    """cushion or mattress: a rounded box with creases"""
    x, y, z = np.array(size) / 2
    s = Sdf(0.02)
    s.ell((0, 0, 0), (x, y, z))

    def post(D, G):
        q = np.abs(G) - np.array((x, y, z)) * (1 - puff)
        d = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - min(x, y, z) * puff
        return d + wr * (n3(G, 7, 3, seed, True) - 0.45)

    o = s.mesh(res, m, "zacht", pad=0.05, post=post)
    decimate(o, 0.32)
    return place(o, loc)


def bed(cover="8a5a5a", pillow=True, messy=0, hosp=True):
    F, W = (GRIJS(), WIT())
    p = []
    for x in (-0.44, 0.44):
        for y in (-0.92, 0.92):
            p.append(cyl(0.05, 0.04, (x, y, 0.06), "x", seg=16, m=RUB()))
            p.append(pipe([(x, y, 0.08), (x, y, 0.40)], 0.016, F, sm=False))
    p.append(box((0.92, 2.02, 0.06), (0, 0, 0.40), bv=0.01, m=F))
    for y, h in ((1.03, 0.50), (-1.03, 0.36)):
        p.append(box((0.94, 0.035, h), (0, y, 0.40 + h / 2), bv=0.015, m=HOUTL()))
        p.append(pipe([(-0.47, y, 0.36), (-0.47, y, 0.46 + h), (0.47, y, 0.46 + h), (0.47, y, 0.36)], 0.014, CHR(), sm=False))
    p.append(soft((0.90, 1.98, 0.17), (0, 0, 0.51), m_("matras", "cfcbbd", 0.9, tex="fabric", uv=5), 0.5, 0.045))
    if pillow:
        p.append(soft((0.62, 0.40, 0.14), (0.02, 0.74, 0.65), m_("kussen", "e2dfd4", 0.9, tex="fabric", uv=6), 0.95, 0.03, 3, 0.02))
    c = soft((0.98, 1.30, 0.13), (0.0 + 0.12 * messy, -0.28, 0.60), m_("sprei_" + cover, cover, 0.95, tex="fabric", uv=5), 0.8, 0.032, 5 + messy, 0.045)
    p.append(c)
    if messy:
        p.append(soft((0.30, 1.0, 0.45), (0.56, -0.3, 0.36), m_("sprei_" + cover, cover, 0.95, tex="fabric", uv=5), 0.7, 0.035, 9, 0.05))
    if hosp:
        for x in (-0.49, 0.49):
            for z in (0.62, 0.72, 0.82):
                p.append(pipe([(x, -0.05, z), (x, 0.85, z)], 0.010, CHR(), sm=False, seg=8))
            for y in (-0.05, 0.4, 0.85):
                p.append(pipe([(x, y, 0.42), (x, y, 0.82)], 0.010, CHR(), sm=False, seg=8))
    return join(p, "bed")


def nachtkast(seed=0):
    p = [box((0.46, 0.40, 0.56), (0, 0, 0.33), bv=0.008, m=HOUTL()), box((0.50, 0.44, 0.03), (0, 0, 0.625), bv=0.006, m=HOUT())]
    for z in (0.20, 0.45):
        p.append(box((0.40, 0.012, 0.20), (0, -0.205, z), bv=0.004, m=HOUTL()))
        p.append(box((0.10, 0.02, 0.012), (0, -0.218, z), bv=0.004, m=CHR()))
    for x in (-0.18, 0.18):
        for y in (-0.15, 0.15):
            p.append(cyl(0.015, 0.06, (x, y, 0.03), seg=10, m=ZW()))
    if seed % 2 == 0:  # reading lamp
        p += [cyl(0.06, 0.02, (0.12, 0.05, 0.65), m=m_("lampvoet", "7a5a2c", 0.3, 0.8)), cyl(0.008, 0.22, (0.12, 0.05, 0.76), m=m_("lampvoet", "7a5a2c", 0.3, 0.8), seg=8), lathe([(0.055, 0.12), (0.10, 0.0)], 24, m_("kap", "d9c08a", 0.8, double=True), loc=(0.12, 0.05, 0.83))]
    p += [cyl(0.022, 0.09, (-0.12, -0.06, 0.685), m=m_("pillenpot", "c86a1c", 0.3, alpha=1), seg=14), cyl(0.024, 0.02, (-0.12, -0.06, 0.735), m=WIT(), seg=14), cyl(0.03, 0.10, (-0.05, 0.08, 0.69), r2=0.034, m=m_("glas", "8fa3a8", 0.08), seg=16)]
    return join(p, "nachtkast")


def stoel(col="7a3a34"):
    S = m_("stof_" + col, col, 0.92, tex="fabric", uv=6)
    p = []
    for x in (-0.25, 0.25):
        p.append(pipe([(x, -0.24, 0.02), (x, -0.23, 0.42), (x, -0.20, 0.64), (x, 0.10, 0.66), (x, 0.26, 0.60)], 0.017, HOUTL(), n=6))
        p.append(pipe([(x, 0.30, 0.02), (x, 0.22, 0.45), (x, 0.32, 1.05)], 0.018, HOUTL(), n=5))
    p.append(soft((0.50, 0.50, 0.12), (0, 0.0, 0.46), S, 0.6, 0.03, 1))
    q = soft((0.46, 0.10, 0.52), (0, 0, 0), S, 0.7, 0.03, 2)
    p.append(place(q, (0, 0.25, 0.80), (-0.18, 0, 0)))
    return join(p, "stoel")


def fauteuil(col="5a4a30"):
    S = m_("stof_" + col, col, 0.92, tex="fabric", uv=5)
    p = [soft((0.62, 0.62, 0.20), (0, -0.05, 0.40), S, 0.6, 0.04, 1), soft((0.78, 0.74, 0.30), (0, 0, 0.20), S, 0.4, 0.05, 2), place(soft((0.72, 0.18, 0.78), (0, 0, 0), S, 0.6, 0.04, 3), (0, 0.32, 0.74), (-0.16, 0, 0))]
    for x in (-0.38, 0.38):
        p.append(soft((0.17, 0.72, 0.38), (x, -0.02, 0.44), S, 0.6, 0.04, 4))
    return join(p, "fauteuil")


def tafel(w=1.2, d=0.8, h=0.74, cloth=None, seed=0):
    p = [box((w, d, 0.035), (0, 0, h - 0.018), bv=0.008, m=HOUT())]
    for x in (-1, 1):
        for y in (-1, 1):
            p.append(box((0.055, 0.055, h - 0.03), (x * (w / 2 - 0.06), y * (d / 2 - 0.06), (h - 0.03) / 2), bv=0.006, m=HOUT()))
    p.append(box((w - 0.16, d - 0.16, 0.08), (0, 0, h - 0.075), m=HOUT()))
    if cloth:
        C = m_("kleed_" + cloth, cloth, 0.95, tex="fabric", uv=4, double=True)
        n = 40
        r = []
        for z, k in ((h + 0.004, 0.0), (h + 0.004, 1.0), (h - 0.10, 1.03), (h - 0.24, 1.05)):
            q = []
            for i in range(n):
                t = i / n * 2 * np.pi
                a = max(abs(math.cos(t)) / (w / 2 + 0.02), abs(math.sin(t)) / (d / 2 + 0.02))
                f = 1 + (0.02 * math.sin(t * 14) + 0.012 * math.sin(t * 9)) * (k > 1) * (1 if z < h - 0.2 else 0.5)
                q.append((math.cos(t) / a * k * f, math.sin(t) / a * k * f, z))
            r.append(q)
        p.append(loft(r, C, "kleed", caps=False))
    R = rnd(seed)
    W = m_("servies", "e6e3da", 0.18)
    for i in range(seed % 4 + 1 if seed else 0):
        x, y = R.uniform(-w * 0.35, w * 0.35), R.uniform(-d * 0.3, d * 0.3)
        p.append(lathe([(0.0, 0.006), (0.055, 0.006), (0.105, 0.020), (0.107, 0.022), (0.05, 0.012), (0, 0.012)], 24, W, loc=(x, y, h)))
        p.append(lathe([(0.0, 0.0), (0.026, 0.0), (0.038, 0.075), (0.036, 0.075), (0.024, 0.006), (0, 0.006)], 18, W, loc=(x + 0.13, y + 0.05, h)))
    return join(p, "tafel")


def rolstoel():
    Z = m_("skai", "1c1d20", 0.5, tex="leather", uv=3)
    p = [box((0.42, 0.42, 0.04), (0, -0.02, 0.50), bv=0.012, m=Z), place(box((0.42, 0.03, 0.42), m=Z, bv=0.012), (0, 0.22, 0.74), (-0.10, 0, 0))]
    for x in (-1, 1):
        c = (x * 0.27, 0.10, 0.30)
        p.append(place(lathe([(0.285, -0.014), (0.302, -0.010), (0.302, 0.010), (0.285, 0.014), (0.285, -0.014)], 40, RUB()), c, AXR["x"]))
        p.append(place(lathe([(0.262, -0.004), (0.270, -0.004), (0.270, 0.004), (0.262, 0.004), (0.262, -0.004)], 36, CHR()), (c[0] + x * 0.03, c[1], c[2]), AXR["x"]))
        for i in range(10):
            a = i * math.pi / 5
            p.append(pipe([c, (c[0], c[1] + 0.285 * math.cos(a), c[2] + 0.285 * math.sin(a))], 0.0022, CHR(), 5, sm=False))
        p.append(cyl(0.03, 0.05, c, "x", m=CHR(), seg=14))
        p.append(cyl(0.075, 0.025, (x * 0.24, -0.34, 0.075), "x", m=RUB(), seg=20))
        p.append(pipe([(x * 0.22, 0.24, 0.30), (x * 0.22, 0.22, 0.52), (x * 0.22, 0.30, 0.98), (x * 0.22, 0.42, 1.0)], 0.012, CHR()))
        p.append(pipe([(x * 0.22, 0.22, 0.52), (x * 0.22, -0.25, 0.52), (x * 0.20, -0.42, 0.20)], 0.012, CHR()))
        p.append(pipe([(x * 0.235, 0.22, 0.72), (x * 0.235, -0.18, 0.72), (x * 0.235, -0.22, 0.52)], 0.011, CHR(), sm=False))
        p.append(box((0.05, 0.28, 0.025), (x * 0.235, 0.0, 0.735), bv=0.01, m=Z))
        p.append(box((0.14, 0.16, 0.012), (x * 0.11, -0.46, 0.12), (0.3, 0, 0), bv=0.004, m=ZW()))
    return join(p, "rolstoel")


def rollator(col="8a1f24"):
    F = m_("rollator_" + col, col, 0.3, 0.4)
    p = []
    for x in (-1, 1):
        p.append(pipe([(x * 0.27, -0.32, 0.12), (x * 0.26, -0.10, 0.52), (x * 0.25, 0.20, 0.92), (x * 0.25, 0.34, 0.93)], 0.014, F))
        p.append(pipe([(x * 0.27, 0.24, 0.12), (x * 0.26, 0.06, 0.56)], 0.013, F, sm=False))
        for y in (-0.34, 0.26):
            p.append(cyl(0.095, 0.03, (x * 0.27, y, 0.095), "x", seg=26, bv=0.008, m=RUB()))
            p.append(cyl(0.05, 0.034, (x * 0.27, y, 0.095), "x", seg=18, m=GRIJS()))
        p.append(cyl(0.018, 0.12, (x * 0.25, 0.34, 0.93), "y", seg=14, m=RUB()))
        p.append(pipe([(x * 0.25, 0.30, 0.91), (x * 0.25, 0.42, 0.87)], 0.005, ZW(), 6, sm=False))
    p.append(box((0.46, 0.26, 0.03), (0, 0.0, 0.57), bv=0.012, m=ZW()))
    p.append(pipe([(-0.25, 0.16, 0.86), (0, 0.24, 0.86), (0.25, 0.16, 0.86)], 0.010, F))
    B = m_("mandje", "9aa0a4", 0.35, 0.8)
    for z in (0.32, 0.40, 0.48):
        p.append(pipe([(-0.2, -0.34, z), (0.2, -0.34, z), (0.2, -0.12, z), (-0.2, -0.12, z), (-0.2, -0.34, z)], 0.003, B, 5, sm=False))
    for x in np.linspace(-0.2, 0.2, 8):
        p.append(pipe([(x, -0.34, 0.50), (x, -0.34, 0.30), (x, -0.12, 0.30), (x, -0.12, 0.50)], 0.0025, B, 5, sm=False))
    return join(p, "rollator")


def kast(w=1.0, h=1.9, d=0.45, doors=2, wood=None):
    W = wood or HOUTL()
    p = [box((w, d, h), (0, 0, h / 2), bv=0.008, m=W), box((w + 0.04, d + 0.03, 0.035), (0, 0, h + 0.015), bv=0.006, m=W)]
    for i in range(doors):
        x = (i + 0.5) / doors * w - w / 2
        p.append(box((w / doors - 0.02, 0.018, h - 0.14), (x, -d / 2 - 0.008, h / 2 + 0.03), bv=0.006, m=W))
        p.append(box((0.014, 0.025, 0.14), (x + (w / doors / 2 - 0.05) * (1 if i % 2 == 0 else -1), -d / 2 - 0.028, h * 0.52), bv=0.004, m=CHR()))
    return join(p, "kast")


def tl(l=1.24, on=True, w=0.30, col=(1.0, 0.96, 0.88), e=7.0, name="tl_aan"):
    p = [box((l, w, 0.055), (0, 0, -0.0275), bv=0.006, m=WIT())]
    m = mat(name, (0.9, 0.9, 0.9), 0.4, emit=(*col, e)) if on else mat("tl_uit", (0.30, 0.31, 0.30), 0.4)
    p.append(box((l - 0.06, w - 0.05, 0.012), (0, 0, -0.058), bv=0.004, m=m))
    return join(p, "tl")


def schilderij(w=0.6, h=0.45, seed=0):
    R = rnd(seed)
    p = [box((w, 0.03, h), (0, 0, 0), bv=0.008, m=HOUT()), box((w - 0.07, 0.012, h - 0.07), (0, -0.012, 0), m=m_("paspartoe", "d8d2c0", 0.9))]
    C = [("lucht", "8fa8b8"), ("weide", "6a7a3c"), ("molen", "5a3a28"), ("water", "5a7888"), ("tulp", "b8382c")]
    W_, H_ = w - 0.17, h - 0.17
    p.append(box((W_, 0.004, H_), (0, -0.019, 0), m=m_("sch_" + C[0][0], C[0][1], 0.7)))
    p.append(box((W_, 0.004, H_ * 0.42), (0, -0.021, -H_ * 0.29), m=m_("sch_" + C[1 + 2 * (seed % 2)][0], C[1 + 2 * (seed % 2)][1], 0.7)))
    x = R.uniform(-0.1, 0.1)
    if seed % 3 == 0:
        p.append(extrude([(-0.035, 0), (0.035, 0), (0.022, 0.11), (-0.022, 0.11)], 0.003, m_("sch_molen", "5a3a28", 0.7), loc=(x, -0.024, -0.04), rot=(math.pi / 2, 0, 0)))
        for a in (0.4, 1.97):
            p.append(box((0.16, 0.003, 0.012), (x, -0.027, 0.07), (0, a, 0), m=m_("sch_molen", "5a3a28", 0.7)))
    else:
        for i in range(9):
            p.append(cyl(0.010, 0.003, (R.uniform(-W_ / 2.2, W_ / 2.2), -0.024, R.uniform(-H_ / 2.2, -0.02)), "y", seg=8, m=m_("sch_tulp", "b8382c", 0.7)))
    return join(p, "schilderij")


def plant(seed=0, dead=True):
    R = rnd(seed)
    p = [lathe([(0.0, 0.0), (0.12, 0.0), (0.17, 0.30), (0.18, 0.30), (0.18, 0.33), (0.155, 0.33), (0.15, 0.27), (0.0, 0.27)], 24, m_("bloempot", "8a4a30", 0.75))]
    L = m_("blad_dood" if dead else "blad", "6a5a30" if dead else "3a5a28", 0.7, double=True)
    for i in range(26):
        a, l, b = R.uniform(0, 6.28), R.uniform(0.35, 0.85), R.uniform(0.3, 1.2)
        q = [np.array((0, 0, 0.27))]
        t = 1.35
        for k in range(5):
            q.append(q[-1] + np.array((math.cos(a) * math.cos(t), math.sin(a) * math.cos(t), math.sin(t))) * l / 5)
            t -= b * 0.55
        p.append(tube(q, r=[0.004, 0.022, 0.030, 0.020, 0.002], seg=4, n=3, m=L, flat=0.10))
    return join(p, "plant")


def radiator(w=1.0):
    p = [box((w, 0.06, 0.50), (0, 0, 0.38), bv=0.01, m=WIT())]
    for x in np.arange(-w / 2 + 0.05, w / 2 - 0.02, 0.055):
        p.append(box((0.028, 0.08, 0.46), (x, 0, 0.38), bv=0.008, seg=1, m=WIT()))
    return join(p, "radiator")


def infuus():
    p = [pipe([(0, 0, 0.08), (0, 0, 1.95)], 0.012, CHR(), sm=False)]
    for i in range(5):
        a = i * 1.2566
        p.append(pipe([(0, 0, 0.10), (0.27 * math.cos(a), 0.27 * math.sin(a), 0.07)], 0.012, CHR(), sm=False))
        p.append(cyl(0.028, 0.022, (0.27 * math.cos(a), 0.27 * math.sin(a), 0.03), "x", seg=12, m=RUB()))
    p.append(pipe([(-0.10, 0, 1.90), (-0.09, 0, 1.96), (0.09, 0, 1.96), (0.10, 0, 1.90)], 0.006, CHR()))
    p.append(soft((0.13, 0.035, 0.20), (0.10, 0, 1.76), m_("infuuszak", "c4ccc4", 0.15), 0.9, 0.012, 1, 0.003))
    p.append(pipe([(0.10, 0, 1.66), (0.11, -0.05, 1.3), (0.02, -0.12, 0.9), (0.10, -0.2, 0.6)], 0.003, m_("slang", "c9cfc9", 0.3), 5, 8))
    return join(p, "infuus")


def doos(s=(0.5, 0.4, 0.35), seed=0, col="a8814e"):
    K = m_("karton_" + col, col, 0.9, tex="concrete", uv=1.0, bump=0.15)
    p = [box(s, (0, 0, s[2] / 2), bv=0.006, m=K), box((s[0] + 0.002, 0.05, 0.002), (0, 0, s[2] + 0.001), m=m_("tape", "b89a62", 0.35)), box((s[0] * 0.35, 0.002, s[2] * 0.25), (0, -s[1] / 2 - 0.001, s[2] * 0.5), m=m_("opdruk_d", "3a2c1c", 0.8))]
    return join(p, "doos")


def deur(w=0.98, h=2.08, col=None, glass=False, bloody=False):
    """leaf with the hinge at x=0, thickness around y=0"""
    M = m_("deur_" + col, col, 0.45) if col else HOUTL()
    p = [box((w, 0.042, h), (w / 2, 0, h / 2 + 0.005), bv=0.004, m=M)]
    if glass:
        p += [box((w * 0.55, 0.050, h * 0.32), (w / 2, 0, h * 0.72), bv=0.004, m=ZW()), box((w * 0.48, 0.054, h * 0.28), (w / 2, 0, h * 0.72), m=m_("deurglas", "1a2226", 0.06))]
    for y in (-1, 1):
        p.append(box((0.05, 0.008, 0.20), (w - 0.07, y * 0.024, 1.02), bv=0.003, m=CHR()))
        p.append(pipe([(w - 0.07, y * 0.03, 1.05), (w - 0.07, y * 0.065, 1.05), (w - 0.20, y * 0.065, 1.05)], 0.009, CHR(), sm=False))
        p.append(box((w - 0.08, 0.004, 0.20), (w / 2, y * 0.022, 0.13), m=GRIJS()))
    return join(p, "deur")


def leuning(l):
    p = [pipe([(-l / 2, 0.0, 0), (-l / 2, -0.06, 0), (l / 2, -0.06, 0), (l / 2, 0.0, 0)], 0.022, HOUT(), sm=False, seg=12)]
    for x in np.arange(-l / 2 + 0.3, l / 2 - 0.1, 1.0):
        p.append(pipe([(x, 0, -0.03), (x, -0.055, -0.01)], 0.008, CHR(), 6, sm=False))
    return join(p, "leuning")


def bord(txt, w=1.0, h=0.26, bg="1c6a4a", fg="ffffff", size=0.13, emit=0.0):
    p = [box((w, 0.03, h), (0, 0, 0), bv=0.005, m=mat("bord_" + bg, hexc(bg), 0.4, emit=(*hexc(bg), emit) if emit else None)), text(txt, size, 0.004, mat("letters_" + fg, hexc(fg), 0.4, emit=(*hexc(fg), max(emit, 0.0)) if emit else None), (0, -0.017, 0), (math.pi / 2, 0, 0))]
    return join(p, "bord")


def lijk(name="opa", pose=0, seed=0):
    """a still body (low detail, vertex colours are replaced by the light): not used for the fresh dead"""
    raise NotImplementedError


def rommel(seed=0, n=14, r=1.2):
    """papers and bits on the floor"""
    R = rnd(seed)
    p = []
    P = m_("papier", "d4d0c2", 0.9, double=True)
    for i in range(n):
        a, d = R.uniform(0, 6.28), r * math.sqrt(R.random())
        x, y = d * math.cos(a), d * math.sin(a)
        if R.random() < 0.7:
            w, h, t = 0.21, 0.297, R.uniform(0, 6.28)
            q = np.array([(-w / 2, -h / 2), (0, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (0, h / 2), (-w / 2, h / 2)])
            q = q @ np.array([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]])
            z = R.uniform(0.002, 0.03, 6)
            p.append(mesh("papier", np.column_stack([q + (x, y), z]), [(0, 1, 4, 5), (1, 2, 3, 4)], P))
        else:
            p.append(cyl(0.030, 0.10, (x, y, 0.031), rot=(math.pi / 2, 0, R.uniform(0, 6.28)), seg=12, m=m_("beker", "c4bfae", 0.6)))
    return join(p, "rommel")


# ------------------------------------------------------------------ technical things (levels 8 and 9)
VERF = lambda c="8f9c94": mat("verf_" + c, hexc(c), 0.5, 0.2, tex="z_staal", uv=0.333, bump=0.4)


def buizen(l, n=4, seed=0, r=(0.03, 0.09), cols=("8f9c94", "7a3a2c", "3f5a6a", "b0a890", "4f6a50")):
    """a bundle of pipes along x, to hang under a ceiling (z = 0) or on a wall"""
    R = rnd(seed)
    p, y = [], 0.0
    for i in range(n):
        q = R.uniform(*r)
        c = cols[int(R.integers(len(cols)))]
        y += q
        z = -q - 0.06
        p.append(cyl(q, l, (0, y, z), "x", seg=12, m=VERF(c)))
        for k in range(int(l / 1.7)):
            p.append(cyl(q * 1.35, 0.045, (-l / 2 + 0.8 + k * 1.7 + R.uniform(-0.1, 0.1), y, z), "x", seg=12, m=VERF(c)))
        y += q + 0.035
    for k in range(int(l / 2.2) + 1):
        p.append(box((0.04, y + 0.05, 0.03), (-l / 2 + 0.3 + k * 2.2, y / 2, -0.03), m=GRIJS()))
    return join(p, "buizen")


def wijzers(p, w, z0, n=6, seed=0):
    """dials and small lamps on a panel at y = -0.18"""
    R = rnd(seed)
    for i in range(n):
        p.append(cyl(0.065, 0.02, (-w / 2 + w * (i + 0.5) / n, -0.19, z0 + 0.18 * (i % 2)), "y", seg=16, m=WIT()))
    for i in range(n * 2):
        k = int(R.integers(3))
        c = ((1, 0.1, 0.05), (0.1, 1, 0.3), (1, 0.6, 0.1))[k]
        p.append(cyl(0.016, 0.02, (-w / 2 + w * (i + 0.5) / n / 2, -0.19, z0 - 0.2), "y", seg=8, m=mat("lamp_knop_" + "rga"[k], c, 0.4, emit=(*c, 1.6))))
