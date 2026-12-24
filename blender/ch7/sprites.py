"""Particle sheet (4x4): smoke, splashes, drops, flakes, mud, leaves ..."""
from lib import *
from PIL import Image

N = 256
g = (np.arange(N) + 0.5) / N * 2 - 1
X, Y = np.meshgrid(g, -g)
Rr = np.hypot(X, Y)
A = np.arctan2(Y, X)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def cell(rgb, a):
    a = np.clip(a, 0, 1) * ss(1.0, 0.9, np.maximum(np.abs(X), np.abs(Y)))
    c = np.broadcast_to(np.asarray(rgb, float), (N, N, 3)).copy()
    return np.dstack([np.clip(c, 0, 1), a])


out = []
for s in range(4):  # smoke puffs, lit from above
    w = 0.35 * (fbm(X * 1.6 + s * 9, Y * 1.6, 5, 3) - 0.5)
    n = fbm(X * 2.4 + w + s * 7, Y * 2.4 + w, 6, 11 + s)
    a = ss(0.98, 0.15, Rr + (n - 0.5) * 1.1) * (0.35 + 0.9 * n)
    l = 0.82 + 0.25 * Y + 0.5 * (n - fbm(X * 2.4 + w + s * 7, Y * 2.4 + w + 0.12, 6, 11 + s))
    out.append(cell(l[..., None].repeat(3, 2), a))
for s in range(2):  # splash
    r = np.random.default_rng(s)
    a = np.zeros((N, N))
    for _ in range(170):
        t = r.uniform(0.1, 3.04)
        d = r.uniform(0.05, 0.92) ** 0.8
        x, y = math.cos(t) * d * 0.9, math.sin(t) * d * 1.5 - 0.75
        q = r.uniform(0.008, 0.05) * (1.1 - d)
        a += np.exp(-(((X - x) ** 2 + (Y - y) ** 2) / q**2) ** 1.4) * r.uniform(0.5, 1)
    a += ss(0.5, 0.0, np.hypot(X, (Y + 0.75) * 1.3)) * 0.8 * fbm(X * 6, Y * 6, 4, s)
    out.append(cell((0.95, 0.97, 1.0), np.clip(a, 0, 1)))
d = np.hypot(X, Y)
out.append(cell((0.75 + 0.4 * ss(0.5, 0.0, np.hypot(X + 0.25, Y - 0.3)))[..., None].repeat(3, 2), ss(0.72, 0.6, d) * (0.35 + 0.65 * ss(0.3, 0.7, d))))  # drop
out.append(cell((1, 1, 1), np.exp(-(Rr / 0.38) ** 2) * (1 + 0.3 * np.cos(A * 6)) * 1.1))  # flake
for s in range(2):  # mud clod
    n = fbm(X * 3 + s * 5, Y * 3, 5, 31 + s)
    a = ss(0.62, 0.56, Rr + (n - 0.5) * 0.7)
    c = np.array([0.36, 0.25, 0.16]) * (0.55 + 0.9 * n + 0.35 * Y)[..., None]
    out.append(cell(c, a))
b = ss(0.80, 0.74, Rr) * (0.10 + 0.9 * ss(0.5, 0.78, Rr)) + ss(0.16, 0.04, np.hypot(X + 0.32, Y - 0.38))
out.append(cell((0.9, 0.98, 1.0), b))  # bubble
out.append(cell((1, 1, 1), np.exp(-(Rr / 0.16) ** 2) + 0.35 * np.exp(-(Rr / 0.45) ** 2)))  # glow
lf = ss(0.02, -0.02, np.abs(X) - 0.36 * np.sin(np.clip((Y + 0.9) / 1.8, 0, 1) * np.pi) ** 0.8)
out.append(cell(np.array([0.62, 0.52, 0.20]) * (0.8 + 0.4 * np.abs(X) / 0.36)[..., None], lf * ss(0.92, 0.88, np.abs(Y))))  # leaf
n = fbm(X * 1.3 + 4, Y * 1.3, 6, 71)
out.append(cell((0.9 + 0.2 * (n[..., None] - 0.5)).repeat(3, 2), ss(1.0, 0.0, Rr + 0.7 * (n - 0.5)) ** 1.6 * 0.8))  # dust
st = np.exp(-(np.abs(X * Y) * 260)) * np.exp(-(Rr / 0.45) ** 2) + np.exp(-(Rr / 0.10) ** 2)
out.append(cell((1, 1, 1), st))  # star
out.append(cell((1, 1, 1), ss(1.0, 0.0, Rr)))  # soft disc
sheet = np.vstack([np.hstack(out[i * 4 : i * 4 + 4]) for i in range(4)])
# cell 0 = bottom left in the game, so the rows are stored from bottom to top
sheet = np.vstack([np.hstack(out[i * 4 : i * 4 + 4]) for i in (3, 2, 1, 0)])
os.makedirs(OUT + "/img", exist_ok=True)
Image.fromarray((sheet * 255).astype(np.uint8)).save(OUT + "/img/sprites.png")
print("EXPORT sprites")

# mud on the goggles: 2 x 2 wet splashes with drips
M = 384
g = (np.arange(M) + 0.5) / M * 2 - 1
X, Y = np.meshgrid(g, -g)
from scipy.ndimage import gaussian_filter

quad = []
for k in range(4):
    r = np.random.default_rng(40 + k)
    f = np.zeros((M, M))
    an = r.uniform(0, 6.28)
    for i in range(70):  # blobs thrown out in one main direction
        d = r.random() ** 1.7 * 0.86
        a = an + r.normal(0, 1.1 if i % 3 else 3)
        x, y = math.cos(a) * d * 0.95, math.sin(a) * d * 0.95
        q = (0.24 if i < 5 else 0.075) * (1 - d * 0.75) * r.uniform(0.5, 1.2)
        st = 1 + 1.6 * d
        c, s_ = math.cos(a), math.sin(a)
        u, v = (X - x) * c + (Y - y) * s_, -(X - x) * s_ + (Y - y) * c
        f += np.clip(1.25 - np.hypot(u / (q * st), v / q), 0, 1)
    for i in range(5):  # drips
        x, y0, l = r.uniform(-0.25, 0.25), r.uniform(-0.2, 0.05), r.uniform(0.25, 0.65)
        w = r.uniform(0.012, 0.024)
        f += np.clip(1.2 - np.abs(X - x - 0.01 * np.sin(Y * 20)) / w, 0, 1) * ((Y < y0) & (Y > y0 - l)) + np.clip(1.3 - np.hypot(X - x, Y - y0 + l) / (w * 1.7), 0, 1)
    f = f + 0.35 * (fbm(X * 9 + k, Y * 9, 4, k) - 0.5) * (f > 0.05)
    a = ss(0.30, 0.48, f)
    h = np.minimum(f, 1.6) + 0.5 * fbm(X * 16, Y * 16 + k, 4, 9 + k)
    h = gaussian_filter(h, 1.2)
    gy, gx = np.gradient(h)
    li = np.clip(0.62 + 3.4 * (gy * 0.8 + gx * -0.5), 0.25, 1.5)
    c = np.array(hexc("5a3d25")) ** (1 / 2.2) * li[..., None] * (0.75 + 0.4 * fbm(X * 5, Y * 5, 4, 77 + k))[..., None]
    c += (np.clip(gy * 0.8 - gx * 0.5 - 0.10, 0, 1) ** 1.5 * 2.2)[..., None]
    quad.append(np.dstack([np.clip(c, 0, 1), a * (0.90 + 0.1 * np.minimum(f, 1))]))
Image.fromarray((np.clip(np.vstack([np.hstack(quad[:2]), np.hstack(quad[2:])]), 0, 1) * 255).astype(np.uint8)).save(OUT + "/img/modder.png")
print("EXPORT modder")
