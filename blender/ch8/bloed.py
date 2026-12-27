"""Blood: particle sheet, splashes for floors and walls, and pieces of meat and bone."""
from zbody import *
from PIL import Image

N = 256
g = (np.arange(N) + 0.5) / N * 2 - 1
X, Y = np.meshgrid(g, -g)
Rr, A = np.hypot(X, Y), np.arctan2(Y, X)


def cell(rgb, a):
    a = np.clip(a, 0, 1) * ss(1.0, 0.9, np.maximum(np.abs(X), np.abs(Y)))
    c = np.broadcast_to(np.asarray(rgb, float), (N, N, 3)).copy()
    return np.dstack([np.clip(c, 0, 1), a])


def sheet(cells, path, flip=False):
    S = np.zeros((4 * N, 4 * N, 4))
    for i, c in enumerate(cells):
        r, k = i // 4, i % 4
        r = 3 - r if flip else r  # particles count their rows from below
        S[r * N : (r + 1) * N, k * N : (k + 1) * N] = c
    Image.fromarray((S * 255 + 0.5).astype(np.uint8), "RGBA").save(path)


def spat():
    out = []
    for s in range(4):  # mist
        n = fbm(X * 3.1 + s * 9, Y * 3.1, 6, 3 + s)
        a = ss(0.98, 0.0, Rr + (n - 0.5) * 1.7) * (0.25 + 1.1 * ss(0.35, 0.75, fbm(X * 8 + s, Y * 8, 4, 20 + s)))
        out.append(cell((1, 1, 1), a))
    for s in range(4):  # drops
        d = np.hypot(X * (1.5 + 0.2 * s), Y * 0.9 + 0.1 * np.sin(X * 5 + s)) + 0.25 * (fbm(X * 2 + s * 5, Y * 2, 3, s) - 0.5)
        out.append(cell(np.dstack([0.75 + 0.5 * ss(0.25, 0.0, np.hypot(X + 0.12, Y - 0.2))] * 3), ss(0.62, 0.50, d)))
    for s in range(2):  # muzzle flash
        n = 5 + s * 2
        st = np.abs(np.cos(A * n / 2 + s)) ** 5
        a = ss(1.0, 0.0, Rr / (0.22 + 0.75 * st * (0.6 + 0.4 * np.sin(A * 3 + s * 2)))) + ss(0.35, 0.0, Rr)
        out.append(cell(np.dstack([np.ones((N, N)), 0.75 + 0.25 * ss(0.5, 0.1, Rr), 0.35 + 0.65 * ss(0.4, 0.0, Rr)]), a))
    out.append(cell((1, 1, 1), ss(0.8, 0.1, Rr)))  # spark
    out.append(cell((1, 1, 1), np.exp(-Rr * Rr * 5.5)))  # glow
    for s in range(4):  # flames
        w = 0.5 * (fbm(X * 1.7 + s * 5, Y * 1.7, 4, 50 + s) - 0.5)
        n = fbm(X * 2.6 + w + s * 7, Y * 2.6 + w * 2, 6, 60 + s, ridged=True)
        a = ss(0.95, 0.10, Rr + (n - 0.45) * 1.5)
        h = ss(0.25, 0.85, a * (0.4 + n))
        out.append(cell(np.dstack([np.ones((N, N)), 0.40 + 0.60 * h, 0.08 + 0.60 * h**2]), a * (0.35 + 0.65 * n * 1.5)))
    sheet(out, OUT + "/img/spat.png", True)


def vlek():
    out = []
    for s in range(16):
        r = np.random.default_rng(100 + s)
        f = np.zeros((N, N))
        n = fbm(X * 2.2 + s * 4, Y * 2.2, 5, 200 + s) - 0.5
        f += ss(0.05, -0.12, Rr - (0.34 + 0.12 * (s % 3)) + n * 0.75)
        k = r.integers(26, 60)
        for _ in range(k):  # drops thrown outwards
            t, d = r.uniform(0, 6.283), r.uniform(0.35, 0.92)
            q = r.uniform(0.008, 0.045) * (1.25 - d)
            u, v = X - math.cos(t) * d, Y - math.sin(t) * d
            al, ac = u * math.cos(t) + v * math.sin(t), -u * math.sin(t) + v * math.cos(t)
            f = np.maximum(f, ss(1.0, 0.65, np.hypot(al / (q * r.uniform(1.0, 3.6)), ac / q)))
        if s >= 12:  # streaks for walls
            for _ in range(9):
                x0, y0, l = r.uniform(-0.5, 0.5), r.uniform(-0.2, 0.3), r.uniform(0.3, 0.85)
                w = r.uniform(0.010, 0.022)
                f = np.maximum(f, ss(1.0, 0.6, np.abs(X - x0 - 0.01 * np.sin(Y * 9)) / w) * (Y < y0) * (Y > y0 - l))
                f = np.maximum(f, ss(1.0, 0.7, np.hypot(X - x0, (Y - y0 + l) * 0.7) / (w * 1.5)))
        t = fbm(X * 5 + s, Y * 5, 4, 300 + s)
        e = ss(0.2, 0.9, f)
        c = np.dstack([0.30 + 0.16 * t - 0.10 * e, 0.020 + 0.02 * t, 0.016 + 0.015 * t]) * (0.75 + 0.35 * (1 - e))[..., None]
        out.append(cell(c * 1.05, f * 0.96))
    sheet(out, OUT + "/img/vlek.png")


def brok(name, seed, sz):
    s = Sdf(0.02)
    r = np.random.default_rng(seed)
    for _ in range(4):
        s.ell(r.uniform(-0.5, 0.5, 3) * sz, r.uniform(0.35, 0.7, 3) * sz, rot=tuple(r.uniform(0, 3, 3)))
    o = s.mesh(sz / 9, mat("vlees", (1, 1, 1), 0.28), name, noise=lambda P: 0.25 * sz * (n3(P, 1.6 / sz, 3, seed) - 0.5))
    decimate(o, 260 / len(o.data.polygons))
    P = getco(o)
    a = n3(P, 40, 3, seed)
    c = mix(np.tile(np.array((0.20, 0.012, 0.010)), (len(P), 1)), (0.42, 0.10, 0.07), ss(0.45, 0.6, a))
    c = mix(c, (0.62, 0.50, 0.32), ss(0.62, 0.70, a) * 0.9)
    setcol(o, c)
    return o


def bot():
    m = mat("bot", hexc("c9b894"), 0.45)
    o = join([tube([(-0.09, 0, 0), (0, 0.006, 0), (0.09, 0, 0)], r=[0.012, 0.009, 0.012], seg=8, n=3, m=m)] + [sphere(0.0165, (x * 0.092, y * 0.011, 0), seg=8, rings=6, m=m) for x in (-1, 1) for y in (-1, 1)], "bot")
    P = getco(o)
    setcol(o, mix(np.ones((len(P), 3)), (0.35, 0.02, 0.015), ss(0.4, 0.6, n3(P, 25, 3, 2))))
    return o


reset()
spat()
vlek()
export("z_bloed", [brok("brok1", 1, 0.045), brok("brok2", 2, 0.032), brok("brok3", 3, 0.026), bot()])
