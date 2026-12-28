"""Loose parts for level 8: valves, the ship's wheel, a watertight door, the captain's cap, rocks in the
sea, a lighthouse and the island with the laboratory."""
from spul import *

P = math.pi
SHOW = bool(os.environ.get("SHOW"))
ROOD = lambda: m_("menie", "8c2418", 0.5, 0.2)
VERF = lambda: mat("scheepsverf", hexc("9fa9a2"), 0.5, 0.3, tex="z_staal", uv=0.333, bump=0.5)
ROEST = lambda: mat("roestig", hexc("7a4a30"), 0.85, 0.3, tex="z_staal", uv=0.333, bump=1.0)


def ring(R_, r, m, seg=40, axis="y", loc=(0, 0, 0)):
    q = []
    for i in range(seg + 1):
        a = 2 * P * i / seg
        q.append((loc[0] + R_ * math.cos(a), loc[1], loc[2] + R_ * math.sin(a)))
    return tube(q, r=r, seg=10, n=1, m=m, caps=False, sm=False)


def klep():
    """a big shut-off valve on a pipe that sprays water; the hand wheel comes separately"""
    V_, R_ = VERF(), ROEST()
    p = [cyl(0.13, 2.6, (0, 0.24, 1.3), seg=20, m=V_), cyl(0.20, 0.05, (0, 0.24, 0.92), seg=20, m=R_), cyl(0.20, 0.05, (0, 0.24, 1.48), seg=20, m=R_), sphere(0.21, (0, 0.24, 1.2), (1, 1, 1.15), 20, 12, m=V_)]
    p += [cyl(0.10, 0.20, (0, 0.03, 1.2), "y", seg=16, m=V_), cyl(0.13, 0.03, (0, -0.06, 1.2), "y", seg=16, m=R_), cyl(0.022, 0.18, (0, -0.13, 1.2), "y", seg=10, m=CHR())]
    for z in (0.92, 1.48):
        for i in range(8):
            a = i * P / 4 + 0.2
            p.append(cyl(0.014, 0.075, (0.165 * math.cos(a), 0.24 + 0.165 * math.sin(a), z), seg=6, m=GRIJS()))
    p.append(box((0.34, 0.012, 0.20), (0.0, 0.09, 1.78), m=m_("bordrood", "a81c14", 0.5)))
    p.append(text("DICHT  >", 0.075, 0.003, m_("letters_wit", "f2ede0", 0.4), (0, 0.082, 1.755), (P / 2, 0, 0)))
    return join(p, "klep")


def wiel():
    p = [ring(0.21, 0.020, ROOD(), 32), cyl(0.045, 0.05, (0, 0, 0), "y", seg=14, m=ROOD())]
    for i in range(5):
        a = i * 2 * P / 5
        p.append(tube([(0.03 * math.cos(a), 0, 0.03 * math.sin(a)), (0.21 * math.cos(a), 0, 0.21 * math.sin(a))], r=0.013, seg=8, n=1, m=ROOD(), sm=False))
    return join(p, "wiel")


def stuur():
    H_ = HOUT()
    B = m_("messing", "b08a3a", 0.3, 0.9)
    p = [ring(0.40, 0.030, H_, 48), ring(0.40, 0.010, B, 48, loc=(0, -0.027, 0)), cyl(0.085, 0.09, (0, 0, 0), "y", seg=24, bv=0.008, m=B)]
    for i in range(8):
        a = i * P / 4
        c, s = math.cos(a), math.sin(a)
        prof = [(0.07, 0.016), (0.16, 0.022), (0.24, 0.014), (0.34, 0.020), (0.44, 0.014), (0.50, 0.021), (0.56, 0.015), (0.585, 0.004)]
        for (r0, w0), (r1, w1) in zip(prof, prof[1:]):
            o = cyl(w0, r1 - r0, (0, 0, 0), "x", seg=10, r2=w1, m=H_)
            p.append(place(o, ((r0 + r1) / 2 * c, 0, (r0 + r1) / 2 * s), (0, -a, 0)))
    return join(p, "stuur")


def pet():
    """captain's cap, origin in the middle of the head"""
    W, N, G_ = m_("petwit", "e6e3da", 0.8, tex="fabric", uv=6), m_("petnavy", "10131c", 0.7), m_("goud", "c89a30", 0.3, 0.9)
    p = [lathe([(0.0, 0.205), (0.09, 0.20), (0.145, 0.175), (0.150, 0.155), (0.118, 0.115), (0.112, 0.11)], 32, W), lathe([(0.112, 0.065), (0.114, 0.115)], 32, N), lathe([(0.1145, 0.088), (0.1155, 0.094), (0.1145, 0.100)], 32, G_)]
    V, F = [], []
    for i in range(17):
        a = -P / 2 + (i / 16 - 0.5) * 2.1
        for k, (r, z) in enumerate(((0.112, 0.070), (0.150, 0.058), (0.172, 0.042))):
            V.append((r * math.cos(a), r * math.sin(a) * (1 + 0.10 * k), z))
        if i:
            b = i * 3
            F += [(b - 3, b, b + 1, b - 2), (b - 2, b + 1, b + 2, b - 1)]
    p.append(mesh("klepje", V, F, m_("lakzwart", "08080a", 0.15, double=True)))
    p.append(cyl(0.020, 0.010, (0, -0.128, 0.118), "y", seg=14, m=G_))
    return join(p, "pet")


def waterdeur():
    """watertight door: hinge at x = 0, 0.98 wide, thick rim, six clamps and a hand wheel"""
    V_ = VERF()
    p = [box((0.96, 0.05, 2.04), (0.49, 0, 1.04), bv=0.02, m=V_), box((0.80, 0.09, 1.86), (0.49, 0, 1.04), bv=0.03, m=V_)]
    for s in (-1, 1):
        for z in (0.35, 1.04, 1.75):
            for x in (0.10, 0.88):
                p.append(box((0.16, 0.03, 0.045), (x, s * 0.055, z), (0, 0.35, 0), bv=0.008, m=GRIJS()))
        o = join([ring(0.17, 0.014, ROOD(), 28), cyl(0.03, 0.06, (0, 0, 0), "y", seg=12, m=ROOD())] + [tube([(0, 0, 0), (0.17 * math.cos(a), 0, 0.17 * math.sin(a))], r=0.010, seg=6, n=1, m=ROOD(), sm=False) for a in (0.5, 2.6, 4.7)], "w")
        p.append(place(o, (0.49, s * 0.10, 1.05)))
    p.append(cyl(0.10, 0.11, (0.49, 0, 1.62), "y", seg=22, m=GRIJS()))
    p.append(cyl(0.08, 0.115, (0.49, 0, 1.62), "y", seg=22, m=mat("maanglas", hexc("1c2830"), 0.06)))
    return join(p, "waterdeur")


def rots(name, seed, r=7.0, h=9.0):
    R = rnd(seed)
    s = Sdf(0.8)
    s.ell((0, 0, 0), (r, r * 0.8, h * 0.62))
    for i in range(5):
        a = R.uniform(0, 6.28)
        s.ell((r * 0.55 * math.cos(a), r * 0.5 * math.sin(a), R.uniform(-1, 1)), (r * R.uniform(0.3, 0.5), r * R.uniform(0.3, 0.5), h * R.uniform(0.35, 0.95)))

    def post(D, G):
        q = np.array(G, float)
        q[..., 2] = q[..., 2] * 0.55
        n = np.abs(n3(q, 0.28, 4, seed, True) - 0.5) * 2
        return D + 2.4 * (n - 0.35) + 0.5 * (n3(q, 0.9, 2, seed + 5, True) - 0.5)

    o = s.mesh(0.42, mat("zeerots", (0.30, 0.31, 0.32), 0.55, tex="rock", uv=0.16, bump=1.6), name, pad=2.5, post=post)
    decimate(o, 0.16)
    return o


def vuurtoren():
    W, R_ = mat("toren_wit", hexc("d8d6cc"), 0.8, tex="z_stuc", uv=0.3), mat("toren_rood", hexc("9c241c"), 0.8, tex="z_stuc", uv=0.3)
    p = []
    for i in range(6):
        z0, z1 = i * 3.4, (i + 1) * 3.4
        r = lambda z: 2.6 - z * 0.055
        p.append(lathe([(r(z0), z0), (r(z1), z1)], 32, (W, R_)[i % 2]))
    p += [cyl(2.3, 0.3, (0, 0, 20.5), seg=32, m=GRIJS()), cyl(1.15, 2.2, (0, 0, 21.8), seg=20, m=mat("lamp_vuur", (1, 0.9, 0.6), 0.3, emit=(1.0, 0.85, 0.5, 14.0))), lathe([(1.5, 22.9), (1.35, 23.4), (0.0, 24.5)], 24, R_)]
    for i in range(12):
        a = i * P / 6
        p += [cyl(0.03, 1.0, (2.2 * math.cos(a), 2.2 * math.sin(a), 21.1), seg=6, m=GRIJS()), cyl(0.05, 2.3, (1.3 * math.cos(a), 1.3 * math.sin(a), 21.8), seg=6, m=GRIJS())]
    p.append(place(ring(2.2, 0.035, GRIJS(), 32), (0, 0, 21.6), (P / 2, 0, 0)))
    for z in (6, 13):
        p.append(box((0.7, 0.3, 1.1), (0, -(2.6 - z * 0.055) + 0.05, z), m=mat("lamp_raam", (1, 0.8, 0.5), 0.4, emit=(1.0, 0.7, 0.35, 2.5))))
    return join(p, "vuurtoren")


def eiland():
    """long low rock with a pier and the concrete laboratory on top"""
    s = Sdf(3.0)
    s.ell((0, 0, -3), (62, 26, 12))
    s.ell((26, 4, 2), (26, 17, 13))
    s.ell((-34, 2, -1), (22, 15, 9))

    def post(D, G):
        q = np.array(G, float)
        return np.maximum(D + 7 * (np.abs(n3(q, 0.07, 4, 3, True) - 0.5) * 2 - 0.35), G[..., 2] - 9.0)

    o = s.mesh(1.6, mat("zeerots", (0.30, 0.31, 0.32), 0.55, tex="rock", uv=0.16, bump=1.6), "land", pad=8, post=post)
    decimate(o, 0.25)
    B = mat("beton_lab", (0.55, 0.56, 0.55), 0.8, tex="concrete", uv=0.25, bump=0.5)
    L = mat("lamp_lab", (0.7, 1, 0.9), 0.4, emit=(0.55, 1.0, 0.85, 3.5))
    p = [o, box((34, 14, 9), (22, 2, 12.5), bv=0.1, m=B), box((14, 10, 6), (30, 3, 20), bv=0.1, m=B), box((16, 9, 5), (2, 0, 10.5), bv=0.1, m=B), cyl(0.25, 16, (30, 3, 30), seg=8, m=GRIJS())]
    for i in range(9):
        for k in range(2):
            if (i * 3 + k) % 5 != 1:
                p.append(box((2.2, 0.1, 1.0), (8 + i * 3.4, -5.03, 11.0 + k * 3.4), m=L))
    p.append(sphere(2.2, (36, 3, 25), seg=20, rings=12, m=WIT()))
    p.append(box((5, 40, 1.0), (-6, -36, 1.2), m=B))
    return join(p, "eiland")


if __name__ == "__main__":
    reset()
    obs = [klep(), wiel(), stuur(), pet(), waterdeur(), rots("rots1", 3), rots("rots2", 8, 5.0, 12.0), rots("rots3", 14, 9.0, 6.0), vuurtoren(), eiland()]
    for o in obs:
        print(o.name, len(o.data.polygons), flush=True)
    bake_ao(obs, dist=0.6, samples=12, strength=0.85)
    export("z_schip", obs)
    if SHOW:
        for i, (o, x) in enumerate(zip(obs, (-3, -1.9, -0.9, 0.2, 1.0, 0, 0, 0, 0, 0))):
            o.location = (x, 0, 1.2 if i in (1, 2, 3) else 0)
            o.hide_render = i > 4
        shot(f"{OUT}/img/s8a.png", (-0.8, -4.2, 1.8), (-0.8, 0, 1.2), 50, (1100, 560), 24)
        for i, o in enumerate(obs):
            o.hide_render = i < 5
            o.location = ((-40, 0), (-20, 0), (0, 0), (25, 0), (0, 120))[i - 5] + (0,) if i > 4 else (0, 0, 0)
        shot(f"{OUT}/img/s8b.png", (0, -75, 16), (0, 0, 9), 60, (1100, 560), 16)
