"""The outside of Huize Avondrood: brick walls round the rooms of huis.py, windows, roof, canopy and sign. -> b_buiten
Objects: gevel (day and night share it; the material "raam_nacht" can be lit by the game), dak, luifel."""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from common import *

P = math.pi
SHOW = os.environ.get("SHOW")
reset()
BK = mat("steen10", hexc("e0b8a0"), 0.95, tex="z_baksteen", uv=0.42)
BK2 = mat("steen10b", hexc("b09080"), 0.95, tex="z_baksteen", uv=0.42)
WT = mat("wit10", hexc("ece8dc"), 0.6)
DK = mat("dakrand", hexc("3a3c40"), 0.6)
GR = mat("dakgrind", hexc("77746c"), 1.0, tex="gravel", uv=0.5)
RD = mat("raam_dag", hexc("1c2a34"), 0.06, 0.3)
RN = mat("raam_nacht", hexc("1c2a34"), 0.06, 0.3)
GD = mat("vitrage", hexc("d8d4c8"), 0.95, tex="fabric", uv=3)
DP = mat("plint10", hexc("5a5854"), 0.9, tex="concrete", uv=0.5)

# outline in the coordinates of the game (x, z), clockwise seen from above
O = [(-0.2, 7.2), (8.8, 7.2), (8.8, 11.6), (21.7, 11.6), (21.7, 7.2), (30.2, 7.2), (30.2, 2.6), (32.8, 2.6), (32.8, -0.4), (37.8, -0.4), (37.8, -23.9), (39.7, -23.9), (39.7, -33.2), (25.3, -33.2), (25.3, -23.9), (30.0, -23.9), (30.0, -18.2), (2.8, -18.2), (2.8, -9.5), (30.0, -9.5), (30.0, -4.8), (-0.2, -4.8)]
# rooms with a window (from huis.py): x, z on the wall, width, sill, height
W = [(2.7, 7.2, 2.0, .85, 1.35), (7.05, 7.2, 2.0, .85, 1.35), (24.05, 7.2, 2.0, .85, 1.35), (28.4, 7.2, 1.0, 1.4, .8), (11.5, 11.6, 2.6, .5, 2.0), (18.9, 11.6, 2.6, .5, 2.0),
     (2.4, -4.8, 2.0, .85, 1.35), (6.75, -4.8, 2.0, .85, 1.35), (11.1, -4.8, 2.0, .85, 1.35), (15.45, -4.8, 2.0, .85, 1.35), (23.6, -4.8, 1.6, .95, 1.2), (7.5, -9.5, 1.8, 1, 1.1), (14.5, -9.5, 1.8, 1, 1.1), (21.5, -9.5, 1.8, 1, 1.1),
     (22.0, -18.2, 2.2, 1.15, 1.1), (27.2, -18.2, 2.2, 1.15, 1.1), (12.0, -18.2, 1.8, 1.3, .9), (37.8, -3.0, 2.0, .9, 1.3), (37.8, -8.0, 2.2, .85, 1.35), (37.8, -13.0, 2.0, .95, 1.2), (37.8, -18.0, 2.0, .95, 1.2),
     (27.8, -33.2, 3.2, .5, 2.0), (36.0, -33.2, 3.2, .5, 2.0), (25.3, -28.0, 2.2, .8, 1.6)]
D = [(15.2, 11.6, 2.2, 2.4), (6.0, -18.2, 2.8, 2.6), (31.35, -33.2, 2.4, 2.4)]
LAAG = lambda a, b: (a[1] > 7.3 or b[1] > 7.3) or (min(a[1], b[1]) < -24.0)
T_ = 0.22
p, tk = [], []


def muur(a, b, z0, z1, m, off=0.0):
    """a piece of wall from a to b (x, z), between heights; the outside is to the left of a -> b"""
    dx, dz = b[0] - a[0], b[1] - a[1]
    l = math.hypot(dx, dz)
    if l < 0.02 or z1 - z0 < 0.02:
        return
    cx, cz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    p.append(box((l if abs(dx) > abs(dz) else T_, T_ if abs(dx) > abs(dz) else l, z1 - z0), (cx, -cz, (z0 + z1) / 2), m=m))


def raam(x, z, w, y0, h, ax, s, m, half=False):
    """frame, glass and curtain on the outside; ax: wall along x or z, s: which way is out"""
    q = []
    f = 0.07
    n = s * (T_ / 2 + 0.01)
    for u, v, a, b in ((0, y0, w + 2 * f, f), (0, y0 + h, w + 2 * f, f), (-w / 2, y0 + h / 2, f, h), (w / 2, y0 + h / 2, f, h), (0, y0 + h / 2, f * 0.7, h)):
        q.append(box((a, 0.08, b), (u, 0, v), m=WT))
    q.append(box((w + 0.3, 0.20, 0.05), (0, -0.05, y0 - 0.05), m=DP))
    q.append(box((w, 0.02, h), (0, 0.01, y0 + h / 2), m=m))
    for u in (-1, 1):
        q.append(box((w * 0.17, 0.012, h), (u * w * 0.40, -0.002, y0 + h / 2), m=GD))
    o = join(q, "raam")
    rz = 0 if (ax == "x" and s < 0) else P if ax == "x" else (P / 2 if s > 0 else -P / 2)
    return place(o, (x + (n if ax == "z" else 0), -z + (n if ax == "x" else 0), 0), (0, 0, rz))


r = np.random.default_rng(10)
N = len(O)
ar = sum(O[i][0] * O[(i + 1) % N][1] - O[(i + 1) % N][0] * O[i][1] for i in range(N))
for i in range(N):
    a, b = O[i], O[(i + 1) % N]
    laag = LAAG(a, b)
    top = 3.75 if laag else 6.7
    hor = abs(a[0] - b[0]) > abs(a[1] - b[1])
    # out: to the right hand side or the left, from the sign of the area
    dx, dz = b[0] - a[0], b[1] - a[1]
    nx, nz = (dz, -dx) if ar > 0 else (-dz, dx)
    out = (np.sign(nz) if hor else np.sign(nx))
    key = 0 if hor else 1
    lo, hi = min(a[key], b[key]), max(a[key], b[key])
    fix = a[1 - key]
    deur = [d for d in D if abs((d[1] if hor else d[0]) - fix) < 0.05 and lo < (d[0] if hor else d[1]) < hi]
    pt = (lambda u: (u, fix)) if hor else (lambda u: (fix, u))
    u = lo
    for d in sorted(deur, key=lambda d: d[0]):
        muur(pt(u), pt(d[0] - d[2] / 2), 0, top, BK)
        muur(pt(d[0] - d[2] / 2), pt(d[0] + d[2] / 2), d[3], top, BK)
        u = d[0] + d[2] / 2
    muur(pt(u), pt(hi), 0, top, BK)
    # base and roof edge
    l = hi - lo
    c = pt((lo + hi) / 2)
    sz = lambda w_: (l + 0.3, w_) if hor else (w_, l + 0.3)
    p.append(box((*sz(0.42), 0.34), (c[0], -c[1], top + 0.05), m=DK))
    if not deur:
        p.append(box((*sz(0.27), 0.35), (c[0], -c[1], 0.17), m=DP))
    # windows: the rooms below, a row above
    for x, z, w, y0, h in W:
        if abs((z if hor else x) - fix) < 0.05 and lo < (x if hor else z) < hi:
            p.append(raam(x, z, w, y0, h, "x" if hor else "z", -out if hor else out, RN if r.random() < 0.35 else RD))
    if not laag:
        k = int(l / 3.4)
        for j in range(k):
            v = lo + (j + 0.5) * l / k
            q = pt(v)
            if (i in (3,)):
                continue
            p.append(raam(q[0], q[1], 1.7, 4.0, 1.4, "x" if hor else "z", -out if hor else out, RN if r.random() < 0.3 else RD))
# the walls of the upper floor above the day room and the hall
for x0, x1, z, s_ in ((8.8, 21.7, 7.2, -1), (30.0, 37.8, -23.9, 1)):
    muur((x0, z), (x1, z), 3.6, 6.7, BK)
    p.append(box((x1 - x0 + 0.3, 0.42, 0.34), ((x0 + x1) / 2, -z, 6.75), m=DK))
    for j in range(int((x1 - x0) / 3.4)):
        p.append(raam(x0 + (j + 0.5) * (x1 - x0) / int((x1 - x0) / 3.4), z, 1.7, 4.3, 1.3, "x", s_, RN if j == 1 else RD))
# flat roofs
for x0, z0, x1, z1, h in ((-0.2, -4.8, 30.2, 7.2, 6.6), (30, -23.9, 37.8, -0.4, 6.6), (30, -0.4, 32.8, 2.6, 6.6), (2.8, -18.2, 30, -9.5, 6.6), (8.8, 7.2, 21.7, 11.6, 3.65), (25.3, -33.2, 39.7, -23.9, 3.65)):
    p.append(box((x1 - x0, z1 - z0, 0.1), ((x0 + x1) / 2, -(z0 + z1) / 2, h), m=GR))
for x, z in ((6, 1), (18, 0), (26, 3), (34, -8), (34, -18), (12, -14), (22, -13)):  # vents, chimneys
    p.append(box((1.2, 1.0, 0.9), (x, -z, 7.1), bv=0.02, m=DK))
g = join(p, "gevel")
# canopy with sign over the front door, garden door step
q = [box((6.4, 3.2, 0.22), (31.35, 34.9, 3.05), bv=0.02, m=WT), box((6.5, 3.3, 0.10), (31.35, 34.9, 3.2), bv=0.02, m=DK)]
q += [cyl(0.07, 2.95, (31.35 + x, 36.2, 1.48), seg=14, m=WT) for x in (-2.8, 2.8)]
q += [box((9.6, 0.10, 0.75), (32.6, 33.42, 3.72), bv=0.02, m=mat("naambord", hexc("3a2a24"), 0.6))]
q += [text("HUIZE AVONDROOD", 0.62, 0.03, mat("lampletter", hexc("f0d8a0"), 0.4, emit=(1.0, 0.72, 0.36, 1.2)), (32.6, 33.50, 3.72), (P / 2, 0, P))]
q += [box((5.6, 3.0, 0.10), (31.35, 34.8, 0.03), m=DP), box((3.2, 1.6, 0.12), (15.2, -12.4, 0.03), m=DP), box((3.4, 2.4, 0.10), (6.0, 19.4, 0.03), m=DP)]
l = join(q, "luifel")
bake_ao([g, l], dist=0.7, samples=8, strength=0.6, spread=False)
print([(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in (g, l)], flush=True)
export("b_buiten", [g, l])
if SHOW:
    box((400, 400, 0.02), (0, 0, -0.02), m=mat("vloer_", hexc("5a6a4a"), 0.9))
    shot(OUT + "/img/b_buiten.png", (22, 52, 6), (30, 20, 2.5), 60, (1100, 560), 10)
    shot(OUT + "/img/b_buiten2.png", (2, -34, 5), (17, -5, 2.0), 60, (1100, 560), 10)
