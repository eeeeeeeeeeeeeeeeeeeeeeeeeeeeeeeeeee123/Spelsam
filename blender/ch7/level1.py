"""Level 1, the motorbike test: exam ground with cones, plank, traffic light, building and people."""
from body import *

reset()

W = mat("wit", hexc("e9e7e1"), 0.5)
O = mat("kegel", hexc("f04a10"), 0.45)
GR = mat("grijs", hexc("7d8084"), 0.5, 0.6)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)


def cone():
    b = box((0.30, 0.30, 0.028), (0, 0, 0.014), bv=0.012, m=O)
    p = [b, lathe([(0.118, 0.028), (0.112, 0.045), (0.080, 0.20)], 24, O), lathe([(0.0803, 0.20), (0.055, 0.32)], 24, W), lathe([(0.055, 0.32), (0.040, 0.39)], 24, O),
         lathe([(0.0402, 0.39), (0.030, 0.44)], 24, W), lathe([(0.030, 0.44), (0.021, 0.485), (0.013, 0.49), (0.013, 0.47)], 24, O)]
    return join(p, "kegel")


def plank():
    # ramp, beam, ramp; along +y from 0 to 10
    m = mat("hout", (0.95, 0.9, 0.82), 0.7, tex="wood", uv=0.8)
    p = [box((0.42, 8.6, 0.09), (0, 5.0, 0.075), bv=0.01, m=m)]
    for y, s in ((0.36, 1), (9.64, -1)):
        q = extrude([(-0.36, 0), (0.36, 0), (0.36 * s, 0.12), (0.30 * s, 0.12)] if s > 0 else [(-0.36, 0), (0.36, 0), (-0.30, 0.12), (-0.36, 0.12)], 0.42, GR)
        co = getco(q)
        setco(q, np.stack([co[:, 2], co[:, 0] + y, co[:, 1]], -1))
        recalc(q)
        p.append(q)
    for s in (-1, 1):
        p.append(box((0.03, 8.6, 0.004), (s * 0.185, 5.0, 0.1215), m=mat("geel", hexc("e8b81c"), 0.6)))
    return join(p, "plank")


def light():
    p = [cyl(0.055, 2.9, (0, 0, 1.45), m=GR, seg=16), cyl(0.16, 0.05, (0, 0, 0.025), m=GR, bv=0.01), box((0.30, 0.20, 0.84), (0, -0.02, 2.75), bv=0.03, m=DK), box((0.46, 0.02, 1.02), (0, 0.09, 2.75), bv=0.005, m=W)]
    for i, z in enumerate((3.02, 2.75, 2.48)):
        p.append(lathe([(0.115, 0), (0.125, 0.0), (0.125, 0.15), (0.115, 0.15)], 20, DK, loc=(0, -0.12, z), rot=(math.pi / 2, 0, 0)))
    o = join(p, "stoplicht")
    lamps = []
    for n, z, c in (("lamp_rood", 3.02, "3a0806"), ("lamp_oranje", 2.75, "3a2006"), ("lamp_groen", 2.48, "06300e")):
        q = sphere(0.108, (0, 0, 0), (1, 0.35, 1), seg=20, rings=10, m=mat(n, hexc(c), 0.25))
        q.name = n
        q.location = (0, -0.13, z)
        q.parent = o
        lamps.append(q)
    return [o] + lamps


def building():
    B = mat("gevel", (0.78, 0.76, 0.72), 0.85, tex="concrete", uv=0.5)
    BR = mat("hout_gevel", (0.75, 0.62, 0.5), 0.8, tex="wood", uv=0.6)
    G_ = mat("raam", (0.015, 0.02, 0.024), 0.06)
    p = [box((26, 9, 3.6), (0, 0, 1.8), m=B), box((27, 10.4, 0.35), (0, -0.4, 3.75), bv=0.03, m=W), box((7.5, 9.6, 4.6), (-6, -0.4, 2.3), m=BR), box((8.0, 10.6, 0.25), (-6, -0.5, 4.72), bv=0.03, m=DK)]
    for x in (0.6, 3.6, 6.6, 9.6):
        p.append(box((2.5, 0.12, 1.7), (x, -4.5, 1.9), m=G_))
        for q in (-1.27, 0, 1.27):
            p.append(box((0.07, 0.16, 1.8), (x + q, -4.52, 1.9), m=W))
        for z in (1.02, 2.78):
            p.append(box((2.62, 0.20, 0.08), (x, -4.53, z), m=W))
    p.append(box((3.4, 0.14, 2.9), (-6, -5.2, 1.5), m=G_))
    for q in (-1.7, 0, 1.7):
        p.append(box((0.09, 0.18, 3.0), (-6 + q, -5.24, 1.5), m=DK))
    p.append(box((4.6, 2.2, 0.16), (-6, -6.2, 3.15), bv=0.03, m=W))
    for x in (-8.1, -3.9):
        p.append(cyl(0.05, 3.1, (x, -7.1, 1.55), m=GR, seg=12))
    p.append(text("EXAMENCENTRUM", 0.72, 0.05, W, (-6, -5.23, 4.1), (math.pi / 2, 0, 0)))
    p.append(text("Rijbewijs A", 0.42, 0.03, mat("blauw", hexc("1c4f9c"), 0.5), (5.2, -4.56, 3.15), (math.pi / 2, 0, 0)))
    p.append(box((26.4, 0.4, 0.3), (0, -4.6, 0.15), m=mat("plint", (0.3, 0.3, 0.3), 0.9)))
    return join(p, "gebouw")


def fence():
    p = [cyl(0.035, 1.5, (-1.25, 0, 0.75), m=GR, seg=8), cyl(0.018, 2.5, (0, 0, 1.45), "x", m=GR, seg=6), cyl(0.018, 2.5, (0, 0, 0.12), "x", m=GR, seg=6)]
    for i in range(25):
        p.append(box((0.006, 0.006, 1.34), (-1.2 + i * 0.1, 0, 0.78), m=GR))
    for z in (0.5, 0.85, 1.18):
        p.append(box((2.5, 0.008, 0.008), (0, 0, z), m=GR))
    return join(p, "hek")


def lamp():
    p = [cyl(0.07, 6.5, (0, 0, 3.25), r2=0.045, m=GR, seg=12), tube([(0, 0, 6.4), (0, -0.4, 6.75), (0, -1.3, 6.8)], r=0.035, m=GR, seg=8), box((0.22, 0.6, 0.09), (0, -1.5, 6.78), bv=0.03, m=DK), box((0.16, 0.5, 0.02), (0, -1.5, 6.73), m=mat("lampglas", hexc("e8e8e0"), 0.2))]
    return join(p, "lantaarn")


def sign(name, txt, col, w=1.5):
    p = [box((w, 0.04, 0.62), (0, 0, 1.55), bv=0.02, m=mat("bord_" + col, hexc(col), 0.4)), cyl(0.03, 1.9, (-w * 0.35, 0.05, 0.95), m=GR, seg=10), cyl(0.03, 1.9, (w * 0.35, 0.05, 0.95), m=GR, seg=10), text(txt, 0.26, 0.006, W, (0, -0.025, 1.55), (math.pi / 2, 0, 0))]
    return join(p, name)


def clip(P):
    b = box((0.23, 0.31, 0.012), (0, 0, 0), bv=0.004, m=mat("klembord", hexc("5a3a1c"), 0.6))
    q = box((0.205, 0.27, 0.004), (0, -0.01, 0.008), m=W)
    c = box((0.08, 0.03, 0.015), (0, 0.14, 0.012), bv=0.004, m=GR)
    l = [box((0.15, 0.004, 0.001), (0, 0.09 - i * 0.022, 0.0107), m=DK) for i in range(8)]
    o = join([b, q, c] + l)
    M = Matrix.LocRotScale(Vector(P["wrL"] + np.array((0.10, 0.10, 0.03))), Euler((0.95, 0, 0.15)), None)
    o.data.transform(M)
    pen = cyl(0.004, 0.15, P["wrR"] + np.array((-0.05, 0.10, 0.02)), rot=(0.5, 0.4, 0), m=mat("pen", hexc("1c3f9c"), 0.3), seg=8)
    return [o, pen]


def ground():
    """the exam ground itself with everything that is painted on it (game z = -y)"""
    A_ = mat("asfalt_grond", (1, 1, 1), 1.0)
    P_, Y_, B_ = mat("verf_wit", hexc("dcdad2"), 0.7, decal=1), mat("verf_geel", hexc("e0a818"), 0.7, decal=1), mat("verf_blauw", hexc("2f7fd0"), 0.6, decal=1)
    lot = mesh("terrein", [(-24, -78, 0), (24, -78, 0), (24, 78, 0), (-24, 78, 0)], [(0, 1, 2, 3)], A_)
    K = mat("stoeprand", (0.75, 0.74, 0.71), 0.85, tex="concrete", uv=0.7)
    kerb = []
    for x, y, a, b in ((-24.1, 0, 0.2, 156.4), (24.1, 0, 0.2, 156.4), (0, -78.1, 48.4, 0.2), (0, 78.1, 48.4, 0.2)):
        kerb.append(box((a, b, 0.24), (x, y, 0.0), bv=0.03, m=K))
    paint = []

    def ribbon(pts, w, m, dash=None):
        p = np.asarray(pts, float)
        d = np.gradient(p, axis=0)
        d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
        n = np.stack([-d[:, 1], d[:, 0]], -1)
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        v = np.concatenate([np.column_stack([p + n * w / 2, np.full(len(p), 0.006)]), np.column_stack([p - n * w / 2, np.full(len(p), 0.006)])])
        k = len(p)
        f = [(i, i + k, i + k + 1, i + 1) for i in range(k - 1) if not dash or (s[i] % (dash[0] + dash[1])) < dash[0]]
        paint.append(recalc(mesh("lijn", v, f, m)))

    def rect(x0, y0, x1, y1, m, w=0.12):
        ribbon([(x0, y0), (x0, y1)], w, m), ribbon([(x1, y0), (x1, y1)], w, m), ribbon([(x0, y0), (x1, y0)], w, m), ribbon([(x0, y1), (x1, y1)], w, m)

    line = np.array(route())
    ribbon(line, 0.13, B_, (1.1, 0.7))
    # start, slalom lane, turning space
    ribbon([(5.5, -60), (12.5, -60)], 0.45, P_)
    for x in (4.6, 13.4):
        ribbon([(x, -62), (x, 24)], 0.12, P_)
    for x in (-13.4, -4.6):
        ribbon([(x, 24), (x, -66)], 0.12, P_)
    # speed line, stop line, box in front of the examiner
    ribbon([(-13.4, -4), (-4.6, -4)], 0.35, Y_)
    ribbon([(-13.4, -44), (-4.6, -44)], 0.60, P_)
    rect(-10.6, -57.4, -7.4, -63.2, Y_, 0.2)
    for i in range(4):
        y = -46.0 + i * 0.0
    # arrows on the ground
    for x, y, r in ((9, -52, 0), (9, 14, 0), (-9, 16, math.pi), (-9, -20, math.pi)):
        q = mesh("pijl", [(-0.10, -1.4, 0.006), (0.10, -1.4, 0.006), (0.10, 0.5, 0.006), (0.42, 0.5, 0.006), (0, 1.5, 0.006), (-0.42, 0.5, 0.006), (-0.10, 0.5, 0.006)], [(0, 1, 2, 6), (3, 4, 5, 2), (5, 6, 2)][:1] + [(5, 3, 4)], P_)
        paint.append(place(q, (x + 1.2, y, 0), (0, 0, r)))
    # parking bays
    for i in range(9):
        ribbon([(-23.6, 40 + i * 2.8), (-18.6, 40 + i * 2.8)], 0.1, P_)
    return [lot, join(kerb, "randen"), join(paint, "verf")]


def route():
    """the blue line you follow, as (x, y) points"""
    p = [(9, -66 + i * 0.5) for i in range(14)]
    for i in range(1, 126):
        y = -59 + i * 0.5
        k = np.clip((y + 58) / 9, 0, 1) * np.clip((-2.5 - y) / 5, 0, 1)
        p.append((9 + 1.55 * k * math.cos(math.pi * (y + 44) / 9), y))
    y0 = p[-1][1]
    p += [(9, y0 + 0.5 * i) for i in range(1, 41)]
    y1 = p[-1][1]
    p += [(9 * math.cos(a), y1 + 9 * math.sin(a)) for a in np.linspace(0.05, math.pi - 0.05, 56)]
    p += [(-9, y1 - 0.5 * i) for i in range(0, 208)]
    return [q for q in p if q[1] > -60.5 or q[0] > 0]


ex = person("examinator", pose=dict(elL=(-0.27, 0.02, 1.16), wrL=(-0.12, 0.27, 1.16), elR=(0.28, 0.02, 1.15), wrR=(0.10, 0.29, 1.20)), headkw=dict(style="kort", hair="8c8a86", beard="7c7a76", glasses=True), top="1f2a38", vest="d8e020", legs="2a2c30", fat=1.12, extra=clip, tris=17000, headrot=(-0.12, 0, 0))
exw = person("instructeur", pose=dict(elR=(0.34, -0.02, 1.22), wrR=(0.40, 0.10, 1.48), elL=(-0.31, -0.10, 1.16), wrL=(-0.15, 0.03, 1.0)), headkw=dict(style="kort", hair="2a2018", beard="2a2018"), top="7a1d1a", legs="31343a", split=("armR",), skin="midden")
k1 = person("kijker1", female=True, scale=0.95, headkw=dict(style="paard", hair="7a5a34"), top="3f6a58", legs="2a3448", pose=dict(elL=(-0.24, 0.05, 1.18), wrL=(0.05, 0.17, 1.17), elR=(0.24, 0.05, 1.18), wrR=(-0.05, 0.19, 1.20)), tris=9000)
k2 = person("kijker2", headkw=dict(style="kaal", beard="9a9890"), top="8a7a5c", legs="3a3630", fat=1.12, tris=9000, pose=dict(wrL=(-0.20, 0.08, 0.95), elL=(-0.32, -0.06, 1.15)))
obs = [cone(), plank()] + light() + [building(), fence(), lamp(), sign("bord_start", "START", "1c4f9c"), sign("bord_nood", "NOODSTOP", "b01a14", 1.9), ex, exw, k1, k2]
bake_ao([o for o in obs if o.type == "MESH"], dist=0.6, samples=14, strength=0.85, ground=0.0)
if "-s" in sys.argv:
    kp = {o.name: o.location.copy() for o in obs}
    for o, x, y in ((obs[0], -1.6, -1), (ex, 0, 0), (exw, 1.2, 0.2), (k1, 2.4, 0.3), (k2, 3.4, 0.2), (obs[2], 4.8, 0.5), (obs[6], -4, 14)):
        o.location.x += x
        o.location.y += y
        if o in (ex, exw, k1, k2):
            o.rotation_euler = (0, 0, math.pi)
    box((60, 60, 0.02), (0, 0, -0.02), m=mat("grond", (0.14, 0.14, 0.14), 0.9))
    shot(OUT + "/l1.png", cam=(1.2, -5.2, 1.6), look=(1.2, 0, 1.25), fov=62, res=(1100, 560), spp=16)
    for o in obs:
        o.location = kp[o.name]
        o.rotation_euler = (0, 0, 0)
import json

gr = ground()
bake_ao(gr[1:2], dist=0.4, samples=8, ground=0.0)
json.dump({"route": [round(float(v), 3) for q in route() for v in (q[0], -q[1])]}, open(OUT + "/level1.json", "w"))
export("level1", obs + gr)
