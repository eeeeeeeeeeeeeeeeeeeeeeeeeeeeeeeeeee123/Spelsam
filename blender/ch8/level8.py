"""Level 8: a ship full of zombies, and it is sinking. From the engine room at the bottom, up two flights
of stairs, over the open deck in the storm to the bridge. x runs from the stern to the bow."""
from bouw import *
import spul as sp
import sys
import importlib.util

_sp = importlib.util.spec_from_file_location("kamp7", os.path.join(os.path.dirname(os.path.abspath(__file__)), "level7.py"))
_k7 = importlib.util.module_from_spec(_sp)
_sp.loader.exec_module(_k7)
container = _k7.container

SHOW = os.environ.get("SHOW")
reset()
P = math.pi
m_ = sp.m_
STA = mat("staalwand", hexc("c4ccc4"), 1.0, tex="z_staal", uv=0.333)
STB = mat("staalblauw", hexc("7f98a0"), 1.0, tex="z_staal", uv=0.333)
GRN = mat("staalgroen", hexc("5c7a68"), 1.0, tex="z_staal", uv=0.333)
ROM = mat("staalroest", hexc("9a7a62"), 1.0, tex="z_staal", uv=0.333)
DEK = mat("dekplaat", hexc("8a8f8e"), 1.0, tex="z_dek", uv=0.5)
DEKR = mat("dekrood", hexc("8a4a3c"), 1.0, tex="z_dek", uv=0.5)
LINO = mat("lino", hexc("cfd2c0"), 1.0, tex="z_lino", uv=0.4167)
PAN = mat("paneel", hexc("c79a6a"), 0.7, tex="wood", uv=0.6)
WIT_ = mat("romp_wit", hexc("dfe2dc"), 1.0, tex="z_staal", uv=0.333)
KOZ = mat("kozijn", hexc("7c8a88"), 0.45)
Y1, Y2, Y3 = 2.9, 5.8, 8.0

H = Huis("z_level8")
st = dict(floor=DEK, wall=STA, ceil=STA, low=(1.0, GRN))
H.room("machine", 0, -6, 14, 6, 4.4, floor=DEK, wall=STB, ceil=ROM, low=(1.1, GRN))
H.room("gang1", 14.15, -1.1, 30, 1.1, 2.35, **st)
H.room("ruim", 14.15, 1.25, 30, 7, 3.6, floor=DEKR, wall=ROM, ceil=ROM)
H.room("was", 14.15, -7, 22, -1.25, 2.5, floor=DEK, wall=STA, ceil=STA, low=(1.0, STB))
H.room("pomp", 22.15, -7, 30, -1.25, 2.5, floor=DEK, wall=STB, ceil=ROM, low=(1.0, GRN))
H.room("trap1", 30.15, -1.1, 35, 1.1, 2.45, floor=DEK, wall=STA, ceil=STA, ramp=("x", 0.0, Y1))
g2 = dict(y=Y1, floor=LINO, wall=STA, ceil=STA, low=(1.0, STB))
H.room("gang2", 35.15, -1.1, 52, 1.1, 2.35, **g2)
H.room("kombuis", 35.15, 1.25, 43, 7, 2.45, y=Y1, floor=mat("tegel", (1, 1, 1), 1.0, tex="z_tegel", uv=0.8333), wall=STA, ceil=STA)
H.room("mess", 43.15, 1.25, 52, 7, 2.45, y=Y1, floor=LINO, wall=STA, ceil=STA, low=(1.15, PAN))
H.room("hut1", 35.15, -7, 40.4, -1.25, 2.35, **g2)
H.room("hut2", 40.55, -7, 45.8, -1.25, 2.35, **g2)
H.room("kap", 45.95, -7, 52, -1.25, 2.35, y=Y1, floor=mat("tapijt", hexc("5a2f2c"), 1.0, tex="fabric", uv=2.4), wall=STA, ceil=STA, low=(1.15, PAN))
H.room("trap2", 52.15, -1.1, 57, 1.1, 2.45, floor=DEK, wall=STA, ceil=STA, ramp=("x", Y1, Y2))
H.room("dek1", 57.15, -7, 73.85, 7, 2.75, y=Y2, floor=DEKR, wall=WIT_, sides="w")
H.room("dek2", 73.85, -7, 78, 4.35, 2.75, y=Y2, floor=DEKR)
H.room("trap3", 73.85, 4.5, 78, 6.4, 3.0, floor=DEK, ramp=("x", Y2, Y3))
H.room("brug", 78.15, -6.4, 86, 6.6, 2.55, y=Y3, floor=LINO, wall=STA, ceil=STA, low=(0.9, PAN))

H.door(14.07, 0, "x", 1.0, 2.05, KOZ)
H.door(24.6, 1.17, "z", 1.4, 2.1, KOZ)
H.door(17.6, -1.17, "z", 1.0, 2.05, KOZ)
H.door(26.0, -1.17, "z", 1.0, 2.05, KOZ)
H.door(30.07, 0, "x", 1.5, 2.1, KOZ)
H.door(35.07, 0, "x", 1.0, 2.05, KOZ, y=Y1)
H.door(39.0, 1.17, "z", 1.1, 2.05, KOZ, y=Y1)
H.door(47.6, 1.17, "z", 1.5, 2.05, KOZ, y=Y1)
H.door(37.8, -1.17, "z", 0.95, 2.05, KOZ, y=Y1)
H.door(43.2, -1.17, "z", 0.95, 2.05, KOZ, y=Y1)
H.door(49.0, -1.17, "z", 1.0, 2.05, KOZ, y=Y1)
H.door(52.07, 0, "x", 1.5, 2.1, KOZ, y=Y1)
H.door(57.07, 0, "x", 1.1, 2.05, KOZ, y=Y2)
H.door(43.07, 4.6, "x", 1.0, 2.05, KOZ, y=Y1)


def brugwand():
    """the outside of the bridge, with a hole for the door and the windows, and its inner frames"""
    x = 78.0
    q = lambda z0, z1, y0, y1: H.quad([(x, y0, z0), (x, y0, z1), (x, y1, z1), (x, y1, z0)], WIT_)
    q(-7, 4.4, Y2, Y3 + 0.95)
    q(4.4, 7, Y2 - 0.1, Y3)
    q(4.4, 4.9, Y3, Y3 + 0.95)
    q(6.0, 7, Y3, Y3 + 0.95)
    q(-7, 4.9, Y3 + 2.05, Y3 + 3.0)
    q(4.9, 6.0, Y3 + 2.05, Y3 + 3.0)
    for z0, z1 in ((-7, -5.9), (3.9, 4.9), (6.0, 7)):
        q(z0, z1, Y3 + 0.95, Y3 + 2.05)


H.door(78.07, 5.45, "x", 1.1, 2.05, KOZ, y=Y3)
brugwand()
# window bands of the bridge: aft (looking on the deck) and forward (looking on the sea)
H.window(78.15, -1.0, "x", 9.8, 0.95, 1.1, frame=KOZ, hole=True)
H.window(86.0, 0.1, "x", 12.0, 0.95, 1.15, frame=KOZ, hole=True)
H.window(82.4, -6.4, "z", 5.6, 0.95, 1.15, frame=KOZ, hole=True)
H.window(82.4, 6.6, "z", 5.6, 0.95, 1.15, frame=KOZ, hole=True)
for d in H.doors[-4:]:
    d["y"] = Y3
for x in (78.08, 85.98):
    for i in range(1, 6):
        z = (-5.9 + 9.8 * i / 6) if x < 80 else (-5.9 + 12.0 * i / 6)
        H.props.append(box((0.09, 0.07, 1.16), (x, -z, Y3 + 1.52), bv=0.006, m=KOZ))
for z in (-6.4, 6.6):
    for i in range(1, 3):
        H.props.append(box((0.07, 0.09, 1.16), (79.6 + 5.6 * i / 3, -z, Y3 + 1.52), bv=0.006, m=KOZ))
# foredeck in front of the bridge windows
H.quad([(86.1, Y3 - 0.6, 7), (99, Y3 - 0.2, 2.2), (99, Y3 - 0.2, -2.2), (86.1, Y3 - 0.6, -7)], DEKR)

# ---------------------------------------------------------------- parts of a ship
ROOD, GEEL = (lambda: m_("menie", "8c2418", 0.5, 0.2)), (lambda: m_("geelstaal", "c8a020", 0.5))
VRF = lambda c="8f9c94": mat("verf_" + c, hexc(c), 0.5, 0.2, tex="z_staal", uv=0.333, bump=0.4)
LAMPM = lambda: mat("lamp_kooi", (1, 0.85, 0.6), 0.3, emit=(1.0, 0.80, 0.50, 9.0))


def motor():
    """a diesel engine as long as a van"""
    B, D, C = VRF("6d8a7c"), VRF("4a5a54"), sp.CHR()
    p = [box((5.0, 1.5, 0.5), (0, 0, 0.25), bv=0.02, m=D), box((4.8, 1.15, 1.0), (0, 0, 0.95), bv=0.03, m=B), box((4.6, 0.8, 0.35), (0, 0, 1.6), bv=0.03, m=B)]
    for i in range(6):
        x = -1.9 + i * 0.76
        p += [box((0.60, 0.72, 0.26), (x, 0, 1.88), bv=0.03, m=B), cyl(0.10, 0.10, (x, 0, 2.05), seg=14, m=C)]
        for s in (-1, 1):
            p += [box((0.55, 0.03, 0.52), (x, s * 0.585, 0.92), bv=0.01, m=D)] + [cyl(0.018, 0.03, (x + a * 0.23, s * 0.61, 0.92 + b * 0.21), "y", seg=6, m=C) for a in (-1, 1) for b in (-1, 1)]
        p.append(sp.pipe([(x, -0.40, 1.85), (x, -0.62, 1.95), (x, -0.62, 2.25)], 0.07, sp.GRIJS(), 10))
        p.append(sp.pipe([(x, 0.36, 1.92), (x, 0.52, 1.7), (x, 0.60, 1.45)], 0.018, C, 6))
    p += [cyl(0.17, 4.9, (0.1, -0.62, 2.36), "x", seg=18, m=mat("uitlaat", hexc("5a4034"), 0.8, 0.3, tex="z_staal", uv=0.333)), sp.pipe([(2.4, -0.62, 2.36), (2.9, -0.62, 2.4), (3.0, -0.62, 2.9), (3.0, -0.62, 4.4)], 0.17, mat("uitlaat", hexc("5a4034"), 0.8, 0.3, tex="z_staal", uv=0.333), 16)]
    p += [cyl(0.62, 0.22, (-2.65, 0, 0.95), "x", seg=36, bv=0.02, m=D), cyl(0.12, 1.4, (-3.3, 0, 0.95), "x", seg=16, m=C)]
    p += [box((0.5, 0.10, 0.36), (2.2, 0.64, 1.42), bv=0.01, m=sp.ZW())] + [cyl(0.065, 0.02, (2.05 + 0.16 * k, 0.70, 1.46), "y", seg=16, m=sp.WIT()) for k in range(3)]
    return join(p, "motor")


def buizen(l, n=4, seed=0, r=(0.03, 0.09)):
    """a bundle of pipes along x, to hang under a ceiling (z = 0) or on a wall"""
    R = sp.rnd(seed)
    p, y = [], 0.0
    for i in range(n):
        q = R.uniform(*r)
        c = ("8f9c94", "7a3a2c", "3f5a6a", "b0a890", "4f6a50")[int(R.integers(5))]
        y += q
        z = -q - 0.06
        p.append(cyl(q, l, (0, y, z), "x", seg=12, m=VRF(c)))
        for k in range(int(l / 1.7)):
            p.append(cyl(q * 1.35, 0.045, (-l / 2 + 0.8 + k * 1.7 + R.uniform(-0.1, 0.1), y, z), "x", seg=12, m=VRF(c)))
        y += q + 0.035
    for k in range(int(l / 2.2) + 1):
        p.append(box((0.04, y + 0.05, 0.03), (-l / 2 + 0.3 + k * 2.2, y / 2, -0.03), m=sp.GRIJS()))
    return join(p, "buizen")


def kooilamp():
    """bulkhead lamp behind a cage, on a wall (front -y)"""
    p = [cyl(0.10, 0.05, (0, 0.0, 0), "y", seg=18, m=sp.GRIJS()), sphere(0.075, (0, -0.05, 0), (1, 0.9, 1), 14, 10, m=LAMPM())]
    for a in (0, P / 2):
        c, s = math.cos(a), math.sin(a)
        p.append(tube([(0.10 * c, -0.02, 0.10 * s), (0.07 * c, -0.12, 0.07 * s), (0, -0.14, 0), (-0.07 * c, -0.12, -0.07 * s), (-0.10 * c, -0.02, -0.10 * s)], r=0.007, seg=6, n=3, m=sp.GRIJS()))
    return join(p, "kooilamp")


def alarm():
    return join([box((0.20, 0.05, 0.14), (0, 0, 0), bv=0.01, m=sp.ZW()), place(lathe([(0.0, 0.10), (0.05, 0.085), (0.065, 0.05), (0.065, 0.0)], 18, mat("alarm_rood", (0.35, 0.03, 0.02), 0.3, emit=(1.0, 0.05, 0.03, 9.0))), (0, -0.02, 0), (P / 2, 0, 0))], "alarm")


def poort(r=0.21):
    """porthole on a wall, front -y"""
    M_ = m_("messing", "8f7a48", 0.35, 0.8)
    p = [cyl(r, 0.02, (0, 0.0, 0), "y", seg=26, m=mat("maanraam", hexc("20303c"), 0.08, emit=(0.012, 0.020, 0.032, 1.0))), place(lathe([(r - 0.015, 0.0), (r - 0.015, 0.05), (r + 0.055, 0.05), (r + 0.06, 0.0)], 26, M_), (0, 0, 0), (P / 2, 0, 0))]
    for i in range(6):
        a = i * P / 3
        p.append(cyl(0.013, 0.02, ((r + 0.03) * math.cos(a), -0.055, (r + 0.03) * math.sin(a)), "y", seg=6, m=M_))
    return join(p, "patrijspoort")


def treden(l, h, w):
    """steps along +x that rise h over l, with rails"""
    n = int(round(h / 0.19))
    p = [box((l / n + 0.02, w, 0.035), (l * (i + 0.5) / n, 0, h * (i + 0.5) / n + 0.02), m=mat("tree", hexc("6c716f"), 0.6, 0.4, tex="z_dek", uv=1.0)) for i in range(n)]
    p += [box((0.03, w, 0.05), (l * i / n + 0.01, 0, h * (i + 0.5) / n + 0.01), m=GEEL()) for i in range(n)]
    a = math.atan2(h, l)
    for s in (-1, 1):
        y = s * (w / 2 - 0.04)
        p.append(sp.pipe([(0.1, y, 0.95), (l - 0.1, y, h + 0.95)], 0.022, sp.CHR(), sm=False))
        for k in range(4):
            u = 0.1 + (l - 0.2) * k / 3
            p.append(cyl(0.015, 0.95, (u, y, h * u / l + 0.475), seg=8, m=sp.CHR()))
    return join(p, "treden")


def stapelbed(c1="4a5f78", c2="7a4a3c", seed=0):
    V_ = VRF("a8b0a8")
    p = [box((0.05, 0.05, 1.75), (x, y, 0.875), bv=0.006, m=V_) for x in (-0.44, 0.44) for y in (-0.97, 0.97)]
    for i, (z, c) in enumerate(((0.38, c1), (1.22, c2))):
        p += [box((0.92, 1.98, 0.05), (0, 0, z), m=V_), sp.soft((0.84, 1.88, 0.13), (0, 0, z + 0.09), sp.WIT(), 0.5, 0.06), sp.soft((0.55, 0.36, 0.12), (0.04, 0.74, z + 0.20), sp.WIT(), 0.7, 0.045, i), sp.soft((0.88, 1.2, 0.12), (0.03 - 0.06 * i, -0.30, z + 0.16), m_("deken_" + c, c, 0.95, tex="fabric", uv=4), 0.7, 0.055, 3 + i + seed, 0.03)]
        p.append(box((0.03, 1.2, 0.14), (0.46, 0.1, z + 0.16), m=V_))
    p += [box((0.03, 0.03, 1.7), (0.50, y, 0.85), m=V_) for y in (-0.92, -0.62)] + [box((0.03, 0.33, 0.03), (0.50, -0.77, 0.3 + k * 0.28), m=V_) for k in range(5)]
    return join(p, "stapelbed")


def fornuis():
    """galley: stove, oven, worktop, pans that hang on a rail"""
    C, Z = sp.CHR(), sp.ZW()
    p = [box((3.4, 0.72, 0.88), (0, 0, 0.44), bv=0.01, m=C), box((1.3, 0.70, 0.03), (-0.9, 0, 0.90), m=Z), box((1.1, 0.02, 0.45), (-0.9, -0.365, 0.45), bv=0.01, m=Z), cyl(0.012, 1.0, (-0.9, -0.40, 0.72), "x", seg=8, m=C)]
    for x in (-1.25, -0.6):
        for y in (-0.17, 0.17):
            p.append(cyl(0.12, 0.015, (x, y, 0.92), seg=20, m=sp.GRIJS()))
    p += [lathe([(0, 0), (0.15, 0), (0.16, 0.20), (0.15, 0.20), (0.14, 0.01), (0, 0.01)], 24, C, loc=(-1.25, 0.17, 0.93)), lathe([(0, 0), (0.12, 0), (0.15, 0.05), (0.145, 0.05), (0.115, 0.008), (0, 0.008)], 24, Z, loc=(-0.6, -0.17, 0.93)), cyl(0.013, 0.24, (-0.6, -0.42, 0.97), "y", seg=8, m=Z)]
    p += [box((3.4, 0.02, 0.55), (0, 0.35, 1.2), m=C), box((1.5, 0.6, 0.4), (-0.9, 0.05, 2.1), (0, 0, 0), bv=0.02, m=C), cyl(0.012, 1.7, (0.9, 0.10, 1.75), "x", seg=8, m=C)]
    for i in range(5):
        x, r = 0.25 + i * 0.32, 0.09 + 0.02 * (i % 3)
        p += [place(lathe([(0, 0), (r * 0.8, 0), (r, 0.05), (r * 0.96, 0.05), (r * 0.76, 0.006), (0, 0.006)], 18, (C, Z)[i % 2]), (x, 0.10, 1.36), (P / 2, 0, 0)), box((0.02, 0.008, 0.26), (x, 0.09, 1.60), m=(C, Z)[i % 2])]
    p += [box((0.9, 0.5, 0.02), (1.0, 0, 0.892), m=sp.GRIJS()), sp.pipe([(1.0, 0.22, 0.9), (1.0, 0.22, 1.2), (1.0, 0.02, 1.22), (1.0, 0.02, 1.14)], 0.014, C)]
    return join(p, "fornuis")


def reling(l):
    """railing along x"""
    W = m_("reling", "cfd2cc", 0.45)
    p = [cyl(0.028 if z > 1 else 0.016, l, (0, 0, z), "x", seg=8, m=W) for z in (0.35, 0.70, 1.05)]
    n = max(2, int(l / 1.5) + 1)
    p += [cyl(0.024, 1.05, (-l / 2 + 0.03 + (l - 0.06) * i / (n - 1), 0, 0.525), seg=8, m=W) for i in range(n)]
    p.append(box((l, 0.05, 0.12), (0, 0, 0.06), m=W))
    return join(p, "reling")


def sloep():
    """a lifeboat on its davits (length along x)"""
    O, W = m_("oranje", "c8501a", 0.5), m_("reling", "cfd2cc", 0.45)
    prof = [(-2.9, 0.05, 0.9), (-2.5, 0.55, 0.45), (-1.5, 0.88, 0.12), (0, 1.0, 0.0), (1.5, 0.9, 0.12), (2.5, 0.55, 0.45), (3.0, 0.05, 0.95)]
    V, F, n = [], [], 13
    for x, w, z0 in prof:
        for k in range(n):
            a = P * k / (n - 1)
            V.append((x, w * math.cos(a), z0 + (1.05 - z0) * (1 - math.sin(a) ** 0.6)))
    top = len(V)
    for x, w, z0 in prof:
        for k in range(n):
            a = P * k / (n - 1)
            V.append((x * 0.98, w * 0.99 * math.cos(a), 1.05 + 0.55 * w * math.sin(a) ** 0.7))
    for i in range(len(prof) - 1):
        for k in range(n - 1):
            a = i * n + k
            F.append((a, a + 1, a + n + 1, a + n))
            b = top + a
            F.append((b, b + n, b + n + 1, b + 1))
    p = [mesh("romp", V[:], F, O), box((5.7, 0.05, 0.10), (0, 0.98, 1.02), bv=0.01, m=W), box((5.7, 0.05, 0.10), (0, -0.98, 1.02), bv=0.01, m=W)]
    for x in (-1.9, 1.9):
        p.append(sp.pipe([(x, 1.3, -0.55), (x, 1.35, 1.6), (x, 0.9, 2.3), (x, 0.0, 2.45)], 0.07, W, 10))
        p.append(cyl(0.012, 0.9, (x, 0, 2.0), seg=6, m=sp.ZW()))
    return join(p, "sloep")


def lier():
    Y, G_ = VRF("b08a24"), sp.GRIJS()
    p = [box((1.5, 1.0, 0.12), (0, 0, 0.06), bv=0.01, m=G_), cyl(0.30, 0.95, (0, 0, 0.55), "x", seg=26, m=mat("kabel", hexc("3a3632"), 0.8, 0.3, tex="fabric", uv=6)), cyl(0.12, 1.4, (0, 0, 0.55), "x", seg=14, m=G_)]
    p += [cyl(0.44, 0.05, (s * 0.50, 0, 0.55), "x", seg=30, m=Y) for s in (-1, 1)] + [box((0.10, 0.7, 0.75), (s * 0.62, 0, 0.45), bv=0.02, m=Y) for s in (-1, 1)] + [box((0.35, 0.5, 0.45), (0.86, 0, 0.45), bv=0.03, m=Y)]
    return join(p, "lier")


def koker(h=1.6):
    """ventilation cowl"""
    W = VRF("d5d8d0")
    return join([cyl(0.22, h, (0, 0, h / 2), seg=20, m=W), sp.pipe([(0, 0, h), (0, -0.05, h + 0.28), (0, -0.30, h + 0.42)], 0.24, W, 18), place(lathe([(0.24, 0), (0.36, 0.22), (0.33, 0.22), (0.22, 0.0)], 22, ROOD()), (0, -0.28, h + 0.42), (P / 2 + 0.1, 0, 0))], "koker")


def boei():
    p = []
    for i in range(8):
        a0, a1 = i * P / 4, (i + 1) * P / 4
        p.append(tube([(0.30 * math.cos(a0 + (a1 - a0) * k / 4), 0, 0.30 * math.sin(a0 + (a1 - a0) * k / 4)) for k in range(5)], r=0.065, seg=10, n=1, m=(m_("oranje", "c8501a", 0.5), sp.WIT())[i % 2], sm=False))
    return join(p, "reddingsboei")


def touw(seed=0):
    q = []
    for i in range(90):
        a = i * 0.42
        q.append((0.34 * math.cos(a) * (1 + 0.05 * math.sin(i * 1.7 + seed)), 0.34 * math.sin(a), 0.03 + (i // 15) * 0.045))
    return tube(q, r=0.024, seg=6, n=1, m=m_("tros", "8a7a58", 0.95, tex="fabric", uv=8), name="touw", sm=False)


def console(w=3.2, seed=0):
    """desk of the bridge with screens (front -y = where you stand)"""
    R = sp.rnd(seed)
    G_, Z = VRF("5a6a6c"), sp.ZW()
    p = [box((w, 0.55, 0.85), (0, 0.08, 0.42), bv=0.02, m=G_), box((w, 0.66, 0.06), (0, 0.03, 0.90), (0.18, 0, 0), bv=0.01, m=Z)]
    n = int(w / 0.8)
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        p.append(box((0.58, 0.08, 0.40), (x, 0.24, 1.18), (-0.15, 0, 0), bv=0.02, m=Z))
        e = ((0.02, 0.20, 0.08), (0.03, 0.10, 0.22), (0.20, 0.12, 0.02))[i % 3]
        p.append(box((0.50, 0.01, 0.32), (x, 0.195, 1.185), (-0.15, 0, 0), m=mat("scherm_%d" % (i % 3), (0.02, 0.03, 0.03), 0.2, emit=(*e, 1.0))))
        if i % 3 == 0:
            L = mat("scherm_radar", (0.1, 0.9, 0.4), 0.3, emit=(0.15, 1.0, 0.45, 2.5))
            for r in (0.05, 0.10, 0.145):
                p.append(tube([(x + r * math.cos(a * P / 12), 0.186 + 0.15 * r * math.sin(a * P / 12), 1.185 + r * math.sin(a * P / 12)) for a in range(25)], r=0.0018, seg=4, n=1, m=L, sm=False))
        for k in range(10):
            c = ("lamp_knop_r", (1, 0.1, 0.05)), ("lamp_knop_g", (0.1, 1, 0.3)), ("lamp_knop_a", (1, 0.6, 0.1))
            t = c[int(R.integers(3))]
            p.append(cyl(0.012, 0.012, (x - 0.24 + (k % 5) * 0.12, -0.12 - 0.09 * (k // 5), 0.945 - 0.018 * (k // 5)), seg=8, m=mat(t[0], t[1], 0.4, emit=(*t[1], 1.6))))
    return join(p, "console")


def stoelb():
    Z, L = sp.ZW(), m_("leer_bruin", "4a2f22", 0.5)
    return join([cyl(0.28, 0.04, (0, 0, 0.02), seg=24, m=sp.GRIJS()), cyl(0.05, 0.55, (0, 0, 0.3), seg=12, m=sp.CHR()), sp.soft((0.55, 0.52, 0.16), (0, 0, 0.64), L, 0.5, 0.045), sp.soft((0.52, 0.14, 0.75), (0, 0.27, 1.05), L, 0.5, 0.045, 2)] + [box((0.07, 0.36, 0.05), (s * 0.31, 0, 0.86), bv=0.015, m=Z) for s in (-1, 1)], "stuurstoel")


# ---------------------------------------------------------------- engine room
mo = motor()
H.put(mo, 7.2, -2.4, 0, h=2.0)
H.put(mo, 7.2, 2.4, 0, h=2.0)
bz = [buizen(6.0, 5, i) for i in range(3)]
for i, (x, z) in enumerate(((3.2, -5.6), (9.2, -5.6), (3.2, 4.6), (9.2, 4.6), (4.0, 0.4), (10.0, 0.4))):
    H.put(bz[i % 3], x, z, 0, y=4.3 if i < 4 else 4.35, col=False)
for i, z in enumerate((-5.95, 5.95)):  # along the walls
    o = place(copy(bz[i]), (0, 0, 0), (P / 2, 0, 0))
    H.put(o, 5.0 + i * 2.0, z, 0 if z < 0 else P, y=1.2, col=False)
kst = sp.kast(1.0, 1.95, 0.45, 2, sp.GRIJS())
H.put(kst, 13.7, -4.2, -P / 2)
H.put(kst, 13.7, -5.3, -P / 2)
pan = join([box((2.2, 0.35, 1.9), (0, 0, 0.95), bv=0.02, m=VRF("6c7a74")), box((2.0, 0.01, 0.9), (0, -0.18, 1.3), m=sp.ZW())] + [cyl(0.075, 0.02, (-0.8 + 0.27 * i, -0.19, 1.45 + 0.22 * (i % 2)), "y", seg=16, m=sp.WIT()) for i in range(7)] + [cyl(0.018, 0.02, (-0.85 + 0.12 * i, -0.19, 1.08), "y", seg=8, m=mat("lamp_knop_" + "rga"[i % 3], ((1, 0.1, 0.05), (0.1, 1, 0.3), (1, 0.6, 0.1))[i % 3], 0.4, emit=(*((1, 0.1, 0.05), (0.1, 1, 0.3), (1, 0.6, 0.1))[i % 3], 1.6))) for i in range(15)], "paneel")
H.put(pan, 13.72, 3.4, -P / 2, h=1.9)
werk = join([box((2.0, 0.65, 0.06), (0, 0, 0.88), bv=0.005, m=sp.HOUT())] + [box((0.06, 0.6, 0.86), (x, 0, 0.43), m=sp.GRIJS()) for x in (-0.9, 0.9)] + [box((2.0, 0.02, 0.8), (0, 0.32, 1.45), m=sp.GRIJS())] + [box((0.03, 0.02, 0.24 + 0.05 * (i % 3)), (-0.8 + i * 0.16, 0.30, 1.5), m=sp.CHR()) for i in range(10)], "werkbank")
H.put(werk, 2.0, -5.6, 0)
vat_ = join([lathe([(0, 0), (0.28, 0), (0.29, 0.02), (0.285, 0.28), (0.297, 0.30), (0.285, 0.32), (0.285, 0.57), (0.297, 0.59), (0.285, 0.61), (0.285, 0.86), (0.29, 0.88), (0.28, 0.88), (0.27, 0.86), (0, 0.86)], 20, VRF("3a5a70"))], "olievat")
for x, z in ((11.9, -5.5), (12.5, -5.3), (0.6, 0.6), (0.5, -0.1), (12.0, 5.4), (0.5, 5.4)):
    H.put(vat_, x, z, x, h=0.9)
# cargo hold: crates, barrels, a net
R = sp.rnd(8)
def kist(w, d, h, seed=0):
    r = sp.rnd(seed)
    p = [box((w - 0.05, d - 0.05, h - 0.04), (0, 0, h / 2), m=sp.HOUT())]
    n = int(h / 0.2)
    for i in range(n):
        z = (i + 0.5) * h / n
        for s in (-1, 1):
            p += [box((w, 0.022, h / n - 0.018), (0, s * d / 2, z), m=sp.HOUT()), box((0.022, d, h / n - 0.018), (s * w / 2, 0, z), m=sp.HOUT())]
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.append(box((0.10, 0.10, h + 0.01), (sx * (w / 2 - 0.03), sy * (d / 2 - 0.03), h / 2), m=sp.HOUTL()))
    p.append(box((w, d, 0.03), (0, 0, h), m=sp.HOUTL()))
    return join(p, "kist")


k1, k2, k3 = kist(1.3, 1.1, 1.15, 1), kist(1.0, 1.0, 0.95, 2), kist(1.9, 1.1, 1.3, 3)
for x, z, r, k in ((15.2, 2.4, 0.05, k3), (15.0, 4.0, 0, k1), (15.1, 5.8, 0.1, k3), (17.6, 6.2, 0, k1), (19.4, 6.2, 0.05, k3), (18.6, 3.6, 0.1, k1), (21.2, 3.3, -0.1, k3), (22.8, 6.2, 0, k2), (24.4, 4.6, 0.3, k2), (27.0, 2.2, 0, k3), (28.9, 2.2, 0.1, k1), (27.8, 6.3, 0, k1)):
    H.put(k, x, z, r)
for x, z, r, y, k in ((15.2, 2.4, 0.2, 1.33, k2), (15.1, 5.8, -0.1, 1.33, k1), (19.6, 6.2, 0.2, 1.33, k2), (21.0, 3.3, 0.1, 1.33, k1), (27.2, 2.2, 0.15, 1.33, k2)):
    H.put(k, x, z, r, y=y, col=False)
for x, z in ((25.6, 6.5), (26.2, 6.4), (25.9, 5.9)):
    H.put(vat_, x, z, x * 3, h=0.9)
H.put(bz[1], 19.0, 1.5, 0, y=3.5, col=False)
H.put(bz[2], 25.0, 1.5, 0, y=3.5, col=False)
# laundry and store
wm = join([box((0.75, 0.7, 1.0), (0, 0, 0.5), bv=0.02, m=sp.WIT()), cyl(0.25, 0.04, (0, -0.36, 0.52), "y", seg=28, m=sp.CHR()), cyl(0.20, 0.05, (0, -0.365, 0.52), "y", seg=28, m=m_("deurglas", "1a2226", 0.06)), box((0.70, 0.02, 0.14), (0, -0.355, 0.90), m=sp.GRIJS())], "wasmachine")
for i in range(5):
    H.put(wm, 14.9 + i * 0.85, -6.6, 0)
H.put(sp.kast(1.4, 1.9, 0.5, 3, sp.WIT()), 21.7, -5.4, -P / 2)
H.put(sp.doos((0.6, 0.45, 0.4), 2), 21.5, -3.6, 1.4)
H.put(sp.doos((0.5, 0.4, 0.35), 4), 21.5, -2.9, 0.2)
H.put(sp.soft((1.0, 0.8, 0.45), (0, 0, 0.2), m_("laken", "d5d8d4", 0.95, tex="fabric", uv=5), 0.8, 0.05, 7, 0.06), 15.2, -3.4, 0.4, h=0.4)
# pump room
pomp = join([box((1.6, 0.9, 0.18), (0, 0, 0.09), bv=0.01, m=sp.GRIJS()), cyl(0.36, 0.7, (-0.35, 0, 0.62), "x", seg=26, bv=0.03, m=VRF("3f5f78")), cyl(0.44, 0.24, (0.35, 0, 0.62), "x", seg=30, bv=0.03, m=VRF("7a3a2c")), sp.pipe([(0.35, 0, 1.0), (0.35, 0, 2.5)], 0.13, VRF("7a3a2c"), 14, sm=False), sp.pipe([(0.45, 0, 0.62), (1.1, 0, 0.62), (1.1, 0, 0.0)], 0.13, VRF("7a3a2c"), 14)] + [box((0.72, 0.02, 0.04), (-0.35, 0.36 * math.cos(a), 0.62 + 0.36 * math.sin(a)), (a, 0, 0), m=sp.GRIJS()) for a in np.linspace(0, 6.0, 12)], "pomp")
H.put(pomp, 24.4, -5.6, 0, h=1.1)
H.put(pomp, 27.6, -5.4, 0, h=1.1)
H.put(kst, 22.5, -3.4, P / 2)
H.put(bz[0], 26.0, -6.9, 0, y=2.45, col=False)
# corridor pipes
for i, (x, y) in enumerate(((17.2, 2.33), (23.2, 2.33), (27.0, 2.33))):
    H.put(bz[i], x, -0.6, 0, y=y, col=False)
for i, x in enumerate((38.2, 44.2, 49.0)):
    H.put(bz[(i + 1) % 3], x, -0.6, 0, y=Y1 + 2.33, col=False)
for x0, y0, dy in ((30.15, 0, Y1), (52.15, Y1, Y2 - Y1)):
    H.put(treden(4.85, dy, 2.1), x0, 0, 0, y=y0, col=False)
H.put(treden(4.15, Y3 - Y2, 1.8), 73.85, 5.45, 0, y=Y2, col=False)
# galley
H.put(fornuis(), 37.6, 6.6, P, h=0.95)
H.put(sp.kast(1.2, 1.95, 0.6, 2, sp.CHR()), 42.6, 2.2, -P / 2)
H.put(join([box((1.8, 0.8, 0.05), (0, 0, 0.88), bv=0.006, m=sp.CHR()), box((1.7, 0.7, 0.03), (0, 0, 0.3), m=sp.CHR())] + [box((0.05, 0.05, 0.86), (x, y, 0.43), m=sp.CHR()) for x in (-0.85, 0.85) for y in (-0.35, 0.35)] + [box((0.4, 0.28, 0.03), (-0.4, 0, 0.92), m=sp.HOUTL()), box((0.02, 0.26, 0.05), (-0.3, 0, 0.945), (0, 1.4, 0.4), m=sp.CHR())], "werktafel"), 39.6, 4.1, 0, h=0.9)
for i in range(3):
    H.put(sp.doos((0.5, 0.4, 0.35), i), 35.6, 2.0 + i * 0.6, P / 2 + 0.1 * i)
# mess room
tf = sp.tafel(1.9, 0.75, seed=4)
sl = sp.stoel("5a3a2c")
decimate(sl, 0.42)
for i, (x, z) in enumerate(((45.0, 3.0), (45.2, 5.6), (49.8, 5.7), (50.2, 3.0))):
    H.put(tf, x, z, 0.03 * i)
    for j, (dx, dz, a) in enumerate(((-0.5, 0.72, 0), (0.45, -0.72, P), (0.5, 0.75, 0.2), (-0.45, -0.72, P + 0.3))):
        if (i * 2 + j) % 5 != 1:
            H.put(sl, x + dx, z + dz, a, h=0.8)
H.put(sp.schilderij(1.2, 0.8, 6), 51.97, 4.6, -P / 2, y=Y1 + 1.55, col=False)
bar = join([box((2.6, 0.6, 1.0), (0, 0, 0.5), bv=0.01, m=sp.HOUT()), box((2.7, 0.7, 0.05), (0, 0, 1.02), bv=0.01, m=sp.HOUTL())] + [cyl(0.035, 0.24, (-1.0 + 0.16 * i, 0.12 * (i % 2), 1.17), seg=10, m=m_("fles%d" % (i % 3), ("2c4a24", "5a3414", "a8b8b0")[i % 3], 0.1)) for i in range(8)], "bar")
H.put(bar, 47.6, 6.6, P, h=1.05)
# cabins
b1, b2 = stapelbed(), stapelbed("6a6a48", "3a4a5a", 2)
H.put(b1, 35.75, -5.9, 0, h=1.7)
H.put(b2, 39.8, -5.9, 0, h=1.7)
H.put(kst, 37.8, -6.75, 0)
H.put(b2, 41.15, -5.9, 0, h=1.7)
H.put(b1, 45.2, -5.9, 0, h=1.7)
H.put(sp.tafel(1.0, 0.6, seed=2), 43.2, -6.6, 0)
H.put(sl, 43.3, -5.9, 0.2, h=0.8)
H.put(kst, 45.55, -2.0, -P / 2)
# the captain's cabin
H.put(sp.bed("31405a", hosp=False), 47.0, -5.9, 0, h=0.6)
burt = join([box((1.6, 0.7, 0.05), (0, 0, 0.76), bv=0.006, m=sp.HOUT())] + [box((0.4, 0.62, 0.74), (x, 0.02, 0.37), bv=0.006, m=sp.HOUT()) for x in (-0.58, 0.58)] + [box((0.7, 0.45, 0.006), (0.05, 0, 0.79), (0, 0, 0.12), m=m_("zeekaart", "b8ae8c", 0.9)), box((0.45, 0.32, 0.007), (-0.35, -0.05, 0.795), (0, 0, -0.3), m=m_("zeekaart2", "8fa8a8", 0.9))], "kaartbureau")
H.put(burt, 51.5, -4.6, -P / 2, h=0.8)
H.put(sl, 50.8, -4.6, P / 2 + 2.9, h=0.8)
H.put(sp.kast(1.2, 1.9, 0.4, 0, sp.HOUT()), 49.4, -6.75, 0)
H.put(sp.schilderij(1.0, 0.7, 2), 51.97, -2.4, -P / 2, y=Y1 + 1.5, col=False)
# portholes in the hull
pp = poort()
for x in (16, 19, 22.5, 25.5, 28):
    H.put(pp, x, 6.99, P, y=2.3, col=False)
for x in (36.6, 41.0, 44.6, 47.6, 50.6):
    H.put(pp, x, 6.99, P, y=Y1 + 1.55, col=False)
for x in (37.8, 43.2, 48.2, 50.9):
    H.put(pp, x, -6.99, 0, y=Y1 + 1.75, col=False)

# ---------------------------------------------------------------- the deck
c1, c2, c3 = container("cdek1", "7a3426", "MAERSJ"), container("cdek2", "2f5468", "NOORDZEE"), container("cdek3", "6a7048")
H.put(c1, 62.0, -3.6, 0, h=2.6)
H.put(c2, 62.0, 4.9, 0.0, h=2.6)
H.put(c3, 69.5, 0.6, 0.0, h=2.6)
H.put(c2, 62.2, -3.6, 0.03, y=Y2 + 2.62, col=False)
H.put(lier(), 75.2, -2.0, P / 2, h=0.9)
H.put(sloep(), 69.4, -6.4, 0, y=Y2 + 0.55, h=1.9)
kk = koker()
for x, z, r in ((58.0, -6.2, 0.4), (58.0, 6.2, 2.4), (73.2, 3.6, 1.0), (76.9, -5.6, 2.2)):
    H.put(kk, x, z, r, h=1.7)
H.put(touw(1), 66.4, 2.9, 0, h=0.3)
H.put(touw(3), 75.6, 1.6, 0, h=0.3)
for x, z in ((66.9, 6.3), (67.5, 6.2), (72.4, -3.3), (66.5, -5.7)):
    H.put(vat_, x, z, x * 2, h=0.9)
H.put(k2, 71.5, 5.9, 0.2)
H.put(k1, 66.4, -2.0, 0.1)
bo = boei()
H.put(bo, 57.23, 2.2, P / 2, y=Y2 + 1.4, col=False)
H.put(bo, 77.95, -3.0, -P / 2, y=Y2 + 1.4, col=False)
for x0, x1 in ((57.2, 65.5), (65.5, 73.85), (73.85, 78.0)):
    r = reling(x1 - x0)
    for z in (-6.92, 6.92):
        H.put(r, (x0 + x1) / 2, z, 0, y=Y2, col=False)
H.cols += [57, -7.2, 78, -6.86, 0.9, 57, 6.86, 78, 7.2, 0.9]
# stairs to the bridge: closed at the sides
H.cols += [74.2, 4.34, 78, 4.5, 0.95, 74.2, 6.4, 78, 6.55, 0.95]
H.cols += [77.98, -7, 78.12, 4.4, 3.0]
mast = join([cyl(0.14, 9.0, (0, 0, 4.5), seg=16, r2=0.08, m=sp.m_("reling", "cfd2cc", 0.45)), box((0.08, 3.0, 0.08), (0, 0, 7.0), m=sp.m_("reling", "cfd2cc", 0.45)), box((0.4, 0.5, 0.3), (0, -1.2, 6.8), (0.5, 0, 0), bv=0.02, m=sp.ZW()), box((0.34, 0.02, 0.24), (0, -1.45, 6.68), (0.5, 0, 0), m=LAMPM()), box((0.4, 0.5, 0.3), (0, 1.2, 6.8), (-0.5, 0, 0), bv=0.02, m=sp.ZW()), box((0.34, 0.02, 0.24), (0, 1.45, 6.68), (-0.5, 0, 0), m=LAMPM())], "mast")
H.put(mast, 66.0, 0.6, 0, h=3)
# deckhouse behind you: roof, funnel; the hull outside
H.quad([(40, Y2 + 2.75, 7), (57.15, Y2 + 2.75, 7), (57.15, Y2 + 2.75, -7), (40, Y2 + 2.75, -7)], DEK)
pijp = join([lathe([(1.35, 0), (1.25, 3.6)], 32, VRF("b8bcb4")), lathe([(1.255, 3.0), (1.23, 3.6)], 32, ROOD()), lathe([(1.25, 3.6), (1.22, 4.4), (1.1, 4.4), (1.1, 3.8), (0, 3.8)], 32, sp.ZW())], "pijp")
H.put(pijp, 52.5, 0, 0, y=Y2 + 2.75, col=False)
H.quad([(78.0, Y3 + 3.0, 7), (86.4, Y3 + 3.0, 7), (86.4, Y3 + 3.0, -7), (78.0, Y3 + 3.0, -7)], DEK)

# ---------------------------------------------------------------- the bridge
cs = console(4.0, 3)
H.put(cs, 85.35, -3.6, -P / 2, h=1.0)
H.put(cs, 85.35, 4.2, -P / 2, h=1.0)
zuil = join([box((0.45, 0.35, 1.05), (0, 0.0, 0.52), bv=0.03, m=VRF("5a6a6c")), cyl(0.17, 0.10, (0, 0, 1.10), seg=22, m=sp.m_("messing", "8f7a48", 0.35, 0.8)), sphere(0.15, (0, 0, 1.14), (1, 1, 0.5), 18, 8, m=m_("glas_kompas", "20302c", 0.05))], "zuil")
H.put(zuil, 85.2, 0.3, -P / 2, h=1.1)
sb = stoelb()
H.put(sb, 83.4, -3.4, -P / 2, h=0.8)
H.put(sb, 83.4, 3.9, -P / 2 + 0.6, h=0.8)
H.put(burt, 79.1, -4.4, P / 2, h=0.8)
H.put(kst, 79.6, -6.1, 0)
H.put(sp.plant(1), 78.7, 3.7, 0, h=0.9)

# ---------------------------------------------------------------- signs, lamps
B_ = lambda t, w, bg="1f4a80": sp.bord(t, w, 0.24, bg, "ffffff", 0.13, 0.5)
H.put(B_("MACHINEKAMER", 1.5), 14.17, 0, P / 2, y=2.18, col=False)
H.put(B_("LAADRUIM", 1.1), 24.6, 1.08, P, y=2.2, col=False)
H.put(B_("WASSERIJ", 1.1), 17.6, -1.08, 0, y=2.2, col=False)
H.put(B_("POMPEN", 0.95, "a02820"), 26.0, -1.08, 0, y=2.2, col=False)
H.put(B_("KOMBUIS", 1.0), 39.0, 1.08, P, y=Y1 + 2.18, col=False)
H.put(B_("EETZAAL", 1.0), 47.6, 1.08, P, y=Y1 + 2.18, col=False)
H.put(B_("KAPITEIN", 1.0, "7a5a1c"), 49.0, -1.08, 0, y=Y1 + 2.18, col=False)
H.put(B_("DEK EN BRUG", 1.4, "1f6a44"), 51.97, 0, -P / 2, y=Y1 + 2.2, col=False)
nm = text("ZEEMEEUW", 0.62, 0.02, m_("letters_zwart", "14181c", 0.5), (0, 0, 0), (P / 2, 0, 0))
H.put(nm, 77.96, -1.0, -P / 2, y=Y2 + 2.35, col=False)
kl, warm, cold = kooilamp(), (1.0, 0.80, 0.52), (0.80, 0.95, 1.0)
al = alarm()
for x, z, y, r, e in (
    (3.0, -5.96, 2.7, 0, 40), (10.8, -5.96, 2.7, 0, 40), (3.0, 5.96, 2.7, P, 0), (10.8, 5.96, 2.7, P, 44), (0.04, 0, 2.6, P / 2, 34),
    (16.2, -1.06, 1.95, 0, 11), (21.6, 1.06, 1.95, P, 11), (28.4, -1.06, 1.95, 0, 11),
    (17.0, 6.96, 2.75, P, 26), (22.0, 6.96, 2.75, P, 0), (29.96, 4.6, 2.6, -P / 2, 30),
    (18.4, -6.96, 1.95, 0, 20), (27.0, -6.96, 1.95, 0, 22), (32.6, 1.06, 3.2, P, 12),
    (36.6, 1.06, Y1 + 1.95, P, 9), (41.4, 1.06, Y1 + 1.95, P, 12), (46.0, -1.06, Y1 + 1.95, 0, 0), (50.6, 1.06, Y1 + 1.95, P, 11),
    (54.6, -1.06, 6.2, 0, 10), (57.2, 1.35, Y2 + 2.2, P / 2, 30), (57.2, -5.0, Y2 + 2.2, P / 2, 24), (77.96, 2.6, Y2 + 2.2, -P / 2, 34), (77.96, -5.0, Y2 + 2.0, -P / 2, 26)):
    H.put(kl, x, z, r, y=y, col=False)
    if e:
        dx, dz = math.sin(r) * 0.17, math.cos(r) * 0.17
        H.lamp(x + dx, z + dz, y, (0.07, 0.07), e * 2.6, warm)
on = sp.tl(col=(0.92, 1.0, 0.98))
for x, z, y, e in ((39.4, 4.0, Y1 + 2.45, 30), (47.4, 4.0, Y1 + 2.45, 30), (82.0, -3.2, Y3 + 2.55, 17), (82.0, 3.4, Y3 + 2.55, 17)):
    H.put(on, x, z, 0, y=y, col=False)
    H.lamp(x, z, y - 0.075, (1.18, 0.25), e, cold)
for x, z, c, e in ((37.8, -4.4, warm, 7), (43.2, -4.4, warm, 0), (49.6, -4.2, warm, 10)):
    if e:
        H.put(join([cyl(0.09, 0.03, (0, 0, -0.015), seg=20, m=sp.GRIJS()), sphere(0.08, (0, 0, -0.05), (1, 1, 0.6), 16, 8, m=LAMPM())], "plafonniere"), x, z, 0, y=Y1 + 2.35, col=False)
        H.lamp(x, z, Y1 + 2.18, (0.08, 0.08), e * 2.6, c)
for s in (-1, 1):  # floodlights on the mast
    H.lamp(66.0, 0.6 - s * 1.45, Y2 + 6.6, (0.3, 0.3), 1500, (1.0, 0.88, 0.66), down=-0.55 * s, ry=0)
for x in (84.9,):  # glow of the screens
    for z in (-3.6, 4.2):
        H.lamp(x, z, Y3 + 1.2, (0.25, 3.4), 3, (0.35, 0.9, 0.8), down=P / 2, ry=P / 2)
RD = (1.0, 0.075, 0.04)
for x, z, r, y, e in ((7.0, -5.97, 0, 2.9, 60), (13.96, 1.6, -P / 2, 2.9, 50), (18.8, 1.07, P, 2.0, 16), (25.8, 1.07, P, 2.0, 16), (24.0, 6.97, P, 2.9, 50), (15.6, -6.97, 0, 2.1, 26), (23.6, -6.97, 0, 2.1, 26), (33.6, -1.07, 0, 3.9, 20),
        (39.0, -1.07, 0, Y1 + 2.0, 16), (45.0, 1.07, P, Y1 + 2.0, 16), (41.4, 6.97, P, Y1 + 2.1, 26), (51.0, 6.97, P, Y1 + 2.1, 26), (40.0, -6.97, 0, Y1 + 2.1, 16), (44.0, -6.97, 0, Y1 + 2.1, 16), (47.6, -6.97, 0, Y1 + 2.1, 16), (55.6, 1.07, P, 6.9, 18), (57.18, -1.3, P / 2, Y2 + 2.3, 50), (77.95, 4.0, -P / 2, Y2 + 2.0, 40), (78.17, -4.8, P / 2, Y3 + 2.2, 20)):
    H.put(al, x, z, r, y=y, col=False)
    dx, dz = math.sin(r) * 0.17, math.cos(r) * 0.17
    H.lamp(x + dx, z + dz, y, (0.10, 0.10), e, RD, group=1)
H.spots = dict(start=[1.4, 1.2, -P / 2], klep=[[3.4, 5.72], [16.6, 6.72], [28.6, -6.72]], deur=[35.07, 0], bijl=[13.0, 2.2], geweer=[37.8, -6.2], hagel=[[21.3, -3.3], [43.3, -6.4], [39.8, 4.0], [47.0, 6.4]],
    ehbo=[[17.0, -3.4], [42.5, 3.4], [58.4, -4.9]], kapitein=[49.6, -4.0], brug=[78.07, 5.45], stuur=[84.75, 0.3], henk=[82.6, 2.0], y=[Y1, Y2, Y3])
if os.environ.get("TEL"):
    T = {}
    for o in H.props:
        a = T.setdefault(o.name.split(".")[0], [0, 0])
        a[0] += len(o.data.polygons)
        a[1] += 1
    print("SOM", sum(a[0] for a in T.values()))
    for k, v in sorted(T.items(), key=lambda q: -q[1][0])[:22]:
        print(k, *v)
    sys.exit()
if __name__ == "__main__":
    Q = os.environ.get("QUICK")
    H.build(res=640 if Q else 1792, spp=10 if Q else 48, skyE=float(os.environ.get("SKY", 0.20)), sky=(0.45, 0.62, 0.85),
        show=[((1.2, 1.65, 0.3), (12, 1.4, 0.2), 85), ((15, 1.6, 0), (30, 1.4, 0), 80), ((29.0, 1.65, 4.4), (16, 1.2, 4.6), 80), ((29.4, 1.65, -2.2), (23, 1.0, -6), 80), ((30.4, 1.7, 0), (35, 3.9, 0), 75),
            ((42.6, Y1 + 1.6, 2.0), (36, Y1 + 0.9, 6.0), 80), ((43.6, Y1 + 1.6, 1.8), (51, Y1 + 0.9, 6), 80), ((46.4, Y1 + 1.6, -1.8), (51, Y1 + 0.8, -5.6), 80), ((57.4, Y2 + 1.65, 0.4), (72, Y2 + 1.4, 1.0), 80), ((66.8, Y2 + 1.7, 3.6), (78, Y2 + 2.0, 1.0), 80), ((78.6, Y3 + 1.65, 0.6), (90, Y3 + 1.1, 0.2), 80)] if SHOW else None)
