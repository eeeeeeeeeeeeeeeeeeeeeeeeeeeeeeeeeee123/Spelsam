"""Level 6: Japan. Two broken floors of a tower, furniture that slides, a window cleaner's cradle, a torn street, shops, a torii, Tokyo Tower.
Everything is in game directions: x right, -y = z in the game. Floors have their top at z = 0."""
import bpy
from voertuig import *
from italie import NAT
from lib import fbm, setcol
import lib

SHOW = os.environ.get("SHOW")
JP = None
STU = lambda c: mat("stuc9_" + c, hexc(c), 0.92, tex="z_stuc", uv=0.4, bump=0.7)
BET = lambda c="a8a49c": mat("beton_" + c, hexc(c), 0.92, tex="concrete", uv=0.35, bump=0.9)
PLAF = lambda: mat("plafond", hexc("e8e6e0"), 0.95, tex="z_plafond", uv=0.42)
VLH = lambda: mat("vloerhout", hexc("c89a62"), 0.45, tex="wood", uv=0.4)
TAPIJT = lambda: mat("tapijt", hexc("5a6a78"), 0.97, tex="fabric", uv=0.5)
STAAL = lambda c="7a4a38": mat("staal9_" + c, hexc(c), 0.55, 0.5)
AL = lambda: mat("alu9", hexc("c0c2c4"), 0.35, 0.9)
PAP = lambda c="f4ecd8": mat("papier_" + c, hexc(c), 0.9, emit=tuple(0.22 * q for q in hexc(c)[:3]))
GLS = lambda: mat("glas9", hexc("a8c8d0"), 0.06, alpha=0.18)
FX, FY = 16.0, 22.0


def jp(s, size, m, loc, rot=(P / 2, 0, 0), depth=0.03, vert=False):
    """Japanese text; vert: one character under the other"""
    global JP
    if JP is None:
        JP = bpy.data.fonts.load("/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf")
    cu = bpy.data.curves.new("jp", "FONT")
    cu.font = JP
    cu.body = "\n".join(s) if vert else s
    cu.size, cu.extrude, cu.offset = size, depth / 2, size * 0.018
    cu.space_line = 1.05
    cu.align_x = cu.align_y = "CENTER"
    cu.resolution_u = 1
    ob = lib.link(bpy.data.objects.new("jp", cu))
    lib.active(ob)
    bpy.ops.object.convert(target="MESH")
    ob = bpy.context.view_layer.objects.active
    ob.data.materials.clear()
    ob.data.materials.append(m)
    return place(ob, loc, rot)


def slab(holes, top, bot, t=0.55, c=0.5, x0=-FX, x1=FX, y0=-FY, y1=FY):
    """a floor in small squares; holes(x, y) says where it is gone. The torn edge shows concrete and iron"""
    nx, ny = round((x1 - x0) / c), round((y1 - y0) / c)
    on = np.array([[not holes(x0 + (i + 0.5) * c, y0 + (j + 0.5) * c) for i in range(nx)] for j in range(ny)])
    edge = np.zeros((ny + 1, nx + 1), bool)
    for j in range(ny + 1):
        for i in range(nx + 1):
            a = on[max(0, j - 1):j + 1, max(0, i - 1):i + 1]
            edge[j, i] = (not a.all()) and a.any()
    r = np.random.default_rng(5)
    J = np.where(edge[..., None], r.uniform(-0.2, 0.2, (ny + 1, nx + 1, 2)), 0)
    vt = [(x0 + i * c + J[j, i, 0], y0 + j * c + J[j, i, 1], 0.0) for j in range(ny + 1) for i in range(nx + 1)]
    ix = lambda i, j: j * (nx + 1) + i
    ft, fs = [], []
    n = len(vt)
    vb = [(x + (r.uniform(-0.12, 0.12) if edge[k // (nx + 1), k % (nx + 1)] else 0), y, -t) for k, (x, y, _) in enumerate(vt)]
    iron = []
    for j in range(ny):
        for i in range(nx):
            if not on[j, i]:
                continue
            ft.append((ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)))
            for (di, dj), (a, b) in {(0, -1): (ix(i, j), ix(i + 1, j)), (1, 0): (ix(i + 1, j), ix(i + 1, j + 1)), (0, 1): (ix(i + 1, j + 1), ix(i, j + 1)), (-1, 0): (ix(i, j + 1), ix(i, j))}.items():
                q, w = i + di, j + dj
                out = not (0 <= q < nx and 0 <= w < ny)
                if out or not on[w, q]:
                    fs.append((n + a, n + b, b, a))
                    if not out and r.random() < 0.8:
                        x, y = x0 + (i + 0.5) * c + di * c * 0.4, y0 + (j + 0.5) * c + dj * c * 0.4
                        L = r.uniform(0.3, 0.8)
                        iron.append(tube([(x, y, -0.25), (x + di * L * 0.6, y + dj * L * 0.6, -0.25 + r.uniform(-0.1, 0.05)), (x + di * L, y + dj * L, -0.3 - r.uniform(0, 0.35))], r=0.012, seg=4, n=2, m=RST()))
    A = mesh("top", vt, ft, top, smooth=False)
    B = mesh("bot", vb, [f[::-1] for f in ft], bot, smooth=False)
    C = mesh("rand", vt + vb, fs, BET("8a8680"), smooth=False)
    for o in (A, B, C):
        boxuv(o)
    return [A, B, C] + iron


def gat(cx, cy, rx, ry, seed=0):
    return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + 0.35 * math.sin(5 * math.atan2(y - cy, x - cx) + seed)


def scheur(y0, w, xa, xb, seed=0):
    return lambda x, y: xa < x < xb and abs(y - y0 - 0.35 * math.sin(x * 1.7 + seed)) < w / 2


def gevel(H, open_=(), seed=1):
    """glass front from the inside: posts, sill, panes (some are broken). open_: panes on the front that are gone (centre x)"""
    r = np.random.default_rng(seed)
    p, g = [], []
    Z = KL("2a2c30", 0.5)
    for side, L, D in ((0, FX, FY), (1, FX, FY), (2, FY, FX), (3, FY, FX)):
        n = int(L)
        rot = [0, P, P / 2, -P / 2][side]
        T_ = lambda o: place(o, (0, 0, 0), (0, 0, rot))
        q = [box((2 * L, 0.10, 0.10), (0, -D + 0.06, 0.05), m=Z), box((2 * L, 0.10, 0.12), (0, -D + 0.06, H - 0.06), m=Z), box((2 * L, 0.07, 0.06), (0, -D + 0.06, 1.0), m=Z)]
        for k in range(n + 1):
            x = -L + 2 * k
            q.append(box((0.08, 0.14, H), (x, -D + 0.07, H / 2), m=Z))
            if k == n:
                continue
            xc = x + 1
            gone = side == 0 and any(abs(xc - o) < 0.9 for o in open_)
            for z0, z1 in ((0.1, 0.98), (1.03, H - 0.12)):
                u = r.random()
                if gone:
                    continue
                if u < 0.62:
                    q.append(mesh("ruit", [(x + 0.05, -D + 0.05, z0), (x + 1.95, -D + 0.05, z0), (x + 1.95, -D + 0.05, z1), (x + 0.05, -D + 0.05, z1)], [(0, 1, 2, 3)], GLS(), smooth=False))
                else:  # teeth of glass
                    for cx, cz, sx, sz in ((x + 0.05, z0, 1, 1), (x + 1.95, z0, -1, 1), (x + 0.05, z1, 1, -1), (x + 1.95, z1, -1, -1)):
                        a, b = r.uniform(0.2, 0.9), r.uniform(0.15, min(0.9, z1 - z0))
                        q.append(mesh("scherf", [(cx, -D + 0.05, cz), (cx + sx * a, -D + 0.05, cz), (cx + sx * a * 0.3, -D + 0.05, cz + sz * b * 0.4), (cx, -D + 0.05, cz + sz * b)], [(0, 1, 2, 3)], GLS(), smooth=False))
        p += [T_(o) for o in q]
        for k in range(0, n + 1, 4):
            p.append(T_(box((0.7, 0.7, H), (-L + 2 * k, -D + 0.55, H / 2), m=BET("d0ccc4"))))
    return p


def kern(H, m, liftc="b8bcc0"):
    """the core: lifts on the right and left side, a staircase at the back that has come down"""
    p = [box((10, 16, H), (0, 0, H / 2), m=m)]
    q = Q()
    for s, side in ((1, 2), (-1, 3)):
        for y in (-4.5, 0, 4.5):
            q.wall(KL("3a3c40", 0.5), y, s * 5, 0.02, 1.9, 2.45, side, 0.02)
            for d in (-0.42, 0.42):
                q.wall(AL(), y + d, s * 5, 0.06, 0.8, 2.3, side, 0.035)
            q.wall(LICHT("ff5a30", 2.5), y, s * 5, 2.55, 0.34, 0.12, side, 0.04)
    p += q.obs()
    for y in (-8.05, 8.05):
        p += [box((1.5, 0.1, 2.3), (0, y, 1.15), m=KL("3a6a4a", 0.6)), box((1.2, 0.08, 0.34), (0, y * 1.004, 2.62), m=LICHT("38d060", 2.0)), jp("非常口", 0.22, KL("f0fff0"), (0, y * 1.011, 2.62), (P / 2, 0, 0 if y < 0 else P), 0.01)]
    return p


def verd_a():
    H = 3.45
    p = slab(gat(-10.4, 15.2, 3.2, 3.0), VLH(), PLAF())
    p += gevel(H, (), 3) + kern(H, mat("lambris", hexc("6a4630"), 0.5, tex="wood", uv=0.5))
    q = Q()
    for s, side in ((-1, 0), (1, 1)):
        for x in (-3.4, 3.4):
            q.wall(PAP(), x, s * 8, 0.5, 2.4, 2.2, side, 0.05)
            for k in range(5):
                q.wall(KL("2a1a10"), x - 1.2 + k * 0.6, s * 8, 0.5, 0.04, 2.2, side, 0.06)
            for k in range(5):
                q.wall(KL("2a1a10"), x, s * 8, 0.5 + k * 0.54, 2.4, 0.04, side, 0.06)
    return join(p + q.obs(), "verd_a")


def verd_b():
    H = 3.45
    f = [scheur(4.2, 2.0, -20, -4.9, 1), scheur(-6.6, 2.0, -20, -4.9, 4), gat(9, 6, 4, 3.4, 2)]
    p = slab(lambda x, y: any(k(x, y) for k in f), TAPIJT(), PLAF())
    p += gevel(H, (-12, -11, -10, -9, -8), 8) + kern(H, STU("d8dce0"))
    p += [box((0.12, 12, 2.4), (-5.2 + 20, 14, 1.2), m=STU("c8d0d8"))]
    return join(p, "verd_b")


def verd_c():
    p = slab(lambda x, y: False, BET("7a7670"), BET(), c=4)
    r = np.random.default_rng(9)
    for i in range(46):
        x, y, s = r.uniform(-15, -6), r.uniform(-12, 10), r.uniform(0.3, 1.1)
        p.append(box((s, s * r.uniform(0.5, 1), 0.16 + s * 0.2), (x, y, 0.1 + s * 0.1), tuple(r.uniform(-0.5, 0.5, 3)), m=BET("8a8680")))
    p += [box((32, 0.3, 3.45), (0, s * 21.8, 1.7), m=BET("5a5852")) for s in (-1, 1)] + [box((0.3, 44, 3.45), (s * 15.8, 0, 1.7), m=BET("5a5852")) for s in (-1, 1)]
    return join(p, "verd_c")


def dak():
    p = [box((32.6, 44.6, 0.9), (0, 0, 0.3), m=BET("b8b4ac")), box((14, 20, 3.4), (0, 2, 2.4), m=BET("9a968e")), cyl(5.2, 0.4, (0, 2, 4.3), seg=40, m=BET("6a6864")), cyl(5.21, 0.1, (0, 2, 4.46), seg=40, m=KL("e8c020"))]
    p += [box((32.6, 0.3, 1.1), (0, s * 22.2, 1.2), m=BET("b8b4ac")) for s in (-1, 1)] + [box((0.3, 44.6, 1.1), (s * 16.2, 0, 1.2), m=BET("b8b4ac")) for s in (-1, 1)]
    p.append(cyl(4.6, 0.12, (0, 2, 4.48), seg=40, m=BET("6a6864")))
    p += [box((0.7, 4.4, 0.03), (s * 1.3, 2, 4.56), m=KL("f0f0ec")) for s in (-1, 1)] + [box((2.0, 0.7, 0.03), (0, 2, 4.56), m=KL("f0f0ec"))]
    for x in (-12.4, -7.6):
        p += [box((0.22, 0.22, 2.4), (x, -20.5, 1.9), m=STAAL("c87a20")), box((0.18, 4.4, 0.2), (x, -22.3, 3.0), m=STAAL("c87a20"))]
    p += [lathe([(0.35, 0), (0.22, 6), (0.12, 12), (0.03, 18)], 10, KL("e8e4e0"), loc=(8, 14, 0.8))]
    for i in range(6):
        p.append(box((2.4, 1.8, 1.5), (-11 + (i % 3) * 3.2, 14 - (i // 3) * 3, 1.4), bv=0.04, seg=1, m=AL()))
    return join(p, "dak")


def bak():
    """window cleaner's cradle, 6 m"""
    B, G_ = KL("2a62a8", 0.45), AL()
    p = [box((6.0, 1.15, 0.08), (0, 0, -0.04), m=G_), box((6.0, 0.03, 0.55), (0, -0.57, 0.27), m=B), box((6.0, 0.03, 0.35), (0, 0.57, 0.17), m=B)]
    for y, h in ((-0.57, 1.05), (0.57, 0.8)):
        p += [tube([(-3, y, h), (3, y, h)], r=0.028, seg=8, n=1, m=G_), tube([(-3, y, h * 0.76), (3, y, h * 0.76)], r=0.018, seg=6, n=1, m=G_)] + [tube([(x, y, 0), (x, y, h)], r=0.022, seg=6, n=1, m=G_) for x in np.linspace(-3, 3, 7)]
    for s in (-1, 1):
        p += [tube([(s * 3, -0.57, 1.05), (s * 3, 0.57, 1.05)], r=0.028, seg=8, n=1, m=G_), box((0.34, 0.42, 0.55), (s * 2.7, 0.18, 0.9), bv=0.04, seg=1, m=KL("e8b020", 0.5)), cyl(0.13, 0.36, (s * 2.7, 0.18, 1.3), "x", seg=14, m=KL("3a3c40"))]
        p += [tube([(s * 2.7, -0.5, 1.0), (s * 2.7, -0.4, 2.0), (s * 2.7, 0, 2.35), (s * 2.7, 0.4, 2.0), (s * 2.7, 0.5, 0.8)], r=0.03, seg=8, n=4, m=G_)]
    p += [box((1.2, 0.02, 0.34), (0, -0.6, 0.3), m=KL("f0f0ec")), jp("窓清掃", 0.24, KL("1a2a4a"), (0, -0.62, 0.3), depth=0.01), lathe([(0.13, 0), (0.16, 0.28), (0.165, 0.3)], 14, KL("e85a20"), loc=(1.4, 0.2, 0.0)), lathe([(0.13, 0), (0.16, 0.28), (0.165, 0.3)], 14, KL("e8d020"), loc=(-1.1, 0.28, 0.0))]
    return join(p, "bak")


def eten():
    H_, W = HOUT("7a4a2a"), KL("f0ece4", 0.3)
    o = []
    r = np.random.default_rng(3)
    p = [box((1.9, 1.15, 0.07), (0, 0, 0.42), bv=0.015, seg=1, m=H_)] + [box((0.09, 0.09, 0.4), (sx * 0.82, sy * 0.46, 0.2), m=H_) for sx in (-1, 1) for sy in (-1, 1)]
    for sx, sy in ((-0.5, -0.9), (0.5, -0.9), (-0.5, 0.9), (0.5, 0.9)):
        p.append(box((0.56, 0.56, 0.12), (sx, sy, 0.06), (0, 0, r.uniform(-0.3, 0.3)), bv=0.05, seg=2, m=KL("8a2a3a", 0.95)))
        for i in range(3):
            p += [box((0.10, 0.05, 0.03), (sx - 0.12 + i * 0.12, sy * 0.4, 0.49), bv=0.01, seg=1, m=W), box((0.11, 0.055, 0.02), (sx - 0.12 + i * 0.12, sy * 0.4, 0.515), bv=0.008, seg=1, m=KL(["f0804a", "d83a3a", "f8b088"][i], 0.4))]
        p.append(box((0.42, 0.16, 0.02), (sx, sy * 0.4, 0.465), m=KL("2a1a18", 0.3)))
        p += [tube([(sx + 0.25, sy * 0.4 - 0.1, 0.475), (sx + 0.27, sy * 0.4 + 0.1, 0.475)], r=0.005, seg=4, n=1, m=HOUT("d8b888")), lathe([(0.03, 0), (0.05, 0.06), (0.052, 0.08)], 10, KL("3a6a7a", 0.3), loc=(sx - 0.28, sy * 0.36, 0.455))]
    p.append(lathe([(0.05, 0), (0.10, 0.06), (0.09, 0.14), (0.03, 0.18), (0.02, 0.21)], 14, KL("4a5a4a", 0.3), loc=(0, 0, 0.455)))
    o.append(join(p, "eettafel"))
    # sushi bar
    p = [box((6.4, 0.9, 0.95), (0, 0, 0.475), m=HOUT("5a3420")), box((6.7, 1.2, 0.07), (0, 0, 0.98), bv=0.02, seg=1, m=HOUT("c89a62")), box((6.4, 0.34, 0.05), (0, 0.18, 1.04), m=KL("2a2a2c", 0.4)), box((6.4, 0.03, 0.34), (0, 0.4, 1.2), m=GLS())]
    for i in range(13):
        x = -3 + i * 0.5
        p += [cyl(0.12, 0.02, (x, 0.18, 1.08), seg=16, m=KL(["c8303a", "f0f0e8", "3a8a5a", "e8b83a"][i % 4], 0.35)), box((0.12, 0.055, 0.035), (x, 0.18, 1.11), bv=0.01, seg=1, m=W), box((0.13, 0.06, 0.02), (x, 0.18, 1.14), bv=0.008, seg=1, m=KL(["f0804a", "d83a3a", "f0d060"][i % 3], 0.4))]
    for i in range(6):
        p += [cyl(0.17, 0.07, (-2.7 + i * 1.08, -0.95, 0.62), seg=16, bv=0.02, m=KL("8a2a2a", 0.7)), cyl(0.03, 0.6, (-2.7 + i * 1.08, -0.95, 0.3), seg=8, m=RVS()), cyl(0.18, 0.02, (-2.7 + i * 1.08, -0.95, 0.01), seg=14, m=RVS())]
    p += [box((6.4, 0.06, 0.5), (0, -0.2, 2.55), m=KL("1a2a5a", 0.95))] + [jp(c, 0.4, KL("f4f0e8"), (-2.4 + i * 1.6, -0.24, 2.53), depth=0.01) for i, c in enumerate("寿司一番")] + [box((0.08, 0.08, 2.0), (s * 3.2, -0.2, 1.8), m=HOUT("5a3420")) for s in (-1, 1)]
    o.append(join(p, "toog"))
    R_ = mat("lampion", hexc("e03020"), 0.8, emit=(0.9, 0.12, 0.05))
    p = [lathe([(0.10, 0.02), (0.19, 0.08), (0.24, 0.2), (0.25, 0.32), (0.24, 0.44), (0.19, 0.56), (0.10, 0.62)], 18, R_, loc=(0, 0, -0.75)), cyl(0.11, 0.05, (0, 0, -0.74), seg=14, m=KL("1a1a1a")), cyl(0.11, 0.05, (0, 0, -0.12), seg=14, m=KL("1a1a1a")), tube([(0, 0, -0.1), (0, 0, 0)], r=0.008, seg=4, n=1, m=KL("1a1a1a"))]
    p += [tube([(0.245 * math.cos(a), 0.245 * math.sin(a), z) for a in np.linspace(0, 2 * P, 13)], r=0.006, seg=3, n=1, m=KL("6a1008")) for z in (-0.6, -0.5, -0.4, -0.3)]
    o.append(join(p, "lampion"))
    p = [box((0.06, 0.05, 2.1), (x, 0, 1.05), m=HOUT("3a2418")) for x in (-1.2, 0, 1.2)] + [box((2.46, 0.05, 0.06), (0, 0, z), m=HOUT("3a2418")) for z in (0.03, 0.6, 2.1)] + [box((2.3, 0.015, 1.45), (0, 0, 1.35), m=PAP())] + [box((2.4, 0.03, 0.02), (0, 0, 0.6 + k * 0.3), m=HOUT("3a2418")) for k in range(1, 5)] + [box((2.36, 0.03, 0.5), (0, 0, 0.32), m=HOUT("8a5a38"))]
    o.append(join(p, "scherm"))
    return o


def kantoor():
    o = []
    G_, W, Z = KL("8a9096", 0.5), KL("e8e8e6", 0.5), KL("1c1e22", 0.4)
    SCH = mat("scherm9", hexc("18283a"), 0.2, emit=(0.10, 0.22, 0.36))
    p = [box((1.7, 0.85, 0.04), (0, 0, 0.74), bv=0.01, seg=1, m=W), box((0.45, 0.7, 0.66), (0.55, 0, 0.36), m=G_)] + [box((0.05, 0.75, 0.72), (-0.8, 0, 0.36), m=G_)]
    for k in range(3):
        p += [box((0.40, 0.02, 0.18), (0.55, -0.36, 0.16 + k * 0.21), m=W), box((0.14, 0.02, 0.02), (0.55, -0.375, 0.2 + k * 0.21), m=Z)]
    p += [box((0.62, 0.04, 0.38), (-0.1, 0.18, 1.08), (0.05, 0, 0), bv=0.01, seg=1, m=Z), box((0.58, 0.01, 0.33), (-0.1, 0.157, 1.085), (0.05, 0, 0), m=SCH), box((0.05, 0.05, 0.2), (-0.1, 0.22, 0.86), m=Z), box((0.24, 0.18, 0.015), (-0.1, 0.2, 0.77), m=Z), box((0.44, 0.15, 0.02), (-0.1, -0.16, 0.77), m=Z)]
    p += [box((0.21, 0.297, 0.03), (0.45, -0.1, 0.775), (0, 0, 0.2), m=KL("f8f8f4", 0.9)), cyl(0.04, 0.10, (-0.6, -0.1, 0.81), seg=12, m=KL("c83a3a", 0.4)), box((0.09, 0.02, 0.12), (0.7, 0.25, 0.82), m=KL("d8a03a"))]
    o.append(join(p, "bureau"))
    p = [box((0.5, 0.5, 0.09), (0, 0, 0.47), bv=0.04, seg=2, m=KL("26384a", 0.9)), box((0.46, 0.08, 0.6), (0, 0.27, 0.86), (-0.14, 0, 0), bv=0.035, seg=2, m=KL("26384a", 0.9)), cyl(0.03, 0.3, (0, 0, 0.28), seg=10, m=Z)] + [box((0.05, 0.05, 0.02), (0, 0, 0), m=Z)]
    for k in range(5):
        a = 2 * P * k / 5
        p += [tube([(0, 0, 0.12), (0.28 * math.cos(a), 0.28 * math.sin(a), 0.08)], r=0.02, seg=6, n=1, m=Z), sphere(0.035, (0.28 * math.cos(a), 0.28 * math.sin(a), 0.035), seg=8, rings=6, m=Z)]
    o.append(join(p, "stoel9"))
    p = [box((0.75, 0.72, 0.86), (0, 0, 0.53), bv=0.03, seg=1, m=W), box((0.75, 0.72, 0.16), (0, 0, 1.06), bv=0.03, seg=1, m=G_), box((0.8, 0.6, 0.07), (-0.02, 0.02, 1.18), bv=0.02, seg=1, m=W), box((0.3, 0.16, 0.03), (0.24, -0.38, 1.1), (0.5, 0, 0), m=SCH), box((0.34, 0.5, 0.03), (-0.5, 0, 0.82), (0, 0.25, 0), m=G_)]
    p += [box((0.66, 0.02, 0.18), (0, -0.365, 0.24 + k * 0.23), bv=0.005, seg=1, m=KL("d8d8d4", 0.5)) for k in range(3)] + [box((0.2, 0.02, 0.03), (0, -0.38, 0.3 + k * 0.23), m=Z) for k in range(3)] + [cyl(0.05, 0.04, (sx * 0.3, sy * 0.3, 0.05), "x", seg=12, m=Z) for sx in (-1, 1) for sy in (-1, 1)]
    o.append(join(p, "kopieer"))
    p = [box((1.0, 0.5, 1.9), (0, 0, 0.99), bv=0.015, seg=1, m=G_), box((0.01, 0.01, 1.8), (0, -0.255, 1.0), m=Z)] + [box((0.03, 0.03, 0.2), (s * 0.08, -0.27, 1.0), m=RVS()) for s in (-1, 1)] + [cyl(0.05, 0.04, (sx * 0.4, sy * 0.18, 0.04), "x", seg=10, m=Z) for sx in (-1, 1) for sy in (-1, 1)]
    p += [box((0.3, 0.02, 0.2), (-0.25, -0.262, 1.55), m=KL("e8c83a")), jp("資料", 0.14, Z, (-0.25, -0.275, 1.55), depth=0.004)]
    o.append(join(p, "kast"))
    p = [box((0.34, 0.34, 1.0), (0, 0, 0.5), bv=0.02, seg=1, m=W), lathe([(0.03, 0), (0.07, 0.04), (0.14, 0.09), (0.145, 0.34), (0.13, 0.38), (0, 0.39)], 18, mat("koelwater", hexc("8ac8e8"), 0.05, alpha=0.55), loc=(0, 0, 1.0)), box((0.05, 0.05, 0.04), (-0.06, -0.19, 0.8), m=KL("2a5ac8")), box((0.05, 0.05, 0.04), (0.06, -0.19, 0.8), m=KL("c82a2a"))]
    o.append(join(p, "koeler"))
    return o


def puin():
    r = np.random.default_rng(12)
    o = []
    p = [box((1.9, 1.5, 0.05), (0, 0, 0), m=PLAF()), box((1.96, 0.05, 0.08), (0, 0.74, 0.02), m=AL()), box((1.96, 0.05, 0.08), (0, -0.74, 0.02), m=AL()), box((0.05, 1.5, 0.08), (0.3, 0, 0.02), m=AL()), box((1.1, 0.34, 0.07), (-0.4, 0.1, -0.01), m=LICHT("f0f4ff", 0.9)), box((0.7, 0.8, 0.22), (0.5, 0.1, 0.16), (0.1, 0.15, 0.3), m=BET()), tube([(-0.8, 0.5, 0.05), (-0.9, 0.7, 0.5), (-0.6, 0.6, 0.9)], r=0.012, seg=5, n=4, m=KL("1a1a1a"))]
    o.append(join(p, "plafondstuk"))
    p = []
    for i in range(24):
        a, d = r.uniform(0, 2 * P), 1.3 * math.sqrt(r.random())
        s = r.uniform(0.25, 0.8)
        p.append(box((s, s * r.uniform(0.6, 1), s * r.uniform(0.25, 0.6)), (d * math.cos(a), d * math.sin(a), 0.1 + (1.4 - d) * r.uniform(0, 0.55)), tuple(r.uniform(-0.6, 0.6, 3)), bv=0.02, seg=1, m=BET(["a8a49c", "8a8680", "b8b0a4"][i % 3])))
    p += [tube([(r.uniform(-0.8, 0.8), r.uniform(-0.8, 0.8), 0.2), (r.uniform(-1, 1), r.uniform(-1, 1), 0.9), (r.uniform(-1.4, 1.4), r.uniform(-1.4, 1.4), 1.2)], r=0.014, seg=5, n=3, m=RST()) for _ in range(6)]
    o.append(join(p, "puinhoop"))
    b = STAAL("8a4a34")
    p = [box((11.4, 0.36, 0.05), (0, 0, 0.18), m=b), box((11.4, 0.36, 0.05), (0, 0, -0.18), m=b), box((11.4, 0.05, 0.36), (0, 0, 0), m=b)] + [box((0.05, 0.34, 0.34), (x, 0, 0), m=b) for x in np.linspace(-5, 5, 6)]
    o.append(join(p, "balk"))
    # things that fall along the front
    p = [box((1.1, 0.5, 0.8), (0, 0, 0), bv=0.03, seg=1, m=W_()), cyl(0.31, 0.03, (-0.18, -0.26, 0), "y", seg=22, m=KL("2a2c30")), cyl(0.06, 0.05, (-0.18, -0.28, 0), "y", seg=12, m=W_())] + [box((0.3, 0.01, 0.02), (0.36, -0.255, -0.25 + k * 0.07), m=KL("8a8c90")) for k in range(8)] + [tube([(0.5, 0.1, -0.3), (0.8, 0.1, -0.2), (0.9, 0.2, 0.4)], r=0.025, seg=6, n=4, m=KL("e0dcd0"))]
    o.append(join(p, "airco"))
    p = [box((1.5, 0.07, 0.07), (0, 0, z), m=AL()) for z in (-0.95, 0.95)] + [box((0.07, 0.07, 1.95), (x, 0, 0), m=AL()) for x in (-0.72, 0, 0.72)] + [mesh("ruit", [(-0.7, 0, -0.9), (0, 0, -0.9), (0, 0, 0.9), (-0.7, 0, 0.9)], [(0, 1, 2, 3)], GLS(), smooth=False), mesh("ruit", [(0.05, 0, -0.9), (0.7, 0, -0.9), (0.4, 0, -0.1), (0.05, 0, 0.5)], [(0, 1, 2, 3)], GLS(), smooth=False)]
    o.append(join(p, "kozijn"))
    for n, s, c, t in (("bord1", "居酒屋", "c8201a", "fff4e0"), ("bord2", "カラオケ", "2a3ab8", "ffe860"), ("bord3", "薬局", "f0f0ea", "1a8a3a"), ("bord4", "ラーメン", "f0b820", "a01810"), ("bord5", "本屋", "1a6a8a", "ffffff")):
        h = 0.95 * len(s) + 0.4
        p = [box((1.1, 0.34, h), (0, 0, 0), bv=0.03, seg=1, m=mat("bord_" + c, hexc(c), 0.45, emit=tuple(0.35 * q for q in hexc(c)[:3])))]
        p += [box((1.16, 0.38, 0.07), (0, 0, z), m=AL()) for z in (-h / 2, h / 2)]
        p += [jp(s, 0.86, mat("letter_" + t, hexc(t), 0.5, emit=tuple(0.8 * q for q in hexc(t)[:3])), (0, k * 0.18, 0), (P / 2, 0, 0 if k < 0 else P), 0.02, True) for k in (-1, 1)]
        p += [box((0.5, 0.06, 0.06), (-0.75, 0, z), m=AL()) for z in (-h / 3, h / 3)]
        o.append(join(p, n))
    return o


W_ = lambda: KL("e4e4e0", 0.5)

# the street: z in the game from 24 to 196; the cracks are known by the game as well
SCHEUR = [(50, 1.9, 0.0), (71, 2.1, 1.3), (92, 2.0, 2.2), (113, 2.3, 4.0), (133, 2.1, 5.1), (153, 2.3, 0.7), (172, 2.2, 3.1)]


def rand(z0, w, sd, x, s):
    h = w * (0.55 + 0.45 * math.cos(x / 15 * P / 2)) / 2
    return z0 + 0.5 * math.sin(x * 0.5 + sd) + 0.22 * math.sin(x * 1.9 + sd * 2) + s * h


def straat():
    AS, ST_, WT = mat("asfalt9", hexc("9a9a9c"), 0.9, tex="asphalt", uv=0.4), mat("stoep9", hexc("b8b4ac"), 0.9, tex="concrete", uv=0.5), KL("e8e8e4", 0.8)
    r = np.random.default_rng(2)
    p, xs = [], np.linspace(-15, 15, 61)
    zy = lambda x: 0.14 if abs(x) > 7.5 else 0.0
    cols = [(np.linspace(-15, -7.5, 16), 0.14, ST_), (np.linspace(-7.5, 7.5, 31), 0.0, AS), (np.linspace(7.5, 15, 16), 0.14, ST_)]
    bounds = [(None, 24)] + [c for c in SCHEUR] + [(None, 196)]
    for i in range(len(bounds) - 1):
        a, b = bounds[i], bounds[i + 1]
        za = (lambda x: 24.0) if a[0] is None else (lambda x, a=a: rand(*a, x, 1))
        zb = (lambda x: 196.0) if b[0] is None else (lambda x, b=b: rand(*b, x, -1))
        for X, h, m in cols:
            n, k = len(X), 10
            v = [(x, -(za(x) + (zb(x) - za(x)) * j / k), h) for j in range(k + 1) for x in X]
            o = mesh("weg", v, [(j * n + i_, (j + 1) * n + i_, (j + 1) * n + i_ + 1, j * n + i_ + 1)[::-1][::-1] for j in range(k) for i_ in range(n - 1)], m, smooth=False)
            lib.recalc(o)
            if o.data.polygons[0].normal.z < 0:
                o.data.flip_normals()
            boxuv(o)
            p.append(o)
        z0, z1 = za(0) + 0.6, zb(0) - 0.6
        for s in (-1, 1):
            p.append(box((0.22, max(0.5, min(zb(s * 7.5), zb(s * 7)) - max(za(s * 7.5), za(s * 7))), 0.17), (s * 7.45, -(za(s * 7.5) + zb(s * 7.5)) / 2, 0.065), m=BET("c8c4bc")))
        z = z0
        while z + 2 < z1:
            p.append(box((0.14, 2.0, 0.012), (0, -(z + 1), 0.004), m=WT))
            z += 4
    for z, _ in ((38, 0), (120, 0), (186, 0)):
        for k in range(12):
            p.append(box((0.5, 3.4, 0.014), (-6.6 + k * 1.2, -z, 0.005), m=WT))
    for z in (62, 143):
        p.append(place(jp("止まれ", 1.6, WT, (0, 0, 0), (0, 0, 0), 0.012, True), (3.6, -z, 0.006), (0, 0, P), (1, 1.5, 1)))
    # small cracks
    for i in range(40):
        x, z = r.uniform(-7, 7), r.uniform(26, 190)
        pts = [(x, -z, 0.006)]
        a = r.uniform(0, 6)
        for _ in range(6):
            a += r.uniform(-0.8, 0.8)
            x, z = x + 0.6 * math.cos(a), z + 0.6 * math.sin(a)
            pts.append((x, -z, 0.006))
        p.append(tube(pts, r=0.03, seg=3, n=1, m=KL("141414", 1.0), flat=0.2))
    # the cracks: walls of earth, dark below
    AA, DN = mat("aarde9", hexc("8a6a4c"), 0.98, tex="dirt", uv=0.4), KL("0a0806", 1.0)
    for c in SCHEUR:
        for s in (-1, 1):
            v = []
            for j, (d, y) in enumerate(((0, 0), (0.06, -0.35), (-0.1, -1.2), (0.12, -2.6), (0.5, -5.0))):
                v += [(x, -(rand(*c, x, s) - s * d - 0.0 + s * 0.05 * math.sin(x * 3 + j)), y + (zy(x) if j == 0 else 0)) for x in xs]
            n = len(xs)
            o = mesh("wand", v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(4) for i in range(n - 1)], AA, smooth=False)
            o.data.materials[0].use_backface_culling = False
            if (o.data.polygons[0].normal.y > 0) != (s > 0):
                o.data.flip_normals()
            boxuv(o)
            p.append(o)
        p.append(box((30, 4.5, 0.1), (0, -c[0], -5.0), m=DN))
        p += [tube([(-15, -c[0] - 0.1, -1.0 - 0.1 * k), (r.uniform(-3, 3), -c[0] + 0.2, -1.3), (15, -c[0], -0.9)], r=0.09, seg=7, n=6, m=RST() if k else KL("2a5a8a")) for k in range(2)]
    return join(p, "straat")


def winkels():
    o = []
    INT = mat("winkellicht", hexc("fff0d0"), 0.7, emit=(0.55, 0.48, 0.36))
    D = [("winkel1", "ラーメン 太郎", "a8201a", "fff0d8", "e8d8b8"), ("winkel2", "コンビニ 24", "1a6a4a", "ffffff", "e8ece8"), ("winkel3", "さくら書店", "2a4a7a", "fff8e8", "c8b8a0"), ("winkel4", "お寿司 花", "3a2a20", "ffd890", "8a6a4a")]
    for i, (n, s, c, t, w) in enumerate(D):
        r = np.random.default_rng(i)
        p = [box((10, 1.0, 4.6), (0, 0.5, 2.3), m=STU(w)), box((9.6, 0.3, 1.0), (0, -0.12, 3.85), bv=0.02, seg=1, m=mat("gevelbord_" + c, hexc(c), 0.5, emit=tuple(0.2 * q for q in hexc(c)[:3]))), jp(s, 0.72, mat("letter_" + t, hexc(t), 0.5, emit=tuple(0.7 * q for q in hexc(t)[:3])), (0, -0.29, 3.83), depth=0.03)]
        q = Q()
        q.wall(INT, -1.5, 0, 0.5, 6.2, 2.6, 0, 0.015)
        q.wall(INT, 3.4, 0, 0.12, 1.9, 2.9, 0, 0.015)
        for k in range(16):  # goods on the shelves
            q.wall(KL(["c83a2a", "e8b02a", "3a7ab8", "3a9a5a", "f0ece0", "8a4a9a"][int(r.integers(6))], 0.8), -4.3 + (k % 8) * 0.78 + r.uniform(-0.05, 0.05), 0, 0.75 + (k // 8) * 0.95, 0.6, 0.6, 0, 0.03)
        p += q.obs() + [box((0.1, 0.12, 2.8), (x, -0.04, 1.75), m=KL("2a2a2c", 0.5)) for x in (-4.65, -2.6, -0.5, 1.65, 2.4, 3.4, 4.4)] + [box((6.4, 0.14, 0.4), (-1.5, -0.04, 0.3), m=KL("4a4a4c", 0.7))]
        if i in (0, 3):
            for k in range(5):
                p.append(box((1.1, 0.03, 0.75), (-4 + k * 1.15, -0.5, 2.7), m=KL(c, 0.95)))
            p += [lathe([(0.10, 0.02), (0.2, 0.1), (0.24, 0.3), (0.2, 0.52), (0.10, 0.6)], 14, mat("lampion", hexc("e03020"), 0.8, emit=(0.9, 0.12, 0.05)), loc=(x, -0.6, 2.3)) for x in (2.3, 4.6)]
        else:
            for k in range(10):
                p.append(mesh("luifel", [(-5 + k, -1.4, 2.85), (-4 + k, -1.4, 2.85), (-4 + k, 0, 3.3), (-5 + k, 0, 3.3)], [(0, 1, 2, 3), (3, 2, 1, 0)], KL(c if k % 2 else "f0ece4", 0.9), smooth=False))
        o.append(join(p, n))
    # vending machines, pole, traffic light, stone lantern, gate
    p = []
    for k, c in enumerate(("c82a22", "2a5ab0")):
        x = -0.55 + k * 1.1
        p += [box((1.0, 0.75, 1.85), (x, 0, 0.98), bv=0.03, seg=1, m=KL(c, 0.4)), box((0.84, 0.02, 0.95), (x, -0.38, 1.32), m=INT), box((0.6, 0.02, 0.18), (x, -0.385, 0.42), m=KL("1a1a1c"))]
        p += [cyl(0.045, 0.16, (x - 0.33 + (j % 6) * 0.13, -0.40, 1.02 + (j // 6) * 0.28), seg=8, m=KL(["c83a2a", "e8b02a", "3a7ab8", "3a9a5a", "f0ece0"][(j * 7 + k) % 5], 0.3, )) for j in range(18)]
    o.append(join(p, "automaat"))
    p = [cyl(0.17, 10.5, (0, 0, 5.25), seg=12, r2=0.12, m=BET("9a968e")), cyl(0.3, 0.9, (0.4, 0, 7.6), seg=16, bv=0.03, m=KL("a8aaac", 0.5))] + [box((2.4, 0.12, 0.12), (0, 0, z), m=AL()) for z in (9.2, 10.0)] + [cyl(0.05, 0.2, (x, 0, z + 0.16), seg=8, m=KL("f0ece0", 0.2)) for x in (-1.0, -0.4, 0.4, 1.0) for z in (9.2, 10.0)] + [box((0.36, 0.03, 0.9), (0, -0.19, 2.2), m=KL("f0c820"))]
    o.append(join(p, "paal"))
    p = [cyl(0.09, 6.2, (0, 0, 3.1), seg=10, m=AL()), box((4.4, 0.1, 0.1), (-2.2, 0, 5.9), m=AL()), box((1.5, 0.22, 0.46), (-3.6, 0, 5.9), bv=0.04, seg=1, m=KL("e0e0dc"))] + [cyl(0.15, 0.06, (-4.05 + k * 0.45, -0.13, 5.9), "y", seg=16, m=LICHT(c, 2.6 if k == 2 else 0.2)) for k, c in enumerate(("30c080", "e8b020", "ff2a18"))]
    o.append(join(p, "stoplicht"))
    N = NAT("a8a498")
    p = [cyl(0.42, 0.2, (0, 0, 0.1), seg=6, m=N), cyl(0.15, 1.1, (0, 0, 0.75), seg=10, m=N), cyl(0.36, 0.16, (0, 0, 1.36), seg=6, m=N), box((0.42, 0.42, 0.4), (0, 0, 1.64), m=N), box((0.24, 0.44, 0.22), (0, 0, 1.66), m=LICHT("ffc870", 1.4)), lathe([(0.62, 0), (0.5, 0.12), (0.18, 0.3), (0.10, 0.34), (0.12, 0.44), (0.0, 0.56)], 6, N, loc=(0, 0, 1.82))]
    o.append(join(p, "toro"))
    V = KL("d8401e", 0.55)
    p = [cyl(0.42, 8.0, (s * 3.8, 0, 4.0), seg=20, r2=0.36, m=V) for s in (-1, 1)] + [cyl(0.5, 0.6, (s * 3.8, 0, 0.3), seg=20, m=KL("1a1a1a", 0.6)) for s in (-1, 1)] + [box((9.6, 0.42, 0.55), (0, 0, 6.3), m=V), box((0.5, 0.36, 1.1), (0, 0, 7.1), m=V)]
    for k in range(9):
        x = -5.2 + k * 1.3
        z = 7.95 + 0.030 * x * x
        p += [box((1.34, 0.6, 0.5), (x, 0, z), (0, -0.06 * x, 0), m=V), box((1.36, 0.8, 0.2), (x, 0, z + 0.34), (0, -0.06 * x, 0), m=KL("1a1a1a", 0.6))]
    p += [box((0.9, 0.1, 1.2), (0, -0.24, 7.1), m=KL("1a1a1a")), jp("桜神社", 0.32, GOUD9(), (0, -0.32, 7.1), depth=0.02, vert=True)]
    o.append(join(p, "torii"))
    return o


RST = lambda: mat("roest9", hexc("6a4030"), 0.85, 0.4)
GOUD9 = lambda: mat("goud9", hexc("d8a032"), 0.3, 1.0)


def tokiotoren():
    """333 m, red and white"""
    R_, W, p = KL("d8482a", 0.7), KL("f0ece6", 0.7), []
    lv = [(0, 40), (28, 29), (58, 21), (92, 15), (125, 11.5), (150, 10), (175, 7), (205, 5), (235, 3.4), (250, 2.8)]
    for i in range(len(lv) - 1):
        (z0, a), (z1, b) = lv[i], lv[i + 1]
        m, t = (R_ if i % 2 == 0 else W), max(0.5, 2.2 - i * 0.2)
        for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            p.append(tube([(sx * a, sy * a, z0), (sx * b, sy * b, z1)], r=t, seg=4, n=1, m=m, caps=False))
        for k in range(4):
            c = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
            (x0, y0), (x1, y1) = c[k], c[(k + 1) % 4]
            p += [tube([(x0 * a, y0 * a, z0), (x1 * b, y1 * b, z1)], r=t * 0.45, seg=3, n=1, m=m, caps=False), tube([(x1 * a, y1 * a, z0), (x0 * b, y0 * b, z1)], r=t * 0.45, seg=3, n=1, m=m, caps=False), tube([(x0 * b, y0 * b, z1), (x1 * b, y1 * b, z1)], r=t * 0.5, seg=3, n=1, m=m, caps=False)]
    p += [box((28, 28, 9), (0, 0, 146), m=W), box((28.6, 28.6, 3), (0, 0, 147), m=KL("2a3a4a", 0.2)), box((9, 9, 5), (0, 0, 251), m=W)]
    p += [cyl(1.2, 20, (0, 0, 262 + k * 20), seg=6, m=R_ if k % 2 else W, r2=1.0) for k in range(4)]
    return join(p, "tokiotoren")


if __name__ == "__main__":
    reset()
    big = [verd_a(), verd_b(), verd_c()]
    bake_ao(big, dist=2.0, samples=8, strength=0.7)
    a = [dak(), bak()] + eten() + kantoor() + puin() + winkels()
    bake_ao(a, dist=0.6, samples=8, strength=0.75)
    s = straat()
    bake_ao([s], dist=1.2, samples=6, strength=0.7)
    a += big + [s, tokiotoren()]
    for o in a:
        t = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if t > 1800:
            print(o.name, t, flush=True)
    export("r_japan", a)
    if SHOW:
        X = dict(verd_a=(-60, 40, 6), verd_b=(-60, 40, 0), verd_c=(-60, 40, -6), dak=(-60, 40, 10), bak=(0, 0, 0), eettafel=(-5, -3, 0), toog=(-8, 2, 0), lampion=(-4, -5, 2), scherm=(-3.4, 2, 0), bureau=(4.5, -3, 0), stoel9=(6, -3, 0), kopieer=(7.2, -3, 0), kast=(8.4, -3, 0), koeler=(9.4, -3, 0), plafondstuk=(-2, -4, 0.5), puinhoop=(1.4, -5, 0), balk=(8, 0, 1), airco=(3, -5, 0.6), kozijn=(5, -5.4, 1), bord1=(-13, 4, 2), bord2=(-11.4, 4, 2.4), bord3=(-9.8, 4, 1.4), bord4=(-8.2, 4, 5), bord5=(-6.8, 4, 5), winkel1=(-15, 14, 0), winkel2=(-4.5, 14, 0), winkel3=(6, 14, 0), winkel4=(16.5, 14, 0), automaat=(8, 5, 0), paal=(11, 6, 0), stoplicht=(16, 6, 0), toro=(12.5, 3, 0), torii=(22, 24, 0), tokiotoren=(120, 330, 0), straat=(60, 200, 0))
        for n, l in X.items():
            bpy.data.objects[n].location = l
        box((900, 900, 0.02), (0, 0, -6.8), m=mat("zand_", hexc("7a7a7a"), 0.9))
        shot(OUT + "/img/r_japan.png", (1, -17, 6), (0, 4, 1.5), 74, (1700, 850), 12)
        shot(OUT + "/img/r_japan2.png", (-100, 5, 26), (-60, 40, 2), 60, (1200, 700), 12)
