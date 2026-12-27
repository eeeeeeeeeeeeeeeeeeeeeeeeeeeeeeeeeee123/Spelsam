"""Skies and distant landscapes: 360 degree panoramas path traced in Cycles, with real
volumetric clouds and modelled mountains on the horizon.

usage: python sky.py name [width] [samples]
The clouds and the landscape are rendered separately (the landscape three times sharper)
and put together. Writes OUT/sky/<name>.png, covering 12 degrees below the horizon up to
the zenith as (light / range)^(1/2.4), and <name>.json
"""
from lib import *
import json

D = os.path.join(OUT, "sky")
os.makedirs(D, exist_ok=True)

C = {
    # Dutch summer day with puffy clouds; tree line, church, polder
    "polder": dict(sun=(38, 215), clouds=dict(cover=0.50, base=1100, top=2300, dens=0.016, scale=1500), land="polder", haze=0.00004),
    "alpen": dict(sun=(34, 140), clouds=dict(cover=0.42, base=3300, top=4700, dens=0.020, scale=1900), land="alpen", haze=0.000014, alt=2000, eye=2000),
    "hoog": dict(sun=(44, 130), clouds=dict(cover=0.40, base=7600, top=8100, dens=0.0035, scale=2600), land=None, haze=0.00001, eye=30),
    "storm": dict(sun=(24, 200), clouds=dict(cover=0.70, base=900, top=2000, dens=0.0045, scale=1700), land=None, haze=0.00012, sunE=1.6, skyE=1.0),
    "canyon": dict(sun=(52, 160), clouds=dict(cover=0.40, base=2800, top=4000, dens=0.02, scale=1700), land="bos", haze=0.00003),
    "cross": dict(sun=(30, 235), clouds=dict(cover=0.55, base=1200, top=2500, dens=0.016, scale=1500), land="bos", haze=0.00005),
    "woestijn": dict(sun=(40, 150), clouds=dict(cover=0.30, base=5000, top=5400, dens=0.006, scale=2600), land="woestijn", haze=0.00003, dust=2.5),
    "kili": dict(sun=(16, 95), clouds=dict(cover=0.62, base=2600, top=3300, dens=0.02, scale=1300), land="kili", haze=0.000008, eye=5200, alt=5200),
    "fjord": dict(sun=(30, 210), clouds=dict(cover=0.44, base=2700, top=4000, dens=0.022, scale=1800), land="alpen", haze=0.000018, eye=1900, alt=1900),
    # chapter 8
    "nacht": dict(sun=(38, 215), clouds=dict(cover=0.44, base=1500, top=2300, dens=0.010, scale=1700), land="bos", haze=0.00006, night=0.045),
    "oogst": dict(sun=(11, 232), clouds=dict(cover=0.46, base=2300, top=3300, dens=0.012, scale=1800), land="polder", haze=0.00007, dust=1.8),
    "dageraad": dict(sun=(6, 176), clouds=dict(cover=0.56, base=1900, top=2700, dens=0.010, scale=1700), land="bos", haze=0.00010, dust=2.6, skyE=1.4),
    "mist": dict(sun=(15, 142), clouds=dict(cover=0.72, base=1100, top=1900, dens=0.008, scale=1500), land="bos", haze=0.00016, sunE=0.8),
    "lente": dict(sun=(24, 128), clouds=dict(cover=0.42, base=1700, top=2700, dens=0.018, scale=1500), land="vlak", haze=0.00005),
}


def ridge(name, r0, r1, n_a, n_r, hf, colf, seed=0):
    """ring of landscape between radius r0 and r1"""
    a = np.linspace(0, 2 * np.pi, n_a, endpoint=False)
    t = np.linspace(0, 1, n_r)
    r = r0 * (r1 / r0) ** t
    A, Rr = np.meshgrid(a, r, indexing="ij")
    x, y = np.cos(A) * Rr, np.sin(A) * Rr
    z = hf(x, y, Rr)
    v = np.stack([x, y, z], -1).reshape(-1, 3)
    i = np.arange(n_a * n_r).reshape(n_a, n_r)
    j = np.roll(i, -1, 0)
    f = np.stack([i[:, :-1], i[:, 1:], j[:, 1:], j[:, :-1]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.astype(np.float32).ravel())
    me.loops.add(len(f) * 4)
    me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, len(f) * 4, 4, dtype=np.int32))
    me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    ob = link(bpy.data.objects.new(name, me))
    nz = np.zeros(len(v) * 3)
    me.vertices.foreach_get("normal", nz)
    nz = nz.reshape(-1, 3)[:, 2].reshape(z.shape)
    setcol(ob, colf(x, y, z, np.abs(nz)).reshape(-1, 3))
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = 0.95
    p.inputs["Specular IOR Level"].default_value = 0.1
    at = m.node_tree.nodes.new("ShaderNodeVertexColor")
    at.layer_name = "Col"
    m.node_tree.links.new(at.outputs["Color"], p.inputs["Base Color"])
    haze(m, p)
    me.materials.append(m)
    return ob


HAZE = [0.00002, (0.5, 0.6, 0.7)]


def haze(m, p):
    nt = m.node_tree
    cd, ex, mu = nt.nodes.new("ShaderNodeCameraData"), nt.nodes.new("ShaderNodeMath"), nt.nodes.new("ShaderNodeMath")
    mu.operation = "MULTIPLY"
    mu.inputs[1].default_value = -HAZE[0]
    ex.operation = "EXPONENT"
    em, mx = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeMixShader")
    em.inputs[0].default_value = (*HAZE[1], 1)
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    L = nt.links.new
    L(cd.outputs["View Distance"], mu.inputs[0])
    L(mu.outputs[0], ex.inputs[0])
    L(ex.outputs[0], mx.inputs[0])
    L(em.outputs[0], mx.inputs[1])
    L(p.outputs[0], mx.inputs[2])
    L(mx.outputs[0], out.inputs["Surface"])


def mix3(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def sst(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mountains(x, y, r, s, seed, warp=0.35):
    u, v = x / s, y / s
    wx, wy = fbm(u * 1.3, v * 1.3, 4, seed + 3) - 0.5, fbm(u * 1.3 + 9, v * 1.3, 4, seed + 4) - 0.5
    return fbm(u + warp * wx, v + warp * wy, 9, seed, ridged=True, gain=0.48)


def land(kind, eye):
    if kind == "alpen":
        def h(x, y, r):
            m = mountains(x + 5000, y, r, 7200, 5)
            big = fbm(x / 16000, y / 16000, 3, 9)
            z = 700 + 3300 * np.clip(m * 1.15 - 0.10, 0, 1) ** 1.35 * (0.62 + 0.7 * big)
            return z * sst(1500, 5200, r) + 500 * (1 - sst(1500, 5200, r))

        def c(x, y, z, nz):
            n = 0.45 * fbm(x / 240, y / 240, 5, 3) + 0.55 * fbm((x + y) / 210 + z / 90, z / 130 + (x - y) / 420, 5, 13)
            rock = mix3(hexc("4c4946"), hexc("8a8378"), n)
            green = mix3(hexc("2c3d1c"), hexc("61703a"), sst(1300, 2100, z + n * 500))
            q = mix3(green, rock, np.maximum(sst(2100, 2500, z + (n - 0.5) * 700), sst(0.80, 0.62, nz)))
            return mix3(q, (0.86, 0.90, 0.95), sst(2250, 2700, z + (n - 0.5) * 800) * sst(0.42, 0.62, nz + (n - 0.5) * 0.35))
        ridge("alp", 1400, 60000, 1800, 420, h, c)
    if kind in ("polder", "vlak", "bos"):
        def h(x, y, r):
            hill = {"polder": 0, "vlak": 6, "bos": 230}[kind]
            z = hill * fbm(x / 2600, y / 2600, 5, 2) * sst(300, 2500, r)
            tr = fbm(x / 420, y / 420, 3, 6)
            t = np.where(tr > (0.56 if kind != "bos" else 0.33), 1, 0) * sst(260, 330, r)
            return z - 1.5 + t * (9 + 9 * fbm(x / 9, y / 9, 3, 7))

        def c(x, y, z, nz):
            n = fbm(x / 60, y / 60, 4, 3)
            f1 = np.floor(x / 210 + 0.3 * np.floor(y / 340))
            f = np.mod(np.abs(np.sin(f1 * 12.9 + np.floor(y / 340) * 78.2) * 43758.5), 1)
            field = mix3(hexc("5d7a30"), hexc("8c9348"), f)
            tr = fbm(x / 420, y / 420, 3, 6) > (0.56 if kind != "bos" else 0.33)
            wood = mix3(hexc("1d3014"), hexc("3f5a26"), n)
            return np.where(tr[..., None], wood, field * (0.8 + 0.4 * n)[..., None])
        ridge("pl", 200, 40000, 2200, 520, h, c)
        if kind == "polder":
            W, Rr = mat("w", hexc("d8d2c6"), 0.8), mat("r", hexc("7a4030"), 0.8)
            G_ = mat("g", hexc("4b4f58"), 0.8)
            for a, d, s in ((100, 900, 1.0), (285, 1500, 1.2)):
                p = np.array((math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, 0))
                box((9 * s, 9 * s, 30 * s), p + (0, 0, 15 * s), m=Rr)
                lathe([(7 * s, 30 * s), (4 * s, 36 * s), (0.2, 58 * s)], 8, G_, loc=p)
                box((12 * s, 34 * s, 14 * s), p + (0, 20 * s, 7 * s), m=Rr)
                for k in range(16):
                    q = p + (RNG.uniform(-160, 160), RNG.uniform(-120, 120), 0)
                    box((9, 13, 5.5), q + (0, 0, 2.7), m=W if k % 2 else Rr)
                    extrude([(-5.2, 0), (5.2, 0), (0, 4.5)], 13.6, mat("dak", hexc("7d3a28"), 0.9), loc=q + (0, 0, 5.4), rot=(math.pi / 2, 0, 0))
            for a, d in ((60, 2600), (66, 2750), (72, 2900), (200, 3400)):  # wind turbines
                p = np.array((math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, 0))
                cyl(2.2, 105, p + (0, 0, 52), r2=1.3, m=W)
                for k in range(3):
                    b = box((1.6, 0.6, 52), (0, 0, 27), m=W)
                    place(b, p + (0, 0, 105), (0, k * 2.094 + a, math.radians(a + 90)))
    if kind == "woestijn":
        def h(x, y, r):
            m = fbm(x / 5200 + 3, y / 5200, 5, 12)
            mesa = sst(0.545, 0.585, m) * 300 + sst(0.60, 0.625, m) * 190 + sst(0.50, 0.545, m) * 60
            far = 900 * np.clip(mountains(x, y, r, 9000, 8) - 0.35, 0, 1) * sst(16000, 30000, r)
            return (mesa * sst(1800, 3200, r) + far) + 18 * fbm(x / 500, y / 500, 4, 3) - 12

        def c(x, y, z, nz):
            st = fbm(z / 22 + 0.2 * fbm(x / 200, y / 200, 3), z * 0 + 0.5, 3, 4)
            n = fbm(x / 90, y / 90, 4, 3)
            wall = mix3(hexc("7d3f27"), hexc("cf8b5c"), st)
            sand = mix3(hexc("b98a5c"), hexc("d9b487"), n)
            bush = fbm(x / 26, y / 26, 3, 5)
            sand = mix3(sand, hexc("6f6a40"), sst(0.55, 0.72, bush) * 0.7)
            return mix3(sand, wall, sst(0.93, 0.75, nz))
        ridge("wo", 1200, 60000, 2200, 520, h, c)
    if kind == "kili":
        # Mawenzi peak and the slopes, everything else hides under a sea of clouds
        def h(x, y, r):
            d = np.hypot(x - 9500, y + 2500)
            m = mountains(x, y, r, 3000, 5)
            maw = 5150 - d * 0.62 + (m - 0.4) * 1100 * np.exp(-((d / 2600) ** 2)) + 260 * np.exp(-((d / 900) ** 2))
            meru = 4450 - np.hypot(x + 46000, y - 30000) * 0.55
            return np.maximum(np.maximum(maw, meru), 1500)

        def c(x, y, z, nz):
            n = fbm(x / 160, y / 160, 5, 3)
            q = mix3(hexc("3a322d"), hexc("75675a"), n)
            return mix3(q, (0.86, 0.90, 0.95), sst(4950, 5150, z + n * 300) * sst(0.5, 0.75, nz) * 0.9)
        ridge("ki", 2500, 80000, 1600, 420, h, c)


def clouds(c, sun):
    base, top = c["base"], c["top"]
    ext = 26000
    b = box((ext * 2, ext * 2, top - base), (0, 0, (top + base) / 2))
    m = bpy.data.materials.new("cl")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N = lambda t, **k: (lambda n: ([setattr(n, a, v) for a, v in k.items()], n)[1])(nt.nodes.new(t))
    L = nt.links.new
    geo = N("ShaderNodeNewGeometry")
    n1 = N("ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = 1 / c["scale"]
    n1.inputs["Detail"].default_value = 9
    n1.inputs["Roughness"].default_value = 0.57
    n1.inputs["Distortion"].default_value = 0.25
    mp = N("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1, 1, 1.45)
    mp.inputs["Location"].default_value = (c.get("ox", 3100), 700, 0)
    L(geo.outputs["Position"], mp.inputs["Vector"])
    L(mp.outputs[0], n1.inputs["Vector"])
    sp = N("ShaderNodeSeparateXYZ")
    L(geo.outputs["Position"], sp.inputs[0])
    # rounder tops, flat bottoms
    h = N("ShaderNodeMapRange")
    h.inputs[1].default_value, h.inputs[2].default_value = base, top
    L(sp.outputs[2], h.inputs[0])
    rp = N("ShaderNodeValToRGB")
    e = rp.color_ramp.elements
    e[0].position, e[0].color = 0.0, (0, 0, 0, 1)
    e[1].position, e[1].color = 1.0, (0, 0, 0, 1)
    q = e.new(0.10)
    q.color = (1, 1, 1, 1)
    q = e.new(0.45)
    q.color = (0.86, 0.86, 0.86, 1)
    L(h.outputs[0], rp.inputs[0])
    a = N("ShaderNodeMath", operation="ADD")
    L(n1.outputs[0], a.inputs[0])
    a.inputs[1].default_value = -1 + c["cover"] - 0.0
    mu = N("ShaderNodeMath", operation="MULTIPLY_ADD")  # noise - (1-cover) - (1-shape)*k
    L(rp.outputs[0], mu.inputs[0])
    mu.inputs[1].default_value = 0.34
    mu.inputs[2].default_value = -0.34
    s = N("ShaderNodeMath", operation="ADD")
    L(a.outputs[0], s.inputs[0])
    L(mu.outputs[0], s.inputs[1])
    k = N("ShaderNodeMath", operation="MULTIPLY", use_clamp=True)
    L(s.outputs[0], k.inputs[0])
    k.inputs[1].default_value = 9.0
    d = N("ShaderNodeMath", operation="MULTIPLY")
    L(k.outputs[0], d.inputs[0])
    d.inputs[1].default_value = c["dens"]
    v = N("ShaderNodeVolumeScatter")
    v.inputs["Color"].default_value = (0.995, 0.995, 0.995, 1)
    v.inputs["Anisotropy"].default_value = 0.45
    L(d.outputs[0], v.inputs["Density"])
    o = N("ShaderNodeOutputMaterial")
    L(v.outputs[0], o.inputs["Volume"])
    b.data.materials.append(m)


def main():
    name = sys.argv[1]
    W = int(sys.argv[2]) if len(sys.argv) > 2 else 4096
    spp = int(sys.argv[3]) if len(sys.argv) > 3 else 96
    c = C[name]
    sc = reset()
    eye = c.get("eye", 2)
    el, az = [math.radians(v) for v in c["sun"]]
    sun = np.array((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
    w = sc.world
    w.use_nodes = True
    nt = w.node_tree
    sk = nt.nodes.new("ShaderNodeTexSky")
    sk.sky_type = "MULTIPLE_SCATTERING"
    sk.sun_disc = False
    sk.sun_elevation = el
    sk.sun_rotation = az
    sk.altitude = c.get("alt", 0)
    sk.aerosol_density = c.get("dust", 1.0)
    bg = nt.nodes["Background"]
    nt.links.new(sk.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = 0.115 * c.get("skyE", 1)
    L = link(bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")))
    L.data.energy = 4.2 * c.get("sunE", 1)
    warm = np.clip(1 - math.sin(el) * 1.5, 0, 1)
    sc_ = (1, 0.93 - 0.18 * warm, 0.84 - 0.36 * warm)
    L.data.color = sc_
    L.data.angle = 0.009
    L.rotation_euler = Vector(sun).to_track_quat("Z", "Y").to_euler()
    gr = mesh("ground", [(-9e4, -9e4, -40), (9e4, -9e4, -40), (9e4, 9e4, -40), (-9e4, 9e4, -40)], [(0, 1, 2, 3)], mat("grijs", (0.22, 0.22, 0.21), 1.0))
    gr.visible_camera = False
    if c["clouds"]:
        clouds(c["clouds"], sun)
    cam = link(bpy.data.objects.new("c", bpy.data.cameras.new("c")))
    cam.location = (0, 0, eye)
    cam.rotation_euler = (math.pi / 2, 0, 0)  # centre of the picture looks along +y
    cam.data.type = "PANO"
    cam.data.panorama_type = "EQUIRECTANGULAR"
    cam.data.clip_end = 200000
    sc.camera = cam
    cy = sc.cycles
    cy.samples = spp
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.05
    cy.use_denoising = True
    cy.volume_bounces = 9
    cy.max_bounces = 10
    cy.diffuse_bounces = 2
    cy.sample_clamp_indirect = 8
    sc.render.image_settings.file_format = "OPEN_EXR"
    sc.render.image_settings.color_depth = "16"
    sc.render.image_settings.color_mode = "RGBA"

    def shoot(w, lo, hi, tag):
        """render the band between two elevations (degrees)"""
        h = w // 2
        sc.render.resolution_x, sc.render.resolution_y = w, h
        sc.render.use_border = sc.render.use_crop_to_border = True
        sc.render.border_min_x, sc.render.border_max_x = 0, 1
        sc.render.border_min_y, sc.render.border_max_y = 0.5 + lo / 180, 0.5 + hi / 180
        p = f"{D}/{name}_{tag}.exr"
        sc.render.filepath = p
        bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(p)
        iw, ih = im.size
        a = np.zeros(iw * ih * 4, np.float32)
        im.pixels.foreach_get(a)
        return a.reshape(ih, iw, 4)[::-1].astype(np.float32)

    from scipy.ndimage import zoom, gaussian_filter

    t0 = time.time()
    a = shoot(W, LO, 90, "wolk")[..., :3]
    ppd = a.shape[0] / (90 - LO)
    row = lambda e: int((90 - e) * ppd)
    hz = np.median(a[row(4) : row(1.0)], axis=(0, 1))
    K = 3
    big = np.stack([zoom(a[..., i], K, order=1, mode="nearest", grid_mode=True) for i in range(3)], -1)
    big = np.stack([gaussian_filter(big[..., i], 1.2, mode=("nearest", "wrap")) for i in range(3)], -1)
    t1 = time.time()
    if c["land"]:
        for o in list(bpy.data.objects):
            if o.type == "MESH":
                bpy.data.objects.remove(o, do_unlink=True)
        HAZE[0], HAZE[1] = c["haze"], tuple(float(x) for x in hz * 0.97)
        land(c["land"], eye)
        sc.render.film_transparent = True
        cy.samples = 24
        cy.max_bounces = 3
        top = 24 if c["land"] in ("alpen", "woestijn", "bos") else 14
        b = shoot(W * K, LO, top, "land")
        b[..., 3] = np.clip(b[..., 3], 0, 1)
        o = big[-b.shape[0] :]
        big[-b.shape[0] :] = o * (1 - b[..., 3:]) + b[..., :3]
    rng_ = 3.0
    if c.get("night"):
        # the same picture by moonlight: dark, blue, with stars where there are no clouds, and a moon
        rng_ = 0.4
        clear = np.clip((big[..., 2] / np.maximum(big[..., 0], 1e-4) - 1.6) / 1.2, 0, 1)
        lum = big.mean(-1, keepdims=True)
        big = (big * 0.35 + lum * 0.65) * np.array((0.55, 0.80, 1.30)) * c["night"]
        hh, ww = clear.shape
        rs = np.random.default_rng(4)
        n = 5200
        for y, x, m_ in zip(rs.integers(2, int(hh * 80 / (90 - LO)), n), rs.integers(2, ww - 2, n), rs.random(n) ** 7):
            k = clear[y, x]
            q = (0.02 + 0.5 * m_) * k
            big[y, x] += q * np.array((0.85, 0.95, 1.1))
            for a_, b_ in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                big[y + a_, x + b_] += q * 0.35
        yy, xx = np.mgrid[0:hh, 0:ww]
        e_, a_ = np.radians(90 - (yy + 0.5) / hh * (90 - LO)), (xx + 0.5) / ww * 2 * np.pi - np.pi
        dt = np.cos(e_) * np.sin(a_) * sun[0] + np.cos(e_) * np.cos(a_) * sun[1] + np.sin(e_) * sun[2]
        ang = np.degrees(np.arccos(np.clip(dt, -1, 1)))
        disc = np.clip((0.62 - ang) * 6, 0, 1)
        spots = 0.72 + 0.4 * fbm(xx / 14.0, yy / 14.0, 4, 8)
        big += (disc * spots * 0.42)[..., None] * np.array((1.0, 0.97, 0.88)) + (0.05 * np.exp(-ang / 2.2) + 0.022 * np.exp(-ang / 9))[..., None] * np.array((0.7, 0.85, 1.1))
        hz = hz.mean() * np.array((0.55, 0.80, 1.30)) * c["night"]
        a = a * c["night"] * 0.8
        sc_ = (0.62, 0.78, 1.0)
    out = np.clip(big / rng_, 0, 1) ** (1 / 2.4)
    from PIL import Image

    out = out[: int(out.shape[0])]
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(f"{D}/{name}.png")
    # light on the ground, for the part below the horizon
    E = 0.0
    for i in range(a.shape[0]):
        e = math.radians(90 - (i + 0.5) / ppd)
        if e > 0:
            E = E + a[i].mean(0) * math.sin(e) * math.cos(e) * 2 * math.radians(1 / ppd)
    json.dump(dict(range=rng_, lo=LO, sun=[float(x) for x in sun], sunCol=[float(x) for x in sc_], fog=[float(x) for x in hz * 0.97], up=[float(x) for x in E]), open(f"{D}/{name}.json", "w"))
    v = np.clip(1 - np.exp(-big * (12 if c.get("night") else 0.9)), 0, 1) ** (1 / 2.2)
    Image.fromarray((v * 255).astype(np.uint8)).resize((1600, int(1600 * v.shape[0] / v.shape[1]))).save(f"{D}/{name}_v.jpg")
    Image.fromarray((v[-900:, 1000:2800] * 255).astype(np.uint8)).save(f"{D}/{name}_d.jpg")
    print("SKY", name, "%.0fs + %.0fs" % (t1 - t0, time.time() - t1), "horizon", hz.round(3), "up", np.round(E, 3), flush=True)


LO = -12
main()
