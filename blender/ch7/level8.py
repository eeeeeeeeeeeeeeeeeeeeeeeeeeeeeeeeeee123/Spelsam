"""Level 8, desert road trip: old four-wheel drive from the inside, desert road, camels, storm posts, motel."""
from body import *
from terrain import *
from common import dial

reset()
rr = np.random.default_rng(88)
SUN = json.load(open(OUT + "/sky/woestijn.json"))["sun"]
DK = mat("donker", (0.02, 0.02, 0.022), 0.65)
W_ = mat("wit", hexc("e9e7e1"), 0.45)
CH = mat("chroom", hexc("c4c6c9"), 0.15, 1.0)
RD = mat("rood", hexc("b81a14"), 0.4)
VN = mat("vinyl", hexc("4a2f1e"), 0.55, tex="leather", uv=4)
PT = mat("lak_auto", hexc("c9b98e"), 0.38, 0.1)
ST = mat("staal", hexc("8f9498"), 0.45, 0.7)


def cockpit():
    """x right, y forward, origin on the ground under the middle of the front seats; driver at x=-0.38"""
    p = []
    # dashboard
    D_ = mat("dash", hexc("2a2622"), 0.62, tex="leather", uv=5)
    sec = [(0.62, 1.02), (0.70, 1.10), (0.86, 1.13), (1.02, 1.10), (1.02, 0.80), (0.74, 0.74), (0.62, 0.86)]
    p.append(loft([[(x, y + 0.02 * abs(x), z - 0.012 * x * x) for y, z in sec] for x in np.linspace(-0.76, 0.76, 13)], D_, "dash"))
    p[-1] = sharp(bevel(p[-1], 0.012, 2, 40), 40)
    p.append(box((1.50, 0.02, 0.10), (0, 0.628, 0.915), (-0.35, 0, 0), bv=0.004, m=mat("houtdash", (0.42, 0.24, 0.13), 0.35, tex="wood", uv=1.4)))
    # hooded clocks in front of the driver
    h = sphere(0.17, (-0.38, 0.72, 1.10), (1.12, 0.6, 0.55), seg=24, rings=12, m=D_)
    p.append(h)
    needles = []
    rot = (math.pi / 2 - 0.28, 0, 0)
    for n, r_, mx, st, sub, x, z, unit, red in (("n_snel", 0.058, 160, 20, 2, -0.445, 1.092, "km/h", None), ("n_benzine", 0.043, 4, 1, 2, -0.330, 1.105, "BENZINE", None), ("n_temp", 0.026, 4, 1, 1, -0.263, 1.055, "", 3)):
        q, nd = dial(n, r_, mx, st, sub, (x, 0.612, z), rot, unit, red=red, face="d8d0b8" if False else "14130f", fmt=(lambda v: str(v)) if n == "n_snel" else (lambda v: {0: "E", 2: "½", 4: "F"}.get(v, "")) if n == "n_benzine" else (lambda v: {0: "C", 4: "H"}.get(v, "")))
        p += q
        needles.append(nd)
    # radio, vents, knobs, glove box
    p.append(box((0.21, 0.02, 0.075), (0.02, 0.617, 0.985), (-0.20, 0, 0), bv=0.005, m=DK))
    p.append(box((0.10, 0.006, 0.026), (0.02, 0.604, 0.990), (-0.20, 0, 0), m=mat("radio_lcd", (0.02, 0.05, 0.02), 0.3, emit=(0.25, 1.0, 0.35, 1.2))))
    for x in (-0.055, 0.095):
        p.append(cyl(0.013, 0.02, (x, 0.600, 0.985), rot=(math.pi / 2 - 0.2, 0, 0), seg=16, bv=0.003, m=CH))
    for x in (-0.66, 0.20, 0.66):
        p.append(box((0.13, 0.02, 0.06), (x, 0.618, 1.0), (-0.2, 0, 0), bv=0.006, m=DK))
        for i in range(4):
            p.append(box((0.115, 0.006, 0.004), (x, 0.605, 0.982 + i * 0.012), (-0.2, 0, 0), m=CH))
    p.append(box((0.34, 0.014, 0.13), (0.47, 0.622, 0.885), (-0.35, 0, 0), bv=0.006, m=D_))
    p.append(cyl(0.011, 0.012, (0.47, 0.600, 0.935), rot=(math.pi / 2 - 0.3, 0, 0), seg=12, m=CH))
    for i, x in enumerate((0.16, 0.20, 0.24)):
        p.append(cyl(0.010, 0.03, (x, 0.60, 0.90), rot=(math.pi / 2 - 0.35, 0, 0), seg=10, bv=0.002, m=DK))
    # windscreen frame, pillars, roof, visors
    for s in (-1, 1):
        p.append(tube([(s * 0.76, 0.98, 1.06), (s * 0.73, 0.80, 1.45), (s * 0.69, 0.66, 1.72)], r=0.034, seg=10, m=PT, n=5))
        p.append(tube([(s * 0.69, 0.66, 1.72), (s * 0.70, 0.0, 1.77), (s * 0.70, -0.9, 1.75)], r=0.045, seg=10, m=VN, n=5))
        p.append(box((0.07, 1.65, 0.62), (s * 0.80, 0.02, 0.78), bv=0.02, m=VN))
        p.append(box((0.10, 1.55, 0.06), (s * 0.80, 0.02, 1.10), bv=0.02, m=D_))
        p.append(tube([(s * 0.78, -0.35, 1.10), (s * 0.71, -0.42, 1.74)], r=0.032, seg=8, m=VN, sm=False))
        p.append(box((0.03, 0.16, 0.025), (s * 0.745, 0.25, 0.92), bv=0.008, m=CH))
        # outside mirrors
        p.append(tube([(s * 0.80, 0.78, 1.08), (s * 0.98, 0.82, 1.16)], r=0.009, seg=8, m=CH, sm=False))
        p.append(box((0.17, 0.035, 0.12), (s * 1.04, 0.83, 1.19), (0, 0, s * 0.35), bv=0.015, m=CH))
        p.append(box((0.15, 0.004, 0.10), (s * 1.034, 0.811, 1.19), (-0.05, 0, s * 0.35), m=mat("spiegelglas", hexc("cfd6dc"), 0.03, 1.0)))
    p.append(tube([(-0.76, 0.98, 1.06), (0, 1.02, 1.09), (0.76, 0.98, 1.06)], r=0.022, seg=8, m=DK))
    p.append(tube([(-0.69, 0.66, 1.72), (0, 0.70, 1.76), (0.69, 0.66, 1.72)], r=0.036, seg=10, m=PT))
    rf = [[(x, y, 1.775 + 0.035 * (1 - (x / 0.72) ** 2)) for x in np.linspace(-0.72, 0.72, 11)] for y in np.linspace(0.68, -1.0, 6)]
    p.append(loft(rf, mat("hemel", hexc("a89a80"), 0.9, tex="fabric", uv=22, double=True), "roof", closed=False))
    for x in (-0.38, 0.38):
        p.append(box((0.50, 0.015, 0.15), (x, 0.60, 1.70), (0.9, 0, 0), bv=0.006, m=VN))
    p.append(box((0.24, 0.03, 0.065), (0.0, 0.62, 1.60), (0.18, 0, -0.12), bv=0.014, m=DK))
    p.append(box((0.225, 0.004, 0.052), (-0.002, 0.604, 1.597), (0.10, 0, -0.12), m=mat("spiegelglas", hexc("cfd6dc"), 0.03, 1.0)))
    p.append(cyl(0.007, 0.13, (0, 0.65, 1.67), rot=(0.3, 0, 0), seg=8, m=CH))
    # wipers
    for x in (-0.42, 0.22):
        p.append(tube([(x, 1.02, 1.09), (x + 0.28, 0.99, 1.13)], r=0.005, seg=6, m=DK, sm=False))
        p.append(box((0.42, 0.006, 0.014), (x + 0.30, 0.985, 1.135), (0, -0.10, 0), m=DK))
    # bonnet and wings, spare wheel on the bonnet
    hd = []
    for y, w, z in ((1.03, 0.74, 1.04), (1.3, 0.72, 1.055), (1.8, 0.68, 1.035), (2.12, 0.65, 0.985), (2.18, 0.64, 0.90)):
        hd.append([(x * w, y, z + 0.025 * (1 - x * x) - 0.05 * max(0, abs(x) - 0.86) * 7) for x in np.linspace(-1, 1, 15)])
    p.append(loft(hd, PT, "kap", closed=False))
    for s in (-1, 1):
        w = []
        for y, z in ((0.95, 0.96), (1.25, 0.98), (1.6, 0.98), (1.95, 0.94), (2.16, 0.84)):
            w.append([(s * x, y, z + dz) for x, dz in ((0.66, -0.02), (0.74, 0.02), (0.86, 0.0), (0.93, -0.06), (0.95, -0.2))])
        p.append(loft(w, PT, "wing", closed=False))
        p[-1].data.materials[0] = mat("lak_auto_d", hexc("c9b98e"), 0.38, 0.1, double=True)
        p.append(sphere(0.045, (s * 0.80, 2.04, 1.0), (1, 1.5, 0.7), seg=12, rings=8, m=mat("knipperlicht", hexc("d07810"), 0.25)))
    # seats, gear lever
    for x in (-0.38, 0.40):
        p.append(box((0.50, 0.50, 0.16), (x, -0.05, 0.52), bv=0.05, seg=3, m=VN))
    p.append(cyl(0.010, 0.42, (0.02, 0.34, 0.68), rot=(0.25, 0.1, 0), seg=8, m=CH))
    p.append(sphere(0.028, (0.042, 0.285, 0.885), seg=14, rings=8, m=DK))
    p.append(box((1.5, 0.95, 0.03), (0, 0.55, 0.35), m=DK))
    body = join(p, "cockpit")
    # steering wheel with hands; turns around its own axis (local z)
    q = []
    R = 0.195
    q.append(tube([(R * math.cos(a), R * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 40)], r=0.0135, seg=10, m=mat("stuurwiel", hexc("1a1512"), 0.5, tex="leather", uv=6), sm=False, caps=False))
    for a in (-0.12, math.pi + 0.12, -math.pi / 2):
        q.append(tube([(0, 0, -0.03), (R * 0.5 * math.cos(a), R * 0.5 * math.sin(a), -0.022), (R * math.cos(a), R * math.sin(a), 0)], r=0.010, seg=8, m=CH, flat=0.45, n=4))
    q.append(lathe([(0.0, 0.0), (0.035, 0.0), (0.045, -0.012), (0.045, -0.04), (0.0, -0.04)], 24, DK))
    # right hand at two o'clock: thumb along the rim, knuckles outwards, forearm down towards the driver
    a = 0.62
    tn, rd = np.array((-math.sin(a), math.cos(a), 0)), np.array((math.cos(a), math.sin(a), 0))
    X_, Y_, Z_ = -tn, np.array((0, 0, -1.0)), rd
    t_ = math.radians(-24)
    X2, Y2 = X_ * math.cos(t_) + Y_ * math.sin(t_), -X_ * math.sin(t_) + Y_ * math.cos(t_)
    want = np.array((0.10, -0.72, 0.62))
    hnd = hand("h", curl=(62, 78, 50), m=mat("huid_licht", hexc(SKIN["licht"]), 0.52), arm=mat("overhemd", hexc("5a7a94"), 0.85, tex="fabric", uv=22), armlen=0.42, tris=5200, thumb=((-0.55, 0.7, -0.6), (0.2, 0.75, -0.75), (0.75, 0.35, -0.6)), fat=0.98,
               armdir=(want @ X2, want @ Y2, want @ Z_))
    M = Matrix(((X2[0], Y2[0], Z_[0], rd[0] * R), (X2[1], Y2[1], Z_[1], rd[1] * R), (X2[2], Y2[2], Z_[2], 0), (0, 0, 0, 1))) @ Matrix.Translation(Vector((0, -0.040, 0.036)))
    hnd.data.transform(M)
    q += [hnd, mirror_x(hnd, "h2")]
    wh = join(q, "stuur")
    wh.location = (-0.38, 0.415, 0.985)
    wh.rotation_euler = (math.radians(62), 0, 0)
    # fluffy dice and the nodding dog
    dc = []
    for i, (x, z) in enumerate(((-0.02, -0.17), (0.035, -0.21))):
        b = box((0.05, 0.05, 0.05), (x, 0.0, z), (0.3 * i, 0.4, 0.5 + i), bv=0.010, seg=3, m=mat("pluche", hexc("d02838"), 0.95, tex="fabric", uv=22))
        dc += [b, tube([(0, 0, 0), (x, 0, z + 0.02)], r=0.0015, seg=4, m=W_, sm=False)]
    dice = join(dc, "dobbelstenen")
    dice.location = (0.02, 0.60, 1.57)
    br = mat("hondvacht", hexc("8a5a30"), 0.9)
    dg = Sdf(0.012).ell((0, -0.005, 0.028), (0.028, 0.045, 0.026)).cap((0.018, 0.03, 0.02), (0.018, 0.035, 0.0), 0.009, 0.010).cap((-0.018, 0.03, 0.02), (-0.018, 0.035, 0.0), 0.009, 0.010).cap((0.018, -0.03, 0.02), (0.02, -0.03, 0.0), 0.010, 0.011).cap((-0.018, -0.03, 0.02), (-0.02, -0.03, 0.0), 0.010, 0.011).mesh(0.004, br, "hond_lijf")
    hdg = Sdf(0.010).ell((0, 0.012, 0.012), (0.022, 0.024, 0.021)).ell((0, 0.036, 0.006), (0.012, 0.016, 0.011)).ell((0.022, 0.006, 0.006), (0.006, 0.010, 0.019)).ell((-0.022, 0.006, 0.006), (0.006, 0.010, 0.019)).mesh(0.0032, br, "hk")
    e = [sphere(0.0036, (s * 0.010, 0.031, 0.018), seg=8, rings=6, m=DK) for s in (-1, 1)] + [sphere(0.0048, (0, 0.052, 0.009), seg=8, rings=6, m=DK)]
    head_ = join([hdg] + e, "hond_kop")
    for o in (dg, head_):
        o.data.transform(Matrix.Rotation(math.pi, 4, "Z"))
    dg.location = (0.30, 0.86, 1.125)
    head_.location = (0.30, 0.826, 1.180)
    return [body, wh, dice, dg, head_] + needles


def passenger():
    P = dict(pelvis=(0, 0, 0.68), chest=(0, -0.06, 1.02), neck=(0, -0.05, 1.22), shL=(-0.17, -0.06, 1.15), shR=(0.17, -0.06, 1.15), elL=(-0.24, 0.12, 0.95), elR=(0.24, 0.12, 0.95), wrL=(-0.17, 0.34, 1.00), wrR=(0.17, 0.34, 1.00), hipL=(-0.09, 0.0, 0.66), hipR=(0.09, 0.0, 0.66), knL=(-0.10, 0.42, 0.70), knR=(0.10, 0.42, 0.70), anL=(-0.10, 0.56, 0.36), anR=(0.10, 0.56, 0.36))

    def ex(P_):
        v = []
        for i in range(9):
            for j in range(2):
                v.append((-0.24 + i * 0.06, 0.37 + (i % 2) * 0.012 + j * 0.05, 0.98 + j * 0.27))
        mp = mesh("kaart", v, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(8)], mat("wegenkaart", hexc("d8d2b0"), 0.8, double=True), smooth=False)
        ln = [tube([(-0.20, 0.355, 1.05), (-0.08, 0.36, 1.12), (0.03, 0.37, 1.08), (0.18, 0.375, 1.20)], r=0.003, seg=4, m=RD), tube([(-0.1, 0.365, 1.22), (0.05, 0.37, 1.10), (0.1, 0.37, 1.02)], r=0.002, seg=4, m=mat("kaartblauw", hexc("2a5aa0"), 0.7))]
        hat = lathe([(0.0, 0.235), (0.06, 0.232), (0.092, 0.20), (0.097, 0.155), (0.17, 0.140), (0.20, 0.125), (0.195, 0.120), (0.095, 0.145)], 30, mat("strohoed", hexc("c9a860"), 0.9, tex="fabric", uv=8, double=True), loc=tuple(P_["neck"] + np.array((0, 0.012, 0.045))), rot=(0.05, 0, 0))
        return [mp, hat] + ln
    o = person("bijrijder", pose=P, female=True, top="d8d0c0", legs="4a5a6a", headkw=dict(style="lang", hair="6a4a30", glasses=True), scale=1.0, extra=ex, tris=16000, bare_arms=True)
    return o


def engine():
    """engine bay seen from above, for the breakdown"""
    A_, B_ = mat("motorblok", hexc("6a6d70"), 0.5, 0.7), mat("slang", (0.018, 0.018, 0.02), 0.75)
    p = [box((1.40, 1.15, 0.05), (0, 0, -0.42), m=DK)]
    for s in (-1, 1):
        p.append(box((0.10, 1.2, 0.45), (s * 0.72, 0, -0.18), bv=0.02, m=PT))
    p.append(box((1.5, 0.10, 0.5), (0, -0.62, -0.16), bv=0.02, m=PT))
    p.append(box((1.05, 0.10, 0.46), (0, 0.52, -0.18), bv=0.02, m=mat("radiateur", hexc("1c1d1f"), 0.6, 0.4)))
    for i in range(26):
        p.append(box((0.006, 0.012, 0.36), (-0.46 + i * 0.037, 0.465, -0.18), m=ST))
    p.append(cyl(0.045, 0.045, (0.22, 0.52, 0.075), seg=20, bv=0.008, m=CH))
    p.append(cyl(0.030, 0.05, (0.22, 0.52, 0.045), seg=16, m=ST))
    p.append(box((0.34, 0.68, 0.26), (0, -0.02, -0.22), bv=0.03, m=A_))
    p.append(box((0.24, 0.62, 0.10), (0, -0.02, -0.04), bv=0.03, seg=3, m=mat("kleppendeksel", hexc("a03018"), 0.4, 0.3)))
    for i in range(4):
        p.append(cyl(0.016, 0.05, (0.0, -0.25 + i * 0.155, 0.02), seg=8, m=CH))
        p.append(tube([(0.14, -0.25 + i * 0.155, -0.08), (0.22, -0.23 + i * 0.13, 0.02), (0.30, -0.05 + i * 0.04, -0.02), (0.33, 0.05, -0.10)], r=0.009, seg=6, n=6, m=B_))
    p.append(cyl(0.06, 0.14, (0.34, 0.06, -0.14), seg=16, m=mat("verdeler", hexc("b0581c"), 0.5)))
    p.append(cyl(0.155, 0.10, (-0.05, -0.05, 0.10), seg=30, bv=0.012, m=mat("luchtfilter", hexc("2a5a8c"), 0.35, 0.3)))
    p.append(cyl(0.022, 0.03, (-0.05, -0.05, 0.165), seg=6, m=CH))
    p.append(box((0.26, 0.18, 0.20), (-0.50, 0.24, -0.16), bv=0.012, m=mat("accu", (0.02, 0.02, 0.025), 0.5)))
    for x, c in ((-0.58, "c81a14"), (-0.42, "202226")):
        p.append(cyl(0.018, 0.04, (x, 0.24, -0.04), seg=10, m=mat("pool_" + c, hexc(c), 0.5)))
    p.append(tube([(-0.58, 0.24, -0.03), (-0.52, 0.05, 0.06), (-0.36, -0.2, 0.0), (-0.2, -0.3, -0.15)], r=0.010, seg=8, n=7, m=RD))
    p.append(cyl(0.10, 0.03, (0, 0.38, -0.12), "y", seg=24, m=ST))
    for i in range(5):
        a = i * 1.2566
        p.append(box((0.055, 0.015, 0.16), (math.sin(a) * 0.12, 0.41, -0.12 + math.cos(a) * 0.12), (0.3, a, 0), m=ST))
    p.append(lathe([(0.0, 0), (0.07, 0), (0.08, 0.02), (0.08, 0.13), (0.06, 0.16), (0, 0.16)], 18, mat("reservoir", hexc("d8d8c8"), 0.4), loc=(-0.52, -0.20, -0.22)))
    p.append(cyl(0.035, 0.03, (-0.52, -0.20, -0.05), seg=14, bv=0.004, m=mat("dop", hexc("1c5aa0"), 0.5)))
    b = join(p, "motorruimte")
    # the broken hose moves on its own
    h = join([tube([(0.10, 0.50, 0.0), (0.12, 0.40, 0.09), (0.10, 0.28, 0.07), (0.05, 0.22, 0.0)], r=0.030, seg=14, n=7, m=B_), lathe([(0.032, -0.008), (0.037, -0.008), (0.037, 0.008), (0.032, 0.008), (0.032, -0.008)], 20, CH, loc=(0.115, 0.43, 0.075), rot=(0.9, 0, 0)), lathe([(0.032, -0.008), (0.037, -0.008), (0.037, 0.008), (0.032, 0.008), (0.032, -0.008)], 20, CH, loc=(0.08, 0.255, 0.055), rot=(-0.9, 0, 0))], "slang")
    return [b, h]


def wrench():
    h = hand("sleutel", curl=(70, 82, 50), m=mat("huid_licht", hexc(SKIN["licht"]), 0.52), arm=mat("overhemd", hexc("5a7a94"), 0.85, tex="fabric", uv=22), armlen=0.5, tris=5200, thumb=((-0.55, 0.7, -0.6), (0.2, 0.75, -0.75), (0.75, 0.35, -0.6)))
    p = [box((0.26, 0.022, 0.008), (-0.07, 0.040, -0.036), bv=0.003, m=CH)]
    a = np.linspace(0.6, 2 * math.pi - 0.6, 20)
    ring = [(math.cos(t) * 0.026, math.sin(t) * 0.026) for t in a] + [(math.cos(t) * 0.014, math.sin(t) * 0.014) for t in a[::-1]]
    p.append(extrude([(-x, y) for x, y in ring], 0.010, CH, loc=(-0.222, 0.040, -0.036)))
    return join([h] + p, "sleutel")


# ---------------------------------------------------------------- along the road
def saguaro(name, seed):
    r = np.random.default_rng(seed)
    G_ = mat("cactus", (1, 1, 1), 0.8)

    def col(path, w):
        pts = spline(path, 7)
        sg = 26
        _, a, b = frames(pts)
        v = []
        for i, q in enumerate(pts):
            t = i / (len(pts) - 1)
            w_ = w * (1 if t < 0.9 else math.sqrt(max(0.02, 1 - ((t - 0.9) / 0.1) ** 2)))
            for j in range(sg):
                an = j / sg * 2 * math.pi
                v.append(q + (a[i] * math.cos(an) + b[i] * math.sin(an)) * w_ * (1 if j % 2 else 0.80))
        f = [(i * sg + j, i * sg + (j + 1) % sg, (i + 1) * sg + (j + 1) % sg, (i + 1) * sg + j) for i in range(len(pts) - 1) for j in range(sg)]
        o = recalc(mesh("c", v, f, G_, smooth=False))
        c = np.tile(np.array(hexc("4e6a34")), (len(v), 1))
        c[np.arange(len(v)) % 2 == 0] *= 0.45
        setcol(o, c)
        return o

    H = r.uniform(3.4, 4.6)
    p = [col([(0, 0, -0.2), (0.02, 0, H * 0.5), (0, 0.03, H)], 0.24)]
    for i in range(int(r.integers(1, 4))):
        a, z, l = r.uniform(0, 6.28), r.uniform(1.2, 2.2), r.uniform(0.9, 1.8)
        c, s = math.cos(a), math.sin(a)
        p.append(col([(c * 0.12, s * 0.12, z), (c * 0.55, s * 0.55, z + 0.02), (c * 0.72, s * 0.72, z + 0.35), (c * 0.74, s * 0.74, z + l)], 0.15))
    return join(p, name)


def drybush():
    r = np.random.default_rng(3)
    p = []
    for i in range(46):
        a, e = r.uniform(0, 6.28), r.uniform(0.15, 1.45)
        d = np.array((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
        l = r.uniform(0.25, 0.55)
        q = d * l
        p.append(tube([(0, 0, 0), q * 0.5 + r.normal(0, 0.03, 3), q], r=[0.007, 0.002], seg=3, n=2, m=mat("dor", (1, 1, 1), 0.95), caps=False))
        for _ in range(3):
            b = q * r.uniform(0.5, 1)
            p.append(tube([b, b + (d + r.normal(0, 0.7, 3)) * 0.14], r=[0.003, 0.001], seg=3, m=mat("dor", (1, 1, 1), 0.95), sm=False, caps=False))
    o = join(p, "dorstruik")
    setcol(o, np.array(hexc("8a7448")) * (0.6 + 0.8 * getco(o)[:, 2:3]))
    return o


def tumble():
    r = np.random.default_rng(8)
    p = []
    for i in range(60):
        a = r.normal(size=3)
        a /= np.linalg.norm(a)
        b = np.cross(a, r.normal(size=3))
        b /= np.linalg.norm(b)
        c0, l = r.uniform(0, 6.28), r.uniform(1.2, 2.6)
        p.append(tube([(a * math.cos(t) + b * math.sin(t)) * r.uniform(0.30, 0.42) for t in np.linspace(c0, c0 + l, 6)], r=0.004, seg=3, n=2, m=mat("dor", (1, 1, 1), 0.95), caps=False))
    o = join(p, "tuimelkruid")
    setcol(o, np.tile(np.array(hexc("9a7c4a")), (len(o.data.vertices), 1)))
    return o


def pole():
    WO = mat("paalhout", (0.40, 0.30, 0.23), 0.9, tex="bark", uv=0.8)
    p = [cyl(0.13, 8.5, (0, 0, 4.05), r2=0.09, m=WO, seg=10), box((2.3, 0.12, 0.14), (0, 0, 7.6), m=WO), box((1.6, 0.10, 0.12), (0, 0, 6.8), m=WO)]
    for x in (-1.05, -0.5, 0.5, 1.05):
        p.append(cyl(0.035, 0.12, (x, 0, 7.73), seg=8, m=mat("isolator", hexc("3a6a5a"), 0.2)))
    for x in (-1.05, -0.5, 0.5, 1.05):  # wires to the next one, 48 m on
        p.append(tube([(x, y, 7.78 - 1.1 * math.sin(math.pi * y / 48)) for y in np.linspace(0, 48, 13)], r=0.012, seg=3, m=DK, sm=False, caps=False))
    return join(p, "telefoonpaal")


def jerry():
    p = [box((0.36, 0.17, 0.46), (0, 0, 0.23), bv=0.035, seg=3, m=RD)]
    for s in (-1, 1):
        p.append(box((0.035, 0.012, 0.40), (0.0, s * 0.088, 0.22), (0, 0.7, 0), m=RD))
        p.append(box((0.035, 0.012, 0.40), (0.0, s * 0.088, 0.22), (0, -0.7, 0), m=RD))
    for y in (-0.045, 0, 0.045):
        p.append(tube([(-0.09, y, 0.46), (-0.08, y, 0.52), (0.06, y, 0.52), (0.07, y, 0.46)], r=0.010, seg=6, m=RD, n=4))
    p.append(cyl(0.032, 0.05, (0.135, 0, 0.47), rot=(0, 0.4, 0), seg=14, bv=0.005, m=DK))
    return join(p, "jerrycan")


def post():
    return join([cyl(0.05, 1.15, (0, 0, 0.5), seg=10, m=W_), cyl(0.052, 0.16, (0, 0, 0.88), seg=10, m=mat("reflector_r", hexc("e02818"), 0.3, emit=(1.0, 0.12, 0.05, 1.2)))], "bermpaal")


def skull():
    B_ = mat("bot", hexc("d8cdb4"), 0.8)
    s = Sdf(0.03).ell((0, 0, 0.12), (0.11, 0.16, 0.09)).cap((0, 0.12, 0.09), (0, 0.38, 0.05), 0.075, 0.045)
    for x in (-1, 1):
        s.sub((x * 0.085, 0.07, 0.14), (0.035, 0.04, 0.03), k=0.01)
        s.path([(x * 0.09, -0.06, 0.17), (x * 0.30, -0.08, 0.20), (x * 0.42, 0.02, 0.32)], [0.034, 0.028, 0.008], k=0.02)
    o = s.mesh(0.014, B_, "schedel")
    decimate(o, 0.5)
    return o


def camel(name, col):
    s = Sdf(0.06)
    s.ell((0, 0, 1.45), (0.33, 0.78, 0.38)).ell((0, -0.05, 1.86), (0.20, 0.36, 0.30), k=0.12).ell((0, 0.55, 1.42), (0.26, 0.32, 0.36), k=0.1).ell((0, -0.62, 1.42), (0.27, 0.26, 0.34), k=0.1)
    s.path([(0, 0.78, 1.42), (0, 1.15, 1.32), (0, 1.42, 1.62), (0, 1.50, 2.02)], [0.19, 0.145, 0.115, 0.105], k=0.08)
    s.cap((0, 1.48, 2.08), (0, 1.86, 1.98), 0.115, 0.075, k=0.05).cap((0.07, 1.42, 2.18), (0.10, 1.38, 2.28), 0.03, 0.015, k=0.02).cap((-0.07, 1.42, 2.18), (-0.10, 1.38, 2.28), 0.03, 0.015, k=0.02)
    s.path([(0, -0.88, 1.5), (0, -0.98, 1.2), (0, -0.95, 0.95)], [0.05, 0.03, 0.045], k=0.03)
    o = s.mesh(0.034, mat("kameelvacht", (1, 1, 1), 0.92), name, smooth=1, noise=lambda P: 0.012 * (fbm(P[..., 0] * 9 + P[..., 2] * 7, P[..., 1] * 9, 3) - 0.5))
    decimate(o, 0.42)
    c = getco(o)
    n = fbm(c[:, 0] * 4 + c[:, 2] * 3, c[:, 1] * 4, 4, 3)
    setcol(o, np.array(hexc(col)) * (0.65 + 0.6 * n)[:, None] * (0.8 + 0.25 * np.clip(c[:, 2] - 1, 0, 1))[:, None])
    ey = [sphere(0.022, (x * 0.093, 1.60, 2.10), seg=8, rings=6, m=DK) for x in (-1, 1)]
    legs = []
    for i, (x, y) in enumerate(((-0.19, 0.55), (0.19, 0.55), (-0.18, -0.60), (0.18, -0.60))):
        l = Sdf(0.05).cap((0, 0, 0.05), (0, 0.02 if y > 0 else -0.05, -0.62), 0.115 if y > 0 else 0.14, 0.062, k=0.05).cap((0, 0.02 if y > 0 else -0.05, -0.62), (0, 0, -1.28), 0.062, 0.045, k=0.03).ell((0, 0.05, -1.32), (0.085, 0.12, 0.045), k=0.03).mesh(0.026, mat("kameelvacht", (1, 1, 1), 0.92), "poot")
        decimate(l, 0.4)
        l.name = f"{name}_poot{i}"
        setcol(l, np.tile(np.array(hexc(col)) * 0.82, (len(l.data.vertices), 1)))
        l.location = (x, y, 1.36)
        legs.append(l)
    # halter and blanket
    bl = Sdf(0.03).ell((0, -0.02, 1.72), (0.36, 0.42, 0.42)).sub((0, 0, 1.12), (0.9, 0.9, 0.42), k=0.01).mesh(0.03, mat("kleed", hexc("a82a22"), 0.9, tex="fabric", uv=5), "kl")
    decimate(bl, 0.4)
    o = join([o, bl] + ey, name)
    for l in legs:
        l.parent = o
    return [o] + legs


def sign(name, lines, w, h, bg="1c6a3a"):
    p = [box((w, 0.05, h), (0, 0, 1.7 + h / 2), bv=0.03, m=mat("bord_" + bg, hexc(bg), 0.5)), box((w - 0.12, 0.012, h - 0.12), (0, -0.026, 1.7 + h / 2), m=W_), box((w - 0.2, 0.012, h - 0.2), (0, -0.031, 1.7 + h / 2), m=mat("bord_" + bg, hexc(bg), 0.5))]
    for i, t in enumerate(lines):
        p.append(text(t, 0.36, 0.008, W_, (0, -0.042, 1.7 + h - 0.38 - i * 0.48), (math.pi / 2, 0, 0)))
    for x in (-w * 0.36, w * 0.36):
        p.append(cyl(0.05, 1.9 + h, (x, 0.08, 0.85 + h / 2), seg=8, m=ST))
    return join(p, name)


def motel():
    PL = mat("lemen", (0.86, 0.66, 0.48), 0.92, tex="concrete", uv=0.3)
    p = [box((26, 8, 3.6), (0, 6, 1.8), bv=0.12, m=PL), box((26.6, 8.6, 0.5), (0, 6, 3.7), bv=0.1, m=PL), box((8, 6, 6.2), (-12, 5, 3.1), bv=0.12, m=PL)]
    wd = mat("balk", (0.42, 0.28, 0.18), 0.85, tex="wood", uv=0.8)
    for i in range(16):
        p.append(cyl(0.10, 1.0, (-7 + i * 1.3, 1.7, 3.1), "y", seg=8, m=wd))
    p.append(box((19.5, 2.4, 0.16), (3.2, 0.9, 2.9), m=wd))
    for i in range(7):
        p.append(cyl(0.09, 2.9, (-6 + i * 3.1, -0.1, 1.45), seg=8, m=wd))
        if i < 6:
            p.append(box((1.0, 0.1, 2.1), (-4.9 + i * 3.1, 1.98, 1.05), m=mat("deur%d" % (i % 2), hexc("2a7a8c" if i % 2 else "c8641c"), 0.6)))
            p.append(box((1.0, 0.1, 0.9), (-3.5 + i * 3.1, 1.98, 1.6), m=mat("raam_l", (0.1, 0.08, 0.05), 0.1, emit=(1.0, 0.7, 0.35, 1.2))))
    p.append(cyl(0.16, 8.5, (11, -3.0, 4.2), seg=12, m=ST))
    p.append(box((5.2, 0.35, 2.6), (11, -3.0, 7.6), bv=0.08, m=mat("neonbord", hexc("1a2a4a"), 0.5)))
    p.append(text("OASE", 1.15, 0.08, mat("neon_roze", (1, 0.3, 0.5), 0.4, emit=(1.0, 0.16, 0.38, 7)), (11, -3.22, 8.15), (math.pi / 2, 0, 0)))
    p.append(text("MOTEL", 0.8, 0.08, mat("neon_blauw", (0.3, 0.8, 1), 0.4, emit=(0.15, 0.75, 1.0, 6)), (11, -3.22, 7.05), (math.pi / 2, 0, 0)))
    p.append(lathe([(0, 0.4), (3.4, 0.4), (3.4, 0.0), (3.9, 0.0), (3.9, 0.55), (3.4, 0.55), (3.4, 0.4)], 36, PL, loc=(1, -7.5, 0.0)))
    p.append(cyl(3.4, 0.05, (1, -7.5, 0.42), seg=36, m=mat("zwembad", hexc("0f7a8c"), 0.03)))
    return join(p, "motel")


def palm():
    BK = mat("palmstam", (0.55, 0.42, 0.30), 0.95, tex="bark", uv=1.4)
    p = [tube([(0, 0, -0.2), (0.25, 0, 2.4), (0.9, 0.1, 5.4), (1.4, 0.1, 7.2)], r=[0.24, 0.17, 0.14, 0.15], seg=12, n=7, m=BK)]
    GR = mat("palmblad", (1, 1, 1), 0.65, double=True)
    r = np.random.default_rng(2)
    V, F, C = [], [], []
    top = np.array((1.4, 0.1, 7.2))
    for i in range(17):
        a, up = i * 2.4, r.uniform(-0.2, 0.9)
        d = np.array((math.cos(a), math.sin(a), 0))
        sd = np.array((-math.sin(a), math.cos(a), 0))
        pts = [top + d * (2.9 * t) + np.array((0, 0, up * 1.5 * t - 2.2 * t * t)) for t in np.linspace(0, 1, 13)]
        for j in range(12):
            q, q2 = pts[j], pts[j + 1]
            l = 0.75 * math.sin(math.pi * (j + 1.4) / 14) ** 0.7
            for s in (-1, 1):
                for h_ in (0.0, 0.5):
                    b = q + (q2 - q) * h_
                    k = len(V)
                    tip = b + sd * s * l + (q2 - q) * 1.2 - np.array((0, 0, 0.30 * l))
                    V += [b, b + (q2 - q) * 0.42, tip]
                    F.append((k, k + 1, k + 2))
                    g = np.array(hexc("4a6a2a")) * r.uniform(0.7, 1.25)
                    C += [g * 0.7, g * 0.7, g * 1.2]
    p.append(mesh("bl", V, F, GR, col=np.array(C), smooth=False))
    return join(p, "palm")


def arch():
    """natural rock arch over the road (road along y)"""
    M_ = mat("rotsboog", (1, 1, 1), 0.95, tex="sandstone", uv=0.14)
    s = Sdf(2.2)
    s.path([(-15, 0, -3), (-13.5, 0, 6), (-8, 0.6, 13.5), (0, 0, 15.8), (8, -0.6, 13.6), (13, 0, 6), (15.5, 0, -3)], [6.0, 4.6, 3.2, 2.5, 3.1, 4.8, 6.6], k=2.0)
    s.ell((-22, 0, 1), (10, 8, 11)).ell((23, 2, 0), (11, 9, 9))

    def nz(P):
        lay = np.floor(P[..., 2] / 1.3 + 0.5 * fbm(P[..., 0] * 0.1, P[..., 1] * 0.1, 2))
        return 0.55 * (np.mod(np.sin(lay * 12.9898) * 43758.5, 1) - 0.5) + 1.6 * (fbm(P[..., 0] * 0.22 + P[..., 2] * 0.1, P[..., 1] * 0.22 + P[..., 2] * 0.2, 5, 3) - 0.5)
    o = s.mesh(0.62, M_, "rotsboog", noise=nz, pad=1.5)
    decimate(o, 0.35)
    boxuv(o)
    return o


SS = mat("zandsteen", (1, 1, 1), 0.95, tex="sandstone", uv=0.3)
cam1 = camel("kameel1", "b08a58")
obs = cockpit() + [passenger()] + engine() + [wrench(), saguaro("cactus1", 1), saguaro("cactus2", 6), drybush(), tumble(), pole(), jerry(), post(), skull()] + cam1 + [sign("bord_benzine", ["Geen benzine", "de komende 80 km"], 4.4, 1.5, "8a5a1c"), sign("bord_kameel", ["Pas op:", "kamelen"], 2.8, 1.4, "8a5a1c"), sign("bord_motel", ["Oase Motel", "1 km"], 3.2, 1.4), motel(), palm(), arch(), boulder("rotsz1", SS, 3, (1.0, 0.8, 0.7), 0.06, 700), boulder("rotsz2", SS, 9, (0.9, 1.1, 0.8), 0.06, 700)]
top = [o for o in obs if not o.parent]
inside = [o for o in obs if o.name in ("cockpit", "bijrijder")]
bpy.data.objects["bijrijder"].location = (0.40, -0.10, -0.06)
bake_ao(inside, dist=0.35, samples=16, strength=0.8, spread=False)
rest = [o for o in obs if o.type == "MESH" and o not in inside and not o.name.startswith("n_")]
bake_ao(rest, dist=0.6, samples=10, strength=0.8)
if "-s" in sys.argv:
    bpy.context.view_layer.update()
    show = [bpy.data.objects[n] for n in ("cockpit", "stuur", "dobbelstenen", "hond_lijf", "hond_kop", "bijrijder", "n_snel", "n_benzine", "n_temp")]
    for o in top:
        if o not in show:
            o.location.y -= 200 + 30 * top.index(o)
    shot(OUT + "/l8.png", cam=(-0.38, -0.12, 1.42), look=(-0.10, 1.0, 1.21), fov=94, res=(1100, 619), spp=20, sky=1.0)
    for o in top:
        if o not in show:
            o.location.y += 200 + 30 * top.index(o)
export("level8", obs)

# ---------------------------------------------------------------- the desert
STEP = 4.0
L = 3900
s = np.arange(0, L, STEP)
kv = 0.0030 * np.sin(s / 150.0) + 0.0021 * np.sin(s / 83.0 + 2) + 0.0010 * np.sin(s / 41.0)
kv *= sst(0, 120, s) * sst(L, L - 200, s)
hd = math.pi / 2 + np.cumsum(kv) * STEP
hd -= gaussian_filter1d(hd - math.pi / 2, 170, mode="nearest") * 0.8
xy = np.stack([np.cumsum(np.cos(hd)), np.cumsum(np.sin(hd))], -1) * STEP
zz = 5.0 * np.sin(s / 210.0) + 2.4 * np.sin(s / 97.0 + 1) + 0.9 * np.sin(s / 47.0)
zz -= zz[0]
road = np.column_stack([xy, zz])
G = 6.0
x0, y0 = xy[:, 0].min() - 420, -300.0
nx, ny = int((np.ptp(xy[:, 0]) + 840) / G), int((xy[:, 1].max() + 700) / G)
X, Y = np.meshgrid(x0 + np.arange(nx) * G, y0 + np.arange(ny) * G, indexing="ij")
ext = np.vstack([[xy[0] - (0, 6.0 * i) for i in range(50, 0, -1)], xy, [xy[-1] + (0, 6.0 * i) for i in range(1, 110)]])
ez = np.concatenate([np.full(50, zz[0]), zz, np.full(109, zz[-1])])
tr = cKDTree(ext)
d, k = tr.query(np.stack([X, Y], -1).reshape(-1, 2))
d, k = d.reshape(X.shape), k.reshape(X.shape)
dune = 7.5 * (fbm(X / 120, Y / 210, 4, 5, ridged=True) - 0.4) * sst(25, 120, d) + 2.2 * (fbm(X / 34, Y / 34, 4, 6) - 0.5) * sst(9, 40, d)
me = fbm(X / 260 + 3, Y / 260, 5, 12)
mesa = (sst(0.545, 0.575, me) * 34 + sst(0.60, 0.625, me) * 26) * sst(60, 110, d)
h = gaussian_filter(ez[k], 3) + dune + mesa
e = sst(6.0, 20.0, d)
h = (ez[k] - 0.45) * (1 - e) + h * e
sp = np.zeros((nx, ny, 4))
sl = slope(h, G)
rk = np.clip(sst(0.45, 0.9, sl), 0, 1)
crk = np.clip(sst(0.50, 0.60, fbm(X / 90, Y / 90, 4, 21)) * (1 - rk) * (dune < 1.5), 0, 1)
sp[..., 0] = (1 - rk) * (1 - crk)
sp[..., 1] = rk
sp[..., 2] = crk


def spread(n, ok, seed, a_, b_, sink=0.05):
    r = np.random.default_rng(seed)
    q = r.integers(0, len(road), n)
    o = np.where(r.random(n) < 0.5, -1, 1) * (7 + r.random(n) ** 1.8 * 230)
    t = np.stack([np.cos(hd[q]), np.sin(hd[q])], -1)
    x, y = road[q, 0] + t[:, 1] * o, road[q, 1] - t[:, 0] * o
    dd = tr.query(np.stack([x, y], -1))[0]
    zz_, ss_ = sample(h, x0, y0, G, x, y), sample(sl, x0, y0, G, x, y)
    m = ok(dd, ss_, r.random(n), fbm(x / 40, y / 40, 3, seed))
    x, y, zz_ = x[m], y[m], zz_[m]
    return items(x, y, zz_ - sink, r.uniform(0, 6.28, len(x)), r.uniform(a_, b_, len(x)))


T = {
    "cactus1": spread(1300, lambda d_, s_, q, c: (d_ > 11) & (s_ < 0.4) & (q < 0.5) & (c > 0.45), 1, 0.7, 1.35),
    "cactus2": spread(1300, lambda d_, s_, q, c: (d_ > 11) & (s_ < 0.4) & (q < 0.5) & (c > 0.45), 2, 0.7, 1.35),
    "dorstruik": spread(5200, lambda d_, s_, q, c: (d_ > 6.5) & (s_ < 0.5) & (q < 0.7), 3, 0.8, 2.4),
    "rotsz1": spread(1500, lambda d_, s_, q, c: (d_ > 9) & (q < 0.5), 4, 0.4, 2.6, 0.2),
    "rotsz2": spread(1500, lambda d_, s_, q, c: (d_ > 9) & (q < 0.5), 5, 0.4, 3.0, 0.2),
    "schedel": spread(60, lambda d_, s_, q, c: (d_ > 7.5) & (d_ < 40) & (s_ < 0.3), 6, 1.0, 1.4, 0.0),
}
print({a_: len(b_) // 5 for a_, b_ in T.items()}, "grid", nx, ny)
save("level8", dict(road=path_json(road, STEP), h=height_json(h, x0, y0, G, SUN, sp), items=T))
