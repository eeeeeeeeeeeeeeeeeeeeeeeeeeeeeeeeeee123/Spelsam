"""Level 6: the hospital. Casualty, waiting room, ward, theatre, a doctor's office, the canteen and the
pharmacy, with coloured lines on the floor and red alarm lamps as a second set of lights."""
from bouw import *
import spul as sp
import sys

SHOW = os.environ.get("SHOW")
reset()
P = math.pi
m_ = sp.m_
LINO = mat("lino", hexc("dfe6e6"), 1.0, tex="z_lino", uv=0.4167)
STUC = mat("stuc", hexc("dfe2dc"), 1.0, tex="z_stuc", uv=0.5)
MINT = mat("mint", hexc("8fb5a6"), 1.0, tex="z_stuc", uv=0.5)
BLAUW = mat("blauw", hexc("8ea6bd"), 1.0, tex="z_stuc", uv=0.5)
OKER = mat("oker", hexc("cfae6e"), 1.0, tex="z_stuc", uv=0.5)
TEG = mat("tegel", (1, 1, 1), 1.0, tex="z_tegel", uv=0.8333)
TEGG = mat("tegel_groen", hexc("9cc4b0"), 1.0, tex="z_tegel", uv=0.8333)
PLA = mat("plafond", (1, 1, 1), 1.0, tex="z_plafond", uv=0.4167)
PLI = mat("plint", hexc("4c5a5c"), 0.5)
KOZ = mat("kozijn", hexc("9aa7a8"), 0.45)

H = Huis("z_level6")
gang = dict(floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.05, MINT))
kam = lambda m: dict(floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(1.05, m))
H.room("gang", 0, 0, 34, 3.0, 2.7, **gang)
H.room("seh", 0.3, 3.15, 7.2, 9.6, 2.7, **kam(BLAUW))
H.room("wacht", 7.4, 3.15, 16.4, 9.6, 2.7, **kam(OKER))
H.room("zaal", 16.6, 3.15, 27.0, 9.6, 2.7, **kam(BLAUW))
H.room("foto", 27.2, 3.15, 33.8, 9.6, 2.7, **kam(MINT))
H.room("opslag", 0.3, -6.0, 5.6, -0.15, 2.7, floor=LINO, wall=STUC, ceil=PLA)
H.room("ok", 5.8, -8.5, 14.85, -0.15, 2.9, floor=TEGG, wall=TEGG, ceil=PLA)
H.room("gang2", 15.0, -21.0, 18.0, -0.15, 2.7, **gang)
H.room("dokter", 5.8, -19.0, 14.85, -11.0, 2.7, **kam(OKER))
H.room("apotheek", 18.15, -19.0, 27.5, -10.0, 2.7, floor=TEG, wall=STUC, ceil=PLA, plint=PLI)
H.room("kantine", 18.15, -8.5, 33.8, -0.15, 2.9, **kam(OKER))
H.door(2.0, 3.07, "z", 1.2, 2.15, KOZ)
H.door(12.0, 3.07, "z", 3.2, 2.3, KOZ)
H.door(20.4, 3.07, "z", 1.8, 2.15, KOZ)
H.door(29.2, 3.07, "z", 1.2, 2.15, KOZ)
H.door(4.2, -0.07, "z", 1.1, 2.15, KOZ)
H.door(9.6, -0.07, "z", 1.8, 2.15, KOZ)
H.door(16.5, -0.07, "z", 2.7, 2.4, KOZ)
H.door(24.0, -0.07, "z", 1.8, 2.15, KOZ)
H.door(18.07, -4.6, "x", 1.3, 2.15, KOZ)
H.door(14.92, -14.2, "x", 1.1, 2.15, KOZ)
H.door(18.07, -13.0, "x", 1.1, 2.15, KOZ)
MAAN = mat("maanraam", hexc("20303c"), 0.08, emit=(0.010, 0.018, 0.034, 1.0))
for x, w in ((3.9, 2.6), (18.8, 2.2), (21.8, 2.2), (24.8, 2.2)):
    H.window(x, 9.6, "z", w, 0.95, 1.3, frame=KOZ, glass=MAAN)
for x in (21.4, 26.0, 30.6):
    H.window(x, -8.5, "z", 2.8, 0.8, 1.6, frame=KOZ, glass=MAAN)
H.window(10.3, -19.0, "z", 2.6, 0.9, 1.4, frame=KOZ, glass=MAAN)
H.window(11.9, 9.6, "z", 5.0, 0.05, 2.35, frame=KOZ, glass=MAAN)
H.window(18.07, -16.6, "x", 1.6, 1.05, 1.0, frame=KOZ, glass=mat("raamglas", hexc("3c4c50"), 0.05))

# ---------------------------------------------------------------- lines on the floor: red = casualty, blue = pharmacy, green = theatre
def lijn(pts, c, w=0.09):
    m = mat("lijn_" + c, hexc(c), 0.55)
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        a, b = min(x0, x1) - w / 2, max(x0, x1) + w / 2
        c0, c1 = min(z0, z1) - w / 2, max(z0, z1) + w / 2
        H.quad([(a, 0.005, c1), (b, 0.005, c1), (b, 0.005, c0), (a, 0.005, c0)], m)


lijn([(2.0, 3.05), (2.0, 1.72), (33.6, 1.72)], "b03028")
lijn([(2.2, 3.05), (2.2, 1.52), (16.5, 1.52), (16.5, -13.0), (17.95, -13.0)], "2f62a8")
lijn([(1.8, 1.32), (9.6, 1.32), (9.6, 0.05)], "2f8a54")

# ---------------------------------------------------------------- hospital furniture
STOF = m_("gordijn", "9fc0b4", 0.95, tex="fabric", uv=3.0, double=True)


def gordijn(l=1.9, h=1.75, seed=0):
    """a curtain on a rail in the ceiling"""
    R = sp.rnd(seed)
    n = int(l / 0.045)
    V, F = [], []
    ph = R.uniform(0, 6)
    for i in range(n + 1):
        x = l * (i / n) - l / 2
        y = 0.045 * math.sin(i * 0.82 + ph) + 0.02 * math.sin(i * 0.31 + ph)
        for z, k in ((0.32, 1.25), (0.32 + h * 0.5, 1.0), (0.32 + h, 0.75)):
            V.append((x, y * k, z))
        if i:
            a = (i - 1) * 3
            F += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)]
    p = [mesh("doek", V, F, STOF, smooth=True), box((l + 0.3, 0.03, 0.035), (0, 0, 0.32 + h + 0.03), m=sp.CHR())]
    for x in (-l / 2, l / 2):
        p.append(cyl(0.008, 2.7 - 2.1, (x, 0, 2.4), seg=6, m=sp.CHR()))
    return join(p, "gordijn")


def monitor(on=True):
    S = mat("scherm_ecg", (0.02, 0.03, 0.03), 0.15, emit=(0.01, 0.035, 0.028, 1.0))
    G_ = mat("scherm_lijn", (0.1, 0.9, 0.4), 0.3, emit=(0.15, 1.0, 0.45, 4.0))
    p = [box((0.42, 0.10, 0.32), (0, 0, 1.32), bv=0.012, m=m_("apparaat", "c4c8c4", 0.45)), box((0.36, 0.006, 0.25), (0, -0.052, 1.33), m=S), sp.pipe([(0, 0.05, 0.08), (0, 0.05, 1.2)], 0.018, sp.CHR(), sm=False), box((0.40, 0.32, 0.12), (0, 0.02, 0.92), bv=0.01, m=m_("apparaat", "c4c8c4", 0.45))]
    for i in range(5):
        a = i * 1.2566
        p.append(sp.pipe([(0, 0.05, 0.10), (0.25 * math.cos(a), 0.05 + 0.25 * math.sin(a), 0.06)], 0.013, sp.CHR(), sm=False))
    for k in range(3 if on else 0):
        z = 1.42 - k * 0.075
        q = []
        for i in range(25):
            u = i / 24
            s = (u * 3) % 1
            y = 0.026 * (1.6 * math.exp(-((s - 0.4) / 0.035) ** 2) - 0.5 * math.exp(-((s - 0.47) / 0.03) ** 2) + 0.3 * math.exp(-((s - 0.7) / 0.07) ** 2)) if k == 0 else 0.012 * math.sin(u * 14 + k)
            q.append((-0.16 + 0.32 * u, -0.057, z + y))
        p.append(tube(q, r=0.0022, seg=4, n=1, m=G_, sm=False))
    return join(p, "monitor")


def oklamp():
    L = mat("lamp_ok", (0.9, 0.95, 1.0), 0.3, emit=(0.95, 1.0, 1.0, 9.0))
    W = sp.WIT()
    p = [cyl(0.10, 0.06, (0, 0, 2.87), m=W), cyl(0.03, 0.40, (0, 0, 2.66), m=W), sp.pipe([(0, 0, 2.50), (0.55, 0, 2.42), (0.60, 0, 2.18)], 0.026, W), sp.pipe([(0, 0, 2.55), (-0.5, 0.25, 2.55), (-0.62, 0.3, 2.35)], 0.024, W)]
    p += [lathe([(0.0, 0.10), (0.18, 0.09), (0.33, 0.03), (0.35, 0.0), (0.33, -0.01)], 32, W, loc=(0.60, 0, 2.10))]
    p += [lathe([(0.0, 0.08), (0.14, 0.07), (0.23, 0.02), (0.24, 0.0), (0.22, -0.01)], 28, W, loc=(-0.62, 0.3, 2.28))]
    for i in range(7):
        a, d = i * 1.0472, 0.20 if i < 6 else 0
        p.append(cyl(0.075, 0.012, (0.60 + d * math.cos(a), d * math.sin(a), 2.09), seg=18, m=L))
    p.append(cyl(0.16, 0.012, (-0.62, 0.3, 2.27), seg=22, m=L))
    return join(p, "oklamp")


def oktafel():
    G_ = m_("operatiedoek", "3f7a68", 0.95, tex="fabric", uv=5)
    p = [box((0.55, 0.85, 0.12), (0, 0, 0.06), bv=0.02, m=sp.GRIJS()), box((0.22, 0.32, 0.65), (0, 0, 0.42), bv=0.02, m=sp.GRIJS()), box((0.60, 2.0, 0.07), (0, 0, 0.80), bv=0.02, m=sp.ZW()), sp.soft((0.58, 1.96, 0.10), (0, 0, 0.88), G_, 0.5, 0.035, 2)]
    p.append(sp.soft((0.98, 1.05, 0.36), (0, -0.25, 0.78), G_, 0.5, 0.036, 4, 0.035))
    for s in (-1, 1):
        p.append(box((0.42, 0.11, 0.03), (s * 0.48, 0.45, 0.86), (0, 0, s * 0.15), bv=0.01, m=sp.ZW()))
    return join(p, "oktafel")


def tray(seed=0):
    """instrument trolley with a green cloth, clamps, scissors and a kidney dish"""
    R = sp.rnd(seed)
    C = sp.CHR()
    p = [box((0.70, 0.45, 0.02), (0, 0, z), bv=0.004, m=C) for z in (0.30, 0.88)] + [sp.pipe([(x, y, 0.06), (x, y, 0.95)], 0.011, C, sm=False) for x in (-0.33, 0.33) for y in (-0.2, 0.2)]
    p += [cyl(0.04, 0.025, (x, y, 0.04), "x", m=sp.RUB(), seg=12) for x in (-0.33, 0.33) for y in (-0.2, 0.2)]
    p.append(box((0.66, 0.41, 0.006), (0, 0, 0.895), m=m_("operatiedoek", "3f7a68", 0.95, tex="fabric", uv=5)))
    for i in range(9):
        x, a = -0.26 + i * 0.05, R.uniform(-0.1, 0.1)
        p.append(box((0.008, 0.17, 0.006), (x, 0.05, 0.905), (0, 0, a), m=C))
        p.append(cyl(0.013, 0.006, (x + 0.08 * a, -0.05, 0.905), seg=10, m=C))
    p.append(lathe([(0, 0), (0.07, 0), (0.10, 0.04), (0.095, 0.04), (0.065, 0.006), (0, 0.006)], 20, C, loc=(0.23, 0.05, 0.90)))
    return join(p, "instrumenten")


def koelkast():
    """fridge for medicine: lit from inside, a glass door, small boxes and ampoules"""
    W = sp.WIT()
    L = mat("lamp_koel", (0.9, 0.95, 1), 0.4, emit=(0.75, 0.95, 1.0, 3.2))
    p = [box((0.9, 0.04, 1.95), (0, 0.30, 0.98), m=W), box((0.9, 0.62, 0.32), (0, 0, 0.16), m=W), box((0.9, 0.62, 0.12), (0, 0, 1.92), m=W)] + [box((0.04, 0.62, 1.95), (s * 0.43, 0, 0.98), m=W) for s in (-1, 1)]
    p += [box((0.80, 0.02, 1.45), (0, 0.27, 1.08), m=L)]
    R = sp.rnd(4)
    for z in (0.36, 0.72, 1.08, 1.44):
        p.append(box((0.82, 0.46, 0.014), (0, 0.04, z), m=sp.CHR()))
        for i in range(8):
            c = ("d8d6cf", "4a7aa8", "b8443a", "d8b04a", "5a9a7a")[int(R.integers(5))]
            h = R.uniform(0.07, 0.16)
            p.append(box((0.075, 0.10, h), (-0.35 + i * 0.1, R.uniform(-0.06, 0.06), z + 0.007 + h / 2), m=m_("doosje_" + c, c, 0.6)))
    p += [box((0.88, 0.03, 0.05), (0, -0.32, z), m=sp.GRIJS()) for z in (0.34, 1.84)] + [box((0.05, 0.03, 1.55), (s * 0.42, -0.32, 1.09), m=sp.GRIJS()) for s in (-1, 1)]
    p.append(box((0.02, 0.03, 0.4), (0.36, -0.355, 1.1), m=sp.CHR()))
    p.append(text("MEDICIJNEN", 0.085, 0.003, m_("letters_blauw", "1f4a80", 0.5), (0, -0.312, 1.92), (P / 2, 0, 0)))
    return join(p, "koelkast")


def stelling(seed=0, w=1.8, kind=0):
    """rack with pots and boxes (0) or with folders (1)"""
    R = sp.rnd(seed)
    S = sp.GRIJS() if kind == 0 else sp.HOUTL()
    p = [box((w, 0.42, 0.028), (0, 0, z), m=S) for z in (0.12, 0.55, 0.98, 1.41, 1.84)] + [box((0.035, 0.42, 1.9), (s * (w / 2), 0, 0.95), m=S) for s in (-1, 1)]
    if kind:
        p.append(box((w, 0.012, 1.85), (0, 0.205, 0.95), m=S))
    for z in (0.134, 0.564, 0.994, 1.424):
        x = -w / 2 + 0.06
        while x < w / 2 - 0.12:
            if R.random() < 0.13:
                x += R.uniform(0.08, 0.3)
                continue
            if kind:
                t, h, c = R.uniform(0.035, 0.075), R.uniform(0.27, 0.32), ("7a2a24", "2c4a6a", "3a5a3c", "1e1e20", "b8a88a", "8a6a2c")[int(R.integers(6))]
                p.append(box((t - 0.004, 0.24, h), (x + t / 2, -0.04, z + h / 2), (0, R.uniform(-0.04, 0.04), 0), m=m_("map_" + c, c, 0.7)))
                x += t
            elif R.random() < 0.5:
                b, h, c = R.uniform(0.09, 0.2), R.uniform(0.09, 0.24), ("d8d6cf", "4a7aa8", "b8443a", "d8b04a", "5a9a7a", "e0ddd2")[int(R.integers(6))]
                p.append(box((b, 0.22, h), (x + b / 2, R.uniform(-0.06, 0.03), z + h / 2), (0, 0, R.uniform(-0.12, 0.12)), m=m_("doosje_" + c, c, 0.65)))
                x += b + 0.015
            else:
                c = ("c86a1c", "e0ddd2", "3a5a78")[int(R.integers(3))]
                h = R.uniform(0.09, 0.15)
                y = R.uniform(-0.1, 0.02)
                p += [cyl(0.034, h, (x + 0.04, y, z + h / 2), seg=8, m=m_("pot_" + c, c, 0.3)), cyl(0.036, 0.02, (x + 0.04, y, z + h + 0.01), seg=8, m=sp.WIT())]
                x += 0.085
    return join(p, "stelling")


def brancard(laken=True):
    C = sp.CHR()
    p = [box((0.62, 1.95, 0.04), (0, 0, 0.72), bv=0.01, m=C), sp.soft((0.60, 1.90, 0.10), (0, 0, 0.79), sp.ZW(), 0.5, 0.045)]
    for y in (-0.7, 0.7):
        for s in (-1, 1):
            p.append(sp.pipe([(s * 0.26, y, 0.10), (s * 0.26, -y * 0.55, 0.70)], 0.014, C, sm=False))
            p.append(cyl(0.075, 0.03, (s * 0.27, y, 0.075), "x", seg=16, m=sp.RUB()))
    for s in (-1, 1):
        p.append(sp.pipe([(s * 0.33, -0.5, 0.74), (s * 0.33, -0.5, 0.98), (s * 0.33, 0.5, 0.98), (s * 0.33, 0.5, 0.74)], 0.011, C, sm=False))
    if laken:
        p.append(sp.soft((0.76, 1.15, 0.12), (0.05, -0.3, 0.83), m_("laken", "d5d8d4", 0.95, tex="fabric", uv=5), 0.8, 0.035, 7, 0.045))
        p.append(sp.soft((0.24, 0.8, 0.5), (0.38, -0.3, 0.58), m_("laken", "d5d8d4", 0.95, tex="fabric", uv=5), 0.7, 0.036, 3, 0.05))
    return join(p, "brancard")


def stoelenrij(n=4, col="2f5a78"):
    K = m_("kuip_" + col, col, 0.45)
    p = [box((n * 0.56, 0.05, 0.05), (0, 0.02, 0.36), m=sp.GRIJS())]
    for s in (-1, 1):
        x = s * (n * 0.28 - 0.25)
        p += [box((0.05, 0.05, 0.34), (x, 0.02, 0.18), m=sp.GRIJS()), box((0.05, 0.5, 0.03), (x, 0.02, 0.015), bv=0.005, m=sp.GRIJS())]
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.56
        p += [box((0.48, 0.44, 0.035), (x, -0.02, 0.42), (0.06, 0, 0), bv=0.015, m=K), box((0.48, 0.035, 0.42), (x, 0.23, 0.66), (-0.16, 0, 0), bv=0.015, m=K)]
    return join(p, "stoelenrij")


def automaat():
    """vending machine that still works"""
    R = sp.rnd(3)
    p = [box((1.0, 0.75, 1.85), (0, 0.02, 0.925), bv=0.02, m=m_("automaat", "8a1f1c", 0.35)), box((0.68, 0.01, 1.25), (-0.10, -0.36, 1.12), m=mat("scherm_automaat", (0.6, 0.6, 0.6), 0.4, emit=(0.95, 0.90, 0.75, 0.40))), box((0.15, 0.012, 0.35), (0.37, -0.36, 1.2), bv=0.005, m=sp.ZW()), box((0.6, 0.014, 0.16), (-0.08, -0.36, 0.28), bv=0.005, m=sp.ZW())]
    for k in range(5):
        z = 0.62 + k * 0.235
        p.append(box((0.66, 0.05, 0.012), (-0.10, -0.38, z - 0.01), m=sp.CHR()))
        for i in range(7):
            if R.random() < 0.3:
                continue
            c = ("c8401c", "d8a81c", "2a6a3a", "2a4a8a", "7a3a1c", "e0ddd2")[int(R.integers(6))]
            p.append(box((0.070, 0.02, 0.15), (-0.38 + i * 0.093, -0.385, z + 0.075), (0, 0, R.uniform(-0.05, 0.05)), bv=0.004, m=m_("reep_" + c, c, 0.4)))
    p.append(text("SNACKS", 0.16, 0.004, m_("letters_wit", "f2ede0", 0.4), (-0.02, -0.36, 1.78), (P / 2, 0, 0)))
    return join(p, "automaat")


def alarm():
    """red lamp on the wall that flashes when the power goes"""
    return join([box((0.20, 0.05, 0.14), (0, 0, 0), bv=0.01, m=sp.ZW()), lathe([(0.0, 0.10), (0.05, 0.085), (0.065, 0.05), (0.065, 0.0)], 18, mat("alarm_rood", (0.35, 0.03, 0.02), 0.3, emit=(1.0, 0.05, 0.03, 9.0)), loc=(0, -0.025, 0), rot=(P / 2, 0, 0))], "alarm")


def lichtbak(n=2):
    """lit panel with x-ray pictures"""
    B = m_("foto_donker", "0a1016", 0.25)
    G_ = mat("scherm_bot", (0.6, 0.7, 0.75), 0.4, emit=(0.55, 0.72, 0.85, 1.5))
    p = [box((n * 0.46 + 0.06, 0.07, 0.60), (0, 0, 0), bv=0.01, m=sp.WIT())]
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.46
        p.append(box((0.42, 0.006, 0.52), (x, -0.037, 0), m=mat("scherm_bak", (0.5, 0.6, 0.65), 0.4, emit=(0.30, 0.42, 0.52, 1.0))))
        p.append(box((0.35, 0.004, 0.44), (x, -0.041, 0), m=B))
        if i % 2 == 0:  # ribs
            p.append(box((0.018, 0.003, 0.36), (x, -0.045, 0), m=G_))
            for k in range(7):
                z = 0.14 - k * 0.042
                for s in (-1, 1):
                    w = 0.06 + 0.05 * math.sin((k + 1) / 8 * P)
                    p.append(tube([(x, -0.045, z), (x + s * w, -0.045, z + 0.012), (x + s * (w + 0.02), -0.045, z - 0.035), (x + s * w * 0.6, -0.045, z - 0.055)], r=0.0045, seg=4, n=4, m=G_))
        else:  # a hand
            for k in range(5):
                a = 0.75 - k * 0.32
                q = (x + 0.03 * math.sin(a), -0.045, -0.04)
                l = (0.12, 0.17, 0.18, 0.17, 0.14)[k]
                for u0, u1 in ((0.2, 0.52), (0.56, 0.78), (0.81, 1.0)):
                    p.append(tube([(q[0] + math.sin(a) * l * 1.5 * u, -0.045, q[2] + math.cos(a) * l * 1.2 * u) for u in (u0, u1)], r=0.006, seg=5, n=1, m=G_, sm=False))
            for s in (-1, 1):
                p.append(box((0.018, 0.003, 0.14), (x + s * 0.016, -0.045, -0.14), m=G_))
    return join(p, "lichtbak")


def bureau(seed=0):
    p = [box((1.8, 0.80, 0.04), (0, 0, 0.75), bv=0.006, m=sp.HOUT())] + [box((0.42, 0.70, 0.72), (x, 0.02, 0.36), bv=0.006, m=sp.HOUT()) for x in (-0.68, 0.68)] + [box((0.95, 0.02, 0.5), (0, 0.3, 0.48), m=sp.HOUT())]
    p += [box((0.55, 0.045, 0.34), (0.15, 0.15, 1.03), bv=0.01, m=sp.ZW()), box((0.50, 0.006, 0.29), (0.15, 0.124, 1.03), m=mat("scherm_pc", (0.1, 0.1, 0.1), 0.2, emit=(0.20, 0.42, 0.62, 1.1))), box((0.16, 0.14, 0.10), (0.15, 0.17, 0.82), m=sp.ZW()), box((0.44, 0.15, 0.02), (0.15, -0.14, 0.78), bv=0.004, m=sp.ZW())]
    p += [box((0.21, 0.30, 0.006), (-0.45 + 0.02 * i, -0.05 + 0.03 * i, 0.775 + 0.006 * i), (0, 0, 0.3 * i), m=m_("papier", "d4d0c2", 0.9, double=True)) for i in range(4)]
    p += [cyl(0.04, 0.10, (-0.72, 0.18, 0.82), seg=14, m=m_("mok", "2c5a7a", 0.4))]
    return join(p, "bureau")


bed1, bed2, bed3 = sp.bed("8fa9b8"), sp.bed("a8bfc0", messy=1), sp.bed("b9b3a0", messy=1)
nk, nk0 = sp.nachtkast(1), sp.nachtkast(0)
inf, rol = sp.infuus(), sp.rolstoel()
mon, mof = monitor(), monitor(False)
br1, br2 = brancard(), brancard(False)
al = alarm()
rad = sp.radiator(1.4)
gd = [gordijn(1.9, seed=i) for i in range(3)]
rk0, rk1, rk2 = stelling(1), stelling(2), stelling(5)
map1, map2 = stelling(11, 1.6, 1), stelling(12, 1.6, 1)
st = sp.stoel("4a5a68")
st2 = sp.stoel("b0602c")
for o in (st, st2):
    decimate(o, 0.42)
kar = tray(1)

# casualty: Henk lies in the middle of the room
H.put(bed1, 4.9, 7.6, P, h=0.8)
H.put(mon, 3.85, 8.9, P + 0.35, h=1.2)
H.put(inf, 5.95, 8.4, 0.5, h=1.2)
H.put(gd[0], 6.35, 7.6, P / 2, col=False)
H.put(kar, 3.1, 8.9, P, h=0.9)
H.put(sp.kast(1.4, 1.0, 0.45, 3, sp.WIT()), 0.55, 7.8, P / 2)
H.put(lichtbak(2), 0.33, 5.3, P / 2, y=1.65, col=False)
H.put(sp.kast(1.0, 1.95, 0.45, 2, sp.WIT()), 6.9, 4.4, -P / 2)
H.put(rad, 2.0, 9.54, P, col=False)
H.put(rol, 1.0, 9.0, 2.4, h=0.9)
# waiting room
for x, z, r in ((9.4, 5.2, P / 2), (9.4, 7.6, P / 2), (12.6, 8.3, P), (13.0, 6.3, 0)):
    H.put(stoelenrij(4 if r in (0, P) else 3, "2f5a78" if z > 6 else "b0602c"), x, z, r, h=0.75)
H.put(automaat(), 8.0, 9.05, P, h=1.9)
balie = join([box((3.0, 0.10, 1.10), (0, -0.35, 0.55), bv=0.01, m=sp.WIT()), box((3.0, 0.02, 0.25), (0, -0.41, 0.75), m=m_("balie_band", "2f62a8", 0.5)), box((3.1, 0.75, 0.05), (0, 0, 1.10), bv=0.01, m=sp.HOUTL())] + [box((0.10, 0.7, 1.08), (s * 1.45, 0, 0.54), m=sp.WIT()) for s in (-1, 1)], "balie")
H.put(balie, 15.55, 6.6, -P / 2, h=1.1)
H.put(sp.bord("AANMELDEN", 1.4, 0.28, "1f4a80", "ffffff", 0.16), 16.37, 6.6, -P / 2, y=2.15, col=False)
H.put(sp.plant(1), 7.9, 3.7, 0, h=1.0)
H.put(sp.plant(2), 15.9, 9.1, 0, h=1.0)
# ward: six beds with curtains
for i, x in enumerate((18.0, 21.3, 24.6)):
    H.put((bed2, bed1, bed3)[i], x, 8.35, P, h=0.8)
    H.put(nk0 if i == 1 else nk, x + 0.85, 9.25, P, h=0.7)
    H.put((inf, mof, inf)[i], x - 0.75, 9.1, 0.4 + P, h=1.2)
    H.put(gd[i], x + 1.55, 8.35, P / 2, col=False)
for i, x in enumerate((23.0, 25.6)):
    H.put((bed3, bed2)[i], x, 4.35, 0, h=0.8)
    H.put(gd[2 - i], x - 1.05, 4.35, P / 2, col=False)
H.put(kar, 26.6, 6.6, -P / 2, h=0.9)
H.put(rol, 17.2, 4.3, 0.9, h=0.9)
# x-ray room
xr = join([box((0.75, 2.2, 0.10), (0, 0, 0.78), bv=0.02, m=sp.WIT()), box((0.4, 0.6, 0.72), (0, 0, 0.37), bv=0.02, m=sp.GRIJS()), box((0.12, 0.12, 2.6), (0.75, 0.6, 1.3), m=sp.WIT()), box((0.9, 0.14, 0.14), (0.35, 0.6, 2.0), bv=0.01, m=sp.WIT()), box((0.32, 0.36, 0.34), (0, 0.6, 1.80), bv=0.03, m=m_("apparaat", "c4c8c4", 0.45)), lathe([(0.10, 0.0), (0.14, -0.16)], 24, sp.ZW(), loc=(0, 0.6, 1.63))], "rontgen")
H.put(xr, 31.4, 6.7, P, h=0.9)
H.put(lichtbak(3), 33.77, 5.0, -P / 2, y=1.6, col=False)
H.put(bureau(), 28.4, 9.0, P, h=0.8)
H.put(sp.kast(1.0, 1.95, 0.45, 2, sp.WIT()), 27.5, 6.4, P / 2)
# store
H.put(rk0, 0.6, -2.0, P / 2)
H.put(rk1, 0.6, -4.2, P / 2)
H.put(rk2, 3.0, -5.72, 0)
H.put(sp.doos((0.5, 0.4, 0.35), 1), 5.1, -4.9, 0.2)
H.put(sp.doos((0.6, 0.45, 0.4), 2), 5.05, -4.3, 1.4)
H.put(sp.doos((0.45, 0.4, 0.3), 3, "b98f58"), 5.0, -4.6, 0.7, y=0.37, col=False)
H.put(br2, 5.2, -2.3, 0.02, h=0.9)
# theatre
H.put(oktafel(), 9.6, -5.0, 0, h=0.9)
H.put(oklamp(), 9.6, -5.0, 0.5, y=0, col=False)
H.put(kar, 11.2, -5.6, -P / 2, h=0.9)
H.put(tray(4), 8.0, -6.2, P / 2, h=0.9)
H.put(mon, 8.4, -7.4, 0.5, h=1.2)
H.put(mof, 11.6, -7.3, -0.6, h=1.2)
H.put(inf, 10.6, -6.9, 0.5, h=1.2)
H.put(sp.kast(1.8, 1.0, 0.5, 4, sp.CHR()), 13.0, -8.2, 0)
H.put(sp.kast(1.0, 1.95, 0.45, 2, sp.WIT()), 6.1, -7.2, P / 2)
was = join([box((1.6, 0.50, 0.30), (0, 0, 0.95), bv=0.03, m=sp.CHR()), box((1.45, 0.38, 0.02), (0, -0.02, 1.105), m=sp.GRIJS())] + [sp.pipe([(x, 0.18, 1.1), (x, 0.18, 1.45), (x, -0.05, 1.45), (x, -0.05, 1.38)], 0.014, sp.CHR()) for x in (-0.4, 0.4)], "wasbak")
H.put(was, 14.6, -3.4, -P / 2, h=1.1)
H.put(br1, 6.6, -2.2, 0.05, h=0.9)
# doctor's office
H.put(bureau(), 9.2, -15.6, P / 2, h=0.8)
H.put(st, 8.1, -15.6, P / 2, h=0.8)
H.put(st2, 10.6, -16.4, -P / 2 - 0.3, h=0.8)
H.put(st2, 10.5, -14.9, -P / 2 + 0.2, h=0.8)
H.put(map1, 7.2, -11.24, P)
H.put(map2, 9.0, -11.24, P)
H.put(map1, 12.6, -18.75, 0)
H.put(lichtbak(3), 5.83, -13.2, P / 2, y=1.6, col=False)
H.put(sp.schilderij(1.0, 0.7, 2), 5.83, -16.4, P / 2, y=1.6, col=False)
H.put(sp.plant(0), 6.3, -18.5, 0, h=1.0)
bank = join([box((0.68, 1.9, 0.5), (0, 0, 0.27), bv=0.01, m=sp.WIT()), sp.soft((0.70, 1.9, 0.14), (0, 0, 0.58), m_("kunstleer", "31454c", 0.45), 0.5, 0.045, 3), sp.soft((0.6, 0.45, 0.13), (0, 0.72, 0.70), m_("kunstleer", "31454c", 0.45), 0.8, 0.035, 5)], "onderzoeksbank")
H.put(bank, 13.9, -12.4, 0, h=0.7)
# pharmacy
KF = [26.1, -18.55]
H.put(koelkast(), KF[0], KF[1], 0)
H.put(koelkast(), KF[0] - 1.0, KF[1], 0)
for i, (x, z) in enumerate(((21.0, -12.4), (23.6, -12.4), (21.0, -15.0), (23.6, -15.0))):
    H.put((rk0, rk1, rk2)[i % 3], x, z, 0, h=1.9)
    H.put((rk1, rk2, rk0)[i % 3], x, z - 0.44, P, h=1.9)
for i in range(3):
    H.put((rk2, rk0, rk1)[i], 27.24, -11.4 - 2.0 * i, -P / 2)
H.put((rk1), 20.3, -18.74, 0)
H.put((rk2), 22.3, -18.74, 0)
H.put(join([box((1.7, 0.7, 0.9), (0, 0, 0.45), bv=0.01, m=sp.WIT()), box((1.8, 0.8, 0.04), (0, 0, 0.92), bv=0.006, m=sp.CHR())] + [cyl(0.03, 0.10, (-0.6 + 0.09 * i, 0.1 * (i % 2), 0.99), seg=12, m=m_("pot_" + ("c86a1c", "e0ddd2")[i % 2], ("c86a1c", "e0ddd2")[i % 2], 0.3)) for i in range(7)], "werkblad"), 19.0, -16.6, P / 2, h=0.95)
# canteen
tf = [sp.tafel(1.4, 0.8, seed=4), sp.tafel(1.4, 0.8, seed=6)]
for i, (x, z, r) in enumerate(((21.0, -5.8, 0.05), (25.0, -6.0, -0.08), (29.2, -5.7, 0.1), (21.6, -2.6, -0.05), (28.0, -2.7, 0.2))):
    H.put(tf[i % 2], x, z, r)
    for j, (dx, dz, a) in enumerate(((-0.35, 0.8, 0), (0.4, -0.8, P), (0.35, 0.85, 0.2), (-0.4, -0.8, P + 0.2))):
        if (i + j) % 4 == 1:
            continue
        H.put((st, st2)[i % 2], x + dx, z + dz, a, h=0.8)
H.put(place(copy(st2), (0, 0, 0.27), (P / 2, 0, 0)), 23.2, -4.2, 0.9, y=0, h=0.55)
buf = join([box((4.2, 0.8, 0.88), (0, 0, 0.44), bv=0.01, m=sp.CHR()), box((4.3, 0.9, 0.04), (0, 0, 0.90), bv=0.006, m=sp.HOUTL()), box((3.6, 0.02, 0.45), (0, -0.2, 1.3), m=m_("glasplaat", "9fb4b8", 0.05)), box((3.7, 0.35, 0.03), (0, -0.05, 1.54), m=sp.CHR()), box((3.4, 0.30, 0.012), (0, 0.0, 1.52), m=mat("lamp_buffet", (0.9, 0.8, 0.6), 0.4, emit=(1.0, 0.75, 0.45, 2.5)))] + [lathe([(0, 0), (0.12, 0), (0.17, 0.05), (0.16, 0.05), (0.11, 0.01), (0, 0.01)], 20, m_("bord_wit", "e2e0d8", 0.3), loc=(-1.6 + 0.4 * i, 0.12, 0.92)) for i in range(8)], "buffet")
H.put(buf, 33.0, -4.2, -P / 2, h=1.0)
H.put(automaat(), 19.0, -8.0, 0, h=1.9)
H.put(sp.schilderij(1.2, 0.8, 5), 18.18, -2.4, P / 2, y=1.6, col=False)
# corridors
for x in (6.6, 26.2):
    H.put(sp.leuning(3.6), x, 2.97, P, y=0.95, col=False)
H.put(sp.leuning(3.0), 13.0, 0.03, 0, y=0.95, col=False)
H.put(sp.leuning(5.0), 15.03, -5.0, P / 2, y=0.95, col=False)
H.put(br1, 7.2, 2.45, P / 2 + 0.06, h=0.9)
H.put(br2, 23.2, 2.5, P / 2 - 0.05, h=0.9)
H.put(rol, 14.4, 0.55, 0.7, h=0.9)
H.put(inf, 27.6, 0.5, 0.2, h=1.2)
H.put(br1, 15.6, -9.4, 0.08, h=0.9)
H.put(kar, 17.6, -7.4, -P / 2 + 0.2, h=0.9)
H.put(sp.doos((0.5, 0.4, 0.35), 5), 32.9, 0.6, 0.4)
H.put(sp.doos((0.6, 0.45, 0.4), 6), 33.2, 1.3, 1.1)
br4 = place(copy(br2), (0, 0, 0.42), (0, P / 2, 0))
H.put(br4, 31.0, 1.5, 0.5, y=0, h=0.75)
lift = join([box((2.0, 0.05, 2.2), (0, 0, 1.1), m=sp.CHR()), box((0.012, 0.06, 2.15), (0, -0.002, 1.08), m=sp.ZW()), box((2.3, 0.10, 0.12), (0, -0.02, 2.26), bv=0.005, m=sp.GRIJS())] + [box((0.12, 0.10, 2.3), (s * 1.09, -0.02, 1.15), bv=0.005, m=sp.GRIJS()) for s in (-1, 1)] + [box((0.12, 0.02, 0.22), (1.27, -0.02, 1.15), bv=0.004, m=sp.ZW())], "lift")
H.put(lift, 16.5, -20.96, 0, y=0, col=False)
H.put(lift, 33.95, 1.55, -P / 2, y=0, col=False)
for i, (x, z, r) in enumerate(((5, 1.5, 1.4), (12, 1.5, 1.3), (20, 1.4, 1.3), (29, 1.6, 1.2), (16.5, -6, 1.3), (16.4, -16, 1.4), (11, -13.4, 1.5), (13, 5.0, 1.5), (22, 6.4, 1.3), (22.4, -17, 1.1), (4.2, 5.2, 0.9))):
    H.put(sp.rommel(i + 20, 9, r), x, z, i, y=0.004, col=False)
# signs
B_ = lambda t, w, bg="1f4a80", e=0.5: sp.bord(t, w, 0.24, bg, "ffffff", 0.13, e)
H.put(B_("SPOEDEISENDE HULP", 1.9, "a02820"), 2.0, 2.97, P, y=2.38, col=False)
H.put(B_("WACHTKAMER", 1.4), 12.0, 2.97, P, y=2.5, col=False)
H.put(B_("VERPLEEGAFDELING", 1.8), 20.4, 2.97, P, y=2.38, col=False)
H.put(B_("RÖNTGEN", 1.1), 29.2, 2.97, P, y=2.38, col=False)
H.put(B_("OPSLAG", 0.95), 4.2, 0.03, 0, y=2.38, col=False)
H.put(B_("OPERATIEKAMER", 1.6, "1f6a44"), 9.6, 0.03, 0, y=2.38, col=False)
H.put(B_("KANTINE", 1.05), 24.0, 0.03, 0, y=2.38, col=False)
H.put(B_("APOTHEEK", 1.2, "2f62a8", 1.0), 17.97, -13.0, -P / 2, y=2.38, col=False)
H.put(B_("DR. DE WIT", 1.1), 15.03, -14.2, P / 2, y=2.38, col=False)
H.put(B_("KANTINE", 1.05), 17.97, -4.6, -P / 2, y=2.38, col=False)
H.put(B_("<  DOKTER    APOTHEEK  >", 2.4, "2f62a8", 1.0), 16.5, -9.6, 0, y=2.52, col=False)
for x, z, r in ((7.9, 0.04, 0), (22.0, 2.96, P), (30.9, 0.04, 0), (15.04, -8.6, P / 2), (17.96, -10.2, -P / 2), (17.96, -18.0, -P / 2), (13.4, -0.19, P), (0.34, 6.6, P / 2), (7.44, 6.4, P / 2), (26.96, 7.2, -P / 2), (14.81, -16.6, -P / 2), (22.6, -10.04, P), (18.19, -6.8, P / 2), (33.76, -1.2, -P / 2), (2.6, -0.19, P), (27.24, 8.2, P / 2)):
    H.put(al, x, z, r, y=2.25, col=False)
# doors that stand open for good
D = sp.deur(col="7f9aa0", glass=True)
for x, z, r in ((1.42, 3.15, -1.65), (3.67, -0.15, 1.9), (28.62, 3.15, -1.55)):
    o = copy(D)
    place(o, (x, -z, 0), (0, 0, r))
    H.props.append(o)

# ---------------------------------------------------------------- lamps
on, off = sp.tl(col=(0.92, 1.0, 0.98)), sp.tl(on=False)
cold, warm = (0.84, 0.98, 1.0), (1.0, 0.86, 0.66)
for x, z, y, r, a, e, c in (
    (2.6, 1.5, 2.7, 0, 1, 34, cold), (7.4, 1.5, 2.7, 0, 0, 0, cold), (12.0, 1.5, 2.7, 0, 1, 34, cold), (16.5, 1.5, 2.7, 0, 1, 26, cold), (21.0, 1.5, 2.7, 0, 0, 0, cold), (25.4, 1.5, 2.7, 0, 1, 32, cold), (30.6, 1.5, 2.7, 0, 1, 20, cold),
    (16.5, -4.0, 2.7, P / 2, 0, 0, cold), (16.5, -8.4, 2.7, P / 2, 1, 30, cold), (16.5, -13.4, 2.7, P / 2, 1, 30, cold), (16.5, -18.2, 2.7, P / 2, 0, 0, cold),
    (4.4, 6.6, 2.7, 0, 1, 44, cold), (2.2, 6.6, 2.7, 0, 0, 0, cold), (10.0, 6.4, 2.7, 0, 0, 0, cold), (13.6, 6.4, 2.7, 0, 1, 34, cold), (19.6, 6.2, 2.7, 0, 1, 30, cold), (24.0, 6.2, 2.7, 0, 0, 0, cold),
    (30.4, 6.4, 2.7, 0, 0, 0, cold), (2.8, -3.0, 2.7, 0, 1, 24, cold), (7.4, -2.4, 2.9, 0, 0, 0, cold), (12.6, -2.6, 2.9, 0, 1, 22, cold),
    (10.2, -13.4, 2.7, 0, 1, 26, warm), (10.2, -17.0, 2.7, 0, 0, 0, warm), (22.3, -11.0, 2.7, 0, 1, 30, cold), (22.3, -17.0, 2.7, 0, 1, 30, cold), (25.6, -14.0, 2.7, 0, 0, 0, cold),
    (21.4, -4.4, 2.9, 0, 0, 0, warm), (26.0, -4.4, 2.9, 0, 1, 34, warm), (30.4, -4.4, 2.9, 0, 0, 0, warm)):
    H.put(on if a else off, x, z, r, y=y, col=False)
    if a:
        H.lamp(x, z, y - 0.075, (1.18, 0.25), e, c, ry=r)
H.lamp(9.6 + 0.60 * math.cos(0.5), -5.0 - 0.60 * math.sin(0.5), 2.05, (0.5, 0.5), 60, (0.9, 1.0, 1.0))
H.lamp(KF[0], KF[1] + 0.35, 1.1, (0.8, 1.3), 14, (0.75, 0.95, 1.0), down=P / 2, ry=P)
H.lamp(KF[0] - 1.0, KF[1] + 0.35, 1.1, (0.8, 1.3), 14, (0.75, 0.95, 1.0), down=P / 2, ry=P)
H.lamp(8.0 - 0.1, 8.60, 1.1, (0.7, 1.2), 7, (1.0, 0.92, 0.75), down=P / 2, ry=0)
H.lamp(19.0 - 0.1, -7.55, 1.1, (0.7, 1.2), 7, (1.0, 0.92, 0.75), down=P / 2, ry=P)
H.lamp(32.9, -4.2, 1.48, (0.3, 3.2), 12, (1.0, 0.75, 0.45))
for x, z, w in ((3.9, 9.5, 2.4), (18.8, 9.5, 2.0), (21.8, 9.5, 2.0), (24.8, 9.5, 2.0), (11.9, 9.5, 4.8)):
    H.lamp(x, z, 1.6, (w, 1.2), 5 if w < 4 else 11, (0.40, 0.60, 1.0), down=P / 2, ry=0)
for x in (21.4, 26.0, 30.6):
    H.lamp(x, -8.4, 1.6, (2.6, 1.4), 7, (0.40, 0.60, 1.0), down=P / 2, ry=P)
# the red alarm lamps
RD = (1.0, 0.075, 0.04)
for x, z, r, e in ((7.9, 0.16, 0, 34), (22.0, 2.84, P, 34), (30.9, 0.16, 0, 26), (15.16, -8.6, P / 2, 34), (17.84, -18.0, -P / 2, 30), (13.4, -0.31, P, 34), (0.46, 6.6, P / 2, 32), (7.56, 6.4, P / 2, 34), (26.84, 7.2, -P / 2, 34), (14.69, -16.6, -P / 2, 32), (22.6, -10.16, P, 34), (18.31, -6.8, P / 2, 34), (33.64, -1.2, -P / 2, 30), (2.6, -0.31, P, 26), (27.36, 8.2, P / 2, 28)):
    H.lamp(x, z, 2.25, (0.10, 0.10), e, RD, group=1, down=P / 2, ry=r)
H.spots = dict(start=[2.5, 5.3, P + 0.6], henk=[4.9, 7.6], kast=[2.0, -5.0], bijl=[5.05, 0.25], ok=[11.2, -5.6], dokter=[8.2, -15.6], koel=[KF[0], KF[1]],
    geweer=[31.9, -4.2], patronen=[[32.0, -5.6], [28.4, 8.3], [6.6, -17.6]], ehbo=[[1.3, -5.2], [26.4, 5.2], [22.4, -17.6]], pijn=[[13.9, -7.5], [29.2, -2.7], [18.0, 7.0]],
    deuren=dict(ok=[9.6, -0.07], zaal=[20.4, 3.07], kantine=[24.0, -0.07], dokter=[14.92, -14.2], apo=[18.07, -13.0], kan2=[18.07, -4.6]))
if os.environ.get("TEL"):
    T = {}
    for o in H.props:
        k = o.name.split(".")[0]
        a = T.setdefault(k, [0, 0])
        a[0] += len(o.data.polygons)
        a[1] += 1
    for k, v in sorted(T.items(), key=lambda q: -q[1][0])[:22]:
        print(k, *v)
    sys.exit()
if __name__ == "__main__":
    H.build(res=1792, spp=48, skyE=0.0, sky=(0.35, 0.45, 0.7),
        show=[((2.2, 1.65, 4.0), (5.0, 0.9, 8.2), 80), ((1.0, 1.65, 1.5), (12, 1.3, 1.4), 80), ((9.6, 1.65, -0.8), (9.6, 0.9, -7), 85), ((16.5, 1.65, -2), (16.6, 1.3, -16), 80), ((13.8, 1.65, -14.2), (7, 1.0, -15.6), 85), ((19.2, 1.65, -11.0), (26, 1.0, -18), 85), ((19.4, 1.65, -1.4), (31, 1.0, -6), 85), ((20.4, 1.65, 3.8), (24, 0.9, 9), 85), ((12, 1.65, 3.6), (11, 0.9, 9), 85)] if SHOW else None)
