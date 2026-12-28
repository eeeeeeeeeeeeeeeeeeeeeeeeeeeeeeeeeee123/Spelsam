"""Level 9: the laboratory on the island. Cells, a workshop, a growing room full of tanks and the big hall
where patient zero is kept. White lamps are one set of lights, the green glow of the tanks another."""
from bouw import *
import spul as sp
import sys

SHOW = os.environ.get("SHOW")
reset()
P = math.pi
m_ = sp.m_
LINO = mat("lino", hexc("d3dbdc"), 1.0, tex="z_lino", uv=0.4167)
STUC = mat("stuc", hexc("e2e6e4"), 1.0, tex="z_stuc", uv=0.5)
TEG = mat("tegel", (1, 1, 1), 1.0, tex="z_tegel", uv=0.8333)
PLA = mat("plafond", (1, 1, 1), 1.0, tex="z_plafond", uv=0.4167)
STA = mat("staalwand", hexc("aab4b4"), 1.0, tex="z_staal", uv=0.333)
BET = mat("beton", (0.70, 0.71, 0.70), 0.85, tex="concrete", uv=0.33)
VLO = mat("betonvloer", (0.50, 0.52, 0.53), 0.7, tex="concrete", uv=0.42)
GRA = mat("grijsgroen", hexc("6f8a86"), 1.0, tex="z_stuc", uv=0.5)
KOZ = mat("kozijn", hexc("8a979a"), 0.4)
PLI = mat("plint", hexc("4c5a5c"), 0.5)
GEEL = m_("geelstaal", "c8a020", 0.5)

H = Huis("z_level9")
k = dict(floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.05, GRA))
H.room("sluis", -2.5, 26.15, 2.5, 32, 2.6, floor=sp.mat("dekplaat", hexc("8a8f8e"), 1.0, tex="z_dek", uv=0.5), wall=STA, ceil=STA)
H.room("gang", -1.5, 8.15, 1.5, 26, 2.8, **k)
H.room("cgang", -7.0, 17.15, -1.65, 26, 2.8, floor=LINO, wall=STA, ceil=PLA)
for i, (a, b) in enumerate(((17.15, 19.95), (20.1, 22.95), (23.1, 26))):
    H.room(f"cel{i}", -12.0, a, -7.15, b, 2.6, floor=TEG, wall=TEG, ceil=PLA)
H.room("werk", -12.0, 8.15, -1.65, 17.0, 3.0, floor=VLO, wall=BET, ceil=BET)
H.room("controle", 1.65, 17.15, 12.5, 26, 2.8, **k)
H.room("kweek", 1.65, 8.15, 12.5, 17.0, 3.6, floor=TEG, wall=STUC, ceil=BET, low=(1.05, GRA))
H.room("hal", -14, -18, 14, 8.0, 7.2, floor=VLO, wall=BET, ceil=BET, low=(1.2, STA))
H.room("kern", -5, -27, 5, -18.15, 3.2, floor=TEG, wall=STUC, ceil=PLA, low=(1.05, GRA))
H.door(0, 26.07, "z", 1.6, 2.1, KOZ)
for z, w in ((21.5, 1.3),):
    H.door(-1.57, z, "x", w, 2.1, KOZ)
for z in (18.55, 21.5, 24.55):
    H.door(-7.07, z, "x", 1.2, 2.1, KOZ)
H.door(-1.57, 12.6, "x", 1.4, 2.1, KOZ)
H.door(1.57, 21.5, "x", 1.3, 2.1, KOZ)
H.door(1.57, 12.6, "x", 1.4, 2.1, KOZ)
H.door(0, 8.07, "z", 2.4, 2.1, KOZ)
H.door(0, -18.07, "z", 1.8, 2.1, KOZ)
H.window(1.57, 24.4, "x", 1.8, 1.0, 1.1, frame=KOZ, glass=mat("raamglas", hexc("3c4c50"), 0.05))
H.window(1.57, 15.3, "x", 2.2, 0.9, 1.2, frame=KOZ, glass=mat("raamglas_groen", hexc("16392a"), 0.05, emit=(0.02, 0.16, 0.08, 1.0)))

# hazard lines in front of the hall, a circle on the floor
def streep(x0, z0, x1, z1, n):
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        H.quad([(a, 0.005, z1), (b, 0.005, z1), (b, 0.005, z0), (a, 0.005, z0)], (GEEL, sp.ZW())[i % 2])


streep(-1.5, 8.5, 1.5, 8.75, 12)
streep(-1.5, 7.2, 1.5, 7.45, 12)
# pillars in the hall
PIL = [(-4.8, -9.2), (4.8, -9.2), (-4.8, -0.8), (4.8, -0.8)]
for x, z in PIL:
    H.slab(x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0, 7.2, BET, top=False, col=3.0)
    for h in (0.45, 0.75):
        H.props.append(box((1.06, 1.06, 0.14), (x, -z, h), bv=0.01, m=GEEL))
# a gallery along the back wall and the sides (you cannot get there)
H.slab(-14, -18, 14, -16.6, 4.0, 4.2, mat("dekplaat", hexc("8a8f8e"), 1.0, tex="z_dek", uv=0.5), bottom=True)
for x in (-14, 12.6):
    H.slab(x, -16.6, x + 1.4, 8, 4.0, 4.2, mat("dekplaat", hexc("8a8f8e"), 1.0, tex="z_dek", uv=0.5), bottom=True)


def reling(l):
    p = [cyl(0.022, l, (0, 0, z), "x", seg=8, m=GEEL) for z in (0.55, 1.05)]
    n = int(l / 1.6) + 1
    return join(p + [cyl(0.02, 1.05, (-l / 2 + l * i / n, 0, 0.525), seg=8, m=GEEL) for i in range(n + 1)], "reling")


H.put(reling(25.2), 0, -16.62, 0, y=4.2, col=False)
for s in (-1, 1):
    H.put(reling(24.6), s * 12.62, -4.3, P / 2, y=4.2, col=False)


# ---------------------------------------------------------------- furniture of a laboratory
def labtafel(seed=0, w=2.4):
    R = sp.rnd(seed)
    W, C, Z = sp.WIT(), sp.CHR(), sp.ZW()
    p = [box((w, 0.8, 0.05), (0, 0, 0.90), bv=0.006, m=Z), box((w - 0.1, 0.65, 0.84), (0, 0.03, 0.44), bv=0.01, m=W)]
    for i in range(int(w / 0.6)):
        x = -w / 2 + 0.33 + i * 0.6
        p += [box((0.55, 0.012, 0.36), (x, -0.30, 0.65), m=W), box((0.20, 0.02, 0.02), (x, -0.315, 0.76), m=C)]
    x = -w / 2 + 0.22
    while x < w / 2 - 0.2:
        t = int(R.integers(5))
        if t == 0:  # microscope
            p += [box((0.16, 0.22, 0.03), (x, 0, 0.94), bv=0.006, m=W), box((0.05, 0.05, 0.30), (x, 0.08, 1.08), bv=0.01, m=W), cyl(0.028, 0.22, (x, -0.03, 1.16), rot=(-0.4, 0, 0), seg=12, m=Z), box((0.10, 0.10, 0.012), (x, -0.02, 1.02), m=Z), cyl(0.02, 0.05, (x, -0.02, 1.05), seg=10, m=C)]
            x += 0.32
        elif t in (1, 2):  # flasks with coloured stuff
            c = ("3a8a5a", "a8321c", "c8a020", "7a4aa8")[int(R.integers(4))]
            m = mat("kolf_" + c, hexc(c), 0.08)
            q = R.uniform(0.8, 1.2)
            p.append(lathe([(0, 0), (0.06 * q, 0), (0.062 * q, 0.01), (0.02, 0.11 * q), (0.02, 0.16 * q)], 16, m, loc=(x, R.uniform(-0.2, 0.15), 0.925)))
            x += 0.18
        elif t == 3:  # rack with tubes
            p.append(box((0.26, 0.08, 0.05), (x + 0.05, 0.05, 0.98), m=W))
            for i in range(6):
                c = ("7a1410", "3a8a5a", "c8a020")[int(R.integers(3))]
                p.append(cyl(0.012, 0.12, (x - 0.05 + i * 0.04, 0.05, 1.0), seg=8, m=mat("buisje_" + c, hexc(c), 0.1)))
            x += 0.36
        else:  # centrifuge
            p += [box((0.32, 0.34, 0.20), (x + 0.06, 0.05, 1.03), bv=0.03, m=W), cyl(0.12, 0.03, (x + 0.06, 0.05, 1.14), seg=20, m=Z)]
            x += 0.45
    return join(p, "labtafel")


def serverkast(seed=0):
    R = sp.rnd(seed)
    p = [box((0.7, 0.8, 2.0), (0, 0, 1.0), bv=0.01, m=sp.ZW())]
    for i in range(11):
        z = 0.22 + i * 0.16
        p.append(box((0.60, 0.02, 0.13), (0, -0.40, z), bv=0.004, m=sp.GRIJS()))
        for j in range(5):
            k_ = int(R.integers(4))
            if k_ < 3:
                c = ((0.1, 1, 0.3), (0.1, 0.5, 1), (1, 0.5, 0.1))[k_]
                p.append(box((0.018, 0.008, 0.012), (-0.22 + j * 0.06, -0.415, z + 0.03), m=mat("lamp_led%d" % k_, c, 0.4, emit=(*c, 2.5))))
    return join(p, "serverkast")


def tank():
    """growing tank: base, lid and pipes; glass and water are added in the game"""
    G_ = sp.VERF("59646a")
    p = [cyl(0.62, 0.45, (0, 0, 0.225), seg=32, bv=0.02, m=G_), cyl(0.60, 0.35, (0, 0, 2.80), seg=32, bv=0.02, m=G_), sp.pipe([(0, 0, 2.95), (0.05, 0.1, 3.2), (0, 0.3, 3.6)], 0.09, sp.VERF("3f5a6a"), 12), box((0.28, 0.10, 0.26), (0, -0.62, 0.30), bv=0.01, m=sp.ZW()), box((0.22, 0.01, 0.12), (0, -0.675, 0.34), m=mat("scherm_tank", (0.02, 0.1, 0.05), 0.3, emit=(0.05, 0.5, 0.2, 1.5)))]
    p += [cyl(0.02, 2.2, (0.60 * math.cos(a), 0.60 * math.sin(a), 1.55), seg=8, m=sp.CHR()) for a in (0.4, 2.0, 3.6, 5.2)]
    p.append(cyl(0.50, 0.02, (0, 0, 0.46), seg=28, m=mat("lamp_tank", (0.3, 1, 0.5), 0.3, emit=(0.25, 1.0, 0.45, 3.0))))
    return join(p, "tank")


def bureau2(n=3):
    """control desk with screens"""
    p = [box((n * 1.0, 0.85, 0.05), (0, 0, 0.76), bv=0.008, m=sp.WIT()), box((n * 1.0 - 0.1, 0.05, 0.7), (0, 0.35, 0.38), m=sp.GRIJS())]
    p += [box((0.05, 0.8, 0.74), (s * (n / 2 - 0.04), 0, 0.37), m=sp.WIT()) for s in (-1, 1)]
    e = ((0.10, 0.16, 0.18), (0.03, 0.18, 0.08), (0.16, 0.05, 0.04), (0.08, 0.12, 0.2))
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.98
        p += [box((0.80, 0.04, 0.48), (x, 0.18, 1.14), bv=0.01, m=sp.ZW()), box((0.74, 0.006, 0.42), (x, 0.158, 1.14), m=mat("scherm_c%d" % (i % 4), (0.05, 0.05, 0.05), 0.2, emit=(*e[i % 4], 1.4))), box((0.12, 0.10, 0.18), (x, 0.2, 0.85), m=sp.ZW()), box((0.42, 0.15, 0.02), (x, -0.18, 0.795), m=sp.ZW())]
    return join(p, "bureau2")


def stroompaneel():
    """main switch: a big grey cabinet with a red handle"""
    p = [box((1.4, 0.30, 2.0), (0, 0, 1.05), bv=0.015, m=sp.VERF("7d8a86")), box((0.60, 0.02, 1.7), (0.35, -0.16, 1.05), bv=0.008, m=sp.VERF("8d9a96"))]
    q = []
    sp.wijzers(q, 0.6, 1.55, 3, 2)
    p += [place(o, (-0.35, 0.03, 0)) for o in q]
    p += [box((0.08, 0.05, 0.5), (-0.35, -0.17, 0.95), m=sp.ZW()), cyl(0.03, 0.22, (-0.35, -0.24, 1.12), "x", seg=12, m=m_("rood", "a81c14", 0.35)), box((0.5, 0.004, 0.14), (0.35, -0.172, 1.72), m=GEEL), text("STROOM", 0.10, 0.003, sp.ZW(), (0.35, -0.176, 1.69), (P / 2, 0, 0))]
    return join(p, "stroompaneel")


lt = [labtafel(i) for i in range(4)]
sv = [serverkast(i) for i in range(3)]
tk = tank()
# airlock: rails with white suits, a grating, warning sign
pak = join([sp.pipe([(0, 0, 1.95), (0, 0, 1.75)], 0.008, sp.CHR()), sp.soft((0.55, 0.22, 0.75), (0, 0, 1.35), m_("beschermpak", "c8cc58", 0.6), 0.6, 0.05, 2, 0.04), sp.soft((0.44, 0.20, 0.85), (0, 0, 0.62), m_("beschermpak", "c8cc58", 0.6), 0.6, 0.05, 3, 0.04), sphere(0.15, (0, 0, 1.78), seg=16, rings=10, m=m_("beschermpak", "c8cc58", 0.6)), box((0.18, 0.02, 0.10), (0, -0.14, 1.80), m=m_("deurglas", "1a2226", 0.06))], "pak")
for i in range(4):
    H.put(pak, -2.25, 27.4 + i * 0.75, P / 2, h=1.8)
H.put(sp.kast(1.6, 1.95, 0.45, 3, sp.GRIJS()), 2.2, 28.6, -P / 2)
bz = [sp.buizen(5.6, 5, i, cols=("8f9c94", "c8a020", "3f5a6a", "b0a890")) for i in range(3)]
H.put(bz[0], -2.42, 29.2, P / 2, y=2.55, col=False)
# corridor
H.put(sp.leuning(4.0), 1.47, 10.2, -P / 2, y=0.95, col=False)
for i, z in enumerate((11.0, 16.8, 22.6)):
    H.put(bz[i], -1.42, z, P / 2, y=2.75, col=False)
H.put(sp.doos((0.6, 0.45, 0.4), 6), 1.1, 24.0, 0.3)
br = join([box((0.62, 1.95, 0.04), (0, 0, 0.72), bv=0.01, m=sp.CHR()), sp.soft((0.60, 1.90, 0.10), (0, 0, 0.79), sp.ZW(), 0.5, 0.045)] + [sp.pipe([(s * 0.26, y, 0.10), (s * 0.26, -y * 0.55, 0.70)], 0.014, sp.CHR(), sm=False) for y in (-0.7, 0.7) for s in (-1, 1)] + [cyl(0.075, 0.03, (s * 0.27, y, 0.075), "x", seg=14, m=sp.RUB()) for y in (-0.7, 0.7) for s in (-1, 1)] + [box((0.72, 0.06, 0.012), (0, y, 0.85), m=m_("riem", "5a3a24", 0.7)) for y in (-0.5, 0.0, 0.5)], "brancard")
H.put(br, 1.1, 18.2, 0.06, h=0.9)
# cells
for i, z in enumerate((18.55, 21.5, 24.55)):
    H.put(sp.bed(("8a8f86", "7d8a94", "8a7d70")[i], messy=i % 2, hosp=False), -11.4, z - 0.25, 0, h=0.6)
    H.put(join([box((0.5, 0.45, 0.42), (0, 0, 0.21), bv=0.03, m=sp.CHR()), cyl(0.17, 0.04, (0, -0.02, 0.43), seg=24, m=sp.CHR())], "wc"), -8.0, z + (0.95 if i < 2 else 1.05), P, h=0.45)
    H.put(sp.bord(f"CEL {i + 1}", 0.7, 0.22, "3a3f44", "e8e4d8", 0.12, 0.3), -6.98, z, P / 2, y=2.32, col=False)
H.put(sv[1], -2.1, 25.4, -P / 2)
H.put(sp.stoel("4a5a68"), -4.0, 18.2, 2.0, h=0.8)
# workshop with the flame thrower on the bench
bank = join([box((2.8, 0.75, 0.07), (0, 0, 0.88), bv=0.005, m=sp.HOUT())] + [box((0.07, 0.68, 0.85), (x, 0, 0.42), m=sp.GRIJS()) for x in (-1.3, 0, 1.3)] + [box((2.8, 0.02, 0.9), (0, 0.36, 1.5), m=sp.GRIJS())] + [box((0.03, 0.02, 0.22 + 0.06 * (i % 3)), (-1.2 + i * 0.17, 0.34, 1.55), m=(sp.CHR(), m_("rood", "a81c14", 0.35))[i % 4 == 0]) for i in range(14)] + [box((0.3, 0.25, 0.16), (1.0, 0.05, 1.0), bv=0.02, m=m_("bankschroef", "2f5a78", 0.4))], "werkbank")
H.put(bank, -6.5, 8.6, P, h=0.9)
H.put(sp.kast(1.4, 1.95, 0.5, 3, sp.VERF("7d8a86")), -11.7, 11.0, P / 2)
H.put(sp.kast(1.4, 1.95, 0.5, 3, sp.VERF("7d8a86")), -11.7, 12.6, P / 2)
vat = join([lathe([(0, 0), (0.28, 0), (0.29, 0.02), (0.285, 0.28), (0.297, 0.30), (0.285, 0.32), (0.285, 0.57), (0.297, 0.59), (0.285, 0.61), (0.285, 0.86), (0.29, 0.88), (0.28, 0.88), (0.27, 0.86), (0, 0.86)], 20, sp.VERF("c8a020")), text("GAS", 0.16, 0.003, sp.ZW(), (0, -0.292, 0.40), (P / 2, 0, 0))], "gasvat")
for x, z in ((-11.5, 16.4), (-10.9, 16.5), (-11.4, 15.8), (-2.2, 16.5)):
    H.put(vat, x, z, x * 2, h=0.9)
gen = join([box((2.2, 1.1, 0.3), (0, 0, 0.15), bv=0.01, m=sp.GRIJS()), box((1.2, 0.95, 0.95), (-0.4, 0, 0.78), bv=0.04, m=sp.VERF("c8a020")), cyl(0.40, 0.7, (0.65, 0, 0.75), "x", seg=28, bv=0.03, m=sp.VERF("4a5a54")), sp.pipe([(-0.7, 0.2, 1.25), (-0.7, 0.2, 2.2), (-0.7, 0.5, 3.0)], 0.07, sp.GRIJS(), 12)], "generator")
H.put(gen, -8.2, 15.9, P, h=1.3)
H.put(sp.doos((0.6, 0.45, 0.4), 3), -4.2, 16.5, 0.2)
H.put(bz[1], -7.0, 8.3, 0, y=2.95, col=False)
# control room
cd = bureau2(4)
H.put(cd, 7.0, 25.2, P, h=0.9)
st = sp.stoel("2c3a44")
H.put(st, 6.0, 24.3, 0.3, h=0.8)
H.put(st, 8.2, 24.2, -0.4, h=0.8)
H.put(stroompaneel(), 12.3, 21.5, -P / 2)
for i in range(4):
    H.put(sv[i % 3], 4.2 + i * 0.75, 17.6, 0)
H.put(sp.kast(1.2, 1.9, 0.4, 0, sp.HOUTL()), 9.4, 17.4, 0)
H.put(lt[1], 6.6, 21.2, 0, h=0.95)
H.put(sp.plant(2), 11.9, 25.4, 0, h=0.9)
# growing room
TK = [(3.4, 9.3), (5.6, 9.3), (7.8, 9.3), (10.0, 9.3), (11.7, 11.5), (11.7, 13.7)]
for x, z in TK:
    H.put(tk, x, z, 0 if z < 10 else -P / 2)
H.put(lt[0], 6.2, 13.4, 0, h=0.95)
H.put(lt[2], 6.2, 16.5, P, h=0.95)
H.put(sv[2], 9.6, 16.5, P)
H.put(sv[0], 10.35, 16.5, P)
H.put(bz[2], 5.6, 8.35, 0, y=3.5, col=False)
# the hall
for i, (x, z) in enumerate(((-13.6, -6), (13.6, -6), (-13.6, 5.6), (13.6, 5.6))):
    H.put(sv[i % 3], x, z, P / 2 if x < 0 else -P / 2)
    H.put(sv[(i + 1) % 3], x, z - 0.75, P / 2 if x < 0 else -P / 2)
H.put(lt[3], -10.2, 7.5, P, h=0.95)
H.put(lt[0], 9.8, 7.5, P, h=0.95)
for x, z in ((-13.2, -15.9), (-12.6, -16.1), (13.3, -15.6), (12.7, -16.1), (13.4, -1.0), (-13.4, -1.4)):
    H.put(vat, x, z, x, h=0.9)
kist = join([box((1.3, 1.0, 0.95), (0, 0, 0.48), bv=0.015, m=sp.VERF("5a6a50"))] + [box((1.34, 0.06, 0.06), (0, y, z), m=sp.GRIJS()) for y in (-0.48, 0.48) for z in (0.06, 0.92)], "kist")
for x, z, r in ((-4.9, -17.3, 0.1), (4.9, -17.3, -0.1), (-6.8, -16.9, 0), (7.2, -16.9, 0.05)):
    H.put(kist, x, z, r)
lb = sp.buizen(13.6, 6, 7, (0.05, 0.14), ("8f9c94", "7a3a2c", "3f5a6a", "c8a020"))
for z in (-13.0, 3.6):
    for x in (-7, 7):
        H.put(lb, x, z, 0, y=7.1, col=False)
H.put(sp.bord("PATIËNT NUL", 3.0, 0.5, "7a1410", "ffffff", 0.32, 0.8), 0, 7.9, P, y=3.2, col=False)
H.put(sp.bord("NIET VOEREN", 1.5, 0.28, "c8a020", "101010", 0.15, 0.4), 0, -17.93, 0, y=2.75, col=False)
# the room with the machine
for s in (-1, 1):
    H.put(lt[1 if s < 0 else 2], s * 4.5, -22.5, -s * P / 2, h=0.95)
    H.put(sv[1], s * 4.4, -26.4, -s * P / 2)
H.put(st, 2.0, -21.0, 0.8, h=0.8)
for i, (x, z, r) in enumerate(((0, 20, 1.2), (0.2, 14, 1.2), (-9, 21.5, 1.1), (-9, 24.5, 1.0), (6, 19.4, 1.4), (7, 15, 1.3), (0, 4, 2.2), (-9, -4, 2.0), (8, -14, 1.9), (0, -21, 1.5))):
    H.put(sp.rommel(i + 40, 9, r), x, z, i, y=0.004, col=False)
B_ = lambda t, w, bg="1f4a80", e=0.5: sp.bord(t, w, 0.24, bg, "ffffff", 0.13, e)
H.put(B_("CELLEN", 0.95, "a02820"), -1.47, 21.5, P / 2, y=2.33, col=False)
H.put(B_("WERKPLAATS", 1.3), -1.47, 12.6, P / 2, y=2.33, col=False)
H.put(B_("CONTROLE", 1.15), 1.47, 21.5, -P / 2, y=2.33, col=False)
H.put(B_("KWEEKKAMER", 1.35, "1f6a44"), 1.47, 12.6, -P / 2, y=2.33, col=False)
H.put(B_("HAL 0 - GEVAAR", 1.8, "a02820", 1.0), 0, 8.17, 0, y=2.56, col=False)
D = sp.deur(col="8fa0a4", glass=True)
for x, z, r in ((-1.65, 22.15, P / 2 + 1.7), (1.65, 20.85, -P / 2 + 1.7 + 0.1), (1.65, 11.9, -P / 2 + 1.6)):
    o = copy(D)
    place(o, (x, -z, 0), (0, 0, r))
    H.props.append(o)

# ---------------------------------------------------------------- lamps
on = sp.tl(col=(0.92, 1.0, 0.98))
cold = (0.86, 0.98, 1.0)
for x, z, y, r, e in ((0, 29.2, 2.6, 0, 26), (0, 24.0, 2.8, P / 2, 26), (0, 18.6, 2.8, P / 2, 0), (0, 14.6, 2.8, P / 2, 26), (0, 10.0, 2.8, P / 2, 22), (-4.4, 23.4, 2.8, 0, 26), (-4.4, 19.0, 2.8, 0, 22),
        (-9.8, 18.5, 2.6, 0, 10), (-9.8, 21.5, 2.6, 0, 10), (-9.8, 24.5, 2.6, 0, 10), (-9.2, 12.4, 3.0, 0, 34), (-4.2, 12.4, 3.0, 0, 34), (4.4, 22.0, 2.8, 0, 32), (9.6, 22.0, 2.8, 0, 32), (4.6, 12.0, 3.6, 0, 20), (9.0, 12.0, 3.6, 0, 20),
        (-2.6, -22.6, 3.2, 0, 34), (2.6, -22.6, 3.2, 0, 34)):
    H.put(on, x, z, r, y=y, col=False)
    if e:
        H.lamp(x, z, y - 0.075, (1.18, 0.25), e, cold, ry=r)
klok = join([lathe([(0.10, 0.28), (0.16, 0.20), (0.36, 0.0), (0.34, 0.0), (0.14, 0.19)], 28, sp.GRIJS()), cyl(0.30, 0.02, (0, 0, 0.03), seg=26, m=mat("lamp_hal", (0.9, 0.95, 1), 0.3, emit=(0.9, 0.97, 1.0, 8.0))), cyl(0.012, 1.1, (0, 0, 0.8), seg=6, m=sp.ZW())], "klok")
for x, z in ((-9.5, -5), (9.5, -5), (-3.6, -14.2), (3.6, -14.2), (-3.6, 4.6), (3.6, 4.6)):
    H.put(klok, x, z, 0, y=5.5, col=False)
    H.lamp(x, z, 5.5, (0.6, 0.6), 190, cold)
GR = (0.30, 1.0, 0.50)
for x, z in TK:
    H.lamp(x, z + (0.75 if z < 10 else 0), 1.4, (0.12, 0.12), 26, GR, group=1)
    if z > 10:
        H.lights[-1]["x"] = x - 0.75
for a in range(4):  # the big tank in the hall
    H.lamp(2.1 * math.cos(a * P / 2 + 0.8), -5 + 2.1 * math.sin(a * P / 2 + 0.8), 2.4, (0.12, 0.12), 110, GR, group=1)
for x, z, y in ((0, 31.7, 2.3), (0, 25.6, 2.6), (0, 8.6, 2.6), (-11.7, 14.2, 2.4), (12.2, 21.5, 2.4), (0, -26.6, 2.6)):  # emergency exits
    H.lamp(x, z, y, (0.12, 0.12), 8, GR, group=1)
for x, z, r in ((0, 26.0, P), (0, 8.17, 0)):
    H.put(sp.bord("UIT >", 0.5, 0.18, "0f6a34", "e8ffe8", 0.10, 2.0), x + 0.95, z, r, y=2.6, col=False)
H.spots = dict(start=[0, 30.6, 0], monster=[6.2, 14.15], stroom=[11.55, 21.5], cel=[[-7.07, 18.55], [-7.07, 21.5], [-7.07, 24.55]], vlam=[-6.5, 9.0], tanks=[[x, z] for x, z in TK], deur=[0, 8.07], tank=[0, -5.0], kern=[0, -18.07], machine=[0, -26.2],
    uv=[[-9.8, -12.9], [9.8, -12.9], [-9.8, 3.0], [9.8, 3.0]], hendel=[[-13.97, -12.9, P / 2], [13.97, -12.9, -P / 2], [-13.97, 3.0, P / 2], [13.97, 3.0, -P / 2]], henk=[1.0, 24.8], gas=[[-2.3, 9.4], [-12.6, -3.5], [12.7, -3.5], [0, 6.4], [0, -16.0]],
    ehbo=[[11.9, 18.0], [-11.4, 9.4], [-13.2, 6.9], [13.2, 6.9]], hagel=[[3.0, 25.4], [-2.4, 14.6]])
H.cols += [-1.75, -6.75, 1.75, -3.25, 2.5]
if os.environ.get("TEL"):
    T = {}
    for o in H.props:
        a = T.setdefault(o.name.split(".")[0], [0, 0])
        a[0] += len(o.data.polygons)
        a[1] += 1
    print("SOM", sum(a[0] for a in T.values()))
    for q, v in sorted(T.items(), key=lambda q: -q[1][0])[:20]:
        print(q, *v)
    sys.exit()
if __name__ == "__main__":
    Q = os.environ.get("QUICK")
    H.build(res=640 if Q else 1792, spp=10 if Q else 48, skyE=0.0)
