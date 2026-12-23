"""Shared models: the motorbike as the rider sees it, gloves, helmets, sprites."""
from body import *


def dial(name, r, maxv, step, sub, loc, rot, unit, red=None, face="0c0d0f", fmt=lambda v: str(v)):
    """analogue clock; returns static parts and a needle object"""
    F, W, R_, C = mat("wijzerplaat", hexc(face), 0.5), mat("opdruk", hexc("f2f2ee"), 0.5, emit=(0.9, 0.9, 0.85, 0.35)), mat("rood_op", hexc("d92018"), 0.4, emit=(1, 0.1, 0.05, 0.8)), mat("chroom", hexc("c4c6c9"), 0.12, 1.0)
    p = [cyl(r, 0.004, (0, 0, 0), seg=40, m=F)]
    a0, a1 = math.radians(220), math.radians(-40)
    n = int(maxv / step)
    for i in range(n * sub + 1):
        a = a0 + (a1 - a0) * i / (n * sub)
        big = i % sub == 0
        l = r * (0.16 if big else 0.08)
        m = R_ if red is not None and i / sub * step >= red else W
        p.append(box((l, r * (0.035 if big else 0.02), 0.0012), (math.cos(a) * (r * 0.95 - l / 2), math.sin(a) * (r * 0.95 - l / 2), 0.0028), (0, 0, a), m=m))
        if big:
            p.append(text(fmt(i // sub * step), r * 0.21, 0.001, m, (math.cos(a) * r * 0.64, math.sin(a) * r * 0.64, 0.0028)))
    p.append(text(unit, r * 0.17, 0.001, W, (0, -r * 0.50, 0.0028)))
    p.append(lathe([(r * 0.985, -0.004), (r * 1.09, -0.004), (r * 1.10, 0.010), (r * 1.05, 0.013), (r * 0.99, 0.009), (r * 0.985, -0.004)], 40, C))
    M = Matrix.LocRotScale(Vector(loc), Euler(rot), None)
    for q in p:
        q.data.transform(M)
    nd = extrude([(-r * 0.20, -r * 0.035), (r * 0.82, -r * 0.010), (r * 0.82, r * 0.010), (-r * 0.20, r * 0.035)], 0.0016, R_)
    cap = cyl(r * 0.09, 0.006, m=mat("zwart", (0.01, 0.01, 0.011), 0.4), seg=16)
    nd = join([nd, cap], name)
    nd.data.transform(Matrix.Translation((0, 0, 0.006)))
    nd.matrix_basis = M
    return p, nd


def bike(paint="a01a16", cross=False):
    """Rider's view of the bike. x right, y forward, z up, origin on the ground under the rider.
    Objects: bike (tank, clocks, screen), bars (steer around their own origin), needles, legs."""
    BL = mat("zwart", (0.012, 0.012, 0.013), 0.45)
    RB = mat("rubber", (0.016, 0.016, 0.017), 0.85)
    AL = mat("alu", hexc("b9bcc0"), 0.32, 1.0)
    GO = mat("goud", hexc("b8872f"), 0.28, 1.0)
    CH = mat("chroom", hexc("c4c6c9"), 0.12, 1.0)
    PT = mat("lak_" + paint, hexc(paint), 0.28, 0.25)
    PT.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value = 1.0
    PT.node_tree.nodes["Principled BSDF"].inputs["Coat Roughness"].default_value = 0.05
    WH = mat("strepen", hexc("e8e6e0"), 0.3)
    MI = mat("spiegelglas", hexc("cfd6dc"), 0.03, 1.0)
    GL = mat("ruit", hexc("a9b7bd"), 0.05, 0.0, alpha=0.22, double=True)
    bd = []
    # tank: rings along y
    ring = []
    for y, w, zt, zb in ((-0.02, 0.085, 0.915, 0.80), (0.05, 0.115, 0.965, 0.76), (0.15, 0.150, 1.015, 0.72), (0.27, 0.168, 1.040, 0.70), (0.38, 0.164, 1.036, 0.70), (0.47, 0.140, 1.005, 0.72), (0.525, 0.100, 0.950, 0.75)):
        q = []
        for t in np.linspace(0, 2 * np.pi, 28, endpoint=False):
            c, s_ = math.cos(t), math.sin(t)
            e = 0.72
            q.append((w * np.sign(c) * abs(c) ** e, y, (zt + zb) / 2 + (zt - zb) / 2 * np.sign(s_) * abs(s_) ** 0.85))
        ring.append(q)
    tk = loft(ring, PT, "tank")
    subsurf(tk, 1)
    co = getco(tk)
    # knee dents and a ridge over the middle
    k = np.exp(-(((co[:, 1] - 0.10) / 0.12) ** 2)) * np.clip((0.96 - co[:, 2]) * 8, 0, 1)
    co[:, 0] *= 1 - 0.22 * k
    co[:, 2] += 0.010 * np.exp(-((co[:, 0] / 0.018) ** 2)) * np.clip((co[:, 2] - 0.96) * 14, 0, 1)
    setco(tk, co)
    bd.append(tk)
    if not cross:
        for x in (-1, 1):  # stripes
            pts = [(x * 0.055, y, 0) for y in (0.06, 0.16, 0.27, 0.36)]
            z = np.interp([p[1] for p in pts], [0.05, 0.15, 0.27, 0.38, 0.47], [0.962, 1.008, 1.032, 1.028, 1.0])
            bd.append(tube([(p[0], p[1], zz - 0.0035) for p, zz in zip(pts, z)], r=0.010, seg=8, n=6, m=WH, flat=0.45))
    cy = 0.30 if not cross else 0.24
    bd.append(lathe([(0.0, 0.0), (0.026, 0.0), (0.027, 0.003), (0.034, 0.004), (0.036, 0.0015), (0.044, 0.001), (0.046, -0.006)], 32, AL, loc=(0, cy, 1.0515), rot=(0.02, 0, 0)))
    for i in range(6):
        a = i * math.pi / 3
        bd.append(cyl(0.0032, 0.003, (0.040 * math.cos(a), cy + 0.040 * math.sin(a), 1.054), seg=8, m=BL))
    bd.append(box((0.030, 0.008, 0.006), (0, cy, 1.0565), bv=0.002, m=BL))
    # seat edge
    st = sphere(0.2, (0, -0.24, 0.80), (0.85, 1.25, 0.5), seg=28, rings=14, m=mat("zadel", (0.014, 0.014, 0.015), 0.7, tex="leather", uv=4))
    bd.append(st)
    # frame, fork tubes
    for x in (-1, 1):
        bd.append(tube([(x * 0.16, -0.05, 0.70), (x * 0.175, 0.2, 0.74), (x * 0.13, 0.47, 0.90), (x * 0.05, 0.575, 1.035)], r=0.017, m=BL, seg=10))
    bars = []
    sp = np.array((0, 0.585, 0))  # steering axis
    if not cross:
        for x in (-1, 1):
            bars.append(cyl(0.0265, 0.55, (x * 0.105, 0.60, 0.80), rot=(-0.10, 0, 0), seg=20, m=BL))
            bars.append(cyl(0.029, 0.030, (x * 0.105, 0.573, 1.075), rot=(-0.10, 0, 0), seg=20, bv=0.003, m=GO))
            bars.append(cyl(0.010, 0.010, (x * 0.105, 0.571, 1.093), rot=(-0.10, 0, 0), seg=6, m=AL))
    # triple clamp
    ol = [(-0.145, -0.03), (-0.105, -0.042), (-0.04, -0.050), (0.04, -0.050), (0.105, -0.042), (0.145, -0.03), (0.145, 0.03), (0.105, 0.040), (0.045, 0.022), (-0.045, 0.022), (-0.105, 0.040), (-0.145, 0.03)]
    bars.append(extrude(ol, 0.026, BL, bv=0.005, loc=(0, 0.578, 1.050), rot=(-0.10, 0, 0)))
    bars.append(cyl(0.021, 0.014, (0, 0.556, 1.070), seg=6, rot=(-0.10, 0, 0), bv=0.002, m=AL))
    # risers and bar clamp
    for x in (-1, 1):
        bars.append(cyl(0.015, 0.055, (x * 0.035, 0.585, 1.085), rot=(-0.1, 0, 0), m=AL))
        bars.append(box((0.034, 0.042, 0.036), (x * 0.035, 0.581, 1.118), bv=0.007, m=BL))
        for yy in (-0.013, 0.013):
            bars.append(cyl(0.004, 0.006, (x * 0.035, 0.581 + yy, 1.138), seg=6, m=AL))
    z0 = 1.118
    pts = [(-0.40, 0.505, z0 + 0.012), (-0.25, 0.545, z0 + 0.022), (-0.17, 0.570, z0 + 0.016), (-0.09, 0.582, z0 + 0.001), (0.09, 0.582, z0 + 0.001), (0.17, 0.570, z0 + 0.016), (0.25, 0.545, z0 + 0.022), (0.40, 0.505, z0 + 0.012)]
    bars.append(tube(pts, r=[0.011, 0.011, 0.012, 0.014, 0.014, 0.012, 0.011, 0.011], n=8, seg=14, m=AL if cross else BL))
    if cross:
        bars.append(cyl(0.020, 0.20, (0, 0.55, z0 + 0.045), "x", seg=20, bv=0.004, m=PT))
        bars.append(text("MX 60", 0.032, 0.002, WH, (0, 0.531, z0 + 0.050), (1.25, 0, 0)))
        bars.append(tube([(-0.13, 0.577, z0 + 0.008), (0, 0.565, z0 + 0.030), (0.13, 0.577, z0 + 0.008)], r=0.006, m=AL, seg=10))
    for x in (-1, 1):
        d = np.array((x * 0.15, -0.040, -0.010))
        d /= np.linalg.norm(d)
        c = np.array((x * 0.325, 0.525, z0 + 0.0175))
        rot = Vector((0, 0, 1)).rotation_difference(Vector(d)).to_euler()
        prof = [(0.0, -0.062), (0.0215, -0.062), (0.0215, -0.058)]
        for i in range(17):
            zz = -0.056 + i * 0.0068
            prof += [(0.0166, zz), (0.0172, zz + 0.0016), (0.0172, zz + 0.0042), (0.0166, zz + 0.0058)]
        prof += [(0.0168, 0.060), (0.0, 0.060)]
        bars.append(lathe(prof, 20, RB, loc=c, rot=rot))
        bars.append(cyl(0.0168, 0.028, c + d * 0.078, rot=rot, bv=0.004, seg=18, m=AL))
        # switch block, perch, lever, reservoir
        q = c - d * 0.095
        bars.append(box((0.045, 0.040, 0.044), q, (0, 0, x * -0.25), bv=0.008, m=BL))
        cols = (("c8261d", 0.010), ("d8d8d4", -0.008)) if x > 0 else (("d8a020", 0.012), ("d8d8d4", -0.002))
        for (cc, zz) in cols:
            bars.append(box((0.013, 0.006, 0.009), q + (x * -0.004, -0.021, zz), (0, 0, x * -0.25), bv=0.002, m=mat("knop_" + cc, hexc(cc), 0.5)))
        q = c - d * 0.140
        bars.append(cyl(0.0175, 0.030, q, rot=rot, seg=16, bv=0.003, m=BL))
        pv = q + np.array((0, 0.042, -0.004))
        bars.append(box((0.034, 0.05, 0.022), q + (0, 0.026, 0), (0, 0, x * -0.2), bv=0.006, m=BL))
        lv = [pv, pv + d * 0.05 + (0, 0.020, -0.004), pv + d * 0.11 + (0, 0.022, -0.012), pv + d * 0.165 + (0, 0.008, -0.018), pv + d * 0.185 + (0, 0.004, -0.018)]
        bars.append(tube(lv, r=[0.0085, 0.0075, 0.0062, 0.0056, 0.0075], seg=10, n=6, m=AL, flat=0.65))
        if x > 0:
            bars.append(cyl(0.023, 0.034, q + (-0.012, 0.024, 0.038), seg=22, bv=0.003, m=mat("potje", hexc("3a2c14"), 0.2, alpha=0.85)))
            bars.append(cyl(0.0245, 0.010, q + (-0.012, 0.024, 0.060), seg=22, bv=0.003, m=BL))
        # hoses
        h0 = pv + np.array((-x * 0.02, 0.012, 0))
        bars.append(tube([h0, h0 + (-x * 0.07, 0.085, 0.045), (x * 0.10, 0.70, z0 + 0.03), (x * 0.05, 0.66, z0 - 0.07)], r=0.0048, seg=8, n=9, m=RB))
        bars.append(tube([q + (0, 0.02, -0.02), q + (-x * 0.10, 0.075, 0.0), (x * 0.08, 0.655, z0 - 0.01), (x * 0.03, 0.62, z0 - 0.09)], r=0.0036, seg=8, n=8, m=RB))
        if not cross:
            b = c - d * 0.125
            bars.append(tube([b + (0, 0.02, 0.01), b + (x * 0.03, 0.045, 0.09), b + (x * 0.090, 0.050, 0.168)], r=0.0058, seg=10, n=8, m=BL))
            mc = b + np.array((x * 0.125, 0.050, 0.185))
            hs = sphere(1, (0, 0, 0), (0.072, 0.020, 0.047), seg=28, rings=14, m=BL)
            co = getco(hs)
            co[:, 1] = np.maximum(co[:, 1], -0.006)
            setco(hs, co)
            place(hs, mc, (-0.17, x * -0.14, x * 0.20))
            g = place(lathe([(0.0, 0.0), (0.95, 0.0), (1.0, -0.02)], 32, MI), (0, 0, 0), (math.pi / 2, 0, 0), (0.066, 0.066, 0.042))
            co = getco(g)
            co = co @ np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1]])
            setco(g, co)
            g.name = "mirror"
            place(g, mc + (0, -0.0075, 0.001), (-0.17, x * -0.14, x * 0.20))
            bars += [hs, g]
        else:  # hand guards
            gd = [(x * 0.40, 0.53, z0 + 0.02), (x * 0.405, 0.60, z0 + 0.02), (x * 0.30, 0.655, z0 + 0.012), (x * 0.20, 0.625, z0 + 0.01)]
            a = [np.array(p) for p in spline(gd, 6)]
            secs = [[p + (0, 0, 0.045), p + (0, 0.010, 0.0), p + (0, 0, -0.050), p + (0, -0.004, -0.050), p + (0, 0.004, 0.0), p + (0, -0.004, 0.045)] for p in a]
            bars.append(loft(secs, PT, "guard", smooth=50))
        # hands
        h = hand("hand", curl=(62, 78, 52), m=mat("handschoen", hexc("17181a"), 0.62, tex="leather", uv=5), m2=mat("handschoen2", hexc("26282b"), 0.75, tex="fabric", uv=22), armor=mat("kap", (0.012, 0.012, 0.013), 0.28),
                 arm=mat("mouw", hexc("1e2023") if not cross else hexc("a01a16"), 0.72, tex="leather" if not cross else "fabric", uv=4 if not cross else 9), wrist=-24, thumb=((-0.55, 0.7, -0.6), (0.2, 0.75, -0.75), (0.75, 0.35, -0.6)), tris=6500)
        if x < 0:
            co = getco(h)
            co[:, 0] *= -1
            setco(h, co)
            h.data.flip_normals()
        # bar axis in hand space runs through (0,.040,-.036)
        M = Matrix.Translation(Vector(c + d * 0.004)) @ Euler((0.30, 0, x * -0.24)).to_matrix().to_4x4() @ Matrix.Translation(Vector((0, -0.040, 0.034)))
        h.data.transform(M)
        bars.append(h)
    # clocks
    out = []
    if not cross:
        rot = (0.72, 0, 0)
        p1, n1 = dial("needle_speed", 0.050, 240, 20, 2, (-0.062, 0.665, 1.158), rot, "km/h")
        p2, n2 = dial("needle_rpm", 0.050, 12, 1, 2, (0.062, 0.665, 1.158), rot, "x1000 t/min", red=10)
        ck = p1 + p2
        bk = box((0.262, 0.132, 0.046), (0, 0.686, 1.136), rot, bv=0.020, seg=4, m=BL)
        ck.append(bk)
        for i, cc in enumerate(("28c840", "2060ff", "ffb020", "ff3020")):
            ck.append(sphere(0.0042, (0, 0.632 + i * 0.0115, 1.142 + i * 0.0102), seg=10, rings=6, m=mat("lamp_" + cc, hexc(cc), 0.3, emit=(*hexc(cc), 2.5 if i == 0 else 0.15))))
        bd += ck
        out += [n1, n2]
        # headlight cowl and screen
        cw = []
        for y, w, z, h_ in ((0.70, 0.150, 1.075, 0.070), (0.77, 0.165, 1.085, 0.085), (0.85, 0.140, 1.060, 0.085), (0.92, 0.09, 1.020, 0.06)):
            cw.append([(w * math.cos(t), y, z + h_ * math.sin(t)) for t in np.linspace(0, 2 * np.pi, 28, endpoint=False)])
        bd.append(loft(cw, PT, "cowl"))
        sc_ = []
        for i, t in enumerate(np.linspace(0, 1, 8)):
            y, z, w = 0.905 - 0.155 * t, 1.115 + 0.235 * t, 0.150 + 0.018 * math.sin(t * 2.6) - 0.045 * t**3
            sc_.append([(w * math.sin(a), y - 0.16 * (1 - math.cos(a)), z) for a in np.linspace(-1.15, 1.15, 17)])
        o = loft(sc_, GL, "screen", closed=False)
        eb = tube(sc_[-1], r=0.0028, seg=6, n=2, m=BL)
        bd += [o, eb]
        for x in (-1, 1):
            bd.append(cyl(0.006, 0.006, (x * 0.118, 0.83, 1.165), "y", seg=10, m=AL))
        # key
        bars.append(cyl(0.012, 0.006, (0.045, 0.545, 1.066), seg=16, m=AL))
        bars.append(box((0.004, 0.022, 0.030), (0.045, 0.545, 1.085), bv=0.0015, m=BL))
    else:
        # front fender, number plate
        rg = []
        for y, w, z in ((0.72, 0.07, 0.935), (0.86, 0.085, 0.95), (1.05, 0.080, 0.925), (1.22, 0.060, 0.875), (1.32, 0.03, 0.83)):
            rg.append([(w * a, y, z - 0.030 * a * a + (0.008 if abs(a) < 0.35 else 0)) for a in np.linspace(-1, 1, 11)])
        fe = loft(rg, PT, "fender", closed=False)
        md = fe.modifiers.new("s", "SOLIDIFY")
        md.thickness = 0.004
        apply_mods(fe)
        bars.append(fe)
        for x in (-1, 1):
            bars.append(cyl(0.028, 0.60, (x * 0.105, 0.63, 0.80), rot=(-0.16, 0, 0), seg=18, m=GO))
            bars.append(cyl(0.031, 0.02, (x * 0.105, 0.583, 1.082), rot=(-0.16, 0, 0), seg=18, bv=0.003, m=BL))
        pl = extrude([(-0.10, 0.09), (-0.115, 0.02), (-0.08, -0.10), (0.08, -0.10), (0.115, 0.02), (0.10, 0.09)], 0.006, WH, bv=0.002, loc=(0, 0.70, 1.06), rot=(1.25, 0, 0))
        bars.append(pl)
    # legs of the rider
    lg = Sdf(0.03)
    J = mat("motorbroek", hexc("20242c") if not cross else hexc("a01a16"), 0.85, tex="fabric", uv=22)
    for x in (-1, 1):
        lg.cap((x * 0.10, -0.14, 0.83), (x * 0.205, 0.30, 0.875), 0.088, 0.066, k=0.02).cap((x * 0.205, 0.30, 0.875), (x * 0.22, 0.14, 0.42), 0.066, 0.052, k=0.02)
    kn = [(-0.205, 0.30, 0.875), (0.205, 0.30, 0.875)]
    legs = lg.mesh(0.0085, J, "legs", noise=folds(kn, 0.007))
    decimate(legs, 0.35)
    boxuv(legs)
    pads = []
    for x in (-1, 1):
        s_ = Sdf(0.01)
        s_.ell((x * 0.208, 0.315, 0.885), (0.052, 0.060, 0.058)).sub((x * 0.2, 0.27, 0.80), (0.09, 0.07, 0.08), k=0.01)
        a = s_.mesh(0.006, mat("kniestuk", (0.02, 0.02, 0.022), 0.5), "pad")
        decimate(a, 0.5)
        pads.append(a)
    legs = join([legs] + pads, "legs")
    body = join(bd, "bike")
    br = join(bars, "bars")
    bake_ao([body, br, legs], dist=0.12, samples=20, strength=0.85, spread=False)
    piv = np.array((0, 0.575, 1.05))
    setco(br, getco(br) - piv)
    br.location = piv
    if not cross:
        for nd in out:
            pass
    return [body, br, legs] + out


if __name__ == "__main__":
    import sys
    reset()
    what = sys.argv[1]
    if what == "bike":
        bike()
        shot(OUT + "/bike.png", cam=(0, -0.10, 1.51), look=(0, 0.9, 1.30), fov=104, res=(1000, 562), spp=16)
    if what == "cross":
        bike(cross=True)
        shot(OUT + "/cross.png", cam=(0, -0.10, 1.51), look=(0, 0.9, 1.30), fov=104, res=(1000, 562), spp=16)
    export(what)
