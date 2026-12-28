"""The garden of Huize Avondrood. -> b_tuin"""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from common import *
from lib import fbm, setcol, tint, jitter

P = math.pi
SHOW = os.environ.get("SHOW")
reset()
KL = lambda c, r=0.7, m=0.0: mat("t_" + c, hexc(c), r, m)
HT = lambda c="7a5a3a", uv=1.0: mat("t_h" + c, hexc(c), 0.85, tex="wood", uv=uv)
STN = mat("t_steen", hexc("8a867c"), 0.9, tex="rock", uv=0.8)
BLAD = mat("t_blad", (1, 1, 1), 0.75, double=True)
KERN = mat("t_kern", hexc("1c2a12"), 1.0)
out = []


def add(q, n):
    o = join(q, n)
    out.append(o)
    return o


def blaadjes(pts, nor, size, seed, cols, name="blad"):
    """little pointed leaves, two triangles each, with a colour per leaf"""
    r = np.random.default_rng(seed)
    v, f, c = [], [], []
    for p, n in zip(pts, nor):
        n = np.array(n) + r.normal(0, 0.55, 3)
        n /= np.linalg.norm(n)
        a = np.cross(n, r.normal(0, 1, 3))
        a /= np.linalg.norm(a)
        b = np.cross(n, a)
        s = size * r.uniform(0.7, 1.3)
        i = len(v)
        p = np.array(p)
        v += [tuple(p - a * s), tuple(p + b * s * 0.42), tuple(p + a * s), tuple(p - b * s * 0.42)]
        f.append((i, i + 1, i + 2, i + 3))
        k = np.array(cols[r.integers(len(cols))]) * r.uniform(0.7, 1.2)
        c += [(*np.clip(k, 0, 1), 1)] * 4
    o = mesh(name, v, f, BLAD, smooth=False)
    setcol(o, np.array(c)[:, :3])
    return o


GROEN = [(0.16, 0.27, 0.07), (0.20, 0.33, 0.09), (0.12, 0.22, 0.05), (0.26, 0.36, 0.12)]
r = np.random.default_rng(3)
# ------------------------------------------------ hedge, 2.5 m, taller than a crouching man
L_, D_, T_ = 2.5, 0.62, 1.38
core = box((L_, D_ - 0.12, T_ - 0.06), (0, 0, T_ / 2 - 0.03), m=KERN)
pts, nor = [], []
for i in range(1500):
    k = r.random()
    u = r.uniform(-L_ / 2, L_ / 2)
    if k < 0.40:
        pts.append((u, -D_ / 2 + r.normal(0, 0.025), r.uniform(0.02, T_))), nor.append((0, -1, 0.3))
    elif k < 0.80:
        pts.append((u, D_ / 2 + r.normal(0, 0.025), r.uniform(0.02, T_))), nor.append((0, 1, 0.3))
    elif k < 0.94:
        pts.append((u, r.uniform(-D_ / 2, D_ / 2), T_ + r.normal(0, 0.03))), nor.append((0, 0, 1))
    else:
        s = r.choice((-1, 1))
        pts.append((s * L_ / 2, r.uniform(-D_ / 2, D_ / 2), r.uniform(0.02, T_))), nor.append((s, 0, 0.3))
add([core, blaadjes(pts, nor, 0.075, 5, GROEN)], "heg")
# a round bush, big enough to stand in
pts, nor = [], []
for i in range(1100):
    a, b = r.uniform(0, 2 * P), math.asin(r.uniform(-0.2, 1))
    n = (math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))
    k = 1 + 0.12 * math.sin(a * 5 + b * 3)
    pts.append((n[0] * 0.95 * k, n[1] * 0.95 * k, 0.35 + n[2] * 1.15 * k)), nor.append(n)
add([sphere(0.86, (0, 0, 0.38), (1, 1, 1.15), 14, 9, m=KERN), blaadjes(pts, nor, 0.09, 6, GROEN)], "struikje")
# ------------------------------------------------ apple tree
def tak(a, b, r0, r1, m):
    c = [(a[i] + b[i]) / 2 + r.normal(0, 0.08) for i in range(3)]
    o = loft([[(p[0] + math.cos(t) * q, p[1] + math.sin(t) * q, p[2]) for t in np.linspace(0, 2 * P, 9)[:-1]] for p, q in ((a, r0), (c, (r0 + r1) / 2), (b, r1))], m, "tak")
    return o


BA = mat("t_bast", hexc("5a4a3a"), 0.95, tex="bark", uv=0.8)
q = [tak((0, 0, -0.1), (0.08, 0.02, 1.5), 0.20, 0.15, BA)]
top = []
for i in range(6):
    a = i / 6 * 2 * P + r.normal(0, 0.2)
    e = (0.08 + math.cos(a) * 1.35, math.sin(a) * 1.35, 2.5 + r.uniform(-0.1, 0.5))
    q.append(tak((0.08, 0.02, 1.35 + 0.05 * i), e, 0.10, 0.045, BA))
    top.append(e)
    for k in (-0.5, 0.5):
        g = (e[0] + math.cos(a + k) * 0.7, e[1] + math.sin(a + k) * 0.7, e[2] + 0.35)
        q.append(tak(e, g, 0.045, 0.02, BA))
        top.append(g)
pts, nor, ap = [], [], []
for i in range(2300):
    c = top[r.integers(len(top))]
    n = r.normal(0, 1, 3)
    n /= np.linalg.norm(n)
    R_ = 0.72 * r.uniform(0.5, 1) ** 0.4
    p = (c[0] + n[0] * R_, c[1] + n[1] * R_, c[2] + 0.15 + n[2] * R_ * 0.75)
    pts.append(p), nor.append(n)
    if i < 34:
        ap.append(sphere(0.048, (p[0], p[1], p[2] - 0.08), (1, 1, 0.95), 10, 7, m=KL("b82a1e", 0.35)))
add(q + ap + [blaadjes(pts, nor, 0.085, 7, GROEN)], "appelboom")
# ------------------------------------------------ shed, open on one side
W_ = HT("6a5a48", 0.8)
q = []
for i in range(16):
    x = -1.6 + 0.1 + i * 0.2
    q.append(box((0.19, 0.03, 2.2 + 0.0), (x, 1.2, 1.1), m=W_))
    if abs(x - 0.6) > 0.55:
        q.append(box((0.19, 0.03, 2.2), (x, -1.2, 1.1), m=W_))
for s in (-1, 1):
    for i in range(12):
        q.append(box((0.03, 0.19, 2.2), (s * 1.6, -1.1 + i * 0.2, 1.1), m=W_))
    q.append(box((0.08, 0.08, 2.2), (0.6 + s * 0.55, -1.2, 1.1), m=HT("4a3a2a")))
q += [box((3.7, 1.5, 0.05), (0, -0.66, 2.42), (0.30, 0, 0), m=mat("t_dak", hexc("4a3a34"), 0.95, tex="scree", uv=0.6)), box((3.7, 1.5, 0.05), (0, 0.66, 2.42), (-0.30, 0, 0), m=mat("t_dak", hexc("4a3a34"), 0.95, tex="scree", uv=0.6))]
for s in (-1, 1):
    q.append(mesh("punt", [(s * 1.6, -1.2, 2.2), (s * 1.6, 1.2, 2.2), (s * 1.6, 0, 2.62)], [(0, 1, 2)], mat("t_hd", hexc("6a5a48"), 0.85, tex="wood", uv=1, double=True), smooth=False))
q += [box((3.2, 2.4, 0.04), (0, 0, 0.02), m=HT("5a5248"))]
q += [cyl(0.02, 1.3, (-1.3 + i * 0.25, 1.1, 0.75), "z", seg=8, m=HT("8a6a40")) for i in range(3)] + [box((0.20, 0.03, 0.28), (-1.3, 1.1, 0.16), m=KL("5a5e60", 0.5, 0.7)), box((0.36, 0.05, 0.10), (-1.05, 1.1, 0.12), m=KL("3a6a3a", 0.5))]
q += [cyl(0.15, 0.28, (1.2, 0.8, 0.18), "z", seg=18, r2=0.19, m=KL("5a7a8a", 0.4, 0.5)), box((0.9, 0.4, 0.05), (-0.9, -0.2, 0.85), m=HT("7a6a50"))]
add(q, "schuur")
# ------------------------------------------------ pond, gnome, raised bed, wheelbarrow, sand box for the dog kennel
q = [cyl(1.0, 0.02, (0, 0, 0.03), "z", seg=40, m=mat("t_water", hexc("182a2a"), 0.04, 0.2))]
q[0].scale = (2.4, 1.6, 1)
apply_tf(q[0])
for i in range(30):
    a = i / 30 * 2 * P
    s = r.uniform(0.2, 0.33)
    q.append(sphere(s, (math.cos(a) * 2.5, math.sin(a) * 1.7, 0.04), (1, r.uniform(0.7, 1), 0.6), 10, 7, m=STN, rot=(0, 0, r.uniform(0, 6))))
for i in range(7):
    q.append(cyl(0.16, 0.012, (r.uniform(-1.4, 1.4), r.uniform(-0.8, 0.8), 0.05), "z", seg=14, m=KL("3a6a2a")))
add(q, "vijver")
q = [lathe([(0, 0), (0.13, 0), (0.15, 0.06), (0.14, 0.2), (0.09, 0.32), (0, 0.33)], seg=20, m=KL("2a4a8a", 0.4)), sphere(0.075, (0, -0.01, 0.38), m=KL("e0b090", 0.5), seg=16, rings=10), lathe([(0.0, 0.62), (0.03, 0.55), (0.085, 0.42), (0.088, 0.405), (0, 0.41)], seg=20, m=KL("b02018", 0.4)), sphere(0.07, (0, -0.045, 0.325), (0.9, 0.6, 1.1), 14, 9, m=KL("eeeae0", 0.7)), sphere(0.018, (0, -0.085, 0.385), m=KL("d09080", 0.5), seg=10, rings=7)]
q += [cyl(0.03, 0.14, (s * 0.06, -0.05, 0.02), "y", seg=10, m=KL("3a2a1a", 0.6)) for s in (-1, 1)]
add(q, "kabouter")
q = [box((2.4, 0.05, 0.5), (0, s * 0.55, 0.25), m=HT("7a6248")) for s in (-1, 1)] + [box((0.05, 1.15, 0.5), (s * 1.2, 0, 0.25), m=HT("7a6248")) for s in (-1, 1)] + [box((2.36, 1.08, 0.06), (0, 0, 0.42), m=mat("t_aarde", hexc("3a2a1c"), 1.0, tex="dirt", uv=0.8))]
pts, nor = [], []
for i in range(5):
    for j in range(2):
        c = (-0.95 + i * 0.47, -0.25 + j * 0.5)
        for k in range(36):
            n = r.normal(0, 1, 3)
            n[2] = abs(n[2])
            n /= np.linalg.norm(n)
            pts.append((c[0] + n[0] * 0.17, c[1] + n[1] * 0.17, 0.46 + n[2] * 0.2)), nor.append(n)
q.append(blaadjes(pts, nor, 0.085, 9, [(0.28, 0.42, 0.14), (0.34, 0.46, 0.2), (0.2, 0.36, 0.12)]))
add(q, "moestuin")
q = [box((1.3, 1.1, 0.06), (0, 0, 0.03), m=HT("6a4a30")), box((0.05, 1.1, 0.8), (-0.65, 0, 0.42), m=HT("8a3a28")), box((0.05, 1.1, 0.8), (0.65, 0, 0.42), m=HT("8a3a28")), box((1.3, 0.05, 0.8), (0, 0.55, 0.42), m=HT("8a3a28"))]
q += [box((0.38, 0.05, 0.8), (s * 0.46, -0.55, 0.42), m=HT("8a3a28")) for s in (-1, 1)] + [box((0.85, 1.35, 0.04), (s * 0.36, 0, 1.0), (0, s * 0.55, 0), m=HT("4a4038")) for s in (-1, 1)]
q += [text("BRUNO", 0.15, 0.01, KL("f0e8d0"), (0, -0.585, 0.88), (P / 2, 0, 0))]
add(q, "hondenhok")

bake_ao([o for o in out], dist=0.5, samples=8, strength=0.55, spread=False)
print([(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in out], flush=True)
export("b_tuin", out)
if SHOW:
    x = -9
    for o in out:
        o.location = (x + o.dimensions[0] / 2, 0, 0)
        x += o.dimensions[0] + 0.4
    box((60, 60, 0.02), (0, 0, -0.02), m=KL("5a6a4a"))
    shot(OUT + "/img/b_tuin.png", (1, -13, 3.6), (1, 0, 1.0), 62, (1700, 560), 10)
