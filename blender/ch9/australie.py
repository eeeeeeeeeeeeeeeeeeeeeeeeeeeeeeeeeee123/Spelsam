"""Level 7: Australia. Crocodiles, a sinking tour boat, logs and wreckage to jump on, kangaroos, red cliffs. Water is z = 0."""
import bpy
from voertuig import *
from dieren import part, cut, paint_
from mensen import plat
from kenia import vier
from terrain import boulder
from lib import fbm, setcol

SHOW = os.environ.get("SHOW")
KR = lambda: KL("8a8a5a", 0.62)
AL = lambda: mat("alu9", hexc("c0c2c4"), 0.35, 0.9)


def kleur(co):
    x, y, z = co.T
    n = fbm(x * 6 + y * 2, y * 5 + z * 3, 4, 5)
    top = np.clip((z - 0.20) / 0.16, 0, 1)
    st = 0.5 + 0.5 * np.sin(y * 9 + 2.5 * n)
    d = np.array((0.42, 0.44, 0.40)) * (0.62 + 0.5 * n + 0.35 * st)[:, None]
    b = np.array((1.55, 1.45, 1.35)) * (0.9 + 0.2 * n)[:, None]
    return d * top[:, None] + b * (1 - top[:, None])


def krokodil():
    """4.4 m from snout to tail; jaw, two tail pieces and legs loose"""
    def rug(G):
        x, y, z = G[..., 0], G[..., 1], G[..., 2]
        t = np.clip((z - 0.36) / 0.08, 0, 1)
        return -0.035 * t * np.clip(np.sin(x * 30 + 1.57), 0, 1) * np.clip(np.sin(y * 26), 0, 1) - 0.006 * np.sin(x * 60) * np.sin(y * 55) * np.sin(z * 50)
    b = Sdf(0.10).ell((0, 0, 0.32), (0.40, 0.95, 0.24)).ell((0, -0.62, 0.32), (0.32, 0.55, 0.21)).ell((0, 0.72, 0.34), (0.31, 0.52, 0.21)).cap((0, 0.98, 0.36), (0, 1.32, 0.40), 0.24, 0.20)
    b.ell((0, 1.42, 0.42), (0.24, 0.27, 0.13), k=0.06).cap((0, 1.55, 0.40), (0, 2.20, 0.35), 0.125, 0.075, k=0.05).ell((0, 2.22, 0.37), (0.115, 0.10, 0.065), k=0.03).cap((-0.08, 1.6, 0.36), (-0.07, 2.15, 0.33), 0.07, 0.05, k=0.03).cap((0.08, 1.6, 0.36), (0.07, 2.15, 0.33), 0.07, 0.05, k=0.03)
    for s in (-1, 1):
        b.ell((s * 0.115, 1.40, 0.555), (0.065, 0.10, 0.055), k=0.04).ell((s * 0.05, 2.25, 0.44), (0.03, 0.035, 0.022), k=0.02)
    o = cut(b.mesh(0.028, KR(), "lijf", noise=rug), 4200)
    paint_(o, kleur)
    IV = KL("f0e6c8", 0.4)
    ex = []
    for s in (-1, 1):
        ex += [sphere(0.042, (s * 0.155, 1.43, 0.565), seg=10, rings=8, m=KL("d8a820", 0.12)), sphere(0.020, (s * 0.186, 1.445, 0.572), (0.7, 0.45, 1.5), seg=7, rings=6, m=KL("060504", 0.1))]
        for i in range(11):
            y = 1.58 + i * 0.062
            ex.append(cyl(0.014, 0.075 if i % 3 else 0.10, (s * (0.142 - 0.055 * i / 11), y, 0.275), seg=5, r2=0.002, rot=(P, 0, 0), m=IV))
    ex.append(box((0.20, 0.72, 0.03), (0, 1.80, 0.292), m=KL("c87a6a", 0.5)))
    for i in range(9):  # crest that runs into the tail
        for s in (-1, 1):
            ex.append(cyl(0.035, 0.10, (s * 0.10, -0.25 - i * 0.10, 0.54 - 0.004 * i * i), seg=4, r2=0.004, m=KL("4a4c38", 0.8)))
    out = [join([o] + ex, "krok")]
    k = Sdf(0.05).cap((0, 1.18, 0.23), (0, 1.55, 0.20), 0.17, 0.12).cap((-0.075, 1.5, 0.22), (-0.05, 2.18, 0.235), 0.055, 0.04).cap((0.075, 1.5, 0.22), (0.05, 2.18, 0.235), 0.055, 0.04).ell((0, 1.85, 0.215), (0.10, 0.36, 0.035))
    j = cut(k.mesh(0.022, KR(), "kaak"), 700)
    paint_(j, lambda co: np.array((1.35, 1.25, 1.10)) * np.clip(0.9 + 0.3 * fbm(co[:, 0] * 8, co[:, 1] * 6, 3, 4), 0.5, 1.2)[:, None])
    tk = [cyl(0.012, 0.075, (s * (0.115 - 0.05 * i / 9), 1.62 + i * 0.066, 0.285), seg=5, r2=0.002, m=IV) for i in range(9) for s in (-1, 1)] + [box((0.17, 0.55, 0.03), (0, 1.82, 0.252), m=KL("c87a6a", 0.5))]
    out.append(part(join([j] + tk), "krok_p_kaak", (0, 1.16, 0.27)))
    # the tail, one piece hanging on the other is not possible: two pieces with their own joints on the body line
    for n, y0, y1, r0, r1 in (("staart", -1.02, -2.2, 0.20, 0.035),):
        t = Sdf(0.05).cap((0, y0 + 0.1, 0.32), (0, (y0 + y1) / 2, 0.29), r0, r0 * 0.58).cap((0, (y0 + y1) / 2, 0.29), (0, y1, 0.27), r0 * 0.58, r1)
        q = cut(t.mesh(0.03, KR(), n, noise=lambda G: -0.012 * np.sin(G[..., 1] * 40) * np.clip((G[..., 2] - 0.3) / 0.05, 0, 1)), 900)
        paint_(q, kleur)
        kam = [mesh("kam", [(-0.015, y, zt - 0.05), (0.015, y, zt - 0.05), (0, y - 0.11, zt - 0.03), (0, y - 0.06, zt + 0.085)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], KL("4a4c38", 0.8), smooth=False) for y, zt in [(y0 - 0.04 - i * 0.105, 0.50 - 0.017 * i) for i in range(11)]]
        out.append(part(join([q] + kam), f"krok_p_{n}", (0, y0, 0.31)))
    for tg, x, y in (("LV", -0.30, 0.62), ("RV", 0.30, 0.62), ("LA", -0.28, -0.62), ("RA", 0.28, -0.62)):
        s = 1 if x > 0 else -1
        l = Sdf(0.03).cap((x, y, 0.27), (x + s * 0.24, y - 0.02, 0.24), 0.10, 0.07).cap((x + s * 0.24, y - 0.02, 0.24), (x + s * 0.28, y + 0.06, 0.05), 0.065, 0.045)
        for a in (-0.5, 0, 0.5):
            l.cap((x + s * 0.28, y + 0.06, 0.04), (x + s * (0.30 + 0.10 * math.sin(abs(a))), y + 0.18 * math.cos(a), 0.025), 0.026, 0.014)
        q = cut(l.mesh(0.022, KR(), "poot"), 260)
        paint_(q, lambda co: np.array((0.60, 0.62, 0.55)) * np.clip(0.9 + 0.4 * fbm(co[:, 0] * 8, co[:, 1] * 8, 3, 4), 0.5, 1.2)[:, None])
        out.append(part(q, f"krok_p_{tg}", (x, y, 0.27)))
    return out


def kangoeroe():
    K = KL("a8744a", 0.92)
    b = Sdf(0.08).ell((0, -0.10, 0.72), (0.20, 0.27, 0.30), rot=(-0.5, 0, 0)).ell((0, 0.12, 1.00), (0.145, 0.17, 0.25), rot=(-0.45, 0, 0)).cap((0, 0.20, 1.18), (0, 0.30, 1.40), 0.09, 0.07).cap((0, 0.31, 1.44), (0, 0.50, 1.38), 0.085, 0.042, k=0.04)
    for s in (-1, 1):
        b.cap((s * 0.05, 0.27, 1.50), (s * 0.09, 0.23, 1.72), 0.030, 0.018, k=0.02).cap((s * 0.11, 0.24, 1.06), (s * 0.13, 0.42, 0.90), 0.042, 0.03, k=0.03).cap((s * 0.13, 0.42, 0.90), (s * 0.10, 0.52, 0.94), 0.028, 0.02, k=0.02)
    o = cut(b.mesh(0.024, K, "lijf"), 1900)
    paint_(o, lambda co: np.where((co[:, 1] > 0.12 + 0.5 * (co[:, 2] - 1.0)) & (co[:, 2] < 1.25), 1.5, 0.95)[:, None] * np.array((1, 0.98, 0.95)) * np.clip(0.9 + 0.25 * fbm(co[:, 1] * 6, co[:, 2] * 6, 3, 2), 0.6, 1.2)[:, None])
    ex = [sphere(0.018, (s * 0.068, 0.37, 1.455), seg=7, rings=6, m=KL("0a0806", 0.2)) for s in (-1, 1)] + [sphere(0.025, (0, 0.535, 1.385), seg=7, rings=5, m=KL("1a1210"))]
    st = tube([(0, -0.30, 0.62), (0, -0.62, 0.32), (0, -0.98, 0.10), (0, -1.40, 0.08)], r=[0.11, 0.08, 0.055, 0.025], seg=9, n=5, m=K)
    out = [join([o] + ex, "kangoeroe"), part(st, "kangoeroe_p_staart", (0, -0.28, 0.64))]
    p = Sdf(0.03)
    for s in (-1, 1):
        p.cap((s * 0.13, -0.06, 0.66), (s * 0.17, 0.14, 0.44), 0.13, 0.065).cap((s * 0.17, 0.14, 0.44), (s * 0.16, -0.16, 0.10), 0.055, 0.032).cap((s * 0.16, -0.16, 0.06), (s * 0.16, 0.26, 0.035), 0.034, 0.024)
    out.append(part(cut(p.mesh(0.022, K, "poot"), 800), "kangoeroe_p_poten", (0, -0.06, 0.64)))
    return out


def boot():
    """tour boat, 10 m, deck at z = 0.55 with the waterline at 0; forward is +y"""
    W, B, D = KL("f0ece0", 0.5), KL("2a7a9a", 0.5), HOUT("a88a5a")
    n = 18
    sec = []
    for i in range(n + 1):
        t = i / n
        y = -5 + 10 * t
        w = 1.75 * (1 - max(0, (t - 0.62) / 0.38) ** 2.4 * 0.86)
        k = 0.35 * max(0, (t - 0.6) / 0.4) ** 1.6
        sec.append([(-w, y, 0.85 + k), (-w * 0.94, y, 0.1 + k), (-w * 0.8, y, -0.45 + k * 1.6), (w * 0.8, y, -0.45 + k * 1.6), (w * 0.94, y, 0.1 + k), (w, y, 0.85 + k)])
    h = loft(sec, W, "romp", closed=False, caps=False, smooth=40)
    h.data.materials[0].use_backface_culling = False
    p = [h, mesh("spiegel", [sec[0][i] for i in range(6)], [(0, 1, 2, 3, 4, 5)], W, smooth=False)]
    for s in (0, 5):
        p.append(tube([q[s] for q in sec], r=0.055, seg=8, n=1, m=B))
    for s in (-1, 1):
        p.append(loft([[(s * (abs(q[0][0]) + 0.012), q[0][1], q[0][2] - 0.18), (s * (abs(q[0][0]) * 0.985 + 0.012), q[0][1], q[0][2] - 0.38)] for q in sec[:-1]], B, "streep", closed=False, caps=False))
        p[-1].data.materials[0].use_backface_culling = False
        p.append(text("KROKO TOURS", 0.40, 0.012, B, (s * 1.80, -1.6, 0.30), (P / 2, 0, s * P / 2)))
    p += [box((3.3, 8.4, 0.05), (0, -0.7, 0.52), m=D), box((2.2, 1.6, 0.05), (0, 3.9, 0.62), m=D)]
    for y in (-4.2, -1.9, 0.4, 2.6):
        for s in (-1, 1):
            p.append(tube([(s * 1.62, y, 0.8), (s * 1.62, y, 2.6)], r=0.035, seg=8, n=1, m=AL()))
    for y in (-3.2, -1.9, -0.6):
        for s in (-1, 1):
            p += [box((1.05, 0.42, 0.06), (s * 1.0, y, 0.98), bv=0.02, seg=1, m=KL("e8a020", 0.6)), box((1.05, 0.06, 0.5), (s * 1.0, y - 0.22, 1.26), (0.15, 0, 0), bv=0.02, seg=1, m=KL("e8a020", 0.6))] + [box((0.05, 0.36, 0.42), (s * 1.0 + d, y, 0.75), m=AL()) for d in (-0.42, 0.42)]
    p += [box((0.7, 0.45, 0.9), (0.7, 1.7, 0.97), bv=0.03, seg=1, m=W), tube([(0.7 + 0.2 * math.cos(a), 1.46 + 0.05 * math.sin(a), 1.42 + 0.2 * math.sin(a)) for a in np.linspace(0, 2 * P, 15)], r=0.018, seg=6, n=1, m=KL("1a1a1a"))]
    p += [box((0.42, 0.6, 0.55), (0, -5.25, 0.95), bv=0.08, seg=2, m=KL("22262a", 0.35)), box((0.16, 0.22, 1.2), (0, -5.25, 0.2), m=KL("22262a", 0.4))]
    b = join(p, "boot")
    d = [box((3.7, 7.6, 0.07), (0, 0, 0), bv=0.02, seg=1, m=W)] + [box((3.72, 0.5, 0.075), (0, y, 0.0), m=B) for y in (-3.0, -1.0, 1.0, 3.0)] + [box((3.2, 0.06, 0.55), (0, 3.84, 0.2), m=KL("e8a020")), text("KROKO TOURS", 0.36, 0.012, KL("1a1a1a"), (0, 3.88, 0.2), (P / 2, 0, P)), text("KROKO TOURS", 0.36, 0.012, KL("1a1a1a"), (0, 3.80, 0.2), (P / 2, 0, 0))]
    return [b, join(d, "bootdak")]


def drijf():
    o = []
    BA = mat("bast9", hexc("a08a70"), 0.95, tex="bark", uv=0.5)
    r = np.random.default_rng(6)
    for name, L, R0, takken in (("stam1", 6.4, 0.46, 3), ("stam2", 4.6, 0.40, 5)):
        pts = [(L * (t - 0.5), 0.10 * math.sin(t * 5), 0.03 * math.sin(t * 9)) for t in np.linspace(0, 1, 9)]
        t = tube(pts, r=[R0 * q for q in (1.12, 1.03, 1, 0.97, 0.98, 0.94, 0.90, 0.86, 0.80)], seg=14, n=3, m=BA)
        co = getco(t)
        nn = fbm(co[:, 0] * 2.5, np.arctan2(co[:, 2], co[:, 1]) * 2, 4, 3)
        setco(t, co * np.stack([np.ones(len(co)), 1 + 0.12 * nn, 1 + 0.12 * nn], 1))
        boxuv(t)
        p = [t] + [cyl(R0 * k, 0.03, (s * (L / 2 + 0.005), pts[0 if s < 0 else -1][1], pts[0 if s < 0 else -1][2]), "x", seg=14, m=HOUT("c8a878")) for s, k in ((-1, 1.05), (1, 0.76))]
        for i in range(takken):
            x, s = r.uniform(-L * 0.4, L * 0.42), r.choice((-1, 1))
            e = (x + r.uniform(0.2, 0.7), s * r.uniform(0.7, 1.2), r.uniform(0.05, 0.35))
            p.append(tube([(x, s * 0.2, 0.1), ((x + e[0]) / 2 + 0.05, e[1] * 0.6, e[2] * 0.8), e], r=[0.09, 0.06, 0.02], seg=6, n=3, m=BA))
        o.append(join(p, name))
    D = HOUT("a88a5a")
    p = [box((0.42, 1.5, 0.06), (-1.35 + k * 0.45, r.uniform(-0.12, 0.12), 0.02), (0, 0, r.uniform(-0.04, 0.04)), bv=0.01, seg=1, m=D) for k in range(7)] + [box((3.2, 0.12, 0.12), (0, y, -0.07), m=HOUT("7a5a38")) for y in (-0.5, 0.5)] + [box((0.8, 0.02, 0.3), (0.5, -0.78, 0.1), (0.3, 0, 0.1), m=KL("2a7a9a"))]
    o.append(join(p, "vlonder"))
    p = []
    for x in (-0.95, 0, 0.95):
        c = KL(["2a5ab0", "c84a20", "2a8a4a"][int(x + 1)], 0.55)
        p += [cyl(0.36, 1.35, (x, 0, -0.16), "y", seg=18, bv=0.03, m=c)] + [cyl(0.375, 0.04, (x, y, -0.16), "y", seg=18, m=c) for y in (-0.3, 0.3)]
    p += [box((3.0, 1.0, 0.05), (0, 0, 0.23), m=D)] + [tube([(-1.5, y, 0.26), (1.5, y, 0.26)], r=0.02, seg=5, n=1, m=KL("e8d8a0")) for y in (-0.4, 0.4)]
    o.append(join(p, "tonnen"))
    W, B = KL("f4f4f0", 0.4), KL("2a62c8", 0.45)
    p = [box((1.5, 1.0, 0.62), (0, 0, 0.0), bv=0.05, seg=2, m=B), box((1.36, 0.86, 0.04), (0, 0, 0.33), m=W), box((1.5, 0.08, 0.95), (0, 0.55, 0.72), (-0.18, 0, 0), bv=0.03, seg=1, m=W), text("COOL", 0.26, 0.01, W, (0, -0.51, 0.02), (P / 2, 0, 0))] + [cyl(0.045, 0.14, (-0.5 + 0.15 * k, 0.2, 0.42), seg=8, m=KL(["c8302a", "e8b02a", "3a8a4a"][k % 3], 0.3, )) for k in range(4)]
    o.append(join(p, "koelbox"))
    p = [lathe([(0.52 + 0.17 * math.cos(a), 0.17 * math.sin(a)) for a in np.linspace(0, 2 * P, 13)], 28, KL("f0ece4", 0.5))] + [tube([((0.52 + 0.18 * math.cos(b)) * math.cos(a + da), (0.52 + 0.18 * math.cos(b)) * math.sin(a + da), 0.18 * math.sin(b)) for b in np.linspace(0, 2 * P, 9)], r=0.03, seg=5, n=1, m=KL("d8381e")) for a in (0, P / 2, P, 1.5 * P) for da in (-0.08, 0, 0.08)]
    o.append(join(p, "boei"))
    # paddle: held in the hand, blade up
    p = [cyl(0.017, 1.1, (0, 0, 0), seg=10, m=HOUT("c8a060")), extrude([(-0.03, 0), (-0.09, 0.10), (-0.10, 0.34), (-0.06, 0.46), (0.06, 0.46), (0.10, 0.34), (0.09, 0.10), (0.03, 0)], 0.022, HOUT("c8a060"), bv=0.006, loc=(0, 0.011, 0.5), rot=(P / 2, 0, 0)), box((0.19, 0.026, 0.10), (0, 0, 0.78), m=KL("2a7a9a"))]
    # your own hand around it
    hd = Sdf(0.018).ell((0.012, -0.012, -0.10), (0.040, 0.034, 0.048))
    for k in range(4):
        hd.path([(0.034, -0.02, -0.066 - k * 0.022), (0.018, 0.028, -0.068 - k * 0.022), (-0.022, 0.024, -0.070 - k * 0.022), (-0.026, -0.006, -0.070 - k * 0.022)], [0.012, 0.0125, 0.011, 0.010])
    hd.path([(0.02, -0.04, -0.09), (-0.012, -0.034, -0.052), (-0.026, -0.004, -0.040)], [0.017, 0.013, 0.011]).cap((0.02, -0.03, -0.12), (0.05, -0.12, -0.20), 0.034, 0.030)
    h_ = cut(hd.mesh(0.0065, KL("d8a078", 0.6), "hand"), 1500)
    p += [h_, tube([(0.045, -0.11, -0.19), (0.09, -0.26, -0.32), (0.15, -0.46, -0.48)], r=[0.043, 0.056, 0.066], seg=14, n=4, m=mat("mouw9", hexc("b8a070"), 0.95, tex="fabric", uv=3.0))]
    o.append(join(p, "peddel"))
    p = [extrude([(-0.09, -0.09), (0.09, -0.09), (0.095, 0.05), (0.06, 0.10), (-0.06, 0.10), (-0.095, 0.05)], 0.022, KL("d8a868", 0.9), bv=0.006, loc=(0, 0, z), rot=(0, 0, 0)) for z in (0, 0.034)] + [box((0.17, 0.17, 0.012), (0, 0, 0.028), bv=0.004, seg=1, m=KL("1a0e08", 0.25))]
    o.append(join(p, "broodje"))
    return o


def oever():
    o = []
    RD = lambda c="c86a40": mat("rood_" + c, hexc(c), 0.95, tex="sandstone", uv=0.12)
    # a wall of red layers, 44 m wide, 15 m high; its face looks at -y
    n, m = 60, 22
    v = []
    for j in range(m + 1):
        z = -1 + 16 * j / m
        lay = 0.9 * math.floor(z / 1.7 + 0.2 * math.sin(z)) * 0.55 + 0.35 * math.sin(z * 4.1)
        for i in range(n + 1):
            x = -22 + 44 * i / n
            e = 1 - (abs(x) / 22) ** 6
            f_ = 2.8 * float(fbm(np.array([x * 0.11]), np.array([3.0]), 4, 7)[0]) + 0.9 * float(fbm(np.array([x * 0.5]), np.array([z * 0.3]), 4, 2)[0])
            top = 13 + 2.4 * float(fbm(np.array([x * 0.16 + 9]), np.array([1.0]), 3, 3)[0])
            zz = min(z, top * (0.25 + 0.75 * e))
            v.append((x, lay + f_ * 2 + 5 * (1 - e) + max(0, z - top) * 3, zz))
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)]
    w = mesh("rotswand", v, f, RD(), smooth=False)
    boxuv(w)
    co = getco(w)
    setcol(w, np.clip(0.75 + 0.22 * np.sin(co[:, 2] * 2.6 + 0.6 * np.sin(co[:, 0] * 0.3)) + 0.25 * fbm(co[:, 0] * 0.4, co[:, 2] * 0.5, 4, 6), 0.4, 1.2)[:, None] * np.ones(3))
    o.append(w)
    o += [boulder("roodrots1", RD("b8623c"), 3, (2.0, 1.6, 1.1), 0.16, 700), boulder("roodrots2", RD("b8623c"), 11, (1.5, 1.2, 0.55), 0.12, 500)]
    # the fallen tree: 17 m, a flat top at z = 0 (centre line -0.42)
    BA = mat("gumbast", hexc("d8cfbe"), 0.9, tex="bark", uv=0.4)
    t = tube([(0.10 * math.sin(k * 1.3), -8.8 + k * 1.76, -0.44 + 0.03 * math.sin(k * 2)) for k in range(11)], r=[0.56, 0.52, 0.5, 0.48, 0.47, 0.46, 0.45, 0.44, 0.42, 0.40, 0.36], seg=16, n=4, m=BA)
    boxuv(t)
    p = [t]
    r = np.random.default_rng(3)
    for i in range(9):
        a = 2 * P * i / 9
        p.append(tube([(0, -8.7, -0.44), (0.7 * math.cos(a), -9.2, -0.44 + 0.7 * math.sin(a)), (1.4 * math.cos(a + 0.2), -9.5 - r.uniform(0, 0.5), -0.44 + 1.3 * math.sin(a + 0.2))], r=[0.22, 0.12, 0.03], seg=6, n=4, m=BA))
    for i in range(7):
        y, s = -5 + i * 2.1, r.choice((-1, 1))
        p.append(tube([(s * 0.3, y, -0.4), (s * 0.9, y + 0.4, -0.2 - 0.2 * (i % 2)), (s * r.uniform(1.4, 2.2), y + 0.8, r.uniform(-0.6, 0.1))], r=[0.13, 0.08, 0.02], seg=6, n=4, m=BA))
    o.append(join(p, "brugboom"))
    p = [box((0.12, 0.12, 2.3), (0, 0, 1.0), m=HOUT("7a5a38")), box((1.7, 0.06, 1.15), (0, -0.08, 1.75), bv=0.02, seg=1, m=KL("f0c020", 0.6)), box((1.6, 0.065, 1.05), (0, -0.082, 1.75), bv=0.02, seg=1, m=KL("f8d030", 0.6)), text("DANGER", 0.30, 0.012, KL("c01a10"), (0, -0.12, 2.10), (P / 2, 0, 0)), text("CROCODILES", 0.215, 0.012, KL("141414"), (0, -0.12, 1.76), (P / 2, 0, 0)), text("NIET ZWEMMEN", 0.165, 0.012, KL("141414"), (0, -0.12, 1.44), (P / 2, 0, 0))]
    o.append(join(p, "bord"))
    return o


if __name__ == "__main__":
    reset()
    a = boot() + drijf() + oever()
    bake_ao([o for o in a if o.name != "rotswand"], dist=0.6, samples=10, strength=0.8)
    for g in (krokodil(), kangoeroe()):
        bake_ao(g, dist=0.35, samples=12, strength=0.75, spread=False)
        for o in g:
            plat(o)
        for o in g[1:]:
            o.parent = g[0]
        a += g
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 1200:
            print(o.name, t, flush=True)
    export("r_australie", a)
    if SHOW:
        X = dict(krok=(0, -3.4, 0), kangoeroe=(3.2, -3, 0), boot=(-6, 5, 0), bootdak=(-6, 5, 2.65), stam1=(3, 1.2, 0.4), stam2=(9, 0, 0.4), vlonder=(4, 4, 0.2), tonnen=(8, 4, 0.5), koelbox=(5.4, -2.6, 0.35), boei=(7.2, -2.6, 0.2), peddel=(1.9, -3.6, 0.6), broodje=(2.4, -5.0, 0.6), rotswand=(5, 30, 0), roodrots1=(12, 6, 0), roodrots2=(12, 2, 0), brugboom=(16, 10, 1.4), bord=(-2.4, -1.4, 0))
        m = bpy.data.materials["mens"]
        at = m.node_tree.nodes.new("ShaderNodeVertexColor")
        at.layer_name = "Col"
        m.node_tree.links.new(at.outputs[0], next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED").inputs["Base Color"])
        for n, l in X.items():
            bpy.data.objects[n].location = l
        bpy.data.objects["krok"].rotation_euler = (0, 0, -1.9)
        bpy.data.objects["krok_p_kaak"].rotation_euler = (-0.6, 0, 0)
        bpy.data.objects["kangoeroe"].rotation_euler = (0, 0, -2.0)
        box((900, 900, 0.02), (0, 0, -0.02), m=mat("zand_", hexc("a8845a"), 0.9))
        shot(OUT + "/img/r_australie.png", (1.4, -9.5, 3.0), (1.4, 0, 0.9), 68, (1700, 850), 14)
        shot(OUT + "/img/r_australie2.png", (-1.2, -6.8, 1.0), (0.4, -3.2, 0.35), 50, (1000, 600), 14)
