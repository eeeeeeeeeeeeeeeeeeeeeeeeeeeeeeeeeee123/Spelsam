"""Level 4, thunderstorm on the motorway: road line, gantries, viaduct, petrol station, lightning."""
from body import *
from terrain import *

reset()
rr = np.random.default_rng(4)
STEP = 4.0
L = 4700
s = np.arange(0, L, STEP)
k = 0.00125 * np.sin(s / 330.0) + 0.0009 * np.sin(s / 171.0 + 1) + 0.0004 * np.sin(s / 77)
hd = np.cumsum(k) * STEP + math.pi / 2
xy = np.stack([np.cumsum(np.cos(hd)), np.cumsum(np.sin(hd))], -1) * STEP
z = 1.6 * np.sin(s / 260) + 0.8 * np.sin(s / 120 + 2)
road = np.column_stack([xy, z])
tree = cKDTree(road[:, :2])

ST = mat("staal", hexc("8f9498"), 0.45, 0.7)
DK = mat("donker", (0.02, 0.02, 0.022), 0.6)
W_ = mat("wit", hexc("e9e7e1"), 0.45)
CO = mat("beton", (0.72, 0.71, 0.68), 0.75, tex="concrete", uv=0.4)
BLU = mat("anwb", hexc("12428c"), 0.4)
RD = mat("rood", hexc("c0221a"), 0.4)


def rail():
    prof = [(0.0, 0.42), (0.035, 0.46), (0.035, 0.52), (0.0, 0.565), (0.0, 0.60), (0.035, 0.645), (0.035, 0.705), (0.0, 0.745)]
    v = []
    for y in (-2.02, 2.02):
        v += [(-x, y, q) for x, q in prof]
    n = len(prof)
    a = mesh("r", v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mat("staal_d", hexc("8f9498"), 0.42, 0.75, double=True))
    return join([a] + [box((0.06, 0.10, 0.95), (0.06, y, 0.28), m=ST) for y in (-1.0, 1.0)], "vangrail")


def gantry():
    """across three lanes; game x -7 .. 9.5"""
    p = []
    for x in (-7.2, 10.2):
        p.append(cyl(0.18, 7.4, (x, 0, 3.7), m=ST, seg=14))
    for y in (-0.35, 0.35):
        for q in (6.6, 7.4):
            p.append(cyl(0.05, 17.4, (1.5, y, q), "x", m=ST, seg=8))
    for i in range(18):
        x = -7 + i * 1.0
        p.append(tube([(x, -0.35, 6.6), (x + 0.5, 0.35, 7.4), (x + 1.0, -0.35, 6.6)], r=0.025, seg=5, m=ST, sm=False))
    for x in (-3.6, 0, 3.6):  # matrix signs
        p.append(box((1.5, 0.28, 1.5), (x, -0.55, 6.6), bv=0.04, m=DK))
    p.append(box((7.4, 0.10, 2.5), (6.2, -0.62, 7.2) if False else (13.6, -0.5, 6.6), bv=0.03, m=BLU))
    p.pop()
    return join(p, "portaal")


def matrix(txt, name, col=(1.0, 0.95, 0.85), ring=True):
    m = mat("led_" + name, (0.02, 0.02, 0.02), 0.5, emit=(*col, 6.0))
    p = [text(txt, 0.78, 0.01, m, (0, 0, 0), (math.pi / 2, 0, 0))]
    if ring:
        r = mat("led_ring", (0.02, 0.02, 0.02), 0.5, emit=(1.0, 0.06, 0.03, 7.0))
        p.append(place(lathe([(0.56, -0.01), (0.64, -0.01), (0.64, 0.01), (0.56, 0.01), (0.56, -0.01)], 32, r), (0, 0, 0), (math.pi / 2, 0, 0)))
    return join(p, name)


def signboard(name, lines, w, h, arrow=False):
    p = [box((w, 0.08, h), (0, 0, 3.0 + h / 2), bv=0.03, m=BLU)]
    e = box((w - 0.12, 0.02, h - 0.12), (0, -0.045, 3.0 + h / 2), m=W_)
    e2 = box((w - 0.2, 0.02, h - 0.2), (0, -0.052, 3.0 + h / 2), m=BLU)
    p += [e, e2]
    for i, t in enumerate(lines):
        p.append(text(t, 0.62, 0.01, W_, (0, -0.068, 3.0 + h - 0.62 - i * 0.85), (math.pi / 2, 0, 0)))
    for x in (-w * 0.35, w * 0.35):
        p.append(cyl(0.09, 3.4 + h, (x, 0.12, 1.6 + h / 2), m=ST, seg=10))
    return join(p, name)


def lamp():
    p = [cyl(0.10, 11, (0, 0, 5.5), r2=0.06, m=ST, seg=10), tube([(0, 0, 10.9), (-0.8, 0, 11.6), (-2.6, 0, 11.7)], r=0.05, seg=8, m=ST), box((0.9, 0.3, 0.12), (-2.9, 0, 11.66), bv=0.04, m=DK), box((0.7, 0.22, 0.02), (-2.9, 0, 11.59), m=mat("natrium", (0.9, 0.6, 0.3), 0.4, emit=(1.0, 0.62, 0.22, 14)))]
    return join(p, "lichtmast")


def viaduct():
    """crosses the road; the road runs along y through it"""
    p = [box((64, 11, 1.1), (-4, 0, 6.6), bv=0.05, m=CO), box((64, 0.35, 1.0), (-4, -5.5, 7.6), bv=0.03, m=CO), box((64, 0.35, 1.0), (-4, 5.5, 7.6), bv=0.03, m=CO)]
    for x in (-7.2,):
        for y in (-3.6, 0, 3.6):
            p.append(cyl(0.55, 6.2, (x, y, 3.0), m=CO, seg=20))
        p.append(box((1.5, 9.6, 0.7), (x, 0, 5.8), bv=0.05, m=CO))
    for sg, x0 in ((1, 11.5), (-1, -26)):
        v = [(x0, -5.5, -1.5), (x0, 5.5, -1.5), (x0 + sg * 8, 5.5, 6.1), (x0 + sg * 8, -5.5, 6.1)]
        p.append(recalc(mesh("talud", v, [(0, 1, 2, 3)], CO, smooth=False)))
    for i in range(33):
        p.append(cyl(0.025, 1.0, (-35 + i * 1.95, -5.5, 8.5), m=ST, seg=6))
    p.append(cyl(0.03, 64, (-4, -5.5, 9.0), "x", m=ST, seg=6))
    return join(p, "viaduct")


def station():
    p = []
    CN = mat("luifel", hexc("e8e6e0"), 0.35)
    LT = mat("luifel_licht", (1, 1, 1), 0.4, emit=(1.0, 0.93, 0.80, 9))
    p.append(box((24, 14, 0.9), (0, 0, 5.4), bv=0.06, m=CN))
    p.append(box((24.1, 14.1, 0.34), (0, 0, 5.32), m=mat("band_oranje", hexc("e86a10"), 0.4, emit=(1.0, 0.32, 0.03, 1.8))))
    for x in (-8, -2.7, 2.7, 8):
        for y in (-3.5, 3.5):
            p.append(box((2.4, 1.0, 0.05), (x, y, 4.93), m=LT))
    for x in (-6, 6):
        for y in (-3.5, 3.5):
            p.append(box((0.5, 0.5, 5.0), (x, y, 2.5), bv=0.04, m=CN))
        for y in (-1.6, 1.6):
            p.append(box((0.9, 0.55, 1.75), (x, y, 0.95), bv=0.05, m=mat("pomp", hexc("e8e6e0"), 0.35)))
            p.append(box((0.55, 0.57, 0.35), (x, y, 1.45), m=mat("scherm_l", (0.02, 0.03, 0.03), 0.2, emit=(0.4, 0.8, 1.0, 1.5))))
            p.append(box((0.92, 0.57, 0.25), (x, y, 0.55), m=mat("band_oranje", hexc("e86a10"), 0.4, emit=(1.0, 0.32, 0.03, 1.8))))
            p.append(tube([(x + 0.4, y - 0.3, 1.3), (x + 0.62, y - 0.42, 0.7), (x + 0.45, y - 0.36, 0.45), (x + 0.4, y - 0.3, 1.0)], r=0.022, seg=6, n=6, m=DK))
        p.append(box((1.4, 5.4, 0.18), (x, 0, 0.09), bv=0.05, m=CO))
    # shop
    p.append(box((22, 7, 3.8), (0, 13, 1.9), m=CN))
    p.append(box((18, 0.1, 2.6), (0, 9.46, 1.7), m=mat("winkelraam", (0.2, 0.18, 0.14), 0.15, emit=(1.0, 0.82, 0.55, 2.6))))
    for x in np.arange(-9, 9.1, 3):
        p.append(box((0.1, 0.14, 2.7), (x, 9.42, 1.7), m=DK))
    p.append(box((22.2, 7.2, 0.5), (0, 13, 4.0), m=mat("band_oranje", hexc("e86a10"), 0.4, emit=(1.0, 0.32, 0.03, 1.8))))
    p.append(text("TANKSTATION", 1.0, 0.06, mat("letterlicht", (1, 1, 1), 0.4, emit=(1, 1, 1, 5)), (0, -7.1, 5.42), (math.pi / 2, 0, 0)))
    p.append(text("KOFFIE  ·  SOEP", 0.62, 0.05, mat("letterlicht", (1, 1, 1), 0.4, emit=(1, 1, 1, 5)), (0, 9.36, 3.4), (math.pi / 2, 0, 0)))
    p.append(box((46, 40, 0.06), (0, 2, 0.0), m=mat("tegels", (0.5, 0.5, 0.5), 0.3, tex="concrete", uv=0.4)))
    return join(p, "tankstation")


def bolt(name, seed):
    r = np.random.default_rng(seed)
    M = mat("bliksem", (1, 1, 1), 0.5, emit=(0.75, 0.82, 1.0, 60))
    p = []

    def branch(a, b, w, lv):
        n = 14 if lv == 0 else 8
        pts = [np.array(a, float)]
        d = (np.array(b, float) - a) / n
        ln = np.linalg.norm(d)
        for i in range(1, n + 1):
            pts.append(np.array(a) + d * i + r.normal(0, ln * 0.30, 3) * (i < n))
        p.append(tube(pts, r=[w, w * 0.45], seg=4, m=M, sm=False))
        if lv < 2:
            for i in range(2, n - 1):
                if r.random() < (0.42 if lv == 0 else 0.25):
                    q = pts[i]
                    branch(q, q + np.array((r.normal(0, 60), r.normal(0, 20), -r.uniform(40, 130))) / (lv + 1), w * 0.45, lv + 1)

    branch((r.normal(0, 60), 0, 520), (0, 0, 0), 1.7, 0)
    return join(p, name)


def puddle(name, seed):
    r = np.random.default_rng(seed)
    a = np.linspace(0, 2 * math.pi, 40, endpoint=False)
    n = 1 + 0.35 * np.sin(a * 2 + seed) + 0.18 * np.sin(a * 5 + seed * 2) + 0.08 * np.sin(a * 9)
    v = [(0, 0, 0)] + [(math.cos(t) * 1.35 * q, math.sin(t) * 3.6 * q, 0) for t, q in zip(a, n)]
    return mesh(name, v, [(0, i + 1, (i + 1) % 40 + 1) for i in range(40)], mat("plas", (0.010, 0.012, 0.014), 0.02, decal=1))


def fallen():
    """a broken tree across the right side of the road; trunk along x"""
    BK = mat("schors", hexc("8a7a68"), 0.95, tex="bark", uv=0.8)
    p = [tube([(9.5, 0, 0.5), (5.5, 0.2, 0.42), (1.6, -0.1, 0.5), (-1.0, 0.1, 0.9)], r=[0.36, 0.30, 0.20, 0.08], seg=12, n=6, m=BK)]
    r = np.random.default_rng(3)
    for i in range(24):
        x = r.uniform(-1.0, 5.5)
        a, e = r.uniform(0, 6.28), r.uniform(0.1, 1.3)
        l = r.uniform(0.8, 2.3)
        d = np.array((0.25 * math.cos(a) - 0.3, math.cos(a) * math.cos(e), math.sin(e)))
        q = np.array((x, 0, 0.45))
        p.append(tube([q, q + d * l * 0.5 + (0, 0, 0.1), q + d * l], r=[0.06, 0.035, 0.008], seg=5, n=3, m=BK))
    return join(p, "boom_om")


def wipe():
    h = hand("arm_veeg", curl=(12, 14, 10), spread=5, thumb=((-0.75, 0.6, -0.1), (-0.45, 0.85, -0.1), (-0.25, 0.95, -0.05)), m=mat("handschoen", hexc("17181a"), 0.62, tex="leather", uv=5), m2=mat("handschoen2", hexc("26282b"), 0.75, tex="fabric", uv=22), armor=mat("kap", (0.012, 0.012, 0.013), 0.28), arm=mat("mouw", hexc("1e2023"), 0.72, tex="leather", uv=4), armlen=0.45, tris=5000)
    return mirror_x(h, "arm_veeg_l"), h


a1, a0 = wipe()
bpy.data.objects.remove(a0, do_unlink=True)
a1.name = "arm_veeg"
obs = [rail(), gantry(), matrix("80", "led80"), matrix("50", "led50"), signboard("bord_tank", ["Tankstation", "500 m"], 5.6, 2.3), signboard("bord_a", ["A1  Oost", "Regen: pas op"], 6.6, 2.3), lamp(), viaduct(), station(), puddle("plas1", 1), puddle("plas2", 5), fallen(), a1, bolt("bliksem1", 1), bolt("bliksem2", 7), bolt("bliksem3", 12)]
bake_ao([o for o in obs if not o.name.startswith(("bliksem", "led", "plas"))], dist=1.0, samples=10, strength=0.8, ground=-0.02)
export("level4", obs)
# trees along the motorway
n = 5200
i = rr.integers(0, len(road), n)
sd = np.where(rr.random(n) < 0.55, 1, -1)
off = np.where(sd > 0, rr.uniform(24, 80, n), rr.uniform(46, 110, n))
t = np.gradient(road[:, :2], axis=0)
t /= np.linalg.norm(t, axis=1)[:, None]
nx, ny = t[i, 1], -t[i, 0]
x, y = road[i, 0] + nx * off * sd, road[i, 1] + ny * off * sd
cl = fbm(x / 130, y / 130, 3, 5)
ok = (cl > 0.44) & (tree.query(np.stack([x, y], -1))[0] > 22) & ~((np.abs(s[i] - 4150) < 80) & (sd > 0))
x, y, zz = x[ok], y[ok], road[i, 2][ok] - 1.6
m = len(x)
half = rr.random(m) < 0.72
sc_ = rr.uniform(0.75, 1.3, m)
rt = rr.uniform(0, 6.28, m)
save("level4", dict(road=path_json(road, STEP), items=dict(loof1=items(x[half], y[half], zz[half], rt[half], sc_[half]), den1=items(x[~half], y[~half], zz[~half], rt[~half], sc_[~half]))))
print("trees", m)
