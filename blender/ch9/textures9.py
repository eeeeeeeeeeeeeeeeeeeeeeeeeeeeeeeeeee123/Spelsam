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


if __name__ == "__main__":
    for nm in sys.argv[1:]:
        t0 = time.time()
        reset()
        globals()[nm]()
        print("  %.1fs" % (time.time() - t0), flush=True)
