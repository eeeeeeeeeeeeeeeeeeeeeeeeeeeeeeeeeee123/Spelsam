"""Tiling textures for chapter 8: floors, walls, brick, rusty steel, tiles, wheat stubble, rags."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7"))
import textures as TX
from textures import *
from lib import _hash


def rl(a, b, t):
    t = np.clip(t, 0, 1)
    return a * (1 - t) + b * t


def _grid(u, v, nu, nv, gap):
    a, b = np.mod(u * nu, 1), np.mod(v * nv, 1)
    e = np.minimum(np.minimum(a, 1 - a) / nu, np.minimum(b, 1 - b) / nv)
    k = _hash(np.floor(u * nu).astype(int), np.floor(v * nv).astype(int), 5)
    return ss(0, gap, e), k


def z_lino():
    """speckled linoleum squares, scuffed"""
    S, s = 2.4, Soup()

    def g(u, v):
        e, k = _grid(u, v, 4, 4, 0.0012)
        f, _, cid = tvoro(u, v, 150, 3)
        c = lerp(hexc("a7a390"), hexc("bab6a4"), 0.5 + 0.5 * tfbm(u, v, 3, 4, 2) + 0.35 * (k - 0.5))
        c = lerp(c, np.where((cid > 0.5)[..., None], hexc("7d7a68"), hexc("d8d4c4")), ss(0.30, 0.16, f) * (np.abs(cid - 0.5) > 0.22) * 0.8)
        d = ss(0.05, 0.5, tfbm(u, v, 5, 6, 8, 0.6))
        c = lerp(c, np.broadcast_to(hexc("4e4838"), c.shape), d * 0.55)
        c = c * (0.45 + 0.55 * e)[..., None]
        sc = np.exp(-((tfbm(u * 1.0, v, 4, 2, 41) / 0.008) ** 2)) * ss(0.0, 0.3, tfbm(u, v, 3, 2, 42))
        c = c * (1 - 0.45 * sc)[..., None]
        return 0.0012 * e + 0.0006 * tfbm(u, v, 6, 3, 9), c, 0.30 + 0.35 * d
    s.ground(S, 700, g)
    bake("z_lino", s.build(), S, ao=0.3, aod=0.02)


def z_behang():
    """old wallpaper with a small pattern, damp stains"""
    S, s = 1.6, Soup()

    def g(u, v):
        x, y = np.mod(u * 10, 1) - 0.5, np.mod(v * 10 + 0.5 * (np.floor(u * 10) % 2), 1) - 0.5
        r, a = np.hypot(x, y), np.arctan2(y, x)
        fl = ss(0.30, 0.26, r / (0.7 + 0.3 * np.cos(a * 4)))
        st = ss(0.05, 0.03, np.abs(np.mod(u * 20, 1) - 0.5))
        c = lerp(hexc("b9a57c"), hexc("c6b48c"), 0.5 + tfbm(u, v, 4, 5, 3))
        c = lerp(c, np.broadcast_to(hexc("8f7a4e"), c.shape), fl * 0.55)
        c = lerp(c, np.broadcast_to(hexc("a08c60"), c.shape), st * 0.5)
        w = tfbm(u, v, 2, 6, 31, 0.55)
        ring = np.exp(-(((w - 0.18) / 0.03) ** 2))
        c = lerp(c, np.broadcast_to(hexc("6a5a38"), c.shape), ss(0.16, 0.30, w) * 0.35 + ring * 0.35)
        return 0.0006 * fl + 0.0012 * tfbm(u, v, 9, 4, 4), c, 0.85
    s.ground(S, 700, g)
    bake("z_behang", s.build(), S, res=1024, ao=0.3, aod=0.02)


def z_stuc():
    """painted plaster wall, scratched and dirty (kept light, so the game can tint it)"""
    S, s = 2.0, Soup()

    def g(u, v):
        a = tfbm(u, v, 5, 6, 3, 0.55)
        c = lerp(hexc("b9b7ae"), hexc("cfcdc5"), 0.5 + 0.8 * a)
        ch = ss(0.34, 0.37, tfbm(u, v, 4, 6, 21, 0.6))
        c = lerp(c, np.broadcast_to(hexc("8a8478"), c.shape), ch)
        st = ss(0.1, 0.5, tfbm(u * 3, v, 3, 4, 33))
        c = c * (1 - 0.18 * st)[..., None]
        return 0.0016 * a + 0.0010 * tfbm(u, v, 60, 3, 7) - 0.003 * ch, c, 0.80
    s.ground(S, 700, g)
    bake("z_stuc", s.build(), S, res=1024, ao=0.4, aod=0.02)


def z_tegel():
    """white wall tiles with grimy joints"""
    S, s = 1.2, Soup()

    def g(u, v):
        e, k = _grid(u, v, 8, 8, 0.004)
        c = lerp(hexc("c4c8c4"), hexc("d9dcd8"), k)
        d = ss(0.0, 0.5, tfbm(u, v, 4, 6, 8, 0.6))
        c = lerp(c, np.broadcast_to(hexc("6f6a55"), c.shape), d * 0.35)
        crk = np.exp(-((tfbm(u, v, 3, 3, 51) / 0.004) ** 2)) * (k > 0.82)
        c = c * (1 - 0.7 * crk)[..., None]
        c = lerp(np.broadcast_to(hexc("4d4a40"), c.shape), c, ss(0.25, 0.7, e))
        tl = (k - 0.5) * 0.0015 * (np.mod(u * 8, 1) - 0.5)
        return 0.0035 * ss(0, 1, e) + tl, c, rl(0.8, 0.16 + 0.3 * d, ss(0.3, 0.8, e))
    s.ground(S, 700, g)
    bake("z_tegel", s.build(), S, ao=0.5, aod=0.02)


def z_baksteen():
    S, s = 2.0, Soup()

    def g(u, v):
        nv, nu = 26, 9
        row = np.floor(v * nv)
        uu = np.mod(u + 0.5 / nu * np.mod(row, 2), 1)
        a, b = np.mod(uu * nu, 1), np.mod(v * nv, 1)
        e = np.minimum(np.minimum(a, 1 - a) * S / nu, np.minimum(b, 1 - b) * S / nv)
        k = _hash(np.floor(uu * nu).astype(int), row.astype(int), 3)
        n = tfbm(u, v, 24, 4, 5)
        m = ss(0.004, 0.010, e + 0.003 * n)
        c = lerp(hexc("5e2f22"), hexc("9a5a40"), k * 0.8 + 0.4 * n + 0.1)
        c = lerp(np.broadcast_to(hexc("8d877b"), c.shape) * (0.8 + 0.4 * n)[..., None], c, m)
        c = c * (1 - 0.30 * ss(0.0, 0.4, tfbm(u, v, 3, 5, 44)))[..., None]
        return 0.009 * m + 0.0025 * n * m + 0.002 * (k - 0.5), c, 0.9
    s.ground(S, 900, g)
    bake("z_baksteen", s.build(), S, ao=0.6, aod=0.03)


def z_staal():
    """painted ship steel: welds, rivets, rust running down"""
    S, s = 3.0, Soup()

    def g(u, v):
        a, b = np.mod(u * 2, 1), np.mod(v * 1, 1)
        sx, sy = np.minimum(a, 1 - a) / 2 * S, np.minimum(b, 1 - b) * S
        weld = np.exp(-((np.minimum(sx, sy) / 0.012) ** 2))
        n = tfbm(u, v, 6, 6, 5, 0.6)
        rv = np.zeros_like(u)
        for off in (0.06,):
            q = np.hypot(sx - off, (np.mod(v * 30, 1) - 0.5) * S / 30)
            rv = np.maximum(rv, ss(0.018, 0.010, q))
            q = np.hypot(sy - off, (np.mod(u * 30, 1) - 0.5) * S / 30)
            rv = np.maximum(rv, ss(0.018, 0.010, q))
        c = lerp(hexc("8d958f"), hexc("a5aca4"), 0.5 + n)
        run = tfbm(u * 6, v, 4, 4, 61)
        rust = ss(0.10, 0.42, n * 0.6 + 0.35 * run + 0.25 * weld + 0.18 * rv)
        rc = lerp(hexc("3c1c0e"), hexc("8a4a1e"), 0.5 + tfbm(u, v, 30, 4, 8))
        c = lerp(c, rc, rust)
        return 0.006 * weld + 0.007 * rv + 0.0035 * tfbm(u, v, 4, 2, 9) - 0.0015 * rust + 0.002 * rust * tfbm(u, v, 60, 3, 3), c, rl(0.42, 0.9, rust)
    s.ground(S, 900, g)
    bake("z_staal", s.build(), S, ao=0.5, aod=0.03)


def z_golf():
    """corrugated iron"""
    S, s = 1.52, Soup()

    def g(u, v):
        w = np.sin(u * 20 * 2 * np.pi)
        n = tfbm(u, v, 5, 6, 5, 0.6)
        c = lerp(hexc("7d8486"), hexc("a3a9aa"), 0.5 + n)
        rust = ss(0.05, 0.40, n + 0.3 * tfbm(u * 5, v, 4, 4, 61))
        c = lerp(c, lerp(hexc("41200f"), hexc("8f5226"), 0.5 + tfbm(u, v, 30, 4, 8)), rust)
        return 0.009 * w, c, rl(0.38, 0.88, rust)
    s.ground(S, 900, g)
    bake("z_golf", s.build(), S, res=512, ao=0.6, aod=0.03)


def z_stoppel():
    """harvested field: rows of stubble, straw and soil"""
    S, s = 2.0, Soup()

    def g(u, v):
        r = np.cos(u * 12 * 2 * np.pi) * 0.5 + 0.5
        a = tfbm(u, v, 8, 6, 3)
        c = lerp(hexc("4a3824"), hexc("6e5535"), 0.5 + a)
        return 0.02 * r + 0.018 * a, c, 0.95
    s.ground(S, 500, g)
    V, F, gr = grassblade(3, 0.25, 0.05)
    n = 9000
    p = uvh(S, s, n)
    p[:, 0] = (np.round(p[:, 0] / (S / 12)) * (S / 12) + rng.normal(0, 0.016, n)) % S
    p[:, 2] = s.hf(p[:, 0], p[:, 1])
    s.scatter(S, V, F, p, rand_rot(n, 0.22), rng.uniform(0.05, 0.10, n), lerp(hexc("a8843c"), hexc("e0c47a"), rng.random(n)), 0.7, gr, reach=0.1)
    tw = np.array([(math.cos(a) * r, y, math.sin(a) * r) for y, r in ((-1, 0.012), (0, 0.013), (1, 0.010)) for a in np.linspace(0, 2 * np.pi, 5, endpoint=False)])
    tf = np.array([(i * 5 + j, i * 5 + (j + 1) % 5, i * 5 + 5 + (j + 1) % 5) for i in range(2) for j in range(5)] + [(i * 5 + j, i * 5 + 5 + (j + 1) % 5, i * 5 + 5 + j) for i in range(2) for j in range(5)])
    n = 5200
    s.scatter(S, tw, tf, uvh(S, s, n, 0.008), rand_rot(n, 0.10), rng.uniform(0.05, 0.16, n), lerp(hexc("b08c44"), hexc("e6cf92"), rng.random(n)), 0.7, reach=0.18)
    bake("z_stoppel", s.build(), S, ao=0.75, aod=0.08)


def z_dek():
    """anti-slip deck paint, worn to rust"""
    S, s = 2.0, Soup()

    def g(u, v):
        x, y = np.mod(u * 26, 1) - 0.5, np.mod(v * 26, 1) - 0.5
        f = (np.floor(u * 26) + np.floor(v * 26)) % 2
        q = np.where(f > 0, np.hypot(x * 0.42, y * 1.7), np.hypot(x * 1.7, y * 0.42))
        b = ss(0.20, 0.12, q)
        n = tfbm(u, v, 5, 6, 5, 0.6)
        rust = ss(0.12, 0.45, n + 0.2 * b)
        c = lerp(lerp(hexc("4a5650"), hexc("65726a"), 0.5 + n), lerp(hexc("3c1c0e"), hexc("7d4a24"), 0.5 + tfbm(u, v, 30, 4, 8)), rust)
        return 0.004 * b + 0.001 * n, c, rl(0.5, 0.9, rust)
    s.ground(S, 900, g)
    bake("z_dek", s.build(), S, ao=0.5, aod=0.02)


def z_plafond():
    """system ceiling panels with little holes"""
    S, s = 2.4, Soup()

    def g(u, v):
        e, k = _grid(u, v, 4, 4, 0.012)
        f, _, cid = tvoro(u, v, 90, 6)
        h = ss(0.26, 0.14, f) * (cid > 0.35)
        c = lerp(hexc("bdbbb0"), hexc("cfcdc3"), 0.5 + tfbm(u, v, 4, 4, 2) + 0.4 * (k - 0.5))
        w = tfbm(u, v, 2, 6, 31, 0.55)
        c = lerp(c, np.broadcast_to(hexc("7a6438"), c.shape), ss(0.20, 0.36, w) * 0.5)
        c = c * (1 - 0.6 * h)[..., None]
        c = lerp(np.broadcast_to(hexc("d8d8d4"), c.shape), c, ss(0.6, 0.9, e))
        return 0.004 * (1 - e) - 0.003 * h, c, 0.85
    s.ground(S, 700, g)
    bake("z_plafond", s.build(), S, res=1024, ao=0.4, aod=0.02)


if __name__ == "__main__":
    for nm in sys.argv[1:]:
        t0 = time.time()
        reset()
        globals()[nm]()
        print("  %.1fs" % (time.time() - t0), flush=True)
