"""Level 3: Egypt. The temple inside the pyramid (loose blocks, painted walls), its traps, gold, gods and a camel.
Axes: x right, y = the way in (-z in the game), z up."""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from common import *
from mensen import KL, plat
from glief import relief
from lib import fbm, setcol
from terrain import boulder
from dieren import part, cut

SHOW = os.environ.get("SHOW")
P = math.pi
ST = lambda: mat("steen", hexc("ffffff"), 0.93, tex="r_steen", uv=0.42, bump=1.2)
DK = lambda: mat("steendonker", hexc("9a8a74"), 0.93, tex="r_steen", uv=0.42, bump=1.2)
HI = lambda: mat("hiero", hexc("ffffff"), 0.9, tex="r_hiero", uv=1 / 3.0, bump=1.4)
BL = lambda: mat("blokken", hexc("ffffff"), 0.95, tex="r_blok", uv=0.25, bump=1.2)
GO = lambda: mat("goud", hexc("d8a032"), 0.28, 1.0)
ZW = lambda: mat("obsidiaan", hexc("14130f"), 0.28)
BR = lambda: mat("brons", hexc("a8743a"), 0.35, 1.0)
HO = lambda c="6a4a2a": mat("hout_" + c, hexc(c), 0.8, tex="wood", uv=0.7)
rng = np.random.default_rng(73)


def vlak(O, U, V, N, L, H, rh=0.85, bl=(1.0, 1.9), holes=(), jit=0.03, bev=0.022, m=None, tone=(0.84, 1.08), uvo=True):
    """a wall, floor or ceiling of loose blocks. holes: (s0, s1, t0, t1)"""
    O, U, V, N = (np.array(q, float) for q in (O, U, V, N))
    lv = [0.0]
    cuts = sorted({round(t, 3) for h in holes for t in h[2:] if 0 < t < H})
    for c in cuts + [H]:
        a = lv[-1]
        n = max(1, round((c - a) / rh))
        w = 1 + rng.uniform(-0.16, 0.16, n)
        lv += list(a + np.cumsum(w) / w.sum() * (c - a))
    v, f, uv, col = [], [], [], []
    for t0, t1 in zip(lv, lv[1:]):
        seg, tm = [(0.0, L)], (t0 + t1) / 2
        for s0, s1, h0, h1 in holes:
            if h0 < tm < h1:
                seg = [q for a, b in seg for q in ((a, min(b, s0)), (max(a, s1), b)) if q[1] - q[0] > 0.02]
        for a, b in seg:
            x = a
            while x < b - 1e-6:
                w = rng.uniform(*bl)
                e = b if b - x - w < bl[0] * 0.7 else x + w
                d, g = rng.uniform(0, jit), bev * rng.uniform(0.6, 1.6)
                i = len(v)
                xa, xb, ta, tb = x - 0.07 * (x < 1e-6), e + 0.07 * (e > L - 1e-6), t0 - 0.07 * (t0 < 1e-6), t1 + 0.07 * (t1 > H - 1e-6)
                q = [(xa, ta, -0.05), (xb, ta, -0.05), (xb, tb, -0.05), (xa, tb, -0.05), (xa + g, ta + g, d), (xb - g, ta + g, d), (xb - g, tb - g, d), (xa + g, tb - g, d)]
                ou = rng.uniform(0, 1, 2) if uvo else (0, 0)
                c = rng.uniform(*tone)
                for s, t, n in q:
                    v.append(tuple(O + U * s + V * t + N * n))
                    uv.append((s * 0.42 + ou[0], t * 0.42 + ou[1]))
                    col.append((c, c * rng.uniform(0.97, 1.0), c * rng.uniform(0.93, 1.0)))
                f += [(i + 4, i + 5, i + 6, i + 7), (i, i + 1, i + 5, i + 4), (i + 1, i + 2, i + 6, i + 5), (i + 2, i + 3, i + 7, i + 6), (i + 3, i, i + 4, i + 7)]
                x = e
    if np.dot(np.cross(U, V), N) < 0:
        f = [q[::-1] for q in f]
    o = mesh("vlak", v, f, m or ST(), smooth=False)
    setuv(o, np.array(uv))
    setcol(o, np.array(col))
    return o


def kamer(x0, y0, x1, y1, h, ops={}, floor=True, ceil=True, rh=0.85, sides="nswe", depth=0.0):
    """room seen from inside. ops[side] = [(from, to, z0, z1)] in x or y; depth: the walls go on below the floor"""
    W, D, p = x1 - x0, y1 - y0, []
    O = lambda k, o: [(a - o, b - o, c + depth, d + depth) for a, b, c, d in ops.get(k, [])]
    if "s" in sides:
        p.append(vlak((x0, y0, -depth), (1, 0, 0), (0, 0, 1), (0, 1, 0), W, h + depth, rh, holes=O("s", x0)))
    if "n" in sides:
        p.append(vlak((x0, y1, -depth), (1, 0, 0), (0, 0, 1), (0, -1, 0), W, h + depth, rh, holes=O("n", x0)))
    if "w" in sides:
        p.append(vlak((x0, y0, -depth), (0, 1, 0), (0, 0, 1), (1, 0, 0), D, h + depth, rh, holes=O("w", y0)))
    if "e" in sides:
        p.append(vlak((x1, y0, -depth), (0, 1, 0), (0, 0, 1), (-1, 0, 0), D, h + depth, rh, holes=O("e", y0)))
    if floor:
        p.append(vlak((x0, y0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), W, D, 1.2, (1.0, 2.2), jit=0.012, bev=0.016, m=DK()))
    if ceil:
        p.append(vlak((x0, y0, h), (1, 0, 0), (0, 1, 0), (0, 0, -1), W, D, 1.7, (2.0, 3.6), jit=0.05, m=DK()))
    return p


def paneel(x, y, z, w, h, side, d=0.05):
    """painted relief on a wall; side = the way it looks: n(-y) s(+y) e(+x) w(-x)"""
    k = {"n": 0, "s": P, "e": P / 2, "w": -P / 2}[side]
    nx, nz = max(3, round(w / 0.4)), max(3, round(h / 0.4))
    o = mesh('pan', [(-w / 2 + w * i / nx, -d / 2, -h / 2 + h * j / nz) for j in range(nz + 1) for i in range(nx + 1)], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)], HI(), smooth=False)
    fr = [box((w + 0.16, d + 0.05, 0.10), (0, 0, s * (h / 2 + 0.03)), bv=0.015, seg=1, m=ST()) for s in (-1, 1)] + [box((0.10, d + 0.05, h), (s * (w / 2 + 0.03), 0, 0), bv=0.015, seg=1, m=ST()) for s in (-1, 1)]
    boxuv(o, 1 / 3)
    for q in o.data.uv_layers[0].data:
        q.uv[0] += round(x * 7 + y * 3) / 6
    return [place(q, (x, y, z), (0, 0, k)) for q in [o] + fr]


def lijst(x, y, w, h, t=0.35, ax="x"):
    """door frame, in the middle of the wall"""
    s = (1, 0) if ax == "x" else (0, 1)
    q = lambda a, b, c, d, e: box((a, b, c) if ax == "x" else (b, a, c), (x + s[0] * d, y + s[1] * d, e), bv=0.03, seg=1, m=ST())
    return [q(0.34, t, h, -(w / 2 + 0.17), h / 2), q(0.34, t, h, w / 2 + 0.17, h / 2), q(w + 1.0, t + 0.12, 0.42, 0, h + 0.21), q(w + 1.3, t + 0.24, 0.12, 0, h + 0.48)]


def zuil(name="zuil", h=6.0, r=0.62):
    """papyrus column with painted signs"""
    a = lathe([(0, 0), (r * 1.5, 0), (r * 1.5, 0.30), (r * 1.15, 0.36), (r * 0.92, 0.44), (r, 0.9)], 22, ST())
    b = lathe([(r, 0.9), (r * 0.98, h * 0.5), (r * 0.86, h * 0.76)], 22, HI())
    uv = [((math.atan2(q[1], q[0]) / (2 * P) + 0.5) * 1.333, q[2] / 3) for q in getco(b)]
    setuv(b, np.array(uv))
    c = [lathe([(r * 0.88, h * 0.76 + i * 0.09), (r * 0.94, h * 0.76 + 0.03 + i * 0.09), (r * 0.88, h * 0.76 + 0.075 + i * 0.09)], 22, KL(k)) for i, k in enumerate(("2a5a78", "b88a30", "8a3a24"))]
    d = lathe([(r * 0.86, h * 0.76 + 0.26), (r * 1.0, h * 0.86), (r * 1.55, h * 0.945), (r * 1.6, h * 0.955), (0, h * 0.955)], 22, KL("5a7a52", 0.9))
    s = [lathe([(r * (1.02 + 0.55 * t * t) * 1.004, h * 0.86 + h * 0.085 * t) for t in np.linspace(0, 1, 5)], 22, KL("c09a50"))]
    lf = []
    for i in range(12):
        t = i * P / 6
        lf.append(extrude([(-0.10, 0), (0.10, 0), (0.0, h * 0.13)], 0.03, KL("2a5a78"), loc=(math.cos(t) * r * 0.93, math.sin(t) * r * 0.93, h * 0.81), rot=(P / 2 - 0.12, 0, t + P / 2)))
    return join([a, b, d] + c + lf + [box((r * 2.1, r * 2.1, h * 0.05), (0, 0, h * 0.978), m=ST())], name)


# ---------------------------------------------------------------- the temple, piece by piece
def tempel():
    out = []
    # A + B: entrance and spear passage (y -3 .. 42)
    p = kamer(-1.5, -5, 1.5, 16, 3.0, {"n": [(-1.3, 1.3, 0, 2.6)]}, sides="nwe") + kamer(-1.3, 16, 1.3, 42, 2.8, sides="we")
    for y in (2.4, 8.4, 13.6):
        p += paneel(-1.47, y, 1.55, 3.0, 1.5, "e") + paneel(1.47, y, 1.55, 3.0, 1.5, "w")
    for y in (18.4, 23.2, 30.3, 37.0):
        p += paneel(-1.27, y, 1.5, 2.0, 1.2, "e") + paneel(1.27, y, 1.5, 2.0, 1.2, "w")
    out.append(join(p, "deel_a"))
    # C: hall of the four fires (y 42 .. 58)
    p = kamer(-7, 42, 7, 58, 6.2, {"s": [(-1.3, 1.3, 0, 2.8)], "n": [(-1.4, 1.4, 0, 2.9)]})
    p += lijst(0, 42.02, 2.6, 2.75) + lijst(0, 57.98, 2.8, 2.85)
    for s in (-1, 1):
        for y in (46, 54):
            p.append(place(zuil(h=6.2), (s * 3.9, y, 0)))
        p += paneel(s * 6.95, 50, 2.2, 6.0, 3.0, "w" if s > 0 else "e")
        p += paneel(s * 4.6, 57.95, 2.0, 3.0, 2.4, "n")
    p.append(box((6.0, 0.16, 1.25), (0, 57.92, 4.25), bv=0.03, seg=1, m=ST()))
    out.append(join(p, "deel_b"))
    # D: tiles with scorpions (y 58 .. 78), the tiles themselves are loose
    p = kamer(-2.3, 58, 2.3, 78, 3.4, floor=False, sides="we")
    p.append(vlak((-2.3, 58, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), 4.6, 1.5, 0.75, (0.9, 1.6), jit=0.01, bev=0.016, m=DK()))
    p.append(vlak((-2.3, 76, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), 4.6, 2.0, 1.0, (0.9, 1.6), jit=0.01, bev=0.016, m=DK()))
    p.append(box((4.6, 17, 0.1), (0, 67.7, -0.2), m=DK()))
    G_ = KL("0c0a08", 1.0)
    for i in range(10):
        for s in (-1, 1):
            for z in (0.8, 1.35):
                p.append(cyl(0.055, 0.03, (s * 2.265, 60.25 + 1.5 * i + (0.3 if z > 1 else -0.2), z), "x", seg=10, m=G_))
        if i % 3 == 1:
            p += paneel(-2.27, 60.2 + 1.5 * i, 2.4, 2.8, 1.0, "e") + paneel(2.27, 60.2 + 1.5 * i, 2.4, 2.8, 1.0, "w")
    out.append(join(p, "deel_c"))
    # E: the ball. Slopes 8 m down between y 78 and 162; gaps in the floor
    GAP = [(100, 102), (114, 116), (126, 128.2), (138, 140.2), (150, 152.4)]
    for k, (a, b) in enumerate(((78, 108), (108, 138), (138, 166.6))):
        p = [vlak((s * 2.4, a, -1.6), (0, 1, 0), (0, 0, 1), (-s, 0, 0), b - a, 5.8, 0.9, holes=[(162.0 - a, 165.4 - a, 1.6, 4.2)] if s > 0 and b > 160 else []) for s in (-1, 1)]
        p.append(vlak((-2.4, a, 4.2), (1, 0, 0), (0, 1, 0), (0, 0, -1), 4.8, b - a, 1.7, (1.6, 2.6), jit=0.05, m=DK(), holes=[(0.3, 4.5, 80.2 - a, 84.6 - a)] if a < 80 else []))
        y = a
        for g0, g1 in [g for g in GAP if a <= g[0] < b] + [(b, b)]:
            if g0 > y:
                p.append(vlak((-2.4, y, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), 4.8, g0 - y, 1.1, (0.9, 1.9), jit=0.02, bev=0.02, m=DK()))
            if g1 > g0:
                for yy, n in ((g0, 1), (g1, -1)):
                    p.append(vlak((-2.4, yy, -5), (1, 0, 0), (0, 0, 1), (0, n, 0), 4.8, 5.0, 0.9))
                for s in (-1, 1):
                    p.append(vlak((s * 2.4, g0, -5), (0, 1, 0), (0, 0, 1), (-s, 0, 0), g1 - g0, 3.5, 0.9))
                p.append(box((4.8, g1 - g0, 0.1), (0, (g0 + g1) / 2, -5), m=KL("0a0806")))
                p += [cyl(0.05, 1.5, (x, yy, -4.3), seg=6, r2=0.004, m=HO()) for x in np.arange(-2.1, 2.2, 0.42) for yy in np.arange(g0 + 0.3, g1, 0.5)]
            y = g1
        o = join(p)
        co = getco(o)
        co[:, 2] += -8 * np.clip((co[:, 1] - 78) / 84, 0, 1)
        setco(o, co)
        o.name = f"deel_d{k}"
        out.append(o)
    # niche on the right
    p = [vlak((2.4, 162.0, -8), (1, 0, 0), (0, 0, 1), (0, 1, 0), 3.2, 2.6), vlak((2.4, 165.4, -8), (1, 0, 0), (0, 0, 1), (0, -1, 0), 3.2, 2.6), vlak((5.6, 162.0, -8), (0, 1, 0), (0, 0, 1), (-1, 0, 0), 3.4, 2.6),
         vlak((2.4, 162.0, -8), (1, 0, 0), (0, 1, 0), (0, 0, 1), 3.2, 3.4, 1.1, m=DK(), jit=0.01), vlak((2.4, 162.0, -5.4), (1, 0, 0), (0, 1, 0), (0, 0, -1), 3.2, 3.4, 1.7, m=DK())]
    p += [place(q, (0, 0, -8)) for q in paneel(5.55, 163.7, 1.4, 2.0, 1.5, "w")]
    # shaft where the ball hangs
    p += [vlak((-2.1, 80.2, 3.8), (1, 0, 0), (0, 0, 1), (0, 1, 0), 4.2, 4.2), vlak((-2.1, 84.6, 3.8), (1, 0, 0), (0, 0, 1), (0, -1, 0), 4.2, 4.2), vlak((-2.1, 80.2, 3.8), (0, 1, 0), (0, 0, 1), (1, 0, 0), 4.4, 4.2), vlak((2.1, 80.2, 3.8), (0, 1, 0), (0, 0, 1), (-1, 0, 0), 4.4, 4.2)]
    out.append(join(p, "deel_nis"))
    # F: the deep hall (y 166.6 .. 197), floor at -8
    p = kamer(-7, 166.6, 7, 197, 6.5, {"s": [(-2.4, 2.4, 0, 4.2)], "n": [(-1.4, 1.4, 0, 2.9)]}, floor=False, depth=13, rh=1.05)
    p += [vlak((-7, 166.6, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), 14, 3.0, 1.0, (0.9, 1.9), jit=0.012, m=DK()), vlak((-7, 193.6, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), 14, 3.4, 1.1, (0.9, 1.9), jit=0.012, m=DK())]
    p += [vlak((-7, 169.6, -13), (1, 0, 0), (0, 0, 1), (0, 1, 0), 14, 13, 1.05), vlak((-7, 193.6, -13), (1, 0, 0), (0, 0, 1), (0, -1, 0), 14, 13, 1.05)]
    p += lijst(0, 196.98, 2.8, 2.85)
    for s in (-1, 1):
        p += paneel(s * 6.95, 181.5, 2.4, 9.0, 3.0, "w" if s > 0 else "e")
    o = join(p, "deel_e")
    out.append(place(o, (0, 0, -8)))
    # G: the tomb (y 197 .. 214)
    p = kamer(-9, 197, 9, 214, 7.0, {"s": [(-1.4, 1.4, 0, 2.9)], "n": [(-1.4, 1.4, 0, 2.9)], "w": [(199.65, 200.35, 1.35, 2.05)]})
    p += lijst(0, 197.02, 2.8, 2.85) + lijst(0, 213.98, 2.8, 2.85)
    for s in (-1, 1):
        for y in (202.5, 208.5):
            p.append(place(zuil(h=7.0, r=0.7), (s * 7.4, y, 0)))
        p += paneel(s * 5.4, 213.95, 2.3, 4.5, 3.0, "n") + paneel(s * 5.4, 197.05, 2.3, 4.5, 3.0, "s")
        p += paneel(s * 8.95, 205.5, 2.4, 3.0, 3.0, "w" if s > 0 else "e")
    out.append(place(join(p, "deel_f"), (0, 0, -8)))
    # H: stairs to the day (y 214 .. 241)
    p = [vlak((s * 1.5, 214, -8), (0, 1, 0), (0, 0, 1), (-s, 0, 0), 27, 11.2, 0.9) for s in (-1, 1)]
    n = 40
    for i in range(n):
        y, z = 215.5 + 18.0 * i / n, -8 + 8.0 * (i + 1) / n
        p.append(box((3.0, 18.0 / n + 0.02, 0.4), (0, y + 9.0 / n, z - 0.2), bv=0.015, seg=1, m=DK()))
    p += [vlak((-1.5, 214, -8), (1, 0, 0), (0, 1, 0), (0, 0, 1), 3, 1.6, 0.8, m=DK()), vlak((-1.5, 233.4, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), 3, 7.6, 1.1, m=DK())]
    c = vlak((-1.5, 214, 0), (1, 0, 0), (0, 1, 0), (0, 0, -1), 3, 27, 1.7, (3.0, 3.0), jit=0.04, m=DK())
    co = getco(c)
    co[:, 2] += -4.9 + 8 * np.clip((co[:, 1] - 215.5) / 18, 0, 1)
    setco(c, co)
    out.append(join(p + [c], "deel_g"))
    return out


def buiten():
    """stepped pyramid 236 m wide and the two gates; y = 0 is the near edge"""
    v, f, uv, col = [], [], [], []
    H, n = 150.0, 62
    for k in range(n):
        a0, a1 = 118 * (1 - k / n), 118 * (1 - (k + 1) / n)
        z0, z1 = H * k / n, H * (k + 1) / n
        m = max(1, round(a0 * 2 / 7))
        for s in range(4):
            c, sn = (1, 0, -1, 0)[s], (0, 1, 0, -1)[s]
            for i in range(m):
                x0, x1 = -a0 + 2 * a0 * i / m, -a0 + 2 * a0 * (i + 1) / m
                if s in (0, 2) and z0 < 4.6 and x1 > -2.6 and x0 < 2.6:
                    if z1 < 4.6:
                        continue
                j, dz = rng.uniform(-0.35, 0.25), rng.uniform(-0.12, 0.10)
                q = [(x0, -a0 + j, z0 - 0.4), (x1, -a0 + j, z0 - 0.4), (x1, -a0 + j, z1 + dz), (x0, -a0 + j, z1 + dz), (min(x1, a1 + 1), -a1 + 0.5, z1 + dz), (max(x0, -a1 - 1), -a1 + 0.5, z1 + dz)]
                b = len(v)
                for x, y, z in q:
                    v.append((c * x - sn * y, sn * x + c * y + 118, z))
                t = rng.uniform(0.82, 1.06)
                col += [(t, t, t)] * 6
                uv += [(x0 / 4, z0 / 4), (x1 / 4, z0 / 4), (x1 / 4, z1 / 4), (x0 / 4, z1 / 4), (x1 / 4, z1 / 4 + 0.6), (x0 / 4, z1 / 4 + 0.6)]
                f += [(b, b + 1, b + 2, b + 3), (b + 3, b + 2, b + 4, b + 5), (b, b + 3, b + 5), (b + 1, b + 4, b + 2)]
    o = mesh("piramide", v, f, BL(), smooth=False)
    setuv(o, np.array(uv))
    setcol(o, np.array(col))
    ver = mesh("piramide_ver", [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0), (0, 0, 1.27)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], mat("blokver", hexc("c8a874"), 1.0), smooth=False)
    # gate: two slanted towers and a lintel, seen from -y; hangs over the passage from y = -5 to 5
    p = []
    for s in (-1, 1):
        t = loft([[(s * 1.5, -5 + i, 0), (s * (4.4 - 0.4 * i), -5 + 0.5 * i, 0), (s * (4.4 - 0.4 * i), 5, 0), (s * 1.5, 5, 0)] for i in (0,)] + [[(s * 1.5, -4.5, 5.6), (s * 3.9, -4.5, 5.6), (s * 3.9, 5, 5.6), (s * 1.5, 5, 5.6)]], BL(), "pyl")
        boxuv(t, 0.25)
        p.append(t)
        p += paneel(s * 2.85, -4.85, 2.5, 1.9, 3.4, "n", 0.12)
    p += [box((3.2, 9.4, 2.7), (0, 0.3, 4.35), m=BL()), box((8.8, 10.4, 0.55), (0, 0.1, 5.85), bv=0.06, seg=1, m=ST()), box((8.0, 10, 0.25), (0, 0.1, 5.5), m=KL("2a5a78"))]
    for i in range(9):
        p.append(box((0.42, 0.06, 0.30), (-3.6 + i * 0.9, -5.02 + 0.10, 5.5), m=KL("b88a30" if i % 2 else "8a3a24")))
    p += [lathe([(0, 0), (0.5, 0.05), (0.5, 0.12), (0, 0.16)], 20, GO(), loc=(0, -4.44, 4.35), rot=(P / 2, 0, 0))]
    for s in (-1, 1):
        for i in range(5):
            p.append(extrude([(s * 0.42, 0.14 - i * 0.07), (s * (1.25 - 0.09 * i), 0.24 - i * 0.12), (s * (1.22 - 0.09 * i), 0.14 - i * 0.12), (s * 0.42, 0.07 - i * 0.07)], 0.08, KL(["2a5a78", "b88a30", "8a3a24"][i % 3]), loc=(0, -4.47, 4.42), rot=(P / 2, 0, 0)))
    return [o, ver, join(p, "poort")]


# ---------------------------------------------------------------- loose things
def spullen():
    o = []
    r = np.random.default_rng(4)
    ijz = mat("speer", hexc("8a7a66"), 0.4, 0.9)
    p = []
    for i in range(9):
        x, y = -1.12 + 0.28 * i, 0.10 * (1 if i % 2 else -1)
        p += [cyl(0.018, 1.9, (x, y, 0.95), seg=7, m=HO()), cyl(0.040, 0.34, (x, y, 2.02), seg=6, r2=0.002, m=ijz), cyl(0.026, 0.06, (x, y, 1.84), seg=7, m=BR())]
    o.append(join(p, "speren"))
    G_ = KL("060504", 1.0)
    o.append(join([box((2.56, 0.46, 0.03), (0, 0, 0.012), bv=0.006, seg=1, m=ST())] + [cyl(0.062, 0.034, (-1.12 + 0.28 * i, 0.10 * (1 if i % 2 else -1), 0.014), seg=10, m=G_) for i in range(9)], "gaten"))
    # fire bowl on a foot, open to the front for the sign
    o.append(join([lathe([(0, 0), (0.42, 0), (0.42, 0.10), (0.30, 0.16), (0.24, 0.5), (0.27, 0.92), (0.36, 1.0), (0.36, 1.06), (0, 1.06)], 8, ST(), angle=30), lathe([(0.10, 1.05), (0.34, 1.12), (0.52, 1.30), (0.55, 1.33), (0.50, 1.32), (0.30, 1.17), (0, 1.13)], 26, BR())] + [cyl(0.05, 0.6, (0.14 * math.cos(a), 0.14 * math.sin(a), 1.24), rot=(P / 2, 0.15, a), seg=7, m=KL("1c120a")) for a in (0.3, 1.3, 2.3)], "schaal"))
    for n in ("zon", "oog", "vogel", "slang", "ankh", "kever"):
        o.append(join([lathe([(0, -0.02), (0.36, -0.02), (0.38, 0.0), (0.36, 0.035), (0.33, 0.035), (0.32, 0.015), (0, 0.015)], 30, ZW(), rot=(P / 2, 0, 0))] + [place(q, (0, -0.02, 0)) for q in relief(n, 0.50, GO(), 0.02)], "teken_" + n))
    t = lambda nm, m: box((1.50, 1.47, 0.16), (0, 0, -0.08), bv=0.022, seg=1, m=m, name=nm)
    o.append(t("tegel", DK()))
    # scorpion tile
    zz = [t("ts", DK())]
    S_ = KL("2a1410", 0.6)
    for i in range(6):
        zz.append(sphere(1, (0, -0.10 + 0.085 * i, 0.0), (0.13 - 0.010 * abs(i - 2), 0.06, 0.028), seg=10, rings=6, m=S_))
    ta = [(0, -0.12, 0), (0.02, -0.24, 0), (0.09, -0.34, 0), (0.20, -0.38, 0), (0.28, -0.30, 0), (0.26, -0.20, 0)]
    zz.append(tube(ta, r=[0.040, 0.036, 0.034, 0.032, 0.030, 0.010], seg=8, n=4, m=S_))
    for s in (-1, 1):
        zz += [tube([(s * 0.10, 0.02 + 0.08 * i, 0), (s * 0.28, 0.02 + 0.08 * i + 0.05 * (i - 1.2), 0), (s * 0.40, -0.06 + 0.09 * i, 0)], r=0.016, seg=6, n=3, m=S_) for i in range(4)]
        zz += [tube([(s * 0.08, 0.34, 0), (s * 0.24, 0.40, 0), (s * 0.24, 0.52, 0)], r=0.024, seg=7, n=4, m=S_), tube([(s * 0.24, 0.52, 0), (s * 0.31, 0.60, 0), (s * 0.24, 0.69, 0)], r=[0.036, 0.040, 0.006], seg=7, n=4, m=S_), tube([(s * 0.23, 0.54, 0), (s * 0.18, 0.60, 0), (s * 0.20, 0.67, 0)], r=[0.024, 0.022, 0.005], seg=7, n=4, m=S_)]
    o.append(join(zz, "tegel_s"))
    b = boulder("bol", ST(), 5, (1, 1, 1), 0.05, 2600)
    co = getco(b)
    l = np.linalg.norm(co, axis=1)[:, None]
    setco(b, co / l * (0.80 + 0.20 * l / l.mean()) * 1.85)
    if b.data.uv_layers:
        b.data.uv_layers.remove(b.data.uv_layers[0])
    boxuv(b, 0.42)
    o.append(b)
    br = box((1.66, 1.66, 0.55), (0, 0, -0.275), bv=0.05, seg=1, m=DK(), name="brok")
    o.append(br)
    for i in range(3):
        o.append(boulder(f"puin{i}", ST(), 11 + i, ((1.05, 0.9, 0.95), (0.55, 0.6, 0.5), (0.3, 0.24, 0.2))[i], (0.10, 0.07, 0.05)[i], (420, 200, 80)[i]))
    o.append(box((0.03, 0.03, 0.9), (0, 0, 0), m=HO(), name="pijl_"))
    pj = [cyl(0.012, 0.85, (0, 0, 0), "y", seg=6, m=HO()), cyl(0.026, 0.14, (0, 0.48, 0), seg=5, r2=0.001, rot=(-P / 2, 0, 0), m=ijz)] + [box((0.004, 0.16, 0.07), (0, -0.36, 0), (0, a, 0), m=KL("8a2a1a")) for a in (0, P / 3, 2 * P / 3)]
    bpy.data.objects.remove(o.pop(), do_unlink=True)
    o.append(join(pj, "pijl"))
    # the slab that falls shut, and the door that slides up
    d = [box((3.0, 0.5, 3.0), (0, 0, 1.5), bv=0.04, seg=1, m=DK())]
    o.append(join(d + paneel(0, -0.25, 1.5, 2.2, 2.2, "n") + paneel(0, 0.25, 1.5, 2.2, 2.2, "s"), "steendeur"))
    o.append(join([box((2.8, 0.34, 2.9), (0, 0, 1.45), bv=0.04, seg=1, m=DK())] + paneel(0, -0.17, 1.45, 2.0, 2.1, "n"), "deur"))
    # the wall the ball goes through
    w = [vlak((-2.4, 0, -0.02), (1, 0, 0), (0, 0, 1), (0, -1, 0), 4.8, 4.25, 0.85), vlak((-2.4, 0.3, -0.02), (1, 0, 0), (0, 0, 1), (0, 1, 0), 4.8, 4.25, 0.85)]
    o.append(join(w, "eindmuur"))
    # sarcophagus
    mum = Sdf(0.10).ell((0, 0.72, 0.0), (0.27, 0.32, 0.22)).cap((0, 0.45, 0), (0, 0.2, 0), 0.30, 0.38).cap((0, 0.2, 0), (0, -0.85, 0), 0.38, 0.22).ell((0, -0.95, 0.08), (0.24, 0.14, 0.26))
    m1 = cut(mum.mesh(0.03, GO(), "mum"), 1500)
    setco(m1, getco(m1) * (1, 1.12, 0.8) + (0, 0, 1.12))
    face = [sphere(0.13, (0, 0.80, 1.30), (0.9, 1.15, 0.7), seg=16, rings=12, m=GO()), tube([(0, 0.62, 1.38), (0, 0.50, 1.40)], r=0.03, seg=8, n=2, m=KL("2a5a78"))]
    for s in (-1, 1):
        face += [sphere(0.028, (s * 0.05, 0.835, 1.385), (1, 0.55, 0.4), seg=8, rings=6, m=ZW()), tube([(s * 0.20, 0.98, 1.20), (s * 0.27, 0.78, 1.20), (s * 0.24, 0.50, 1.22), (s * 0.16, 0.34, 1.32)], r=[0.05, 0.09, 0.07, 0.04], seg=8, n=4, m=KL("2a5a78")), tube([(s * 0.34, 0.30, 1.16), (s * 0.10, 0.12, 1.42), (-s * 0.12, 0.26, 1.44)], r=[0.07, 0.055, 0.05], seg=8, n=4, m=GO())]
        face += [box((0.62 - 0.05 * i, 0.035, 0.012), (0, 0.0 - 0.17 * i, 1.415 - 0.018 * i), m=KL(["2a5a78", "8a3a24"][i % 2])) for i in range(6)] if s > 0 else []
    o.append(join([m1] + face + [box((1.05, 2.5, 0.16), (0, 0, 0.98), bv=0.04, seg=1, m=GO())], "deksel"))
    q = [box((1.5, 3.1, 0.20), (0, 0, 0.10), bv=0.03, seg=1, m=ST()), box((1.15, 2.7, 0.70), (0, 0, 0.55), bv=0.03, seg=1, m=HI()), box((1.22, 2.77, 0.10), (0, 0, 0.88), bv=0.02, seg=1, m=GO())]
    o.append(join(q, "sarcofaag"))
    k = Sdf(0.02).ell((0, -0.02, 0.05), (0.075, 0.10, 0.055)).ell((0, 0.085, 0.045), (0.055, 0.035, 0.036)).mesh(0.007, GO(), "kv")
    o.append(join([cut(k, 700), tube([(0, -0.12, 0.088), (0, 0.05, 0.110)], r=0.004, seg=5, n=2, m=ZW())] + [tube([(s * 0.05, y, 0.03), (s * 0.12, y + d, 0.045), (s * 0.15, y + 2 * d, 0.0)], r=0.008, seg=5, n=3, m=GO()) for s in (-1, 1) for y, d in ((0.05, 0.03), (-0.01, 0), (-0.07, -0.03))] + [sphere(0.03, (0, 0.13, 0.05), seg=10, rings=8, m=KL("a02a1a", 0.2))], "scarabee"))
    # heaps of gold
    N = 640
    a, d = r.uniform(0, 2 * P, N), np.sqrt(r.uniform(0, 1, N)) * 1.25
    g = [lathe([(1.3, 0), (0.95, 0.16), (0.55, 0.42), (0.2, 0.62), (0, 0.66)], 26, GO())]
    setco(g[0], getco(g[0]) + np.stack([0 * getco(g[0])[:, 0]] * 2 + [0.05 * fbm(getco(g[0])[:, 0] * 5, getco(g[0])[:, 1] * 5, 3, 2)], 1))
    v, f = [], []
    for i in range(N):
        h = np.interp(d[i], (0, 0.2, 0.55, 0.95, 1.3), (0.66, 0.62, 0.42, 0.16, 0)) + 0.02
        n = Vector((math.cos(a[i]) * 0.5 + r.uniform(-0.5, 0.5), math.sin(a[i]) * 0.5 + r.uniform(-0.5, 0.5), 1)).normalized()
        u = n.orthogonal().normalized()
        w = n.cross(u)
        c = Vector((math.cos(a[i]) * d[i], math.sin(a[i]) * d[i], h))
        b_ = len(v)
        v += [tuple(c + (u * math.cos(t * P / 3) + w * math.sin(t * P / 3)) * 0.036) for t in range(6)]
        f.append(tuple(range(b_, b_ + 6)))
    g.append(mesh("munt", v, f, GO(), smooth=False))
    vas = lambda s, m, l: lathe([(0, 0), (0.10 * s, 0), (0.17 * s, 0.14 * s), (0.18 * s, 0.24 * s), (0.10 * s, 0.38 * s), (0.07 * s, 0.44 * s), (0.10 * s, 0.50 * s), (0.08 * s, 0.50 * s), (0.05 * s, 0.44 * s)], 18, m, loc=l, rot=(r.uniform(-0.3, 0.3), r.uniform(-0.3, 0.3), 0))
    g += [vas(1.3, GO(), (0.7, -0.5, 0.15)), vas(1.0, KL("2a5a78", 0.3), (-0.6, -0.6, 0.18)), vas(0.9, GO(), (0.1, -0.9, 0.05)), box((0.7, 0.45, 0.4), (-0.75, 0.3, 0.25), (0.1, 0.12, 0.4), bv=0.02, seg=1, m=HO("5a2a1a")), sphere(0.09, (0.3, -0.35, 0.62), seg=12, rings=8, m=KL("a02a1a", 0.15)), sphere(0.07, (-0.2, -0.5, 0.52), seg=12, rings=8, m=KL("1a7a4a", 0.15))]
    o.append(join(g, "schat"))
    o.append(join([lathe([(0, 0), (0.12, 0), (0.20, 0.22), (0.21, 0.40), (0.15, 0.58), (0.10, 0.62), (0.12, 0.68), (0, 0.68)], 20, KL("d8c49a", 0.6)), lathe([(0.213, 0.36), (0.213, 0.42)], 20, KL("2a5a78", 0.6)), sphere(0.10, (0, 0, 0.74), (1, 1, 1.1), seg=12, rings=8, m=KL("d8c49a", 0.6)), cyl(0.03, 0.12, (0, -0.10, 0.75), "y", seg=8, m=KL("d8c49a", 0.6))], "kruik"))
    # mirror on a foot: the disc looks along -y and turns around z
    o.append(join([lathe([(0, 0), (0.40, 0), (0.40, 0.09), (0.20, 0.15), (0.08, 0.3), (0.07, 0.95), (0.11, 1.0), (0, 1.02)], 20, ST())], "spiegelvoet"))
    ring = [(0.50 * math.cos(a), 0, 1.7 + 0.50 * math.sin(a)) for a in np.linspace(0, 2 * P, 33)]
    o.append(join([cyl(0.49, 0.03, (0, 0, 1.7), "y", seg=40, m=mat("spiegel", hexc("f0d8a0"), 0.06, 1.0)), tube(ring, r=0.035, seg=8, n=1, m=GO()), tube([(0, 0, 1.0), (0, 0, 1.2)], r=0.04, seg=8, n=1, m=GO()), sphere(0.06, (0, 0, 2.27), seg=10, rings=8, m=GO())], "spiegel"))
    zs = [cyl(0.55, 0.08, (0, 0, 0), "y", seg=36, m=GO()), cyl(0.30, 0.12, (0, 0, 0), "y", seg=28, m=mat("zonkern", hexc("e8b040"), 0.3, 1.0))] + [box((0.07, 0.06, 0.34), (0.74 * math.cos(a), 0, 0.74 * math.sin(a)), (0, -a + P / 2, 0), m=GO()) for a in np.arange(12) * P / 6]
    o.append(join(zs, "zonschijf"))
    o.append(zuil("zuil_los", 6.0))
    return o


def goden():
    """a lying jackal on a chest, a standing king"""
    Z = ZW()
    b = Sdf(0.09).ell((0, 0.0, 0.42), (0.26, 0.80, 0.27)).ell((0, 0.62, 0.52), (0.24, 0.30, 0.32)).cap((0, 0.72, 0.62), (0, 0.86, 1.10), 0.19, 0.12).ell((0, 0.92, 1.20), (0.115, 0.17, 0.12), k=0.05)
    b.cap((0, 1.0, 1.19), (0, 1.34, 1.13), 0.075, 0.045, k=0.05)
    for s in (-1, 1):
        b.cap((s * 0.065, 0.86, 1.28), (s * 0.10, 0.80, 1.58), 0.055, 0.012, k=0.03).cap((s * 0.15, 0.55, 0.26), (s * 0.15, 1.35, 0.20), 0.09, 0.065, k=0.05).ell((s * 0.24, -0.50, 0.34), (0.14, 0.32, 0.26), k=0.05).cap((s * 0.26, -0.55, 0.20), (s * 0.26, -0.02, 0.18), 0.09, 0.06, k=0.04)
    b.cap((0, -0.78, 0.45), (0, -1.02, -0.15), 0.06, 0.05, k=0.04)
    h = cut(b.mesh(0.028, Z, "jakhals"), 2600)
    ex = [tube([(0.17 * math.cos(a), 0.80 + 0.04 * math.sin(a) + 0.02, 0.86 + 0.13 * math.sin(a)) for a in np.linspace(0, 2 * P, 17)], r=0.032, seg=6, n=1, m=GO())]
    for s in (-1, 1):
        ex += [sphere(0.022, (s * 0.085, 1.04, 1.25), (0.6, 1.6, 0.8), seg=8, rings=6, m=GO()), tube([(s * 0.10, 0.84, 1.32), (s * 0.115, 0.82, 1.50)], r=0.012, seg=5, n=1, m=GO())]
    j = join([h] + ex)
    setco(j, getco(j) + (0, 0, 1.15))
    c = [box((1.0, 2.9, 1.0), (0, 0.1, 0.55), bv=0.03, seg=1, m=HI()), box((1.14, 3.05, 0.12), (0, 0.1, 1.09), bv=0.02, seg=1, m=GO()), box((1.14, 3.05, 0.12), (0, 0.1, 0.06), bv=0.02, seg=1, m=GO())]
    an = join([j] + c, "anubis")
    # king, 4.4 m
    s_ = Sdf(0.07)
    for s in (-1, 1):
        s_.path([(s * 0.13, 0.10 * s, 0.10), (s * 0.13, 0.06 * s, 0.55), (s * 0.12, 0, 0.98)], [0.085, 0.095, 0.13]).cap((s * 0.13, 0.10 * s, 0.05), (s * 0.13, 0.10 * s + 0.20, 0.04), 0.06, 0.05).path([(s * 0.31, 0, 1.52), (s * 0.35, 0.0, 1.20), (s * 0.31, 0.04, 0.92)], [0.085, 0.068, 0.062])
    s_.ell((0, 0, 1.05), (0.21, 0.15, 0.18)).ell((0, 0, 1.36), (0.25, 0.16, 0.26)).cap((-0.24, 0, 1.52), (0.24, 0, 1.52), 0.09, 0.09).cap((0, 0, 1.55), (0, 0.01, 1.72), 0.075, 0.07).ell((0, 0.03, 1.84), (0.11, 0.125, 0.15), k=0.03)
    k_ = cut(s_.mesh(0.028, ST(), "farao"), 3000)
    kl = [extrude([(-0.23, 0), (0.23, 0), (0.31, -0.46), (-0.31, -0.46)], 0.34, KL("d8c8a0"), loc=(0, 0.02, 1.12), rot=(P / 2, 0, 0), bv=0.05)]
    kl += [loft([[(-0.17, y0, z), (0.17, y0, z), (0.17, y0 - 0.20, z), (-0.17, y0 - 0.20, z)] if z > 1.9 else [(-0.27, y0, z), (0.27, y0, z), (0.27, y0 - 0.16, z), (-0.27, y0 - 0.16, z)] for z, y0 in ((1.60, -0.02), (1.82, 0.03), (2.0, 0.08))], KL("2a5a78"), "nemes"), tube([(0, 0.13, 1.72), (0, 0.15, 1.54)], r=0.028, seg=8, n=1, m=KL("2a5a78")), cyl(0.12, 0.42, (0, -0.02, 2.18), seg=16, r2=0.09, m=KL("d8c8a0")), sphere(0.075, (0, -0.02, 2.42), seg=12, rings=8, m=KL("d8c8a0"))]
    for s in (-1, 1):
        kl += [box((0.13, 0.05, 0.42), (s * 0.17, 0.10, 1.52), bv=0.02, seg=1, m=KL("2a5a78")), sphere(0.022, (s * 0.042, 0.145, 1.86), (1.3, 0.5, 0.6), seg=8, rings=6, m=ZW())]
    kg = join([k_] + kl)
    setco(kg, getco(kg) * 1.72 + (0, 0, 0.5))
    if kg.data.uv_layers:
        kg.data.uv_layers.remove(kg.data.uv_layers[0])
    boxuv(kg, 0.42)
    kg = join([kg, box((1.5, 1.6, 0.5), (0, 0.05, 0.25), bv=0.03, seg=1, m=HI()), box((1.0, 0.3, 4.0), (0, -0.42, 2.4), m=ST())], "farao")
    return [an, kg]


def kameel():
    K, D = KL("c09a62", 0.95), KL("7a5a34", 0.95)
    b = Sdf(0.16).ell((0, -0.10, 1.38), (0.36, 0.78, 0.38)).ell((0, -0.10, 1.76), (0.20, 0.34, 0.26)).ell((0, 0.50, 1.36), (0.28, 0.36, 0.36)).path([(0, 0.70, 1.28), (0, 1.06, 1.12), (0, 1.30, 1.36), (0, 1.40, 1.88)], [0.22, 0.155, 0.13, 0.105])
    b.ell((0, 1.52, 1.98), (0.11, 0.20, 0.115), k=0.05).cap((0, 1.64, 1.96), (0, 1.86, 1.88), 0.078, 0.062, k=0.05)
    for s in (-1, 1):
        b.cap((s * 0.08, 1.42, 2.05), (s * 0.13, 1.38, 2.13), 0.03, 0.018, k=0.02)
    o = cut(b.mesh(0.036, K, "lijf", noise=lambda G: 0.006 * np.sin(G[..., 0] * 40 + 4 * G[..., 2]) * np.sin(G[..., 1] * 37)), 2600)
    co = getco(o)
    n = fbm(co[:, 0] * 3 + co[:, 1], co[:, 2] * 3, 4, 3)
    setcol(o, np.clip((0.86 + 0.35 * n - 0.30 * np.clip((co[:, 2] - 1.80) / 0.25, 0, 1) * (co[:, 1] < 0.6))[:, None] * (1, 0.97, 0.9), 0.3, 1.15))
    ex = [tube([(0, -0.86, 1.45), (0, -0.98, 1.20), (0, -0.97, 0.86)], r=[0.035, 0.022, 0.035], seg=6, n=3, m=D)]
    for s in (-1, 1):
        ex += [sphere(0.022, (s * 0.098, 1.60, 2.03), seg=8, rings=6, m=KL("0c0806", 0.15)), tube([(s * 0.05, 1.88, 1.90), (s * 0.03, 1.915, 1.915)], r=0.008, seg=4, n=1, m=KL("2a1a10"))]
    # saddle and rugs
    zd = [loft([[(x * 1.06, y, z) for x, z in ((-0.42, 1.12), (-0.41, 1.45), (-0.27, 1.82), (0, 2.03), (0.27, 1.82), (0.41, 1.45), (0.42, 1.12), (0.38, 1.12), (0.37, 1.43), (0.25, 1.76), (0, 1.97), (-0.25, 1.76), (-0.37, 1.43), (-0.38, 1.12))] for y in (-0.52, 0.30)], KL("a02a2a", 0.95), "kleed", smooth=30)]
    for i in range(12):
        zd.append(box((0.02, 0.05, 0.10), (0.44 if i % 2 else -0.44, -0.47 + 0.065 * i, 1.07), m=KL("d8a83a")))
    for y in (-0.50, -0.38, 0.16, 0.28):
        zd.append(tube([(x * 1.075, y, z) for x, z in ((-0.42, 1.14), (-0.41, 1.45), (-0.27, 1.83), (0, 2.045), (0.27, 1.83), (0.41, 1.45), (0.42, 1.14))], r=0.012, seg=5, n=4, m=KL("d8a83a")))
    zd += [tube([(0.09, 1.72, 1.86), (0.12, 1.45, 1.95), (0.30, 0.6, 1.70), (0.2, 0.2, 2.0)], r=0.010, seg=5, n=5, m=D)]
    parts = [join([o] + ex + zd, "kameel")]
    for t, x, y in (("LV", -0.17, 0.52), ("RV", 0.17, 0.52), ("LA", -0.18, -0.62), ("RA", 0.18, -0.62)):
        s = Sdf(0.05).path([(x, y, 1.20), (x, y + (0.03 if "V" in t else -0.08), 0.66), (x, y, 0.10)], [0.15 if "A" in t else 0.12, 0.068, 0.052]).ell((x, y + 0.04, 0.06), (0.10, 0.14, 0.055)).ell((x, y + (0.03 if "V" in t else -0.08), 0.64), (0.075, 0.075, 0.085))
        parts.append(part(cut(s.mesh(0.026, K, "poot"), 420), f"kameel_p_{t}", (x, y, 1.15)))
    return parts


def fakkel():
    from wapens import grip
    p = np.array((0.225, 0.40, -0.185))
    d = np.array((-0.10, 0.16, 1.0))
    d /= np.linalg.norm(d)
    q = [tube([p - d * 0.17, p, p + d * 0.24], r=[0.012, 0.015, 0.019], seg=12, n=4, m=HO("5a3a20"))]
    for i in range(7):
        q.append(tube([p + d * (0.21 + 0.017 * i) + 0.024 * np.array((math.cos(a), math.sin(a), 0.12 * math.sin(a * 2 + i))) for a in np.linspace(0, 2 * P, 13)], r=0.013, seg=6, n=1, m=KL("6a5638" if i % 2 else "4a3a26")))
    q.append(sphere(0.026, p + d * 0.335, seg=10, rings=8, m=KL("120a06")))
    y = np.cross((0.95, -0.1, 0.1), -d)
    q += grip("h", p, y, np.cross(-d, y), "R", curl=(66, 84, 48), shoulder=(0.30, -0.12, -0.46))
    return join(q, "fakkel")


if __name__ == "__main__":
    reset()
    w = sys.argv[1:] or ["r_tempel", "r_egypte"]
    if "r_tempel" in w:
        a = tempel()
        bake_ao(a, dist=1.6, samples=10, strength=1.0, spread=False)
        export("r_tempel", a)
        print([(o.name, len(o.data.polygons)) for o in a])
    if "r_egypte" in w:
        reset()
        a = spullen() + goden()
        bake_ao(a, dist=0.6, samples=12, strength=0.9)
        k = kameel()
        bake_ao(k, dist=0.6, samples=12, strength=0.8, spread=False)
        [plat(o) for o in k]
        a += buiten() + k + [fakkel()]
        for o in a:
            t = sum(len(f.vertices) - 2 for f in o.data.polygons)
            if t > 1500:
                print(o.name, t, flush=True)
        export("r_egypte", a)
        if SHOW:
            X = dict(speren=(-8, 0), gaten=(-8, -1), schaal=(-5.6, 0), teken_oog=(-4.4, -1), teken_kever=(-3.5, -1), teken_slang=(-2.6, -1), tegel_s=(-4.4, -3), bol=(-1.5, 2), puin0=(1, 1), deksel=(3, -0.4), sarcofaag=(3, -0.4), scarabee=(1.2, -4), schat=(5.6, -1), kruik=(1.4, -1), spiegelvoet=(7.4, -0.5), spiegel=(7.4, -0.5), zonschijf=(9, 0), anubis=(10.6, 0), farao=(13, 0.5), kameel=(16, -1), steendeur=(-12, 0), zuil_los=(-15, 1), eindmuur=(20, 2))
            for o in a:
                if o.parent:
                    continue
                n = o.name.split("_p_")[0]
                if n in X:
                    o.location = (*(np.array(X[n]) + np.array(o.location)[:2]), o.location[2] + (1.8 if n == "bol" else 0.5 if n.startswith("teken") else 1 if n == "zonschijf" else 0))
                else:
                    o.location = (0, 900, 0)
            box((400, 300, 0.02), (0, 0, -0.05), m=mat("zand_", hexc("c8a878"), 0.9))
            shot(OUT + "/img/r_egypte.png", (2.5, -17, 5.5), (2.5, 0, 1.6), 78, (1700, 760), 20)
