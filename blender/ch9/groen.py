"""Plants for the world tour: cypress, umbrella pine, vines, palm, acacia, jungle giants, ferns, banana,
gum tree, reeds, maize, blossom. Same way as flora.py: leaves are modelled, photographed on cards, hung on branches."""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
import flora as F
from flora import *

P = math.pi
IMG = []


def fin(o, nm, w, h, res, size):
    """take the picture of a card"""
    photo(f"{D}/{nm}.png", o, w, h, res, spp=40)
    IMG.append((nm, size))
    for x in o:
        bpy.data.objects.remove(x, do_unlink=True)


def twig(nm, cols, L=(0.07, 0.115), W=(0.3, 0.42), per=3, stems=9, hang=0.0, res=512, stem="4a3a28"):
    """a twig full of leaves, one metre across"""
    M, st = vmat("blad_" + nm), mat("st_" + nm, hexc(stem), 0.9)
    parts, cc, out = [], [], []
    for k in range(stems):
        a = (k - (stems - 1) / 2) * 3.0 / stems + R.normal(0, 0.06)
        l = 0.62 + 0.32 * math.cos(a) + R.uniform(-0.08, 0.05)
        p0 = np.array((0, -0.46 + 0.04 * abs(k - stems / 2), 0))
        p1 = p0 + np.array((math.sin(a) * l * 0.62, math.cos(a) * l * 0.95, R.uniform(-0.05, 0.1)))
        q = spline([p0, (p0 + p1) / 2 + (R.normal(0, 0.03), 0, 0.04), p1], 9)
        out.append(tube(q, r=[0.008, 0.002], seg=5, m=st, sm=False))
        for i in range(3, len(q)):
            for _ in range(per):
                V, Fc = leaf(R.uniform(*L), R.uniform(*W))
                t = q[min(i + 1, len(q) - 1)] - q[i - 1]
                yaw = math.atan2(-t[0], t[1]) + R.choice([-1, 1]) * R.uniform(0.3, 1.3)
                if hang:
                    yaw = yaw * (1 - hang) + (P + R.normal(0, 0.5)) * hang
                parts.append((V @ rotm(R.normal(-0.15, 0.45), R.normal(0, 0.5), yaw).T + q[i] + (0, 0, R.uniform(-0.05, 0.08)), Fc))
                f = R.random()
                cc.append(np.array(hexc(cols[0])) * (1 - f) + np.array(hexc(cols[1])) * f)
    fin([collect(parts, M, "tw", cc)] + out, nm, 1, 1, (res, res), 512)


def veer(nm, cols, n=46, wide=0.46, drop=0.10, lw=0.020, droop=0.25):
    """a feathered frond, 1 wide x 2 long: palm or fern"""
    M, st = vmat("blad_" + nm), mat("st_" + nm, hexc(cols[0]), 0.8)
    main = spline([(0, -0.98, 0), (0.01, 0, 0.03), (0, 0.95, 0)], 24)
    parts, cc = [], []
    for i in range(n):
        t = i / (n - 1)
        if t < 0.10:
            continue
        p = np.array([np.interp(t, np.linspace(0, 1, len(main)), main[:, k]) for k in range(3)])
        for s in (-1, 1):
            L = wide * (math.sin(P * min(1, t * 0.86 + 0.12)) ** 0.6 + 0.04) * R.uniform(0.9, 1.06)
            w = lw * R.uniform(0.8, 1.15)
            V = np.array([(-w * 0.5, 0, 0), (w * 0.5, 0, 0), (-w, L * 0.4, 0.01), (w, L * 0.4, 0.01), (-w * 0.6, L * 0.8, -0.02), (w * 0.6, L * 0.8, -0.02), (0, L, -0.05)])
            a = 1.15 - 0.55 * t + R.normal(0, 0.05)
            parts.append((V @ rotm(R.normal(0, 0.1), R.normal(0.2, 0.2), -s * a).T + p, [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 6)]))
            f = R.random()
            cc.append(np.array(hexc(cols[0])) * (1 - f) + np.array(hexc(cols[1])) * f)
    fin([collect(parts, M, "vr", cc), tube(main, r=[0.013, 0.003], seg=6, m=st, sm=False)], nm, 1, 2, (384, 768), 384)


def kaart(nm):
    return vmat("k_" + nm, img=f"{D}/{nm}.png", leaf=1, img_=nm)


BAST = lambda c="8a7a68", uv=0.8: mat("schors_" + c, hexc(c), 0.95, tex="bark", uv=uv)


def boom(name, card, H, crown, cz, n, trunk, seed, size, bast="8a7a68", limbs=11, lean=0.0, low=0.42, flat=False, root=0.0):
    """leafy tree with a free crown shape"""
    r = np.random.default_rng(seed)
    BK, LF = BAST(bast), kaart(card)
    c = np.array((lean, 0, cz))
    tr = [tube([(0, 0, -0.3), (0.05, 0.02, H * 0.12), (lean * 0.4, 0.05, cz * 0.6), (lean * 1.05, 0.1, cz + crown[2] * 0.4)], r=[trunk * 1.6, trunk, trunk * 0.8, trunk * 0.2], seg=10, n=5, m=BK)]
    for i in range(int(root)):
        a = i * 2 * P / int(root) + r.uniform(-0.3, 0.3)
        d = np.array((math.cos(a), math.sin(a), 0))
        k = trunk
        v = [d * k * 0.5 + (0, 0, k * 6), d * k * 1.2 + (0, 0, k * 3), d * k * 4.2 + (0, 0, -0.1), d * 0 + (0, 0, -0.1)]
        s = np.array((-d[1], d[0], 0)) * k * 0.16
        vv = [q + s for q in v] + [q - s for q in v]
        o = mesh("wortel", vv, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2)], BK, smooth=False)
        boxuv(o)
        tr.append(o)
    for i in range(limbs):
        a = i * 2.4 + r.uniform(-0.3, 0.3)
        z0 = cz * (low + 0.045 * i)
        p0 = np.array((lean * 0.4 * z0 / cz, 0.04, z0))
        p2 = c + np.array((math.cos(a) * crown[0], math.sin(a) * crown[1], r.uniform(-0.3, 0.4) * crown[2])) * r.uniform(0.6, 0.85)
        p1 = (p0 + p2) / 2 + (0, 0, -0.08 * H if flat else 0.1)
        tr.append(tube([p0, p1, p2], r=[trunk * 0.45, trunk * 0.24, 0.015], seg=6, n=3, m=BK))
    items = []
    for i in range(n):
        d = r.normal(size=3)
        d /= np.linalg.norm(d)
        if d[2] < -0.5:
            d[2] *= -0.6
        lump = 0.80 + 0.26 * math.sin(d[0] * 5 + seed) * math.cos(d[1] * 5 + d[2] * 4 + seed)
        q = c + d * np.array(crown) * lump * r.uniform(0.55, 1.0) ** 0.6
        yaw = math.atan2(-d[0], d[1]) + r.normal(0, 0.7)
        M = rotm(r.normal(0.55, 0.5) + d[2] * 0.5, r.normal(0, 0.6), yaw)
        s = size * r.uniform(0.75, 1.2)
        items.append((q, M, s, s))

    def sh(p):
        k = np.linalg.norm((p - c) / np.array(crown))
        return np.clip(0.30 + 0.55 * k + 0.22 * (p[2] - c[2]) / crown[2], 0.22, 1.12)

    return join(tr + [cardset("lv", LF, items, c - (0, 0, crown[2] * 0.5), sh)], name)


def cipres(name="cipres", H=11.0, rad=0.95, seed=2):
    r = np.random.default_rng(seed)
    tr = [tube([(0, 0, -0.3), (0, 0, H * 0.9)], r=[0.16, 0.02], seg=8, n=3, m=BAST())]
    items = []
    for i in range(190):
        t = (i / 190) ** 0.9
        a = i * 2.4
        z = 0.5 + (H - 1.3) * t
        R_ = rad * math.sin(P * min(1, t * 0.86 + 0.14)) ** 0.55 * r.uniform(0.75, 0.95)
        M = rotm(0, 0, a - P / 2) @ rotm(1.28 + r.normal(0, 0.08), r.normal(0, 0.3), 0)
        items.append((np.array((math.cos(a) * R_ * 0.7, math.sin(a) * R_ * 0.7, z)), M, 0.8, 1.35))
    sh = lambda p: np.clip(0.35 + 0.62 * math.hypot(p[0], p[1]) / rad, 0.3, 1.0)
    return join(tr + [cardset("cp", kaart("cipreskaart"), items, np.array((0, 0, H * 0.4)), sh)], name)


def palm(name="palm1", H=7.5, lean=0.9, n=24, L=3.0, seed=1):
    r = np.random.default_rng(seed)
    q = spline([(0, 0, -0.2), (lean * 0.25, 0, H * 0.4), (lean, 0, H)], 9)
    rad = [0.24] + [0.15 + 0.012 * (i % 2) for i in range(len(q) - 1)]
    tr = [tube(q, r=rad, seg=10, n=1, m=BAST("9a8468", 1.4))]
    top = np.array((lean, 0, H))
    items = []
    v, f, uv, nn, cc = [], [], [], [], []
    for i in range(n):
        a = i * 2.4 + r.uniform(-0.2, 0.2)
        el = 1.15 - 1.55 * (i / n) + r.normal(0, 0.08)
        d = np.array((math.cos(a), math.sin(a), 0))
        s = np.array((-d[1], d[0], 0))
        p, k0 = top.copy(), len(v)
        ln = L * r.uniform(0.85, 1.1)
        for j in range(6):
            t = j / 5
            e = el - 1.35 * t**1.3
            for x in (-1, 0, 1):
                w = ln * 0.24
                v.append(p + s * x * w - np.array((0, 0, abs(x) * w * 0.42)))
                uv.append((0.5 + x * 0.5, t))
                nn.append(d * math.sin(e) * -0.5 + np.array((0, 0, 1.0)) + s * x * 0.4)
                cc.append((0.62 + 0.4 * t) * (1.0 if el > -0.1 else 0.78))
            p = p + (d * math.cos(e) + np.array((0, 0, math.sin(e)))) * ln / 5
        for j in range(5):
            for x in range(2):
                b = k0 + j * 3 + x
                f.append((b, b + 1, b + 4, b + 3))
    ob = mesh("fr", v, f, kaart("palmkaart"), uv=uv, col=np.array(cc)[:, None].repeat(3, 1))
    custom_normals(ob, np.array(nn))
    nuts = [sphere(0.12, top + (math.cos(i * 1.3) * 0.2, math.sin(i * 1.3) * 0.2, -0.22), seg=8, rings=6, m=mat("kokos", hexc("6a5a28"), 0.8)) for i in range(5)]
    return join(tr + nuts + [ob], name)


def varen(name, n=11, L=1.1, seed=3, card="varenkaart"):
    r = np.random.default_rng(seed)
    items = []
    v, f, uv, nn, cc = [], [], [], [], []
    for i in range(n):
        a, el = i * 2 * P / n + r.uniform(-0.25, 0.25), r.uniform(0.75, 1.25)
        d = np.array((math.cos(a), math.sin(a), 0))
        s = np.array((-d[1], d[0], 0))
        p, k0, ln = np.array((0, 0, 0.02)), len(v), L * r.uniform(0.75, 1.1)
        for j in range(5):
            t = j / 4
            e = el - 1.5 * t
            for x in (-1, 1):
                v.append(p + s * x * ln * 0.25)
                uv.append((0.5 + x * 0.5, t))
                nn.append(np.array((0, 0, 1)) + d * 0.3)
                cc.append(0.4 + 0.6 * t)
            p = p + (d * math.cos(e) + np.array((0, 0, math.sin(e)))) * ln / 4
        for j in range(4):
            b = k0 + j * 2
            f.append((b, b + 1, b + 3, b + 2))
    o = mesh(name, v, f, kaart(card), uv=uv, col=np.array(cc)[:, None].repeat(3, 1))
    custom_normals(o, np.array(nn))
    return o


def banaan(name="banaan", n=9, H=1.5, L=1.9, seed=5, cols=("3f7a24", "7fb03c")):
    """big smooth leaves on stalks"""
    r = np.random.default_rng(seed)
    M = vmat("spriet", 0.55)
    parts, cc = [], []
    for i in range(n):
        a, el = i * 2.4, r.uniform(0.9, 1.35)
        d = np.array((math.cos(a), math.sin(a), 0))
        s = np.array((-d[1], d[0], 0))
        p = np.array((0, 0, H * r.uniform(0.3, 1.0))) + d * 0.08
        ln = L * r.uniform(0.7, 1.1)
        v, f = [], []
        for j in range(8):
            t = j / 7
            e = el - 1.9 * t**1.4
            w = 0.03 + 0.30 * math.sin(P * min(1, max(0, t * 1.06 - 0.06))) ** 0.6 * (ln / 1.9)
            for x in (-1, 0, 1):
                v.append(p + s * x * w + np.array((0, 0, abs(x) * w * 0.35)))
            p = p + (d * math.cos(e) + np.array((0, 0, math.sin(e)))) * ln / 7
        for j in range(7):
            for x in range(2):
                b = j * 3 + x
                f.append((b, b + 1, b + 4, b + 3))
        parts.append((np.array(v), f))
        k = r.random()
        base = np.array(hexc(cols[0])) * (1 - k) + np.array(hexc(cols[1])) * k
        cc.append(np.array([base * (0.55 + 0.55 * (q // 3) / 7) * (1.25 if q % 3 == 1 else 1) for q in range(24)]))
    o = collect(parts, M, name, cc)
    custom_normals(o, getco(o) * (0.4, 0.4, 0) + (0, 0, 1.0))
    boxuv(o)
    st = cyl(0.09, H, (0, 0, H / 2), seg=8, r2=0.05, m=mat("stam_groen", hexc("6a7a3a"), 0.8))
    return join([o, st], name)


def wijn(name="wijn", W=6.0):
    """a piece of a row of vines"""
    r = np.random.default_rng(4)
    H_ = mat("paal", hexc("8a7458"), 0.95, tex="wood", uv=1.2)
    p = [cyl(0.05, 1.7, (x, 0, 0.8), seg=6, m=H_) for x in (-W / 2, 0)]
    p += [tube([(x, 0, 0), (x + 0.05, 0.03, 0.4), (x - 0.03, 0, 0.85)], r=0.035, seg=5, n=2, m=BAST("6a5544")) for x in np.arange(-W / 2 + 0.6, W / 2, 1.2)]
    items = []
    for i in range(62):
        q = np.array((r.uniform(-W / 2, W / 2), r.normal(0, 0.16), r.uniform(0.75, 1.65)))
        s = r.uniform(0.55, 0.85)
        items.append((q, rotm(r.normal(0.9, 0.5), r.normal(0, 0.6), r.choice([0, P]) + r.normal(0, 0.5)), s, s))
    c = cardset("wl", kaart("wijnkaart"), items, np.array((0, 0, 0.4)), lambda q: np.clip(0.4 + 0.5 * (q[2] - 0.6), 0.3, 1.0))
    G_ = mat("druif", hexc("3a1840"), 0.4)
    for i in range(9):
        x, y, z = r.uniform(-W / 2, W / 2), r.choice([-1, 1]) * 0.18, r.uniform(0.75, 1.1)
        p += [sphere(0.05 - 0.006 * j, (x, y, z - j * 0.05), seg=6, rings=4, m=G_) for j in range(4)]
    return join(p + [c], name)


def mais(name="mais", n=7, seed=6):
    """a clump of maize"""
    r = np.random.default_rng(seed)
    M = vmat("spriet", 0.7)
    parts, cc = [], []
    for i in range(n):
        x, y, H = (i % 3 - 1) * 0.34 + r.normal(0, 0.06), (i // 3 - 1) * 0.42 + r.normal(0, 0.06), r.uniform(1.9, 2.4)
        o = np.array((x, y, 0))
        w = 0.014
        V = np.array([(-w, 0, 0), (w, 0, 0), (0, w, 0), (-w * 0.5, 0, H), (w * 0.5, 0, H), (0, w * 0.5, H)]) + o
        parts.append((V, [(0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)]))
        cc.append(np.array(hexc("7a8a3a")) * np.array([0.5, 0.5, 0.5, 1, 1, 1])[:, None])
        for j in range(8):
            a, z = j * 2.6 + i, 0.35 + j * 0.21
            d, L_ = np.array((math.cos(a), math.sin(a), 0)), r.uniform(0.6, 0.85)
            s = np.array((-d[1], d[0], 0))
            p, v, f = o + (0, 0, z), [], []
            for k in range(5):
                t = k / 4
                e = 1.0 - 2.1 * t
                ww = 0.036 * (1 - t) ** 0.6 * (1 if k else 0.5)
                v += [p - s * ww, p + s * ww]
                p = p + (d * math.cos(e) + np.array((0, 0, math.sin(e)))) * L_ / 4
                if k:
                    b = k * 2 - 2
                    f.append((b, b + 1, b + 3, b + 2))
            parts.append((np.array(v), f))
            g = r.random()
            c = np.array(hexc("4f7426")) * (1 - g) + np.array(hexc("93a64a")) * g
            cc.append(np.array([c * (0.55 + 0.6 * (q // 2) / 4) * (0.6 + 0.4 * j / 7) for q in range(10)]))
        for j in range(5):  # tassel
            a = j * 1.26
            tip = o + (math.cos(a) * 0.12, math.sin(a) * 0.12, H + 0.22)
            parts.append((np.array([o + (-0.008, 0, H - 0.02), o + (0.008, 0, H - 0.02), tip]), [(0, 1, 2)]))
            cc.append(np.array(hexc("c8a860")))
        z = r.uniform(0.9, 1.2)
        V = np.array([(0.03 + 0.03 * math.cos(q * P / 2), 0.03 * math.sin(q * P / 2), z + zz) for zz in (0, 0.2) for q in range(4)]) + o
        parts.append((V, [(q, (q + 1) % 4, (q + 1) % 4 + 4, q + 4) for q in range(4)] + [(4, 5, 6, 7)]))
        cc.append(np.array(hexc("b8b04a")))
    ob = collect(parts, M, name, cc)
    custom_normals(ob, getco(ob) * (0.5, 0.5, 0) + (0, 0, 0.9))
    boxuv(ob)
    return ob


def liaan(name="liaan", H=6.0, seed=1):
    r = np.random.default_rng(seed)
    q = [(r.normal(0, 0.10), r.normal(0, 0.10), H * i / 6) for i in range(7)]
    items = [(np.array(q[int(r.integers(7))]) + (0, 0, r.uniform(-0.5, 0.5)), rotm(r.normal(0.6, 0.5), 0, r.uniform(0, 6.28)), 0.5, 0.5) for _ in range(12)]
    return join([tube(q, r=0.028, seg=6, n=4, m=BAST("5a4a34")), cardset("ll", kaart("junglekaart"), items, np.array((0, 0, H / 2)), lambda p: 0.8)], name)


reset()
twig("cipreskaart", ("1e3a1c", "456a30"), L=(0.05, 0.08), W=(0.14, 0.2), per=5, stems=11)
twig("acaciakaart", ("55682a", "9aa850"), L=(0.035, 0.055), W=(0.28, 0.4), per=6, stems=11, stem="5a4a38")
twig("junglekaart", ("1f4f1a", "5f9a34"), L=(0.13, 0.20), W=(0.3, 0.42), per=2, stems=8)
twig("gumkaart", ("5a6e48", "9aa87a"), L=(0.12, 0.17), W=(0.10, 0.14), per=3, stems=8, hang=0.6, stem="a09080")
twig("wijnkaart", ("4a6a20", "9aa83a"), L=(0.13, 0.19), W=(0.5, 0.62), per=2, stems=7)
twig("bloesemkaart", ("f0a8c0", "ffe8f0"), L=(0.04, 0.06), W=(0.5, 0.7), per=6, stems=9, stem="3a2420")
veer("palmkaart", ("3a5a22", "86a044"))
veer("varenkaart", ("2f6a22", "7fae48"), n=40, wide=0.44, lw=0.034)
O = [cipres(), boom("parasol", "cipreskaart", 10, (3.6, 3.6, 1.3), 8.2, 170, 0.22, 7, 1.7, bast="9a7058", limbs=9, low=0.70, flat=True), wijn(), palm(), palm("palm2", 5.2, -0.5, 20, 2.6, 4)]
O += [boom("acacia", "acaciakaart", 7, (4.6, 4.6, 0.75), 5.6, 210, 0.20, 5, 1.6, bast="7a6a58", limbs=9, low=0.40, flat=True), boom("doorn", "acaciakaart", 2.2, (1.5, 1.4, 0.8), 1.2, 60, 0.05, 8, 0.8, limbs=6)]
O += [boom("jungle1", "junglekaart", 20, (5.5, 5.5, 3.6), 16.5, 240, 0.42, 3, 2.6, bast="7a7060", limbs=9, low=0.62, root=5), boom("jungle2", "junglekaart", 12, (3.4, 3.4, 3.4), 9.0, 190, 0.20, 6, 2.0, bast="6a5e4a", limbs=9), boom("jstruik", "junglekaart", 1.8, (1.3, 1.3, 0.95), 0.9, 60, 0.03, 9, 0.95, limbs=5)]
O += [varen("varen"), varen("varen2", 8, 1.7, 6), banaan(), liaan(), boom("gum", "gumkaart", 14, (3.6, 3.4, 2.6), 10.2, 170, 0.24, 11, 1.9, bast="d8cfbe", limbs=10, lean=0.8), boom("bloesem", "bloesemkaart", 6, (2.8, 2.8, 1.9), 4.2, 200, 0.16, 12, 1.3, bast="4a3630", limbs=10)]
O += [mais(), tuft("savanne", ("8a7434", "d0b468"), n=18, h=0.62, seed=11, spread=0.24), tuft("riet", ("5a7a30", "a8aa58"), n=20, h=1.7, seed=12, spread=0.45)]
by = {o.name: o for o in O}
O += [billboard("cipres_ver", by["cipres"], 2.6, 11.2, (180, 768)), billboard("parasol_ver", by["parasol"], 8.4, 10.4, (512, 634)), billboard("palm_ver", by["palm1"], 7.0, 9.6, (400, 549)), billboard("acacia_ver", by["acacia"], 12.0, 8.4, (640, 448)), billboard("jungle_ver", by["jungle1"], 13, 23, (430, 760)), billboard("gum_ver", by["gum"], 9.4, 13.6, (440, 637))]
IMG += [(k, 0) for k in ("cipres_ver", "parasol_ver", "palm_ver", "acacia_ver", "jungle_ver", "gum_ver")]
if os.environ.get("SHOW"):
    for i, o in enumerate(O):
        o.location.x = (i % 9) * 7.5 - 30
        o.location.y = (i // 9) * 14
    bpy.context.scene.render.film_transparent = False
    shot(OUT + "/img/groen.png", cam=(0, -40, 16), look=(0, 8, 5), fov=60, res=(1200, 640), spp=20)
    for o in O:
        o.location = (0, 0, 0)
for m in bpy.data.materials:
    if m.use_nodes:
        for n in [n for n in m.node_tree.nodes if n.type == "TEX_IMAGE"]:
            m.node_tree.nodes.remove(n)
export("r_groen", O)
open(OUT + "/r_groen.cmd", "w").write("node pack.mjs models r_groen r_groen --img " + " ".join(f"{k}={k}.png:{80}:{s}" for k, s in IMG))
