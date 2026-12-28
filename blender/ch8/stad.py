"""Level 10: the town seen from the air. Rows of houses, shops, flats, a church, a crane; every building is
one object with its foot at z = 0 and its front to -y."""
from zbody import *
import spul as sp

P = math.pi
SHOW = bool(os.environ.get("SHOW"))
m_ = sp.m_
RUIT = lambda: mat("ruitdonker", (0.012, 0.017, 0.022), 0.05)
WIT = lambda: mat("kozijnwit", hexc("e4e0d2"), 0.6)
STEEN = lambda c="c8b8a8": mat("steen_" + c, hexc(c), 1.0, tex="z_baksteen", uv=0.5)
PAN = lambda c="b05a3c": mat("pan_" + c, hexc(c), 0.85, tex="z_golf", uv=2.6, bump=1.4)
PLAT = lambda: mat("platdak", hexc("6a6866"), 0.95, tex="concrete", uv=0.3)
STUC = lambda c="d8d0c0": mat("stuc_" + c, hexc(c), 0.9, tex="z_stuc", uv=0.4)
GRIND = lambda c="8a8c8c": mat("beton_" + c, hexc(c), 0.9, tex="concrete", uv=0.3)


class Q:
    """collects flat rectangles per material: windows, doors, bands"""

    def __init__(s):
        s.d = {}

    def add(s, m, V):
        v, f = s.d.setdefault(m.name, ([], [], m))[:2]
        n = len(v)
        v += V
        f.append(tuple(range(n, n + len(V))))

    def wall(s, m, x, y, z, w, h, side, off=0.03):
        """rectangle on a wall. side: 0 front (-y), 1 back (+y), 2 right (+x), 3 left (-x); x = along the wall"""
        a, b = x - w / 2, x + w / 2
        if side == 0:
            s.add(m, [(a, y - off, z), (b, y - off, z), (b, y - off, z + h), (a, y - off, z + h)])
        elif side == 1:
            s.add(m, [(b, y + off, z), (a, y + off, z), (a, y + off, z + h), (b, y + off, z + h)])
        elif side == 2:
            s.add(m, [(y + off, a, z), (y + off, b, z), (y + off, b, z + h), (y + off, a, z + h)])
        else:
            s.add(m, [(y - off, b, z), (y - off, a, z), (y - off, a, z + h), (y - off, b, z + h)])

    def window(s, x, y, z, w, h, side, frame=None):
        s.wall(frame or WIT(), x, y, z, w, h, side, 0.03)
        g = 0.09
        if w > 1.2:
            q = (w - 3 * g) / 2
            for k in (-1, 1):
                s.wall(RUIT(), x + k * (q + g) / 2, y, z + g, q, h - 2 * g, side, 0.05)
        else:
            s.wall(RUIT(), x, y, z + g, w - 2 * g, h - 2 * g, side, 0.05)

    def obs(s):
        out = []
        for v, f, m in s.d.values():
            o = mesh("q", v, f, m, smooth=False)
            boxuv(o)
            out.append(o)
        return out


def dak(L, D, zg, zn, m, ov=0.35, y0=0.0):
    a, sl = [], (zn - zg) / (D / 2)
    w = D / 2 + ov
    x = L / 2 + ov * 0.4
    e = zg - ov * sl
    V = [(-x, y0 - w, e), (x, y0 - w, e), (x, y0, zn), (-x, y0, zn), (-x, y0 + w, e), (x, y0 + w, e)]
    o = mesh("dak", V + [(p[0], p[1], p[2] - 0.18) for p in V], [(0, 1, 2, 3), (3, 2, 5, 4), (6, 9, 8, 7), (9, 10, 11, 8), (0, 6, 7, 1), (5, 11, 10, 4), (1, 7, 8, 2), (2, 8, 11, 5), (3, 9, 6, 0), (4, 10, 9, 3)], m, smooth=False)
    # tiles run from the ridge down
    vv = [(p[0], (abs(p[1] - y0)) * math.hypot(1, sl)) for p in V] * 2
    setuv(o, np.array(vv) * 1.0)
    return [o]


def rij(name, seed, n=7, w=5.4, D=8.4, zg=5.4, zn=8.9):
    """a terrace of family houses with gardens at the back"""
    R = sp.rnd(seed)
    c = ("b89a86", "a88070", "c8bca8")[seed % 3]
    L = n * w
    S_ = STEEN(c)
    p = [box((L, D, zg), (0, 0, zg / 2), m=S_)]
    for s in (-1, 1):
        x = s * L / 2
        p.append(mesh("gevel", [(x, -D / 2, zg - 0.02), (x, D / 2, zg - 0.02), (x, 0, zn)], [(0, 1, 2) if s > 0 else (0, 2, 1)], S_, smooth=False))
    q = Q()
    p += dak(L, D, zg, zn, PAN(("b05a3c", "4a4644", "8a4a34")[seed % 3]))
    for i in range(n):
        x = -L / 2 + (i + 0.5) * w
        f = 1 if i % 2 else -1
        dc = ("1f4a34", "7a1f1a", "2a3f5e", "d8d4c8", "3a2a1e")[int(R.integers(5))]
        q.wall(m_("deur_" + dc, dc, 0.5), x + f * 1.75, -D / 2, 0.05, 1.0, 2.1, 0)
        q.window(x - f * 0.6, -D / 2, 0.75, 2.5, 1.6, 0)
        q.window(x - f * 1.2, -D / 2, 3.3, 1.5, 1.35, 0)
        q.window(x + f * 1.2, -D / 2, 3.3, 1.5, 1.35, 0)
        q.window(x, D / 2, 0.1, 3.0, 2.2, 1)
        q.window(x - 1.2, D / 2, 3.3, 1.5, 1.35, 1)
        q.window(x + 1.2, D / 2, 3.3, 1.5, 1.35, 1)
        if R.random() < 0.8:
            p.append(box((0.7, 0.55, 1.5), (x + w / 2, 0.4, zn + 0.1), m=S_))
        if R.random() < 0.55:  # dormer
            s = -1 if R.random() < 0.5 else 1
            p.append(box((2.4, 2.2, 1.3), (x, s * 2.1, zg + 1.55), m=WIT()))
            p.append(box((2.6, 2.4, 0.10), (x, s * 2.15, zg + 2.24), m=PLAT()))
            q.window(x, s * 3.2, zg + 1.05, 2.1, 1.0, 0 if s < 0 else 1)
        elif R.random() < 0.6:  # solar panels
            sl = (zn - zg) / (D / 2)
            o = box((3.2, 2.2, 0.06), m=m_("zonnepaneel", "0c1424", 0.12, 0.4))
            p.append(place(o, (x, -2.2, zg + 2.0 * sl + 0.12 + 0.1), (math.atan(sl), 0, 0)))
        if i:
            p.append(box((0.08, 7.5, 1.8), (x - w / 2, D / 2 + 3.75, 0.9), m=mat("schutting", hexc("6a4a30"), 0.9, tex="wood", uv=0.6)))
        if R.random() < 0.7:
            z = 2.1
            p.append(box((2.2, 2.6, z), (x + f * 1.4, D / 2 + 6.4, z / 2), m=mat("schutting", hexc("6a4a30"), 0.9, tex="wood", uv=0.6)))
            p.append(box((2.5, 2.9, 0.10), (x + f * 1.4, D / 2 + 6.4, z + 0.05), m=PLAT()))
    return join(p + q.obs(), name)


def grachtenpand(name, seed, n=6):
    """old town houses with all kinds of gables"""
    R = sp.rnd(seed)
    p, q, x = [], Q(), 0.0
    W = [R.uniform(5.2, 7.4) for _ in range(n)]
    x = -sum(W) / 2
    D = 11.0
    for i, w in enumerate(W):
        c = ("8a4a3a", "a86a50", "6a3a30", "d8d0c0", "b8a890", "c8b070")[int(R.integers(6))]
        S_ = STEEN(c) if c not in ("d8d0c0", "c8b070") else STUC(c)
        fl = int(R.integers(3, 5))
        zg = 3.6 + (fl - 1) * 3.0
        cx = x + w / 2
        zn = zg + w * 0.55
        p.append(box((w - 0.02, D, zg), (cx, 0, zg / 2), m=S_))
        o = dak(D, w - 0.05, zg, zn, PAN(("b05a3c", "4a4644")[i % 2]), 0.0)
        p += [place(o[0], (cx, 0, 0), (0, 0, P / 2))]
        g = int(R.integers(3))
        for s in (-1, 1):
            y = s * (D / 2)
            T = [(cx - w / 2, y - s * 0.05, zg - 0.05), (cx + w / 2, y - s * 0.05, zg - 0.05), (cx, y - s * 0.05, zn - 0.05)]
            p.append(mesh("top", T, [(0, 1, 2) if s < 0 else (0, 2, 1)], S_, smooth=False))
            if g == 0:  # stepped
                k = 5
                for j in range(k):
                    ww = w * (1 - j / k)
                    p.append(box((ww, 0.35, zn - zg + 0.6 - (k - 1 - j) * (zn - zg) / k), (cx, y - s * 0.12, zg + (zn - zg + 0.6 - (k - 1 - j) * (zn - zg) / k) / 2), m=S_))
            elif g == 1:  # bell
                p.append(extrude([(w * 0.5 * a, b) for a, b in ((-1, 0), (1, 0), (0.92, 0.18), (0.55, 0.42), (0.42, 0.8), (0.3, 1.0), (0, 1.12), (-0.3, 1.0), (-0.42, 0.8), (-0.55, 0.42), (-0.92, 0.18))], 0.35, S_))
                o = p[-1]
                o.data.transform(Matrix.Translation((cx, y - s * 0.12 + 0.17, zg - 0.05)) @ Matrix.Rotation(P / 2, 4, "X") @ Matrix.Diagonal((1, (zn - zg + 0.5), 1, 1)))
            else:  # cornice
                p.append(box((w, 0.5, 0.9), (cx, y, zg + 0.45), m=S_))
                p.append(box((w + 0.1, 0.8, 0.22), (cx, y - 0, zg + 0.95), m=WIT()))
        k = 3 if w > 6 else 2
        for f in range(fl):
            for j in range(k):
                xx = cx + (j - (k - 1) / 2) * w / (k + 0.15)
                h = 1.9 if f else 2.3
                if f == 0 and j == 0:
                    dc = ("1f4a34", "7a1f1a", "2a3f5e", "101010")[int(R.integers(4))]
                    q.wall(m_("deur_" + dc, dc, 0.5), xx, -D / 2, 0.1, 1.1, 2.6, 0)
                else:
                    q.window(xx, -D / 2, 0.7 + f * 3.1 + (0 if f else 0.1), 1.15, h, 0)
                q.window(xx, D / 2, 0.7 + f * 3.1, 1.15, 1.8, 1)
        p.append(box((0.8, 0.8, 1.4), (cx + w * 0.3, 2.0, zn - 0.6), m=S_))
        x += w
    return join(p + q.obs(), name)


def flat(name="flat", n=9, fl=10, w=6.0, D=11.0):
    """gallery flat from the seventies"""
    L, h = n * w, 2.9
    p = [box((L, D, fl * h + 0.8), (0, 0, (fl * h + 0.8) / 2), m=GRIND("b8b4a8"))]
    q = Q()
    for f in range(fl):
        z = f * h
        p.append(box((L, 1.5, 0.18), (0, -D / 2 - 0.75, z + 0.09), m=GRIND()))
        p.append(box((L, 0.08, 1.0), (0, -D / 2 - 1.46, z + 0.65), m=m_("borst" + str(f % 3), ("c89a3a", "d8d4c8", "7a8a94")[f % 3], 0.7)))
        p.append(box((L, 1.0, 0.16), (0, D / 2 + 0.5, z + 0.08), m=GRIND()))
        for i in range(n):
            x = -L / 2 + (i + 0.5) * w
            q.wall(m_("deur_7a1f1a", "7a1f1a", 0.5), x - 1.8, -D / 2, z + 0.2, 1.0, 2.1, 0)
            q.window(x + 0.7, -D / 2, z + 1.0, 2.9, 1.4, 0)
            q.window(x, D / 2, z + 0.35, 4.8, 2.1, 1)
            if f % 2 == 0:
                p.append(box((0.1, 1.5, h * 2 - 0.2), (x - w / 2, -D / 2 - 0.75, z + h), m=GRIND()))
    for s, x in ((-1, -L / 2), (1, L / 2)):
        p.append(box((3.4, D * 0.6, fl * h + 3.6), (x + s * 1.7, 0, (fl * h + 3.6) / 2), m=GRIND("7a7c7c")))
        for f in range(fl):
            q.window(0, x + s * 3.4, f * h + 1.0, 1.4, 1.2, 2 if s > 0 else 3)
    p.append(box((L + 0.6, D + 0.6, 0.5), (0, 0, fl * h + 0.9), m=PLAT()))
    for i in range(4):
        p.append(box((2.2, 2.2, 1.6), (-L / 3 + i * L / 4.4, 1, fl * h + 1.9), m=GRIND("7a7c7c")))
    return join(p + q.obs(), name)


def kantoor(name="kantoor", fl=13, W=22.0):
    p = [box((W, W, fl * 3.4), (0, 0, fl * 1.7), m=mat("spiegelglas", hexc("5a7a8c"), 0.06, 0.55))]
    for f in range(fl + 1):
        p.append(box((W + 0.3, W + 0.3, 0.55), (0, 0, f * 3.4 + 0.2), m=GRIND("c8c8c4")))
    for i in range(9):
        x = -W / 2 + i * W / 8
        for s in (-1, 1):
            p += [box((0.22, 0.22, fl * 3.4), (x, s * (W / 2 + 0.05), fl * 1.7), m=GRIND("c8c8c4")), box((0.22, 0.22, fl * 3.4), (s * (W / 2 + 0.05), x, fl * 1.7), m=GRIND("c8c8c4"))]
    p += [box((9, 7, 3), (2, 2, fl * 3.4 + 1.8), m=GRIND("7a7c7c")), cyl(0.12, 9, (6, 6, fl * 3.4 + 5), seg=8, m=m_("mast", "c8302a", 0.5))]
    t = text("GEMEENTEBANK", 2.2, 0.3, m_("letters", "e8e4d8", 0.5, 0, emit=(0.7, 0.68, 0.6, 0.6)), (0, -W / 2 - 0.4, fl * 3.4 - 3.0), (P / 2, 0, 0))
    return join(p + [t], name)


def winkels(name="winkels", n=6, w=7.5, D=16.0):
    L = n * w
    p = [box((L, D, 4.6), (0, 0, 2.3), m=STUC("cfc8ba")), box((L * 0.98, D * 0.6, 3.2), (0, 1.5, 6.1), m=STEEN("a88070")), box((L + 0.3, D + 0.3, 0.3), (0, 0, 4.7), m=PLAT()), box((L, D * 0.62, 0.3), (0, 1.5, 7.8), m=PLAT())]
    q = Q()
    N = ("BAKKER", "SLAGER", "KAPPER", "BOEKEN", "FIETSEN", "BLOEMEN")
    C = ("a8321c", "2a5a8a", "1f6a44", "c8a020", "7a3a6a", "3a3f44")
    for i in range(n):
        x = -L / 2 + (i + 0.5) * w
        q.wall(RUIT(), x - 0.7, -D / 2, 0.4, w - 2.6, 2.6, 0, 0.04)
        q.wall(m_("deur_101010", "101010", 0.4), x + w / 2 - 1.1, -D / 2, 0.05, 1.3, 2.7, 0, 0.04)
        B = m_("luifel" + str(i % 6), C[i % 6], 0.7)
        a = box((w - 0.5, 1.9, 0.08), m=B)
        p.append(place(a, (x, -D / 2 - 0.85, 3.2), (0.28, 0, 0)))
        p.append(box((w - 0.3, 0.16, 0.8), (x, -D / 2 - 0.08, 4.05), m=B))
        p.append(text(N[i % 6], 0.55, 0.05, WIT(), (x, -D / 2 - 0.20, 3.86), (P / 2, 0, 0)))
        for k in (-1, 1):
            q.window(x + k * 1.7, 1.5 - D * 0.3, 5.2, 1.6, 1.7, 0)
            q.window(x + k * 1.7, 1.5 + D * 0.3, 5.2, 1.6, 1.7, 1)
        p.append(box((1.6, 1.6, 1.0), (x, -5.0, 5.2), m=GRIND("7a7c7c")))
    return join(p + q.obs(), name)


def kerk():
    S_, D_ = STEEN("8a5a48"), PAN("4a4644")
    LG = m_("leisteen", "3a4448", 0.6)
    p = [box((13, 30, 11), (0, 8, 5.5), m=S_)]
    o = dak(30, 13, 11, 20, D_, 0.4)
    p.append(place(o[0], (0, 8, 0), (0, 0, P / 2)))
    p.append(mesh("g", [(-6.5, 23, 11), (6.5, 23, 11), (0, 23, 20)], [(0, 2, 1)], S_, smooth=False))
    p.append(mesh("g", [(-6.5, -7, 11), (6.5, -7, 11), (0, -7, 20)], [(0, 1, 2)], S_, smooth=False))
    p.append(box((9, 9, 27), (0, -10, 13.5), m=S_))
    for z in (9, 18, 26.6):
        p.append(box((9.5, 9.5, 0.5), (0, -10, z), m=GRIND("c8c0ae")))
    p.append(lathe([(0.0, 26), (6.5, 0), (6.2, -0.4)][::-1], 8, LG, loc=(0, -10, 27.2), rot=(0, 0, P / 8), angle=20))
    for s in (-1, 1):
        for t in (-1, 1):
            p.append(lathe([(1.1, 0), (0, 5.5)], 6, LG, loc=(s * 4.0, -10 + t * 4.0, 26.8)))
    p += [cyl(0.10, 3.0, (0, -10, 54), seg=6, m=m_("goud", "c89a30", 0.3, 0.9)), box((1.4, 0.1, 0.14), (0, -10, 54.4), m=m_("goud", "c89a30", 0.3, 0.9)), sphere(0.35, (0, -10, 53), seg=10, rings=6, m=m_("goud", "c89a30", 0.3, 0.9))]
    q = Q()
    GL = m_("glasinlood", "14202c", 0.15)
    for i in range(5):
        y = -2.5 + i * 5.5
        for s in (0, 1):
            p.append(box((0.9, 1.0, 9.5), ((-1, 1)[s] * 6.8, y - 2.7, 4.75), m=S_))
            V = [(-0.9, 0), (0.9, 0), (0.9, 4.4), (0.5, 5.5), (0, 6.1), (-0.5, 5.5), (-0.9, 4.4)]
            X = (-1, 1)[s] * 6.55
            q.add(GL, [(X, y + (a if s else -a), 3 + b) for a, b in V])
    for d, (cx, cy) in enumerate(((0, -14.55), (0, -5.45), (4.55, -10), (-4.55, -10))):
        for z, r, m in ((20.5, 1.7, m_("wijzerplaat2", "0c1420", 0.5)),):
            c = cyl(r, 0.10, (0, 0, 0), "y", seg=24, m=m)
            g = [c, box((0.14, 0.16, 1.2), (0, 0, 0.5), m=m_("goud", "c89a30", 0.3, 0.9)), box((0.8, 0.16, 0.14), (0.35, 0, 0), m=m_("goud", "c89a30", 0.3, 0.9))] + [box((0.10, 0.14, 0.26), (1.4 * math.sin(k * P / 6), 0, 1.4 * math.cos(k * P / 6)), (0, k * P / 6, 0), m=m_("goud", "c89a30", 0.3, 0.9)) for k in range(12)]
            p.append(place(join(g), (cx, cy, z), (0, 0, (0, P, P / 2, -P / 2)[d])))
    q.wall(m_("deur_3a2a1e", "3a2a1e", 0.6), 0, -14.5, 0, 2.6, 4.4, 0)
    V = [(-0.9, 0), (0.9, 0), (0.9, 3), (0, 4.2), (-0.9, 3)]
    for x in (-2.2, 2.2):
        q.add(GL, [(x + a * 0.8, -14.55, 11 + b) for a, b in V])
    return join(p + q.obs(), "kerk")


def stadhuis():
    S_, W = STUC("d8cdb0"), GRIND("c8c0ae")
    p, q = [box((34, 15, 13), (0, 0, 6.5), m=S_), box((35, 16, 0.6), (0, 0, 13.2), m=W), box((35, 16, 0.4), (0, 0, 5.0), m=W)], Q()
    o = dak(34, 15, 13.4, 18.5, PAN("4a4644"), 0.3)
    p += o
    for i in range(6):
        x = -5.5 + i * 2.2
        p.append(lathe([(0.55, 0), (0.55, 0.3), (0.42, 0.4), (0.36, 8.2), (0.5, 8.4), (0.5, 8.7)], 14, W, loc=(x, -9.6, 1.0)))
    p += [box((13.5, 4.4, 1.0), (0, -9.4, 0.5), m=W), box((14.5, 5.5, 0.5), (0, -9.6, 0.25), m=W), box((13.4, 3.6, 0.9), (0, -9.2, 10.1), m=W)]
    p.append(extrude([(-6.9, 0), (6.9, 0), (0, 2.8)], 3.6, W))
    p[-1].data.transform(Matrix.Translation((0, -7.4, 10.5)) @ Matrix.Rotation(P / 2, 4, "X"))
    p += [cyl(2.6, 5, (0, 0, 20.0), seg=20, m=S_), sphere(2.8, (0, 0, 22.6), (1, 1, 0.9), seg=20, rings=12, m=m_("koper", "5a9a84", 0.5)), cyl(0.10, 5, (0, 0, 27), seg=6, m=WIT())]
    for i in range(8):
        x = -14.8 + i * 4.23
        for f, (z, h) in enumerate(((1.4, 2.6), (6.0, 4.2))):
            for s in (0, 1):
                q.window(x, (-1, 1)[s] * 7.5, z, 1.7, h, s)
    p.append(text("STADHUIS", 1.0, 0.1, m_("goud", "c89a30", 0.3, 0.9), (0, -11.05, 9.75), (P / 2, 0, 0)))
    return join(p + q.obs(), "stadhuis")


def kraan():
    """tower crane on a building site, origin at its foot, jib to +x"""
    Y = m_("kraangeel", "d8a01c", 0.5)
    p = [box((5, 5, 1.0), (0, 0, 0.5), m=GRIND())]
    def vak(a, b, w, n):
        a, b = np.array(a, float), np.array(b, float)
        d = b - a
        u = np.array((0, 1, 0)) if abs(d[1]) < 1e-6 else np.array((1, 0, 0))
        v = np.cross(d / np.linalg.norm(d), u)
        C = [(s * u + t * v) * w / 2 for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for c in C:
            p.append(tube([a + c, b + c], r=0.10, seg=4, n=1, m=Y, sm=False, caps=False))
        for i in range(n):
            for j in range(4):
                q0, q1 = a + d * i / n + C[j], a + d * (i + 1) / n + C[(j + 1) % 4]
                p.append(tube([q0, q1], r=0.05, seg=3, n=1, m=Y, sm=False, caps=False))
    vak((0, 0, 1), (0, 0, 44), 1.8, 16)
    vak((-11, 0, 45), (36, 0, 45), 1.3, 20)
    p += [box((2, 2, 2.4), (1.6, -1.6, 43.4), m=WIT()), box((1.7, 0.05, 1.3), (1.6, -2.62, 43.6), m=RUIT()), box((3.5, 1.6, 2.4), (-9.5, 0, 43.6), m=GRIND()), tube([(0, 0, 45), (0, 0, 51)], r=0.2, seg=6, n=1, m=Y), tube([(0, 0, 51), (30, 0, 45.6)], r=0.05, seg=4, n=1, m=Y), tube([(0, 0, 51), (-10, 0, 45.6)], r=0.05, seg=4, n=1, m=Y), tube([(24, 0, 44.4), (24, 0, 22)], r=0.03, seg=4, n=1, m=sp.ZW()), box((3.4, 1.0, 1.0), (24, 0, 21.5), m=GRIND())]
    return join(p, "kraan")


def autolaag():
    B, G_, Z = m_("autolak", "ffffff", 0.3, 0.2), RUIT(), sp.ZW()
    p = [box((1.76, 4.2, 0.62), (0, 0, 0.62), bv=0.08, seg=1, m=B), box((1.55, 2.3, 0.52), (0, -0.2, 1.16), bv=0.10, seg=1, m=G_), box((1.45, 1.7, 0.06), (0, -0.2, 1.44), m=B)]
    return join(p + [cyl(0.32, 0.22, (s * 0.80, y, 0.32), "x", seg=10, m=Z) for s in (-1, 1) for y in (-1.35, 1.35)], "autolaag")


def lantaarn():
    return join([cyl(0.09, 6.5, (0, 0, 3.25), seg=6, r2=0.06, m=sp.GRIJS()), box((0.10, 1.4, 0.08), (0, -0.65, 6.5), m=sp.GRIJS()), box((0.22, 0.6, 0.12), (0, -1.2, 6.48), m=WIT())], "lantaarn")


def doel():
    W = WIT()
    return join([tube([(-3.66, 0, 0), (-3.66, 0, 2.44), (3.66, 0, 2.44), (3.66, 0, 0)], r=0.07, seg=6, n=1, m=W, sm=False)] + [tube([(s * 3.66, 0, 2.44), (s * 3.66, 1.6, 0)], r=0.03, seg=4, n=1, m=W) for s in (-1, 1)], "doel")


def tribune():
    p = [box((40, 1.0, 0.45), (0, i * 1.0, 0.225 + i * 0.45), m=GRIND()) for i in range(8)]
    p += [box((40, 0.45, 0.06), (0, i * 1.0 + 0.1, 0.62 + i * 0.45), m=m_("stoelrood", "b02a20", 0.6)) for i in range(8)]
    p += [box((42, 9.5, 0.2), (0, 3.6, 8.2), (0.10, 0, 0), m=mat("golfdak", hexc("b8b2a8"), 0.9, tex="z_golf", uv=0.66, bump=1.4))] + [cyl(0.14, 8, (x, 7.6, 4.0), seg=8, m=sp.GRIJS()) for x in (-20, -10, 0, 10, 20)]
    return join(p, "tribune")


def fontein():
    S_ = GRIND("c8c0ae")
    return join([lathe([(4.2, 0), (4.3, 0.1), (4.3, 0.7), (4.0, 0.75), (3.9, 0.3), (0, 0.3)], 32, S_), lathe([(0.7, 0.3), (0.5, 0.6), (0.35, 2.0), (1.6, 2.4), (1.7, 2.6), (1.5, 2.6), (0.3, 2.45), (0.25, 3.4), (0.8, 3.7), (0.7, 3.8), (0, 3.7)], 24, S_), cyl(3.95, 0.02, (0, 0, 0.55), seg=32, m=m_("fonteinwater", "2a5a64", 0.05))], "fontein")


def brug():
    """road bridge over the canal, along y"""
    p = [box((12, 34, 0.5), (0, 0, 0.0), m=GRIND()), box((9, 34, 0.04), (0, 0, 0.27), m=mat("wegdek", hexc("4a4a4c"), 0.9, tex="asphalt", uv=0.4))]
    for s in (-1, 1):
        p += [box((0.3, 34, 0.9), (s * 5.9, 0, 0.7), m=STEEN("8a5a48")), box((0.45, 34, 0.12), (s * 5.9, 0, 1.2), m=GRIND("c8c0ae"))]
    for y in (-9, 0, 9):
        p.append(box((11, 1.2, 4), (0, y, -2.2), m=STEEN("8a5a48")))
    return join(p, "brug")


if __name__ == "__main__":
    reset()
    a = [rij("rij1", 0), rij("rij2", 1), rij("rij3", 2), grachtenpand("pand1", 3), grachtenpand("pand2", 8), flat(), kantoor(), winkels(), kerk(), stadhuis(), kraan(), autolaag(), lantaarn(), doel(), tribune(), fontein(), brug()]
    for o in a:
        o["name"] = o.name
        print(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons), flush=True)
    bake_ao([o for o in a if o.name not in ("lantaarn", "doel", "kraan")], dist=2.4, samples=16, strength=0.85, ground=0.0)
    export("z_stad", a)
    if SHOW:
        X = [(-50, 0), (-50, 24), (-50, 48), (-6, 0), (-6, 26), (0, 60), (55, 58), (42, 24), (42, -26), (80, 10), (-40, 80), (10, -20), (12, -16), (16, -26), (-50, -30), (-14, -26), (20, 0)]
        for o, (x, y) in zip(a, X):
            o.location = (x, y, 0)
        box((400, 400, 0.02), (0, 50, -0.02), m=mat("grond", hexc("5a6a48"), 0.9))
        shot(f"{OUT}/img/stad.png", (-10, -75, 48), (0, 15, 2), 62, (1500, 800), 20)
