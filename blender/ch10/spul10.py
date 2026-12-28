"""Chapter 10: things. Walking frame and mobility scooter with your own old hands on them, laundry cart, trolley,
the dog, fences and gate, market stalls, the cake with the ninety, clipboard, beach things.  -> b_spul"""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from autos import *
from dieren import part, cut, paint_
from mensen import plat
from lib import fbm, setcol
import spul as sp
import bpy

SHOW = os.environ.get("SHOW")
KL = lambda c, r=0.8: mat("kl_" + c, hexc(c), r)
ST = lambda c, uv=5: mat("stof_" + c, hexc(c), 0.95, tex="fabric", uv=uv)
CH = lambda: mat("chroom", hexc("c4c6c9"), 0.25, 0.9)
HT = lambda c="8a6238": mat("hout_" + c, hexc(c), 0.8, tex="wood", uv=1.2)
HUID = lambda: mat("oudhand", hexc("c89a7c"), 0.55)


def greep(c, s, mouw="7a8a9a", back=0.9, uit=0.45, neer=0.0):
    """an old hand (s: 1 right, -1 left) on a grip along y at c: thumb forward, the arm comes from above and behind"""
    h = hand("hand", curl=(66, 82, 50), m=HUID(), arm=JAS(mouw), armdir=(back, -1.0, 0.1), thumb=((-0.5, 0.7, -0.6), (0.2, 0.9, -0.35), (0.5, 0.8, -0.2)))
    if s < 0:
        co = getco(h)
        co[:, 0] *= -1
        setco(h, co)
        h.data.flip_normals()
    B_ = Matrix(((0, 0, s), (-s, 0, 0), (0, -1, 0))).to_4x4()
    h.data.transform(Matrix.Translation(Vector(c)) @ Matrix.Rotation(neer, 4, "X") @ Matrix.Rotation(s * uit, 4, "Y") @ B_ @ Matrix.Translation(Vector((0, -0.040, 0.034))))
    return h


def stok_h():
    """walking stick with your right hand on the crook; the tip on the floor in the origin"""
    W = mat("stokhout", hexc("5a3418"), 0.35, tex="wood", uv=2.0)
    p = [tube([(0, 0, 0.03), (0, 0, 0.80), (0, -0.005, 0.855), (0, -0.03, 0.892), (0, -0.075, 0.900), (0, -0.115, 0.885), (0, -0.13, 0.85)], r=0.0125, seg=14, n=6, m=W), cyl(0.0165, 0.05, (0, 0, 0.025), seg=16, bv=0.004, m=RUB()), cyl(0.0145, 0.03, (0, 0, 0.74), seg=16, m=mat("ringetje", hexc("c8a040"), 0.25, 0.9))]
    p.append(greep((0, -0.055, 0.897), 1, "7a8a9a", 0.9, 0.35))
    return join(p, "stok_h")


def rollator_h():
    F, B = mat("rol_lak", hexc("7a1c22"), 0.3, 0.4), mat("mandje", hexc("9aa0a4"), 0.35, 0.8)
    RB, GR = RUB(), mat("grijs_k", hexc("8a8c8e"), 0.5)
    p = []
    for x in (-1, 1):
        p.append(tube([(x * 0.27, 0.62, 0.12), (x * 0.265, 0.42, 0.52), (x * 0.255, 0.16, 0.90), (x * 0.25, 0.04, 0.925), (x * 0.25, -0.09, 0.925)], r=0.014, seg=12, n=6, m=F))
        p.append(tube([(x * 0.27, 0.06, 0.12), (x * 0.26, 0.24, 0.56)], r=0.013, seg=10, n=1, m=F))
        for y in (0.64, 0.04):
            p.append(cyl(0.095, 0.03, (x * 0.27, y, 0.095), "x", seg=28, bv=0.008, m=RB))
            p.append(cyl(0.05, 0.034, (x * 0.27, y, 0.095), "x", seg=18, m=GR))
        p.append(cyl(0.0185, 0.13, (x * 0.25, -0.03, 0.926), "y", seg=16, m=RB))
        p.append(tube([(x * 0.25, 0.02, 0.905), (x * 0.25, 0.0, 0.87), (x * 0.25, -0.09, 0.862)], r=0.006, seg=8, n=5, m=ZW()))
        p.append(tube([(x * 0.25, 0.03, 0.90), (x * 0.262, 0.22, 0.62), (x * 0.27, 0.10, 0.14)], r=0.004, seg=6, n=6, m=ZW()))
        p.append(greep((x * 0.25, -0.03, 0.926), x))
    p.append(box((0.46, 0.26, 0.03), (0, 0.30, 0.57), bv=0.012, m=ZW()))
    p.append(tube([(-0.255, 0.16, 0.86), (0, 0.22, 0.86), (0.255, 0.16, 0.86)], r=0.010, seg=10, n=6, m=F))
    for z in (0.60, 0.68, 0.76):
        p.append(tube([(-0.2, 0.46, z), (0.2, 0.46, z), (0.2, 0.68, z), (-0.2, 0.68, z), (-0.2, 0.46, z)], r=0.003, seg=5, n=1, m=B, sm=False))
    for x in np.linspace(-0.2, 0.2, 9):
        p.append(tube([(x, 0.46, 0.76), (x, 0.46, 0.58), (x, 0.68, 0.58), (x, 0.68, 0.76)], r=0.0025, seg=5, n=1, m=B, sm=False))
    # in the basket: a thermos flask, a bag of sweets, a rolled up blanket
    p += [cyl(0.045, 0.22, (0.12, 0.57, 0.70), seg=18, bv=0.006, m=KL("2a5a8a", 0.3)), cyl(0.040, 0.05, (0.12, 0.57, 0.83), seg=18, m=KL("d8d4cc", 0.3)),
          sp.soft((0.24, 0.17, 0.15), (-0.06, 0.57, 0.66), ST("8a3a34"), 0.9, 0.02, 3, 0.012), cyl(0.026, 0.05, (0.0, 0.05, 0.93), seg=16, m=CH()), sphere(0.027, (0.0, 0.05, 0.955), (1, 1, 0.7), seg=14, rings=8, m=CH())]
    p.append(tube([(-0.25, 0.09, 0.915), (0.0, 0.05, 0.905), (0.25, 0.09, 0.915)], r=0.007, seg=8, n=6, m=F))
    return join(p, "rollator_h")


def klembord():
    """a clipboard in the left hand, white sleeve"""
    p = [box((0.23, 0.012, 0.32), (0, 0, 0), bv=0.004, m=HT("9a7448")), box((0.21, 0.003, 0.29), (0, -0.0075, -0.006), m=KL("f4f1e8", 0.9)), box((0.09, 0.014, 0.03), (0, -0.010, 0.145), bv=0.004, m=CH())]
    for i in range(9):
        p.append(box((0.15 - 0.03 * (i % 3), 0.001, 0.004), (-0.015 * (i % 3), -0.0095, 0.095 - 0.024 * i), m=KL("4a5058")))
    h = hand("hand", curl=(38, 40, 25), m=HUID(), arm=JAS("eef0f2"), wrist=8, thumb=((-0.75, 0.55, 0.25), (-0.1, 0.9, 0.42), (0.25, 0.9, 0.25)))
    co = getco(h)
    co[:, 0] *= -1
    setco(h, co)
    h.data.flip_normals()
    h.data.transform(Matrix.Translation(Vector((-0.10, 0.02, -0.17))) @ Matrix.Rotation(P / 2 - 0.15, 4, "X") @ Matrix.Rotation(-0.45, 4, "Z") @ Matrix.Translation(Vector((0, 0.0, -0.012))))
    p.append(h)
    return join(p, "klembord")


def waswagen():
    """canvas cart on wheels, 1.35 long, deep enough for a grandfather"""
    F, C = CH(), ST("c9c2ae", 3)
    p = []
    for s in (0.0, 0.028):
        rows = []
        for z, k in ((0.24, 0.90), (0.60, 0.97), (1.00, 1.0), (1.03, 1.02)):
            q = []
            for i in range(40):
                t = i / 40 * 2 * P
                a = max(abs(math.cos(t)) / (0.40 - s), abs(math.sin(t)) / (0.66 - s)) ** 1
                b = (abs(math.cos(t) / (0.40 - s)) ** 6 + abs(math.sin(t) / (0.66 - s)) ** 6) ** (1 / 6)
                q.append((math.cos(t) / b * k, math.sin(t) / b * k * (1 + 0.012 * math.sin(t * 9 + z * 6)), z + (0.02 if s and z < 0.3 else 0)))
            rows.append(q)
        o = loft(rows, C, "doek", caps=(s == 0))
        p.append(o)
    ring = [((abs(math.cos(t) / 0.40) ** 6 + abs(math.sin(t) / 0.66) ** 6) ** (-1 / 6) * math.cos(t) * 1.02, (abs(math.cos(t) / 0.40) ** 6 + abs(math.sin(t) / 0.66) ** 6) ** (-1 / 6) * math.sin(t) * 1.02, 1.035) for t in np.linspace(0, 2 * P, 49)]
    p.append(tube(ring, r=0.015, seg=10, n=1, m=F))
    for x in (-0.36, 0.36):
        for y in (-0.6, 0.6):
            p += [tube([(x, y, 0.20), (x * 1.06, y * 1.03, 1.03)], r=0.013, seg=8, n=1, m=F), cyl(0.07, 0.03, (x, y, 0.07), "x", seg=22, bv=0.006, m=RUB()), box((0.05, 0.06, 0.09), (x, y, 0.14), m=F)]
        p.append(tube([(x, -0.6, 0.20), (x, 0.6, 0.20)], r=0.013, seg=8, n=1, m=F))
    p.append(tube([(-0.36, -0.68, 1.0), (-0.30, -0.80, 1.06), (0.30, -0.80, 1.06), (0.36, -0.68, 1.0)], r=0.014, seg=10, n=6, m=F))
    a = join(p, "waswagen")
    # the sheets on top, a separate part: they slide open when you look out
    q = [sp.soft((0.74, 1.24, 0.26), (0, 0, 0), ST("ece8dc"), 0.8, 0.035, 21, 0.09), sp.soft((0.5, 0.6, 0.2), (0.08, 0.2, 0.12), ST("cfdce4"), 0.9, 0.035, 22, 0.08)]
    b = join(q, "lakens")
    return [a, b]


def medikar():
    W, F = KL("e4e6e4", 0.35), CH()
    p = [box((0.60, 0.46, 0.62), (0, 0, 0.55), bv=0.01, m=W), box((0.66, 0.52, 0.03), (0, 0, 0.90), bv=0.008, m=F)] + [box((0.52, 0.012, 0.13), (0, -0.235, 0.33 + 0.15 * i), bv=0.003, m=KL(("4a7a8a", "8a5a4a", "5a7a4a", "4a7a8a")[i], 0.4)) for i in range(4)]
    p += [cyl(0.05, 0.028, (x, y, 0.05), "x", seg=18, m=RUB()) for x in (-0.25, 0.25) for y in (-0.18, 0.18)] + [box((0.04, 0.04, 0.16), (x, y, 0.16), m=F) for x in (-0.25, 0.25) for y in (-0.18, 0.18)]
    p.append(tube([(-0.28, 0.24, 0.86), (-0.28, 0.36, 0.98), (0.28, 0.36, 0.98), (0.28, 0.24, 0.86)], r=0.012, seg=10, n=6, m=F))
    r = np.random.default_rng(4)
    for i in range(14):
        c = ("c86a1c", "e8e4dc", "3a7ab0", "d8d2c4")[i % 4]
        x, y = r.uniform(-0.26, 0.26), r.uniform(-0.18, 0.18)
        p += [cyl(0.018, 0.06 + 0.03 * (i % 3), (x, y, 0.945 + 0.015 * (i % 3)), seg=10, m=KL(c, 0.3))]
    return join(p, "medikar")


def scootmobiel(vol=False):
    """seen from the seat: floor board, front cover, basket; the tiller with hands is a part of its own"""
    L, Z, G_ = LAK("9a1c22"), KL("1a1b1d", 0.6), KL("6a6c70", 0.5)
    p = [box((0.62, 0.62, 0.06), (0, 0.42, 0.20), bv=0.02, m=G_), box((0.52, 0.50, 0.01), (0, 0.42, 0.235), m=RUB())]
    cov = []
    for y, w, z0, z1 in ((0.72, 0.30, 0.18, 0.34), (0.80, 0.31, 0.17, 0.62), (0.96, 0.30, 0.17, 0.60), (1.10, 0.24, 0.18, 0.46), (1.16, 0.16, 0.20, 0.32)):
        cov.append([(x * w, y, z) for x, z in ((-1, z0), (-1, z0 + (z1 - z0) * 0.6), (-0.72, z1 - 0.02), (0, z1), (0.72, z1 - 0.02), (1, z0 + (z1 - z0) * 0.6), (1, z0))])
    p.append(loft(cov, L, "kap", closed=False, caps=False, smooth=50))
    p += [cyl(0.055, 0.03, (0, 1.10, 0.44), "y", seg=22, m=mat("koplamp", hexc("fff0c8"), 0.1, emit=(1, 0.9, 0.6, 1.2)))]
    for x in (-0.27, 0.27):
        p += [cyl(0.13, 0.09, (x, 0.98, 0.13), "x", seg=26, bv=0.02, m=RUB()), cyl(0.06, 0.10, (x, 0.98, 0.13), "x", seg=16, m=G_), cyl(0.145, 0.11, (x * 1.06, -0.36, 0.145), "x", seg=26, bv=0.02, m=RUB()), cyl(0.07, 0.12, (x * 1.06, -0.36, 0.145), "x", seg=16, m=G_)]
    p.append(box((0.54, 0.62, 0.26), (0, -0.30, 0.36), bv=0.06, seg=3, m=L))
    p += [tube([(x, -0.52, 0.42), (x * 1.0, -0.76, 0.40), (x * 0.9, -0.80, 0.50)], r=0.012, seg=8, n=5, m=CH()) for x in (-0.2, 0.2)]
    # a flag and a home-made booster at the back
    p += [tube([(0.24, -0.58, 0.4), (0.25, -0.62, 1.6)], r=0.004, seg=6, n=1, m=KL("e8e0d0")), mesh("vlag", [(0.25, -0.62, 1.6), (0.25, -0.62, 1.38), (0.25, -0.90, 1.49)], [(0, 1, 2)], mat("vlagje", hexc("f08020"), 0.8, double=True), smooth=False)]
    p += [cyl(0.06, 0.34, (x, -0.72, 0.36), "y", seg=18, bv=0.01, m=CH()) for x in (-0.12, 0.12)]
    if vol:  # with a chair, for the ones you see from outside
        S = ST("3a3a40")
        p += [sp.soft((0.50, 0.50, 0.14), (0, -0.28, 0.58), S, 0.6, 0.03, 1), place(sp.soft((0.48, 0.13, 0.62), (0, 0, 0), S, 0.6, 0.03, 2), (0, -0.52, 0.92), (0.14, 0, 0)), tube([(0, 0.92, 0.55), (0, 0.72, 0.98)], r=0.025, seg=10, n=1, m=Z), tube([(-0.28, 0.62, 1.0), (0, 0.72, 0.98), (0.28, 0.62, 1.0)], r=0.013, seg=8, n=5, m=Z)]
        p += [box((0.05, 0.30, 0.04), (x, -0.22, 0.80), bv=0.012, m=Z) for x in (-0.27, 0.27)]
        return join(p, "scootvol")
    # own legs in pyjama trousers, slippers
    lg = Sdf(0.03)
    for x in (-1, 1):
        lg.cap((x * 0.10, -0.10, 0.66), (x * 0.15, 0.36, 0.66), 0.088, 0.066, k=0.02).cap((x * 0.15, 0.36, 0.66), (x * 0.15, 0.46, 0.30), 0.066, 0.056, k=0.02)
    be = lg.mesh(0.012, mat("pyjama", hexc("8aa0b8"), 0.9, tex="fabric", uv=12), "benen")
    decimate(be, 0.35)
    boxuv(be)
    sl = Sdf(0.02)
    for x in (-1, 1):
        sl.cap((x * 0.15, 0.44, 0.275), (x * 0.155, 0.62, 0.265), 0.046, 0.044)
    s2 = sl.mesh(0.010, ST("6b3b2a", 8), "slof")
    decimate(s2, 0.4)
    boxuv(s2)
    a = join(p + [be, s2], "scoot")
    # tiller: axle = z of the object, tilted like a steering wheel
    q = [tube([(0, 0, -0.45), (0, 0, 0.02)], r=0.028, seg=14, n=1, m=Z), box((0.30, 0.16, 0.05), (0, 0.02, 0.03), bv=0.02, m=G_), box((0.12, 0.07, 0.01), (0, 0.045, 0.058), m=mat("accu", hexc("0a1a10"), 0.2, emit=(0.1, 0.7, 0.3, 0.5)))]
    q += [tube([(x * 0.10, 0.0, 0.03), (x * 0.22, 0.01, 0.04), (x * 0.27, -0.10, 0.045), (x * 0.265, -0.20, 0.045)], r=0.0125, seg=10, n=6, m=Z) for x in (-1, 1)]
    for x in (-1, 1):
        q.append(cyl(0.018, 0.12, (x * 0.265, -0.17, 0.045), "y", seg=14, m=RUB()))
        q.append(greep((x * 0.265, -0.17, 0.045), x, "7a8a9a", 1.2, 0.5))
    # basket in front with a pillow and biscuits
    for z in (-0.02, -0.12, -0.22):
        q.append(tube([(-0.2, 0.10, z), (0.2, 0.10, z), (0.2, 0.34, z), (-0.2, 0.34, z), (-0.2, 0.10, z)], r=0.003, seg=5, n=1, m=CH(), sm=False))
    for x in np.linspace(-0.2, 0.2, 9):
        q.append(tube([(x, 0.10, -0.02), (x, 0.10, -0.24), (x, 0.34, -0.24), (x, 0.34, -0.02)], r=0.0025, seg=5, n=1, m=CH(), sm=False))
    q += [sp.soft((0.34, 0.20, 0.16), (0, 0.22, -0.12), ST("c8a878"), 0.9, 0.022, 7, 0.02), box((0.12, 0.08, 0.18), (0.10, 0.17, -0.06), (0.1, 0.2, 0), bv=0.004, m=KL("b8302a", 0.5))]
    b = join(q, "scoot_stuur")
    b.location = (0, 0.70, 0.93)
    b.rotation_euler = (0.42, 0, 0)
    return [a, b]


def fiets():
    F = LAK("1f3f34")
    p = []
    for y in (-0.55, 0.55):
        p += [place(lathe([(0.315, -0.016), (0.340, -0.010), (0.340, 0.010), (0.315, 0.016), (0.315, -0.016)], 34, RUB()), (0, y, 0.34), (0, P / 2, 0)), cyl(0.03, 0.07, (0, y, 0.34), "x", seg=12, m=CH())]
        p += [tube([(0, y, 0.34), (0, y + 0.315 * math.cos(a), 0.34 + 0.315 * math.sin(a))], r=0.0018, seg=4, n=1, m=CH(), sm=False) for a in np.linspace(0, 2 * P, 15)[:-1]]
        p.append(tube([(0, y + 0.36 * math.cos(a), 0.34 + 0.36 * math.sin(a)) for a in np.linspace(0.3 if y < 0 else 0.1, P - 0.1, 12)], r=0.018, seg=6, n=1, m=F, flat=0.4))
    p += [tube(q, r=0.015, seg=8, n=1, m=F) for q in ([(0, -0.05, 0.32), (0, -0.16, 0.86)], [(0, -0.05, 0.32), (0, 0.38, 0.88)], [(0, -0.55, 0.34), (0, -0.05, 0.32)], [(0, -0.55, 0.34), (0, -0.14, 0.78)], [(0, 0.55, 0.34), (0, 0.36, 1.02)])]
    p += [tube([(-0.28, 0.14, 1.08), (-0.2, 0.36, 1.10), (0, 0.36, 1.04), (0.2, 0.36, 1.10), (0.28, 0.14, 1.08)], r=0.011, seg=8, n=6, m=CH()), sp.soft((0.18, 0.26, 0.10), (0, -0.18, 0.93), LEER("3a2418"), 0.9, 0.02, 1, 0.004), box((0.14, 0.40, 0.02), (0, -0.52, 0.76), m=CH()),
          cyl(0.09, 0.02, (0.05, -0.05, 0.32), "x", seg=20, m=CH()), cyl(0.045, 0.06, (0, 0.46, 0.92), "y", seg=14, m=CH())]
    return join(p, "fiets")


def hond():
    """Bruno, the watch dog: a big shepherd with a grey muzzle"""
    M = KL("fffff1", 0.85)

    def vacht(co):
        x, y, z = co.T
        n = fbm(y * 14, z * 14 + x * 9, 4, 5)
        g = np.array((0.52, 0.30, 0.13)) * (0.7 + 0.6 * n)[:, None]
        k = np.clip((z - 0.60 + 0.06 * n) / 0.05, 0, 1) * (y < 0.42) + np.clip((y - 0.70) / 0.05, 0, 1) * np.clip((0.86 - z) / 0.03, 0, 1)
        k = np.maximum(k, np.clip((z - 0.93) / 0.03, 0, 1))[:, None]
        return g * (1 - k) + np.array((0.045, 0.038, 0.032)) * k * (0.7 + 0.6 * n)[:, None]
    b = Sdf(0.08).ell((0, 0.22, 0.52), (0.135, 0.25, 0.19)).ell((0, -0.10, 0.54), (0.115, 0.32, 0.145)).ell((0, -0.36, 0.53), (0.125, 0.19, 0.16)).cap((0, 0.36, 0.60), (0, 0.50, 0.74), 0.115, 0.095)
    o = cut(paint_(b.mesh(0.016, M, "lijf", noise=lambda G: 0.010 * np.sin(G[..., 1] * 60 + 5 * np.sin(G[..., 2] * 30))), vacht), 4200)
    band = lathe([(0.112, -0.02), (0.120, -0.018), (0.120, 0.018), (0.112, 0.02)], 22, KL("a02020", 0.5), loc=(0, 0.455, 0.69), rot=(-0.72, 0, 0))
    a = join([o, band, cyl(0.022, 0.006, (0, 0.565, 0.615), "y", seg=12, m=KL("d8b040", 0.3))], "hond")
    k = Sdf(0.03).ell((0, 0.56, 0.84), (0.088, 0.115, 0.085)).cap((0, 0.64, 0.815), (0, 0.80, 0.785), 0.052, 0.036)
    for s in (-1, 1):
        k.cap((s * 0.055, 0.50, 0.90), (s * 0.078, 0.485, 1.03), 0.036, 0.010, k=0.02)
    kk = cut(paint_(k.mesh(0.010, M, "kop"), vacht), 1600)
    ex = [sphere(0.018, (0, 0.835, 0.795), seg=8, rings=6, m=KL("0a0808", 0.3))]
    for s in (-1, 1):
        ex += [sphere(0.012, (s * 0.042, 0.645, 0.868), seg=8, rings=6, m=KL("1a0c04", 0.1))]
    kop = part(join([kk] + ex), "hond_p_kop", (0, 0.46, 0.76))
    st = cut(paint_(Sdf(0.02).path([(0, -0.52, 0.58), (0, -0.70, 0.50), (0, -0.84, 0.36), (0, -0.92, 0.30)], [0.034, 0.042, 0.040, 0.018]).mesh(0.014, M, "st"), vacht), 420)
    out = [a, kop, part(st, "hond_p_staart", (0, -0.50, 0.58))]
    for t, x, y in (("LV", -0.085, 0.24), ("RV", 0.085, 0.24), ("LA", -0.085, -0.38), ("RA", 0.085, -0.38)):
        v = "V" in t
        pts = [(x, y, 0.48), (x, y - 0.03 if v else y + 0.05, 0.27), (x, y if v else y - 0.09, 0.14 if not v else 0.06), (x, y + 0.045 if v else y - 0.03, 0.03)]
        q = cut(paint_(Sdf(0.02).path(pts, [0.072, 0.040, 0.026, 0.034]).mesh(0.012, M, "poot"), vacht), 620)
        out.append(part(q, "hond_p_" + t, (x, y, 0.47)))
    return out


def hekken():
    o = []
    M, G_ = mat("hekgroen", hexc("2c4a3a"), 0.45, 0.4), mat("gaas", hexc("6a7a70"), 0.5, 0.6)
    p = [box((0.06, 0.06, 2.1), (x, 0, 1.05), bv=0.006, seg=1, m=M) for x in (0,)] + [cyl(0.02, 2.5, (1.25, 0, z), "x", seg=8, m=M) for z in (0.12, 1.96)]
    p += [box((0.012, 0.012, 1.9), (x, 0, 1.06), m=M) for x in np.arange(0.11, 2.5, 0.115)]
    o.append(join(p, "hek"))
    p = [box((0.35, 0.35, 2.3), (x, 0, 1.15), bv=0.02, m=mat("baksteen10", hexc("d8c8b8"), 0.95, tex="z_baksteen", uv=0.5)) for x in (-2.6, 2.6)] + [box((0.45, 0.45, 0.08), (x, 0, 2.34), bv=0.02, m=KL("c8c2b4")) for x in (-2.6, 2.6)] + [sphere(0.14, (x, 0, 2.5), seg=16, rings=10, m=KL("c8c2b4")) for x in (-2.6, 2.6)]
    o.append(join(p, "poortzuilen"))
    p = [box((0.04, 0.04, 2.0), (x, 0, 1.05), m=M) for x in (0.02, 2.34)] + [box((2.36, 0.04, 0.04), (1.18, 0, z), m=M) for z in (0.12, 1.0, 2.0)] + [cyl(0.009, 1.9, (x, 0, 1.06), seg=6, m=M) for x in np.arange(0.15, 2.3, 0.13)]
    o.append(join(p, "poortdeur"))
    # garden bench, hedge, sign, barrier with hut, dustbin on wheels, wooden step ladder
    W = HT("6a4a2c")
    p = [box((1.7, 0.09, 0.035), (0, -0.16 + 0.11 * i, 0.45), bv=0.006, seg=1, m=W) for i in range(4)] + [place(box((1.7, 0.09, 0.03), bv=0.006, seg=1, m=W), (0, 0.26 + 0.03 * i, 0.60 + 0.13 * i), (P / 2 - 0.2, 0, 0)) for i in range(3)]
    p += [tube([(x, -0.2, 0), (x, -0.2, 0.43), (x, 0.22, 0.43), (x, 0.34, 0.92)], r=0.02, seg=8, n=1, m=KL("1c1e20", 0.5), sm=False) for x in (-0.7, 0.7)] + [tube([(x, 0.24, 0.43), (x, 0.24, 0)], r=0.02, seg=8, n=1, m=KL("1c1e20", 0.5)) for x in (-0.7, 0.7)]
    o.append(join(p, "tuinbank"))
    r = np.random.default_rng(2)
    p = [box((0.10, 0.10, 1.5), (x, 0, 0.75), bv=0.01, m=HT("e8e0d0")) for x in (-1.2, 1.2)] + [box((2.8, 0.06, 0.95), (0, -0.02, 1.35), bv=0.02, m=KL("3a4a42", 0.5)), box((2.7, 0.065, 0.85), (0, -0.022, 1.35), bv=0.02, m=KL("f0ead8", 0.6)), text("HUIZE AVONDROOD", 0.24, 0.01, KL("5a2a22", 0.5), (0, -0.06, 1.44), (P / 2, 0, 0)), text("Voor een rustige oude dag", 0.13, 0.008, KL("3a4a42", 0.5), (0, -0.06, 1.13), (P / 2, 0, 0))]
    o.append(join(p, "bord_avond"))
    p = [box((0.28, 0.28, 1.05), (0, 0, 0.52), bv=0.02, m=KL("d8a020", 0.5)), box((0.30, 0.30, 0.06), (0, 0, 1.08), bv=0.01, m=KL("2a2c30"))]
    o.append(join(p, "slagboomvoet"))
    p = [cyl(0.045, 4.6, (2.3, 0, 0), "x", seg=12, m=KL("f0eee8", 0.5))] + [cyl(0.047, 0.5, (0.8 + i * 1.0, 0, 0), "x", seg=12, m=KL("c8201c", 0.5)) for i in range(4)]
    o.append(join(p, "slagboom"))
    p = [place(box((0.05, 0.09, 2.0), bv=0.006, seg=1, m=HT("b08a58")), (x, -0.30, 0.96), (-0.28, 0, 0)) for x in (-0.24, 0.24)] + [box((0.46, 0.11, 0.03), (0, -0.30 - 0.28 * (0.96 - z) , z), bv=0.004, seg=1, m=HT("b08a58")) for z in (0.25, 0.55, 0.85, 1.15, 1.45, 1.75)] + [place(box((0.04, 0.04, 1.95), m=HT("b08a58")), (x, 0.26, 0.95), (0.28, 0, 0)) for x in (-0.22, 0.22)] + [box((0.5, 0.2, 0.04), (0, -0.02, 1.90), bv=0.006, m=HT("b08a58"))]
    o.append(join(p, "trapje"))
    return o


def eten():
    o = [join([lathe([(0, 0.004), (0.09, 0.004), (0.12, 0.018), (0.118, 0.020), (0, 0.010)], 22, KL("f0f0ec", 0.2)), sphere(0.048, (0, 0, 0.05), (1, 1, 0.85), seg=16, rings=12, m=mat("bal", hexc("6a3a1c"), 0.55, tex="dirt", uv=6))], "gehaktbal")]
    # key, visitor's badge and a photo of long ago
    o.append(join([box((0.10, 0.07, 0.004), (0, 0, 0), bv=0.004, m=KL("f4f4f0", 0.3)), box((0.03, 0.04, 0.001), (-0.028, 0, 0.003), m=KL("8a6a58", 0.5)), box((0.045, 0.006, 0.001), (0.018, 0.012, 0.003), m=KL("2a3a5a")), box((0.045, 0.006, 0.001), (0.018, -0.002, 0.003), m=KL("8a8a8a"))], "pasje"))
    return o


def kraam(name, kind):
    """a stall, 3 m wide, striped cloth; the front is -y"""
    C1, C2 = {"kaas": ("d8a020", "f4ecd8"), "bloem": ("3a7a4a", "f0ece0"), "vis": ("2a5a9a", "f0f2f4"), "kleding": ("a83248", "f2e8e4")}[kind]
    p = [box((0.05, 0.05, z), (x, y, z / 2), m=KL("a8acb0", 0.4)) for x in (-1.5, 1.5) for y, z in ((-0.9, 2.15), (0.9, 2.45))]
    for i in range(12):
        x = -1.65 + 0.275 * (i + 0.5)
        m = mat("zeil_" + (C1, C2)[i % 2], hexc((C1, C2)[i % 2]), 0.85, double=True)
        p.append(mesh("zeil", [(x - 0.138, 1.0, 2.50), (x + 0.138, 1.0, 2.50), (x + 0.138, -1.25, 2.16), (x - 0.138, -1.25, 2.16), (x + 0.138, -1.30, 1.92), (x, -1.30, 1.86), (x - 0.138, -1.30, 1.92)], [(0, 1, 2, 3), (3, 2, 4, 5, 6)], m, smooth=False))
    p += [box((3.0, 1.0, 0.05), (0, -0.55, 0.86), m=HT("a8804e")), box((3.04, 0.02, 0.80), (0, -1.05, 0.45), m=mat("zeil_" + C1, hexc(C1), 0.85, double=True)), box((2.9, 0.4, 0.9), (0, 0.75, 0.45), m=HT("8a6238"))]
    r = np.random.default_rng(len(name))
    if kind == "kaas":
        for i in range(15):
            x, y = -1.25 + 0.5 * (i % 6) + r.uniform(-0.05, 0.05), -0.8 + 0.42 * (i // 6)
            c = ("e0a828", "e8c050", "c8421c")[int(r.integers(3))]
            p.append(cyl(0.17, 0.12, (x, y, 0.95), seg=26, bv=0.03, m=KL(c, 0.4)))
            if i % 2:
                p.append(cyl(0.165, 0.11, (x + 0.02, y, 1.07), seg=26, bv=0.03, m=KL(("e0a828", "e8c050")[i % 4 == 1], 0.4)))
    elif kind == "bloem":
        for i in range(14):
            x, y = -1.3 + 0.42 * (i % 7), -0.85 + 0.5 * (i // 7)
            c = ("d83a4a", "f0c030", "e87ab0", "f4f0e8", "e8702a", "8a4ac0")[i % 6]
            p.append(lathe([(0, 0), (0.09, 0), (0.12, 0.24), (0.115, 0.24)], 14, KL("4a5a5a", 0.5), loc=(x, y, 0.89)))
            for k in range(13):
                a, d = k * 2.4, 0.045 * math.sqrt(k)
                p.append(sphere(0.034, (x + d * math.cos(a), y + d * math.sin(a), 1.30 - d * 0.35 + 0.02 * (k % 3)), (1, 1, 1.25), seg=7, rings=5, m=KL(c, 0.6)))
            p.append(cyl(0.085, 0.22, (x, y, 1.18), seg=10, r2=0.13, m=KL("3a6a2c", 0.8)))
    elif kind == "vis":
        p.append(box((2.8, 0.8, 0.06), (0, -0.6, 0.91), bv=0.01, m=KL("e8f0f4", 0.35)))
        for i in range(26):
            x, y = -1.25 + 0.2 * (i % 13), -0.78 + 0.36 * (i // 13)
            p.append(sphere(0.05, (x, y, 0.965), (0.62, 2.5, 0.5), seg=9, rings=7, m=KL(("8a9aa8", "b8c0c8", "c87a5a")[i % 3], 0.25)))
    else:
        for i in range(12):
            p.append(sp.soft((0.34, 0.08, 0.62), (-1.35 + 0.245 * i, 0.55, 1.55), ST(("a83248", "2a4a7a", "d8a83a", "4a7a5a", "e8e0d0", "6a4a7a")[i % 6]), 0.6, 0.05, i, 0.03))
        p.append(cyl(0.014, 2.9, (0, 0.55, 1.90), "x", seg=8, m=CH()))
        for i in range(8):
            p.append(sp.soft((0.32, 0.26, 0.10), (-1.2 + 0.34 * i, -0.6, 0.94), ST(("e8e0d0", "a83248", "2a4a7a", "4a7a5a")[i % 4]), 0.6, 0.05, i, 0.02))
    p.append(box((1.5, 0.03, 0.26), (0, -1.33, 1.66), bv=0.004, m=KL("2a2420")))
    p.append(text({"kaas": "KAAS VAN KEES", "bloem": "BLOEMEN ROOS", "vis": "VERSE VIS", "kleding": "MODE & SOKKEN"}[kind], 0.14, 0.006, KL("f0e8d0"), (0, -1.348, 1.66), (P / 2, 0, 0)))
    return join(p, name)


def taart():
    RO, SL, CK = KL("f0dcd0", 0.55), KL("fbf7ee", 0.45), KL("b8563a", 0.4)
    p = [lathe([(0, 0), (0.56, 0), (0.56, 0.012), (0, 0.012)], 36, KL("d8b050", 0.3))]
    z = 0.012
    for R_, h, m in ((0.46, 0.15, SL), (0.33, 0.14, RO), (0.20, 0.13, SL)):
        p.append(lathe([(0, 0), (R_, 0), (R_, h - 0.02), (R_ - 0.02, h), (0, h)], 44, m, loc=(0, 0, z)))
        p += [sphere(0.022, (R_ * math.cos(a), R_ * math.sin(a), z + 0.014), seg=7, rings=5, m=SL if m is RO else CK) for a in np.linspace(0, 2 * P, int(R_ * 70), endpoint=False)]
        p.append(tube([(R_ * 1.005 * math.cos(a), R_ * 1.005 * math.sin(a), z + h * 0.62 - 0.028 * abs(math.sin(a * 6))) for a in np.linspace(0, 2 * P, 97)], r=0.008, seg=6, n=1, m=CK if m is SL else SL))
        z += h
    p += [text("90", 0.24, 0.035, KL("c8241a", 0.35), (0, 0, z - 0.012), (P / 2, 0, 0)), text("90", 0.105, 0.006, KL("c8541a", 0.4), (0, -0.458, 0.045), (P / 2, 0, 0))]
    return join(p, "taart90")


def strand():
    o = []
    r = np.random.default_rng(8)
    p = [cyl(0.075, 1.5 + 0.3 * r.random(), (0, i * 0.55, 0.55 + 0.1 * r.random()), seg=9, m=HT("5a4a3a")) for i in range(9)]
    o.append(join(p, "strandpalen"))
    p = [box((2.4, 2.0, 2.0), (0, 0, 1.15), bv=0.01, m=HT("e8ecf0")), box((0.8, 0.04, 1.7), (0.5, -1.02, 1.0), m=KL("2a6a9a", 0.5)), box((0.6, 0.03, 0.5), (-0.6, -1.02, 1.35), m=KL("20282c", 0.1))] + [place(box((1.45, 2.3, 0.06), m=HT("3a5a7a")), (s * 0.62, 0, 2.45), (0, s * 0.62, 0)) for s in (-1, 1)] + [box((0.1, 0.1, 0.3), (x, y, 0.0), m=HT("5a4a3a")) for x in (-1.1, 1.1) for y in (-0.9, 0.9)]
    p.append(extrude([(-1.2, 2.14), (1.2, 2.14), (0, 3.0)], 1.96, HT("e8ecf0"), loc=(0, 0, 0), rot=(P / 2, 0, 0)))
    o.append(join(p, "strandhuisje"))
    p = [tube([(0, 0, 0), (0, 0, 2.3)], r=0.05, seg=8, n=1, m=HT("e8e0d0")), box((1.3, 0.05, 0.28), (0.45, -0.03, 2.05), bv=0.01, m=KL("2a5a9a", 0.5)), text("STRAND >", 0.17, 0.006, KL("f4f4f0"), (0.45, -0.058, 2.05), (P / 2, 0, 0))]
    o.append(join(p, "strandbord"))
    return o


ALLES = dict(rollator=lambda: [rollator_h()], stok=lambda: [stok_h()], klembord=lambda: [klembord()], waswagen=waswagen, medikar=lambda: [medikar()], scoot=lambda: scootmobiel() + [scootmobiel(True)], fiets=lambda: [fiets()], hond=hond, hekken=hekken, eten=eten,
             kramen=lambda: [kraam("kraam_" + k, k) for k in ("kaas", "bloem", "vis", "kleding")], taart=lambda: [taart()], strand=strand)

if __name__ == "__main__":
    reset()
    al = []
    for n in (sys.argv[1:] or ALLES):
        a = ALLES[n]()
        bake_ao([o for o in a if n != "hond"] or a, dist=0.35, samples=10, strength=0.75, spread=False)
        al += a
        print(n, [(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in a], flush=True)
    if not sys.argv[1:]:
        export("b_spul", al)
    if SHOW:
        x = 0
        for o in al:
            if "_p_" in o.name or o.name == "scoot_stuur":
                o.location.x += x - (o.parent.location.x if o.parent else 0) - 0
                continue
            d = max(1.2, o.dimensions.x + 0.6)
            x += d / 2 if x else 0
            o.location.x = x
            x += d / 2
        box((900, 900, 0.02), (0, 0, -0.02), m=mat("vloer_", hexc("6a7a7a"), 0.9))
        shot(OUT + "/img/b_spul.png", (x / 2 - 0.3, -x * 0.5 - 1.6, 1.0 + x * 0.22), (x / 2 - 0.3, 0, 0.5), 60, (1700, 700), 12)
