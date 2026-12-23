"""Cars, a van and an articulated lorry."""
from lib import *

BL = lambda: mat("plastic_zwart", (0.014, 0.014, 0.015), 0.6)
GLS = lambda: mat("autoglas", (0.012, 0.016, 0.018), 0.05, 0.0)
CHR = lambda: mat("chroom", hexc("c4c6c9"), 0.15, 1.0)
RED = lambda on=1.6: mat("achterlicht", hexc("8a0a08"), 0.2, emit=(1.0, 0.03, 0.01, on))
WHT = lambda: mat("koplamp", hexc("f4f4ee"), 0.1, emit=(1.0, 0.95, 0.82, 5.0))
ORA = lambda: mat("knipper", hexc("d07810"), 0.25, emit=(1, 0.4, 0.02, 0.5))


def paint(c):
    m = mat("lak_" + c, hexc(c), 0.32, 0.2)
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Coat Weight"].default_value = 1.0
    p.inputs["Coat Roughness"].default_value = 0.06
    return m


def wheel(r=0.32, w=0.21, x=0, y=0, side=1, truck=False):
    T = mat("band", (0.016, 0.016, 0.017), 0.9)
    A = mat("velg", hexc("a9acb0"), 0.3, 0.9)
    p = [lathe([(r * 0.62, -w / 2), (r * 0.93, -w / 2), (r, -w * 0.36), (r, w * 0.36), (r * 0.93, w / 2), (r * 0.62, w / 2), (r * 0.60, w * 0.3)], 28, T)]
    p.append(lathe([(r * 0.62, w * 0.45), (r * 0.58, w * 0.30), (r * 0.52, w * (0.05 if truck else 0.22)), (0.0, w * (0.12 if truck else 0.26))], 28, A if truck else mat("velg_d", hexc("3a3c3f"), 0.5, 0.7)))
    if truck:
        for i in range(10):
            a = i * math.pi / 5
            p.append(cyl(r * 0.035, 0.05, (r * 0.36 * math.cos(a), r * 0.36 * math.sin(a), w * 0.13), seg=6, m=CHR()))
        p.append(cyl(r * 0.2, w * 0.35, (0, 0, w * 0.18), seg=16, bv=0.01, m=A))
    else:
        for i in range(5):
            a = i * math.pi * 0.4
            for d in (-0.13, 0.13):
                q = box((r * 0.52, r * 0.095, 0.02), (r * 0.34, 0, w * 0.34), bv=0.004, m=A)
                place(q, (0, 0, 0), (0, 0, a + d))
                p.append(q)
        p.append(cyl(r * 0.13, 0.03, (0, 0, w * 0.35), seg=14, bv=0.005, m=A))
    o = join(p)
    return place(o, (x, y, r), (0, math.pi / 2 * side, 0))


def car(name, color="7a8088", kind="hatch"):
    """body from a side profile; front towards +y"""
    P = paint(color)
    if kind == "hatch":
        L, W, hw = 4.1, 0.88, 0.32
        # y, half width, sill z, belt z, roof z, roof half width
        S = [(-2.05, .70, .38, .66, .67, .60), (-2.02, .80, .30, .80, .82, .66), (-1.94, .85, .25, .93, 1.02, .66), (-1.78, .875, .22, .96, 1.26, .62), (-1.55, .88, .21, .97, 1.41, .60), (-1.0, .885, .20, .965, 1.46, .61),
             (-0.92, .885, .20, .963, 1.465, .612), (-0.20, .885, .20, .95, 1.47, .615), (-0.10, .885, .20, .95, 1.468, .615), (0.35, .88, .20, .94, 1.43, .605), (0.62, .88, .20, .93, 1.33, .59), (0.95, .875, .20, .92, 1.13, .60), (1.18, .87, .20, .90, .96, .64),
             (1.32, .865, .20, .87, .90, .68), (1.65, .85, .21, .81, .845, .66), (1.88, .81, .24, .74, .775, .62), (1.98, .74, .28, .66, .70, .56), (2.04, .62, .36, .56, .58, .48)]
        wy, wr = (1.28, -1.25), 0.32
    else:  # van
        L, W, hw = 5.4, 0.98, 0.36
        S = [(-2.70, .90, .40, 1.05, 2.18, .84), (-2.66, .96, .32, 1.10, 2.28, .86), (-2.5, .985, .28, 1.10, 2.32, .87), (-1.0, .99, .27, 1.10, 2.34, .875), (-0.9, .99, .27, 1.10, 2.34, .875), (0.3, .99, .27, 1.10, 2.33, .87), (0.38, .99, .27, 1.10, 2.33, .87), (0.95, .985, .27, 1.10, 2.24, .84),
             (1.25, .98, .27, 1.09, 2.05, .80), (1.65, .97, .27, 1.07, 1.62, .78), (1.95, .96, .27, 1.04, 1.24, .80), (2.10, .95, .27, 1.00, 1.08, .80), (2.40, .90, .29, .88, .94, .74), (2.58, .82, .34, .72, .78, .66), (2.66, .70, .42, .60, .62, .56)]
        wy, wr = (1.75, -1.6), 0.35
    ys = [s[0] for s in S]
    fine = sorted(set(np.round(np.concatenate([np.linspace(a, b, 4)[:-1] for a, b in zip(ys[:-1], ys[1:])] + [[ys[-1]]]), 4)))
    from scipy.interpolate import PchipInterpolator

    f = [PchipInterpolator(ys, [s[k] for s in S]) for k in range(1, 6)]
    secs = []
    for y in fine:
        w, z0, zb, zr, rw = [float(q(y)) for q in f]
        g = zr - zb
        half = [(0, z0), (w * 0.80, z0), (w * 0.95, z0 + 0.03), (w * 0.99, z0 + 0.14), (w, z0 + (zb - z0) * 0.55), (w * 0.985, zb - 0.10), (w * 0.965, zb - 0.015), (w * 0.945, zb)]
        top = [(w * 0.945 + (rw - w * 0.945) * t, zb + g * (1 - 0.06) * t) for t in (0.10, 0.5, 0.90)] + [(rw * 0.97, zb + g * 0.965), (rw * 0.80, zb + g * 1.0), (rw * 0.4, zb + g * 1.0 + 0.012), (0, zb + g * 1.0 + 0.018)]
        h = half + top
        secs.append([(x, y, z) for x, z in h] + [(-x, y, z) for x, z in h[-2:0:-1]])
    b = loft(secs, P, name + "_b")
    me = b.data
    me.materials.append(GLS())
    me.materials.append(BL())
    k = len(secs[0])
    nh = 15
    hy = lambda y: float(f[3](y)) - float(f[2](y))
    for p_ in me.polygons:
        c = p_.center
        y, x, z = c.y, abs(c.x), c.z
        zb, zr = float(f[2](y)), float(f[3](y))
        g = zr - zb
        if g < 0.10:
            pass
        side = zb + 0.02 < z < zr - 0.06 * g - 0.02 and x > 0.5 and abs(p_.normal.x) > 0.55
        slope = abs(p_.normal.y) > 0.32 and p_.normal.z > 0.05 and z > zb + 0.03
        if kind == "hatch":
            if side and (-1.52 < y < -0.93 or -0.90 < y < -0.12 or -0.09 < y < 0.93):
                p_.material_index = 1
            if slope and (0.36 < y < 1.18 or y < -1.62) and x < float(f[4](y)) * 0.93:
                p_.material_index = 1
        else:
            if side and 0.42 < y < 1.75:
                p_.material_index = 1
            if slope and 1.02 < y < 2.0 and x < float(f[4](y)) * 0.93:
                p_.material_index = 1
        if z < float(f[1](y)) + 0.09:
            p_.material_index = 2
    for y in wy:  # wheel arches
        c = cyl(wr * 1.17, W * 2.3, (0, y, wr * 1.02), "x", seg=32, m=BL())
        boolean(b, c)
    sharp(b, 32)
    out = [b]
    for y in wy:
        for s in (-1, 1):
            out.append(wheel(wr, 0.21, s * (W - 0.12), y, s))
        out.append(box((W * 1.6, wr * 2.1, wr * 1.6), (0, y, wr * 1.25), m=BL()))
    fr, re = ys[-1], ys[0]
    if kind == "hatch":
        for s in (-1, 1):
            out.append(place(sphere(1, seg=20, rings=10, m=WHT()), (s * 0.62, fr - 0.13, 0.66), (0.25, 0, s * -0.55), (0.15, 0.06, 0.055)))
            out.append(place(sphere(1, seg=16, rings=8, m=RED()), (s * 0.72, re + 0.11, 0.86), (0.2, 0, s * 0.75), (0.13, 0.05, 0.10)))
            out.append(box((0.11, 0.09, 0.10), (s * 0.99, 0.72, 0.98), (0, 0, s * 0.1), bv=0.03, m=P))
            out.append(box((0.10, 0.03, 0.02), (s * 0.92, 0.72, 0.96), m=BL()))
            for y in (-0.72, 0.12):
                out.append(box((0.022, 0.17, 0.024), (s * 0.888, y, 0.84), bv=0.008, m=P))
        out.append(box((0.92, 0.06, 0.10), (0, fr - 0.035, 0.60), (0.15, 0, 0), bv=0.02, m=BL()))
        out.append(box((1.05, 0.05, 0.15), (0, fr - 0.02, 0.38), bv=0.02, m=BL()))
        out.append(box((0.52, 0.02, 0.11), (0, fr + 0.012, 0.47), m=mat("plaat_geel", hexc("e8b41c"), 0.4)))
        out.append(box((0.52, 0.02, 0.11), (0, re - 0.012, 0.62), m=mat("plaat_geel", hexc("e8b41c"), 0.4)))
        out.append(cyl(0.055, 0.02, (0, fr - 0.01, 0.70), "y", m=CHR()))
        out.append(box((1.2, 0.04, 0.10), (0, re + 0.01, 0.40), bv=0.02, m=BL()))
    else:
        for s in (-1, 1):
            out.append(place(sphere(1, seg=18, rings=10, m=WHT()), (s * 0.70, fr - 0.17, 0.80), (0.3, 0, s * -0.5), (0.13, 0.06, 0.10)))
            out.append(box((0.10, 0.04, 0.48), (s * 0.92, re - 0.005, 1.15), bv=0.015, m=RED()))
            out.append(box((0.13, 0.12, 0.28), (s * 1.12, 1.45, 1.28), bv=0.03, m=BL()))
        out.append(box((1.1, 0.06, 0.18), (0, fr - 0.05, 0.72), bv=0.02, m=BL()))
        out.append(box((0.52, 0.02, 0.11), (0, re - 0.02, 0.62), m=mat("plaat_geel", hexc("e8b41c"), 0.4)))
        out.append(box((0.012, 0.02, 1.7), (0, re - 0.008, 1.35), m=BL()))
        for s in (-1, 1):
            out.append(box((0.62, 0.02, 0.5), (s * 0.42, re - 0.004 + 0.02, 1.72), bv=0.008, m=GLS()))
    o = join(out, name)
    return o


def truck(name="truck", color="1e4a86", tarp="c8ccd0", logo="VAN DIJK TRANSPORT"):
    """tractor and trailer, front of the cab at y=0, trailer behind it"""
    P, B, G_ = paint(color), BL(), GLS()
    W = 1.24
    cab = []
    c = loft([[(x * w, y, z) for x, z in ((-1, z0), (1, z0), (1.0, z1), (0.95, 2.45), (0.86, 3.35), (0.6, zt), (-0.6, zt), (-0.86, 3.35), (-0.95, 2.45), (-1.0, z1))] for y, w, z0, z1, zt in
              ((-2.25, 1.20, 0.55, 1.2, 3.62), (-0.60, 1.24, 0.50, 1.2, 3.62), (-0.32, 1.23, 0.45, 1.2, 3.30), (-0.13, 1.20, 0.42, 1.2, 2.95))], P, "cab")
    cab.append(bevel(c, 0.05, 3, 25))
    sharp(c, 35)
    # front face details
    ws = loft([[(x * 1.10, y, z) for x in np.linspace(-1, 1, 9)] for y, z in ((-0.095, 1.70), (-0.10, 2.0), (-0.115, 2.40), (-0.15, 2.72))], G_, "ws", closed=False)
    co = getco(ws)
    co[:, 1] -= 0.10 * (np.abs(co[:, 0]) / 1.1) ** 3 - 0.02
    setco(ws, co)
    cab.append(ws)
    cab.append(box((2.2, 0.06, 0.09), (0, -0.10, 2.88), (-0.5, 0, 0), bv=0.02, m=B))
    cab.append(box((1.75, 0.10, 0.62), (0, -0.09, 1.22), bv=0.05, m=B))
    for i in range(5):
        cab.append(box((1.62, 0.05, 0.025), (0, -0.03, 1.00 + i * 0.105), bv=0.008, m=CHR()))
    cab.append(box((2.46, 0.22, 0.42), (0, -0.12, 0.62), bv=0.07, seg=3, m=P))
    cab.append(box((1.3, 0.05, 0.16), (0, 0.0, 0.62), bv=0.02, m=B))
    cab.append(box((0.52, 0.02, 0.11), (0, 0.03, 0.52), m=mat("plaat_geel", hexc("e8b41c"), 0.4)))
    for s in (-1, 1):
        cab.append(box((0.36, 0.07, 0.20), (s * 0.90, -0.02, 0.68), (0, 0, s * -0.12), bv=0.04, m=WHT()))
        cab.append(box((0.10, 0.07, 0.18), (s * 1.12, -0.05, 0.68), (0, 0, s * -0.3), bv=0.03, m=ORA()))
        cab.append(box((0.02, 0.85, 0.72), (s * 1.215, -0.78, 2.16), (0, s * -0.06, 0), bv=0.008, m=G_))
        cab.append(box((0.03, 0.02, 1.7), (s * 1.245, -1.28, 1.7), m=B))
        cab.append(box((0.20, 0.10, 0.62), (s * 1.44, -0.22, 2.16), bv=0.04, m=B))
        cab.append(box((0.20, 0.10, 0.24), (s * 1.44, -0.22, 1.70), bv=0.04, m=B))
        cab.append(tube([(s * 1.20, -0.28, 2.55), (s * 1.42, -0.22, 2.50)], r=0.02, m=B, seg=6))
        cab.append(box((0.10, 0.9, 0.38), (s * 1.17, -2.75, 0.75), bv=0.04, m=P))
        cab.append(box((0.30, 0.55, 0.06), (s * 1.08, -0.72, 0.46), bv=0.02, m=B))
        for i in (-1, 1):
            pass
    for x in (-0.75, -0.25, 0.25, 0.75):
        cab.append(sphere(0.055, (x, -0.30, 3.40), (1, 0.6, 0.7), seg=12, rings=7, m=WHT()))
    cab.append(loft([[(-1.0 * w, y, 3.55), (1.0 * w, y, 3.55), (0.9 * w, y, z), (-0.9 * w, y, z)] for y, w, z in ((-2.2, 1.12, 3.98), (-1.3, 1.10, 3.92), (-0.5, 1.0, 3.60))], P, "spoiler", smooth=30))
    cab.append(box((1.0, 5.2, 0.25), (0, -3.0, 0.80), m=B))
    for y in (-1.35, -4.2):
        for s in (-1, 1):
            cab.append(wheel(0.50, 0.32 if y > -2 else 0.55, s * (1.05 if y > -2 else 0.95), y, s, True))
        cab.append(box((2.5, 1.15, 0.06), (0, y, 1.08), bv=0.02, m=B))
    # trailer
    T = mat("zeil_" + tarp, hexc(tarp), 0.55, tex="fabric", uv=2.5)
    y0, y1 = -2.75, -13.5
    tr = [box((2.54, y0 - y1, 2.75), (0, (y0 + y1) / 2, 2.62), bv=0.03, m=T)]
    tr.append(box((2.56, y0 - y1 + 0.02, 0.16), (0, (y0 + y1) / 2, 1.22), bv=0.01, m=mat("rail", hexc("9a9da0"), 0.4, 0.8)))
    tr.append(box((2.56, y0 - y1 + 0.02, 0.10), (0, (y0 + y1) / 2, 3.98), bv=0.02, m=mat("rail", hexc("9a9da0"), 0.4, 0.8)))
    for s in (-1, 1):
        for y in np.arange(y1 + 0.6, y0 - 0.3, 0.62):
            tr.append(box((0.018, 0.05, 2.62), (s * 1.275, y, 2.60), m=B if abs((y - y1) % 2.48) < 0.7 else T))
        tr.append(text(logo, 0.62, 0.006, mat("letters_" + color, hexc(color), 0.5), (s * 1.288, (y0 + y1) / 2, 2.7), (math.pi / 2, 0, s * math.pi / 2)))
        tr.append(box((0.04, 5.2, 0.62), (s * 1.22, -7.2, 0.78), bv=0.01, m=mat("rail", hexc("9a9da0"), 0.4, 0.8)))
        tr.append(box((0.40, 0.05, 0.16), (s * 0.98, y1 - 0.03, 0.98), bv=0.01, m=RED()))
        tr.append(box((0.08, 0.02, 2.6), (s * 0.62, y1 - 0.012, 2.6), m=CHR()))
        tr.append(box((0.55, 0.03, 0.42), (s * 0.95, y1 + 0.02, 0.55), m=B))
        for x in (0.2, 0.75, 1.18):
            tr.append(box((0.06, 0.03, 0.06), (s * x, y1 - 0.02, 3.93), m=RED()))
        for y in (-10.0, -11.25, -12.5):
            tr.append(wheel(0.50, 0.36, s * 1.05, y, s, True))
    tr.append(box((2.48, 0.03, 2.62), (0, y1 - 0.004, 2.62), bv=0.006, m=mat("deur", hexc("d4d6d8"), 0.4, 0.3)))
    tr.append(box((0.02, 0.05, 2.62), (0, y1 - 0.01, 2.62), m=B))
    tr.append(box((2.4, 0.08, 0.13), (0, y1 + 0.05, 0.62), bv=0.02, m=mat("streep_rood", hexc("b81a14"), 0.4)))
    tr.append(box((1.1, 9.8, 0.26), (0, -8.2, 1.02), m=B))
    tr.append(box((0.52, 0.02, 0.11), (0, y1 - 0.02, 0.98), m=mat("plaat_geel", hexc("e8b41c"), 0.4)))
    # two objects that hinge at the fifth wheel; the origins are the front axle and the king pin
    a, b = join(cab, name + "_trekker"), join(tr, name + "_oplegger")
    a.data.transform(Matrix.Translation((0, 1.35, 0)))
    b.data.transform(Matrix.Translation((0, 3.95, 0)))
    return [a, b]


if __name__ == "__main__":
    reset()
    a = [car("auto1", "8c1f1c"), car("auto2", "d8dade"), car("auto3", "2a3c58"), car("bus1", "e8e6e0", "van")] + truck("truck1") + truck("truck2", "a3201c", "e6d9b8", "BERGMANN LOGISTIK")
    bake_ao(a, dist=0.5, samples=16, strength=0.9, ground=0.0)
    print([(o.name, len(o.data.polygons)) for o in a])
    if "-s" in sys.argv:
        for o, x, y, r in zip(a, (-5.5, -2.6, 0.2, 3.3, 7.5, 7.5, 12, 12), (0, 0.4, 0, 0, 0, 0, 0, 0), (0.5, 0.5, 3.6, 0.5, 0.45, 0.45, 0.2, 0.2)):
            o.location = (x, y, 0)
            o.rotation_euler = (0, 0, r + math.pi)
        box((60, 60, 0.02), (0, 0, -0.02), m=mat("grond", (0.12, 0.12, 0.12), 0.9))
        shot(OUT + "/cars.png", cam=(1.5, -13, 2.6), look=(2.5, 0, 1.2), fov=60, res=(1100, 460), spp=16)
        for o in a:
            o.location, o.rotation_euler = (0, 0, 0), (0, 0, 0)
    export("cars", a)
