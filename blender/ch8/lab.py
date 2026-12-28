"""Loose parts for level 9: ultraviolet lamps with their levers, the big tank, gas bottles, the machine
that makes the cure."""
from spul import *

P = math.pi
SHOW = bool(os.environ.get("SHOW"))


def uvlamp():
    """a frame with eight tubes that hangs from the ceiling (origin at the lamp, chains upwards)"""
    G_, T_ = VERF("4a4f55"), mat("uvbuis", (0.35, 0.2, 0.8), 0.3, emit=(0.42, 0.16, 1.0, 1.0))
    p = [box((2.5, 1.5, 0.06), (0, 0, 0.10), bv=0.01, m=G_)]
    for s in (-1, 1):
        p += [box((2.5, 0.08, 0.20), (0, s * 0.75, 0.05), bv=0.01, m=G_), box((0.08, 1.5, 0.20), (s * 1.25, 0, 0.05), bv=0.01, m=G_)]
        for y in (-0.6, 0.6):
            p.append(cyl(0.012, 1.9, (s * 1.1, y, 1.05), seg=6, m=ZW()))
    for i in range(8):
        y = -0.61 + i * 0.174
        p.append(cyl(0.028, 2.3, (0, y, 0.02), "x", seg=12, m=T_))
        p += [cyl(0.034, 0.06, (s * 1.17, y, 0.02), "x", seg=10, m=CHR()) for s in (-1, 1)]
    p.append(box((0.7, 0.4, 0.22), (0, 0, 0.24), bv=0.02, m=m_("geelstaal", "c8a020", 0.5)))
    return join(p, "uvlamp")


def kastje():
    """switch box on a wall (front -y); the lever turns around x at (0, -0.12, 1.25)"""
    Y = m_("geelstaal", "c8a020", 0.5)
    p = [box((0.42, 0.14, 0.62), (0, -0.05, 1.30), bv=0.012, m=Y), box((0.10, 0.02, 0.34), (0, -0.125, 1.28), m=ZW()), cyl(0.05, 0.02, (0, -0.125, 1.53), "y", seg=16, m=mat("uvknop", (0.4, 0.2, 0.9), 0.3, emit=(0.42, 0.16, 1.0, 2.0)))]
    p.append(text("UV", 0.13, 0.004, ZW(), (0.13, -0.123, 1.47), (P / 2, 0, 0)))
    p += [box((0.05, 0.05, 2.0), (0, -0.02, 2.55), m=GRIJS())]
    for i in range(7):
        p.append(box((0.42 / 7 + 0.001, 0.004, 0.06), (-0.18 + i * 0.06, -0.122, 1.03), (0, 0.5, 0), m=(ZW(), Y)[i % 2]))
    return join(p, "kastje")


def hendel():
    return join([cyl(0.030, 0.14, (0, 0, 0), "x", seg=14, m=CHR()), box((0.025, 0.34, 0.03), (0, -0.17, 0), bv=0.004, m=CHR()), cyl(0.028, 0.16, (0, -0.36, 0), "x", seg=14, bv=0.01, m=m_("rood", "a81c14", 0.35))], "hendel")


def tankvoet():
    """the base and the lid of the big tank in the hall"""
    G_, C = VERF("59646a"), CHR()
    p = [cyl(2.0, 0.35, (0, 0, 0.175), seg=48, bv=0.03, m=G_), cyl(1.72, 0.25, (0, 0, 0.46), seg=48, bv=0.02, m=C), cyl(1.75, 0.35, (0, 0, 4.35), seg=48, bv=0.03, m=G_), cyl(1.2, 0.4, (0, 0, 4.7), seg=36, bv=0.04, m=G_)]
    for i in range(6):
        a = i * P / 3 + 0.3
        p.append(pipe([(1.0 * math.cos(a), 1.0 * math.sin(a), 4.8), (1.2 * math.cos(a), 1.2 * math.sin(a), 5.6), (0.9 * math.cos(a), 0.9 * math.sin(a), 7.2)], 0.09, VERF(("7a3a2c", "3f5a6a", "4f6a50")[i % 3]), 12))
        p.append(box((0.10, 0.10, 3.7), (1.80 * math.cos(a), 1.80 * math.sin(a), 2.4), (0, 0, a), bv=0.01, m=G_))
    for i in range(24):
        a = i * P / 12
        p.append(box((0.30, 0.006, 0.12), (2.0 * math.cos(a), 2.0 * math.sin(a), 0.2), (0, 0, a + P / 2), m=(ZW(), m_("geelstaal", "c8a020", 0.5))[i % 2]))
    return join(p, "tankvoet")


def scherven():
    R = rnd(5)
    G_ = m_("scherf", "8fb8a8", 0.05)
    p = []
    for i in range(70):
        a, r = R.uniform(0, 6.28), 1.5 + R.uniform(0, 2.6)
        s = R.uniform(0.05, 0.26)
        V = [(0, 0, 0), (s, R.uniform(-0.1, 0.1) * s, 0), (s * R.uniform(0.2, 0.7), s * R.uniform(0.5, 1), 0), (0, 0, 0.012), (s, 0, 0.012), (s * 0.5, s * 0.7, 0.012)]
        o = mesh("s", V, [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], G_, smooth=False)
        p.append(place(o, (r * math.cos(a), r * math.sin(a), 0.01 + R.uniform(0, 0.03)), (R.uniform(-0.2, 0.2), R.uniform(-0.2, 0.2), R.uniform(0, 6))))
    for i in range(22):  # jagged edge that stays in the base
        a = i * 2 * P / 22
        h, w = R.uniform(0.15, 0.8), 0.24
        V = [(-w, 0, 0), (w, 0, 0), (R.uniform(-0.15, 0.15), 0, h), (-w, 0.02, 0), (w, 0.02, 0), (0, 0.02, h)]
        p.append(place(mesh("r", V, [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], G_, smooth=False), (1.6 * math.cos(a), 1.6 * math.sin(a), 0.56), (0, 0, a + P / 2)))
    return join(p, "scherven")


def gasfles():
    R_ = VERF("a8321c")
    return join([lathe([(0, 0), (0.13, 0), (0.14, 0.02), (0.14, 0.52), (0.11, 0.62), (0.05, 0.68), (0.045, 0.72)], 24, R_), cyl(0.04, 0.08, (0, 0, 0.75), seg=12, m=m_("messing", "b08a3a", 0.3, 0.9)), cyl(0.05, 0.02, (0, 0, 0.80), seg=14, m=ZW()), box((0.10, 0.005, 0.10), (0, -0.14, 0.33), (0, P / 4, 0), m=m_("geelstaal", "c8a020", 0.5))], "gasfles")


def machine():
    """the centrifuge and mixer that makes the cure"""
    W, C, Z = VERF("cfd4d2"), CHR(), ZW()
    p = [box((3.4, 1.0, 0.9), (0, 0, 0.45), bv=0.03, m=W), box((3.5, 1.05, 0.05), (0, 0, 0.92), bv=0.01, m=C), box((3.4, 0.35, 1.6), (0, 0.35, 1.7), bv=0.03, m=W)]
    p += [cyl(0.42, 0.30, (-0.95, -0.08, 1.09), seg=36, bv=0.02, m=C), cyl(0.33, 0.04, (-0.95, -0.08, 1.25), seg=36, m=m_("deurglas", "1a2226", 0.06))]
    p += [box((0.9, 0.02, 0.6), (0.95, 0.165, 1.85), m=mat("scherm_dna", (0.02, 0.05, 0.04), 0.2, emit=(0.01, 0.06, 0.045, 1.0)))]
    L = mat("scherm_lijn", (0.1, 0.9, 0.4), 0.3, emit=(0.15, 1.0, 0.45, 4.0))
    for s in (0, P):
        p.append(tube([(0.55 + 0.8 * i / 24, 0.15, 1.85 + 0.17 * math.sin(i * 0.52 + s)) for i in range(25)], r=0.008, seg=5, n=1, m=L, sm=False))
    for i in range(12):
        x = 0.57 + i * 0.068
        h = 0.17 * math.sin((x - 0.55) / 0.8 * 24 * 0.52)
        p.append(box((0.008, 0.004, abs(h) * 2 + 0.01), (x, 0.15, 1.85), m=L))
    for i, c in enumerate(("3a8a5a", "a8321c", "c8a020", "2f62a8")):
        x = -0.15 + i * 0.16
        p.append(lathe([(0, 0), (0.055, 0), (0.058, 0.10), (0.022, 0.17), (0.022, 0.24)], 18, mat("kolf_" + c, hexc(c), 0.08, emit=(*[v * 0.5 for v in hexc(c)[:3]], 1.0)), loc=(x, -0.2, 0.95)))
        p.append(pipe([(x, -0.2, 1.18), (x, -0.1, 1.45), (x, 0.18, 1.5)], 0.009, C, 6))
    p += [box((0.30, 0.30, 0.05), (1.25, -0.2, 0.97), bv=0.01, m=Z), cyl(0.05, 0.6, (1.25, 0.05, 1.25), seg=12, m=C), cyl(0.03, 0.30, (1.25, -0.10, 1.52), "y", seg=10, m=C), cyl(0.018, 0.16, (1.25, -0.2, 1.42), seg=10, m=C)]
    return join(p, "machine")


if __name__ == "__main__":
    reset()
    obs = [uvlamp(), kastje(), hendel(), tankvoet(), scherven(), gasfles(), machine()]
    for o in obs:
        print(o.name, len(o.data.polygons), flush=True)
    bake_ao(obs, dist=0.4, samples=12, strength=0.85)
    export("z_lab", obs)
    if SHOW:
        for o, l in zip(obs, ((-4.5, 0, 2.2), (-2.6, 0, 0), (-2.6, -0.12, 1.25), (1.5, 2.5, 0), (1.5, 2.5, 0), (-1.8, 0, 0), (6, 0, 0))):
            o.location = l
        shot(f"{OUT}/img/s9a.png", (1.0, -8, 2.2), (1.0, 0, 1.8), 70, (1200, 560), 20)
