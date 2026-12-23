"""Level 3: the Dutch countryside from 4000 metres. A real scene (fields, ditches, farms, trees,
roads, tulips) photographed straight from above in Cycles: once 8 x 8 km, once the drop zone."""
from terrain import *
from PIL import Image

rr = np.random.default_rng(3)
ROT = math.radians(12)
HALF = 4000.0


def fields():
    """split the land into plots; returns list of (x0,y0,x1,y1,kind,dir) in the turned frame"""
    out, roads = [], []

    def split(x0, y0, x1, y1, lv):
        w, h = x1 - x0, y1 - y0
        if (w < 330 and h < 330) or (lv > 3 and max(w, h) < 520 and rr.random() < 0.35):
            out.append((x0, y0, x1, y1, rr.random(), rr.random() < 0.5))
            return
        t = rr.uniform(0.36, 0.64)
        if w > h:
            m = x0 + w * t
            if lv < 5:
                roads.append((m, y0, m, y1, lv))
            split(x0, y0, m, y1, lv + 1), split(m, y0, x1, y1, lv + 1)
        else:
            m = y0 + h * t
            if lv < 5:
                roads.append((x0, m, x1, m, lv))
            split(x0, y0, x1, m, lv + 1), split(x0, m, x1, y1, lv + 1)

    split(-6000, -6000, 6000, 6000, 0)
    return out, roads


F, ROADS = fields()
CO = [("6c8a42", 0.30), ("5a7436", 0.18), ("87a04a", 0.14), ("c9b46a", 0.12), ("a88a55", 0.08), ("7a5f42", 0.06), ("4e6e2c", 0.12)]
TUL = ["d8242c", "f0c61c", "e85a9c", "f2efe8", "7a2a8a", "f07a1c"]


def rotp(x, y, a=ROT):
    c, s = math.cos(a), math.sin(a)
    return x * c - y * s, x * s + y * c


CANAL = lambda x: -900 + 300 * np.sin(x / 1300) + 0.12 * x
VILL = [(1700, 1100, 420), (-2300, -1700, 520), (-1500, 2400, 330), (2700, -2300, 460)]
WOOD = [(-900, 1100, 520, 330), (2400, 2700, 700, 480), (-3000, 700, 500, 700), (900, -2700, 620, 360), (1000, 420, 210, 120)]
RUN = ((-420, 120), (520, 260))


def paint(cx, cy, half, n):
    """albedo picture of a square piece of land"""
    g = (np.arange(n) + 0.5) / n * 2 * half - half
    X, Y = np.meshgrid(cx + g, cy - g)
    U, V = rotp(X, Y, -ROT)
    img = np.zeros((n, n, 3), np.float32) + hexc("5a7a30")
    px = 2 * half / n
    ns = fbm(X / 90, Y / 90, 5, 3).astype(np.float32)
    nf = fbm(X / 7, Y / 7, 3, 9).astype(np.float32)
    cum = np.cumsum([c for _, c in CO])
    du, dv = U[0, 1] - U[0, 0], V[1, 0] - V[0, 0]
    for x0, y0, x1, y1, k, d in F:
        # quick reject
        c0, c1 = rotp((x0 + x1) / 2, (y0 + y1) / 2)
        if abs(c0 - cx) > half * 1.0 + 420 or abs(c1 - cy) > half + 420:
            continue
        i0, i1 = np.searchsorted(cx + g, [c0 - 420, c0 + 420])
        j0, j1 = np.searchsorted(-(cy - g), [-(c1 + 420), -(c1 - 420)])
        sl = (slice(max(0, j0), j1), slice(max(0, i0), i1))
        u, v = U[sl], V[sl]
        m = (u > x0 + 2.2) & (u < x1 - 2.2) & (v > y0 + 2.2) & (v < y1 - 2.2)
        if not m.any():
            continue
        a = v if d else u
        kk = (k * 97.3) % 1
        if kk < 0.065:  # bulbs in broad stripes of colour
            b = np.floor(a / 34 + k * 10).astype(int)
            pal = np.array([hexc(t) for t in TUL])
            c = pal[(np.mod(b, 2 + int(k * 53) % 3) * (1 + int(k * 31) % 2) + int(k * 997)) % 6]
            row = (np.sin(a * 2 * np.pi / 1.6) * 0.5 + 0.5) if px < 0.9 else 0.8
            c = c * (0.55 + 0.45 * np.asarray(row))[..., None] if np.ndim(row) else c * 0.8
            c = np.where((np.abs(a / 34 + k * 10 - b - 0.5) > 0.46)[..., None], np.array(hexc("5a6a3a")), c)
        else:
            q = CO[int(np.searchsorted(cum, k * 0.999))][0]
            c = np.array(hexc(q)) * (0.80 + 0.45 * ns[sl])[..., None]
            tr = 0.5 + 0.5 * np.cos(a * 2 * np.pi / 24.0)
            c = c * (1 - 0.13 * (tr > 0.985 if px > 1 else tr > 0.996))[..., None]
            c = c * (0.93 + 0.07 * np.sin(a * 2 * np.pi / (6.0 if px > 1 else 3.0)))[..., None]
        img[sl] = np.where(m[..., None], c, img[sl])
        w = (u > x0 - 1) & (u < x1 + 1) & (v > y0 - 1) & (v < y1 + 1) & ~m
        img[sl] = np.where(w[..., None], np.array(hexc("33473a")) * 0.9, img[sl])  # ditch
    for x0, y0, x1, y1, lv in ROADS:
        w = {0: 13, 1: 8, 2: 6}.get(lv, 4.2)
        dx = np.abs(U - x0) if x0 == x1 else np.abs(V - y0)
        o = (V > y0) & (V < y1) if x0 == x1 else (U > x0) & (U < x1)
        img[(dx < w + 5) & o] = np.array(hexc("66803c"))
        img[(dx < w) & o] = np.array(hexc("5c5b5a" if lv < 3 else "8a8276"))
        if lv < 2:
            img[(dx < 0.7) & o] = (0.45, 0.45, 0.43)
    # canal, village streets, runway
    d = np.abs(Y - CANAL(X))
    img = np.where((d < 46)[..., None], np.array(hexc("7a7f4a")), img)
    img = np.where((d < 34)[..., None], np.array(hexc("35505c")) * (0.85 + 0.35 * ns)[..., None], img)
    for vx, vy, r in VILL:
        m = np.hypot(X - vx, Y - vy) < r * (0.8 + 0.5 * ns)
        u, v = np.mod(U, 74), np.mod(V, 46)
        st = (u < 7) | (v < 6)
        img = np.where(m[..., None], np.where(st[..., None], np.array(hexc("77706a")), np.array(hexc("58703a")) * (0.8 + 0.5 * nf)[..., None]), img)
    for wx, wy, a, b in WOOD:
        m = ((X - wx) / a) ** 2 + ((Y - wy) / b) ** 2 < 0.8 + 0.5 * ns
        img = np.where(m[..., None], np.array(hexc("2a3f1c")) * (0.8 + 0.4 * nf)[..., None], img)
    # airfield: mown grass, runway, apron
    A, B = np.array(RUN[0], float), np.array(RUN[1], float)
    t = (B - A) / np.linalg.norm(B - A)
    s = (X - A[0]) * t[0] + (Y - A[1]) * t[1]
    e = -(X - A[0]) * t[1] + (Y - A[1]) * t[0]
    L = np.linalg.norm(B - A)
    m = (s > -70) & (s < L + 70) & (e > -235) & (e < 70)
    stripe = np.floor(e / 9.0) % 2
    img = np.where(m[..., None], np.array(hexc("66893a")) * (0.92 + 0.10 * stripe + 0.18 * (nf - 0.5))[..., None], img)
    r = (s > 0) & (s < L) & (np.abs(e) < 13)
    img = np.where(r[..., None], np.array(hexc("55565a")) * (0.9 + 0.2 * nf)[..., None], img)
    w = r & (((np.abs(e) < 0.5) & (np.mod(s, 50) < 28)) | (np.abs(np.abs(e) - 11.8) < 0.45) | ((s % (L - 40) < 34) & (np.mod(e, 3.4) < 1.6) & (np.abs(e) < 10.5) & (s % (L - 40) > 6)))
    img = np.where(w[..., None], (0.78, 0.78, 0.76), img)
    ap = (s > 520) & (s < 700) & (e > 30) & (e < 66) | (np.abs(s - 610) < 6) & (e > 0) & (e < 40)
    img = np.where(ap[..., None], np.array(hexc("6a6a6c")) * (0.9 + 0.2 * nf)[..., None], img)
    return img


def scene():
    """houses and trees, returned so that the game can put real models on the same spots"""
    H, Tn = [], []
    for vx, vy, r in VILL:
        u0, v0 = rotp(vx, vy, -ROT)
        for u in np.arange(u0 - r, u0 + r, 24.7):
            for v in np.arange(v0 - r, v0 + r, 23):
                if np.mod(u, 74) < 14 or np.mod(v, 46) < 12:
                    continue
                x, y = rotp(u, v)
                if math.hypot(x - vx, y - vy) < r * rr.uniform(0.75, 1.0):
                    H.append((x, y, ROT + (0 if rr.random() < 0.8 else math.pi / 2), rr.uniform(0.85, 1.2), 0))
                    if rr.random() < 0.7:
                        Tn.append((x + rr.uniform(-12, 12), y + rr.uniform(-11, 11), rr.uniform(0.5, 0.9)))
    for x0, y0, x1, y1, k, d in F:  # farms and rows of trees along the plots
        if rr.random() < 0.16:
            x, y = rotp(x0 + 26, y0 + 26)
            H.append((x, y, ROT, 1.0, 1))
            for i in range(7):
                Tn.append((x + rr.uniform(-34, 34), y + rr.uniform(-34, 34), rr.uniform(0.7, 1.1)))
        if rr.random() < 0.42:
            for v in np.arange(y0, y1, 13):
                x, y = rotp(x0 - 6, v)
                Tn.append((x, y, rr.uniform(0.75, 1.1)))
    for wx, wy, a, b in WOOD:
        n = int(a * b * math.pi / 70)
        q = rr.uniform(-1, 1, (n, 2))
        q = q[(q**2).sum(1) < 0.95]
        for u, v in q:
            Tn.append((wx + u * a, wy + v * b, rr.uniform(0.7, 1.15)))
    ok = lambda x, y: not (-560 < x < 700 and -160 < y < 330) and abs(y - CANAL(x)) > 40 and abs(x) < 4300 and abs(y) < 4300
    H = [h for h in H if ok(h[0], h[1])]
    Tn = [t for t in Tn if ok(t[0], t[1])]
    return H, Tn


def main():
    H, Tn = scene()
    print("houses", len(H), "trees", len(Tn))
    sc = reset()
    ico = bpy.data.meshes.new("i")
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
    V = np.array([v.co[:] for v in bm.verts])
    Fi = np.array([[v.index for v in f.verts] for f in bm.faces])
    bm.free()
    V = V * (0.75 + 0.5 * vnoise(V[:, 0] * 2 + 5, V[:, 1] * 2 + V[:, 2], 3))[:, None]
    n = len(Tn)
    P = np.array(Tn)
    R = rr.uniform(0, 6.28, n)
    k = P[:, 2] * 4.4
    c, s = np.cos(R)[:, None], np.sin(R)[:, None]
    W = np.stack([(V[:, 0] * c - V[:, 1] * s) * k[:, None] + P[:, :1], (V[:, 0] * s + V[:, 1] * c) * k[:, None] + P[:, 1:2], (V[:, 2] * 1.25 + 1.4) * k[:, None]], -1)
    f = (Fi[None] + (np.arange(n) * len(V))[:, None, None]).reshape(-1, 3)
    me = bpy.data.meshes.new("t")
    me.vertices.add(n * len(V))
    me.vertices.foreach_set("co", W.astype(np.float32).ravel())
    me.loops.add(len(f) * 3)
    me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, len(f) * 3, 3, dtype=np.int32))
    me.update(calc_edges=True)
    ob = link(bpy.data.objects.new("trees", me))
    tone = rr.random(n)
    setcol(ob, np.repeat(np.array(hexc("2f4a1c"))[None] * (1 - tone[:, None]) + np.array(hexc("5f7c34"))[None] * tone[:, None], len(V), 0))
    from flora_mat import vm

    me.materials.append(vm("tr"))
    roofs = [mat("dak%d" % i, hexc(q), 0.9) for i, q in enumerate(("8a3f28", "6e3626", "4a4a4e", "9a5236"))]
    wall = mat("muur", hexc("b8a48c"), 0.9)
    hs = []
    for x, y, a, z, kind in H:
        w, l, h = (8.5 * z, 11 * z, 3.4) if kind == 0 else (17, 38, 4.5)
        cs, sn = math.cos(a), math.sin(a)
        q = [(-w / 2, -l / 2, 0), (w / 2, -l / 2, 0), (w / 2, l / 2, 0), (-w / 2, l / 2, 0), (-w / 2, -l / 2, h), (w / 2, -l / 2, h), (w / 2, l / 2, h), (-w / 2, l / 2, h), (0, -l / 2, h + w * 0.42), (0, l / 2, h + w * 0.42)]
        hs.append(([(x + px * cs - py * sn, y + px * sn + py * cs, pz) for px, py, pz in q], int(rr.integers(0, 4))))
    v, fc, mi = [], [], []
    for q, r_ in hs:
        b = len(v)
        v += q
        fc += [(b, b + 1, b + 5, b + 4), (b + 1, b + 2, b + 6, b + 5), (b + 2, b + 3, b + 7, b + 6), (b + 3, b, b + 4, b + 7), (b + 4, b + 5, b + 8), (b + 6, b + 7, b + 9), (b + 5, b + 6, b + 9, b + 8), (b + 7, b + 4, b + 8, b + 9)]
        mi += [0] * 6 + [1 + r_] * 2
    o = mesh("houses", v, fc, wall, smooth=False)
    for r_ in roofs:
        o.data.materials.append(r_)
    o.data.polygons.foreach_set("material_index", mi)
    L = link(bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")))
    el, az = math.radians(44), math.radians(130)
    L.data.energy = 3.0
    L.rotation_euler = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el))).to_track_quat("Z", "Y").to_euler()
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.6, 0.78, 1, 1)
    bg.inputs[1].default_value = 0.35
    sc.view_settings.view_transform = "Standard"
    cam = link(bpy.data.objects.new("c", bpy.data.cameras.new("c")))
    cam.data.type = "ORTHO"
    cam.data.clip_end = 5000
    sc.camera = cam
    sc.cycles.samples = 10
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 2
    os.makedirs(OUT + "/img", exist_ok=True)
    for nm, half, n in (("land_ver", 4000, 4096), ("land_nabij", 512, 2048)):
        a = paint(0, 0, half, n)
        im = bpy.data.images.new(nm, n, n, alpha=False, float_buffer=True)
        im.colorspace_settings.name = "Linear Rec.709"
        q = np.ones((n, n, 4), np.float32)
        q[..., :3] = a[::-1]
        im.pixels.foreach_set(q.ravel())
        m = bpy.data.materials.new(nm)
        m.use_nodes = True
        t = m.node_tree.nodes.new("ShaderNodeTexImage")
        t.image = im
        m.node_tree.links.new(t.outputs[0], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1
        m.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0
        g = mesh("g", [(-half, -half, 0), (half, -half, 0), (half, half, 0), (-half, half, 0)], [(0, 1, 2, 3)], m, uv=np.array([(0, 0), (1, 0), (1, 1), (0, 1)]))
        cam.location = (0, 0, 2000)
        cam.data.ortho_scale = half * 2
        sc.render.resolution_x = sc.render.resolution_y = n
        sc.render.image_settings.file_format = "PNG"
        sc.render.image_settings.color_mode = "RGB"
        sc.render.filepath = f"{OUT}/img/{nm}.png"
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        print("MAP", nm, "%.0fs" % (time.time() - t0), flush=True)
        bpy.data.objects.remove(g, do_unlink=True)
    near = lambda q, r: [t for t in q if math.hypot(t[0], t[1]) < r]
    NT, NH = near(Tn, 1150), near(H, 1500)
    save("level3", dict(trees=items([t[0] for t in NT], [t[1] for t in NT], [0] * len(NT), rr.uniform(0, 6.28, len(NT)), [t[2] for t in NT]),
                        houses=items([t[0] for t in NH if t[4] == 0], [t[1] for t in NH if t[4] == 0], [0] * 9999, [t[2] for t in NH if t[4] == 0], [t[3] for t in NH if t[4] == 0]),
                        farms=items([t[0] for t in NH if t[4] == 1], [t[1] for t in NH if t[4] == 1], [0] * 9999, [t[2] for t in NH if t[4] == 1], [1.0] * 9999)))


main()
