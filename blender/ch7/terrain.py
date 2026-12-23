"""Landscapes as height maps, roads as splines: written as JSON for the game, which
rebuilds the meshes. Blender axes (x, y, z up) become game axes (x, z, -y)."""
from lib import *
import base64, json
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, gaussian_filter1d


def sst(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def resample(p, step):
    """equal steps along a polyline (n,2|3)"""
    p = np.asarray(p, float)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p[:, :2], axis=0), axis=1))])
    n = int(s[-1] / step)
    q = np.arange(n + 1) * step
    return np.stack([np.interp(q, s, p[:, i]) for i in range(p.shape[1])], -1)


def path_json(p, step, w=None, nd=2):
    p = np.asarray(p, float)
    g = np.stack([p[:, 0], p[:, 2], -p[:, 1]], -1)
    d = dict(step=step, p=[round(float(v), nd) for v in g.ravel()])
    if w is not None:
        d["w"] = [round(float(v), 2) for v in np.broadcast_to(w, len(p))]
    return d


def sun_vis(h, step, sun, n=90):
    """how much of the sun reaches every grid point (0..1); h[ix, iy], step in metres"""
    from scipy.ndimage import map_coordinates

    d = np.array(sun, float)
    hl = math.hypot(d[0], d[1])
    ux, uy, rise = d[0] / hl, d[1] / hl, d[2] / hl
    ix, iy = np.meshgrid(np.arange(h.shape[0], dtype=np.float32), np.arange(h.shape[1], dtype=np.float32), indexing="ij")
    vis = np.ones_like(h)
    t = 1.0
    while t < n * 6:
        q = map_coordinates(h, [ix + ux * t, iy + uy * t], order=1, mode="nearest")
        clear = (h + rise * t * step - q) / (t * step)
        vis = np.minimum(vis, np.clip(0.5 + clear * 16, 0, 1))
        t = t * 1.12 + 0.6
    return vis


def ambient(h, step):
    a = np.zeros_like(h)
    for r, w in ((1.5, 0.5), (4, 0.35), (12, 0.25)):
        a += np.clip((h - gaussian_filter(h, r)) / (r * step), -1, 1) * w
    return np.clip(0.80 + 0.75 * a, 0.30, 1.0)


def b64(a):
    return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()


def height_json(h, x0, y0, step, sun=None, splat=None):
    """h[ix, iy] with x = x0 + ix*step, y = y0 + iy*step; the game wants rows along z = -y"""
    lo, hi = float(h.min()), float(h.max())
    nx, ny = h.shape
    q = np.round((h - lo) / max(hi - lo, 1e-6) * 65535).astype("<u2")
    g = lambda a: a[:, ::-1].T
    d = dict(x0=float(x0), z0=float(-(y0 + (ny - 1) * step)), step=float(step), nx=nx, nz=ny, lo=lo, hi=hi, data=b64(g(q)))
    d["ao"] = b64(g((ambient(h, step) * 255).astype(np.uint8)))
    if sun is not None:
        d["sv"] = b64(g((sun_vis(h.astype(np.float32), step, sun) * 255).astype(np.uint8)))
    if splat is not None:
        d["splat"] = b64((np.clip(np.stack([g(splat[..., i]) for i in range(splat.shape[2])], -1), 0, 1) * 255).astype(np.uint8))
    return d


def sample(h, x0, y0, step, x, y):
    from scipy.ndimage import map_coordinates

    return map_coordinates(h, [(np.asarray(x) - x0) / step, (np.asarray(y) - y0) / step], order=1, mode="nearest")


def slope(h, step):
    gx, gy = np.gradient(h, step)
    return np.hypot(gx, gy)


def items(x, y, z, r, s):
    """scatter list: game x, y, z, turn, size"""
    return [round(float(v), 2) for q in zip(x, z, -np.asarray(y), r, s) for v in q]


def save(name, d):
    with open(f"{OUT}/{name}.json", "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print("JSON", name, os.path.getsize(f"{OUT}/{name}.json") // 1024, "KB")


def boulder(name, m, seed, size=(1, 0.8, 0.65), res=0.05, tris=900):
    """angular rock: an ellipsoid cut by random planes, then weathered"""
    r = np.random.default_rng(seed)
    cuts = []
    for _ in range(13):
        n = r.normal(size=3)
        n /= np.linalg.norm(n)
        cuts.append((n, r.uniform(0.55, 0.92)))
    S_ = np.array(size, float)

    def post(D, G):
        P = G / S_
        d = np.linalg.norm(P, axis=-1) - 1
        for n, k in cuts:
            d = np.maximum(d, P @ n - k)
        w = fbm(G[..., 0] * 2.3 + G[..., 2] * 1.1 + seed, G[..., 1] * 2.3 - G[..., 2] * 1.7, 5, seed)
        return d * S_.min() - 0.16 * (w - 0.5) * S_.min()

    s = Sdf()
    s.ell((0, 0, 0), S_ * 1.08)
    o = s.mesh(res, m, name, post=post, pad=0.1)
    decimate(o, min(1, tris / len(o.data.polygons)))
    sharp(o, 38)
    boxuv(o)
    return o
