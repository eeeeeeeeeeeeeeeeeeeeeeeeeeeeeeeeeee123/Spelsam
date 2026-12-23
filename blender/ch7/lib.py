"""Modelling toolkit for chapter 7: runs inside Blender (bpy).

Everything in chapter 7 is built from Python in Blender: meshes, materials,
baked ambient occlusion, tiling textures and the rendered skies.
Units are metres, Z is up (the glTF exporter turns that into Y up).
"""
import bpy, bmesh, math, os, sys, time
import numpy as np
from mathutils import Matrix, Vector, Euler

OUT = os.environ.get("C7_OUT", "/home/user/blend/out")
os.makedirs(OUT, exist_ok=True)
RNG = np.random.default_rng(7)


def reset(samples=16):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    w = bpy.data.worlds.new("world")
    sc.world = w
    return sc


# ------------------------------------------------------------------ materials
def mat(name, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0, tex=None, uv=1.0, emit=None, alpha=1.0, double=False, **extra):
    """A Principled material. `tex` names a tiling texture of the shared library;
    the game attaches it (scale `uv` = repeats per metre)."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    c = tuple(color) + (1.0,) if len(color) == 3 else tuple(color)
    p.inputs["Base Color"].default_value = c
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if emit:
        p.inputs["Emission Color"].default_value = tuple(emit[:3]) + (1.0,)
        p.inputs["Emission Strength"].default_value = emit[3] if len(emit) > 3 else 1.0
    if alpha < 1:
        p.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    m.use_backface_culling = not double
    if tex:
        m["tex"] = tex
        m["uvs"] = uv
    for k, v in extra.items():
        m[k] = v
    return m


def hexc(h):
    """#rrggbb (sRGB) to linear."""
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


# ------------------------------------------------------------------ mesh basics
def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def mesh(name, verts, faces, m=None, smooth=True, uv=None, col=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], [tuple(int(i) for i in f) for f in faces])
    me.update()
    ob = link(bpy.data.objects.new(name, me))
    if m:
        me.materials.append(m)
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if uv is not None:
        setuv(ob, uv)
    if col is not None:
        setcol(ob, col)
    return ob


def setuv(ob, vuv):
    me = ob.data
    lay = me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]
    vi = np.zeros(len(me.loops), int)
    me.loops.foreach_get("vertex_index", vi)
    lay.data.foreach_set("uv", np.asarray(vuv, float)[vi].ravel())


def setcol(ob, col):
    """Per-vertex linear colour (n,3)."""
    me = ob.data
    at = me.color_attributes.get("Col") or me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    c = np.ones((len(me.vertices), 4))
    c[:, :3] = col
    at.data.foreach_set("color", c.ravel())
    me.color_attributes.active_color = at


def getco(ob):
    a = np.zeros(len(ob.data.vertices) * 3)
    ob.data.vertices.foreach_get("co", a)
    return a.reshape(-1, 3)


def setco(ob, co):
    ob.data.vertices.foreach_set("co", np.asarray(co, float).ravel())
    ob.data.update()


def active(ob):
    bpy.context.view_layer.update()
    for o in [q for q in bpy.context.view_layer.objects if q]:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def apply_mods(ob):
    active(ob)
    for md in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=md.name)
    return ob


def apply_tf(ob):
    ob.data.transform(ob.matrix_basis)
    ob.matrix_basis = Matrix.Identity(4)
    return ob


def place(ob, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0, apply=True):
    s = (scale,) * 3 if np.isscalar(scale) else scale
    ob.matrix_basis = Matrix.LocRotScale(Vector(loc), Euler(rot), Vector(s))
    return apply_tf(ob) if apply else ob


def bevel(ob, w=0.01, seg=2, angle=35, apply=True):
    md = ob.modifiers.new("bv", "BEVEL")
    md.width = w
    md.segments = seg
    md.limit_method = "ANGLE"
    md.angle_limit = math.radians(angle)
    md.harden_normals = False
    return apply_mods(ob) if apply else ob


def subsurf(ob, lv=2):
    md = ob.modifiers.new("ss", "SUBSURF")
    md.levels = lv
    return apply_mods(ob)


def decimate(ob, ratio):
    md = ob.modifiers.new("dc", "DECIMATE")
    md.ratio = ratio
    return apply_mods(ob)


def sharp(ob, angle=35):
    """Smooth shading with hard edges above the angle."""
    active(ob)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    return apply_mods(ob)


def boolean(ob, cutter, op="DIFFERENCE", rm=True):
    md = ob.modifiers.new("bo", "BOOLEAN")
    md.object = cutter
    md.operation = op
    md.solver = "EXACT"
    apply_mods(ob)
    if rm:
        bpy.data.objects.remove(cutter, do_unlink=True)
    return ob


def join(obs, name=None):
    obs = [o for o in obs if o]
    # joining needs the same attribute layout everywhere
    anycol = any("Col" in o.data.color_attributes for o in obs)
    for o in obs:
        if not o.data.uv_layers:
            boxuv(o)
        if anycol and "Col" not in o.data.color_attributes:
            setcol(o, np.ones((len(o.data.vertices), 3)))
    bpy.context.view_layer.update()
    for o in [q for q in bpy.context.view_layer.objects if q]:
        o.select_set(False)
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1:
        bpy.ops.object.join()
    r = bpy.context.view_layer.objects.active
    if name:
        r.name = name
        r.data.name = name
    return r


def copy(ob, name=None):
    o = ob.copy()
    o.data = ob.data.copy()
    link(o)
    if name:
        o.name = name
    return o


def mirror_x(ob, name=None):
    """A mirrored copy (left hand from right hand)."""
    o = copy(ob, name)
    co = getco(o)
    co[:, 0] *= -1
    setco(o, co)
    o.data.flip_normals()
    return o


# ------------------------------------------------------------------ primitives
def box(size, loc=(0, 0, 0), rot=(0, 0, 0), bv=0.0, seg=2, m=None, name="box"):
    x, y, z = [s / 2 for s in size]
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = mesh(name, v, f, m, smooth=False)
    if bv:
        bevel(ob, min(bv, min(size) * 0.49), seg)
        sharp(ob, 40)
    return place(ob, loc, rot)


AXR = {"z": (0, 0, 0), "x": (0, math.pi / 2, 0), "y": (-math.pi / 2, 0, 0)}


def cyl(r, h, loc=(0, 0, 0), axis="z", seg=24, r2=None, bv=0.0, m=None, rot=None, name="cyl", caps=True):
    r2 = r if r2 is None else r2
    prof = [(r, -h / 2), (r2, h / 2)]
    if bv:
        prof = [(r - bv, -h / 2), (r - bv * 0.3, -h / 2 + bv * 0.3), (r, -h / 2 + bv), (r2, h / 2 - bv), (r2 - bv * 0.3, h / 2 - bv * 0.3), (r2 - bv, h / 2)]
    ob = lathe(prof, seg, m, name=name, caps=caps)
    return place(ob, loc, rot if rot is not None else AXR[axis])


def lathe(prof, seg=32, m=None, name="lathe", caps=False, angle=40, loc=(0, 0, 0), rot=(0, 0, 0)):
    prof = [(max(r, 0.0), z) for r, z in prof]
    v, f = [], []
    a = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    for r, z in prof:
        for t in a:
            v.append((r * math.cos(t), r * math.sin(t), z))
    n = len(prof)
    for i in range(n - 1):
        for j in range(seg):
            k = (j + 1) % seg
            f.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
    if caps:
        f.append(tuple(range(seg - 1, -1, -1)))
        f.append(tuple((n - 1) * seg + j for j in range(seg)))
    ob = mesh(name, v, f, m)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    sharp(ob, angle)
    return place(ob, loc, rot)


def sphere(r, loc=(0, 0, 0), scale=(1, 1, 1), seg=24, rings=14, m=None, rot=(0, 0, 0), name="sph"):
    prof = [(r * math.sin(t), -r * math.cos(t)) for t in np.linspace(0, math.pi, rings)]
    ob = lathe(prof, seg, m, name=name, angle=180)
    return place(ob, loc, rot, scale)


def spline(pts, n=8, closed=False):
    """Catmull-Rom through the points, n samples per segment."""
    p = np.asarray(pts, float)
    if len(p) < 3:
        return np.array([p[0] + (p[-1] - p[0]) * t for t in np.linspace(0, 1, n + 1)])
    if closed:
        q = np.vstack([p[-1], p, p[0], p[1]])
        m = len(p)
    else:
        q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
        m = len(p) - 1
    out = []
    for i in range(m):
        a, b, c, d = q[i], q[i + 1], q[i + 2], q[i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed:
        out.append(p[-1])
    return np.array(out)


def frames(p, up=(0, 0, 1)):
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-12
    n0 = np.cross(t[0], up)
    if np.linalg.norm(n0) < 1e-3:
        n0 = np.cross(t[0], (1, 0, 0))
    n = [n0 / np.linalg.norm(n0)]
    for i in range(1, len(p)):
        v = n[-1] - t[i] * np.dot(n[-1], t[i])
        n.append(v / (np.linalg.norm(v) + 1e-12))
    n = np.array(n)
    return t, n, np.cross(t, n)


def tube(pts, r=0.01, seg=12, n=8, m=None, name="tube", caps=True, sm=True, flat=1.0, up=(0, 0, 1)):
    p = spline(pts, n) if sm else np.asarray(pts, float)
    if np.isscalar(r):
        rr = np.full(len(p), r)
    else:
        rr = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, len(r)), r)
    _, a, b = frames(p, up)
    ang = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    v = np.concatenate([p[i] + rr[i] * (np.cos(ang)[:, None] * a[i] + flat * np.sin(ang)[:, None] * b[i]) for i in range(len(p))])
    f = []
    for i in range(len(p) - 1):
        for j in range(seg):
            k = (j + 1) % seg
            f.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
    if caps:
        f.append(tuple(range(seg - 1, -1, -1)))
        f.append(tuple((len(p) - 1) * seg + j for j in range(seg)))
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    ob = mesh(name, v, f, m)
    recalc(ob)
    sharp(ob, 50)
    return ob


def recalc(ob):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def loft(secs, m=None, name="loft", closed=True, caps=True, smooth=180):
    """Skin over a list of equally long point rings."""
    s = [np.asarray(q, float) for q in secs]
    k = len(s[0])
    v = np.concatenate(s)
    f = []
    for i in range(len(s) - 1):
        for j in range(k if closed else k - 1):
            l = (j + 1) % k
            f.append((i * k + j, i * k + l, (i + 1) * k + l, (i + 1) * k + j))
    if caps and closed:
        f.append(tuple(range(k - 1, -1, -1)))
        f.append(tuple((len(s) - 1) * k + j for j in range(k)))
    ob = mesh(name, v, f, m)
    recalc(ob)
    if smooth < 180:
        sharp(ob, smooth)
    return ob


def extrude(poly, h, m=None, name="ext", bv=0.0, loc=(0, 0, 0), rot=(0, 0, 0), seg=2):
    """2D polygon (x,y) extruded along z, centred."""
    k = len(poly)
    v = [(x, y, -h / 2) for x, y in poly] + [(x, y, h / 2) for x, y in poly]
    f = [tuple(range(k - 1, -1, -1)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)]
    ob = mesh(name, v, f, m, smooth=False)
    recalc(ob)
    if bv:
        bevel(ob, bv, seg)
        sharp(ob, 40)
    return place(ob, loc, rot)


def text(s, size=0.1, depth=0.004, m=None, loc=(0, 0, 0), rot=(0, 0, 0), align="CENTER", name="text", bold=False):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = s
    cu.size = size
    cu.extrude = depth / 2
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.resolution_u = 3
    ob = link(bpy.data.objects.new(name, cu))
    active(ob)
    bpy.ops.object.convert(target="MESH")
    ob = bpy.context.view_layer.objects.active
    if bold:
        md = ob.modifiers.new("so", "SOLIDIFY")
    if m:
        ob.data.materials.clear()
        ob.data.materials.append(m)
    return place(ob, loc, rot)


# ------------------------------------------------------------------ signed distance modelling (organic shapes)
class Sdf:
    """Smoothly blended capsules / ellipsoids turned into a mesh: hands, people, animals, rocks."""

    def __init__(self, k=0.01):
        self.parts = []
        self.k = k

    def cap(self, a, b, ra, rb=None, k=None, col=None):
        self.parts.append(("cap", np.array(a, float), np.array(b, float), ra, ra if rb is None else rb, k, col))
        return self

    def ell(self, c, r, rot=(0, 0, 0), k=None, col=None):
        R = np.array(Euler(rot).to_matrix()).T
        self.parts.append(("ell", np.array(c, float), np.array(r, float), R, None, k, col))
        return self

    def sub(self, c, r, rot=(0, 0, 0), k=None):
        R = np.array(Euler(rot).to_matrix()).T
        self.parts.append(("sub", np.array(c, float), np.array(r, float), R, None, k, None))
        return self

    def path(self, pts, rs, k=None):
        for i in range(len(pts) - 1):
            self.cap(pts[i], pts[i + 1], rs[i], rs[i + 1], k)
        return self

    def dist(self, P):
        d = None
        for kind, a, b, c, e, k, _ in self.parts:
            k = self.k if k is None else k
            if kind == "cap":
                ab = b - a
                t = np.clip(((P - a) @ ab) / (ab @ ab + 1e-12), 0, 1)
                q = np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - (c + (e - c) * t)
            else:
                L = (P - a) @ c.T
                s = np.linalg.norm(L / b, axis=-1)
                s2 = np.linalg.norm(L / (b * b), axis=-1) + 1e-9
                q = s * (s - 1) / s2
            if d is None:
                d = q
            elif kind == "sub":
                h = np.clip(0.5 - 0.5 * (d + q) / k, 0, 1)
                d = d + (-q - d) * h + k * h * (1 - h)
            else:
                h = np.clip(0.5 + 0.5 * (d - q) / k, 0, 1)
                d = d + (q - d) * h - k * h * (1 - h)
        return d

    def mesh(self, res, m=None, name="sdf", noise=None, pad=0.03, smooth=0, post=None):
        from skimage.measure import marching_cubes

        lo, hi = [], []
        for kind, a, b, c, e, k, _ in self.parts:
            if kind == "cap":
                r = max(c, e)
                lo += [np.minimum(a, b) - r]
                hi += [np.maximum(a, b) + r]
            elif kind == "ell":
                r = b.max()
                lo += [a - r]
                hi += [a + r]
        lo = np.min(lo, 0) - pad
        hi = np.max(hi, 0) + pad
        ax = [np.arange(lo[i], hi[i] + res, res) for i in range(3)]
        G = np.stack(np.meshgrid(*ax, indexing="ij"), -1)
        D = np.empty(G.shape[:3])
        for i in range(G.shape[0]):
            D[i] = self.dist(G[i])
        if noise:
            D = D + noise(G)
        if post:
            D = post(D, G)
        v, f, _, _ = marching_cubes(D, 0.0, spacing=(res,) * 3)
        ob = mesh(name, v + lo, f[:, ::-1], m)
        recalc(ob)
        if smooth:
            md = ob.modifiers.new("sm", "SMOOTH")
            md.factor = 0.5
            md.iterations = smooth
            apply_mods(ob)
        return ob


# ------------------------------------------------------------------ uv, noise, ambient occlusion
def boxuv(ob, scale=1.0):
    me = ob.data
    lay = me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]
    co = getco(ob)
    n = len(me.loops)
    vi = np.zeros(n, int)
    me.loops.foreach_get("vertex_index", vi)
    pn = np.zeros(len(me.polygons) * 3)
    me.polygons.foreach_get("normal", pn)
    pn = np.abs(pn.reshape(-1, 3))
    lt = np.zeros(len(me.polygons), int)
    me.polygons.foreach_get("loop_total", lt)
    ax = np.repeat(np.argmax(pn, 1), lt)
    P = co[vi] * scale
    uv = np.where((ax == 0)[:, None], P[:, [1, 2]], np.where((ax == 1)[:, None], P[:, [0, 2]], P[:, [0, 1]]))
    lay.data.foreach_set("uv", uv.ravel())
    return ob


def tint(ob, col):
    """Multiply the vertex colour."""
    me = ob.data
    if "Col" not in me.color_attributes:
        setcol(ob, np.ones((len(me.vertices), 3)))
    a = me.color_attributes["Col"]
    c = np.zeros(len(me.vertices) * 4)
    a.data.foreach_get("color", c)
    c = c.reshape(-1, 4)
    c[:, :3] *= col
    a.data.foreach_set("color", c.ravel())
    return ob


def bake_ao(obs, dist=0.5, samples=24, strength=1.0, ground=None, spread=True):
    """Bakes ambient occlusion from Cycles into the vertex colours."""
    sc = bpy.context.scene
    sc.cycles.samples = samples
    sc.world.light_settings.distance = dist
    sc.render.bake.target = "VERTEX_COLORS"
    roots, home = [], {}
    if spread:  # models are all built around the origin: put them apart while baking
        for ob in obs:
            r = ob
            while r.parent:
                r = r.parent
            if r not in roots:
                roots.append(r)
        for i, r in enumerate(roots):
            home[r.name] = r.location.copy()
            r.location.x += i * 60
        bpy.context.view_layer.update()
    g = None
    if ground is not None:
        g = box((60 * len(roots) + 80, 60, 0.02), (30 * len(roots), 0, ground - 0.011))
        g.data.materials.append(mat("_ao", (1, 1, 1)))
    bpy.context.view_layer.update()
    for o in [q for q in bpy.context.view_layer.objects if q]:
        o.select_set(False)
    old = {}
    for ob in obs:
        me = ob.data
        if not me.materials:
            me.materials.append(mat("_ao", (1, 1, 1)))
        old[ob.name] = None
        if "Col" in me.color_attributes:
            c = np.zeros(len(me.vertices) * 4)
            me.color_attributes["Col"].data.foreach_get("color", c)
            old[ob.name] = c.reshape(-1, 4)[:, :3]
        else:
            me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        me.color_attributes.active_color = me.color_attributes["Col"]
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
    bpy.ops.object.bake(type="AO")
    for ob in obs:
        me = ob.data
        c = np.zeros(len(me.vertices) * 4)
        a = me.color_attributes["Col"]
        a.data.foreach_get("color", c)
        c = c.reshape(-1, 4)
        ao = 1 - strength * (1 - np.clip(c[:, :1], 0, 1))
        ao = ao ** 0.8
        c[:, :3] = ao if old[ob.name] is None else ao * old[ob.name]
        c[:, 3] = 1
        a.data.foreach_set("color", c.ravel())
    if g:
        bpy.data.objects.remove(g, do_unlink=True)
    for r in roots:
        r.location = home[r.name]
    bpy.context.view_layer.update()
    return obs


def _hash(ix, iy, seed):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + seed * 1274126177) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFF) / 0xFFFFFF


def vnoise(x, y, seed=0):
    ix, iy = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - ix, y - iy
    ux, uy = fx * fx * fx * (fx * (fx * 6 - 15) + 10), fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    a, b = _hash(ix, iy, seed), _hash(ix + 1, iy, seed)
    c, d = _hash(ix, iy + 1, seed), _hash(ix + 1, iy + 1, seed)
    return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy


def fbm(x, y, oct=6, seed=0, lac=2.03, gain=0.5, ridged=False):
    v = np.zeros_like(np.asarray(x, float))
    a, s = 1.0, 0.0
    c, sn = math.cos(0.6), math.sin(0.6)
    for i in range(oct):
        n = vnoise(x, y, seed + i * 17)
        if ridged:
            n = 1 - np.abs(2 * n - 1)
            n = n * n
        v += a * n
        s += a
        a *= gain
        x, y = (c * x - sn * y) * lac + 13.7, (sn * x + c * y) * lac + 7.1
    return v / s


def jitter(ob, amp, scale, seed=0):
    """Roughen a surface along its normals."""
    co = getco(ob)
    n = np.zeros_like(co).ravel()
    ob.data.vertices.foreach_get("normal", n)
    n = n.reshape(-1, 3)
    p = co * scale
    v = (fbm(p[:, 0] + p[:, 2] * 0.7, p[:, 1] + p[:, 2] * 0.9, 4, seed) - 0.5) * 2
    setco(ob, co + n * (v * amp)[:, None])
    return ob


# ------------------------------------------------------------------ export
def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    return link(e)


def parent(child, par):
    child.parent = par
    return child


def export(fname, obs=None):
    bpy.context.view_layer.update()
    for o in [q for q in bpy.context.view_layer.objects if q]:
        o.select_set(obs is None or o in obs)
    p = os.path.join(OUT, fname + ".glb")
    for o in bpy.data.objects:
        if o.type == "MESH" and not o.data.uv_layers:
            boxuv(o)
    bpy.ops.export_scene.gltf(
        filepath=p, export_format="GLB", use_selection=True, export_extras=True, export_yup=True,
        export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True,
        export_normals=True, export_tangents=False, export_apply=True, export_animations=False, export_image_format="AUTO",
    )
    big = sorted(((len(o.data.polygons), o.name) for o in bpy.data.objects if o.type == "MESH" and (obs is None or o in obs)), reverse=True)
    print("BIG", [f"{n}:{c}" for c, n in big[:9]])
    print("EXPORT", fname, os.path.getsize(p) // 1024, "KB", sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"), "polys")
    return p


def shot(path, cam=(3, -4, 2), look=(0, 0, 0.5), fov=45, res=(640, 480), spp=24, sun=3.0, sky=0.7):
    """Quick Cycles preview."""
    sc = bpy.context.scene
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    link(c)
    c.location = cam
    c.rotation_euler = (Vector(look) - Vector(cam)).to_track_quat("-Z", "Y").to_euler()
    c.data.angle = math.radians(fov)
    c.data.clip_start = 0.005
    c.data.clip_end = 20000
    L = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    link(L)
    L.data.energy = sun
    L.rotation_euler = (0.7, 0.3, 0.8)
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.6, 0.75, 1, 1)
    bg.inputs[1].default_value = sky
    sc.camera = c
    sc.cycles.samples = spp
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(c, do_unlink=True)
    bpy.data.objects.remove(L, do_unlink=True)
