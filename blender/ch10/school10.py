"""Chapter 10, level 10: things remembered. School yard, assault course, ice cream cart, photo frame, a baby. -> b_school"""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [H_, os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from dieren import *
from lib import fbm, setcol
from dokter10 import muur
import body

P = math.pi
SHOW = os.environ.get("SHOW")
KL = lambda c, r=0.7, m=0.0: mat("s_" + c, hexc(c), r, m)
HT = lambda c="8a6a48", uv=1.2: mat("shout_" + c, hexc(c), 0.8, tex="wood", uv=uv)
ST = lambda: mat("s_baksteen", hexc("a8583c"), 0.9, tex="z_baksteen", uv=0.8)
IJ = lambda c="3a3c40": mat("sijzer_" + c, hexc(c), 0.45, 0.7)
DK = lambda c="d8d2c0": mat("sdoek_" + c, hexc(c), 0.95, tex="fabric", uv=3)
GLAS = lambda: mat("s_glas", (0.03, 0.045, 0.055), 0.08)


def school():
    """a village school of 1920; front at y = 0, seen from -y"""
    W, D, Z = 17.0, 8.0, 4.4
    B, K, G_, R_ = ST(), KL("efece2", 0.5), KL("2a5a3e", 0.45), mat("s_dakpan", hexc("8a3e2c"), 0.8, tex="z_golf", uv=1.6)
    xs = [-6.9, -5.1, -3.3, 3.3, 5.1, 6.9]
    gat = [(x - 0.62, x + 0.62, 1.15, 3.65) for x in xs] + [(-0.95, 0.95, 0.0, 3.1)]
    p = muur(-W / 2, W / 2, 0, Z, gat, B)
    p += [box((W, 0.28, Z), (0, D, Z / 2), m=B), box((0.28, D, Z), (-W / 2 + 0.14, D / 2 + 0.14, Z / 2), m=B), box((0.28, D, Z), (W / 2 - 0.14, D / 2 + 0.14, Z / 2), m=B)]
    p.append(box((W + 0.1, 0.06, 0.5), (0, -0.01, 0.25), bv=0.01, m=KL("5a564e", 0.9)))
    p.append(box((W + 0.2, 0.16, 0.16), (0, -0.04, Z - 0.02), bv=0.02, m=K))
    for x in xs:
        p.append(box((1.24, 0.03, 2.5), (x, 0.17, 2.4), m=GLAS()))
        for a in (-0.60, -0.2, 0.2, 0.60):
            p.append(box((0.05, 0.06, 2.5), (x + a, 0.13, 2.4), m=K))
        for z in (1.17, 1.8, 2.4, 3.0, 3.63):
            p.append(box((1.24, 0.06, 0.05), (x, 0.13, z), m=K))
        p.append(box((1.44, 0.14, 0.09), (x, -0.02, 1.10), bv=0.01, m=KL("b0aa9c", 0.8)))
        p.append(box((1.5, 0.05, 0.22), (x, -0.012, 3.77), bv=0.01, m=KL("c8b088", 0.8)))
    # the door
    for s in (-1, 1):
        p.append(box((0.92, 0.07, 2.4), (0.47 * s, 0.14, 1.2), bv=0.01, m=G_))
        for z in (0.6, 1.5):
            p.append(box((0.62, 0.03, 0.66), (0.47 * s, 0.10, z), bv=0.012, m=KL("235036", 0.45)))
        p.append(cyl(0.022, 0.07, (0.10 * s, 0.08, 1.12), "y", seg=12, m=IJ("a88a3a")))
    p.append(box((1.9, 0.05, 0.62), (0, 0.15, 2.78), m=GLAS()))
    p.append(box((1.9, 0.09, 0.07), (0, 0.12, 2.44), m=K))
    for z, w, y in ((0.10, 2.8, -0.55), (0.20, 2.4, -0.3)):
        p.append(box((w, 0.9 if z < 0.15 else 0.6, 0.2 if z > 0.15 else 0.1), (0, y, z - (0.10 if z > 0.15 else 0.05)), bv=0.01, m=KL("8f8b82", 0.9)))
    p.append(box((3.6, 0.08, 0.5), (0, -0.05, 3.62), bv=0.015, m=K))
    p.append(text("DORPSSCHOOL", 0.30, 0.02, KL("2a2a28"), (0, -0.095, 3.53), (P / 2, 0, 0), bold=True))
    # roof
    h = 3.1
    v = [(-W / 2 - 0.35, -0.5, Z), (W / 2 + 0.35, -0.5, Z), (W / 2 + 0.35, D + 0.7, Z), (-W / 2 - 0.35, D + 0.7, Z), (-W / 2 + 2.6, D / 2 + 0.1, Z + h), (W / 2 - 2.6, D / 2 + 0.1, Z + h)]
    o = mesh("dak", v, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], R_, smooth=False)
    boxuv(o, 1.6)
    p.append(o)
    p.append(box((W - 5.0, 0.22, 0.16), (0, D / 2 + 0.1, Z + h), bv=0.03, m=KL("6a3224")))
    # bell turret
    for x in (-0.45, 0.45):
        for y in (-0.45, 0.45):
            p.append(box((0.12, 0.12, 1.7), (x, D / 2 + 0.1 + y, Z + h + 0.75), m=K))
    p.append(cyl(0.98, 0.95, (0, D / 2 + 0.1, Z + h + 2.05), r2=0.03, seg=4, rot=(0, 0, P / 4), m=KL("4a4e52", 0.6)))
    p.append(lathe([(0.02, 0.42), (0.12, 0.40), (0.16, 0.25), (0.20, 0.08), (0.28, 0.0)], 20, IJ("a88a3a"), loc=(0, D / 2 + 0.1, Z + h + 0.9)))
    for x in (-6, 5.2):
        p += [box((0.8, 0.8, 2.0), (x, D / 2 + 1.0, Z + h - 0.4), m=B), box((0.95, 0.95, 0.12), (x, D / 2 + 1.0, Z + h + 0.62), bv=0.02, m=KL("5a564e"))]
    return join(p, "school")


def speel():
    out = []
    # climbing frame of gas pipe
    p = []
    M = IJ("5a6a78")
    for i in range(4):
        for j in range(3):
            p.append(cyl(0.024, 2.2, (i * 0.8 - 1.2, j * 0.8 - 0.8, 1.1), seg=8, m=M))
    for z in (0.75, 1.5, 2.18):
        for j in range(3):
            p.append(cyl(0.022, 2.44, (0, j * 0.8 - 0.8, z), "x", seg=8, m=M))
        for i in range(4):
            p.append(cyl(0.022, 1.64, (i * 0.8 - 1.2, 0, z), "y", seg=8, m=M))
    out.append(join(p, "klimrek"))
    # low brick wall with a coping, 3 m
    out.append(join([box((3.0, 0.24, 0.9), (0, 0, 0.45), m=ST()), box((3.02, 0.34, 0.08), (0, 0, 0.94), bv=0.012, m=KL("a8a294", 0.9))], "muurtje"))
    # a pole with a bell
    p = [box((0.12, 0.12, 2.3), (0, 0, 1.15), bv=0.01, m=HT("5a4a34")), box((0.50, 0.08, 0.08), (0.20, 0, 2.2), bv=0.01, m=HT("5a4a34")), lathe([(0.01, 0.24), (0.07, 0.23), (0.09, 0.14), (0.115, 0.04), (0.16, 0.0)], 20, IJ("b8963c"), loc=(0.38, 0, 1.86)), tube([(0.38, 0, 1.92), (0.37, 0, 1.7), (0.39, 0, 1.45)], r=0.008, seg=6, n=5, m=KL("c8b890"))]
    out.append(join(p, "bel"))
    return out


def leger():
    r = np.random.default_rng(56)
    out = []
    # plank wall of 1.9 m with feet
    p = []
    for i in range(16):
        c = ["7a6244", "6e5638", "85704e"][i % 3]
        p.append(box((0.228, 0.05, 1.9 + 0.02 * r.normal()), (-1.76 + i * 0.235, 0, 0.95), (0, 0, 0.01 * r.normal()), bv=0.006, m=HT(c)))
    for x in (-1.6, 0, 1.6):
        p += [box((0.11, 0.11, 2.0), (x, 0.09, 1.0), m=HT("4a3a26")), tube([(x, 0.1, 1.5), (x, 1.0, 0.0)], r=0.045, seg=6, n=2, sm=False, m=HT("4a3a26"))]
    p.append(cyl(0.05, 3.8, (0, 0, 1.92), "x", seg=10, m=HT("5a4630")))
    out.append(join(p, "klimmuur"))
    # crawl net: 3.4 wide, 2 m long, wires at 0.95 m
    p = []
    for s in (-1, 1):
        for y in (-1.0, 1.0):
            p.append(cyl(0.04, 1.15, (1.7 * s, y, 0.50), seg=8, m=HT("5a4630")))
    M = IJ("5a5650")
    for y in (-0.9, -0.45, 0.0, 0.45, 0.9):
        p.append(tube([(-1.7, y, 0.98), (-0.6, y, 0.94), (0.5, y, 0.93), (1.7, y, 0.98)], r=0.006, seg=4, n=5, m=M))
        for i in range(17):
            x = -1.6 + i * 0.2
            for a in (0.5, -0.5):
                p.append(box((0.004, 0.004, 0.055), (x, y, 0.945), (a, a, 0), m=M))
    for x in (-1.7, -0.6, 0.6, 1.7):
        p.append(tube([(x, -1.0, 0.98), (x, 0, 0.945), (x, 1.0, 0.98)], r=0.006, seg=4, n=4, m=M))
    out.append(join(p, "kruipnet"))
    # a log over the ditch, 7 m along y
    out.append(join([cyl(0.17, 7.0, (0, 0, -0.17), "y", seg=14, r2=0.15, m=mat("s_bast", hexc("7a6a54"), 0.95, tex="bark", uv=0.8))], "balk"))
    # hut with a round roof, front -y
    p = []
    n = 14
    v, f = [], []
    for y in (0, 11):
        for i in range(n + 1):
            a = P * i / n
            v.append((-2.9 * math.cos(a), y, 2.75 * math.sin(a)))
    for i in range(n):
        f.append((i, i + 1, n + 2 + i, n + 1 + i))
    o = mesh("golf", v, f, mat("s_golfplaat", hexc("5c6248"), 0.7, 0.2, tex="z_golf", uv=1.0, double=True))
    boxuv(o, 1.0)
    p.append(o)
    for y in (0.12, 10.9):
        vv = [(-2.85 * math.cos(P * i / n), y, 2.7 * math.sin(P * i / n)) for i in range(n + 1)]
        p.append(mesh("kop", vv, [tuple(range(n + 1))], HT("6a6a4c"), smooth=False))
    p += [box((0.95, 0.08, 2.0), (0, 0.06, 1.0), bv=0.01, m=HT("4a4c34")), box((0.7, 0.06, 0.6), (-1.45, 0.07, 1.4), m=GLAS()), box((0.7, 0.06, 0.6), (1.45, 0.07, 1.4), m=GLAS())]
    for x in (-1.45, 1.45):
        p += [box((0.8, 0.09, 0.06), (x, 0.05, 1.08), m=KL("d8d4c4")), box((0.8, 0.09, 0.06), (x, 0.05, 1.72), m=KL("d8d4c4")), box((0.05, 0.09, 0.6), (x, 0.05, 1.4), m=KL("d8d4c4"))]
    out.append(join(p, "barak"))
    # tyres in a row to run through
    p = []
    T_ = mat("s_rubber", hexc("1c1c1e"), 0.85)
    for i in range(5):
        for s in (-1, 1):
            c = (0.34 * s, i * 0.72 + 0.3 * (s > 0) - 1.6, 0.09)
            p.append(lathe([(0.20, -0.08), (0.32, -0.09), (0.36, 0), (0.32, 0.09), (0.20, 0.08), (0.20, -0.08)], 20, T_, loc=c))
    out.append(join(p, "banden"))
    return out


def ijscokar():
    W_, R_ = KL("f4efe0", 0.4), KL("d8433a", 0.4)
    p = [box((1.5, 0.8, 0.72), (0, 0, 0.78), bv=0.03, seg=3, m=W_), box((1.52, 0.82, 0.10), (0, 0, 0.60), m=R_), box((1.6, 0.9, 0.05), (0, 0, 1.16), bv=0.015, m=KL("c8ccd0", 0.3, 0.6))]
    for x in (-0.4, 0.1, 0.55):
        p.append(cyl(0.15, 0.09, (x, 0, 1.20), seg=24, bv=0.015, m=KL("d0d4d8", 0.25, 0.8)))
        p.append(sphere(0.022, (x, 0, 1.27), m=KL("1c1c1c")))
    for x in (-0.72, 0.72):
        for y in (-0.36, 0.36):
            p.append(cyl(0.016, 1.1, (x, y, 1.7), seg=8, m=KL("d8d8d4", 0.3, 0.6)))
    n = 10
    for i in range(n):
        x0, x1 = -0.95 + i * 0.19, -0.95 + (i + 1) * 0.19
        for s in (-1, 1):
            v = [(x0, 0, 2.52), (x1, 0, 2.52), (x1, s * 0.62, 2.22), (x0, s * 0.62, 2.22), (x0, s * 0.63, 2.06), (x1, s * 0.63, 2.06)]
            p.append(mesh("luif", v, [(0, 1, 2, 3), (3, 2, 5, 4)], mat("s_luif" + str(i % 2), hexc("f4efe0" if i % 2 else "d8433a"), 0.8, double=True), smooth=False))
    for s in (-1, 1):
        o = lathe([(0.29, -0.02), (0.31, -0.02), (0.31, 0.02), (0.29, 0.02), (0.29, -0.02)], 28, KL("1c1c1e", 0.8), loc=(-0.1, 0.46 * s, 0.31), rot=(P / 2, 0, 0))
        p.append(o)
        for i in range(6):
            p.append(cyl(0.007, 0.58, (-0.1, 0.46 * s, 0.31), seg=6, rot=(0, P * i / 6, 0), m=KL("d8433a", 0.4)))
    p += [cyl(0.03, 0.42, (0.65, 0, 0.21), seg=10, m=KL("d8d8d4", 0.3, 0.6)), tube([(-0.75, -0.3, 0.9), (-1.05, -0.3, 1.0), (-1.05, 0.3, 1.0), (-0.75, 0.3, 0.9)], r=0.018, seg=8, n=6, m=KL("d8d8d4", 0.3, 0.6))]
    p.append(text("IJS", 0.34, 0.012, R_, (0, -0.405, 0.72), (P / 2, 0, 0), bold=True))
    # a paper cone on the counter
    for x in (0.30, 0.42):
        p += [cyl(0.005, 0.13, (x, -0.33, 1.25), r2=0.034, seg=12, m=KL("c8924a")), sphere(0.042, (x, -0.33, 1.335), m=KL("fff4dc" if x < 0.4 else "e88a9a", 0.5))]
    return join(p, "ijscokar")


def klein():
    out = []
    # picture frame 0.42 x 0.32, back at y = 0, seen from -y
    p = []
    for s in (-1, 1):
        p += [box((0.42, 0.026, 0.03), (0, -0.013, 0.145 * s), bv=0.006, m=HT("4a3020")), box((0.03, 0.026, 0.32), (0.195 * s, -0.013, 0), bv=0.006, m=HT("4a3020"))]
    p.append(box((0.38, 0.008, 0.28), (0, -0.004, 0), m=KL("e8e2d4")))
    out.append(join(p, "lijst"))
    # a baby wrapped in a blanket, lying along x, head at +x, seen from above (+z); about 0.5 m
    D = mat("s_deken", hexc("bcd2de"), 0.95, tex="fabric", uv=6)
    s = Sdf(0.03)
    s.ell((-0.05, 0, 0), (0.24, 0.105, 0.085)).ell((0.17, 0, -0.012), (0.115, 0.10, 0.08))
    o = s.mesh(0.010, D, "bundel", noise=lambda Q: -0.010 * (fbm(Q[..., 0] * 9 + Q[..., 1] * 16, Q[..., 1] * 7 - Q[..., 0] * 9, 3, 4, ridged=True) - 0.4), smooth=1)
    boxuv(o, 6)
    huid = KL("e8b398", 0.6)
    k = Sdf(0.02)
    k.ell((0.175, 0, 0.035), (0.068, 0.060, 0.058)).ell((0.150, 0, 0.082), (0.026, 0.036, 0.018)).ell((0.166, 0, 0.099), (0.010, 0.010, 0.008))
    g = k.mesh(0.0045, huid, "snoet", smooth=1)
    p = [o, g]
    for s_ in (-1, 1):
        p.append(tube([(0.176, 0.014 * s_, 0.0935), (0.1735, 0.024 * s_, 0.0935), (0.176, 0.034 * s_, 0.0885)], r=0.0016, seg=5, n=5, m=KL("6a4434")))
    p.append(tube([(0.146, -0.010, 0.101), (0.1435, 0, 0.1035), (0.146, 0.010, 0.101)], r=0.0018, seg=5, n=5, m=KL("b8606a")))
    # a knitted cap
    m = Sdf(0.02)
    m.ell((0.222, 0, 0.030), (0.045, 0.066, 0.064))
    c = m.mesh(0.006, mat("s_muts", hexc("e8dcc0"), 0.95, tex="fabric", uv=9), "muts", smooth=1)
    boxuv(c, 9)
    p += [c, sphere(0.018, (0.272, 0, 0.034), m=KL("e8dcc0", 0.95))]
    out.append(join(p, "baby"))
    # a doily of bunting for the corridor: child's shoes and a satchel
    p = []
    for s_ in (-1, 1):
        q = Sdf(0.02)
        q.ell((0.06 * s_, 0.0, 0.035), (0.038, 0.095, 0.035)).ell((0.06 * s_, 0.05, 0.06), (0.034, 0.04, 0.045))
        p.append(q.mesh(0.007, mat("s_leer", hexc("6a3a20"), 0.6, tex="leather", uv=4), "schoen", smooth=1))
    p += [box((0.34, 0.12, 0.26), (0.36, 0.04, 0.13), (0.06, 0, 0.2), bv=0.03, seg=3, m=mat("s_leer2", hexc("8a5a30"), 0.6, tex="leather", uv=3)), box((0.35, 0.02, 0.16), (0.372, -0.026, 0.20), (0.06, 0, 0.2), bv=0.008, m=mat("s_leer2", hexc("8a5a30"), 0.6, tex="leather", uv=3))]
    for x in (0.27, 0.47):
        p.append(box((0.022, 0.012, 0.05), (x, -0.045 + (x - 0.36) * 0.2, 0.13), (0.06, 0, 0.2), m=IJ("c8a850")))
    out.append(join(p, "schooltas"))
    # army boots
    p = []
    for s_ in (-1, 1):
        q = Sdf(0.025)
        q.ell((0.08 * s_, -0.03, 0.045), (0.046, 0.125, 0.045)).cap((0.08 * s_, 0.06, 0.06), (0.08 * s_, 0.07, 0.24), 0.046, 0.052)
        p.append(q.mesh(0.008, mat("s_kist", hexc("16130f"), 0.45, tex="leather", uv=4), "kist", smooth=1))
        p.append(box((0.095, 0.26, 0.02), (0.08 * s_, -0.015, 0.01), bv=0.008, m=KL("0c0b0a")))
    out.append(join(p, "kisten"))
    # a small red crash helmet for a child
    out.append(join([sphere(0.13, (0, 0, 0.12), (1, 1.1, 0.95), 24, 14, KL("c8302a", 0.25)), cyl(0.136, 0.03, (0, 0, 0.09), seg=28, m=KL("1a1a1a"))], "helmpje"))
    # suitcase with stickers
    p = [box((0.62, 0.22, 0.42), (0, 0, 0.22), bv=0.03, seg=3, m=mat("s_koffer", hexc("7a4a28"), 0.6, tex="leather", uv=2)), tube([(-0.08, 0, 0.43), (-0.07, 0, 0.48), (0.07, 0, 0.48), (0.08, 0, 0.43)], r=0.011, seg=8, n=5, m=KL("2a1a10"))]
    for x, z, c, a in ((-0.17, 0.27, "e8b21c", 0.2), (0.05, 0.16, "2a7a9a", -0.15), (0.19, 0.30, "c8302a", 0.1), (-0.05, 0.33, "f0ece0", -0.3), (-0.2, 0.12, "3a8a4a", 0.05)):
        p.append(box((0.13, 0.004, 0.085), (x, -0.112, z), (0, a, 0), m=KL(c)))
    out.append(join(p, "koffer"))
    return out


if __name__ == "__main__":
    reset()
    al = [school(), *speel(), *leger(), ijscokar(), *klein()]
    zwaar = [o for o in al if o.name in ("school", "ijscokar", "klimmuur", "barak", "baby", "schooltas", "kisten", "koffer", "muurtje")]
    for o in zwaar:
        bake_ao([o], dist=0.5, samples=12, strength=0.75, ground=0.0, spread=False)
    export("b_school", al)
    if SHOW:
        pos = dict(school=(0, 14, 0), klimrek=(-10, 2, 0), muurtje=(-6, 1, 0), bel=(-3.6, 0, 0), klimmuur=(0, 1, 0), kruipnet=(4, 1, 0), balk=(7.5, 1, 0.2), barak=(14, 6, 0), banden=(10, 0, 0), ijscokar=(-1.5, -4, 0), lijst=(0.4, -5, 0.4), baby=(1.1, -5.4, 0.4), schooltas=(1.6, -5.2, 0), kisten=(2.4, -5.2, 0), helmpje=(2.8, -5.2, 0), koffer=(3.3, -5, 0))
        for o in al:
            o.location = pos[o.name]
        box((200, 200, 0.02), (0, 0, -0.011), m=KL("8a8a7a", 0.9))
        shot(f"{OUT}/img/b_school.png", (1, -16, 4), (1, 4, 1.6), 62, (1200, 640), 14)
        shot(f"{OUT}/img/b_school2.png", (0.9, -7.6, 1.5), (1.0, -4.8, 0.45), 60, (1200, 560), 14)
