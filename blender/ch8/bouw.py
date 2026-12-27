"""Rooms with baked light. A building is a list of rooms (rectangles in game axes: x to the right,
z towards you) with doors and windows between them. Walls, floors and ceilings get a light map,
furniture gets its light per corner, and people read theirs from a grid of light probes.
Everything is lit by Cycles, bounced light included."""
from zbody import *
import json, base64, time, faulthandler

if os.environ.get("TRACE"):
    faulthandler.dump_traceback_later(int(os.environ["TRACE"]), repeat=True)
from PIL import Image

LM = 4.0  # brightest value in the light map


def texmean(t):
    p = f"{OUT}/tex/{t}_c.png"
    if not os.path.exists(p):
        return np.array((0.4, 0.4, 0.4))
    a = np.asarray(Image.open(p).convert("RGB").resize((32, 32)), float) / 255
    return (a**2.2).reshape(-1, 3).mean(0)


class Huis:
    def __init__(self, name):
        self.name = name
        self.rooms, self.doors, self.wins = [], [], []
        self.q = []  # static quads: 4 corners in Blender axes, material
        self.props, self.cols, self.spots, self.lights = [], [], {}, []
        self.extra = {}

    # ------------------------------------------------ plan (game axes)
    def room(self, n, x0, z0, x1, z1, h=2.6, floor=None, wall=None, ceil=None, y=0.0, ramp=None, plint=None, low=None, open_=(), sides="nsew"):
        """ramp = (axis, y at the low coordinate, y at the high one); low = (height, material) for the lower part of the walls"""
        r = dict(n=n, x0=x0, z0=z0, x1=x1, z1=z1, h=h, floor=floor, wall=wall, ceil=ceil, y=y, ramp=ramp, plint=plint, low=low, open=open_, sides=sides)
        self.rooms.append(r)
        return r

    def fy(self, r, x, z):
        if not r["ramp"]:
            return r["y"]
        ax, a, b = r["ramp"]
        t = (x - r["x0"]) / (r["x1"] - r["x0"]) if ax == "x" else (z - r["z0"]) / (r["z1"] - r["z0"])
        return a + (b - a) * min(1, max(0, t))

    def door(self, x, z, ax, w=1.0, h=2.1, frame=None, y=0.0):
        """opening in the walls that run across axis `ax` ('x': you walk along x through it)"""
        self.doors.append(dict(x=x, z=z, ax=ax, w=w, h=h, frame=frame, y=y, y0=0.0))

    def window(self, x, z, ax, w=1.4, y0=0.9, h=1.3, glass=None, frame=None, out=None, hole=False):
        """hole = no glass and no bars: you can shoot through it"""
        self.doors.append(dict(x=x, z=z, ax=ax, w=w, h=h, frame=frame, y=0.0, y0=y0, glass=glass, out=out, win=True, hole=hole))

    def quad(self, p, m):
        """corners in game axes (x, y up, z), counter-clockwise seen from the visible side"""
        self.q.append(([(a, -c, b) for a, b, c in p], m))

    def slab(self, x0, z0, x1, z1, y0, y1, m, top=True, bottom=False, col=None):
        """a solid block with light-mapped sides"""
        self.quad([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], m)
        self.quad([(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)], m)
        self.quad([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], m)
        self.quad([(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], m)
        if top:
            self.quad([(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)], m)
        if bottom:
            self.quad([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], m)
        if col is not None:
            self.cols += [x0, z0, x1, z1, col]

    def _walls(self):
        T = 0.075
        done = set()
        for r in self.rooms:
            x0, z0, x1, z1, h = r["x0"], r["z0"], r["x1"], r["z1"], r["h"]
            fy = lambda x, z, r=r: self.fy(r, x, z)
            if r["floor"]:
                self.quad([(x0, fy(x0, z1), z1), (x1, fy(x1, z1), z1), (x1, fy(x1, z0), z0), (x0, fy(x0, z0), z0)], r["floor"])
            if r["ceil"]:
                self.quad([(x0, fy(x0, z0) + h, z0), (x1, fy(x1, z0) + h, z0), (x1, fy(x1, z1) + h, z1), (x0, fy(x0, z1) + h, z1)], r["ceil"])
            for side in r["sides"]:
                # n: wall at z0 looking south (+z) ; s: at z1 ; w: at x0 looking east ; e: at x1
                ax = "z" if side in "ns" else "x"
                at = dict(n=z0, s=z1, w=x0, e=x1)[side]
                a0, a1 = (x0, x1) if side in "ns" else (z0, z1)
                ops = []
                for d in self.doors:
                    if d["ax"] != ax or abs((d["z"] if ax == "z" else d["x"]) - at) > 0.20:
                        continue
                    c = d["x"] if ax == "z" else d["z"]
                    if c < a0 or c > a1:
                        continue
                    ops.append((c - d["w"] / 2, c + d["w"] / 2, d["y0"], d["y0"] + d["h"], d))
                ops.sort(key=lambda o: o[0])

                def P(a, y):
                    return (a, y, at) if side in "ns" else (at, y, a)

                sgn = 1 if side in "nw" else -1
                rev = side in "sw"

                def wq(a, b, ya0, ya1, yb0, yb1, m):
                    q = [P(a, ya0), P(b, yb0), P(b, yb1), P(a, ya1)]
                    # n: from left to right seen from inside
                    if side in "se" and side == "s":
                        q = [q[1], q[0], q[3], q[2]]
                    if side == "w":
                        q = [q[1], q[0], q[3], q[2]]
                    self.quad(q, m)

                def seg(a, b, lo, hi):
                    """part of the wall between two heights above the floor (None = ceiling)"""
                    fa, fb = (fy(a, at), fy(b, at)) if side in "ns" else (fy(at, a), fy(at, b))
                    H1 = h if hi is None else hi
                    w = r["wall"]
                    if r["low"]:
                        lh, lm = r["low"]
                        if lo < lh:
                            t = min(lh, H1)
                            wq(a, b, fa + lo, fa + t, fb + lo, fb + t, lm)
                            lo = t
                            if lo >= H1 - 1e-6:
                                return
                    wq(a, b, fa + lo, fa + H1, fb + lo, fb + H1, w)

                if not r["wall"]:
                    continue
                cur = a0
                solid = []
                for o0, o1, y0, y1, d in ops:
                    if o0 > cur + 1e-4:
                        seg(cur, o0, 0, None)
                        solid.append((cur, o0))
                    if y0 > 0:
                        seg(o0, o1, 0, y0)
                        solid.append((o0, o1, y0))
                    if y1 < h - 1e-3:
                        seg(o0, o1, y1, None)
                    cur = o1
                if cur < a1 - 1e-4:
                    seg(cur, a1, 0, None)
                    solid.append((cur, a1))
                for s_ in solid:
                    e = 0.05
                    b_ = (at - 0.15, at) if sgn > 0 else (at, at + 0.15)
                    hh = 3.0 if len(s_) == 2 else s_[2]
                    lo_, hi_ = s_[0] - (e if s_[0] == a0 else 0), s_[1] + (e if s_[1] == a1 else 0)
                    self.cols += [lo_, b_[0], hi_, b_[1], hh] if side in "ns" else [b_[0], lo_, b_[1], hi_, hh]
                    if r["plint"] and len(s_) == 2:
                        k = 0.012 * sgn
                        fa, fb = (fy(s_[0], at), fy(s_[1], at)) if side in "ns" else (fy(at, s_[0]), fy(at, s_[1]))
                        old = at
                        q = [P(s_[0], fa), P(s_[1], fb), P(s_[1], fb + 0.10), P(s_[0], fa + 0.10)]
                        q = [(x, y, z + k) if side in "ns" else (x + k, y, z) for x, y, z in q]
                        if side in "sw":
                            q = [q[1], q[0], q[3], q[2]]
                        self.quad(q, r["plint"])
        # linings of the openings
        for d in self.doors:
            ax, w, h, y0 = d["ax"], d["w"], d["h"], d["y0"]
            pos = d["z"] if ax == "z" else d["x"]
            sd = sorted({v for r in self.rooms for v in ((r["z0"], r["z1"]) if ax == "z" else (r["x0"], r["x1"])) if abs(v - pos) <= 0.20
                         and (r["x0"] <= d["x"] <= r["x1"] if ax == "z" else r["z0"] <= d["z"] <= r["z1"])})
            if not sd:
                raise Exception(f"door without wall {d}")
            a, b = (sd[0], sd[-1]) if len(sd) > 1 else (sd[0] - (0.16 if any((r["z0"] if ax == "z" else r["x0"]) == sd[0] for r in self.rooms) else 0), sd[0] + (0 if any((r["z0"] if ax == "z" else r["x0"]) == sd[0] for r in self.rooms) else 0.16))
            d["a"], d["b"] = a, b
            m = d["frame"] or mat("kozijn", hexc("b9b3a4"), 0.5)
            c = d["x"] if ax == "z" else d["z"]
            fyv = d["y"]
            P = (lambda u, y, v: (u, y, v)) if ax == "z" else (lambda u, y, v: (v, y, u))
            q1 = [P(c - w / 2, fyv + y0, a), P(c - w / 2, fyv + y0, b), P(c - w / 2, fyv + y0 + h, b), P(c - w / 2, fyv + y0 + h, a)]
            q2 = [P(c + w / 2, fyv + y0, b), P(c + w / 2, fyv + y0, a), P(c + w / 2, fyv + y0 + h, a), P(c + w / 2, fyv + y0 + h, b)]
            q3 = [P(c - w / 2, fyv + y0 + h, b), P(c + w / 2, fyv + y0 + h, b), P(c + w / 2, fyv + y0 + h, a), P(c - w / 2, fyv + y0 + h, a)]
            q4 = [P(c - w / 2, fyv + y0, a), P(c + w / 2, fyv + y0, a), P(c + w / 2, fyv + y0, b), P(c - w / 2, fyv + y0, b)]
            fl = m
            if not d.get("win"):
                for r in self.rooms:
                    if r["floor"] and r["x0"] - 0.2 <= d["x"] <= r["x1"] + 0.2 and r["z0"] - 0.2 <= d["z"] <= r["z1"] + 0.2:
                        fl = r["floor"]
            for q, mm in ((q1, m), (q2, m), (q3, m), (q4[::-1], fl)):
                if ax == "x":
                    q = q[::-1]
                self.quad(q, mm)
            # architrave
            f = []
            for v, s in ((a, -1), (b, 1)):
                if len(sd) == 1 and v != sd[0]:
                    continue
                for u in (-1, 1):
                    f.append((c + u * (w / 2 + 0.03), v + s * 0.008, fyv + y0 + h / 2 + 0.02, 0.06, 0.022, h + 0.04 + (0.0 if y0 == 0 else 0.08)))
                f.append((c, v + s * 0.008, fyv + y0 + h + 0.03, w + 0.12, 0.022, 0.06))
                if y0:
                    f.append((c, v + s * 0.03, fyv + y0 - 0.02, w + 0.2, 0.10, 0.035))
            for u, v, z, sx, sy, sz in f:
                o = box((sx, sy, sz) if ax == "z" else (sy, sx, sz), (u, -v, z) if ax == "z" else (v, -u, z), bv=0.004, m=m)
                self.props.append(o)
            if d.get("hole"):
                self.cols += [c - w / 2, a, c + w / 2, b, y0] if ax == "z" else [a, c - w / 2, b, c + w / 2, y0]
            elif d.get("win"):
                mid = (a + b) / 2
                gm = d.get("glass") or mat("nachtglas", (0.006, 0.009, 0.014), 0.05, 0.0)
                q = [P(c - w / 2, fyv + y0, mid), P(c + w / 2, fyv + y0, mid), P(c + w / 2, fyv + y0 + h, mid), P(c - w / 2, fyv + y0 + h, mid)]
                self.quad(q, gm)
                self.quad(q[::-1], gm)
                for u in (0,) if w < 2 else (-w / 4, 0, w / 4):
                    o = box((0.05, 0.06, h) if ax == "z" else (0.06, 0.05, h), (c + u, -mid, fyv + y0 + h / 2) if ax == "z" else (mid, -(c + u), fyv + y0 + h / 2), m=m)
                    self.props.append(o)
                o = box((w, 0.05, 0.05) if ax == "z" else (0.05, w, 0.05), (c, -mid, fyv + y0 + h * 0.7) if ax == "z" else (mid, -c, fyv + y0 + h * 0.7), m=m)
                self.props.append(o)
                self.cols += [c - w / 2, a, c + w / 2, b, 3.0] if ax == "z" else [a, c - w / 2, b, c + w / 2, 3.0]

    # ------------------------------------------------ furniture
    def put(self, ob, x, z, ry=0.0, y=None, col=True, h=None, pad=0.0, tilt=(0, 0)):
        """ob is modelled around the origin, front towards -y in Blender (+z in the game)"""
        o = copy(ob)
        if y is None:
            y = 0
            for r in self.rooms:
                if r["x0"] <= x <= r["x1"] and r["z0"] <= z <= r["z1"]:
                    y = self.fy(r, x, z)
        place(o, (x, -z, y), (tilt[0], tilt[1], ry))
        self.props.append(o)
        if col:
            c = getco(o)
            lo, hi = c.min(0), c.max(0)
            self.cols += [lo[0] - pad, -hi[1] - pad, hi[0] + pad, -lo[1] + pad, h if h is not None else hi[2] - y]
        return o

    def lamp(self, x, z, y, size=(1.2, 0.3), e=60, col=(1.0, 0.95, 0.86), group=0, ry=0.0, spot=None, down=True):
        self.lights.append(dict(x=x, z=z, y=y, size=size, e=e, col=col, g=group, ry=ry, spot=spot, down=down))

    # ------------------------------------------------ light
    def build(self, res=1536, spp=96, dens=None, sky=None, probe=0.8, show=None, group2=None, skyE=0.0):
        t0 = time.time()
        self._walls()
        # the originals of the furniture still stand in the middle of the world
        keep = set(o.name for o in self.props)
        for o in list(bpy.data.objects):
            if o.type == "MESH" and o.name not in keep:
                bpy.data.objects.remove(o, do_unlink=True)
        # one mesh out of all quads, uv in metres plus a light uv
        V, F, M, U, sizes = [], [], [], [], []
        mats, mi = [], {}
        for q, m in self.q:
            q = np.array(q, float)
            e1, e2 = q[1] - q[0], q[3] - q[0]
            w, h = np.linalg.norm(e1), np.linalg.norm(e2)
            if w < 1e-4 or h < 1e-4:
                continue
            # long pieces in parts, so that the picture is used well
            n = max(1, int(math.ceil(w / 14.0)))
            for i in range(n):
                a, b = i / n, (i + 1) / n
                p = [q[0] + (q[1] - q[0]) * a, q[0] + (q[1] - q[0]) * b, q[3] + (q[2] - q[3]) * b, q[3] + (q[2] - q[3]) * a]
                k = len(V)
                V += p
                F.append((k, k + 1, k + 2, k + 3))
                if m.name not in mi:
                    mi[m.name] = len(mats)
                    mats.append(m)
                M.append(mi[m.name])
                sizes.append((w / n, h))
        sz = np.array(sizes)
        pad = 3

        def pack(d):
            o = np.argsort(-np.minimum(sz.max(1), 1e9) * 0 - sz[:, 1] - 0 * sz[:, 0])
            x = y = pad
            sh = 0
            out = np.zeros((len(sz), 5))
            for i in o:
                w, h = sz[i] * d
                r = 0
                if h > w:
                    pass
                w, h = math.ceil(w) + 1, math.ceil(h) + 1
                if x + w + pad > res:
                    x = pad
                    y += sh + 2 * pad
                    sh = 0
                if w + 2 * pad > res:
                    return None
                out[i] = x, y, w, h, r
                x += w + 2 * pad
                sh = max(sh, h)
                if y + sh + pad > res:
                    return None
            return out

        lo_, hi_ = 2.0, 90.0
        for _ in range(18):
            d = (lo_ + hi_) / 2
            if pack(d) is None:
                hi_ = d
            else:
                lo_ = d
        rc = pack(lo_)
        print("LICHT", self.name, "%d vlakken, %.1f px/m" % (len(sz), lo_), flush=True)
        ob = mesh("statisch", V, F, None, smooth=False)
        for m in mats:
            ob.data.materials.append(m)
        ob.data.polygons.foreach_set("material_index", np.array(M, np.int32))
        boxuv(ob)
        l2 = ob.data.uv_layers.new(name="Licht")
        uv = []
        for x, y, w, h, _ in rc:
            a, b, c, d = (x + 0.5) / res, (y + 0.5) / res, (x + w - 0.5) / res, (y + h - 0.5) / res
            uv += [a, b, c, b, c, d, a, d]
        l2.data.foreach_set("uv", np.array(uv))
        # furniture: one mesh, long edges cut up
        pr = join(self.props, "spullen") if self.props else None
        if pr:
            bm = bmesh.new()
            bm.from_mesh(pr.data)
            for lim in (1.6, 0.8, 0.45):
                es = [e for e in bm.edges if e.calc_length() > lim]
                if es:
                    bmesh.ops.subdivide_edges(bm, edges=es, cuts=1, use_grid_fill=True)
            bm.to_mesh(pr.data)
            bm.free()
            while pr.data.color_attributes:
                pr.data.color_attributes.remove(pr.data.color_attributes[0])
            at = pr.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
            pr.data.color_attributes.active_color = at
            print("SPULLEN", len(pr.data.polygons), flush=True)
        # average colours for the bounced light
        tn = {}
        for m in bpy.data.materials:
            if not m.node_tree:
                continue
            b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if not b:
                continue
            m["_c"] = list(b.inputs["Base Color"].default_value)
            if m.get("tex"):
                c = np.array(m["_c"][:3]) * texmean(m["tex"])
                b.inputs["Base Color"].default_value = (*np.clip(c, 0, 0.9), 1)
            n = m.node_tree.nodes.new("ShaderNodeTexImage")
            m.node_tree.nodes.active = n
            tn[m.name] = n
        Ls = {0: [], 1: []}
        for l in self.lights:
            if l["spot"]:
                L = bpy.data.lights.new("l", "SPOT")
                L.spot_size, L.spot_blend = l["spot"]
                L.shadow_soft_size = 0.06
            elif l["size"][0] < 0.12:
                L = bpy.data.lights.new("l", "POINT")
                L.shadow_soft_size = l["size"][0]
            else:
                L = bpy.data.lights.new("l", "AREA")
                L.shape = "RECTANGLE"
                L.size, L.size_y = l["size"]
            L.energy = l["e"]
            L.color = l["col"]
            o = link(bpy.data.objects.new("l", L))
            o.location = (l["x"], -l["z"], l["y"])
            o.rotation_euler = (0 if l["down"] is True else l["down"], 0, l["ry"])
            Ls[l["g"]].append(o)
        sc = bpy.context.scene
        sc.world.use_nodes = True
        bg = sc.world.node_tree.nodes.get("Background")
        bg.inputs[0].default_value = (*(sky or (0, 0, 0)), 1)
        bg.inputs[1].default_value = skyE
        sc.cycles.max_bounces = 4
        sc.cycles.diffuse_bounces = 4
        sc.cycles.use_light_tree = True
        sc.cycles.sample_clamp_indirect = 3
        k = sc.render.bake
        k.use_selected_to_active = False
        k.margin = 3

        def vis(g):
            for i in (0, 1):
                for o in Ls[i]:
                    o.hide_render = g is not None and i != g
            bg.inputs[1].default_value = skyE if g in (0, None) else 0

        def bake_lm():
            im = bpy.data.images.new("lm", res, res, alpha=False, float_buffer=True)
            for n in tn.values():
                n.image = im
            k.target = "IMAGE_TEXTURES"
            sc.cycles.samples = spp
            active(ob)
            bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, uv_layer="Licht")
            a = np.zeros(res * res * 4, np.float32)
            im.pixels.foreach_get(a)
            bpy.data.images.remove(im)
            a = a.reshape(res, res, 4)[..., :3].copy()
            # smooth the grain inside each piece
            from scipy.ndimage import gaussian_filter, median_filter

            for x, y, w, h, _ in rc.astype(int):
                s = a[y : y + h, x : x + w]
                if s.size and min(s.shape[:2]) > 3:
                    s = np.stack([median_filter(s[..., i], 3, mode="nearest") for i in range(3)], -1)
                    s = np.stack([gaussian_filter(s[..., i], 1.0, mode="nearest") for i in range(3)], -1)
                    a[y : y + h, x : x + w] = s
                    a[y - 2 : y, x : x + w] = s[:1]
                    a[y + h : y + h + 2, x : x + w] = s[-1:]
                    a[y - 2 : y + h + 2, x - 2 : x] = a[y - 2 : y + h + 2, x : x + 1]
                    a[y - 2 : y + h + 2, x + w : x + w + 2] = a[y - 2 : y + h + 2, x + w - 1 : x + w]
            return a

        def bake_vc(o, spp_):
            k.target = "VERTEX_COLORS"
            sc.cycles.samples = spp_
            o.data.color_attributes.active_color = o.data.color_attributes["Col"]
            active(o)
            bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"})
            at = o.data.color_attributes["Col"]
            c = np.zeros(len(at.data) * 4)
            at.data.foreach_get("color", c)
            return c.reshape(-1, 4)[:, :3]

        # probes: tiny octahedra at chest height
        xs = [r["x0"] for r in self.rooms] + [r["x1"] for r in self.rooms]
        zs = [r["z0"] for r in self.rooms] + [r["z1"] for r in self.rooms]
        x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
        nx, nz = int((x1 - x0) / probe) + 1, int((z1 - z0) / probe) + 1
        oc = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]) * 0.03
        of = [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]
        pv, pf, ok = [], [], np.zeros((nz, nx), bool)
        for j in range(nz):
            for i in range(nx):
                x, z = x0 + i * probe, z0 + j * probe
                yy = 0
                for r in self.rooms:
                    if r["x0"] - 1e-6 <= x <= r["x1"] + 1e-6 and r["z0"] - 1e-6 <= z <= r["z1"] + 1e-6:
                        ok[j, i] = True
                        x, z = min(max(x, r["x0"] + 0.1), r["x1"] - 0.1), min(max(z, r["z0"] + 0.1), r["z1"] - 0.1)
                        yy = self.fy(r, x, z)
                b = len(pv)
                pv += [tuple(v + (x, -z, yy + 1.15)) for v in oc]
                pf += [tuple(b + a for a in f) for f in of]
        po = mesh("probe", pv, pf, mat("probe", (0.5, 0.5, 0.5), 1.0))
        n = po.data.materials[0].node_tree.nodes.new("ShaderNodeTexImage")
        po.data.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        po.visible_camera = po.visible_diffuse = po.visible_shadow = po.visible_glossy = False

        enc = lambda a: np.clip(a / LM, 0, 1) ** (1 / 2.4)
        two = len(Ls[1]) > 0
        J = dict(lm=LM)
        img = OUT + "/img/" + self.name
        vis(0)
        a = bake_lm()
        t1 = time.time()
        Image.fromarray((enc(a[::-1]) * 255 + 0.5).astype(np.uint8)).save(img + "_lm.png")
        vc = bake_vc(pr, 48) if pr else None
        pb = bake_vc(po, 96).reshape(nz * nx, 6, 3).mean(1)
        a2 = v2 = p2 = None
        if two:
            vis(1)
            a2 = bake_lm()
            Image.fromarray((enc(a2[::-1].mean(-1)) * 255 + 0.5).astype(np.uint8)).save(img + "_lm2.png")
            v2 = bake_vc(pr, 32).mean(-1) if pr else None
            p2 = bake_vc(po, 64).reshape(nz * nx, 6, 3).mean(1).mean(-1)
            J["col2"] = [float(x) for x in self.lights[[l["g"] for l in self.lights].index(1)]["col"]]
        if pr:
            c = np.ones((len(vc), 4), np.float32)
            c[:, :3] = enc(vc)
            c[:, 3] = enc(v2) if two else 1
            pr.data.color_attributes["Col"].data.foreach_set("color", c.ravel())
        pb = pb.reshape(nz, nx, 3)
        # spread the light into the walls
        for _ in range(3):
            q, w = np.zeros_like(pb), np.zeros((nz, nx, 1))
            for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q += np.roll(pb * ok[..., None], (dz, dx), (0, 1))
                w += np.roll(ok[..., None], (dz, dx), (0, 1))
            pb = np.where(ok[..., None], pb, q / np.maximum(w, 1))
            ok = ok | (w[..., 0] > 0)
        J["probe"] = dict(x0=x0, z0=z0, d=probe, nx=nx, nz=nz, data=base64.b64encode(pb.astype("<f4").tobytes()).decode())
        if two:
            J["probe"]["g2"] = base64.b64encode(p2.astype("<f4").tobytes()).decode()
        J["cols"] = [round(float(x), 3) for x in self.cols]
        J["bounds"] = [x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6]
        J["spots"] = self.spots
        J["rooms"] = [dict(n=r["n"], r=[r["x0"], r["z0"], r["x1"], r["z1"]], y=r["y"], h=r["h"], ramp=r["ramp"]) for r in self.rooms]
        J.update(self.extra)
        json.dump(J, open(f"{OUT}/{self.name}.json", "w"))
        # the real colours back
        for m in bpy.data.materials:
            if m.get("_c") is not None:
                b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
                b.inputs["Base Color"].default_value = m["_c"]
                del m["_c"]
        bpy.data.objects.remove(po, do_unlink=True)
        vis(None)
        print("GEBAKKEN %.0fs + %.0fs" % (t1 - t0, time.time() - t1), "licht", a.mean().round(3), "probe", pb.mean().round(3), flush=True)
        for m in tn:
            q = bpy.data.materials.get(m)
            if q:
                q.node_tree.nodes.remove(tn[m])
        obs = [o for o in (ob, pr) if o]
        for o in obs:
            o["name"] = o.name
        export(self.name, obs)
        if show:
            for i, (cam, look, fov) in enumerate(show):
                shot(f"{img}_v{i}.png", cam=(cam[0], -cam[2], cam[1]), look=(look[0], -look[2], look[1]), fov=fov, res=(960, 540), spp=32, sun=0, sky=skyE)
        return obs

    def floorfn(self):
        return self.fy


def pack_cmd(name, n2=False, extra=""):
    print(f"node pack.mjs models {name} {name} {name}.json --img lm={name}_lm.png:88" + (f" lm2={name}_lm2.png:85" if n2 else "") + extra)
