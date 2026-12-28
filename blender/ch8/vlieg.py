"""Level 10: an old biplane that sprays the cure, seen from its open cockpit (eye at the origin, y forward),
and the birthday table with a cake for somebody of seventy."""
from wapens import grip
from zbody import *
from common import dial
import spul as sp
import json

P = math.pi
SHOW = bool(os.environ.get("SHOW"))
m_ = sp.m_
GEEL = lambda: mat("doekgeel", hexc("d8a21c"), 0.45, tex="fabric", uv=2.2, bump=0.12)
ROOD = lambda: mat("doekrood", hexc("a8281c"), 0.45, tex="fabric", uv=2.2, bump=0.12)
LEER = lambda: mat("leerbruin", hexc("5a3420"), 0.6, tex="leather", uv=3.0)
PANEEL = lambda: mat("paneelzwart", (0.022, 0.022, 0.024), 0.55, tex="leather", uv=5.0, bump=0.3)
STL = lambda: mat("staal_kaal", hexc("9a9c9c"), 0.35, 0.85, tex="z_staal", uv=0.33, bump=0.3)
HOUT = lambda: mat("vleughout", hexc("9a6a3a"), 0.45, tex="wood", uv=1.0, bump=0.3)


def vleugel(y, z, span, chord, m, tip, dih=0.0, gap=0.0):
    """wing with ribs that show through the cloth; y = leading edge"""
    prof = [(0, 0.0), (0.03, 0.045), (0.12, 0.085), (0.30, 0.105), (0.55, 0.085), (0.80, 0.045), (1.0, 0.004), (0.8, -0.012), (0.5, -0.025), (0.2, -0.030), (0.05, -0.022)]
    p = []
    for s in (-1, 1):
        S = []
        n = 27
        for i in range(n):
            u = i / (n - 1)
            x = gap + (span / 2 - gap) * u
            k = 1 - 0.55 * max(0, (u - 0.90) / 0.10) ** 2
            r = 1.0 if i % 2 == 0 else 0.90
            S.append([(s * x, y - chord * (a * k + (1 - k) * 0.45), z + dih * x + b * chord * (r if 0.1 < a < 0.95 else 1) * (0.6 + 0.4 * k)) for a, b in prof])
        o = loft(S if s > 0 else [q[::-1] for q in S], m, "vl", closed=True, caps=True, smooth=40)
        p.append(o)
        # red tips
        q = getco(o)
        c = np.ones((len(q), 3))
        w = ss(span / 2 - 0.85, span / 2 - 0.82, np.abs(q[:, 0]))
        c = c * (1 - w[:, None]) + np.array(tip) * w[:, None]
        setcol(o, c)
    return p


def vliegtuig():
    G_, S, L, Z = GEEL(), STL(), LEER(), sp.ZW()
    p = []
    # nose: from the windscreen to the engine
    secs = []
    for y, w, h, zc in ((0.50, 0.46, 0.40, -0.62), (0.75, 0.465, 0.42, -0.62), (1.2, 0.455, 0.42, -0.63), (1.8, 0.44, 0.42, -0.64), (2.3, 0.42, 0.42, -0.65)):
        secs.append([(w * math.copysign(abs(math.cos(a)) ** 0.75, math.cos(a)), y, zc + h * math.copysign(abs(math.sin(a)) ** 0.85, math.sin(a))) for a in np.linspace(0, 2 * P, 41)[:-1]])
    p.append(loft(secs, G_, "neus", closed=True, caps=False, smooth=40))
    for y in (0.78, 1.25, 1.80):
        p.append(tube([(0.47 * math.cos(a), y, -0.625 + 0.428 * math.copysign(abs(math.sin(a)) ** 0.85, math.sin(a))) for a in np.linspace(0.12, P - 0.12, 25)], r=0.006, seg=6, n=1, m=S))
    p.append(cyl(0.055, 0.05, (0.0, 1.05, -0.195), seg=20, bv=0.006, m=S))  # filler cap
    p.append(text("AVONDROOD AIR", 0.085, 0.002, m_("letterrood", "8a1c14", 0.5), (0, 1.52, -0.205), (0, 0, 0)))
    # engine: a ring of cylinders in a red cowling
    p.append(lathe([(0.50, 0.42), (0.545, 0.36), (0.56, 0.2), (0.555, 0.0), (0.53, -0.02), (0.53, 0.0), (0.53, 0.3), (0.48, 0.40), (0.50, 0.42)], 48, ROOD(), loc=(0, 2.32, -0.66), rot=(-P / 2, 0, 0)))
    for i in range(9):
        a = i * 2 * P / 9 + 0.2
        c = join([cyl(0.075, 0.30, (0, 0, 0.33), seg=14, m=S)] + [cyl(0.088, 0.008, (0, 0, 0.22 + 0.03 * k), seg=14, m=S) for k in range(8)])
        p.append(place(c, (0, 2.50, -0.66), (0, a, 0)))
    p += [cyl(0.16, 0.30, (0, 2.62, -0.66), "y", seg=24, bv=0.02, m=S), lathe([(0.12, 0), (0.115, 0.08), (0.06, 0.17), (0, 0.19)], 24, ROOD(), loc=(0, 2.88, -0.66), rot=(-P / 2, 0, 0))]
    for s in (-1, 1):
        p.append(tube([(s * 0.40, 2.35, -0.95), (s * 0.52, 2.1, -1.02), (s * 0.55, 1.4, -1.05)], r=0.05, seg=12, n=5, m=m_("roest", "5a3a2a", 0.7, 0.5)))
    # sides of the cockpit, leather roll round the edge
    for s in (-1, 1):
        p.append(loft([[(s * 0.47, y, -1.5), (s * 0.475, y, -0.9), (s * 0.47, y, -0.45), (s * 0.45, y, -0.44), (s * 0.44, y, -0.9), (s * 0.44, y, -1.5)] for y in (0.55, 0.0, -0.8)], G_, "zij", closed=True, caps=True, smooth=40))
    p.append(tube([(-0.43, -0.75, -0.43), (-0.455, -0.3, -0.435), (-0.455, 0.2, -0.435), (-0.40, 0.44, -0.38), (-0.22, 0.53, -0.265), (0, 0.55, -0.235), (0.22, 0.53, -0.265), (0.40, 0.44, -0.38), (0.455, 0.2, -0.435), (0.455, -0.3, -0.435), (0.43, -0.75, -0.43)], r=0.026, seg=12, n=6, m=L))
    # panel
    p.append(extrude([(-0.42, -0.95), (0.42, -0.95), (0.42, -0.42), (0.30, -0.32), (0.12, -0.265), (-0.12, -0.265), (-0.30, -0.32), (-0.42, -0.42)], 0.02, PANEEL()))
    p[-1].data.transform(Matrix.Translation((0, 0.515, 0)) @ Matrix.Rotation(P / 2, 4, "X"))
    rot = (P / 2, 0, 0)
    y = 0.49
    for n, r, mx, st, sub, x, z, u, red, val in (("snel", 0.060, 250, 50, 5, -0.145, -0.40, "KM/U", 200, 0.55), ("hoog", 0.060, 200, 50, 5, 0.0, -0.375, "METER", None, 0.2), ("toer", 0.060, 30, 5, 5, 0.145, -0.40, "RPM X100", 25, 0.7), ("olie", 0.038, 8, 2, 2, -0.27, -0.43, "OLIE", 7, 0.5), ("brand", 0.038, 4, 1, 2, 0.27, -0.43, "BRANDSTOF", None, 0.8)):
        q, nd = dial(n, r, mx, st, sub, (x, y, z), rot, u, red)
        a = math.radians(220 - 260 * val)
        nd.matrix_basis = nd.matrix_basis @ Matrix.Rotation(a, 4, "Z")
        apply_tf(nd)
        p += q + [nd]
    for i, x in enumerate((-0.33, -0.26, 0.26, 0.33)):
        p += [cyl(0.011, 0.04, (x, 0.48, -0.53), "y", seg=10, m=S), sphere(0.016, (x, 0.455, -0.53), seg=10, rings=8, m=m_("knop" + str(i), ("a81c14", "e8e4d8", "c8a020", "2f62a8")[i], 0.35))]
    p.append(box((0.16, 0.004, 0.030), (0, 0.488, -0.475), m=m_("messing", "b08a3a", 0.3, 0.9)))
    p.append(text("NIET ZWEVEN BOVEN 70", 0.0125, 0.001, sp.ZW(), (0, 0.4845, -0.479), rot))
    # photo of the family, stuck to the panel
    p.append(box((0.075, 0.003, 0.055), (0.375, 0.487, -0.43), (0, 0.15, 0), m=m_("fotorand", "e8e2d0", 0.6)))
    p.append(box((0.062, 0.003, 0.042), (0.375, 0.485, -0.43), (0, 0.15, 0), m=m_("fotolucht", "7a9ab0", 0.5)))
    for i, c in enumerate(("a8281c", "2f62a8", "c8a020", "4a7a3a")):
        p.append(box((0.010, 0.003, 0.022), (0.352 + i * 0.015, 0.483, -0.436 - i * 0.002), (0, 0.15, 0), m=m_("foto" + c, c, 0.6)))
    # windscreen
    GL = mat("vliegruit", hexc("b8d0d8"), 0.03, 0.0, alpha=0.16, double=True)
    A = [(-0.30, 0.50, -0.30), (-0.13, 0.64, -0.235), (0.13, 0.64, -0.235), (0.30, 0.50, -0.30)]
    B = [(-0.265, 0.44, -0.10), (-0.12, 0.545, -0.045), (0.12, 0.545, -0.045), (0.265, 0.44, -0.10)]
    for i in range(3):
        p.append(mesh("ruit", [A[i], A[i + 1], B[i + 1], B[i]], [(0, 1, 2, 3)], GL, smooth=False))
    for i in range(4):
        p.append(tube([A[i], B[i]], r=0.0075, seg=8, n=1, m=S))
    p += [tube(B, r=0.0075, seg=8, n=1, m=S, sm=False), tube(A, r=0.0075, seg=8, n=1, m=S, sm=False)]
    # wings, struts, wires
    TIP = (0.75, 0.16, 0.12)
    p += vleugel(2.15, 1.02, 9.4, 1.45, G_, TIP, 0.012)
    p += vleugel(1.72, -1.12, 9.0, 1.40, G_, TIP, 0.040, 0.40)
    H_ = HOUT()

    def stijl(a, b, r=0.026):
        o = tube([a, b], r=r, seg=10, n=1, m=H_, flat=0.45, up=(0, 1, 0))
        return o

    for s in (-1, 1):
        p += [stijl((s * 0.37, 1.85, -0.47), (s * 0.62, 1.85, 1.03)), stijl((s * 0.40, 0.95, -0.47), (s * 0.62, 1.05, 1.04))]
        p += [stijl((s * 3.35, 1.45, -0.98), (s * 3.35, 1.85, 1.08), 0.034), stijl((s * 3.35, 0.70, -0.98), (s * 3.35, 1.05, 1.08), 0.034)]
        for a, b in (((s * 0.62, 1.85, 1.02), (s * 3.33, 1.45, -0.97)), ((s * 0.45, 1.5, -1.0), (s * 3.33, 1.85, 1.07)), ((s * 0.62, 1.05, 1.02), (s * 3.33, 0.70, -0.97)), ((s * 0.45, 0.8, -1.0), (s * 3.33, 1.05, 1.07)), ((s * 3.35, 1.45, -0.98), (s * 3.35, 1.05, 1.07))):
            p.append(tube([a, b], r=0.0045, seg=5, n=1, m=S))
        # spray bar with nozzles under the lower wing
        p.append(tube([(s * 0.5, 0.26, -1.16), (s * 4.3, 0.26, -1.03)], r=0.018, seg=8, n=1, m=S))
        for i in range(13):
            x = 0.7 + i * 0.29
            p.append(cyl(0.012, 0.07, (s * x, 0.26, -1.19 + 0.034 * (x - 0.5)), seg=6, m=m_("messing", "b08a3a", 0.3, 0.9)))
        for x in (1.2, 2.6, 3.9):
            p.append(tube([(s * x, 0.26, -1.15 + 0.034 * x), (s * x, 0.42, -1.10 + 0.04 * x)], r=0.010, seg=6, n=1, m=S))
    return join(p, "vliegtuig")


def knuppel():
    """stick with the right hand, pivot at the floor (origin)"""
    p = [tube([(0, 0, 0), (0, 0.01, 0.25), (0, -0.02, 0.45)], r=0.016, seg=12, n=6, m=STL()), tube([(0, -0.02, 0.43), (0, -0.03, 0.50), (0, -0.032, 0.57)], r=[0.021, 0.023, 0.020], seg=14, n=4, m=sp.ZW()), cyl(0.012, 0.012, (0, -0.035, 0.578), seg=12, m=m_("knop0", "a81c14", 0.35))]
    p += grip("handR", (0.0, -0.03, 0.505), (-0.55, 0.70, 0.12), (0.75, 0.15, 0.15), side="R", curl=(62, 82, 46), shoulder=(0.24, -0.52, 0.36), armlen=0.36, tris=4400)
    return join(p, "knuppel")


def gashendel():
    p = [cyl(0.010, 0.18, (0, 0, 0.09), seg=10, m=STL()), sphere(0.024, (0, 0, 0.19), seg=14, rings=10, m=m_("knop2", "c8a020", 0.35)), box((0.05, 0.20, 0.05), (0, 0, -0.02), bv=0.008, m=sp.ZW())]
    p += grip("handL", (0.0, 0.0, 0.185), (0.35, 0.80, -0.10), (0.15, 0.10, 0.95), side="L", curl=(50, 70, 40), shoulder=(-0.12, -0.50, 0.04), armlen=0.34, tris=4200)
    return join(p, "gashendel")


# ------------------------------------------------------------------ the party
def taart():
    C, B, CH = m_("glazuur", "f0e4d4", 0.35), m_("roze", "c86a7a", 0.4), m_("chocolade", "3a1c10", 0.4)
    p = [cyl(0.42, 0.02, (0, 0, 0.01), seg=48, bv=0.005, m=m_("schaal", "e8e6e0", 0.2))]
    z = 0.02
    for r, h in ((0.36, 0.13), (0.27, 0.12), (0.18, 0.11)):
        p.append(cyl(r, h, (0, 0, z + h / 2), seg=64, bv=0.018, seg2=3, m=C) if False else cyl(r, h, (0, 0, z + h / 2), seg=64, bv=0.018, m=C))
        n = int(r * 90)
        for i in range(n):
            a = 2 * P * i / n
            p.append(sphere(0.014, (r * math.cos(a), r * math.sin(a), z + 0.012), (1, 1, 0.9), seg=8, rings=6, m=B))
        # chocolate that runs down
        R = sp.rnd(int(r * 100))
        V = []
        k = 96
        dr = [0.02 + 0.045 * R.random() ** 2 for _ in range(k // 4)]
        for i in range(k):
            a = 2 * P * i / k
            d = dr[i // 4] * (math.sin((i % 4 + 0.5) / 4 * P) ** 0.8) + 0.012
            V.append((a, d))
        Vv = [((r + 0.004) * math.cos(a), (r + 0.004) * math.sin(a), z + h - 0.004) for a, d in V] + [((r + 0.006) * math.cos(a), (r + 0.006) * math.sin(a), z + h - d) for a, d in V] + [((r - 0.02) * math.cos(a), (r - 0.02) * math.sin(a), z + h + 0.004) for a, d in V] + [(0, 0, z + h + 0.005)]
        F = []
        for i in range(k):
            j = (i + 1) % k
            F += [(i, k + i, k + j, j), (i, j, 2 * k + j, 2 * k + i), (2 * k + i, 2 * k + j, 3 * k)]
        p.append(recalc(mesh("druip", Vv, F, CH)) or bpy.context.scene.objects[-1])
        z += h
    # the number
    for s, x in (("7", -0.055), ("0", 0.055)):
        p.append(text(s, 0.17, 0.022, mat("goudcijfer", hexc("f0b820"), 0.35, 0.15, emit=(1.0, 0.62, 0.08, 0.35)), (x, 0, z + 0.01), (P / 2, 0, 0), bold=True))
    # seventy candles: 34 + 22 + 14
    K = []
    cols = ("c8302a", "2f62a8", "e0b020", "3a8a4a", "b050a0")
    for r, zz, n in ((0.32, 0.155, 34), (0.235, 0.275, 22), (0.15, 0.385, 14)):
        for i in range(n):
            a = 2 * P * i / n + r * 7
            x, y = r * math.cos(a), r * math.sin(a)
            p.append(cyl(0.0052, 0.062, (x, y, zz + 0.028), seg=8, m=m_("kaars_" + cols[i % 5], cols[i % 5], 0.45)))
            p.append(cyl(0.0009, 0.010, (x, y, zz + 0.063), seg=4, m=sp.ZW()))
            K.append([round(x, 4), round(zz + 0.070, 4), round(-y, 4)])
    print("KAARSEN", len(K), json.dumps(K), flush=True)
    json.dump(K, open(OUT + "/taart.json", "w"))
    return join([o for o in p if o], "taart")


def feesttafel(L=4.4):
    R = sp.rnd(4)
    W = mat("tafellaken", hexc("e8e2d4"), 0.9, tex="fabric", uv=2.0, bump=0.3)
    p = [box((L, 1.1, 0.03), (0, 0, 0.745), bv=0.01, m=W)]
    n = 60
    for s in (-1, 1):  # cloth that hangs down in folds
        V = []
        for k, z in enumerate((0.75, 0.62, 0.46)):
            V += [(-L / 2 + L * i / n, s * (0.55 + 0.012 * k * (1 + math.sin(i * 1.3 + s))), z) for i in range(n + 1)]
        F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(2) for i in range(n)]
        p.append(mesh("rok", V, F if s < 0 else [f[::-1] for f in F], mat("tafellaken2", hexc("e8e2d4"), 0.9, tex="fabric", uv=2.0, bump=0.3, double=True)))
    for x in (-L / 2 + 0.2, L / 2 - 0.2):
        for y in (-0.4, 0.4):
            p.append(cyl(0.03, 0.74, (x, y, 0.37), seg=10, m=sp.HOUT()))
    BRD, GL, TH = m_("bordje", "e8e6e0", 0.2), mat("glasje", hexc("d8e8ea"), 0.03, 0, alpha=0.35), m_("limonade", "c8501c", 0.1)
    for i in range(10):
        x, y = -1.85 + (i // 2) * 0.92, (-0.36, 0.36)[i % 2]
        if abs(x) < 0.5:
            continue
        p.append(lathe([(0, 0.004), (0.06, 0.004), (0.095, 0.014), (0.097, 0.017), (0.06, 0.008), (0, 0.008)], 24, BRD, loc=(x, y, 0.762)))
        p += [cyl(0.032, 0.10, (x + 0.16, y * 0.8, 0.812), seg=14, m=GL), cyl(0.028, 0.06, (x + 0.16, y * 0.8, 0.795), seg=12, m=TH)]
        p.append(box((0.008, 0.13, 0.004), (x - 0.13, y, 0.764), m=sp.CHR()))
        c = ("c8302a", "2f62a8", "e0b020", "3a8a4a")[i % 4]
        p.append(lathe([(0.055, 0), (0.0, 0.16)], 16, m_("hoed_" + c, c, 0.6), loc=(x + 0.02, y * 0.55, 0.762)))
    for x, y, c, s in ((-1.5, 0.05, "c8302a", 0.22), (-1.2, -0.05, "2f62a8", 0.16), (1.35, 0.05, "3a8a4a", 0.24), (1.68, -0.02, "e0b020", 0.17)):  # presents
        p += [box((s, s * 0.8, s * 0.7), (x, y, 0.762 + s * 0.35), (0, 0, x), bv=0.004, m=m_("pak_" + c, c, 0.45)), box((s * 1.02, s * 0.14, s * 0.72), (x, y, 0.762 + s * 0.35), (0, 0, x), m=m_("lint", "f0e8d0", 0.4)), box((s * 0.14, s * 0.82, s * 0.72), (x, y, 0.762 + s * 0.35), (0, 0, x), m=m_("lint", "f0e8d0", 0.4)), sp.pipe([(x, y, 0.762 + s * 0.7), (x - s * 0.25, y, 0.762 + s * 0.95), (x - s * 0.1, y + 0.02, 0.762 + s * 0.72), (x + s * 0.25, y, 0.762 + s * 0.95), (x, y, 0.762 + s * 0.7)], 0.008, m_("lint", "f0e8d0", 0.4), 6)]
    for x in (-0.75, 0.85):
        p.append(lathe([(0, 0), (0.038, 0), (0.04, 0.02), (0.04, 0.19), (0.016, 0.25), (0.016, 0.31), (0.019, 0.315), (0, 0.32)], 18, m_("fles", "1a3a20", 0.08), loc=(x, 0.12, 0.76)))
    return join(p, "feesttafel")


def slinger(L=7.0, seed=0):
    """bunting between two points, hangs through; along x, ends at z = 0"""
    p = []
    f = lambda x: -0.55 * (1 - (2 * x / L) ** 2)
    p.append(tube([(x, 0, f(x)) for x in np.linspace(-L / 2, L / 2, 25)], r=0.006, seg=5, n=1, m=sp.TOUW() if hasattr(sp, "TOUW") else WITK()))
    n = int(L / 0.30)
    C = ("c8302a", "e8e2d4", "2f62a8", "e0b020", "3a8a4a")
    for i in range(n):
        x = -L / 2 + (i + 0.5) * L / n
        z = f(x)
        p.append(mesh("vlag", [(x - 0.11, 0, z), (x + 0.11, 0, z), (x, 0.03 * math.sin(i * 2.1), z - 0.26)], [(0, 1, 2)], mat("vlag_" + C[i % 5], hexc(C[i % 5]), 0.8, tex="fabric", uv=3.0, bump=0.2, double=True), smooth=False))
    return join(p, "slinger")


def WITK():
    return mat("touwwit", hexc("d8d4c8"), 0.9)


def ballonnen():
    R = sp.rnd(9)
    p = []
    for i, c in enumerate(("c8302a", "2f62a8", "e0b020", "3a8a4a", "b050a0")):
        a = i * 1.26
        x, y, z = 0.24 * math.cos(a), 0.24 * math.sin(a), 2.35 + 0.18 * (i % 3)
        p.append(lathe([(0, -0.19), (0.02, -0.17), (0.09, -0.11), (0.145, 0.0), (0.135, 0.08), (0.08, 0.145), (0, 0.165)], 20, m_("ballon_" + c, c, 0.18), loc=(x, y, z)))
        p.append(sp.pipe([(x, y, z - 0.18), (x * 0.6, y * 0.6, 1.7), (0, 0, 1.1)], 0.0025, WITK(), 4))
    p.append(cyl(0.02, 1.15, (0, 0, 0.57), seg=8, m=sp.HOUT()))
    return join(p, "ballonnen")


def toestel():
    """the same aeroplane from outside, light, for the picture at the party"""
    G_, S = GEEL(), STL()
    secs = [[(w * math.cos(a), y, z + h * math.sin(a)) for a in np.linspace(0, 2 * P, 17)[:-1]] for y, w, h, z in ((2.35, 0.40, 0.40, 0), (1.0, 0.47, 0.48, 0), (-0.5, 0.45, 0.46, 0), (-2.4, 0.22, 0.28, 0.08), (-4.2, 0.05, 0.14, 0.14))]
    p = [loft(secs, G_, "romp", closed=True, caps=True, smooth=40), lathe([(0.0, 0.0), (0.53, 0.0), (0.56, 0.15), (0.50, 0.42), (0.2, 0.42), (0.1, 0.6), (0, 0.62)], 24, ROOD(), loc=(0, 2.3, 0), rot=(-P / 2, 0, 0))]
    p += vleugel(2.15, 1.66, 9.4, 1.45, G_, (0.75, 0.16, 0.12), 0.012) + vleugel(1.72, -0.48, 9.0, 1.4, G_, (0.75, 0.16, 0.12), 0.04, 0.40)
    for s in (-1, 1):
        for a, b in (((s * 0.4, 1.85, 0.3), (s * 0.62, 1.85, 1.68)), ((s * 0.4, 1.0, 0.35), (s * 0.62, 1.0, 1.68)), ((s * 3.35, 1.45, -0.34), (s * 3.35, 1.85, 1.7)), ((s * 3.35, 0.7, -0.34), (s * 3.35, 1.05, 1.7))):
            p.append(tube([a, b], r=0.03, seg=6, n=1, m=HOUT()))
        p += [tube([(s * 0.35, 1.5, -0.35), (s * 0.95, 1.6, -1.25)], r=0.035, seg=6, n=1, m=S), cyl(0.36, 0.13, (s * 1.0, 1.6, -1.25), "x", seg=20, bv=0.03, m=sp.RUB()), box((1.35, 0.75, 0.05), (s * 0.72, -4.0, 0.2), bv=0.02, m=G_)]
    p.append(extrude([(-4.6, 0.1), (-3.5, 0.15), (-3.9, 1.1), (-4.5, 1.2), (-4.8, 0.8)], 0.05, ROOD()))
    p[-1].data.transform(Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))))
    p += [box((0.7, 1.1, 0.03), (0, -0.1, 0.44), m=sp.ZW()), box((0.09, 0.02, 2.5), (0, 2.95, 0), (0, 0.5, 0), m=HOUT()), cyl(0.1, 0.06, (0, -4.2, -0.25), "x", seg=10, m=sp.RUB())]
    return join(p, "toestel")


if __name__ == "__main__":
    reset()
    a = [vliegtuig(), knuppel(), gashendel()]
    b = [taart(), feesttafel(), slinger(), ballonnen(), toestel()]
    for o in a + b:
        o["name"] = o.name
        print(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons), flush=True)
    bake_ao(a[:1], dist=0.5, samples=20, strength=0.85)
    bake_ao(b[:2], dist=0.25, samples=20, strength=0.85)
    bake_ao(b[4:], dist=1.0, samples=16, strength=0.8)
    export("z_vlieg", a + b)
    if SHOW:
        a[1].location = (0.02, 0.22, -0.98)
        a[2].location = (-0.40, 0.18, -0.68)
        for o, l in zip(b, ((0, -20, 0.76), (0, -20, 0), (0, -18.8, 2.8), (2.8, -19.5, 0), (-8, -12, 1.6))):
            o.location = l
        shot(f"{OUT}/img/v0.png", (0, 0, 0), (0, 5, -0.6), 68 * 1.5, (1100, 620), 24)
        shot(f"{OUT}/img/v1.png", (0, -21.6, 1.6), (0, -20, 0.95), 60, (900, 560), 24)
