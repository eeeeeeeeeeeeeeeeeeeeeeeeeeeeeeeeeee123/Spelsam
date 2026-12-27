"""Level 5: along the motorway, eleven years later. Wrecks, a car transporter used as a ramp,
a road block, a crashed helicopter, weeds in the cracks and signs that people have painted."""
import vehicles as V
from spul import *

SHOW = bool(os.environ.get("SHOW"))
r0 = rnd(5)
RUST = lambda: mat("roest", hexc("6a3a22"), 0.92, 0.2, tex="concrete", uv=0.9, bump=1.0)
CHAR = lambda: mat("verkoold", (0.030, 0.027, 0.025), 0.95, tex="concrete", uv=1.3, bump=1.4)
CON = lambda: mat("beton", (0.62, 0.61, 0.57), 0.85, tex="concrete", uv=0.5, bump=0.8)
STEEL = lambda: mat("staal", hexc("7c8186"), 0.5, 0.75, tex="z_staal", uv=0.333)
YEL = lambda: mat("geel", hexc("c8921a"), 0.55, tex="z_staal", uv=0.333, bump=0.4)


def burnt(name, seed=0):
    """a car that has been on fire: no windows, no tyres, sunk through the axles"""
    o = V.car(name, "302a26", "hatch")
    me = o.data
    keep = {}
    for i, m in enumerate(me.materials):
        keep[i] = "glas" in m.name.lower() or "ruit" in m.name.lower()
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if keep.get(f.material_index)], context="FACES")
    bm.to_mesh(me)
    bm.free()
    c, u = CHAR(), RUST()
    n = len(me.materials)
    me.materials.clear()
    me.materials.append(c)
    me.materials.append(u)
    for p in me.polygons:
        q = p.center
        p.material_index = 1 if n3(np.array([[q.x, q.y, q.z]]), 2.2, 3, seed)[0] > 0.5 else 0
    V_ = getco(o)
    k = n3(V_, 1.6, 3, seed + 3) - 0.5
    V_[:, 2] += np.where(V_[:, 2] > 0.95, k * 0.34 - 0.05, k * 0.06)
    V_[:, 0] += (n3(V_, 1.9, 3, seed + 8) - 0.5) * 0.12
    V_[:, 2] -= 0.14
    setco(o, V_)
    o.name = name
    return o


def rampa():
    """car transporter with the ramps down: drive over it and fly (drive along +y)"""
    p = []
    S_, Y = STEEL(), YEL()
    prof = [(-8.0, 0.02), (-2.0, 1.45), (7.0, 2.6), (7.6, 2.62)]
    for s in (-1, 1):
        x0, x1 = s * 0.10, s * 1.45
        v, f = [], []
        for y, z in prof:
            v += [(min(x0, x1), y, z), (max(x0, x1), y, z)]
        for i in range(len(prof) - 1):
            f.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
        p.append(mesh("dek", v, f, mat("loopdek", hexc("8c8f92"), 0.55, 0.7, tex="z_staal", uv=0.333, bump=1.2, double=True), smooth=False))
        for i in range(len(prof) - 1):
            a, b = prof[i], prof[i + 1]
            p.append(tube([(s * 1.52, a[0], a[1] + 0.05), (s * 1.52, b[0], b[1] + 0.05)], r=0.075, seg=8, n=1, m=Y))
        for i in range(26):
            y = -7.6 + i * 0.6
            z = np.interp(y, [q[0] for q in prof], [q[1] for q in prof])
            p.append(box((1.3, 0.05, 0.03), (s * 0.78, y, z + 0.02), m=S_))
        for y in (0.2, 3.4, 6.8):
            z = np.interp(y, [q[0] for q in prof], [q[1] for q in prof])
            p.append(box((0.14, 0.14, z), (s * 1.42, y, z / 2), bv=0.01, m=Y))
        for y in (2.6, 3.8):
            p.append(V.wheel(0.48, 0.30, s * 1.15, y, s, True))
        p.append(box((0.09, 9.0, 0.24), (s * 0.62, 3.0, 0.82), m=S_))

    return join(p, "oprij")


def blok(i=0):
    """concrete barrier with red and white"""
    v = [(-0.30, 0), (0.30, 0), (0.30, 0.10), (0.16, 0.32), (0.11, 0.95), (-0.11, 0.95), (-0.16, 0.32), (-0.30, 0.10)]
    b = loft([[(x, y, z) for x, z in v] for y in (-1.5, -0.5, 0.5, 1.5)], CON(), "b", smooth=30)
    V_ = getco(b)
    V_ += ((n3(V_, 3, 3, i) - 0.5) * 0.03)[:, None]
    setco(b, V_)
    return b


def wegblok():
    """old road block of the army, with a gap on the right"""
    p = []
    for y, x, a in ((-6.5, 0, 0.05), (-3.4, 0.1, -0.04), (-0.3, -0.05, 0.06)):
        p.append(place(blok(int(y * 10)), (y, x, 0), (0, 0, P / 2 + a)))
    for i in range(3):  # barbed wire
        c = [(-8 + t * 0.045, 0.75 + 0.42 * math.cos(t * 0.8), 0.45 + 0.42 * math.sin(t * 0.8)) for t in range(0, 200)]
        if i == 0:
            p.append(tube(c, r=0.008, seg=4, n=1, m=RUST(), sm=False))
    p.append(place(text("STOP", 0.62, 0.01, mat("verfrood", hexc("a01c14"), 0.7), (0, 0, 0), (P / 2, 0, 0)), (-3.4, -0.18, 0.42)))
    for i in range(16):  # sand bags
        p.append(soft((0.62, 0.34, 0.20), (1.6 + (i % 5) * 0.55 - (i // 5) * 0.1 - 12.2, -0.4 + r0.uniform(-0.04, 0.04), 0.10 + (i // 5) * 0.17), mat("zandzak", hexc("9a8a64"), 0.95, tex="fabric", uv=5.0), 0.4, 0.05, i))
    return join(p, "wegblok")


def heli():
    """crashed rescue helicopter, on its side in the verge"""
    Y, K = mat("heligeel", hexc("d8a81c"), 0.4, 0.2), mat("ruitdonker", (0.010, 0.013, 0.017), 0.06)
    pr = [(-2.0, 0.25, 0.3, 1.5), (-1.5, 0.75, 0.75, 1.35), (-0.4, 0.98, 0.98, 1.30), (1.0, 1.0, 1.0, 1.30), (2.2, 0.72, 0.75, 1.5), (3.0, 0.32, 0.34, 1.7), (6.2, 0.16, 0.18, 1.95), (6.6, 0.10, 0.4, 2.1)]
    b = loft([[(w * math.cos(a), y, z + h * math.sin(a)) for a in np.linspace(0, 2 * P, 18, endpoint=False)] for y, w, h, z in pr], Y, "romp")
    subsurf(b, 1)
    b.data.materials.append(K)
    for f in b.data.polygons:
        c = f.center
        if (c.y < -0.55 and c.z > 1.25) or (-0.35 < c.y < 1.2 and 1.35 < c.z < 2.0 and abs(c.x) > 0.7 and abs(c.y - 0.45) > 0.08):
            f.material_index = 1
    p = [b, box((0.06, 0.9, 1.2), (0, 6.5, 2.6), (0.4, 0, 0), bv=0.02, m=Y), box((0.35, 0.6, 0.4), (0, 0.6, 2.4), bv=0.1, m=Y), cyl(0.07, 0.5, (0, 0.6, 2.7), m=STEEL())]
    for i in range(4):
        a = i * P / 2 + 0.4
        l = (3.9, 1.2, 3.6, 2.0)[i]
        p.append(place(box((l, 0.24, 0.03), (l / 2, 0, 0), bv=0.01, m=CHAR()), (0, 0.6, 2.95), (0, 0.10 + 0.12 * (i % 2), a)))
    for s in (-1, 1):
        p.append(tube([(s * 1.0, -1.2, 0.25), (s * 1.05, -0.9, 0.05), (s * 1.05, 1.6, 0.05)], r=0.04, seg=8, n=4, m=STEEL()))
        for y in (-0.4, 1.1):
            p.append(tube([(s * 0.6, y, 0.6), (s * 1.05, y, 0.06)], r=0.03, seg=6, n=1, m=STEEL()))
    p.append(box((1.985, 0.28, 0.22), (0, 0.45, 1.05), m=mat("verfrood", hexc("a01c14"), 0.7)))
    o = join(p, "heli")
    o.data.transform(Matrix.Translation((0, 0, 0.35)) @ Matrix.Rotation(0.95, 4, "Y") @ Matrix.Translation((0, 0, -0.6)))
    return o


def bordje(name, lines, w=2.4, h=1.1, col="d8d2c0", fg="8a1a12"):
    p = [box((w, 0.04, h), (0, 0, 1.0 + h / 2), (0, 0.03, 0), bv=0.005, m=mat("plankbord", hexc(col), 0.85, tex="wood", uv=0.8, bump=0.5))]
    for s in (-1, 1):
        p.append(box((0.09, 0.07, 2.0 + h * 0.3), (s * w * 0.38, 0.05, 1.0), m=mat("paal", hexc("6a5236"), 0.9, tex="wood", uv=0.9)))
    for i, t in enumerate(lines):
        p.append(text(t, 0.34, 0.006, mat("kwast_" + fg, hexc(fg), 0.8), (0, -0.03, 1.0 + h - 0.36 - i * 0.40), (P / 2, 0, 0)))
    return join(p, name)


def onkruid(seed=0, n=26):
    r = rnd(seed)
    v, f, c = [], [], []
    for i in range(n):
        a, h = r.uniform(0, 2 * P), r.uniform(0.12, 0.55)
        x, y = r.normal(0, 0.09), r.normal(0, 0.30)
        w = r.uniform(0.008, 0.018)
        lx, ly = math.cos(a) * h * 0.4, math.sin(a) * h * 0.4
        k = len(v)
        v += [(x - w * math.sin(a), y + w * math.cos(a), 0), (x + w * math.sin(a), y - w * math.cos(a), 0), (x + lx * 0.4 + w * 0.8 * math.sin(a), y + ly * 0.4, h * 0.6), (x + lx * 0.4 - w * 0.8 * math.sin(a), y + ly * 0.4, h * 0.6), (x + lx, y + ly, h)]
        f += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
        g = np.array(hexc("5a6a28")) * r.uniform(0.6, 1.3) + np.array((0.05, 0.02, 0)) * r.random()
        c += [g * 0.35, g * 0.35, g, g, g * 1.25]
    return mesh("onkruid", v, f, mat("onkruid", (1, 1, 1), 0.85, double=True), smooth=False, col=np.array(c))


def koffers():
    p = []
    for i, (x, y, a, c) in enumerate(((0, 0, 0.3, "5a2a24"), (0.9, 0.4, 1.2, "2a3a4a"), (-0.7, 0.7, 2.0, "6a5a3a"))):
        b = box((0.62, 0.22, 0.42), (0, 0, 0), bv=0.04, seg=3, m=mat("koffer" + str(i), hexc(c), 0.7, tex="leather", uv=3.0))
        p.append(place(b, (x, y, 0.11 if i else 0.21), ((P / 2) if i else 0, 0, a)))
    for i in range(9):
        o = soft((0.38, 0.30, 0.05), (r0.uniform(-1.3, 1.4), r0.uniform(-0.7, 1.3), 0.03), mat("kleren%d" % (i % 3), hexc(("8a8c90", "7a4038", "3a4a6a")[i % 3]), 0.95, tex="fabric", uv=6.0), 0.5, 0.05, i)
        p.append(o)
    return join(p, "koffers")


def veer():
    """the end: a small ferry at a jetty, with the ramp down"""
    p = []
    S_ = mat("scheepsgroen", hexc("2c4a44"), 0.6, 0.2, tex="z_staal", uv=0.333, bump=0.6)
    W = mat("scheepswit", hexc("d0cec4"), 0.6, tex="z_staal", uv=0.333, bump=0.4)
    p.append(box((7.0, 18.0, 1.4), (0, 15.0, -0.75), bv=0.12, m=S_))
    p.append(box((6.4, 17.4, 0.04), (0, 15.0, -0.03), m=mat("dek", hexc("5a5c58"), 0.85, tex="z_staal", uv=0.333, bump=1.4)))
    p.append(place(box((5.4, 4.6, 0.12), (0, 0, 0), m=mat("dek", hexc("5a5c58"), 0.85, tex="z_staal", uv=0.333, bump=1.4)), (0, 4.0, -0.02), (0.02, 0, 0)))
    for s in (-1, 1):
        for i in range(10):
            p.append(cyl(0.03, 1.1, (s * 3.35, 7.0 + i * 1.75, 0.5), seg=8, m=W))
        for z in (0.55, 1.05):
            p.append(cyl(0.03, 16.0, (s * 3.35, 14.8, z), "y", seg=8, m=W))
        p.append(box((0.25, 0.25, 3.6), (s * 3.2, 6.5, 1.4), bv=0.03, m=YEL()))
        p.append(tube([(s * 3.2, 6.5, 3.1), (s * 2.7, 2.2, 0.1)], r=0.025, seg=6, n=1, m=STEEL()))
    p.append(box((2.6, 3.0, 2.4), (-1.9, 19.0, 1.2), bv=0.06, m=W))
    p.append(box((2.4, 2.4, 1.9), (-1.9, 19.0, 3.3), bv=0.06, m=W))
    p.append(box((2.44, 2.44, 0.8), (-1.9, 19.0, 3.5), m=mat("ruitdonker", (0.010, 0.013, 0.017), 0.06)))
    p.append(box((2.8, 2.8, 0.12), (-1.9, 19.0, 4.3), bv=0.03, m=S_))
    p.append(cyl(0.16, 1.6, (-2.7, 20.1, 4.9), seg=14, m=RUST()))
    return join(p, "veer")


if __name__ == "__main__":
    reset()
    obs = [rampa(), burnt("wrak1", 1), burnt("wrak2", 7), wegblok(), heli(), koffers(), onkruid(1), veer(),
           bordje("bord1", ["ZIJ HOREN", "ALLES"]), bordje("bord2", ["VEERPONT", "3 KM"], fg="1a3a5a"), bordje("bord3", ["HARM, IK LEEF", "NOG. X TINEKE"], w=3.0), bordje("bord4", ["NIET STOPPEN!"], w=3.0, h=0.7)]
    bake_ao([o for o in obs if o.name not in ("onkruid",)], dist=1.2, samples=12, strength=0.85, ground=-0.02)
    export("z_level5", obs)
    if SHOW:
        for i, o in enumerate(obs):
            o.location = ((i % 5) * 11 - 22, (i // 5) * 17, 0)
        plane = mesh("vloer", [(-60, -60, -0.03), (60, -60, -0.03), (60, 80, -0.03), (-60, 80, -0.03)], [(0, 1, 2, 3)], mat("vloer", (0.2, 0.2, 0.19), 0.9))
        shot(f"{OUT}/img/l5a.png", (0, -26, 14), (0, 10, 0), 60, (1300, 760), 32)
        shot(f"{OUT}/img/l5b.png", (-14, -11, 5), (-14, 1, 0.8), 70, (1300, 760), 32)
