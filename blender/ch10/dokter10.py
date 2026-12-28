"""Chapter 10, level 6 and 7: hands that press on a chest, the defibrillator, a chair, a white coat on its hook,
and your old house with the green shutters.  -> b_dok, b_oud"""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from autos import *
from lib import fbm, setcol
import spul as sp

P = math.pi
SHOW = os.environ.get("SHOW")
KL = lambda c, r=0.7, m=0.0: mat("d_" + c, hexc(c), r, m)
HUID = lambda: mat("oudhand", hexc("c89a7c"), 0.55)
CH = lambda: mat("chroom", hexc("c4c6c9"), 0.25, 0.9)
HT = lambda c="8a6238": mat("hout_" + c, hexc(c), 0.7, tex="wood", uv=1.2)
ST = lambda c, uv=5: mat("stof_" + c, hexc(c), 0.95, tex="fabric", uv=uv)


def spiegel(h):
    co = getco(h)
    co[:, 0] *= -1
    setco(h, co)
    h.data.flip_normals()


def handen():
    """both hands on top of each other, arms straight up and back; the heel of the hand in the origin, down = -z, away from you = +y"""
    p = []
    for s, z, r in ((1, 0.018, 0.0), (-1, 0.052, 0.55)):
        h = hand("h", curl=(10, 14, 10) if s > 0 else (30, 34, 22), m=HUID(), arm=JAS("eef0f2"), armlen=0.62, armdir=(0.34, -1.0, 0.80), thumb=((-0.75, 0.55, -0.15), (-0.45, 0.85, -0.15), (-0.2, 0.95, -0.2)))
        if s < 0:
            spiegel(h)
        h.data.transform(Matrix.Translation(Vector((0, 0.0, z))) @ Matrix.Rotation(r * 0.5 - 0.30 * s, 4, "Z") @ Matrix.Translation(Vector((0, 0.01, 0))))
        p.append(h)
    return join(p, "handen")


def aed():
    G_, R_, W_ = KL("2a8a4a", 0.45), KL("c02a20", 0.45), KL("f2f2ee", 0.5)
    p = [box((0.30, 0.24, 0.09), (0, 0, 0.045), bv=0.02, seg=3, m=G_), box((0.26, 0.20, 0.02), (0, 0, 0.092), bv=0.006, m=KL("1c2022", 0.5)), box((0.11, 0.06, 0.006), (-0.06, 0.05, 0.104), bv=0.002, m=mat("d_scherm", (0.1, 0.3, 0.2), 0.3, emit=(0.15, 0.7, 0.35, 1.2))),
         cyl(0.024, 0.014, (0.07, 0.04, 0.106), seg=20, bv=0.003, m=KL("e88a18", 0.4)), cyl(0.016, 0.012, (0.07, -0.03, 0.105), seg=18, bv=0.003, m=KL("38b050", 0.4)), text("AED", 0.05, 0.003, W_, (-0.06, -0.04, 0.1035), (0, 0, 0), bold=True),
         box((0.30, 0.03, 0.22), (0, 0.135, 0.20), (-0.35, 0, 0), bv=0.014, m=G_), box((0.10, 0.004, 0.10), (0, 0.112, 0.19), (-0.35, 0, 0), m=W_), box((0.07, 0.006, 0.022), (0, 0.108, 0.189), (-0.35, 0, 0), m=R_), box((0.022, 0.006, 0.07), (0, 0.108, 0.189), (-0.35, 0, 0), m=R_)]
    for s in (-1, 1):
        p.append(tube([(0.1, 0, 0.08), (0.2, 0.1 * s, 0.03), (0.34, 0.14 * s, 0.012), (0.44, 0.10 * s, 0.012)], r=0.003, seg=6, n=8, m=KL("e0e0dc")))
        p.append(box((0.11, 0.08, 0.004), (0.47, 0.10 * s, 0.012), bv=0.0018, m=W_))
    return join(p, "aed")


def stoel():
    """an armchair with wings, for a lady of ninety-two"""
    S, H = ST("6a3a44"), HT("5a3820")
    q = lambda d, l, r=(0, 0, 0), b=0.05: box(d, l, r, bv=b, seg=4, m=S)
    p = [q((0.56, 0.58, 0.16), (0, 0.02, 0.41)), q((0.72, 0.60, 0.16), (0, -0.02, 0.28), b=0.03), q((0.60, 0.18, 0.80), (0, -0.27, 0.76), (0.14, 0, 0), 0.07), q((0.44, 0.12, 0.20), (0, -0.20, 1.02), (0.14, 0, 0), 0.05)]
    for s in (-1, 1):
        p.append(q((0.13, 0.62, 0.36), (0.345 * s, 0.0, 0.46), b=0.055))
        p.append(q((0.10, 0.26, 0.46), (0.325 * s, -0.22, 0.90), (0.14, 0, 0.12 * s), 0.045))
        for y in (-0.26, 0.24):
            p.append(cyl(0.020, 0.21, (0.29 * s, y, 0.105), seg=12, r2=0.027, m=H))
    return join(p, "stoel")


def decimate_(o, k):
    decimate(o, k)
    return o


def jas():
    """a white coat on a hook on the wall; the wall is at y = 0, you look along +y"""
    W, B = ST("eceef0", 6), KL("9ab0c8")
    s = Sdf(0.02)
    s.ell((0, -0.07, 1.42), (0.21, 0.055, 0.10)).ell((0, -0.075, 1.12), (0.20, 0.06, 0.34)).ell((0, -0.08, 0.78), (0.23, 0.065, 0.30))
    for k in (-1, 1):
        s.cap((0.17 * k, -0.07, 1.42), (0.235 * k, -0.075, 1.02), 0.052, 0.046).cap((0.235 * k, -0.075, 1.02), (0.22 * k, -0.09, 0.74), 0.046, 0.04)
    def fold(Q):
        return -0.012 * (fbm(Q[..., 0] * 26, Q[..., 2] * 3.2, 3, 5, ridged=True) - 0.4)
    o = s.mesh(0.010, W, "jas", noise=fold, smooth=1)
    decimate(o, 0.5)
    boxuv(o, 6)
    p = [o, box((0.40, 0.02, 0.05), (0, -0.01, 1.60), bv=0.006, m=HT())]
    p.append(tube([(0, -0.01, 1.60), (0, -0.07, 1.60), (0, -0.08, 1.63)], r=0.007, seg=8, n=5, m=CH()))
    p += [tube([(-0.10, -0.135, 1.50), (-0.04, -0.142, 1.30), (0, -0.142, 1.18)], r=0.005, seg=6, n=5, m=B), tube([(0.10, -0.135, 1.50), (0.04, -0.142, 1.30), (0, -0.142, 1.18)], r=0.005, seg=6, n=5, m=B), box((0.09, 0.006, 0.028), (0.10, -0.138, 1.30), bv=0.002, m=KL("2a5a9a", 0.4)), text("DR. VAN DAM", 0.012, 0.002, KL("f4f4f0"), (0.10, -0.142, 1.296), (P / 2, 0, 0))]
    for z in (1.1, 0.96, 0.82):
        p.append(cyl(0.009, 0.006, (0.012, -0.142, z), "y", seg=12, m=KL("d0d4d8", 0.4)))
    # the stethoscope around the hook
    p.append(tube([(0.0, -0.09, 1.62), (-0.13, -0.10, 1.45), (-0.09, -0.15, 1.20), (0.0, -0.155, 1.12), (0.02, -0.155, 0.98)], r=0.006, seg=8, n=8, m=KL("1a1c20", 0.4)))
    p.append(tube([(0.0, -0.09, 1.62), (0.13, -0.10, 1.45), (0.09, -0.15, 1.20), (0.0, -0.155, 1.12)], r=0.006, seg=8, n=8, m=KL("1a1c20", 0.4)))
    p.append(cyl(0.024, 0.014, (0.02, -0.155, 0.96), "y", seg=20, bv=0.003, m=CH()))
    return join(p, "jas")


# ------------------------------------------------------------------ the old house, front at y = 0, looking from -y
def muur(x0, x1, z0, z1, gaten, m, y=0.0, d=0.28):
    """a wall with holes: strips around every opening"""
    p = []
    xs = sorted({x0, x1, *[g[0] for g in gaten], *[g[1] for g in gaten]})
    for a, b in zip(xs, xs[1:]):
        k = sorted([(g[2], g[3]) for g in gaten if g[0] <= a and g[1] >= b])
        z = z0
        for u, v in k + [(z1, z1)]:
            if u > z + 1e-4:
                p.append(box((b - a, d, u - z), ((a + b) / 2, y + d / 2, (z + u) / 2), m=m))
            z = v
    return p


def oudhuis():
    W = mat("d_stuc", hexc("e6e0d0"), 0.9, tex="z_stuc", uv=0.5)
    B = mat("d_steen", hexc("8a4a38"), 0.9, tex="z_baksteen", uv=0.8)
    K = KL("f2efe6", 0.45)
    GR = KL("1f5a3c", 0.4)
    PA = mat("d_pan", hexc("8a3a24"), 0.7, tex="z_golf", uv=1.4)
    GL = mat("d_glas", hexc("1a2226"), 0.06, 0.1)
    GD = ST("d8cdb4", 4)
    ZK = mat("d_zink", hexc("8a9094"), 0.45, 0.6)
    p = []
    ra = [(-3.1, -1.5, 0.95, 2.45), (1.7, 3.3, 0.95, 2.45), (-3.0, -1.7, 3.65, 4.95), (-0.65, 0.65, 3.65, 4.95), (1.8, 3.1, 3.65, 4.95)]
    deur = (-0.52, 0.52, 0.18, 2.45)
    p += muur(-4.0, 4.0, 0.0, 0.62, [(deur[0], deur[1], 0.18, 0.62)], B, -0.02, 0.32)
    p += muur(-4.0, 4.0, 0.62, 5.35, ra + [(deur[0], deur[1], 0.62, deur[3])], W)
    for s in (-1, 1):
        p.append(box((0.28, 7.6, 5.35), (s * 3.86, 3.95, 2.675), m=W))
    p.append(box((8.0, 0.28, 5.35), (0, 7.75, 2.675), m=W))
    # windows: frames, glass, curtains, sills, shutters
    for i, (a, b, u, v) in enumerate(ra):
        cx, cz, w, h = (a + b) / 2, (u + v) / 2, b - a, v - u
        for q in ((w, 0.07, 0.07, cx, u + 0.035), (w, 0.07, 0.07, cx, v - 0.035), (0.07, 0.07, h, a + 0.035, cz), (0.07, 0.07, h, b - 0.035, cz), (0.05, 0.06, h, cx, cz), (w, 0.06, 0.045, cx, v - 0.42)):
            p.append(box((q[0], q[1], q[2]), (q[3], 0.10, q[4]), bv=0.006, seg=1, m=K))
        p.append(box((w, 0.012, h), (cx, 0.115, cz), m=GL))
        for s in (-1, 1):
            c = [((a + 0.12 + 0.05 * j if s < 0 else b - 0.12 - 0.05 * j), 0.175 + 0.016 * (j % 2)) for j in range(6)]
            p += [box((0.05, 0.012, h - 0.12), (x, y, cz), (0, 0, 0.5 * (1 if j % 2 else -1)), m=GD) for j, (x, y) in enumerate(c)]
        p.append(box((w + 0.16, 0.20, 0.06), (cx, -0.06, u - 0.03), bv=0.008, seg=1, m=KL("6a6a66", 0.8)))
        for s in (-1, 1):
            x = a - 0.27 if s < 0 else b + 0.27
            p.append(box((0.46, 0.045, h + 0.04), (x, -0.035, cz), bv=0.006, seg=1, m=GR))
            for zz in (-0.25, 0.25):
                p.append(box((0.30, 0.02, h * 0.38), (x, -0.062, cz + zz * h), bv=0.008, seg=1, m=GR))
            p.append(sphere(0.035, (x, -0.075, cz), (1, 0.3, 1), seg=10, rings=6, m=K))
    # flower boxes downstairs
    for a, b, u, v in ra[:2]:
        p.append(box((b - a - 0.1, 0.20, 0.18), ((a + b) / 2, -0.16, u - 0.13), bv=0.01, seg=1, m=GR))
        rs = np.random.RandomState(int(a * 10) + 99)
        for j in range(46):
            q = ((a + 0.12) + rs.rand() * (b - a - 0.24), -0.16 + (rs.rand() - 0.5) * 0.2, u - 0.02 + rs.rand() * 0.14)
            p.append(sphere(0.035 + rs.rand() * 0.025, q, (1, 1, 0.7), seg=7, rings=5, m=KL(("c22a34", "3a6a2c", "3a6a2c", "d84a50")[j % 4])))
    # the porch, steps, number, bell, letter slot in the door (its own thing: it opens)
    p += [box((1.7, 0.9, 0.10), (0, -0.55, 2.62), bv=0.02, m=K), box((1.5, 0.62, 0.18), (0, -0.28, 0.09), bv=0.02, m=KL("7a7a74", 0.9))]
    for s in (-1, 1):
        p.append(tube([(0.75 * s, -0.02, 2.05), (0.75 * s, -0.45, 2.56)], r=0.03, seg=8, n=1, m=K))
        p.append(box((0.09, 0.10, 2.30), (s * 0.565, -0.02, 1.33), bv=0.008, seg=1, m=K))
    p.append(box((1.22, 0.10, 0.09), (0, -0.02, 2.49), bv=0.008, seg=1, m=K))
    p += [box((0.17, 0.012, 0.17), (0.88, -0.008, 1.62), bv=0.004, m=KL("1c3a6a", 0.3)), text("14", 0.12, 0.004, KL("f4f4f0"), (0.88, -0.016, 1.578), (P / 2, 0, 0), bold=True), cyl(0.028, 0.02, (0.82, -0.012, 1.35), "y", seg=16, m=mat("d_mes", hexc("c8a040"), 0.3, 0.9)),
          sphere(0.10, (-0.88, -0.10, 2.02), (0.8, 0.8, 1.1), seg=16, rings=10, m=mat("d_lampje", (1, 0.9, 0.7), 0.4, emit=(1, 0.8, 0.5, 0.8)))]
    # the hall behind the door
    p += [box((1.3, 3.0, 0.04), (0, 1.75, 0.18), m=mat("d_vloer", hexc("8a6a4a"), 0.6, tex="wood", uv=1.0)), box((0.05, 3.0, 2.4), (-0.67, 1.75, 1.35), m=mat("d_beh", hexc("c8b890"), 0.9, tex="z_behang", uv=0.7)), box((0.05, 3.0, 2.4), (0.67, 1.75, 1.35), m=mat("d_beh", hexc("c8b890"), 0.9, tex="z_behang", uv=0.7)),
          box((1.35, 0.05, 2.4), (0, 3.2, 1.35), m=mat("d_beh", hexc("c8b890"), 0.9, tex="z_behang", uv=0.7)), box((1.35, 3.0, 0.04), (0, 1.75, 2.54), m=K), box((0.8, 0.04, 2.0), (0, 3.16, 1.2), bv=0.01, m=K)]
    for j in range(5):
        p.append(box((0.32, 0.03, 0.40), (0.63, 0.8 + 0.45 * j, 1.6), (0, 0, P / 2), bv=0.006, seg=1, m=HT("5a3a20")))
    # the roof
    for s in (-1, 1):
        L = math.hypot(4.35, 2.9)
        p.append(box((8.7, L, 0.12), (0, 3.95 + s * 2.1, 5.3 + 1.42), (-s * math.atan2(2.9, 4.35), 0, 0), m=PA))
    for s in (-1, 1):
        p.append(extrude([(-4.0, 0), (4.0, 0), (0, 2.72)], 0.28, W, loc=(s * 3.86 - 0.14, 3.95, 5.33), rot=(P / 2, 0, P / 2)))
    p += [box((8.7, 0.16, 0.14), (0, -0.33, 5.28), bv=0.02, m=K), tube([(-3.93, -0.30, 5.2), (-3.93, -0.07, 4.9), (-3.93, -0.07, 0.1)], r=0.04, seg=10, n=4, m=ZK), box((0.62, 0.62, 1.4), (2.2, 4.6, 8.3), m=B), box((0.74, 0.74, 0.10), (2.2, 4.6, 9.02), m=KL("6a6a66"))]
    huis = join(p, "oudhuis")
    # the door, hinge at x = -0.5
    d = [box((1.02, 0.06, 2.24), (0.51, 0, 1.12), bv=0.006, m=GR), box((0.34, 0.075, 0.5), (0.30, 0, 1.72), bv=0.01, m=GR), box((0.34, 0.075, 0.5), (0.72, 0, 1.72), bv=0.01, m=GR), box((0.76, 0.075, 0.7), (0.51, 0, 0.62), bv=0.01, m=GR), box((0.30, 0.09, 0.06), (0.51, 0, 1.14), bv=0.006, m=mat("d_mes", hexc("c8a040"), 0.3, 0.9)), sphere(0.035, (0.92, -0.06, 1.08), seg=14, rings=8, m=mat("d_mes", hexc("c8a040"), 0.3, 0.9))]
    for x in (0.30, 0.72):
        d.append(box((0.24, 0.085, 0.34), (x, 0, 1.75), m=GL))
    # a low garden wall with a gate opening, 8 m wide
    w = []
    for a, b in ((-4.0, -0.7), (0.7, 4.0)):
        w += [box((b - a, 0.22, 0.62), ((a + b) / 2, 0, 0.31), m=B), box((b - a + 0.06, 0.30, 0.07), ((a + b) / 2, 0, 0.655), bv=0.012, m=KL("8a8a84", 0.9))]
    for s in (-1, 1):
        w += [box((0.34, 0.34, 0.95), (s * 0.75, 0, 0.475), m=B), box((0.42, 0.42, 0.08), (s * 0.75, 0, 0.99), bv=0.015, m=KL("8a8a84", 0.9))]
    return [huis, join(d, "ouddeur"), join(w, "tuinmuur")]


def paraplu():
    """the guide's umbrella, held high so that nobody gets lost"""
    p = [tube([(0, 0, -0.45), (0, 0, 0.52)], r=0.008, seg=8, n=1, m=CH()), tube([(0, 0, -0.45), (0, 0, -0.56), (0.03, 0, -0.60), (0.07, 0, -0.57)], r=0.012, seg=8, n=6, m=HT())]
    n = 8
    vs, fs, cs = [(0, 0, 0.50)], [], []
    for r, z in ((0.18, 0.47), (0.36, 0.38), (0.50, 0.24)):
        for i in range(n * 4):
            a = i / (n * 4) * 2 * P
            k = 1 - 0.09 * abs(math.sin(a * n / 2)) * (r / 0.5) ** 2
            vs.append((math.cos(a) * r * k, math.sin(a) * r * k, z + 0.02 * abs(math.sin(a * n / 2)) * r))
    m = n * 4
    for i in range(m):
        fs.append((0, 1 + i, 1 + (i + 1) % m))
        for q in range(2):
            fs.append((1 + q * m + i, 1 + (q + 1) * m + i, 1 + (q + 1) * m + (i + 1) % m, 1 + q * m + (i + 1) % m))
    o = mesh("doek", vs, fs, mat("d_plu", hexc("d8701c"), 0.7, double=True), smooth=False)
    p.append(o)
    return join(p, "paraplu")


if __name__ == "__main__":
    reset()
    which = sys.argv[1] if len(sys.argv) > 1 else "dok"
    al = [handen(), aed(), stoel(), jas()] if which == "dok" else oudhuis() + [paraplu()]
    bake_ao(al, dist=0.4 if which == "dok" else 1.2, samples=10, strength=0.8, spread=which == "dok")
    print([(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in al], flush=True)
    export("b_" + which, al)
    if SHOW:
        if which == "dok":
            for i, o in enumerate(al):
                o.location.x = [-0.9, -0.3, 0.7, 1.7][i]
            al[0].location.z = 0.3
            box((90, 90, 0.02), (0, 0, -0.02), m=KL("6a7a7a", 0.9))
            shot(OUT + "/img/b_dok.png", (0.4, -3.2, 1.7), (0.4, 0, 0.65), 45, (1300, 700), 14)
        else:
            al[1].location = (-0.51, 0.12, 0.19)
            al[2].location = (0, -4.2, 0)
            al[3].location = (3.2, -5.5, 2.0)
            box((900, 900, 0.02), (0, 0, -0.02), m=KL("5a7a4a", 0.9))
            shot(OUT + "/img/b_oud.png", (-6, -13, 3.2), (0, 0, 3.0), 45, (1300, 800), 14)
