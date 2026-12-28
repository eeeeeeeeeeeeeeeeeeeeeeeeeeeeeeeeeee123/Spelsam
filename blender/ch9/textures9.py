"""Tiling textures for chapter 9: cobbles, stone blocks, lava crust."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"))
from textures8 import *
from textures8 import _grid, _hash


def r_kassei():
    """rounded cobbles in shifted rows"""
    S, s = 2.0, Soup()
    N = 14

    def g(u, v):
        w = 0.012 * tfbm(u, v, 6, 3, 4)
        b = np.mod(v + w, 1) * N
        r = np.floor(b)
        a = np.mod(u + 0.010 * tfbm(u, v, 7, 3, 9), 1) * N + 0.5 * np.mod(r, 2)
        i = np.floor(a)
        fa, fb = a - i - 0.5, b - r - 0.5
        k = _hash(np.mod(i, N).astype(int), r.astype(int), 3)
        k2 = _hash(np.mod(i, N).astype(int), r.astype(int), 8)
        sx, sy = 0.43 + 0.04 * k2, 0.42 + 0.05 * k
        e = (np.abs(fa) / sx) ** 4 + (np.abs(fb) / sy) ** 4
        top = np.clip(1 - e, 0, 1) ** 0.45
        n = tfbm(u, v, 40, 4, 2)
        c = lerp(hexc("5c5953"), hexc("8d877b"), np.clip(k * 0.9 + 0.5 * n, 0, 1))
        c = lerp(np.broadcast_to(hexc("2c2822"), c.shape), c, ss(0.05, 0.5, top))
        return 0.020 * top + 0.0025 * n * top + 0.003 * (k2 - 0.5) * top, c, rl(0.95, 0.62, top)
    s.ground(S, 900, g)
    bake("r_kassei", s.build(), S, ao=0.6, aod=0.04)


def r_blok():
    """big limestone blocks, worn"""
    S, s = 4.0, Soup()
    N = 4

    def g(u, v):
        w = 0.004 * tfbm(u, v, 8, 4, 4)
        b = np.mod(v + w, 1) * N
        r = np.floor(b)
        a = np.mod(u + w, 1) * 2 + 0.5 * np.mod(r, 2) + 0.12 * (_hash(np.zeros_like(r, int), r.astype(int), 5) - 0.5)
        i = np.floor(a)
        fa, fb = a - i, b - r
        k = _hash(np.mod(i, 2).astype(int), r.astype(int), 3)
        e = np.minimum(np.minimum(fa, 1 - fa) * 2.0, np.minimum(fb, 1 - fb) * 1.0)
        n, m = tfbm(u, v, 7, 6, 2, 0.6), tfbm(u, v, 30, 4, 12)
        top = ss(0.0, 0.05 + 0.03 * n, e)
        pit = ss(0.22, 0.40, tfbm(u, v, 24, 4, 31))
        c = lerp(hexc("a88a5a"), hexc("cdb078"), np.clip(0.45 * k + 0.3 + 0.6 * n, 0, 1))
        c = lerp(np.broadcast_to(hexc("5c4526"), c.shape), c, 0.15 + 0.85 * top)
        c = c * (1 - 0.35 * pit)[..., None]
        return 0.030 * top + 0.010 * n + 0.003 * m - 0.012 * pit + 0.008 * (k - 0.5), c, 0.92
    s.ground(S, 900, g)
    bake("r_blok", s.build(), S, ao=0.6, aod=0.08)


def r_lava():
    """cooled crust; the cracks are the bright parts, the game makes them glow"""
    S, s = 6.0, Soup()

    def g(u, v):
        x, y = u + 0.03 * tfbm(u, v, 5, 4, 1), v + 0.03 * tfbm(u, v, 5, 4, 2)
        f1, f2, cid = tvoro(x, y, 6, 3)[:3]
        n = tfbm(u, v, 12, 5, 7, 0.6)
        cr = ss(0.13, 0.02, np.abs(tfbm(x, y, 5, 3, 5)) * 1.4 + 0.10 * n)
        rope = 0.5 + 0.5 * np.sin((y * 42 + 5 * tfbm(u, v, 4, 3, 21)) * 2 * np.pi)
        c = lerp(hexc("17130f"), hexc("332b26"), np.clip(0.5 + n + 0.2 * rope, 0, 1))
        c = lerp(c, np.broadcast_to((1.0, 0.30, 0.03), c.shape), cr)
        return 0.05 * n + 0.012 * rope - 0.05 * cr, c, 0.85
    s.ground(S, 900, g)
    bake("r_lava", s.build(), S, ao=0.5, aod=0.1)


def r_steen():
    """the face of one limestone block: chisel marks, pits, veins; no joints"""
    S, s = 3.0, Soup()

    def g(u, v):
        n, m = tfbm(u, v, 4, 6, 2, 0.6), tfbm(u, v, 26, 5, 12, 0.6)
        ch = tfbm(u * 1.0, v, 9, 2, 5)
        st = 0.5 + 0.5 * np.sin((u * 60 + v * 34 + 1.2 * ch) * 2 * np.pi)
        k = ss(-0.1, 0.3, tfbm(u, v, 5, 3, 21))
        pit = ss(0.20, 0.36, tfbm(u, v, 22, 4, 31))
        vein = np.exp(-((tfbm(u, v, 5, 5, 44) / 0.010) ** 2))
        c = lerp(hexc("b08f5e"), hexc("d6bb86"), np.clip(0.5 + 0.9 * n + 0.25 * m, 0, 1))
        c = lerp(c, np.broadcast_to(hexc("7a5c36"), c.shape), 0.45 * pit + 0.15 * vein)
        return 0.012 * n + 0.0035 * m + 0.0007 * st * k - 0.010 * pit - 0.002 * vein, c, 0.93
    s.ground(S, 900, g)
    bake("r_steen", s.build(), S, ao=0.6, aod=0.05)


def r_hiero():
    """columns of carved signs with old paint in them"""
    from PIL import Image, ImageDraw, ImageFilter
    from glief import G, teken
    S, s = 3.0, Soup()
    N, M = 2048, 6
    im, co = Image.new("L", (N, N), 0), Image.new("RGB", (N, N), (0, 0, 0))
    d, dc = ImageDraw.Draw(im), ImageDraw.Draw(co)
    r = np.random.default_rng(12)
    w, K = N / M, list(G)
    P_ = [(150, 52, 30), (28, 82, 120), (46, 104, 74), (30, 24, 20), (190, 138, 40)]
    for i in range(M):
        d.line([(i * w, 0), (i * w, N)], fill=255, width=9)
        y, last = 0.0, ""
        rows = 7
        for j in range(rows):
            h = N / rows
            two = r.random() < 0.35
            for q in range(2 if two else 1):
                n = K[int(r.integers(len(K)))]
                while n == last:
                    n = K[int(r.integers(len(K)))]
                last = n
                cx = (i + (0.5 if not two else 0.27 + 0.46 * q)) * w
                sz = (0.80 if not two else 0.44) * min(w, h)
                teken(d, n, cx, (j + 0.5) * h, sz, 255)
                c = P_[int(r.integers(5))]
                teken(dc, n, cx, (j + 0.5) * h, sz, c)
    for y in (0,):
        d.rectangle([0, y, N, y + 12], fill=255)
    A = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2)), float) / 255
    C = (np.asarray(co.filter(ImageFilter.GaussianBlur(1.5)), float) / 255) ** 2.2

    def g(u, v):
        x, y = (np.mod(u, 1) * N).astype(int) % N, ((1 - np.mod(v, 1)) * N).astype(int) % N
        a, pc = A[y, x], C[y, x]
        n, m = tfbm(u, v, 4, 6, 2, 0.6), tfbm(u, v, 30, 4, 12)
        wear = ss(-0.18, 0.12, tfbm(u, v, 5, 5, 9, 0.6))
        c = lerp(hexc("b8986a"), hexc("dcc494"), np.clip(0.5 + 0.9 * n + 0.2 * m, 0, 1))
        c = lerp(c, pc * 1.05 + 0.02, a * (0.30 + 0.60 * wear))
        c = c * (1 - 0.18 * ss(0.05, 0.5, a) * ss(0.95, 0.5, a))[..., None]
        return 0.007 * n + 0.002 * m - 0.014 * a, c, 0.9
    s.ground(S, 1100, g)
    bake("r_hiero", s.build(), S, ao=0.6, aod=0.03)


if __name__ == "__main__":
    for nm in sys.argv[1:]:
        t0 = time.time()
        reset()
        globals()[nm]()
        print("  %.1fs" % (time.time() - t0), flush=True)
