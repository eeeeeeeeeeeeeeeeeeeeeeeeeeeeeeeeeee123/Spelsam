"""Tiling textures: every one is a small piece of real geometry (displaced ground with
scattered stones, blades, shells ...) that wraps around at its edges, baked from above
by Cycles to colour, normal, roughness and ambient occlusion.

usage: python textures.py name [name ...]      -> OUT/tex/<name>_c.png and _n.png
_n packs: R,G = tangent normal xy, B = roughness
"""
import sys, os, time, math
import numpy as np
from lib import *

T = os.path.join(OUT, "tex")
os.makedirs(T, exist_ok=True)
rng = np.random.default_rng(11)


# ---------------------------------------------------------------- periodic noise
def tnoise(u, v, p, seed=0):
    p = int(p)
    x, y = u * p, v * p
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - ix, y - iy
    sx, sy = fx**3 * (fx * (fx * 6 - 15) + 10), fy**3 * (fy * (fy * 6 - 15) + 10)

    def g(i, j, dx, dy):
        a = _hash(np.mod(i, p), np.mod(j, p), seed) * 2 * math.pi
        return np.cos(a) * dx + np.sin(a) * dy

    n = (g(ix, iy, fx, fy) * (1 - sx) + g(ix + 1, iy, fx - 1, fy) * sx) * (1 - sy) + (
        g(ix, iy + 1, fx, fy - 1) * (1 - sx) + g(ix + 1, iy + 1, fx - 1, fy - 1) * sx
    ) * sy
    return n * 1.5


from lib import _hash


def tfbm(u, v, p, oct=5, seed=0, gain=0.5, ridged=False):
    r = np.zeros_like(u)
    a, s = 1.0, 0.0
    for i in range(oct):
        n = tnoise(u, v, p, seed + 31 * i)
        if ridged:
            n = (1 - np.abs(n) * 1.7) ** 2 * 2 - 1
        r += a * n
        s += a
        a *= gain
        p *= 2
    return r / s


def tvoro(u, v, p, seed=0, jit=1.0, pv=None):
    """periodic Voronoi: F1, F2, cell id value"""
    pv = pv or p
    x, y = u * p, v * pv
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
    f1 = np.full(u.shape, 9.0)
    f2 = np.full(u.shape, 9.0)
    cid = np.zeros(u.shape)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            cx, cy = ix + dx, iy + dy
            a, b = _hash(np.mod(cx, p), np.mod(cy, pv), seed), _hash(np.mod(cx, p), np.mod(cy, pv), seed + 5)
            d = np.hypot(cx + 0.5 + (a - 0.5) * jit - x, cy + 0.5 + (b - 0.5) * jit - y)
            c = _hash(np.mod(cx, p), np.mod(cy, pv), seed + 9)
            m = d < f1
            f2 = np.where(m, f1, np.minimum(f2, d))
            cid = np.where(m, c, cid)
            f1 = np.where(m, d, f1)
    return f1, f2, cid


def lerp(a, b, t):
    t = np.clip(t, 0, 1)
    if np.ndim(t):
        t = np.asarray(t)[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- fast mesh building
class Soup:
    def __init__(self):
        self.v, self.f, self.c, self.r, self.n = [], [], [], [], 0

    def add(self, v, f, c, r):
        self.v.append(v)
        self.f.append(f + self.n)
        self.c.append(np.broadcast_to(c, v.shape).astype(np.float32))
        self.r.append(np.broadcast_to(r, (len(v),)).astype(np.float32))
        self.n += len(v)

    def ground(self, S, N, fn, pad=0.06):
        """displaced grid; fn(u,v) -> height, colour(...,3), roughness"""
        k = int(N * pad)
        a = (np.arange(-k, N + k + 1)) / N
        U, V = np.meshgrid(a, a, indexing="ij")
        h, c, r = fn(np.mod(U, 1), np.mod(V, 1))
        n = len(a)
        v = np.stack([U * S, V * S, h], -1).reshape(-1, 3)
        i = np.arange(n * n).reshape(n, n)
        q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
        self.add(v, f, np.broadcast_to(c, h.shape + (3,)).reshape(-1, 3), np.broadcast_to(r, h.shape).ravel())
        self.hf = lambda x, y: fn(np.mod(x / S, 1), np.mod(y / S, 1))[0]

    def scatter(self, S, V, F, pos, R, scl, col, rgh=0.8, grad=None, reach=0.1):
        """instances of a template mesh, wrapped around the tile edges"""
        n = len(pos)
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                p = pos + np.array([ox * S, oy * S, 0])
                m = (p[:, 0] > -reach) & (p[:, 0] < S + reach) & (p[:, 1] > -reach) & (p[:, 1] < S + reach)
                if not m.any():
                    continue
                k = m.sum()
                s = scl[m] if np.ndim(scl[0]) else scl[m][:, None].repeat(3, 1)
                W = np.einsum("nij,nvj->nvi", R[m], V[None] * s[:, None]) + p[m][:, None]
                c = np.repeat(col[m][:, None], len(V), 1)
                if grad is not None:
                    c = c * grad[None, :, None]
                f = (F[None] + (np.arange(k) * len(V))[:, None, None]).reshape(-1, 3)
                self.add(W.reshape(-1, 3), f, c.reshape(-1, 3), rgh)

    def build(self, smooth=True):
        v, f, c, r = np.concatenate(self.v), np.concatenate(self.f), np.concatenate(self.c), np.concatenate(self.r)
        me = bpy.data.meshes.new("soup")
        me.vertices.add(len(v))
        me.vertices.foreach_set("co", v.astype(np.float32).ravel())
        me.loops.add(len(f) * 3)
        me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
        me.polygons.add(len(f))
        me.polygons.foreach_set("loop_start", np.arange(0, len(f) * 3, 3, dtype=np.int32))
        me.update(calc_edges=True)
        if smooth:
            me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.concatenate([c, r[:, None]], 1).astype(np.float32).ravel())
        ob = bpy.data.objects.new("soup", me)
        bpy.context.scene.collection.objects.link(ob)
        m = bpy.data.materials.new("soup")
        m.use_nodes = True
        nt = m.node_tree
        p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        at = nt.nodes.new("ShaderNodeAttribute")
        at.attribute_name = "Col"
        nt.links.new(at.outputs["Color"], p.inputs["Base Color"])
        nt.links.new(at.outputs["Alpha"], p.inputs["Roughness"])
        me.materials.append(m)
        return ob


def rand_rot(n, tilt=0.5):
    """random turn round z plus a random tilt"""
    a, b, c = rng.uniform(0, 2 * np.pi, n), rng.normal(0, tilt, n), rng.normal(0, tilt, n)
    Z = np.zeros(n)
    O = np.ones(n)
    Rz = np.stack([np.cos(a), -np.sin(a), Z, np.sin(a), np.cos(a), Z, Z, Z, O], -1).reshape(-1, 3, 3)
    Rx = np.stack([O, Z, Z, Z, np.cos(b), -np.sin(b), Z, np.sin(b), np.cos(b)], -1).reshape(-1, 3, 3)
    Ry = np.stack([np.cos(c), Z, np.sin(c), Z, O, Z, -np.sin(c), Z, np.cos(c)], -1).reshape(-1, 3, 3)
    return Rz @ Rx @ Ry


def pebble(sub=2, rough=0.25, seed=0, flat=0.6, cut=0.0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    V = np.array([v.co[:] for v in bm.verts])
    F = np.array([[v.index for v in f.verts] for f in bm.faces])
    bm.free()
    r = np.random.default_rng(seed)
    if cut:  # angular broken stone: flatten against random planes
        for _ in range(9):
            n = r.normal(size=3)
            n /= np.linalg.norm(n)
            d = V @ n
            V = V - np.maximum(d - r.uniform(0.45, 0.8), 0)[:, None] * n
    V = V * (1 + rough * (vnoise(V[:, 0] * 1.7 + seed * 3 + V[:, 2], V[:, 1] * 1.7 + V[:, 2] * 1.3, seed) - 0.5))[:, None]
    V[:, 2] *= flat
    V /= np.abs(V[:, :2]).max()
    return V, F


def uvh(S, soup, n, sink=0.0):
    p = rng.uniform(0, S, (n, 2))
    z = soup.hf(p[:, 0], p[:, 1]) + sink
    return np.column_stack([p, z])


# ---------------------------------------------------------------- bake
def bake(name, ob, S, res=1024, ao=0.55, aod=None, spp=48):
    sc = bpy.context.scene
    pl = mesh("plane", [(0, 0, 0), (S, 0, 0), (S, S, 0), (0, S, 0)], [(0, 1, 2, 3)], smooth=False)
    lay = pl.data.uv_layers.new(name="UVMap")
    lay.data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1])
    m = bpy.data.materials.new("bk")
    m.use_nodes = True
    pl.data.materials.append(m)
    n = m.node_tree.nodes.new("ShaderNodeTexImage")
    m.node_tree.nodes.active = n
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    ob.select_set(True)
    pl.select_set(True)
    bpy.context.view_layer.objects.active = pl
    sc.world.light_settings.distance = aod or S * 0.06
    b = sc.render.bake
    b.use_selected_to_active = True
    b.cage_extrusion = S
    b.max_ray_distance = 0
    b.margin = 0
    b.target = "IMAGE_TEXTURES"
    out = {}

    def run(kind, sp, data=True, **kw):
        im = bpy.data.images.new(kind, res, res, alpha=False, float_buffer=True)
        n.image = im
        sc.cycles.samples = sp
        bpy.ops.object.bake(type=kind, **kw)
        a = np.zeros(res * res * 4, np.float32)
        im.pixels.foreach_get(a)
        bpy.data.images.remove(im)
        return a.reshape(res, res, 4)[..., :3]

    col = run("DIFFUSE", 4, pass_filter={"COLOR"})
    nor = run("NORMAL", 8, normal_space="TANGENT")
    rgh = run("ROUGHNESS", 2)
    occ = run("AO", spp)[..., :1]
    # light blur against bake noise, wrapping round
    occ = sum(np.roll(occ, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)) / 9
    occ = np.clip(occ / np.percentile(occ, 97), 0, 1)
    c = np.clip(col * (1 - ao + ao * occ), 0, 1)
    c = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - 0.055)
    nn = np.concatenate([nor[..., :2], rgh[..., :1]], -1)
    from PIL import Image

    for suf, a in (("c", c), ("n", nn)):
        Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{T}/{name}_{suf}.png")
    print("TEX", name, "mean", c.reshape(-1, 3).mean(0).round(2), "normal spread", nor[..., :2].std().round(3), flush=True)


# ---------------------------------------------------------------- the textures
def asphalt():
    S, s = 2.0, Soup()

    def g(u, v):
        n = tfbm(u, v, 5, 4, 1)
        cr = tfbm(u + 0.03 * tfbm(u, v, 6, 3, 8), v + 0.03 * tfbm(u, v, 6, 3, 9), 3, 2, 21)
        crack = np.exp(-((cr / 0.006) ** 2)) * ss(0.0, 0.25, tfbm(u, v, 3, 2, 77))
        c = lerp(hexc("2b2b2d"), hexc("3b3a39"), n + 0.5) * (1 - 0.8 * crack)[..., None]
        return n * 0.002 - crack * 0.012, c, 0.92
    s.ground(S, 900, g)
    for k in range(4):
        V, F = pebble(1, 0.2, k, 0.7, 1)
        n = 14000
        p = uvh(S, s, n, -0.001)
        t = rng.random(n)
        col = lerp(hexc("37373a"), hexc("77736d"), t**2.2)
        s.scatter(S, V, F, p, rand_rot(n), rng.uniform(0.0022, 0.0062, n), col, 0.75, reach=0.01)
    bake("asphalt", s.build(), S, ao=0.6, aod=0.02)


def gravel():
    S, s = 1.6, Soup()
    s.ground(S, 400, lambda u, v: (tfbm(u, v, 4, 5, 3) * 0.012, lerp(hexc("4d463d"), hexc("6b6358"), tfbm(u, v, 8, 4, 5) + 0.5), 0.95))
    for k in range(6):
        V, F = pebble(2, 0.3, k, 0.65, 1)
        for n, a, b in ((3200, 0.004, 0.009), (900, 0.009, 0.018), (60, 0.018, 0.034)):
            p = uvh(S, s, n, 0.001)
            t = rng.random(n)
            col = lerp(hexc("6f675d"), hexc("aaa297"), t) * lerp((1.08, 1, 0.92), (0.92, 1, 1.06), rng.random(n))
            s.scatter(S, V, F, p, rand_rot(n), rng.uniform(a, b, n), col, 0.85, reach=0.04)
    bake("gravel", s.build(), S, ao=0.7, aod=0.05)


def scree():
    S, s = 4.0, Soup()
    s.ground(S, 500, lambda u, v: (tfbm(u, v, 3, 5, 3) * 0.06, lerp(hexc("4b423a"), hexc("6a5d50"), tfbm(u, v, 9, 4, 5) + 0.5), 0.95))
    for k in range(7):
        V, F = pebble(3, 0.35, k + 20, 0.6, 1)
        for n, a, b in ((1800, 0.01, 0.025), (420, 0.03, 0.07), (34, 0.08, 0.2)):
            p = uvh(S, s, n, 0.004)
            t = rng.random(n)
            col = lerp(hexc("5a5049"), hexc("8d8276"), t)
            s.scatter(S, V, F, p, rand_rot(n), rng.uniform(a, b, n), col, 0.9, reach=0.22)
    bake("scree", s.build(), S, ao=0.75, aod=0.2)


def grassblade(seg=4, bend=0.8, w=0.05):
    t = np.linspace(0, 1, seg + 1)
    x = np.stack([np.sin(t * bend) / bend, (1 - np.cos(t * bend)) / bend], -1)
    V, F = [], []
    for i, (z, y) in enumerate(x):
        k = w * (1 - t[i] ** 2 * 0.9)
        V += [(-k, y, z), (k, y, z)]
    for i in range(seg):
        a = 2 * i
        F += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
    return np.array(V, float), np.array(F), np.repeat(0.35 + 0.65 * t, 2)


def _grass(name, S, cols, dry, dens, h, soil="3a3020"):
    s = Soup()
    s.ground(S, 200, lambda u, v: (tfbm(u, v, 4, 4, 3) * 0.02, lerp(hexc(soil), hexc("55462f"), tfbm(u, v, 9, 4, 5) + 0.5), 0.95))
    for k in range(7):
        V, F, gr = grassblade(4, 0.7 + 0.25 * k, 0.035 + 0.006 * k)
        n = int(dens * S * S / 7)
        p = uvh(S, s, n)
        cl = tfbm(p[:, 0] / S, p[:, 1] / S, 5, 3, 9)
        t = np.clip(rng.random(n) * 0.7 + cl * 0.8 + 0.1, 0, 1)
        col = lerp(hexc(cols[0]), hexc(cols[1]), t)
        d = rng.random(n) < dry + cl * 0.15
        col[d] = lerp(hexc("8c7b45"), hexc("b5a468"), rng.random(d.sum()))
        s.scatter(S, V, F, p, rand_rot(n, 0.35), rng.uniform(0.6, 1.25, n) * h, col, 0.7, gr, reach=h * 1.3)
    bake(name, s.build(), S, ao=0.65, aod=0.08)


def grass():
    _grass("grass", 2.0, ("38541f", "6f8f3a"), 0.05, 26000, 0.085)


def meadow():
    _grass("meadow", 2.4, ("4a5f28", "8a9a48"), 0.22, 16000, 0.13)


def facets(u, v, p, seed, tilt=1.0):
    """broken faces: every Voronoi cell is its own tilted plane"""
    x, y = u * p, v * p
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
    best = np.full(u.shape, 9.0)
    h = np.zeros(u.shape)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            cx, cy = np.mod(ix + dx, p), np.mod(iy + dy, p)
            ox = ix + dx + 0.5 + (_hash(cx, cy, seed) - 0.5) * 0.9 - x
            oy = iy + dy + 0.5 + (_hash(cx, cy, seed + 5) - 0.5) * 0.9 - y
            d = np.abs(ox) * 0.8 + np.abs(oy) * 0.8 + 0.35 * np.hypot(ox, oy)
            q = _hash(cx, cy, seed + 9) - 0.5 + tilt * (ox * (_hash(cx, cy, seed + 11) - 0.5) + oy * (_hash(cx, cy, seed + 13) - 0.5)) * 2
            h = np.where(d < best, q, h)
            best = np.minimum(d, best)
    return h


def rock():
    S, s = 5.0, Soup()

    def g(u, v):
        w1, w2 = 0.045 * tfbm(u, v, 4, 5, 40), 0.045 * tfbm(u, v, 4, 5, 41)
        a = tfbm(u + w1, v + w2, 3, 7, 1, 0.52, True)
        f = 0.55 * facets(u + w1, v + w2, 4, 3) + 0.30 * facets(u + w2 * 0.7, v + w1 * 0.7, 9, 6) + 0.15 * facets(u + w1 * 0.4, v + w2 * 0.4, 21, 8)
        cr = np.exp(-((tfbm(u + w1, v + w2, 5, 4, 55) / 0.018) ** 2)) * ss(0.0, 0.3, tfbm(u, v, 3, 3, 56))
        fine = tfbm(u, v, 24, 5, 90, 0.62)
        h = 0.17 * a + 0.34 * f - 0.05 * cr + 0.035 * fine
        c = lerp(hexc("67645f"), hexc("a09b92"), 0.45 + 0.45 * a + 0.45 * fine + 0.35 * f)
        c = lerp(c, np.broadcast_to(hexc("83705a"), c.shape), ss(0.0, 0.6, tfbm(u, v, 4, 5, 60)) * 0.55)
        c = lerp(c, np.broadcast_to(hexc("3f3d3a"), c.shape), cr * 0.7)
        li = ss(0.2, 0.45, tfbm(u, v, 14, 5, 71)) * ss(0, 0.4, tfbm(u, v, 3, 3, 72))
        c = lerp(c, np.broadcast_to(hexc("a9a88f"), c.shape), li * 0.5)
        return h, c, 0.9
    s.ground(S, 1000, g)
    bake("rock", s.build(), S, ao=0.8, aod=0.35)


def sandstone():
    S, s = 5.0, Soup()

    def g(u, v):
        w = 0.03 * tfbm(u, v, 2, 5, 40)
        lay = tfbm(np.zeros_like(u) + 0.37, v + w, 14, 4, 3, 0.7)
        lay2 = tfbm(np.zeros_like(u) + 0.11, v + w * 0.6, 40, 3, 4, 0.7)
        a = tfbm(u, v, 5, 6, 5, 0.55)
        h = 0.16 * lay + 0.05 * lay2 + 0.11 * a
        c = lerp(hexc("8a4b2e"), hexc("d39464"), 0.5 + 0.8 * lay + 0.3 * a)
        c = lerp(c, np.broadcast_to(hexc("5f2f20"), c.shape), ss(0.2, 0.6, lay2) * 0.5)
        return h, c, 0.93
    s.ground(S, 1000, g)
    bake("sandstone", s.build(), S, ao=0.8, aod=0.35)


def sand():
    S, s = 4.0, Soup()

    def g(u, v):
        w = 0.02 * tfbm(u, v, 3, 4, 40)
        ph = (v + w) * 26 * 2 * np.pi
        amp = 0.6 + 0.8 * tfbm(u, v, 3, 3, 7)
        rip = (np.sin(ph + 0.6 * np.sin(ph)) * 0.5 + 0.5) * np.clip(amp, 0.1, 1.4)
        fine = tfbm(u, v, 60, 4, 9, 0.7)
        h = 0.02 * rip + 0.03 * tfbm(u, v, 3, 3, 11) + 0.0035 * fine
        c = lerp(hexc("b98a58"), hexc("dcb585"), 0.35 + 0.35 * rip + 0.5 * fine)
        return h, c, 0.95
    s.ground(S, 1000, g)
    bake("sand", s.build(), S, ao=0.5, aod=0.1)


def snow():
    S, s = 3.0, Soup()

    def g(u, v):
        a = tfbm(u + 0.05 * tfbm(u, v, 3, 3, 1), v, 4, 5, 3, 0.45)
        r = np.clip(tfbm(u * 1.0, v + 0.04 * a, 7, 4, 13, 0.5, True), -0.2, 1)
        fine = tfbm(u, v, 90, 4, 9, 0.75)
        c = lerp(hexc("dfe6ee"), hexc("fbfcfd"), 0.5 + 0.6 * a + 0.3 * fine)
        return 0.05 * a + 0.02 * r + 0.003 * fine, c, 0.62 + 0.2 * fine
    s.ground(S, 1000, g)
    bake("snow", s.build(), S, ao=0.3, aod=0.12)


def ice():
    S, s = 3.0, Soup()

    def g(u, v):
        w = 0.05 * tfbm(u, v, 3, 4, 40)
        f1, f2, cid = tvoro(u + w, v + w, 6, 3)
        cr = np.exp(-(((f2 - f1) / 0.03) ** 2))
        g1, g2, _ = tvoro(u + w * 2, v - w, 3, 13)
        cr2 = np.exp(-(((g2 - g1) / 0.02) ** 2))
        sc_ = tfbm(u, v, 5, 6, 3, 0.55)
        c = lerp(hexc("6f9fb8"), hexc("c6dfe9"), 0.4 + 0.8 * sc_ + 0.15 * (cid - 0.5))
        c = lerp(c, np.broadcast_to(hexc("eef7fb"), c.shape), np.clip(cr * 0.6 + cr2, 0, 1) * 0.8)
        fr = ss(0.1, 0.5, tfbm(u, v, 6, 5, 23))
        c = lerp(c, np.broadcast_to(hexc("eef3f6"), c.shape), fr * 0.8)
        return 0.03 * sc_ - 0.01 * cr2 + 0.01 * fr, c, 0.12 + 0.5 * fr + 0.1 * cr
    s.ground(S, 900, g)
    bake("ice", s.build(), S, ao=0.3, aod=0.1)


def dirt():
    S, s = 2.4, Soup()

    def g(u, v):
        a = tfbm(u, v, 5, 6, 3, 0.55)
        b = tfbm(u, v, 34, 4, 5, 0.65)
        c = lerp(hexc("4c3522"), hexc("7d5c3e"), 0.5 + 0.6 * a + 0.35 * b)
        return 0.035 * a + 0.012 * b, c, 0.95
    s.ground(S, 900, g)
    for k in range(5):
        V, F = pebble(2, 0.3, k, 0.7, 1)
        for n, a, b, cc in ((2600, 0.004, 0.012, ("5b4029", "84634a")), (130, 0.012, 0.035, ("7b6f60", "a09482"))):
            p = uvh(S, s, n, 0.0)
            s.scatter(S, V, F, p, rand_rot(n), rng.uniform(a, b, n), lerp(hexc(cc[0]), hexc(cc[1]), rng.random(n)), 0.92, reach=0.04)
    bake("dirt", s.build(), S, ao=0.7, aod=0.07)


def mud():
    S, s = 2.4, Soup()

    def g(u, v):
        a = tfbm(u + 0.04 * tfbm(u, v, 4, 3, 77), v, 5, 6, 3, 0.5)
        lug = np.maximum(0, np.sin((v * 34 + 0.8 * np.sin(u * 2 * np.pi * 2)) * 2 * np.pi)) * np.maximum(0, np.sin((u * 14) * 2 * np.pi))
        tr = np.clip(1.4 - np.abs(((u * 3 + 0.12 * np.sin(v * 2 * np.pi)) % 1) - 0.5) * 7, 0, 1)
        b = tfbm(u, v, 26, 4, 5, 0.6)
        h = 0.045 * a + 0.03 * lug * tr - 0.03 * tr + 0.008 * b
        wet = ss(0.0, -0.035, h)
        c = lerp(hexc("4a3320"), hexc("6e4e32"), 0.5 + 0.7 * a + 0.4 * b)
        c = lerp(c, np.broadcast_to(hexc("2c1e13"), c.shape), wet * 0.75)
        return h, c, 0.8 - 0.66 * wet
    s.ground(S, 1000, g)
    V, F = pebble(2, 0.3, 3, 0.8, 0.5)
    n = 1400
    s.scatter(S, V, F, uvh(S, s, n), rand_rot(n), rng.uniform(0.005, 0.017, n), lerp(hexc("4a3320"), hexc("73533a"), rng.random(n)), 0.7, reach=0.03)
    bake("mud", s.build(), S, ao=0.7, aod=0.07)


def cracked():
    S, s = 3.0, Soup()

    def g(u, v):
        w = 0.02 * tfbm(u, v, 6, 4, 40)
        f1, f2, cid = tvoro(u + w, v + w, 9, 3)
        g1, g2, gid = tvoro(u + w, v + w, 22, 13)
        e = f2 - f1
        plate = ss(0.02, 0.16, e)
        curl = 0.012 * (1 - ss(0.1, 0.5, e)) * plate
        cr2 = ss(0.0, 0.08, g2 - g1)
        n = tfbm(u, v, 20, 5, 5, 0.6)
        c = lerp(hexc("a17f59"), hexc("c9a87c"), 0.5 + 0.5 * n + 0.4 * (cid - 0.5))
        c = lerp(np.broadcast_to(hexc("4b3522"), c.shape), c, plate)
        return 0.05 * plate + curl + 0.006 * cr2 + 0.004 * n, c, 0.95
    s.ground(S, 1000, g)
    bake("cracked", s.build(), S, ao=0.7, aod=0.08)


def reef():
    S, s = 3.0, Soup()

    def g(u, v):
        a = tfbm(u, v, 4, 6, 3, 0.55, True)
        f1, f2, cid = tvoro(u, v, 26, 3)
        g1, _, gid = tvoro(u, v, 9, 9)
        bump = np.sqrt(np.clip(1 - (f1 / 0.6) ** 2, 0, 1))
        k = ss(0.45, 0.6, gid)
        h = 0.12 * a + 0.03 * bump * k + 0.05 * (1 - g1) + 0.01 * tfbm(u, v, 40, 3, 7)
        c = lerp(hexc("6b6350"), hexc("9c8f74"), 0.5 + 0.5 * a)
        for lo, hi, q in ((0.0, 0.16, "8c5a6a"), (0.3, 0.42, "b06a4a"), (0.62, 0.74, "6b7a45"), (0.86, 1.0, "a08aa8")):
            mm = ((gid > lo) & (gid < hi)).astype(float) * ss(0.7, 0.3, g1)
            c = lerp(c, np.broadcast_to(hexc(q), c.shape), mm * 0.75)
        c = c * (0.7 + 0.5 * bump * k)[..., None]
        return h, c, 0.9
    s.ground(S, 1000, g)
    bake("reef", s.build(), S, ao=0.85, aod=0.18)


def leather():
    S, s = 0.3, Soup()

    def g(u, v):
        w = 0.01 * tfbm(u, v, 5, 3, 40)
        f1, f2, cid = tvoro(u + w, v + w, 70, 3)
        g1, g2, _ = tvoro(u + w, v + w, 32, 23)
        cr = tfbm(u, v + 0.05 * tfbm(u, v, 3, 3, 4), 4, 3, 5, 0.5, True)
        h = 0.0007 * ss(0, 0.3, f2 - f1) + 0.0008 * ss(0, 0.25, g2 - g1) + 0.0012 * tfbm(u, v, 5, 4, 8) - 0.0012 * np.clip(cr - 0.55, 0, 1)
        c = lerp((0.62, 0.62, 0.62), (0.95, 0.95, 0.95), 0.5 + 0.5 * tfbm(u, v, 5, 4, 6) + 0.25 * ss(0, 0.25, g2 - g1))
        return h, c, 0.5 + 0.2 * (1 - ss(0, 0.3, f2 - f1))
    s.ground(S, 1000, g)
    bake("leather", s.build(), S, res=512, ao=0.7, aod=0.004)


def fabric():
    S, s = 0.05, Soup()

    def g(u, v):
        n = 28
        x, y = u * n, v * n
        ov = (np.floor(x) + np.floor(y)) % 2
        a, b = np.abs((x % 1) - 0.5) * 2, np.abs((y % 1) - 0.5) * 2
        over = np.sqrt(np.clip(1 - a**2 * 0.9, 0, 1)) * (0.6 + 0.4 * np.cos((y % 1 - 0.5) * np.pi))
        under = np.sqrt(np.clip(1 - b**2 * 0.9, 0, 1)) * (0.6 + 0.4 * np.cos((x % 1 - 0.5) * np.pi))
        h = np.where(ov > 0, over, under)
        fr = tfbm(u, v, 60, 3, 3, 0.7)
        c = lerp((0.55, 0.55, 0.55), (1, 1, 1), 0.2 + 0.75 * h + 0.35 * fr)
        return 0.0006 * h + 0.0002 * fr, c, 0.88
    s.ground(S, 900, g)
    bake("fabric", s.build(), S, res=512, ao=0.6, aod=0.0014)


def bark():
    S, s = 1.0, Soup()

    def g(u, v):
        w = 0.03 * tfbm(u, v, 4, 4, 40)
        f1, f2, cid = tvoro(u + w, v + w * 2, 12, 3, 0.9, 4)
        e = ss(0.0, 0.3, f2 - f1)
        n = tfbm(u, v, 12, 5, 5, 0.6)
        c = lerp(hexc("2f241c"), hexc("7b6655"), e * 0.7 + 0.3 * n + 0.2 * (cid - 0.5))
        return 0.03 * e + 0.012 * n + 0.012 * (cid - 0.5), c, 0.95
    s.ground(S, 900, g)
    bake("bark", s.build(), S, res=512, ao=0.8, aod=0.05)


def wood():
    S, s = 1.2, Soup()

    def g(u, v):
        n = 6
        k = np.floor(u * n)
        e = np.abs((u * n) % 1 - 0.5) * 2
        off = _hash(k.astype(int), k.astype(int) * 0, 4)
        gr = tfbm(u + off, np.mod(v * 1 + off, 1) * 0 + v, 3, 3, 9)
        rings = np.sin((u * 60 + 7 * tfbm(u, v, 3, 3, 12) + off * 40) * 2 * np.pi) * 0.5 + 0.5
        fine = tnoise(u, v * 0 + 0.3, 256, 3) * 0.5 + tfbm(u, v, 8, 5, 4) * 0.5
        gap = ss(0.93, 1.0, e)
        c = lerp(hexc("7a5836"), hexc("b08a5c"), 0.25 + 0.45 * rings + 0.5 * fine + 0.4 * (off - 0.5) + 0.2 * gr)
        c = c * (1 - 0.8 * gap)[..., None]
        return 0.0015 * rings + 0.002 * fine - 0.012 * gap, c, 0.75
    s.ground(S, 900, g)
    bake("wood", s.build(), S, ao=0.6, aod=0.02)


def concrete():
    S, s = 2.0, Soup()

    def g(u, v):
        a = tfbm(u, v, 3, 7, 3, 0.55)
        f1, _, cid = tvoro(u, v, 40, 3)
        pit = ss(0.22, 0.1, f1) * (cid > 0.8)
        c = lerp(hexc("8b8a86"), hexc("b3b1ab"), 0.5 + 0.6 * a) * (1 - 0.5 * pit)[..., None]
        return 0.004 * a - 0.006 * pit + 0.0006 * tfbm(u, v, 128, 2, 9), c, 0.85
    s.ground(S, 900, g)
    bake("concrete", s.build(), S, res=512, ao=0.6, aod=0.02)


def water():
    """normal map of a rippled surface plus a foam mask in the colour"""
    S, s = 4.0, Soup()
    waves = [(int(rng.integers(-7, 8)), int(rng.integers(-7, 8)), rng.uniform(0, 6.28)) for _ in range(46)]

    def g(u, v):
        h = 0
        for a, b, p in waves:
            k = math.hypot(a, b)
            if k < 1.5:
                continue
            ph = (a * u + b * v) * 2 * np.pi + p + 0.7 * tnoise(u, v, 3, 3)
            h = h + (np.sin(ph) * 0.5 + 0.5) ** 1.6 / k**1.25
        h = h * 0.045 + 0.012 * tfbm(u, v, 12, 5, 5, 0.55, True)
        w = 0.05 * tfbm(u, v, 5, 4, 40)
        f1, f2, _ = tvoro(u + w, v + w, 9, 3)
        g1, g2, _ = tvoro(u - w, v + w, 21, 33)
        foam = np.maximum(np.exp(-(((f2 - f1) / 0.12) ** 2)), 0.75 * np.exp(-(((g2 - g1) / 0.16) ** 2)))
        foam = foam * (0.55 + 0.9 * tfbm(u, v, 5, 5, 60)) + 0.35 * tfbm(u, v, 30, 4, 61, 0.7)
        return h, np.clip(foam, 0, 1)[..., None] * np.ones(3), 0.05
    s.ground(S, 900, g)
    bake("water", s.build(), S, ao=0.0, aod=0.1, spp=1)


def forest():
    """needles, twigs, moss and stones under the pines"""
    S, s = 2.0, Soup()

    def g(u, v):
        a = tfbm(u, v, 4, 5, 3)
        c = lerp(hexc("3d2d1d"), hexc("5b452d"), 0.5 + a)
        c = lerp(c, np.broadcast_to(hexc("4a5a24"), c.shape), ss(0.1, 0.35, tfbm(u, v, 4, 5, 30)) * 0.85)
        return 0.04 * a + 0.006 * tfbm(u, v, 40, 3, 4), c, 0.95
    s.ground(S, 500, g)
    V, F, _ = grassblade(3, 0.3, 0.012)
    V = V[:, [0, 2, 1]]
    n = 26000
    p = uvh(S, s, n, 0.002)
    s.scatter(S, V, F, p, rand_rot(n, 0.12), rng.uniform(0.03, 0.07, n), lerp(hexc("5a3c22"), hexc("96683a"), rng.random(n)), 0.85, reach=0.08)
    tw = np.array([(math.cos(a) * r, y, math.sin(a) * r) for y, r in ((-1, 0.018), (0, 0.022), (1, 0.012)) for a in np.linspace(0, 2 * np.pi, 6, endpoint=False)])
    tf = np.array([(i * 6 + j, i * 6 + (j + 1) % 6, i * 6 + 6 + (j + 1) % 6) for i in range(2) for j in range(6)] + [(i * 6 + j, i * 6 + 6 + (j + 1) % 6, i * 6 + 6 + j) for i in range(2) for j in range(6)])
    n = 160
    s.scatter(S, tw, tf, uvh(S, s, n, 0.004), rand_rot(n, 0.08), rng.uniform(0.05, 0.16, n), lerp(hexc("4c3a2a"), hexc("76604a"), rng.random(n)), 0.9, reach=0.18)
    V, F = pebble(2, 0.3, 5, 0.6, 1)
    n = 90
    s.scatter(S, V, F, uvh(S, s, n), rand_rot(n), rng.uniform(0.01, 0.04, n), lerp(hexc("6b6862"), hexc("97938a"), rng.random(n)), 0.9, reach=0.05)
    V, F, gr = grassblade(4, 1.0, 0.04)
    n = 2600
    p = uvh(S, s, n)
    p = p[tfbm(p[:, 0] / S, p[:, 1] / S, 4, 5, 30) > 0.12]
    n = len(p)
    s.scatter(S, V, F, p, rand_rot(n, 0.4), rng.uniform(0.04, 0.09, n), lerp(hexc("3d5a1e"), hexc("6c8a36"), rng.random(n)), 0.7, gr, reach=0.1)
    bake("forest", s.build(), S, ao=0.7, aod=0.07)


if __name__ == "__main__":
    for nm in sys.argv[1:]:
        t0 = time.time()
        reset()
        globals()[nm]()
        print("  %.1fs" % (time.time() - t0), flush=True)
