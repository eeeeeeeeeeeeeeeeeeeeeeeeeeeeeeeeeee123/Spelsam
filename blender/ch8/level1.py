"""Level 1: Huize Avondrood. A corridor with bedrooms, the day room, the nurses' post and the hall."""
from bouw import *
import spul as sp

SHOW = os.environ.get("SHOW")
reset()
LINO = mat("lino", (1, 1, 1), 1.0, tex="z_lino", uv=0.4167)
BEH = mat("behang", (1, 1, 1), 1.0, tex="z_behang", uv=0.625, bump=0.6)
STUC = mat("stuc", hexc("e2d9bd"), 1.0, tex="z_stuc", uv=0.5)
LAM = mat("lambri", hexc("8fa393"), 1.0, tex="z_stuc", uv=0.5)
TEG = mat("tegel", (1, 1, 1), 1.0, tex="z_tegel", uv=0.8333)
PLA = mat("plafond", (1, 1, 1), 1.0, tex="z_plafond", uv=0.4167)
PLI = mat("plint", hexc("4a3626"), 0.5)
KOZ = mat("kozijn", hexc("c9c2ae"), 0.45)
TAP = mat("tapijt", hexc("9a4a40"), 1.0, tex="fabric", uv=2.0, bump=0.8)

H = Huis("z_level1")
gang = dict(floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM))
kamer = dict(floor=LINO, wall=BEH, ceil=PLA, plint=PLI)
H.room("gang", 0, 0, 26, 2.4, 2.55, **gang)
H.room("gang2", 26.15, -14, 28.55, 2.4, 2.55, **gang)
S_ = [("12", 0.3), ("14", 4.65), ("16", 9.0), ("18", 17.4)]
for n, x in S_:
    H.room(n, x, 2.55, x + 4.2, 7.0, 2.55, **kamer)
    H.door(x + 1.0, 2.47, "z", 1.0, 2.1, KOZ)
    H.window(x + 2.4, 7.0, "z", 2.0, 0.85, 1.35, frame=KOZ)
H.room("bad", 13.4, 2.55, 17.2, 7.0, 2.55, floor=TEG, wall=TEG, ceil=PLA)
H.door(14.4, 2.47, "z", 1.0, 2.1, KOZ)
for n, x in (("11", 0.3), ("13", 4.65)):
    H.room(n, x, -4.6, x + 4.2, -0.15, 2.55, **kamer)
    H.door(x + 3.2, -0.07, "z", 1.0, 2.1, KOZ)
    H.window(x + 2.1, -4.6, "z", 2.0, 0.85, 1.35, frame=KOZ)
H.room("zaal", 9.0, -9.0, 21.5, -0.15, 2.9, floor=TAP, wall=BEH, ceil=PLA, plint=PLI, low=(0.95, mat("lambri_hout", hexc("b98c62"), 1.0, tex="wood", uv=0.7, bump=0.4)))
H.door(10.6, -0.07, "z", 1.8, 2.15, KOZ)
H.door(19.6, -0.07, "z", 1.8, 2.15, KOZ)
for x in (11.5, 15.2, 18.9):
    H.window(x, -9.0, "z", 2.4, 0.6, 1.75, frame=KOZ)
H.door(26.07, 1.2, "x", 1.6, 2.15, KOZ)
H.room("post", 28.7, -5.2, 33.2, -0.6, 2.55, floor=LINO, wall=STUC, ceil=PLA, plint=PLI)
H.door(28.62, -1.5, "x", 1.0, 2.1, KOZ)
H.window(28.62, -3.6, "x", 1.9, 1.0, 1.1, frame=KOZ, glass=mat("raamglas", hexc("4a5a58"), 0.05))
H.room("linnen", 22.2, -7.0, 26.0, -3.4, 2.55, floor=LINO, wall=STUC, ceil=PLA)
H.door(26.07, -5.2, "x", 1.0, 2.1, KOZ)
H.room("hal", 21.5, -23.0, 33.5, -14.15, 3.0, floor=TEG, wall=STUC, ceil=PLA, plint=PLI, low=(1.0, LAM))
H.door(27.35, -14.07, "z", 1.8, 2.15, KOZ)
DAG = mat("ochtend", (1, 1, 1), 0.5, emit=(0.95, 0.62, 0.42, 1.8))
H.door(27.5, -23.0, "z", 2.2, 2.3, KOZ)
H.window(23.7, -23.0, "z", 3.0, 0.5, 1.9, frame=KOZ, glass=DAG)
H.window(31.3, -23.0, "z", 3.0, 0.5, 1.9, frame=KOZ, glass=DAG)

# ---------------------------------------------------------------- furniture
bed1, bed2, bed3 = sp.bed("8a5a5a"), sp.bed("5a6a80", messy=1), sp.bed("6a7a5a", messy=1)
nk0, nk1 = sp.nachtkast(0), sp.nachtkast(1)
st1, st2 = sp.stoel("7a3a34"), sp.stoel("4a5a48")
ft1, ft2 = sp.fauteuil("5a4a30"), sp.fauteuil("6a2e2c")
rol, rl1, rl2 = sp.rolstoel(), sp.rollator("8a1f24"), sp.rollator("1f3f6a")
kst, kst2 = sp.kast(1.0, 1.95, 0.5), sp.kast(1.6, 1.0, 0.45, 3)
rad, inf, pl = sp.radiator(1.4), sp.infuus(), [sp.plant(i) for i in range(3)]
P = math.pi
for i, (n, x) in enumerate(S_):
    b = (bed1, bed2, bed3, bed1)[i]
    H.put(b, x + 3.25, 5.0, P, h=0.8)
    H.put((nk0, nk1)[i % 2], x + 2.35, 6.65, 0 + P, y=0, h=0.7)
    H.put(kst, x + 0.5, 6.0, P / 2)
    H.put(rad, x + 1.0, 6.94, P, col=False)
    if i != 2:
        H.put((ft1, ft2)[i % 2], x + 0.75, 4.55, P / 2 + 0.3, h=0.9)
    H.put(sp.schilderij(0.7, 0.5, i), x + 0.02, 5.0 - 1.2, P / 2, y=1.55, col=False)
for i, x in enumerate((0.3, 4.65)):
    H.put((bed3, bed2)[i], x + 0.85, -2.6, 0, h=0.8)
    H.put(nk1, x + 1.75, -4.25, 0, h=0.7)
    H.put(kst, x + 3.85, -3.6, -P / 2)
    H.put(inf, x + 1.65, -3.4, 0.5, col=False)
# corridor
for x, z, r in ((6.6, 2.4, 0), (15.5, 0.0, P), (23.0, 2.4, 0)):
    H.put(sp.leuning(2.6 if x != 15.5 else 6.0), x + (0 if x != 6.6 else 0.7), z, r, y=0.92, col=False)
H.put(rl1, 7.7, 0.45, 0.6, h=0.9)
H.put(rol, 13.0, 1.95, 2.3, h=0.9)
H.put(rl2, 22.2, 0.5, -1.2, h=0.9)
H.put(kst2, 24.4, 0.28, 0, h=1.0)
H.put(pl[0], 25.5, 0.45, 0, h=1.0)
H.put(pl[1], 0.45, 0.45, 0, h=1.0)
for i, (x, z, r) in enumerate(((3.9, 2.38, P), (12.2, 2.38, P), (16.6, 2.38, P), (3.0, 0.02, 0), (15.2, 0.02, 0), (22.9, 0.02, 0))):
    H.put(sp.schilderij((0.6, 0.8, 0.5)[i % 3], (0.45, 0.55, 0.6)[i % 3], i + 3), x, z, r, y=1.62, col=False)
for x, n, z, r in ((1.95, "12", 2.385, P), (6.3, "14", 2.385, P), (10.65, "16", 2.385, P), (19.05, "18", 2.385, P), (2.85, "11", 0.015, 0), (7.2, "13", 0.015, 0)):
    H.put(sp.bord(n, 0.20, 0.13, "3a4a42", "f0ead8", 0.10), x, z, r, y=1.55, col=False)
H.put(sp.bord("DAGZAAL", 0.95, 0.22, "3a4a42", "f0ead8", 0.12), 10.6, 0.02, 0, y=2.38 - 0.03, col=False)
H.put(sp.bord("WC", 0.32, 0.2, "3a4a42", "f0ead8", 0.12), 15.25, 2.385, P, y=1.6, col=False)
# day room
tf = [sp.tafel(1.2, 0.8, cloth="8a2f2a", seed=3), sp.tafel(1.2, 0.8, cloth="d8cfae", seed=2), sp.tafel(1.4, 0.9, seed=1)]
for i, (x, z, r) in enumerate(((11.4, -3.2, 0.1), (15.2, -2.6, 0.0), (18.6, -4.4, -0.2), (12.2, -6.4, 0.15), (16.2, -6.6, -0.1))):
    H.put(tf[i % 3], x, z, r)
    for j, (dx, dz, a) in enumerate(((0, 0.78, 0), (0, -0.78, P), (1.0, 0, P / 2), (-1.0, 0, -P / 2))):
        if (i + j) % 4 == 3:
            continue
        a2 = a + (0.35 if (i * 3 + j) % 3 == 0 else -0.1)
        H.put((st1, st2)[i % 2], x + dx * 1.05, z + dz * 1.05, a2 + P if True else a2, h=0.8)
H.put(place(copy(st1), (0, 0, 0.27), (P / 2, 0, 0)), 14.0, -4.6, 0.7, y=0.0, h=0.6)
H.put(place(copy(st2), (0, 0, 0.27), (P / 2, 0, 0)), 17.6, -1.5, 2.4, y=0.0, h=0.6)
for x, z, r in ((9.8, -8.2, -2.4 + P), (20.6, -8.1, 2.5 + P), (20.7, -6.3, P / 2 + P)):
    H.put(ft2, x, z, r, h=0.9)
tv = join([box((1.05, 0.07, 0.62), (0, 0, 0.95), bv=0.01, m=sp.ZW()), box((0.98, 0.01, 0.55), (0, -0.036, 0.95), m=mat("sneeuwbeeld", (0.5, 0.5, 0.5), 0.3, emit=(0.55, 0.68, 0.9, 1.6))), box((1.4, 0.42, 0.55), (0, 0, 0.275), bv=0.01, m=sp.HOUT())], "tv")
H.put(tv, 21.15, -4.4 - 2.9 + 3.6, -P / 2, h=0.6)
piano = join([box((1.45, 0.60, 1.22), (0, 0, 0.61), bv=0.015, m=mat("piano", hexc("2a1710"), 0.18, tex="wood", uv=0.8, bump=0.2)), box((1.40, 0.30, 0.05), (0, -0.42, 0.72), bv=0.01, m=mat("piano", hexc("2a1710"), 0.18)), box((1.25, 0.15, 0.022), (0, -0.46, 0.752), m=mat("toetsen", hexc("e8e2d0"), 0.3))] + [box((0.012, 0.09, 0.02), (-0.60 + i * 0.034, -0.43, 0.768), m=sp.ZW()) for i in range(36) if i % 7 not in (2, 6)], "piano")
H.put(piano, 9.45, -4.6, P / 2)
for x in (13.35, 17.05):
    H.put(rad, x, -8.92, 0, col=False)
H.put(pl[2], 9.5, -0.7, 0, h=1.0)
H.put(rol, 13.4, -1.2, -0.7, h=0.9)
H.put(sp.schilderij(1.1, 0.75, 6), 14.9, -0.17, P, y=1.7, col=False)
H.put(sp.schilderij(0.9, 0.6, 1), 21.48, -1.6, -P / 2, y=1.7, col=False)
sl = []  # garlands for a birthday that never came
for k in range(3):
    a, b = [(9.1, 4.2, 2.72), (15.0, 0.4, 2.72), (9.2, 8.7, 2.72)][k], [(15.0, 8.8, 2.72), (21.3, 7.6, 2.72), (21.2, 1.6, 2.72)][k]
    pts = [tuple(np.array(a) * (1 - t) + np.array(b) * t - (0, 0, 0.42 * 4 * t * (1 - t))) for t in np.linspace(0, 1, 40)]
    sl.append(tube(pts, r=0.004, seg=4, n=1, m=sp.WIT(), sm=False))
    for i in range(1, 39):
        c = ("b8322c", "d8a32c", "2c6a8a", "3f7a3a")[i % 4]
        x, y, z = pts[i]
        d = np.array(b) - a
        d /= np.linalg.norm(d[:2])
        q = [(x - d[0] * 0.09, y - d[1] * 0.09, z), (x + d[0] * 0.09, y + d[1] * 0.09, z), (x, y, z - 0.2)]
        sl.append(mesh("vlag", q, [(0, 1, 2)], mat("vlag_" + c, hexc(c), 0.8, double=True)))
H.props.append(join(sl, "slinger"))
# bathroom
W = sp.WIT()
wc = join([lathe([(0.0, 0.0), (0.13, 0.0), (0.12, 0.2), (0.19, 0.38), (0.20, 0.40), (0.17, 0.41), (0.12, 0.30), (0, 0.24)], 28, W), box((0.42, 0.18, 0.36), (0, 0.30, 0.60), bv=0.03, m=W), box((0.36, 0.03, 0.42), (0, 0.18, 0.62), (0.12, 0, 0), bv=0.02, m=W)], "wc")
H.put(wc, 13.9, 6.5, P / 2 + P, h=0.8)
was = join([box((0.62, 0.46, 0.15), (0, 0, 0.82), bv=0.04, m=W), cyl(0.05, 0.72, (0, 0.08, 0.4), m=W), sp.pipe([(0, 0.18, 0.89), (0, 0.18, 1.04), (0, 0.02, 1.04), (0, 0.02, 1.0)], 0.012, sp.CHR()), box((0.6, 0.01, 0.8), (0, 0.225, 1.55), m=mat("spiegel", (0.5, 0.52, 0.52), 0.03, 1.0))], "was")
H.put(was, 16.9, 4.4, -P / 2, h=1.0)
H.put(was, 16.9, 5.6, -P / 2, h=1.0)
# nurses' post
desk = join([box((2.2, 0.75, 0.04), (0, 0, 0.75), bv=0.006, m=sp.HOUTL())] + [box((0.45, 0.65, 0.72), (x, 0.02, 0.36), bv=0.006, m=sp.WIT()) for x in (-0.85, 0.85)] + [box((0.62, 0.05, 0.38), (0.1, 0.12, 1.02), bv=0.01, m=sp.ZW()), box((0.57, 0.006, 0.33), (0.1, 0.092, 1.02), m=mat("scherm", (0.1, 0.1, 0.1), 0.2, emit=(0.25, 0.5, 0.75, 1.0))), box((0.18, 0.16, 0.10), (0.1, 0.14, 0.82), m=sp.ZW()), box((0.45, 0.15, 0.02), (0.1, -0.15, 0.78), bv=0.004, m=sp.ZW()), box((0.21, 0.30, 0.03), (-0.55, -0.05, 0.785), (0, 0, 0.2), m=mat("map", hexc("a83228"), 0.6))], "bureau")
H.put(desk, 31.0, -4.75, P, h=0.9)
H.put(sp.kast(1.0, 1.95, 0.45, 2, sp.WIT()), 32.9, -2.4, -P / 2)
H.put(sp.kast(1.0, 1.95, 0.45, 2, sp.WIT()), 32.9, -1.25, -P / 2)
kar = join([box((0.75, 0.45, 0.03), (0, 0, z), bv=0.005, m=sp.CHR()) for z in (0.25, 0.60, 0.92)] + [sp.pipe([(x, y, 0.08), (x, y, 0.98)], 0.012, sp.CHR(), sm=False) for x in (-0.36, 0.36) for y in (-0.2, 0.2)] + [cyl(0.05, 0.03, (x, y, 0.05), "x", m=sp.RUB(), seg=14) for x in (-0.36, 0.36) for y in (-0.2, 0.2)] + [cyl(0.022, 0.08, (-0.3 + i * 0.085, -0.08 + 0.1 * (i % 3), 0.975), m=mat("pot%d" % (i % 3), hexc(("c86a1c", "d8d8d0", "3a6a9a")[i % 3]), 0.3), seg=12) for i in range(8)] + [box((0.3, 0.2, 0.12), (0.12, 0, 0.68), bv=0.004, m=mat("ehbo", hexc("c8c4b8"), 0.6))], "kar")
H.put(kar, 25.2 + 3.0, -8.4, P / 2 + 0.25, h=0.9)
# linen room: a small reward (a first aid box is put here by the game)
rek = join([box((1.6, 0.45, 0.03), (0, 0, z), m=sp.GRIJS()) for z in (0.15, 0.65, 1.15, 1.65)] + [box((0.03, 0.03, 1.8), (x, y, 0.9), m=sp.GRIJS()) for x in (-0.79, 0.79) for y in (-0.21, 0.21)] + [sp.soft((0.36, 0.34, 0.09), (-0.55 + 0.38 * (i % 4), 0, 0.22 + 0.5 * (i // 8) + 0.09 * (i % 8 // 4)), mat("linnen%d" % (i % 3), hexc(("d8d4c6", "b9c4c8", "c8b9a8")[i % 3]), 0.95, tex="fabric", uv=6), 0.5, 0.03, i) for i in range(24)], "rek")
H.put(rek, 23.3, -6.7, 0)
H.put(rek, 24.95, -6.7, 0)
H.put(rek, 23.3, -3.7, P)
# hall
balie = join([box((3.0, 0.10, 1.10), (0, -0.35, 0.55), bv=0.01, m=sp.HOUT()), box((3.1, 0.75, 0.05), (0, 0, 1.10), bv=0.01, m=sp.HOUTL()), box((0.10, 0.7, 1.08), (-1.45, 0, 0.54), m=sp.HOUT()), box((0.10, 0.7, 1.08), (1.45, 0, 0.54), m=sp.HOUT())], "balie")
H.put(balie, 32.2, -18.2, -P / 2, h=1.1)
H.put(sp.bord("RECEPTIE", 1.2, 0.26, "3a4a42", "f0ead8", 0.15), 33.47, -18.2, -P / 2, y=2.1, col=False)
H.put(sp.bord("HUIZE AVONDROOD", 2.6, 0.34, "5a2a22", "f0dca8", 0.22), 22.6 + 2.4, -14.17, P, y=2.3, col=False)
for x, z, r in ((22.3, -16.4, P / 2), (22.3, -17.6, P / 2), (22.3, -18.8, P / 2)):
    H.put(ft1, x, z, r, h=0.9)
H.put(pl[1], 22.1, -22.2, 1, h=1.0)
H.put(pl[0], 32.9, -22.3, 2, h=1.0)
H.put(pl[2], 25.7, -14.8, 2, h=1.0)
H.put(tf[2], 24.0, -20.4, 0.7)
H.put(rl1, 29.6, -20.6, 2.2, h=0.9)
H.put(rol, 25.4, -17.6, 1.1, h=0.9)
for i, (x, z, r) in enumerate(((5, 1.2, 1.4), (12, 1.2, 1.2), (20, 1.3, 1.3), (27.3, -7, 1.2), (27.4, -12, 1.1), (15, -5, 2.0), (27.5, -18.5, 2.4), (31, -3, 1.2), (2.4, 3.8, 0.8))):
    H.put(sp.rommel(i, 11, r), x, z, i, y=0.002, col=False)
ex = lambda: sp.bord("UITGANG  >", 0.62, 0.2, "0a7a3a", "e8ffe8", 0.10, 1.4)
H.put(ex(), 25.96, 1.2, -P / 2, y=2.38, col=False)
H.put(sp.bord("UITGANG", 0.62, 0.2, "0a7a3a", "e8ffe8", 0.10, 1.4), 27.35, -13.96, 0, y=2.33, col=False)
H.put(sp.bord("UITGANG", 0.75, 0.24, "0a7a3a", "e8ffe8", 0.12, 1.4), 27.5, -22.97, 0, y=2.55, col=False)
# doors standing open (part of the building)
D = sp.deur()
for x, z, r in ((0.82, 2.55, -1.75), (5.17, 2.55, -1.6), (8.33, -0.15, 1.75), (13.92, 2.55, -1.5)):
    o = copy(D)
    place(o, (x, -z, 0), (0, 0, r))
    H.props.append(o)

# ---------------------------------------------------------------- lamps
on, off = sp.tl(), sp.tl(on=False)
warm, cold = (1.0, 0.86, 0.66), (0.86, 0.97, 1.0)
for x, z, y, r, a, e, c in (
    (2.4, 1.2, 2.55, 0, 1, 34, cold), (7.4, 1.2, 2.55, 0, 0, 0, cold), (12.2, 1.2, 2.55, 0, 1, 34, cold), (17.2, 1.2, 2.55, 0, 0, 0, cold), (21.8, 1.2, 2.55, 0, 1, 34, cold),
    (27.35, 0.6, 2.55, P / 2, 0, 0, cold), (27.35, -4.0, 2.55, P / 2, 1, 30, cold), (27.35, -8.4, 2.55, P / 2, 0, 0, cold), (27.35, -12.2, 2.55, P / 2, 1, 26, cold),
    (12.0, -4.6, 2.9, 0, 1, 40, warm), (15.4, -4.6, 2.9, 0, 0, 0, warm), (18.8, -4.6, 2.9, 0, 1, 34, warm), (12.0, -7.4, 2.9, 0, 0, 0, warm), (18.8, -7.4, 2.9, 0, 0, 0, warm),
    (31.0, -2.8, 2.55, 0, 1, 34, cold), (15.3, 4.6, 2.55, 0, 1, 18, cold), (24.1, -5.2, 2.55, 0, 1, 20, warm), (25.0, -18.6, 3.0, 0, 1, 34, cold), (30.0, -18.6, 3.0, 0, 0, 0, cold)):
    H.put(on if a else off, x, z, r, y=y, col=False)
    if a:
        H.lamp(x, z, y - 0.075, (1.18, 0.25), e, c, ry=r)
for i, (n, x) in enumerate(S_):
    if i in (0, 2, 3):
        H.lamp(x + 2.35 - 0.12, 6.60, 0.90, (0.05, 0.05), 13 if i else 20, (1.0, 0.70, 0.38))
H.lamp(0.3 + 1.6, -4.2, 1.0, (0.05, 0.05), 7, (1.0, 0.70, 0.38))
H.lamp(20.95, -3.7, 0.95, (0.5, 0.9), 9, (0.55, 0.70, 1.0), down=P / 2, ry=-P / 2)
for x in (23.7, 31.3, 27.5):
    H.lamp(x, -22.8, 1.5, (2.6, 1.8), 55, (1.0, 0.66, 0.44), down=P / 2, ry=P)
H.spots = dict(
    start=[2.0, 4.6, 0.35], stok=[2.65, 3.6],
    deuren=dict(d11=[3.0, -0.07], d16=[9.5, 2.47], d18=[17.9, 2.47], hal=[26.45, -14.07], uit=[26.4, -23.0]),
    henk=[19.4, 4.6], sleutel=[31.0, -4.55], ehbo=[[24.3, -4.4], [7.6, 5.0], [15.2, 5.8]],
    buiten=[27.5, -25.0])
obs = H.build(res=1536, spp=48, skyE=0.02, sky=(0.35, 0.45, 0.7),
    show=[((2.2, 1.6, 5.6), (2.0, 1.4, 0), 80), ((1.0, 1.6, 1.5), (12, 1.3, 1.1), 80), ((9.9, 1.6, -0.6), (17, 1.2, -7), 80), ((27.5, 1.6, -14.8), (27.5, 1.3, -23), 85), ((26.8, 1.6, 1.8), (27.4, 1.3, -10), 80), ((29.3, 1.6, -1.0), (31.5, 1.2, -5), 80)] if SHOW else None)
