"""Trees, bushes and grass. Leaves and needles are modelled, photographed onto cards and the
cards are hung on real branches. A picture of the whole tree is used far away."""
from lib import *
from PIL import Image

D = os.path.join(OUT, "img")
os.makedirs(D, exist_ok=True)
R = np.random.default_rng(5)


def photo(path, obs, w, h, res, loc=(0, 0, 5), rot=(0, 0, 0), spp=48, light=1.0):
    """orthographic picture with transparent background, colours bled into the empty part"""
    sc = bpy.context.scene
    c = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    link(c)
    c.data.type = "ORTHO"
    c.data.ortho_scale = max(w, h)
    c.location = loc
    c.rotation_euler = rot
    sc.camera = c
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (1, 1, 1, 1)
    bg.inputs[1].default_value = light
    sc.cycles.samples = spp
    sc.cycles.use_denoising = False
    sc.cycles.transparent_max_bounces = 40
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    for o in bpy.data.objects:
        o.hide_render = o.type == "MESH" and o not in obs
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    for o in bpy.data.objects:
        o.hide_render = False
    bpy.data.objects.remove(c, do_unlink=True)
    a = np.asarray(Image.open(path).convert("RGBA")).astype(float) / 255
    rgb, al = a[..., :3], a[..., 3]
    acc, wt = rgb * al[..., None], al.copy()
    from scipy.ndimage import gaussian_filter

    fill = np.zeros_like(rgb)
    done = np.zeros_like(al)
    for s in (1, 2, 4, 8, 16, 40, 120):
        g = gaussian_filter(wt, s)
        v = np.stack([gaussian_filter(acc[..., i], s) for i in range(3)], -1) / np.maximum(g, 1e-5)[..., None]
        k = np.clip(g * 20, 0, 1) * (1 - done)
        fill += v * k[..., None]
        done += k
    fill = fill / np.maximum(done, 1e-3)[..., None]
    out = np.where(al[..., None] > 0.5, rgb, fill)
    al = np.clip((al - 0.12) * 1.6, 0, 1)
    Image.fromarray((np.concatenate([out, al[..., None]], -1) * 255).astype(np.uint8)).save(path)


def vmat(name, rough=0.7, img=None, **kw):
    """material that shows the vertex colour, or a card picture"""
    m = mat(name, (1, 1, 1), rough, **kw)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    if img:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(img)
        nt.links.new(t.outputs["Color"], p.inputs["Base Color"])
        nt.links.new(t.outputs["Alpha"], p.inputs["Alpha"])
    else:
        a = nt.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "Col"
        nt.links.new(a.outputs["Color"], p.inputs["Base Color"])
    return m


def leaf(L=0.09, w=0.45, fold=0.25, curl=0.3, seg=5):
    v, f = [], []
    for i in range(seg + 1):
        t = i / seg
        ww = w * L * math.sin(math.pi * min(1, t * 0.93 + 0.07) ** 0.8)
        z = -curl * L * t * t
        v += [(-ww, t * L, z + fold * ww), (0, t * L, z), (ww, t * L, z + fold * ww)]
    for i in range(seg):
        a = i * 3
        f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    return np.array(v), f


def collect(parts, m, name, cols):
    v, f, c, n = [], [], [], 0
    for (pv, pf), col in zip(parts, cols):
        v.append(pv)
        f += [tuple(i + n for i in q) for q in pf]
        c.append(np.broadcast_to(col, pv.shape))
        n += len(pv)
    return mesh(name, np.concatenate(v), f, m, col=np.concatenate(c))


def cards():
    # deciduous twig, one metre across
    M = vmat("blad")
    st = mat("steel", hexc("4a3a28"), 0.9)
    parts, cols, stems = [], [], []
    ends = []
    for k in range(9):
        a = (k - 4) * 0.36 + R.normal(0, 0.06)
        l = 0.62 + 0.32 * math.cos(a) + R.uniform(-0.08, 0.05)
        p0 = np.array((0, -0.46 + 0.05 * abs(k - 4), 0))
        p1 = p0 + np.array((math.sin(a) * l * 0.62, math.cos(a) * l * 0.95, R.uniform(-0.05, 0.1)))
        pm = (p0 + p1) / 2 + (R.normal(0, 0.03), 0, 0.04)
        q = spline([p0, pm, p1], 9)
        stems.append(tube(q, r=[0.008, 0.002], seg=5, m=st, sm=False))
        ends.append(q)
    for q in ends:
        for i in range(3, len(q)):
            for _ in range(3):
                L = R.uniform(0.07, 0.115)
                V, F = leaf(L, R.uniform(0.3, 0.42))
                t = q[min(i + 1, len(q) - 1)] - q[i - 1]
                yaw = math.atan2(-t[0], t[1]) + R.choice([-1, 1]) * R.uniform(0.3, 1.3)
                M3 = rotm(R.normal(-0.15, 0.45), R.normal(0, 0.5), yaw)
                parts.append((V @ M3.T + q[i] + (0, 0, R.uniform(-0.05, 0.08)), F))
                k = R.random()
                cols.append(np.array(hexc("3f6420")) * (1 - k) + np.array(hexc("86a53c")) * k)
    o = collect(parts, M, "twig", cols)
    photo(f"{D}/leafcard.png", [o] + stems, 1, 1, (512, 512))
    for x in [o] + stems:
        bpy.data.objects.remove(x, do_unlink=True)
    # conifer branch: needles on a feathered branch, 1 wide x 2 long
    NM = vmat("naald")
    parts, cols, stems = [], [], []
    main = spline([(0, -0.98, 0), (0.01, 0, 0.03), (0, 0.93, 0)], 24)
    tw = [(main, 0.9)]
    for i in range(3, len(main) - 1):
        for s in (-1, 1):
            t = i / len(main)
            L = (0.50 * (1 - t) ** 0.75 + 0.06) * R.uniform(0.8, 1.08)
            a = 0.95 + R.normal(0, 0.08)
            p0 = main[i]
            p1 = p0 + np.array((s * math.sin(a) * L, math.cos(a) * L, -0.03))
            tw.append((spline([p0, (p0 + p1) / 2 + (0, -0.02, 0), p1], 7), 1.0))
    for q, k in tw:
        stems.append(tube(q, r=[0.009, 0.003], seg=5, m=st, sm=False))
        ln = np.linalg.norm(np.diff(q, axis=0), axis=1).sum()
        n = int(ln * 330)
        for j in range(n):
            f_ = j / n * (len(q) - 1)
            i = min(int(f_), len(q) - 2)
            p = q[i] + (q[i + 1] - q[i]) * (f_ - i)
            t = q[i + 1] - q[i]
            yaw = math.atan2(-t[0], t[1]) + R.choice([-1, 1]) * R.uniform(0.45, 1.05)
            L = R.uniform(0.035, 0.06)
            V = np.array([(-0.0022, 0, 0), (0.0022, 0, 0), (0.0014, L, 0), (-0.0014, L, 0)])
            parts.append((V @ rotm(R.normal(0.2, 0.4), 0, yaw).T + p, [(0, 1, 2, 3)]))
            c = R.random()
            tip = np.clip((np.linalg.norm(p - q[0]) / ln - 0.6) * 1.6, 0, 1)
            cols.append((np.array(hexc("22401f")) * (1 - c) + np.array(hexc("4b6e34")) * c) * (1 + 0.5 * tip))
    o = collect(parts, NM, "branch", cols)
    photo(f"{D}/pinecard.png", [o] + stems, 1, 2, (512, 1024))
    for x in [o] + stems:
        bpy.data.objects.remove(x, do_unlink=True)


def rotm(a, b, c):
    return np.array(Euler((a, b, c)).to_matrix())


def custom_normals(ob, n):
    n = n / (np.linalg.norm(n, axis=1)[:, None] + 1e-9)
    ob.data.normals_split_custom_set_from_vertices([tuple(x) for x in n])


def cardset(name, m, items, center, shade):
    """items: (pos, matrix 3x3, w, l) -> bent quads with soft crown normals"""
    v, f, uv, nn, cc = [], [], [], [], []
    for p, M, w, l in items:
        k = len(v)
        for j in range(3):
            t = j / 2
            for x in (-0.5, 0.5):
                q = np.array((x * w, (t - 0.12) * l, -0.10 * l * t * t))
                pos = p + M @ q
                v.append(pos)
                uv.append((x + 0.5, t))
                nn.append((pos - center) + np.array((0, 0, 0.6)))
                cc.append(shade(pos))
        for j in range(2):
            a = k + j * 2
            f.append((a, a + 1, a + 3, a + 2))
    ob = mesh(name, v, f, m, uv=uv, col=np.array(cc)[:, None].repeat(3, 1) if np.ndim(cc[0]) == 0 else np.array(cc))
    custom_normals(ob, np.array(nn))
    return ob


def tree(name, H=9.5, crown=(3.0, 3.0, 3.4), cz=6.0, n=300, trunk=0.17, seed=1, card=1.5, lean=0.0):
    r = np.random.default_rng(seed)
    BK = mat("schors", hexc("8a7a68"), 0.95, tex="bark", uv=0.8)
    LF = vmat("bladkaart", img=f"{D}/leafcard.png", leaf=1, img_="leafcard")
    c = np.array((lean, 0, cz))
    top = np.array((lean * 1.1, 0.1, H * 0.84))
    tr = [tube([(0, 0, -0.2), (0.03, 0.02, 1.0), (lean * 0.4, 0.05, cz * 0.6), top], r=[trunk * 1.5, trunk, trunk * 0.75, trunk * 0.15], seg=10, n=5, m=BK)]
    ends = []
    for i in range(11):
        a = i * 2.4 + r.uniform(-0.3, 0.3)
        z0 = cz * (0.42 + 0.045 * i)
        p0 = np.array((lean * 0.4 * z0 / cz, 0.04, z0))
        el = r.uniform(0.25, 0.9)
        d = np.array((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el), math.sin(el)))
        L = np.array(crown).mean() * r.uniform(0.7, 0.95)
        p1 = p0 + d * L * 0.5 + (0, 0, 0.1)
        p2 = p0 + d * L + (0, 0, 0.35)
        tr.append(tube([p0, p1, p2], r=[trunk * 0.42, trunk * 0.22, 0.015], seg=6, n=3, m=BK))
        ends += [p1, p2]
    items = []
    for i in range(n):
        # lumps of leaves on the crown surface
        d = r.normal(size=3)
        d /= np.linalg.norm(d)
        if d[2] < -0.55:
            d[2] *= -0.6
        lump = 0.80 + 0.26 * math.sin(d[0] * 5 + seed) * math.cos(d[1] * 5 + d[2] * 4 + seed)
        q = c + d * np.array(crown) * lump * r.uniform(0.62, 1.0) ** 0.6
        yaw = math.atan2(-d[0], d[1]) + r.normal(0, 0.7)
        M = rotm(r.normal(0.55, 0.5) + d[2] * 0.5, r.normal(0, 0.6), yaw)
        s = card * r.uniform(0.75, 1.2)
        items.append((q, M, s, s))

    def sh(p):
        k = np.linalg.norm((p - c) / np.array(crown))
        return np.clip(0.30 + 0.55 * k + 0.22 * (p[2] - c[2]) / crown[2], 0.22, 1.12)

    ob = join(tr + [cardset("lv", LF, items, c - (0, 0, crown[2] * 0.5), sh)], name)
    return ob


def pine(name, H=15.0, rad=2.7, seed=3, base=1.6, n=26, slim=1.0):
    r = np.random.default_rng(seed)
    BK = mat("schors", hexc("8a7a68"), 0.95, tex="bark", uv=0.8)
    LF = vmat("naaldkaart", img=f"{D}/pinecard.png", leaf=1, img_="pinecard")
    tr = [tube([(0, 0, -0.3), (0.02, 0, H * 0.4), (0, 0.02, H * 0.98)], r=[0.24, 0.17, 0.015], seg=9, n=4, m=BK)]
    items = []
    for i in range(n):
        t = i / (n - 1)
        z = base + (H - base - 0.2) * t**0.92
        L = rad * slim * (1 - t) ** 0.8 * r.uniform(0.85, 1.1) + 0.28
        k = 7 if t < 0.7 else 5
        a0 = r.uniform(0, 6.28)
        for j in range(k):
            a = a0 + j * 2 * math.pi / k + r.normal(0, 0.14)
            el = -0.12 - 0.42 * (1 - t) + r.normal(0, 0.09) + (0.75 if t > 0.93 else 0)
            M = rotm(0, 0, a - math.pi / 2) @ rotm(el, r.normal(0, 0.25), 0)
            items.append((np.array((0, 0, z + r.uniform(-0.12, 0.12))), M, L * 0.62 + 0.12, L * 1.12))

    def sh(p):
        k = math.hypot(p[0], p[1]) / (rad * (1 - p[2] / H) + 0.5)
        return np.clip(0.28 + 0.72 * k, 0.25, 1.1)

    return join(tr + [cardset("nd", LF, items, np.array((0, 0, H * 0.35)), sh)], name)


def billboard(name, src, w, h, res):
    """crossed planes with a picture of the tree"""
    f = f"{D}/{name}.png"
    photo(f, [src], w, h, res, loc=(0, -40, h / 2 - 0.05), rot=(math.pi / 2, 0, 0), spp=24, light=1.15)
    m = vmat("ver_" + name, img=f, leaf=1, img_=name)
    v, fc, uv, nn = [], [], [], []
    ww = max(w, h) * res[0] / max(res) / 2
    for a in (0, math.pi / 2):
        c, s = math.cos(a), math.sin(a)
        k = len(v)
        for x, z in ((-1, 0), (1, 0), (1, 1), (-1, 1)):
            v.append((x * ww * c, x * ww * s, z * h - 0.05))
            uv.append(((x + 1) / 2, z))
            nn.append((x * c * 0.6, x * s * 0.6, 0.55 + 0.45 * z))
        fc.append((k, k + 1, k + 2, k + 3))
    o = mesh(name, v, fc, m, uv=uv, col=np.ones((8, 3)))
    custom_normals(o, np.array(nn))
    return o


def tuft(name, cols, n=16, h=0.30, seed=0, spread=0.16, flowers=None):
    r = np.random.default_rng(seed)
    M = vmat("spriet", 0.75)
    parts, cc = [], []
    for i in range(n):
        a = r.uniform(0, 6.28)
        q = r.uniform(0, spread)
        H, w, b = h * r.uniform(0.6, 1.2), r.uniform(0.006, 0.011), r.uniform(0.1, 0.55)
        V = np.array([(-w, 0, 0), (w, 0, 0), (-w * 0.8, b * H * 0.25, H * 0.55), (w * 0.8, b * H * 0.25, H * 0.55), (0, b * H * 0.9, H)])
        parts.append((V @ rotm(0, 0, a).T + (math.cos(a + 1) * q, math.sin(a + 1) * q, -0.01), [(0, 1, 3, 2), (2, 3, 4)]))
        k = r.random()
        c = np.array(hexc(cols[0])) * (1 - k) + np.array(hexc(cols[1])) * k
        cc.append(np.array([c * 0.4, c * 0.4, c * 0.85, c * 0.85, c * 1.15]))
    if flowers:
        for i in range(3):
            a, q, H = r.uniform(0, 6.28), r.uniform(0, spread), h * r.uniform(0.9, 1.25)
            p = np.array((math.cos(a) * q, math.sin(a) * q, H))
            s = 0.016
            V = np.array([(math.cos(b) * s * (1 if j % 2 else 0.6), math.sin(b) * s * (1 if j % 2 else 0.6), 0.004 * (j % 2)) for j, b in enumerate(np.linspace(0, 6.283, 10, endpoint=False))] + [(0, 0, 0)]) + p
            parts.append((V, [(j, (j + 1) % 10, 10) for j in range(10)]))
            cc.append(np.array(hexc(flowers)))
            V = np.array([(-0.002, 0, 0), (0.002, 0, 0), (0.002, 0, H), (-0.002, 0, H)]) + p * (1, 1, 0)
            parts.append((V, [(0, 1, 2, 3)]))
            cc.append(np.array(hexc("4a6a28")))
    ob = collect(parts, M, name, cc)
    custom_normals(ob, getco(ob) * (0.6, 0.6, 0) + (0, 0, 0.5))
    boxuv(ob)
    return ob


def main():
    reset()
    cards()
    a = tree("loof1", seed=1)
    b = tree("loof2", H=7.5, crown=(2.5, 2.3, 2.6), cz=4.8, n=230, seed=4, trunk=0.13, card=1.35)
    c = tree("struik", H=1.4, crown=(1.05, 0.95, 0.75), cz=0.72, n=80, seed=9, trunk=0.03, card=0.7)
    p = pine("den1")
    q = pine("den2", H=11, rad=2.3, seed=8, base=0.9, n=22)
    d = pine("den3", H=18, rad=2.6, seed=12, base=3.5, n=28)
    out = [a, b, c, p, q, d]
    out += [billboard("loof_ver", a, 7.6, 10.4, (512, 700)), billboard("den_ver", p, 6.6, 15.4, (440, 1024))]
    out += [tuft("gras1", ("4a6a24", "7f9c40"), seed=1), tuft("gras2", ("5a6a2c", "a39c54"), n=13, h=0.42, seed=2), tuft("bloem1", ("4a6a24", "7f9c40"), n=10, h=0.26, seed=3, flowers="f2eedc"), tuft("bloem2", ("4a6a24", "7f9c40"), n=10, h=0.26, seed=4, flowers="e8b820")]
    if "-s" in sys.argv:
        for i, o in enumerate(out):
            o.location.x = (i % 6) * 8 - 20
            o.location.y = (i // 6) * 9
        bpy.context.scene.render.film_transparent = False
        shot(OUT + "/flora.png", cam=(0, -34, 7), look=(0, 0, 5.5), fov=58, res=(1000, 520), spp=24)
        for o in out:
            o.location = (0, 0, 0)
    # the game attaches the pictures itself
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in [n for n in m.node_tree.nodes if n.type == "TEX_IMAGE"]:
                m.node_tree.nodes.remove(n)
    export("flora", out)


if __name__ == "__main__":
    main()
