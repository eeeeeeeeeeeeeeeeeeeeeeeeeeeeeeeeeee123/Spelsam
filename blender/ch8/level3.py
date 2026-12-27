"""Level 3: a log cabin in the snow, lit by a fire that can go out."""
from bouw import *
import spul as sp

SHOW = os.environ.get("SHOW")
reset()
P = math.pi
PLK = mat("planken", hexc("b08a62"), 1.0, tex="wood", uv=0.8, bump=0.9)
VLO = mat("vloerhout", hexc("8e6c4c"), 1.0, tex="wood", uv=0.6, bump=0.9)
STAM = mat("stam", hexc("6e4e34"), 0.9, tex="wood", uv=0.7, bump=1.2)
KOP = mat("stamkop", hexc("a07c54"), 0.85, tex="wood", uv=2.0)
STEEN = mat("haardsteen", hexc("8d877f"), 1.0, tex="rock", uv=0.6)
SNEEUW = mat("sneeuwlaag", hexc("dfe6ee"), 0.8, tex="snow", uv=0.5)
ROET = mat("roet", (0.012, 0.011, 0.010), 0.95)
KOZ = mat("kozijn", hexc("5c432e"), 0.7, tex="wood", uv=1.5)
H = Huis("z_level3")
X0, X1, Z0, Z1, HH = -4.6, 4.6, -3.6, 3.6, 2.6
H.room("hut", X0, Z0, X1, Z1, HH, floor=VLO, wall=PLK, ceil=PLK)
E = 0.16
for n, a in dict(n=(-22, -22, 22, Z0 - E), s=(-22, Z1 + E, 22, 22), w=(-22, Z0 - E, X0 - E, Z1 + E), e=(X1 + E, Z0 - E, 22, Z1 + E)).items():
    H.room("buiten_" + n, *a, 5.0, y=-0.12)
WIN = [("n", -1.6, Z0, "z"), ("n", 2.5, Z0, "z"), ("e", X1, 0.3, "x"), ("s", 2.2, Z1, "z")]
for s, x, z, ax in WIN:
    H.window(x, z, ax, 1.3, 0.95, 1.05, frame=KOZ, hole=True)
H.door(-1.7, Z1, "z", 1.05, 2.1, KOZ)

# ---------------------------------------------------------------- outside: logs, roof, chimney
r = sp.rnd(3)
gaps = {"n": [(-1.6, 0.65, 0.95, 2.0), (2.5, 0.65, 0.95, 2.0)], "e": [(0.3, 0.65, 0.95, 2.0)], "s": [(2.2, 0.65, 0.95, 2.0), (-1.7, 0.525, 0, 2.1)], "w": []}
logs = []
for side in "nsew":
    ax = side in "ns"
    at = dict(n=Z0 - 0.15, s=Z1 + 0.15, w=X0 - 0.15, e=X1 + 0.15)[side]
    a0, a1 = (X0 - 0.45, X1 + 0.45) if ax else (Z0 - 0.45, Z1 + 0.45)
    for i in range(10):
        y = 0.02 + i * 0.27 + (0.0 if ax else 0.135)
        cuts = sorted((c - w, c + w) for c, w, y0, y1 in gaps[side] if y0 - 0.06 < y < y1 + 0.10)
        cur, segs = a0, []
        for c0, c1 in cuts:
            segs.append((cur, c0))
            cur = c1
        segs.append((cur, a1))
        for s0, s1 in segs:
            rr = 0.142 + r.uniform(-0.008, 0.008)
            c = (s0 + s1) / 2
            j = r.uniform(-0.04, 0.04) if s0 == a0 or s1 == a1 else 0
            logs.append(cyl(rr, s1 - s0 + j, (c, -at, y) if ax else (at, -c, y), "x" if ax else "y", seg=12, m=STAM, bv=0.012))
H.props += logs
RY, EAV, OV = 4.35, 2.62, 0.75  # ridge, eaves, overhang
sl = (RY - EAV) / (Z1 + 0.15)
for s in (-1, 1):
    zz = s * (Z1 + OV)
    ye = EAV - sl * (OV - 0.15)
    xa, xb = X0 - 0.7, X1 + 0.7
    th = 0.24
    q = [(xa, ye + th, zz), (xb, ye + th, zz), (xb, RY + th, 0), (xa, RY + th, 0)]
    H.quad(q if s > 0 else [q[1], q[0], q[3], q[2]], SNEEUW)
    u = [(xa, RY, 0), (xb, RY, 0), (xb, ye, zz), (xa, ye, zz)]
    H.quad(u if s > 0 else [u[1], u[0], u[3], u[2]], PLK)
    f = [(xa, ye + 0.0, zz), (xb, ye + 0.0, zz), (xb, ye + th, zz), (xa, ye + th, zz)]
    H.quad(f if s > 0 else [f[1], f[0], f[3], f[2]], SNEEUW)
    for x, e in ((xa, -1), (xb, 1)):  # edges of the snow at the gables
        g = [(x, ye, zz), (x, RY, 0), (x, RY + th, 0), (x, ye + th, zz)]
        H.quad(g if s * e < 0 else g[::-1], SNEEUW)
    for i in range(9):  # icicles
        x = r.uniform(xa + 0.2, xb - 0.2)
        L = r.uniform(0.12, 0.42)
        H.props.append(lathe([(0.0, -L), (0.012, -L * 0.6), (0.022, -0.02), (0.0, 0.0)], 7, mat("ijs", hexc("c8dcec"), 0.08), loc=(x, -zz + 0.02 * s, ye)))
for x, e in ((X0 - 0.16, -1), (X1 + 0.16, 1)):
    v = [(x, Z1 + 0.15, EAV - 0.02), (x, -Z1 - 0.15, EAV - 0.02), (x, 0, RY)]
    H.props.append(mesh("gevel", v, [(0, 1, 2) if e < 0 else (0, 2, 1)], PLK, smooth=False))
    H.props.append(tube([(x + e * 0.62, -Z1 - OV + 0.02, EAV - sl * (OV - 0.15) + 0.03), (x + e * 0.62, 0, RY + 0.03), (x + e * 0.62, Z1 + OV - 0.02, EAV - sl * (OV - 0.15) + 0.03)], r=0.07, seg=6, n=1, m=STAM, sm=False))
ch = []
for i in range(17):  # chimney against the west wall
    w = 1.7 if i < 7 else 1.0
    n = 4 if i < 7 else 3
    for k in range(n):
        ch.append(rock((0.55, w / n * 1.1, 0.36), (X0 - 0.58 + r.uniform(-0.03, 0.03), (k - (n - 1) / 2) * w / n, 0.1 + i * 0.30), seed=i * 7 + k, m=STEEN) if "rock" in globals() else box((0.52 + r.uniform(-0.05, 0.05), w / n * 1.02, 0.31), (X0 - 0.58 + r.uniform(-0.04, 0.04), (k - (n - 1) / 2) * w / n + r.uniform(-0.02, 0.02), 0.1 + i * 0.30), (0, 0, r.uniform(-0.05, 0.05)), bv=0.05, m=STEEN))
ch.append(box((0.7, 1.15, 0.12), (X0 - 0.58, 0, 5.2), bv=0.04, m=SNEEUW))
H.props += ch
H.cols += [X0 - 1.0, -0.9, X0, 0.9, 3.0]

# ---------------------------------------------------------------- inside
fp = []
for i in range(5):  # fireplace of rough stones
    for s in (-1, 1):
        fp.append(box((0.62 + r.uniform(-0.04, 0.04), 0.36 + r.uniform(-0.03, 0.03), 0.25), (0.30, s * 0.72, 0.12 + i * 0.235), (0, 0, r.uniform(-0.05, 0.05)), bv=0.045, m=STEEN))
for i in range(5):
    fp.append(box((0.64, 0.40, 0.26), (0.30, -0.72 + i * 0.36, 1.26 + r.uniform(-0.01, 0.01)), bv=0.045, m=STEEN))
for k in range(4):
    for i in range(4):
        fp.append(box((0.46 + r.uniform(-0.03, 0.03), 0.42, 0.30), (0.20, -0.60 + i * 0.40, 1.60 + k * 0.29), bv=0.045, m=STEEN))
fp += [box((0.74, 2.0, 0.09), (0.36, 0, 1.44), bv=0.015, m=STAM), box((0.04, 1.2, 1.15), (0.03, 0, 0.60), m=ROET), box((0.85, 1.9, 0.06), (0.42, 0, 0.03), bv=0.02, m=STEEN)]
for a, y, z, t in ((0.3, -0.1, 0.12, 0.2), (-0.4, 0.12, 0.12, -0.15), (0.1, 0.0, 0.23, 0.1)):
    fp.append(cyl(0.065, 0.62, (0.34 + y * 0.4, y, z), "y", seg=10, m=mat("houtskool", (0.03, 0.018, 0.012), 0.9, emit=(1.0, 0.22, 0.03, 0.5))))
    fp[-1].data.transform(Matrix.Rotation(a * 0.4, 4, "Z"))
for i, y in enumerate((-0.6, 0.55)):
    fp.append(lathe([(0.0, 0.0), (0.05, 0.0), (0.045, 0.03), (0.015, 0.05), (0.012, 0.14), (0.03, 0.16), (0.0, 0.165)], 12, sp.m_("tin", "8a8478", 0.35, 0.8), loc=(0.42, y, 1.485)))
    fp.append(cyl(0.014, 0.12, (0.42, y, 1.70), seg=10, m=sp.m_("kaars", "e8dcc0", 0.5)))
fire = join(fp, "haard")
H.put(fire, X0, 0.0, 0, h=2.6)
bd = sp.bed("7a3030", messy=1, hosp=False)
H.put(bd, 3.85, -2.4, P, h=0.6)
bd2 = sp.bed("3a5a4a", hosp=False)
H.put(bd2, 0.75, -2.45, P, h=0.6)
tf = sp.tafel(1.3, 0.8, 0.74, seed=2)
H.put(tf, 0.9, 1.5, 0.1, h=0.74)
s1, s2 = sp.stoel("6a4030"), sp.stoel("3f4a3a")
H.put(s1, 0.4, 2.3, P + 0.3, h=0.8)
H.put(s2, -0.25, 1.35, P / 2, h=0.8)
fa = sp.fauteuil("5a3a28")
H.put(fa, -2.9, -1.65, -2.2, h=0.8)
kst = sp.kast(1.0, 1.9, 0.45)
H.put(kst, -4.3, 2.2, P / 2)
kf = join([box((0.95, 0.5, 0.42), (0, 0, 0.25), bv=0.015, m=STAM), box((0.99, 0.54, 0.10), (0, 0, 0.50), bv=0.03, m=PLK)] + [box((0.06, 0.55, 0.47), (x, 0, 0.27), bv=0.008, m=sp.m_("bandijzer", "2a2826", 0.5, 0.8)) for x in (-0.3, 0.3)] + [box((0.12, 0.03, 0.12), (0, -0.265, 0.42), bv=0.01, m=sp.m_("slot", "b08a3a", 0.35, 0.9))], "kist")
H.put(kf, 4.2, 2.0, -P / 2, h=0.6)
wood = []
for i in range(5):  # firewood stacked in the corner
    for k in range(6 - i % 2):
        wood.append(cyl(0.085 + r.uniform(-0.015, 0.015), 0.5, (-0.45 + k * 0.18 + (i % 2) * 0.09, r.uniform(-0.03, 0.03), 0.09 + i * 0.155), "y", seg=9, m=STAM, bv=0.008))
stk = join(wood, "stapel")
H.put(stk, -4.05, -2.6, P / 2, h=0.8)
pl = [box((0.18, 0.035, 2.0), (0, 0, 1.0), (0.10 + 0.01 * i, 0, 0), bv=0.004, m=PLK) for i in range(5)]
for i, o in enumerate(pl):
    H.put(o, -0.55 + i * 0.15, 3.40 - 0.03 * (i % 2), P + r.uniform(-0.05, 0.05), h=0.5, col=False)
kl = join([lathe([(0, 0.001), (1.15, 0.001), (1.18, 0.008), (1.12, 0.018), (0, 0.018)], 40, mat("kleed", hexc("8a3a2c"), 0.95, tex="fabric", uv=2.5)), lathe([(0.75, 0.0185), (0.95, 0.0195), (0.95, 0.0186), (0.75, 0.0185)], 40, mat("kleed2", hexc("d8b888"), 0.95, tex="fabric", uv=2.5))], "kleed")
H.put(kl, -2.3, 0.0, 0, col=False)
for x in (-2.9, -0.2, 2.6):
    H.props.append(box((0.16, 7.2, 0.18), (x, 0, 2.52), bv=0.02, m=STAM))
ge = [box((0.34, 0.03, 0.26), (0, 0, 0), bv=0.05, m=PLK)]
for s in (-1, 1):  # antlers over the mantelpiece
    ge.append(tube([(s * 0.04, -0.03, 0.05), (s * 0.18, -0.12, 0.16), (s * 0.34, -0.16, 0.42), (s * 0.30, -0.20, 0.66)], r=[0.018, 0.016, 0.012, 0.004], seg=8, n=6, m=sp.m_("gewei", "c8b898", 0.6)))
    for t, d in ((0.12, 0.20), (0.24, 0.24), (0.33, 0.20)):
        ge.append(tube([(s * (0.06 + t * 0.8), -0.10, 0.06 + t), (s * (0.10 + t * 0.8 + d * 0.4), -0.22, 0.10 + t + d)], r=[0.012, 0.004], seg=6, n=3, m=sp.m_("gewei", "c8b898", 0.6)))
H.put(join(ge, "gewei"), 0.4, Z0 + 0.03, 0, y=1.75, col=False)
H.put(sp.schilderij(0.6, 0.45, 2), X1 - 0.03, -1.4, -P / 2, y=1.6, col=False)
la = join([cyl(0.075, 0.03, (0, 0, 0.0), seg=16, m=sp.m_("lantaarnijzer", "2c2a28", 0.4, 0.8)), cyl(0.06, 0.15, (0, 0, 0.09), seg=16, m=mat("lamp_glas", (1.0, 0.7, 0.35), 0.2, emit=(1.0, 0.55, 0.18, 5.0))), cyl(0.07, 0.03, (0, 0, 0.18), seg=16, m=sp.m_("lantaarnijzer", "2c2a28", 0.4, 0.8)), tube([(-0.07, 0, 0.18), (-0.06, 0, 0.30), (0.06, 0, 0.30), (0.07, 0, 0.18)], r=0.004, seg=5, n=5, m=sp.m_("lantaarnijzer", "2c2a28", 0.4, 0.8))], "lantaarn")
H.put(la, 1.2, 1.4, 0, y=0.76, col=False)

# ---------------------------------------------------------------- in the yard
G0 = -0.12
def yard(o, x, z, ry=0, h=1.0, y=G0, **k):
    return H.put(o, x, z, ry, y=y, h=h, **k)

pile = []
for i in range(7):
    for k in range(13 - i % 2):
        pile.append(cyl(0.10 + r.uniform(-0.02, 0.015), 0.62, (-1.3 + k * 0.215 + (i % 2) * 0.1, r.uniform(-0.04, 0.04), 0.11 + i * 0.185), "y", seg=9, m=STAM, bv=0.008))
for x in (-1.55, 1.6):
    for y in (-0.5, 0.5):
        pile.append(cyl(0.06, 2.0 if y > 0 else 1.75, (x, y, 1.0 if y > 0 else 0.87), seg=8, m=STAM))
pile.append(box((3.6, 1.5, 0.05), (0, 0, 1.90), (0.24, 0, 0), m=PLK))
pile.append(box((3.7, 1.6, 0.16), (0, 0, 2.02), (0.24, 0, 0), bv=0.06, m=SNEEUW))
yard(join(pile, "houthok"), 6.5, 11.0, -0.5, h=1.6)
blk = join([cyl(0.30, 0.5, (0, 0, 0.25), seg=16, bv=0.03, m=STAM), cyl(0.28, 0.02, (0, 0, 0.51), seg=16, m=KOP), box((0.03, 0.16, 0.12), (0.02, 0.05, 0.60), (0.3, 0, 0), bv=0.008, m=sp.m_("bijlstaal", "9aa0a4", 0.3, 0.9)), tube([(0.02, 0.03, 0.66), (0.03, -0.38, 0.88)], r=0.018, seg=8, n=2, m=PLK)], "hakblok")
yard(blk, 3.7, 9.6, 0.6, h=0.6)
SW = SNEEUW
sm = join([sphere(0.52, (0, 0, 0.42), (1, 1, 0.92), seg=20, rings=12, m=SW), sphere(0.38, (0, 0, 1.12), seg=18, rings=12, m=SW), sphere(0.27, (0, 0, 1.64), seg=18, rings=12, m=SW), lathe([(0, 0), (0.030, 0), (0.0, 0.24)], 8, sp.m_("wortel", "d0641c", 0.6), loc=(0, -0.25, 1.64), rot=(P / 2, 0, 0)), cyl(0.24, 0.02, (0, 0, 1.84), rot=(0.08, 0, 0), seg=20, m=sp.ZW()), cyl(0.16, 0.24, (0, 0.01, 1.96), rot=(0.08, 0, 0), seg=20, m=sp.ZW())]
    + [sphere(0.026, (math.sin(a) * 0.24, -math.cos(a) * 0.24, 1.72), seg=8, rings=6, m=sp.ZW()) for a in (-0.35, 0.35)] + [sphere(0.03, (0, -0.36 - 0.02 * i, 1.25 - 0.14 * i), seg=8, rings=6, m=sp.ZW()) for i in range(3)]
    + [tube([(s * 0.30, 0, 1.2), (s * 0.7, -0.05, 1.45), (s * 0.88, -0.02, 1.62)], r=[0.018, 0.012, 0.006], seg=6, n=4, m=STAM) for s in (-1, 1)] + [tube([(0.24 * math.cos(a), 0.24 * math.sin(a), 1.43) for a in np.linspace(0, 2 * P, 13)], r=0.05, seg=8, n=1, m=mat("sjaal", hexc("a8281c"), 0.95, tex="fabric", uv=4)), box((0.11, 0.05, 0.45), (0.12, -0.33, 1.24), (0.15, 0.1, 0), bv=0.02, m=mat("sjaal", hexc("a8281c"), 0.95))], "sneeuwpop")
yard(sm, -5.2, 8.2, 0.3, h=1.8)
hek = join([cyl(0.055, 1.15, (0, 0, 0.5), seg=8, m=STAM)] + [cyl(0.04, 2.5, (1.25, 0, z), "x", seg=8, m=STAM) for z in (0.45, 0.85)] + [box((2.4, 0.10, 0.07), (1.25, 0, 0.92), bv=0.03, m=SNEEUW)], "hek")
for i in range(5):
    yard(hek, -14 + i * 2.5, 15.5 + 0.1 * (i % 2), 0.03 * i, h=0.9)
    yard(hek, 6 + i * 2.5, 15.9 - 0.12 * (i % 2), -0.05 * i, h=0.9)
for i in range(6):
    yard(hek, -14.2, 15.0 - i * 2.5, -P / 2, h=0.9)
dr = []
for i in range(44):  # snow drifts
    a = r.uniform(0, 2 * P)
    d = r.uniform(7.5, 20)
    dr.append(sphere(r.uniform(0.5, 1.8), (d * math.cos(a), d * math.sin(a), G0 - 0.08), (1, r.uniform(0.5, 1.0), r.uniform(0.10, 0.22)), seg=16, rings=8, m=SNEEUW))
for a0, a1, z in ((X0 - 0.3, X1 + 0.3, Z0 - 0.35), (X0 - 0.3, -2.6, Z1 + 0.35), (-0.7, X1 + 0.3, Z1 + 0.35)):
    for i in range(int((a1 - a0) / 0.7)):
        dr.append(sphere(r.uniform(0.5, 0.7), (a0 + 0.35 + i * 0.7, -z, G0), (1, 0.7, r.uniform(0.35, 0.6)), seg=12, rings=8, m=SNEEUW))
H.props += dr

H.lamp(1.2, 1.4, 1.05, (0.05, 0.05), 42, (1.0, 0.62, 0.28))
H.lamp(X0 + 0.55, 0.0, 0.62, (0.95, 0.75), 330, (1.0, 0.46, 0.15), group=1, down=P / 2, ry=P / 2)
H.lamp(X0 + 0.95, 0.0, 0.45, (0.08, 0.08), 34, (1.0, 0.46, 0.15), group=1)
H.spots = dict(start=[-0.6, 0.2, P / 2], haard=[-3.6, 0.0], stapel=[-3.5, -2.3], hok=[5.6, 10.0], kist=[3.35, 2.0], henk=[-2.3, -1.4, 1.2],
    ramen=[dict(x=x, z=z, ax=ax, s=s) for s, x, z, ax in WIN], deur=[-1.7, Z1 + 0.08])
H.build(res=1536, spp=64, sky=(0.42, 0.62, 1.0), skyE=0.075, probe=0.8,
    show=[((3.5, 1.7, 2.8), (-4.0, 0.9, -0.6), 85), ((-8, 2.2, 13), (0, 1.6, 0), 60), ((-3.4, 1.6, 0), (4, 1.2, 0.4), 85)] if SHOW else None)
