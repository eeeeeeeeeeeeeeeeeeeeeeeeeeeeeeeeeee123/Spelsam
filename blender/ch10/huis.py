"""Huize Avondrood after the renovation: bedrooms, day room, nurses' post, kitchen, laundry, loading dock and the hall.
Two sets of light in one bake: group 0 = the day (windows and strip lights), group 1 = the night (small lamps)."""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from bouw import *
import spul as sp

FAST = os.environ.get("FAST")
reset()
P = math.pi
LINO = mat("lino", hexc("e8dcc4"), 0.75, tex="z_lino", uv=0.4167)
HOUTV = mat("houtvloer", hexc("c8a880"), 0.6, tex="wood", uv=0.6, bump=0.3)
BEH = mat("behang", hexc("e8e4d0"), 1.0, tex="z_behang", uv=0.625, bump=0.6)
STUC = mat("stuc", hexc("ece2c8"), 1.0, tex="z_stuc", uv=0.5)
LAM = mat("lambri", hexc("7f9c98"), 0.9, tex="z_stuc", uv=0.5)
LAM2 = mat("lambri2", hexc("b0735a"), 0.9, tex="z_stuc", uv=0.5)
TEG = mat("tegel", (1, 1, 1), 0.6, tex="z_tegel", uv=0.8333)
PLA = mat("plafond", (1, 1, 1), 1.0, tex="z_plafond", uv=0.4167)
PLI = mat("plint", hexc("e0d8c4"), 0.5)
KOZ = mat("kozijn", hexc("e4dcc8"), 0.45)
TAP = mat("tapijt", hexc("5a7a86"), 1.0, tex="fabric", uv=2.0, bump=0.8)
BET = mat("beton", hexc("a8a49a"), 0.9, tex="concrete", uv=0.4)
RUIT = mat("scherm_dag", (0.01, 0.015, 0.03), 0.06, emit=(0.72, 0.86, 1.0, 2.4))
NL = mat("alarm_nacht", (0.9, 0.8, 0.6), 0.5, emit=(1.0, 0.72, 0.40, 3.0))
WIT, CHR, GR, HO, HL, ZW = sp.WIT, sp.CHR, sp.GRIJS, sp.HOUT, sp.HOUTL, sp.ZW

H = Huis("b_huis")
gang = dict(floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM))
kamer = dict(floor=HOUTV, wall=BEH, ceil=PLA, plint=PLI)
dienst = dict(floor=BET, wall=STUC, ceil=PLA, plint=None, low=(1.2, TEG))
H.room("gang", 0, 0, 30, 2.4, 2.6, **gang)
H.room("gang2", 30.15, -23.9, 32.6, 2.4, 2.6, **gang)
H.door(30.07, 1.2, "x", 1.9, 2.2, KOZ)
Z0, N0 = [("12", 0.3), ("14", 4.65), ("16", 21.65)], [("11", 0.3), ("13", 4.65), ("15", 9.0), ("17", 13.35)]
DAG = (0.80, 0.90, 1.0)


def raam(x, z, ax, w, y0, h, side, e=70):
    """window with daylight falling in; side = the way the light goes: n s e w"""
    H.window(x, z, ax, w, y0, h, frame=KOZ, glass=RUIT)
    dx, dz = dict(n=(0, -0.14), s=(0, 0.14), e=(0.14, 0), w=(-0.14, 0))[side]
    ry = dict(n=0, s=P, e=-P / 2, w=P / 2)[side]
    H.lamp(x + dx, z + dz, y0 + h / 2, (w * 0.92, h * 0.92), e, DAG, down=P / 2, ry=ry)


for n, x in Z0:
    H.room(n, x, 2.55, x + 4.2, 7.0, 2.6, **kamer)
    H.door(x + 1.0, 2.47, "z", 1.0, 2.1, KOZ)
    raam(x + 2.4, 7.0, "z", 2.0, 0.85, 1.35, "n")
for n, x in N0:
    H.room(n, x, -4.6, x + 4.2, -0.15, 2.6, **kamer)
    H.door(x + 3.2, -0.07, "z", 1.0, 2.1, KOZ)
    raam(x + 2.1, -4.6, "z", 2.0, 0.85, 1.35, "s")
H.room("zaal", 9.0, 2.55, 21.5, 11.4, 2.95, floor=TAP, wall=BEH, ceil=PLA, plint=PLI, low=(0.95, mat("lambri_hout", hexc("c8a078"), 0.8, tex="wood", uv=0.7, bump=0.4)))
H.door(10.6, 2.47, "z", 1.8, 2.2, KOZ)
H.door(19.6, 2.47, "z", 1.8, 2.2, KOZ)
raam(11.5, 11.4, "z", 2.6, 0.5, 2.0, "n", 130)
raam(18.9, 11.4, "z", 2.6, 0.5, 2.0, "n", 130)
H.door(15.2, 11.4, "z", 2.2, 2.4, KOZ)
H.lamp(15.2, 11.25, 1.3, (2.0, 2.1), 130, DAG, down=P / 2, ry=0)
H.room("bad", 26.0, 2.55, 30.0, 7.0, 2.6, floor=TEG, wall=TEG, ceil=PLA)
H.door(27.0, 2.47, "z", 1.0, 2.1, KOZ)
raam(28.4, 7.0, "z", 1.0, 1.4, 0.8, "n", 24)
H.room("linnen", 17.7, -4.6, 21.5, -0.15, 2.6, floor=LINO, wall=STUC, ceil=PLA)
H.door(20.4, -0.07, "z", 1.2, 2.1, KOZ)
H.room("personeel", 21.65, -4.6, 25.75, -0.15, 2.6, floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM2))
H.door(24.6, -0.07, "z", 1.0, 2.1, KOZ)
raam(23.6, -4.6, "z", 1.6, 0.95, 1.2, "s", 50)
H.room("berging", 25.9, -4.6, 30.0, -0.15, 2.6, floor=LINO, wall=STUC, ceil=PLA)
H.door(28.8, -0.07, "z", 1.2, 2.1, KOZ)
H.room("dienst", 3.0, -12.1, 30.0, -9.7, 2.6, **dienst)
H.door(30.07, -10.9, "x", 1.6, 2.15, KOZ)
for x in (7.5, 14.5, 21.5):
    raam(x, -9.7, "z", 1.8, 1.0, 1.1, "n", 46)
H.room("keuken", 19.0, -18.0, 30.0, -12.25, 2.8, floor=TEG, wall=TEG, ceil=PLA)
H.door(24.5, -12.17, "z", 1.8, 2.15, KOZ)
raam(22.0, -18.0, "z", 2.2, 1.15, 1.1, "s", 70)
raam(27.2, -18.0, "z", 2.2, 1.15, 1.1, "s", 70)
H.room("was", 9.2, -18.0, 18.85, -12.25, 2.8, **dienst)
H.door(14.0, -12.17, "z", 1.8, 2.15, KOZ)
raam(12.0, -18.0, "z", 1.8, 1.3, 0.9, "s", 44)
H.room("laad", 3.0, -18.0, 9.05, -12.25, 3.2, **dienst)
H.door(6.0, -12.17, "z", 1.8, 2.15, KOZ)
H.door(6.0, -18.0, "z", 2.8, 2.6, KOZ)
H.lamp(6.0, -17.8, 1.5, (2.6, 2.4), 110, DAG, down=P / 2, ry=P)
H.room("post", 32.75, -5.4, 37.6, -0.6, 2.6, floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM2))
H.door(32.67, -1.5, "x", 1.0, 2.1, KOZ)
H.window(32.67, -3.7, "x", 2.1, 1.0, 1.15, frame=KOZ, glass=mat("binnenruit", hexc("8fa4a6"), 0.05, alpha=0.25))
raam(37.6, -3.0, "x", 2.0, 0.9, 1.3, "w", 60)
H.room("kantoor", 32.75, -10.4, 37.6, -5.55, 2.6, floor=TAP, wall=BEH, ceil=PLA, plint=PLI)
H.door(32.67, -9.4, "x", 1.0, 2.1, KOZ)
raam(37.6, -8.0, "x", 2.2, 0.85, 1.35, "w")
H.room("behandel", 32.75, -15.4, 37.6, -10.55, 2.6, floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM))
H.door(32.67, -11.7, "x", 1.0, 2.1, KOZ)
raam(37.6, -13.0, "x", 2.0, 0.95, 1.2, "w")
H.room("wacht", 32.75, -20.2, 37.6, -15.55, 2.6, floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM2))
H.door(32.67, -16.7, "x", 1.0, 2.1, KOZ)
raam(37.6, -18.0, "x", 2.0, 0.95, 1.2, "w")
H.room("hal", 25.5, -33.0, 39.5, -24.05, 3.1, floor=TEG, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM))
H.door(31.35, -23.97, "z", 1.9, 2.2, KOZ)
H.door(31.35, -33.0, "z", 2.4, 2.4, KOZ)
H.lamp(31.35, -32.8, 1.3, (2.2, 2.2), 44, DAG, down=P / 2, ry=P)
raam(27.8, -33.0, "z", 3.2, 0.5, 2.0, "s", 48)
raam(36.0, -33.0, "z", 3.2, 0.5, 2.0, "s", 48)
raam(25.5, -28.0, "x", 2.2, 0.8, 1.6, "e", 34)

# ---------------------------------------------------------------- furniture
bed1, bed2, bed3 = sp.bed("8a5a5a"), sp.bed("5a6a80", messy=1), sp.bed("6a7a5a")
nk0, nk1 = sp.nachtkast(0), sp.nachtkast(1)
st1, st2 = sp.stoel("9a4a3a"), sp.stoel("4a6a68")
ft1, ft2, ft3 = sp.fauteuil("7a6238"), sp.fauteuil("8a3a34"), sp.fauteuil("3a5a50")
rol, rl1, rl2 = sp.rolstoel(), sp.rollator("8a1f24"), sp.rollator("1f3f6a")
kst, kst2 = sp.kast(1.0, 1.95, 0.5), sp.kast(1.6, 1.0, 0.45, 3)
wk = sp.kast(1.0, 1.95, 0.45, 2, WIT())
rad, inf, pl = sp.radiator(1.4), sp.infuus(), [sp.plant(i, dead=False) for i in range(3)]


def klok():
    p = [cyl(0.17, 0.035, (0, 0, 0), "y", seg=32, bv=0.006, m=ZW()), cyl(0.150, 0.004, (0, -0.020, 0), "y", seg=32, m=WIT())]
    for i in range(12):
        a = i * P / 6
        p.append(box((0.008, 0.003, 0.026), (0.125 * math.sin(a), -0.024, 0.125 * math.cos(a)), (0, a, 0), m=ZW()))
    p += [box((0.010, 0.003, 0.085), (0.036, -0.026, 0.018), (0, 1.1, 0), m=ZW()), box((0.007, 0.003, 0.12), (-0.015, -0.028, 0.055), (0, -0.25, 0), m=ZW())]
    return join(p, "klok")


def prikbord(seed=0, w=1.2, h=0.8):
    R = sp.rnd(seed)
    p = [box((w, 0.025, h), (0, 0, 0), bv=0.005, m=HL()), box((w - 0.06, 0.010, h - 0.06), (0, -0.012, 0), m=mat("kurk", hexc("b98a58"), 1.0, tex="concrete", uv=3.0))]
    for i in range(9):
        c = ["f2efe4", "f0e08a", "cfe4f0", "f2c8c0"][int(R.integers(4))]
        x, z = -w / 2 + 0.16 + (i % 5) * (w - 0.3) / 4.4, (0.16 if i < 5 else -0.18) + R.uniform(-0.04, 0.04)
        a = R.uniform(-0.12, 0.12)
        p.append(box((0.17, 0.003, 0.23), (x, -0.020, z), (0, a, 0), m=mat("briefje_" + c, hexc(c), 0.9)))
        for k in range(5):
            p.append(box((0.12 * R.uniform(0.5, 1), 0.002, 0.008), (x, -0.023, z + 0.07 - k * 0.032), (0, a, 0), m=mat("inkt", hexc("3a3f4a"), 0.9)))
        p.append(sphere(0.009, (x, -0.026, z + 0.10), seg=8, rings=6, m=mat("punaise", hexc("c0282a"), 0.3)))
    return join(p, "prikbord")


def bureau(w=1.7, scherm=True):
    p = [box((w, 0.78, 0.04), (0, 0, 0.75), bv=0.006, m=HL())] + [box((0.42, 0.66, 0.72), (x, 0.02, 0.36), bv=0.006, m=WIT()) for x in (-w / 2 + 0.24, w / 2 - 0.24)]
    if scherm:
        p += [box((0.60, 0.03, 0.36), (0.15, 0.16, 1.06), bv=0.008, m=ZW()), box((0.56, 0.004, 0.32), (0.15, 0.143, 1.06), m=mat("scherm_pc", (0.02, 0.03, 0.04), 0.3, emit=(0.35, 0.55, 0.8, 0.9))), box((0.05, 0.05, 0.14), (0.15, 0.18, 0.83), m=ZW()), box((0.24, 0.16, 0.012), (0.15, 0.18, 0.776), m=ZW()),
              box((0.42, 0.15, 0.02), (0.15, -0.14, 0.78), bv=0.004, m=ZW())]
    p += [box((0.21, 0.297, 0.03), (-0.5, -0.05, 0.785), (0, 0, 0.2), m=mat("papier", hexc("ece8dc"), 0.9)), cyl(0.035, 0.09, (-0.15, 0.1, 0.815), seg=14, m=mat("mok", hexc("a83a30"), 0.3))]
    return join(p, "bureau")


for i, (n, x) in enumerate(Z0):
    H.put((bed1, bed2, bed3)[i], x + 3.25, 5.0, P, h=0.8)
    H.put((nk0, nk1, nk0)[i], x + 2.35, 6.65, P, y=0, h=0.7)
    H.put(kst, x + 0.5, 6.0, P / 2)
    H.put(rad, x + 1.0, 6.94, P, col=False)
    H.put((ft1, ft2, ft3)[i], x + 0.75, 4.55, P / 2 + 0.3, h=0.9)
    H.put(sp.schilderij(0.7, 0.5, i), x + 0.02, 3.7, P / 2, y=1.55, col=False)
    H.put(sp.schilderij(0.5, 0.4, i + 5), x + 4.18, 3.6, -P / 2, y=1.55, col=False)
for i, (n, x) in enumerate(N0):
    H.put((bed3, bed1, bed2, bed1)[i], x + 0.85, -2.6, 0, h=0.8)
    H.put((nk0, nk1)[i % 2], x + 1.75, -4.25, 0, h=0.7)
    H.put(kst, x + 3.85, -3.6, -P / 2)
    H.put((ft2, ft3)[i % 2], x + 2.7, -3.9, -0.4, h=0.9)
    H.put(sp.schilderij(0.6, 0.45, i + 2), x + 0.02, -1.0, P / 2, y=1.55, col=False)
# corridor
for x, z, r, l in ((3.5, 2.4, 0, 2.2), (7.6, 2.4, 0, 1.8), (15.1, 2.4, 0, 6.2), (24.6, 2.4, 0, 2.6), (5.8, 0.0, P, 3.0), (10.0, 0.0, P, 3.2), (14.6, 0.0, P, 2.6)):
    H.put(sp.leuning(l), x, z, r, y=0.92, col=False)
H.put(rl1, 7.6, 0.42, 0.5, h=0.9)
H.put(rol, 12.9, 1.98, 2.9, h=0.9)
H.put(kst2, 18.6, 0.28, 0, h=1.0)
H.put(pl[0], 0.45, 0.45, 0, h=1.0)
H.put(pl[1], 22.9, 0.42, 0, h=1.0)
H.put(rl2, 26.2, 0.40, -0.7, h=0.9)
H.put(kst2, 31.4, 2.14, P, h=1.0)
H.put(pl[2], 32.2, 2.0, 0, h=1.0)
H.put(ft1, 30.6, -14.2, P / 2, h=0.9)
H.put(ft1, 30.6, -15.3, P / 2, h=0.9)
H.put(pl[1], 30.55, -16.4, 1, h=1.0)
H.put(prikbord(1), 30.17, -4.0, P / 2, y=1.55, col=False)
H.put(prikbord(2), 25.0 - 3.0, 0.02, 0, y=1.55, col=False)
H.put(prikbord(3, 1.0, 0.7), 34.6, -0.62, P, y=1.6, col=False)
H.put(klok(), 30.17, -1.6, P / 2, y=2.05, col=False)
H.put(klok(), 15.2, 2.40, P, y=2.15, col=False)
H.put(klok(), 9.02, 7.0, P / 2, y=2.2, col=False)
for i, (x, z, r) in enumerate(((3.6, 2.38, P), (14.2, 2.38, P), (17.2, 2.38, P), (6.0, 0.02, 0), (11.0, 0.02, 0), (15.5, 0.02, 0), (30.17, -7.4, P / 2), (30.17, -20.0, P / 2), (32.58, -21.6, -P / 2))):
    H.put(sp.schilderij((0.6, 0.8, 0.5)[i % 3], (0.45, 0.55, 0.6)[i % 3], i + 3), x, z, r, y=1.62, col=False)
bn = lambda n: sp.bord(n, 0.20, 0.13, "3a4a42", "f0ead8", 0.10)
for x, n in Z0:
    pass
for n, x in Z0:
    H.put(bn(n), x + 1.65, 2.385, P, y=1.55, col=False)
for n, x in N0:
    H.put(bn(n), x + 2.55, 0.015, 0, y=1.55, col=False)
bd = lambda s, w: sp.bord(s, w, 0.2, "3a4a42", "f0ead8", 0.11)
for s, w, x, z, r, y in (("DAGZAAL", 0.9, 12.0, 2.385, P, 1.7), ("BADKAMER", 0.8, 28.0, 2.385, P, 1.7), ("LINNEN", 0.6, 19.4, 0.015, 0, 1.7), ("PERSONEEL", 0.85, 23.6, 0.015, 0, 1.7), ("BERGING", 0.7, 27.8, 0.015, 0, 1.7),
                         ("ZUSTERPOST", 0.95, 32.58, -0.45, -P / 2, 1.75), ("DIRECTIE", 0.8, 32.58, -8.4, -P / 2, 1.7), ("BEHANDELKAMER", 1.1, 32.58, -12.85, -P / 2, 1.7), ("WACHTKAMER", 0.95, 32.58, -17.8, -P / 2, 1.7),
                         ("KEUKEN", 0.6, 25.8, -12.085, 0, 1.75), ("WASRUIMTE", 0.8, 15.4, -12.085, 0, 1.75), ("EXPEDITIE", 0.8, 7.4, -12.085, 0, 1.75), ("ALLEEN PERSONEEL", 1.1, 30.17, -9.6 + 0.35, P / 2, 1.9)):
    H.put(bd(s, w), x, z, r, y=y, col=False)
# day room: tables, bingo, piano, television
tf = [sp.tafel(1.2, 0.8, cloth="8a2f2a", seed=3), sp.tafel(1.2, 0.8, cloth="e0d8b8", seed=2), sp.tafel(1.4, 0.9, cloth="3f6a5a", seed=1)]
for i, (x, z, r) in enumerate(((11.6, 5.2, 0.1), (15.2, 5.0, 0.0), (18.9, 5.4, -0.1), (11.6, 8.6, 0.05), (18.9, 8.7, -0.08))):
    H.put(tf[i % 3], x, z, r)
    for j, (dx, dz, a) in enumerate(((0, 0.78, 0), (0, -0.78, P), (1.0, 0, P / 2), (-1.0, 0, -P / 2))):
        if (i + j) % 4 == 3:
            continue
        H.put((st1, st2)[i % 2], x + dx * 1.05, z + dz * 1.05, a + (0.25 if (i * 3 + j) % 3 == 0 else -0.1), h=0.8)
tv = join([box((1.45, 0.06, 0.85), (0, 0, 1.45), bv=0.01, m=ZW()), box((1.38, 0.01, 0.78), (0, -0.032, 1.45), m=mat("scherm_tv", (0.02, 0.02, 0.03), 0.2, emit=(0.4, 0.55, 0.75, 0.8))), box((1.5, 0.42, 0.5), (0, 0, 0.25), bv=0.01, m=HL()), box((0.1, 0.05, 0.6), (0, 0.02, 0.8), m=ZW())], "tv")
H.put(tv, 21.2, 7.0, -P / 2, h=0.9)
for x, z, r in ((19.7 + 0.2, 10.5, -0.6 + P), (9.7, 10.6, 2.6 - P / 2 - 1.0 + P), (20.6, 3.3, P + 0.6 + 1.2)):
    H.put(ft2, x, z, r, h=0.9)
piano = join([box((1.45, 0.60, 1.22), (0, 0, 0.61), bv=0.015, m=mat("piano", hexc("3a2014"), 0.18, tex="wood", uv=0.8, bump=0.2)), box((1.40, 0.30, 0.05), (0, -0.42, 0.72), bv=0.01, m=mat("piano", hexc("3a2014"), 0.18, tex="wood", uv=0.8, bump=0.2)),
              box((1.24, 0.14, 0.02), (0, -0.46, 0.755), m=WIT())] + [box((0.018, 0.09, 0.02), (-0.58 + i * 0.048, -0.435, 0.770), m=ZW()) for i in range(25) if i % 7 not in (2, 6)] + [box((0.9, 0.35, 0.06), (0, -0.95, 0.48), bv=0.015, m=mat("piano", hexc("3a2014"), 0.18, tex="wood", uv=0.8, bump=0.2))] + [box((0.05, 0.05, 0.46), (x, y, 0.23), m=HO()) for x in (-0.4, 0.4) for y in (-1.08, -0.82)], "piano")
H.put(piano, 9.42, 8.9 - 2.2, P / 2)
for x in (13.6, 16.8):
    H.put(pl[(int(x)) % 3], x, 11.0, 0, h=1.0)
H.put(sp.schilderij(1.1, 0.75, 6), 14.9, 2.58, 0, y=1.75, col=False)
bingo = join([box((0.7, 0.45, 0.05), (0, 0, 0.92), bv=0.01, m=HO())] + [box((0.04, 0.04, 0.9), (x, y, 0.45), m=HO()) for x in (-0.3, 0.3) for y in (-0.18, 0.18)] + [place(sp.pipe([(0.21 * math.cos(t), 0, 1.22 + 0.21 * math.sin(t)) for t in np.linspace(0, 2 * P, 25)], 0.004, CHR(), 5), (0, 0, 0), (0, 0, a)) for a in np.linspace(0, P, 9)[:-1]]
             + [sphere(0.022, (0.11 * math.cos(i * 2.4) * (i % 3) / 2, 0.11 * math.sin(i * 2.4) * (i % 3) / 2, 1.06 + 0.03 * (i % 4)), seg=10, rings=7, m=mat("bal_" + c, hexc(c), 0.3)) for i, c in enumerate(["c0282a", "e8b020", "2a6ab0", "3a8a4a"] * 5)], "bingo")
H.put(bingo, 15.2, 3.35, 0, h=1.0)
# staff room: coat rack, table, coffee
kap = join([box((1.5, 0.03, 0.14), (0, 0, 1.75), bv=0.006, m=HO())] + [sp.pipe([(x, -0.01, 1.75), (x, -0.09, 1.72), (x, -0.10, 1.78)], 0.008, CHR(), 6) for x in np.linspace(-0.6, 0.6, 5)]
           + [sp.soft((0.40, 0.14, 1.02), (x, -0.13, 1.20), mat("jas_" + c, hexc(c), 0.9, tex="fabric", uv=5), 0.6, 0.035, i, 0.03) for i, (x, c) in enumerate(((-0.6, "3a4a6a"), (0.0, "6a5a40")))], "kapstok")
H.put(kap, 22.6, -0.19, P, col=False)
H.put(tf[1], 23.4, -2.5, 0.0)
for dx, dz, a in ((0, 0.82, 0), (0, -0.82, P), (1.05, 0, P / 2)):
    H.put(st2, 23.4 + dx, -2.5 + dz, a, h=0.8)
H.put(kst2, 21.92, -2.4, P / 2, h=1.0)
kof = join([box((0.28, 0.34, 0.42), (0, 0, 1.24), bv=0.02, m=ZW()), box((0.2, 0.01, 0.1), (0, -0.175, 1.34), m=mat("alarm_kof", (0.1, 0.1, 0.1), 0.3, emit=(0.4, 0.9, 1.0, 1.0))), cyl(0.04, 0.09, (0, -0.12, 1.08), seg=14, m=WIT())], "koffie")
H.put(kof, 21.92, -2.0, P / 2, col=False)
H.put(wk, 25.5, -2.9, -P / 2)
H.put(wk, 25.5, -1.85, -P / 2)
# linen room and storage
rek = [join([box((1.6, 0.45, 0.03), (0, 0, z), m=GR()) for z in (0.15, 0.65, 1.15, 1.65)] + [box((0.03, 0.03, 1.8), (x, y, 0.9), m=GR()) for x in (-0.79, 0.79) for y in (-0.21, 0.21)]
            + [sp.soft((0.42, 0.36, 0.10), (-0.5 + 0.5 * i, 0, z + 0.07 + 0.10 * k), mat("linnen_" + c, hexc(c), 0.95, tex="fabric", uv=5), 0.5, 0.04, i + k * 3, 0.01) for i in range(3) for z in (0.15, 0.65, 1.15, 1.65) for k in range(2 + (i + s) % 2) for c in [("ece8dc", "cfdce4", "e4d4c0")[(i + k + s) % 3]]], "rek") for s in (0, 1)]
for i, (x, z, r) in enumerate(((18.6, -4.3, 0), (20.4, -4.3, 0), (17.96, -2.6, P / 2))):
    H.put(rek[i % 2], x, z, r)
H.put(rek[1], 26.18, -2.6, P / 2)
H.put(rek[0], 27.6, -4.3, 0)
for i, (x, z) in enumerate(((29.3, -4.1), (29.4, -3.4), (29.2, -2.6))):
    H.put(sp.doos((0.55, 0.42, 0.40), i), x, z, 0.2 * i)
# bathroom
W = WIT()
wc = join([lathe([(0.0, 0.0), (0.13, 0.0), (0.12, 0.2), (0.19, 0.38), (0.20, 0.40), (0.17, 0.41), (0.12, 0.30), (0, 0.24)], 28, W), box((0.42, 0.18, 0.36), (0, 0.30, 0.60), bv=0.03, m=W), box((0.36, 0.40, 0.03), (0, 0.0, 0.42), bv=0.012, m=W)], "wc")
was = join([box((0.62, 0.46, 0.15), (0, 0, 0.82), bv=0.04, m=W), cyl(0.05, 0.72, (0, 0.08, 0.4), m=W), sp.pipe([(0, 0.18, 0.89), (0, 0.18, 1.04), (0, 0.02, 1.04), (0, 0.02, 1.0)], 0.012, CHR()), box((0.55, 0.02, 0.75), (0, 0.22, 1.55), bv=0.005, m=mat("spiegel", hexc("9fb0b4"), 0.05, 0.9))], "wasbak")
H.put(wc, 26.5, 6.0, P / 2, h=0.8)
H.put(was, 29.76, 4.2, -P / 2, h=1.0)
bad = join([sp.soft((0.9, 1.75, 0.6), (0, 0, 0.32), W, 0.3, 0.05), box((0.62, 1.4, 0.02), (0, 0, 0.60), bv=0.005, m=mat("badwater", hexc("8fb4bc"), 0.05))], "ligbad")
H.put(bad, 29.4, 5.9, 0, h=0.7)
# the nurses' post
H.put(bureau(2.2), 36.2, -4.9, P, h=0.9)
H.put(bureau(1.7), 33.25, -3.7, -P / 2 + P, h=0.9)
H.put(st2, 34.15, -3.7, P / 2 + P, h=0.8)
H.put(wk, 35.2, -0.85, P)
H.put(wk, 36.3, -0.85, P)
H.put(wk, 37.33, -1.6, -P / 2)
sl = join([box((0.36, 0.05, 0.5), (0, 0, 0), bv=0.006, m=GR())] + [sp.pipe([(x, -0.03, z), (x, -0.045, z - 0.05)], 0.006, mat("sleutels", hexc("c8a040"), 0.3, 0.9), 5) for x in (-0.12, 0, 0.12) for z in (0.16, 0.02, -0.12)], "sleutelkast")
H.put(sl, 33.6, -5.38, 0, y=1.6, col=False)
# the director's office: big desk, a photo frame on it (nobody ever looks at it)
H.put(bureau(1.9), 35.6, -8.1, P / 2 + P, h=0.9)
H.put(ft3, 36.7, -8.1, -P / 2, h=0.9)
H.put(st1, 34.3, -7.7, P / 2 + P, h=0.8)
H.put(kst, 33.4, -5.85, P)
H.put(kst, 34.5, -5.85, P)
H.put(pl[0], 37.1, -10.0, 0, h=1.0)
H.put(join([box((0.16, 0.012, 0.21), (0, 0, 0.105), (0.18, 0, 0), bv=0.004, m=mat("lijst", hexc("c8a040"), 0.3, 0.8)), box((0.13, 0.004, 0.18), (0, -0.010, 0.107), (0.18, 0, 0), m=mat("fotootje", hexc("a8785a"), 0.5))], "foto"), 35.45, -8.75, -P / 2, y=0.77, col=False)
H.put(sp.schilderij(1.0, 0.7, 4), 35.2, -10.38, 0, y=1.6, col=False)
# treatment room and waiting room
bank = join([sp.soft((0.68, 1.85, 0.14), (0, 0, 0.72), mat("skai_b", hexc("4a7a8a"), 0.5, tex="leather", uv=3), 0.4, 0.045)] + [box((0.05, 0.05, 0.66), (x, y, 0.33), m=CHR()) for x in (-0.28, 0.28) for y in (-0.8, 0.8)] + [box((0.6, 1.7, 0.04), (0, 0, 0.62), m=GR()), box((0.60, 0.5, 0.01), (0, 0.6, 0.80), m=WIT())], "bank")
H.put(bank, 36.9, -11.8, 0, h=0.85)
H.put(bureau(1.5), 34.4, -14.9, P, h=0.9)
H.put(inf, 36.2, -11.1, 0.5, col=False)
H.put(wk, 37.33, -14.8, -P / 2)
H.put(sp.schilderij(0.6, 0.8, 8), 34.6, -10.57, P, y=1.6, col=False)
for i in range(4):
    H.put((st1, st2)[i % 2], 33.6 + i * 0.75, -19.75, P, h=0.8)
for i in range(2):
    H.put(st1, 37.25, -16.4 - i * 0.75, P / 2 + P + P, h=0.8)
H.put(tf[2], 35.0, -17.4, 0.0)
H.put(pl[2], 37.2, -19.8, 0, h=1.0)
# service corridor
for x, r in ((5.0, 0.3), (17.2, -0.2), (28.2, 0.1)):
    H.put(sp.doos((0.6, 0.42, 0.42), 1), x, -11.75, r)
H.put(sp.buizen(26.5, 3, 2), 16.5, -9.95 - 0.1, 0, y=2.6, col=False)
# kitchen: a row of counters, stove with hood, an island, pans
RVS = mat("rvs", hexc("c4c8ca"), 0.28, 0.85)
aan = join([box((2.4, 0.68, 0.86), (0, 0, 0.43), bv=0.006, m=RVS), box((2.44, 0.72, 0.04), (0, 0, 0.89), bv=0.006, m=RVS)] + [box((0.55, 0.012, 0.70), (-0.9 + 0.6 * i, -0.345, 0.45), bv=0.004, m=RVS) for i in range(4)] + [box((0.3, 0.02, 0.015), (-0.9 + 0.6 * i, -0.365, 0.74), m=CHR()) for i in range(4)], "aanrecht")
forn = join([box((1.6, 0.75, 0.90), (0, 0, 0.45), bv=0.008, m=RVS), box((0.62, 0.02, 0.45), (-0.38, -0.38, 0.45), bv=0.004, m=ZW()), box((0.62, 0.02, 0.45), (0.38, -0.38, 0.45), bv=0.004, m=ZW())] + [cyl(0.10, 0.02, (x, y, 0.915), seg=20, m=ZW()) for x in (-0.55, -0.18, 0.18, 0.55) for y in (-0.17, 0.17)]
            + [lathe([(0.0, 0.0), (0.16, 0.0), (0.165, 0.22), (0.158, 0.22), (0.15, 0.01), (0, 0.01)], 26, RVS, loc=(-0.55, 0.15, 0.93)), lathe([(0.0, 0.0), (0.13, 0.0), (0.135, 0.14), (0.128, 0.14), (0.12, 0.01), (0, 0.01)], 26, mat("panrood", hexc("a83228"), 0.3), loc=(0.2, -0.15, 0.93)),
               loft([[(-0.8, -0.4, 1.95), (0.8, -0.4, 1.95), (0.8, 0.38, 1.95), (-0.8, 0.38, 1.95)], [(-0.4, -0.1, 2.35), (0.4, -0.1, 2.35), (0.4, 0.38, 2.35), (-0.4, 0.38, 2.35)], [(-0.3, 0.0, 2.8), (0.3, 0.0, 2.8), (0.3, 0.38, 2.8), (-0.3, 0.38, 2.8)]], RVS, "kap", smooth=20)], "fornuis")
H.put(aan, 21.6, -17.62, 0)
H.put(aan, 27.6, -17.62, 0)
H.put(forn, 24.6, -17.58, 0)
H.put(aan, 22.0, -14.9, 0)
H.put(aan, 27.0, -14.9, P)
H.put(join([box((0.8, 0.75, 2.0), (0, 0, 1.0), bv=0.01, m=RVS), box((0.03, 0.05, 0.5), (0.3, -0.40, 1.1), m=CHR())], "koelkast"), 29.55, -13.4, -P / 2)
H.put(join([sp.pipe([(-0.9, 0, 0), (0.9, 0, 0)], 0.014, CHR())] + [join([cyl(r, 0.05, (x, 0, -0.32 - r), "y", seg=24, m=(RVS, mat("koper", hexc("b8683a"), 0.25, 0.9))[i % 2]), box((0.025, 0.012, 0.26), (x, 0, -0.18), m=ZW())]) for i, (x, r) in enumerate(((-0.7, 0.13), (-0.35, 0.10), (0.0, 0.15), (0.4, 0.09), (0.72, 0.12)))] + [sp.pipe([(x, 0, 0), (x, 0, 0.62)], 0.006, CHR(), 5) for x in (-0.8, 0.8)], "pannenrek"), 24.5, -14.9, 0, y=2.15, col=False)
for i in range(6):
    H.put(join([lathe([(0.0, 0.006), (0.075, 0.006), (0.125, 0.026), (0.128, 0.028), (0.07, 0.014), (0, 0.014)], 24, WIT()), lathe([(0.0, 0.02), (0.05, 0.02), (0.045, 0.045), (0, 0.055)], 14, mat("prak_" + ("a87a3a", "5a7a3a", "d8c088")[i % 3], hexc(("a87a3a", "5a7a3a", "d8c088")[i % 3]), 0.8))], "bord"), 21.1 + i * 0.36, -14.9 + 0.12 * (i % 2), 0, y=0.91, col=False)
# laundry: machines, a mountain of sheets, an ironing board
wm = join([box((0.95, 0.85, 1.35), (0, 0, 0.675), bv=0.015, m=RVS), cyl(0.30, 0.05, (0, -0.44, 0.72), "y", seg=36, bv=0.01, m=CHR()), cyl(0.24, 0.03, (0, -0.46, 0.72), "y", seg=36, m=mat("wasglas", hexc("2a3a44"), 0.05)), box((0.8, 0.02, 0.16), (0, -0.43, 1.22), m=ZW()), box((0.16, 0.012, 0.07), (0.22, -0.445, 1.22), m=mat("scherm_was", (0.1, 0.1, 0.1), 0.3, emit=(0.3, 0.9, 0.5, 1.2)))], "wasmachine")
for x in (15.2, 16.25, 17.3, 18.3):
    H.put(wm, x, -17.5, 0)
bal = [sp.soft((1.2, 1.0, 0.75), (0, 0, 0.34), mat("linnen_ece8dc", hexc("ece8dc"), 0.95, tex="fabric", uv=5), 0.9, 0.05, 11, 0.10), sp.soft((0.9, 0.8, 0.55), (0, 0, 0.25), mat("linnen_cfdce4", hexc("cfdce4"), 0.95, tex="fabric", uv=5), 0.9, 0.05, 12, 0.10)]
H.put(bal[0], 10.2, -16.9, 0.3)
H.put(bal[1], 11.3, -17.2, 1.3)
H.put(bal[1], 10.0, -15.6, 0.7)
H.put(tf[1], 12.6, -14.9, 0)
H.put(rek[0], 18.55, -14.2, -P / 2)
H.put(rek[1], 9.5, -13.2, P / 2)
# loading dock: crates, a hand truck
for i, (x, z, r) in enumerate(((8.4, -17.3, 0.1), (8.5, -16.6, -0.2), (3.6, -13.0, 0.2), (3.7, -13.7, 0.0), (8.5, -13.0, 0.3))):
    H.put(sp.doos((0.7, 0.55, 0.5), i), x, z, r)
H.put(sp.doos((0.55, 0.45, 0.4), 7), 8.45, -17.0, 0.4, y=0.5, col=False)
# hall
balie = join([box((3.2, 0.10, 1.10), (0, -0.35, 0.55), bv=0.01, m=HO()), box((3.3, 0.75, 0.05), (0, 0, 1.10), bv=0.01, m=HL()), box((0.10, 0.7, 1.08), (-1.55, 0, 0.54), m=HO()), box((0.10, 0.7, 1.08), (1.55, 0, 0.54), m=HO()), box((0.52, 0.03, 0.32), (0.5, 0.1, 1.33), bv=0.006, m=ZW()), box((0.2, 0.15, 0.06), (0.5, 0.1, 1.15), m=ZW()),
              cyl(0.045, 0.04, (-0.7, -0.2, 1.145), seg=18, m=mat("bel", hexc("d8b050"), 0.2, 0.9))], "balie")
H.put(balie, 37.6, -28.2, -P / 2, h=1.1)
H.put(st2, 38.6, -28.2, P / 2 + P + P, h=0.8)
H.put(sp.bord("RECEPTIE", 1.2, 0.26, "3a4a42", "f0ead8", 0.15), 39.47, -28.2, -P / 2, y=2.2, col=False)
H.put(sp.bord("HUIZE AVONDROOD", 2.6, 0.34, "5a2a22", "f0dca8", 0.22), 28.0, -24.07, P, y=2.35, col=False)
for x, z, r in ((26.2, -25.4, P / 2), (26.2, -26.6, P / 2), (26.2, -30.6, P / 2), (29.0, -24.7, P)):
    H.put(ft1, x, z, r, h=0.9)
H.put(tf[2], 27.5, -30.6, 0.0)
for x, z in ((25.95, -32.4), (39.0, -32.4), (29.9, -24.5), (33.0, -24.5)):
    H.put(pl[int(x) % 3], x, z, x, h=1.0)
H.put(prikbord(5, 1.4, 0.9), 35.4, -24.07, P, y=1.6, col=False)
H.put(rl1, 38.9, -25.0, 2.2, h=0.9)
H.put(sp.schilderij(1.2, 0.8, 9), 25.52, -25.9 + 0.3, P / 2, y=1.7, col=False)
mat_ = box((2.0, 1.2, 0.012), (0, 0, 0.006), m=mat("deurmat", hexc("3a332a"), 1.0, tex="fabric", uv=2))
H.put(mat_, 31.35, -32.2, 0, col=False)
ex = lambda s="UITGANG": sp.bord(s, 0.62, 0.2, "0a7a3a", "e8ffe8", 0.10, 1.4)
H.put(ex("UITGANG  >"), 29.96, 1.2, -P / 2, y=2.42, col=False)
H.put(ex(), 31.35, -23.87, 0, y=2.42, col=False)
H.put(ex(), 31.35, -32.97, 0, y=2.68, col=False)
H.put(ex(), 15.2, 11.38, P, y=2.62, col=False)
# keypads beside the doors that are locked
kp = join([box((0.12, 0.03, 0.18), (0, 0, 0), bv=0.006, m=ZW()), box((0.08, 0.006, 0.03), (0, -0.017, 0.055), m=mat("alarm_code", (0.2, 0.02, 0.02), 0.3, emit=(1.0, 0.12, 0.06, 2.0)))] + [box((0.022, 0.008, 0.020), (-0.028 + 0.028 * (i % 3), -0.018, 0.022 - 0.027 * (i // 3)), bv=0.002, m=GR()) for i in range(12)], "codeslot")
H.put(kp, 32.80, -32.97, 0, y=1.35, col=False)
H.put(kp, 16.55, 11.38, P, y=1.35, col=False)
H.put(kp, 7.62, -17.97, 0, y=1.35, col=False)

# ---------------------------------------------------------------- lamps
on = sp.tl(col=(1.0, 0.95, 0.86), e=5.0)
warm, cold = (1.0, 0.86, 0.68), (0.95, 0.97, 1.0)
TL = [(x, 1.2, 2.6, 0, 26, cold) for x in (3.5, 8.5, 13.5, 18.5, 23.5, 28.0)] + [(31.4, z, 2.6, P / 2, 26, cold) for z in (0.6, -4.5, -9.5, -14.5, -19.5)]
TL += [(x, z, 2.95, 0, 34, warm) for x in (12.0, 18.4) for z in (5.0, 9.0)] + [(15.2, 5.0, 2.95, 0, 30, warm)]
TL += [(x, -10.9, 2.6, 0, 22, cold) for x in (6, 13, 20, 27)] + [(22.0, -15.6, 2.8, 0, 40, cold), (27.0, -15.6, 2.8, 0, 40, cold), (11.6, -15.0, 2.8, 0, 32, cold), (16.4, -15.0, 2.8, 0, 32, cold), (6.0, -15.0, 3.2, 0, 34, cold)]
TL += [(35.2, -3.0, 2.6, 0, 26, warm), (35.2, -8.0, 2.6, 0, 22, warm), (35.2, -13.0, 2.6, 0, 26, cold), (35.2, -18.0, 2.6, 0, 24, warm), (28.5, -28.5, 3.1, 0, 26, warm), (34.0, -28.5, 3.1, 0, 26, warm)]
TL += [(19.6, -2.4, 2.6, 0, 20, cold), (23.7, -2.4, 2.6, 0, 22, warm), (28.0, -2.4, 2.6, 0, 20, cold), (28.0, 4.8, 2.6, 0, 22, cold)]
for x, z, y, r, e, c in TL:
    H.put(on, x, z, r, y=y, col=False)
    H.lamp(x, z, y - 0.075, (1.18, 0.25), e, c, ry=r)
pend = join([cyl(0.006, 0.35, (0, 0, -0.17), seg=6, m=ZW()), lathe([(0.03, -0.30), (0.17, -0.46), (0.16, -0.46), (0.025, -0.31)], 24, mat("kapje", hexc("e0d0a8"), 0.8, double=True)), sphere(0.045, (0, 0, -0.42), seg=14, rings=10, m=mat("tl_peer", (0.9, 0.8, 0.6), 0.4, emit=(1.0, 0.8, 0.5, 5.0)))], "hanglamp")
for l in (Z0, N0):
    for n, x in l:
        z = 4.8 if l is Z0 else -2.4
        H.put(pend, x + 2.1, z, 0, y=2.6, col=False)
        H.lamp(x + 2.1, z, 2.12, (0.06, 0.06), 16, warm)
# the night: small lamps by the skirting, the desk lamp in the post, light from outside
G1 = (1.0, 0.74, 0.46)
nl = join([box((0.16, 0.03, 0.09), (0, 0, 0), bv=0.008, m=WIT()), box((0.12, 0.008, 0.05), (0, -0.017, 0), m=NL)], "nachtlampje")
for x, z, r in [(5.4, 0.0, 0), (17.0, 0.0, 0), (26.8, 0.0, 0), (12.6 - 0.9, 2.4, P), (22.1, 2.4, P), (30.15, -5.9, P / 2), (32.6, -14.3, -P / 2), (30.15, -21.4, P / 2), (12.0, -12.1, 0), (22.0, -12.1, 0)]:
    H.put(nl, x, z, r, y=0.32, col=False)
    d = dict([(0, (0, 0.10)), (P, (0, -0.10)), (P / 2, (0.10, 0)), (-P / 2, (-0.10, 0))])[r]
    H.lamp(x + d[0], z + d[1], 0.34, (0.04, 0.04), 2.2, G1, group=1)
bl = join([cyl(0.08, 0.02, (0, 0, 0.01), m=ZW(), seg=18), sp.pipe([(0, 0, 0.02), (0, 0.05, 0.25), (0, -0.08, 0.42)], 0.008, ZW(), 6), lathe([(0.02, 0.44), (0.09, 0.36)], 18, mat("lampkapje", hexc("2a6a4a"), 0.4, double=True), loc=(0, -0.08, 0)), sphere(0.03, (0, -0.08, 0.385), seg=12, rings=8, m=NL)], "bureaulamp")
for x, z, r, e in ((33.25, -4.4, 0, 9), (36.9, -4.9, P, 9), (38.0 - 0.45, -27.1, -P / 2, 8), (0.3 + 2.45, 6.6, P, 5), (4.65 + 1.75, -4.25, 0, 3.5)):
    y = 1.12 if x > 37 else 0.77 if x > 30 else 0.64
    H.put(bl, x, z, r, y=y, col=False)
    H.lamp(x, z + (0.08 if r == 0 else -0.08 if r == P else 0), y + 0.36, (0.04, 0.04), e, G1, group=1)
for x, z, r in ((27.8, -32.8, P), (36.0, -32.8, P), (11.5, 11.2, 0), (18.9, 11.2, 0), (31.35, -32.8, P)):  # street light
    H.lamp(x, z, 1.5, (2.0, 1.6), 7, G1, down=P / 2, ry=r, group=1)
for x in (0.3, 4.65, 21.65):
    H.lamp(x + 2.4, 6.86, 1.5, (1.8, 1.2), 2.5, G1, down=P / 2, ry=0, group=1)
for x in (0.3, 4.65, 9.0, 13.35):
    H.lamp(x + 2.1, -4.46, 1.5, (1.8, 1.2), 2.0, G1, down=P / 2, ry=P, group=1)

H.spots = dict(start=[2.3, 4.4, 0.4], henk=[6.6, 4.4], deuren=dict(d12=[1.3, 2.47], d14=[5.65, 2.47], d16=[22.65, 2.47], bad=[27.0, 2.47], d11=[3.5, -0.07], d13=[7.85, -0.07], d15=[12.2, -0.07], d17=[16.55, -0.07], linnen=[20.4, -0.07], personeel=[24.6, -0.07], berging=[28.8, -0.07],
               hal=[31.35, -23.97], uit=[31.35, -33.0], tuin=[15.2, 11.4], dienst=[30.07, -10.9], post=[32.67, -1.5], kantoor=[32.67, -9.4], behandel=[32.67, -11.7], wacht=[32.67, -16.7], laad=[6.0, -18.0]))
V = [((2.2, 1.6, 6.4), (1.4, 1.2, 0), 80), ((0.8, 1.6, 1.2), (14, 1.2, 1.2), 80), ((9.6, 1.7, 3.2), (17, 1.0, 9), 85), ((31.4, 1.6, 1.8), (31.4, 1.3, -20), 80), ((31.4, 1.7, -24.6), (32.5, 1.2, -33), 90), ((37.0, 1.6, -1.2), (33.0, 1.2, -4.6), 85), ((19.6, 1.7, -12.7), (27, 1.0, -17), 85), ((9.6, 1.7, -12.8), (17, 1.0, -17.5), 85), ((33.2, 1.6, -9.8), (37, 1.0, -7), 85)]
if FAST:
    H.build(res=1024, spp=6, skyE=0.0, show=V)
else:
    H.build(res=2048, spp=56, skyE=0.0, show=V if os.environ.get("SHOW") else None)
