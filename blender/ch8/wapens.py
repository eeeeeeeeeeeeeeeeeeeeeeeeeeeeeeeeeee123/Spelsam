"""What you hold: old hands in a cardigan with a walking stick, torch, shotgun, rifle, axe and
flame thrower. Modelled in camera space: x right, y forward, z up, the eye in the origin."""
from zbody import *

SK = lambda: mat("oude_huid", hexc("c99a7c"), 0.55)
SL = lambda: mat("vest", hexc("7a6a4e"), 0.95, tex="fabric", uv=9.0)
SH = lambda: mat("manchet", hexc("d8d2c4"), 0.9, tex="fabric", uv=12.0)
WD = lambda: mat("noten", hexc("6a3d20"), 0.32, tex="wood", uv=1.6, bump=0.35)
ST = lambda: mat("blauwstaal", hexc("23262b"), 0.28, 0.9)
MT = lambda: mat("messing", hexc("b08a3c"), 0.3, 1.0)
BK = lambda: mat("zwart", (0.014, 0.014, 0.015), 0.5)


def frame(pos, y, z):
    """matrix with the fingers along y and the back of the hand along z"""
    y, z = np.array(y, float), np.array(z, float)
    y /= np.linalg.norm(y)
    x = np.cross(y, z)
    x /= np.linalg.norm(x)
    z = np.cross(x, y)
    M = np.eye(4)
    M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = x, y, z, pos
    return M


def grip(name, pos, y, z, side="R", curl=(62, 80, 45), thumb=((-0.55, 0.65, -0.65), (0.15, 0.85, -0.75), (0.55, 0.65, -0.65)), shoulder=None, armlen=0.36, curls=None, tris=4600):
    """hand whose palm lies at pos (middle of the handle), on an old arm"""
    M = frame(pos, y, z)
    sh = np.array(shoulder if shoulder is not None else ((0.24 if side == "R" else -0.24), -0.16, -0.42), float)
    # the handle sits under the first finger bones
    c = np.array((0.0, 0.048, -0.026))
    w = M[:3, 3] - M[:3, :3] @ c
    ad = M[:3, :3].T @ (sh - (w + M[:3, :3] @ np.array((0, -0.03, 0))))
    if side == "L":
        ad = ad * (-1, 1, 1)
    h = hand(name, curl=curl, curls=curls, thumb=thumb, m=SK(), arm=SL(), armdir=ad, armlen=armlen, tris=tris, res=0.0016, fat=0.98)
    # veins, knuckles, spots
    co = getco(h)
    me = h.data
    mi = np.zeros(len(me.polygons), int)
    me.polygons.foreach_get("material_index", mi)
    a = me.color_attributes["Col"]
    q = np.zeros(len(me.vertices) * 4)
    a.data.foreach_get("color", q)
    q = q.reshape(-1, 4)
    sleeve = np.zeros(len(co), bool)
    vi = np.zeros(len(me.loops), int)
    me.loops.foreach_get("vertex_index", vi)
    lt = np.zeros(len(me.polygons), int)
    me.polygons.foreach_get("loop_total", lt)
    sm = [i for i, m in enumerate(me.materials) if m.name == "vest"]
    sleeve[vi[np.isin(np.repeat(mi, lt), sm)]] = True
    k = q[:, :3].copy()
    v = ss(0.60, 0.78, n3(co * (1, 0.55, 1), 34, 3, 4, True)) * (co[:, 2] > -0.004) * (co[:, 1] < 0.05)
    s = ss(0.66, 0.74, n3(co, 95, 2, 9)) * (co[:, 2] > -0.004)
    r = ss(0.5, 0.75, n3(co, 40, 2, 6))
    sk = k * (1 - 0.42 * v[:, None] * (0.5, 0.25, 0.1)) * (1 - s[:, None] * (0.35, 0.50, 0.60)) * (1 - r[:, None] * (0.0, 0.16, 0.18))
    k = np.where(sleeve[:, None], 0.8 + 0.4 * n3(co, 60, 2, 3)[:, None], sk)
    q[:, :3] = np.clip(k, 0, 1.4)
    a.data.foreach_set("color", q.ravel())
    if side == "L":
        o = mirror_x(h, name)
        bpy.data.objects.remove(h, do_unlink=True)
        h = o
    h.data.transform(Matrix(M.tolist()))
    return [h]


def along(ob, p, d, up=(0, 0, 1)):
    """model along +y -> placed at p pointing along d"""
    M = frame(p, d, up)
    ob.data.transform(Matrix(M.tolist()))
    return ob


def stok():
    d = np.array((-0.34, 0.62, 0.70))
    d /= np.linalg.norm(d)
    p = np.array((0.215, 0.37, -0.175))
    wood = mat("stokhout", hexc("a8683a"), 0.32, tex="wood", uv=2.2, bump=0.3)
    a, b = p - d * 0.13, p + d * 0.62
    side = np.cross(d, (0, 0, 1))
    side /= np.linalg.norm(side)
    n = np.cross(side, d)
    crook = [b, b + d * 0.05 + n * 0.004, b + d * 0.092 - n * 0.034, b + d * 0.090 - n * 0.082, b + d * 0.048 - n * 0.106, b + d * 0.008 - n * 0.104]
    out = [tube([a, p, b], r=[0.0098, 0.0112, 0.0118], seg=18, n=8, m=wood, sm=False), tube(crook, r=[0.0118, 0.0124, 0.0130, 0.0132, 0.0130, 0.0118], seg=18, n=8, m=wood),
           cyl(0.0135, 0.020, b - d * 0.012, rot=Vector((0, 0, 1)).rotation_difference(Vector(d)).to_euler(), seg=20, bv=0.002, m=MT()),
           cyl(0.0125, 0.026, a, rot=Vector((0, 0, 1)).rotation_difference(Vector(d)).to_euler(), seg=18, bv=0.003, m=BK())]
    # x of the hand (away from the thumb) runs down the stick
    y = np.cross((0.9, -0.1, 0.42), -d)
    z = np.cross(-d, y)
    out += grip("h", p, y, z, "R", curl=(66, 84, 48), shoulder=(0.30, -0.12, -0.46))
    return join(out, "stok")


def lamp():
    p = np.array((-0.205, 0.36, -0.205))
    d = np.array((0.10, 1.0, 0.06))
    d /= np.linalg.norm(d)
    al = mat("lampzwart", hexc("16181b"), 0.35, 0.6)
    prof = [(0.0, -0.095), (0.0165, -0.095), (0.0175, -0.088), (0.0175, -0.070), (0.0160, -0.066)]
    for i in range(10):
        z = -0.060 + i * 0.010
        prof += [(0.0168, z), (0.0168, z + 0.006), (0.0158, z + 0.0068), (0.0158, z + 0.0092)]
    prof += [(0.0168, 0.045), (0.0180, 0.060), (0.0290, 0.095), (0.0300, 0.100), (0.0300, 0.132), (0.0285, 0.135), (0.0265, 0.134), (0.0260, 0.120), (0.010, 0.105), (0.0, 0.105)]
    b = lathe(prof, 36, al)
    g = cyl(0.0262, 0.002, (0, 0, 0.128), seg=32, m=mat("lampglas", (1, 1, 1), 0.1, emit=(1.0, 0.93, 0.8, 9.0)))
    k = join([b, g, cyl(0.006, 0.004, (0, 0.0175, 0.02), "y", seg=14, m=mat("rubberknop", hexc("8a1c14"), 0.6))])
    k.data.transform(Matrix.Rotation(-math.pi / 2, 4, "X"))
    along(k, p, d)
    out = [k]
    y = np.array((0.95, 0.0, 0.28))
    x = d
    z = np.cross(x, y)
    out += grip("h", p, y, z, "L", curl=(60, 80, 46), shoulder=(-0.30, -0.12, -0.44))
    return join(out, "lamp")


def gun_shot():
    """side by side, hammerless; the barrels are a separate object that breaks open"""
    o = np.array((0.115, 0.34, -0.165))  # top of the grip
    d = np.array((-0.045, 1.0, 0.035))
    d /= np.linalg.norm(d)
    up = np.array((0, 0, 1.0))
    W, S_, B = WD(), ST(), MT()
    st = []
    # stock and grip, drawn along +y with the action at the origin
    ring = lambda y, z, w, h, k=20: [(w * np.sign(math.cos(t)) * abs(math.cos(t)) ** 0.8, y, z + h * np.sign(math.sin(t)) * abs(math.sin(t)) ** 0.8) for t in np.linspace(0, 2 * np.pi, k, endpoint=False)]
    s = [ring(-0.36, -0.060, 0.019, 0.060), ring(-0.30, -0.052, 0.020, 0.052), ring(-0.20, -0.034, 0.019, 0.036), ring(-0.12, -0.022, 0.0165, 0.024), ring(-0.05, -0.012, 0.0165, 0.021), ring(0.0, 0.0, 0.021, 0.024), ring(0.03, 0.004, 0.022, 0.024)]
    a = loft(s, W, "kolf")
    subsurf(a, 1)
    st.append(a)
    act = loft([ring(0.02, 0.004, 0.0225, 0.0255), ring(0.05, 0.006, 0.0240, 0.0265), ring(0.10, 0.006, 0.0250, 0.0260)], mat("graveer", hexc("8d8a80"), 0.25, 1.0), "bak")
    st.append(act)
    st.append(tube([(0, 0.055, -0.018), (0, 0.045, -0.048), (0, 0.010, -0.052), (0, -0.020, -0.030)], r=0.0026, seg=8, n=6, m=S_))
    st.append(tube([(0, 0.022, -0.018), (0, 0.024, -0.034), (0, 0.030, -0.040)], r=0.0022, seg=8, n=4, m=B))
    st.append(box((0.010, 0.030, 0.005), (0, 0.0, 0.027), (0.1, 0, 0), bv=0.002, m=S_))
    br = []
    for x in (-1, 1):
        br.append(lathe([(0.0, 0), (0.0118, 0), (0.0124, 0.002), (0.0115, 0.10), (0.0100, 0.62), (0.0104, 0.628), (0.0084, 0.628), (0.0084, 0.60), (0.0, 0.60)], 26, S_, rot=(-math.pi / 2, 0, 0), loc=(x * 0.0112, 0.10, 0.012)))
    br.append(box((0.006, 0.60, 0.004), (0, 0.42, 0.0215), m=S_))
    br.append(sphere(0.0022, (0, 0.722, 0.0255), seg=10, rings=6, m=B))
    f = loft([ring(0.11, -0.004, 0.019, 0.013), ring(0.17, -0.006, 0.0225, 0.016), ring(0.30, -0.004, 0.0210, 0.014), ring(0.36, 0.000, 0.014, 0.009)], W, "voorhout")
    subsurf(f, 1)
    br.append(f)
    hinge = np.array((0, 0.095, -0.012))
    st.append(cyl(0.006, 0.052, hinge, "x", seg=14, m=S_))
    M = frame(o, d, up)
    g1, g2 = join(st), None
    lp = join(br, "geweer_loop")
    # hands
    R3 = M[:3, :3]
    w = lambda q: o + R3 @ np.array(q, float)
    hr = grip("h", w((0.0, -0.075, -0.022)), R3 @ (-0.25, 0.80, -0.35), R3 @ (0.85, 0.10, 0.50), "R", curl=(58, 78, 46), curls={"i": (28, 42, 30)}, shoulder=(0.24, -0.20, -0.36))
    hl = grip("h2", w((0.002, 0.235, -0.030)), R3 @ (0.92, 0.0, 0.42), R3 @ (0.42, 0.0, -0.92), "L", curl=(48, 64, 40), thumb=((-0.75, 0.55, -0.35), (-0.25, 0.90, -0.45), (0.05, 0.95, -0.45)), shoulder=(-0.26, -0.10, -0.46), armlen=0.42)
    g1.data.transform(Matrix(M.tolist()))
    ob = join([g1] + hr, "geweer")
    # barrels: origin in the hinge
    lp.data.transform(Matrix.Translation(Vector(-hinge)))
    lp.matrix_basis = Matrix(M.tolist()) @ Matrix.Translation(Vector(hinge))
    hl = join(hl)
    inv = np.linalg.inv(np.array(lp.matrix_basis))
    hl.data.transform(Matrix(inv.tolist()))
    hl.matrix_basis = lp.matrix_basis.copy()
    bpy.context.view_layer.update()
    lp2 = join([lp, hl], "geweer_loop")
    lp2.parent = ob
    return ob


def rifle():
    """bolt action with a scope"""
    o = np.array((0.105, 0.33, -0.170))
    d = np.array((-0.030, 1.0, 0.030))
    d /= np.linalg.norm(d)
    M = frame(o, d, (0, 0, 1))
    W, S_ = WD(), ST()
    ring = lambda y, z, w, h, k=20: [(w * np.sign(math.cos(t)) * abs(math.cos(t)) ** 0.8, y, z + h * np.sign(math.sin(t)) * abs(math.sin(t)) ** 0.8) for t in np.linspace(0, 2 * np.pi, k, endpoint=False)]
    a = loft([ring(-0.36, -0.060, 0.019, 0.060), ring(-0.28, -0.046, 0.021, 0.050), ring(-0.18, -0.034, 0.019, 0.034), ring(-0.09, -0.022, 0.0165, 0.024), ring(0.0, -0.006, 0.021, 0.024), ring(0.12, -0.008, 0.0235, 0.024), ring(0.30, -0.006, 0.0215, 0.019), ring(0.46, -0.001, 0.0155, 0.013)], W, "lade")
    subsurf(a, 1)
    p = [a, lathe([(0, 0), (0.0145, 0), (0.0145, 0.16), (0.0105, 0.19), (0.0080, 0.66), (0.0055, 0.66), (0.0055, 0.64), (0, 0.64)], 26, S_, rot=(-math.pi / 2, 0, 0), loc=(0, -0.02, 0.016))]
    p.append(tube([(0.012, 0.02, 0.018), (0.040, 0.016, 0.006), (0.052, 0.014, -0.006)], r=0.0042, seg=10, n=4, m=mat("grendel", hexc("a9acb0"), 0.2, 1.0)))
    p.append(sphere(0.0085, (0.055, 0.013, -0.010), seg=14, rings=9, m=S_))
    p.append(tube([(0, 0.045, -0.020), (0, 0.035, -0.050), (0, 0.0, -0.052), (0, -0.030, -0.030)], r=0.0026, seg=8, n=6, m=S_))
    sc = [(0.0, -0.10), (0.0185, -0.10), (0.0195, -0.095), (0.0195, -0.055), (0.0128, -0.035), (0.0128, 0.10), (0.0215, 0.145), (0.0220, 0.215), (0.0205, 0.218), (0.0200, 0.205), (0.0, 0.205)]
    p.append(lathe(sc, 30, BK(), rot=(-math.pi / 2, 0, 0), loc=(0, 0.02, 0.058)))
    p.append(cyl(0.0155, 0.002, (0, -0.081, 0.058), "y", seg=26, m=mat("lens", hexc("1a2a44"), 0.04, 0.4)))
    for y in (0.0, 0.085):
        p.append(cyl(0.0150, 0.014, (0, 0.02 + y, 0.058), "y", seg=20, bv=0.002, m=S_))
        p.append(box((0.012, 0.012, 0.030), (0, 0.02 + y, 0.036), bv=0.002, m=S_))
    p.append(cyl(0.0085, 0.014, (0, 0.055, 0.076), seg=16, bv=0.002, m=BK()))
    g = join(p)
    g.data.transform(Matrix(M.tolist()))
    R3 = M[:3, :3]
    w = lambda q: o + R3 @ np.array(q, float)
    hr = grip("h", w((0.0, -0.080, -0.024)), R3 @ (-0.25, 0.80, -0.35), R3 @ (0.85, 0.10, 0.50), "R", curl=(58, 78, 46), curls={"i": (28, 42, 30)}, shoulder=(0.24, -0.20, -0.36))
    hl = grip("h2", w((0.002, 0.255, -0.030)), R3 @ (0.92, 0.0, 0.42), R3 @ (0.42, 0.0, -0.92), "L", curl=(48, 64, 40), thumb=((-0.75, 0.55, -0.35), (-0.25, 0.90, -0.45), (0.05, 0.95, -0.45)), shoulder=(-0.26, -0.10, -0.46), armlen=0.42)
    return join([g] + hr + hl, "buks")


def axe():
    p = np.array((0.16, 0.34, -0.23))
    d = np.array((-0.36, 0.52, 0.72))
    d /= np.linalg.norm(d)
    side = np.cross(d, (0, 0, 1))
    side /= np.linalg.norm(side)
    n = np.cross(side, d)  # mostly up and back
    wood = mat("bijlsteel", hexc("a87a44"), 0.45, tex="wood", uv=2.0, bump=0.3)
    a, b = p - d * 0.16, p + d * 0.62
    out = [tube([a - n * 0.012, p, p + d * 0.3 + n * 0.006, b], r=[0.0165, 0.0135, 0.0130, 0.0150], seg=16, n=6, m=wood, flat=1.35, up=tuple(side))]
    red, edge = mat("bijlrood", hexc("a81c14"), 0.35), mat("snede", hexc("c4c8cc"), 0.18, 1.0)
    # head: outline in the plane d (up) and f (towards the zombie)
    f = -n
    ol = [(-0.022, -0.040), (0.022, -0.036), (0.026, 0.020), (0.045, 0.085), (0.078, 0.128), (-0.075, 0.132), (-0.040, 0.085), (-0.024, 0.020)]
    pick = [(-0.013, -0.036), (0.013, -0.036), (0.004, -0.115), (-0.002, -0.118)]
    for poly, th, m in ((ol, 0.030, red), (pick, 0.020, red)):
        q = extrude([(x, y) for x, y in poly], th, m, bv=0.003)
        co = getco(q)
        k = np.clip((co[:, 1] - 0.02) / 0.112, 0, 1) if poly is ol else np.clip((-co[:, 1] - 0.036) / 0.08, 0, 1)
        co[:, 2] *= 1 - 0.90 * k
        c2 = (b - d * 0.035)[None] + co[:, :1] * d + co[:, 1:2] * f + co[:, 2:3] * side
        setco(q, c2)
        recalc(q)
        out.append(q)
    e = [b - d * 0.035 + d * x + f * y for x, y in ((0.080, 0.128), (0.035, 0.141), (-0.030, 0.143), (-0.077, 0.133))]
    out.append(tube(e, r=[0.0030, 0.0042, 0.0042, 0.0030], seg=6, n=6, m=edge))
    y = np.cross((0.9, -0.1, 0.42), -d)
    out += grip("h", p + d * 0.02, y, np.cross(-d, y), "R", curl=(60, 78, 44), shoulder=(0.30, -0.12, -0.46))
    p2 = p + d * 0.24
    y2 = np.cross((-0.80, 0.10, 0.50), d)
    out += grip("h2", p2, y2, np.cross(d, y2), "L", curl=(60, 78, 44), shoulder=(-0.26, -0.06, -0.44), armlen=0.42)
    return join(out, "bijl")


def flamer():
    o = np.array((0.135, 0.36, -0.215))
    d = np.array((-0.055, 1.0, 0.050))
    d /= np.linalg.norm(d)
    M = frame(o, d, (0, 0, 1))
    S_, R_, B = ST(), mat("tankrood", hexc("9a2a18"), 0.38, 0.2, tex="concrete", uv=2.0, bump=0.2), MT()
    G_ = mat("hittestaal", hexc("5a4a44"), 0.45, 0.9)
    p = [lathe([(0, -0.02), (0.018, -0.02), (0.020, 0.0), (0.020, 0.16), (0.012, 0.18), (0.011, 0.46), (0.026, 0.48), (0.028, 0.60), (0.024, 0.61), (0.022, 0.50), (0, 0.50)], 28, S_, rot=(-math.pi / 2, 0, 0))]
    for i in range(10):  # heat shield with holes
        a = i * math.pi / 5
        p.append(box((0.006, 0.20, 0.004), (0.026 * math.cos(a), 0.34, 0.026 * math.sin(a)), (0, -a + math.pi / 2, 0), bv=0.001, m=G_))
    for y in (0.24, 0.34, 0.44):
        p.append(lathe([(0.024, -0.005), (0.029, -0.005), (0.029, 0.005), (0.024, 0.005), (0.024, -0.005)], 26, G_, rot=(-math.pi / 2, 0, 0), loc=(0, y, 0)))
    p.append(lathe([(0, -0.115), (0.030, -0.110), (0.043, -0.085), (0.043, 0.085), (0.030, 0.110), (0.012, 0.115), (0.012, 0.13), (0, 0.13)], 30, R_, rot=(-math.pi / 2, 0, 0), loc=(0.0, 0.17, -0.075)))
    p.append(tube([(0, 0.30, -0.075), (0.01, 0.34, -0.06), (0.0, 0.36, -0.02)], r=0.0055, seg=10, n=6, m=B))
    p.append(tube([(0.018, 0.10, 0.0), (0.045, 0.02, 0.01), (0.06, -0.10, -0.02), (0.10, -0.25, -0.10)], r=0.010, seg=12, n=8, m=BK()))
    p.append(tube([(-0.018, 0.44, 0.028), (-0.012, 0.56, 0.040), (0, 0.625, 0.030)], r=0.0035, seg=8, n=5, m=B))
    p.append(cyl(0.016, 0.010, (0.0, 0.10, 0.026), seg=22, bv=0.002, m=B))
    p.append(box((0.024, 0.034, 0.090), (0, -0.005, -0.050), (0.25, 0, 0), bv=0.008, m=BK()))
    p.append(tube([(0, 0.05, -0.018), (0, 0.042, -0.055), (0, 0.012, -0.060)], r=0.003, seg=8, n=5, m=S_))
    fl = mat("waakvlam", (1, 0.6, 0.2), 0.5, emit=(0.4, 0.7, 2.6, 6.0))
    p.append(lathe([(0, 0), (0.006, 0.006), (0.005, 0.016), (0, 0.036)], 12, fl, rot=(-math.pi / 2, 0, 0), loc=(0, 0.628, 0.030)))
    g = join(p)
    g.data.transform(Matrix(M.tolist()))
    R3 = M[:3, :3]
    w = lambda q: o + R3 @ np.array(q, float)
    hr = grip("h", w((0.0, -0.008, -0.052)), R3 @ (-0.10, 0.95, 0.10), R3 @ (0.95, 0.10, 0.25), "R", curl=(60, 80, 46), curls={"i": (30, 46, 30)}, shoulder=(0.24, -0.20, -0.40))
    hl = grip("h2", w((0.004, 0.165, -0.122)), R3 @ (0.92, 0.0, 0.42), R3 @ (0.42, 0.0, -0.92), "L", curl=(30, 44, 32), thumb=((-0.75, 0.55, -0.15), (-0.25, 0.90, -0.10), (0.05, 0.95, -0.10)), shoulder=(-0.26, -0.10, -0.46), armlen=0.42)
    return join([g] + hr + hl, "vlam")


if __name__ == "__main__":
    which = sys.argv[1:] or ["stok", "lamp", "geweer", "buks", "bijl", "vlam"]
    F = dict(stok=stok, lamp=lamp, geweer=gun_shot, buks=rifle, bijl=axe, vlam=flamer)
    reset()
    obs = []
    for n in which:
        o = F[n]()
        obs.append(o)
    al = obs + [c for o in obs for c in o.children]
    bake_ao(al, 0.10, 20, 0.85)
    if os.environ.get("SHOW"):
        for i, o in enumerate(obs):
            for q in obs:
                q.hide_render = q is not o
                for c in q.children:
                    c.hide_render = q is not o
            for m in bpy.data.materials:
                if m.use_nodes and "Principled BSDF" in m.node_tree.nodes and not any(n.type == "ATTRIBUTE" for n in m.node_tree.nodes):
                    b = m.node_tree.nodes["Principled BSDF"]
                    at = m.node_tree.nodes.new("ShaderNodeAttribute")
                    at.attribute_name = "Col"
                    mx = m.node_tree.nodes.new("ShaderNodeMix")
                    mx.data_type = "RGBA"
                    mx.blend_type = "MULTIPLY"
                    mx.inputs[0].default_value = 1
                    mx.inputs[6].default_value = b.inputs["Base Color"].default_value
                    m.node_tree.links.new(at.outputs[0], mx.inputs[7])
                    m.node_tree.links.new(mx.outputs[2], b.inputs["Base Color"])
            shot(f"{OUT}/img/w_{o.name}.png", cam=(0, 0, 0), look=(0, 1, 0), fov=104.5, res=(960, 540), spp=20, sun=2.6, sky=0.7)
        for o in al:
            o.hide_render = False
    export("z_wapens", al)
