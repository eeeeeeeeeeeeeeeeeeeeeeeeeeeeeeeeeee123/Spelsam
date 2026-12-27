"""Loose things: doors, keys, medicine, food, boxes. Shared by all levels of chapter 8."""
from zbody import *
import spul as sp

m_ = sp.m_


def deur():
    return sp.deur()


def deur_glas():
    o = sp.deur(glass=True, col="6a7a72")
    o.name = "deur_glas"
    return o


def staaldeur():
    M = mat("deurstaal", hexc("8a9690"), 1.0, tex="z_staal", uv=0.6)
    p = [box((0.98, 0.06, 2.06), (0.49, 0, 1.04), bv=0.01, m=M)]
    for y in (-1, 1):
        for z in (0.35, 1.05, 1.75):
            p.append(box((0.90, 0.02, 0.06), (0.49, y * 0.035, z), bv=0.006, m=M))
        p.append(place(lathe([(0.10, -0.012), (0.124, -0.012), (0.124, 0.012), (0.10, 0.012), (0.10, -0.012)], 24, sp.CHR()), (0.60, y * 0.10, 1.30), (math.pi / 2, 0, 0)))
        for a in (0, math.pi / 2):
            p.append(sp.pipe([(0.60 + 0.11 * math.cos(a), y * 0.10, 1.30 + 0.11 * math.sin(a)), (0.60 - 0.11 * math.cos(a), y * 0.10, 1.30 - 0.11 * math.sin(a))], 0.007, sp.CHR(), sm=False))
        p.append(cyl(0.012, 0.10, (0.60, y * 0.06, 1.30), "y", m=sp.CHR(), seg=10))
    return join(p, "staaldeur")


def sleutel():
    g, s = m_("messing", "b08a3c", 0.3, 1.0), sp.CHR()
    p = [place(lathe([(0.030, -0.002), (0.034, 0), (0.030, 0.002), (0.026, 0), (0.030, -0.002)], 26, s), (0, 0, 0.05), (math.pi / 2, 0, 0))]
    for i, a in enumerate((-0.5, 0.0, 0.45)):
        k = join([place(lathe([(0.007, -0.0015), (0.017, -0.0015), (0.017, 0.0015), (0.007, 0.0015), (0.007, -0.0015)], 20, (g, s, g)[i]), (0, 0, 0), (math.pi / 2, 0, 0)), box((0.007, 0.003, 0.055), (0, 0, -0.043), bv=0.001, m=(g, s, g)[i]), box((0.012, 0.003, 0.006), (0.008, 0, -0.062), m=(g, s, g)[i]), box((0.010, 0.003, 0.006), (0.007, 0, -0.050), m=(g, s, g)[i])])
        p.append(place(k, (0.03 * math.sin(a), 0.004 * i, 0.05 - 0.034 * math.cos(a) - 0.010), (0, -a, 0)))
    lb = box((0.034, 0.005, 0.06), (0.052, 0, 0.016), (0, -0.9, 0), bv=0.002, m=m_("label_rood", "b02a20", 0.4))
    return join(p + [lb], "sleutel")


def ehbo():
    w, r = m_("koffer_wit", "e4e2da", 0.4), m_("kruis", "c0201a", 0.4)
    p = [box((0.34, 0.12, 0.24), (0, 0, 0.12), bv=0.02, seg=3, m=w), box((0.345, 0.124, 0.008), (0, 0, 0.13), m=sp.GRIJS()), sp.pipe([(-0.06, 0, 0.24), (-0.055, 0, 0.275), (0.055, 0, 0.275), (0.06, 0, 0.24)], 0.008, sp.GRIJS())]
    for y in (-1, 1):
        p += [box((0.12, 0.004, 0.04), (0, y * 0.061, 0.12), m=r), box((0.04, 0.0052, 0.12), (0, y * 0.061, 0.12), m=r)]
    return join(p, "ehbo")


def zaklamp():
    k = lathe([(0.0, 0), (0.016, 0), (0.017, 0.10), (0.018, 0.12), (0.028, 0.15), (0.028, 0.185), (0.025, 0.185), (0.0, 0.17)], 26, m_("lampgeel", "c8a020", 0.35))
    g = cyl(0.024, 0.003, (0, 0, 0.182), seg=24, m=mat("lampglas", (1, 1, 1), 0.1, emit=(1, 0.93, 0.8, 5)))
    return place(join([k, g], "zaklamp"), (0, 0.09, 0.05), (math.pi / 2, 0, 0))


def patronen():
    p = [box((0.16, 0.10, 0.09), (0, 0, 0.045), bv=0.003, m=m_("doosrood", "8a2218", 0.6)), box((0.162, 0.102, 0.03), (0, 0, 0.05), m=m_("band", "d8c9a0", 0.6))]
    for q in ((-0.05, -0.08, 0.3), (0.02, -0.085, 1.9), (0.06, -0.075, -0.6)):
        c = join([cyl(0.0095, 0.055, (0, 0, 0.0), "x", seg=14, m=m_("huls", "b02a1a", 0.35)), cyl(0.0102, 0.014, (-0.030, 0, 0), "x", seg=14, m=m_("messing", "b08a3c", 0.3, 1.0))])
        p.append(place(c, (q[0], q[1], 0.0105), (0, 0, q[2])))
    return join(p, "patronen")


def blik(name, col, txt):
    p = [lathe([(0, 0), (0.036, 0), (0.0375, 0.003), (0.0365, 0.006), (0.0365, 0.104), (0.0375, 0.107), (0.036, 0.110), (0.034, 0.106), (0, 0.106)], 28, sp.CHR()), lathe([(0.0368, 0.010), (0.0372, 0.011), (0.0372, 0.099), (0.0368, 0.100)], 28, m_("etiket_" + col, col, 0.45)), lathe([(0.0374, 0.040), (0.0376, 0.041), (0.0376, 0.070), (0.0374, 0.071)], 28, m_("etiketwit", "e8e0cc", 0.45)), text(txt, 0.018, 0.001, m_("inkt", "201810", 0.6), (0, -0.0378, 0.055), (math.pi / 2, 0, 0))]
    return join(p, name)


def bonen():
    q = [place(copy(b), l) for b, l in ((blik("a", "b8481c", "BONEN"), (-0.045, 0, 0)), (blik("a", "2f6a34", "ERWTEN"), (0.045, 0.01, 0)), (blik("a", "a8281c", "SOEP"), (0, 0.0, 0.112)))]
    return join(q, "bonen")


def water():
    P = m_("petfles", "9cc4d4", 0.08)
    p = []
    for i in range(6):
        x, y = (i % 3 - 1) * 0.085, (i // 3 - 0.5) * 0.085
        p += [lathe([(0, 0), (0.036, 0), (0.040, 0.01), (0.040, 0.08), (0.037, 0.09), (0.040, 0.10), (0.040, 0.18), (0.016, 0.235), (0.015, 0.25), (0, 0.25)], 18, P, loc=(x, y, 0)), cyl(0.017, 0.022, (x, y, 0.255), seg=14, m=m_("dop", "2458a0", 0.4)), lathe([(0.0405, 0.11), (0.0405, 0.16)], 18, m_("wateretiket", "2f78b8", 0.4), loc=(x, y, 0))]
    p.append(box((0.10, 0.02, 0.004), (0, 0, 0.275), m=m_("hengsel", "d8d8d4", 0.6)))
    return join(p, "water")


def brood():
    s = Sdf(0.02)
    s.ell((0, 0, 0.055), (0.16, 0.065, 0.062))
    for x in (-0.09, -0.03, 0.03, 0.09):
        s.ell((x, 0, 0.075), (0.04, 0.05, 0.045))
    o = s.mesh(0.008, m_("korst", "a8662c", 0.7), "brood", noise=lambda P: 0.004 * n3(P, 40, 3, 1))
    decimate(o, 0.5)
    P = getco(o)
    setcol(o, mix(np.ones((len(P), 3)), (0.55, 0.42, 0.30), ss(0.09, 0.115, P[:, 2]) * n3(P, 25, 3, 4)))
    return o


def hagel():
    p = [box((0.11, 0.055, 0.19), (0, 0, 0.095), bv=0.002, m=m_("hagelblauw", "2a4a9a", 0.45)), box((0.112, 0.057, 0.06), (0, 0, 0.12), m=m_("hagelgeel", "e8b830", 0.45)), text("HAGELSLAG", 0.0175, 0.0008, m_("inkt", "201810", 0.6), (0, -0.0288, 0.12), (math.pi / 2, 0, 0)), text("PUUR", 0.016, 0.0008, sp.WIT(), (0, -0.0280, 0.055), (math.pi / 2, 0, 0))]
    r = sp.rnd(4)
    for i in range(16):
        p.append(cyl(0.003, 0.014, (r.uniform(-0.04, 0.04), -0.0285, r.uniform(0.015, 0.085)), rot=(0, r.uniform(0, 3), 0), seg=6, m=m_("choco", "2a140a", 0.4)))
    return join(p, "hagel")


def blikje():
    o = blik("blikje", "b8481c", "BONEN")
    return o


def pillen():
    p = [cyl(0.032, 0.085, (0, 0, 0.0425), seg=26, bv=0.004, m=m_("pillenpot", "c86a1c", 0.2)), cyl(0.035, 0.024, (0, 0, 0.096), seg=26, bv=0.003, m=sp.WIT()), lathe([(0.0325, 0.018), (0.0325, 0.066)], 26, m_("pillenetiket", "e8e6dc", 0.5)), text("ANTIBIOTICA", 0.0095, 0.0006, m_("inkt", "201810", 0.6), (0, -0.0332, 0.040), (math.pi / 2, 0, 0))]
    return join(p, "pillen")


def spuit():
    p = [cyl(0.011, 0.075, (0, 0, 0), "x", seg=18, m=m_("spuitglas", "c4d4d0", 0.08)), cyl(0.0095, 0.045, (0.012, 0, 0), "x", seg=16, m=mat("serum", hexc("38d06a"), 0.2, emit=(0.1, 0.9, 0.3, 1.0))), cyl(0.004, 0.06, (-0.06, 0, 0), "x", seg=10, m=sp.WIT()), cyl(0.013, 0.004, (-0.09, 0, 0), "x", seg=16, m=sp.WIT()), box((0.004, 0.045, 0.018), (-0.037, 0, 0), bv=0.001, m=sp.WIT()), cyl(0.004, 0.014, (0.044, 0, 0), "x", seg=10, r2=0.002, m=sp.WIT()), cyl(0.0007, 0.04, (0.068, 0, 0), "x", seg=6, m=sp.CHR())]
    return join(p, "spuit")


def ampul():
    g = mat("serum", hexc("38d06a"), 0.2, emit=(0.1, 0.9, 0.3, 1.0))
    p = [cyl(0.028, 0.10, (0, 0, 0.06), seg=24, m=g), lathe([(0, 0), (0.033, 0), (0.033, 0.012), (0.029, 0.013)], 24, sp.CHR()), cyl(0.031, 0.016, (0, 0, 0.118), seg=24, bv=0.002, m=sp.CHR())]
    return join(p, "ampul")


def plank(name="plank", l=1.5, seed=0):
    R = sp.rnd(seed)
    o = box((l, 0.030, 0.15), (0, 0, 0), bv=0.004, m=mat("plankhout", hexc("b08a5c"), 0.7, tex="wood", uv=0.8, bump=0.6), name=name)
    P = getco(o)
    P[:, 2] += R.uniform(-0.01, 0.01, len(P)) * (np.abs(P[:, 0]) > l * 0.45)
    setco(o, P)
    n = [cyl(0.006, 0.006, (x * (l / 2 - 0.07), -0.018, z), "y", seg=10, m=sp.GRIJS()) for x in (-1, 1) for z in (-0.035, 0.035)]
    return join([o] + n, name)


def hout():
    b, w = mat("schorsblok", hexc("5a4632"), 1.0, tex="bark", uv=2.0), mat("kopshout", hexc("d0a870"), 0.8, tex="wood", uv=3.0)
    p = []
    for i, (x, z, a) in enumerate(((-0.08, 0.06, 0.05), (0.08, 0.06, -0.06), (0, 0.18, 0.1))):
        p += [cyl(0.065, 0.42, (x, 0, z), "y", seg=14, m=b), cyl(0.062, 0.424, (x, 0, z), "y", seg=14, m=w)]
    return join(p, "hout")


def jerry():
    r = m_("jerryrood", "a02418", 0.45)
    p = [box((0.34, 0.16, 0.42), (0, 0, 0.21), bv=0.03, seg=3, m=r), cyl(0.025, 0.05, (0.11, 0, 0.44), seg=16, m=sp.ZW())]
    for y in (-0.04, 0, 0.04):
        p.append(sp.pipe([(-0.09, y, 0.41), (-0.08, y, 0.47), (0.05, y, 0.47), (0.06, y, 0.41)], 0.009, r))
    for y in (-1, 1):
        for a in (-1, 1):
            p.append(box((0.42, 0.010 + 0.002 * a, 0.03), (0, y * 0.08, 0.20), (0, a * 0.85, 0), bv=0.003, m=r))
    return join(p, "jerry")


def krat():
    w = mat("krathout", hexc("a8814e"), 0.8, tex="wood", uv=1.0, bump=0.6)
    p = [box((0.76, 0.76, 0.70), (0, 0, 0.37), m=w)]
    for a in range(4):
        q = [box((0.80, 0.03, 0.10), (0, -0.39, z), bv=0.004, m=w) for z in (0.06, 0.68)] + [box((0.10, 0.036, 0.72), (x, -0.39, 0.37), bv=0.004, m=w) for x in (-0.35, 0.35)] + [box((0.88, 0.025, 0.09), (0, -0.385, 0.37), (0, 0.72, 0), bv=0.004, m=w)]
        p.append(place(join(q), (0, 0, 0), (0, 0, a * math.pi / 2)))
    return join(p, "krat")


def vat():
    r = m_("vatblauw", "27507a", 0.4, 0.3)
    return join([lathe([(0, 0), (0.28, 0), (0.29, 0.02), (0.285, 0.03), (0.285, 0.28), (0.297, 0.30), (0.285, 0.32), (0.285, 0.57), (0.297, 0.59), (0.285, 0.61), (0.285, 0.86), (0.29, 0.88), (0.28, 0.88), (0.27, 0.86), (0, 0.86)], 32, r), cyl(0.03, 0.02, (0.17, 0, 0.87), seg=14, m=sp.CHR())], "vat")


def taart():
    c, r = m_("slagroom", "f0ead8", 0.6), m_("glazuur", "c03a4a", 0.25)
    p = [cyl(0.24, 0.012, (0, 0, 0.006), seg=48, m=sp.CHR()), cyl(0.20, 0.10, (0, 0, 0.065), seg=48, bv=0.012, m=c), cyl(0.201, 0.018, (0, 0, 0.06), seg=48, m=r), cyl(0.198, 0.012, (0, 0, 0.118), seg=48, bv=0.004, m=r)]
    for i in range(18):
        a = i * 2 * math.pi / 18
        p.append(lathe([(0, 0), (0.020, 0), (0.016, 0.014), (0.007, 0.026), (0, 0.032)], 10, c, loc=(0.175 * math.cos(a), 0.175 * math.sin(a), 0.122)))
        if i % 2 == 0:
            p.append(sphere(0.012, (0.175 * math.cos(a), 0.175 * math.sin(a), 0.160), seg=12, rings=8, m=m_("kers", "8a0a14", 0.15)))
    p.append(text("70", 0.15, 0.03, m_("cijfer", "d8a020", 0.3, 0.4), (0, 0.0, 0.20), (math.pi / 2, 0, 0)))
    for x in (-0.06, 0.06):
        p.append(cyl(0.004, 0.06, (x, 0, 0.15), seg=8, m=sp.WIT()))
    f = mat("vlam", (1, 0.7, 0.3), 0.5, emit=(1.0, 0.62, 0.2, 9.0))
    for i in range(7):
        a = i * 2 * math.pi / 7 + 0.2
        x, y = 0.11 * math.cos(a), 0.11 * math.sin(a)
        p += [cyl(0.005, 0.08, (x, y, 0.165), seg=8, m=m_("kaars%d" % (i % 3), ("e8c84a", "4a90c8", "d86a8a")[i % 3], 0.5)), lathe([(0, 0), (0.005, 0.007), (0.004, 0.016), (0, 0.030)], 8, f, loc=(x, y, 0.21))]
    return join(p, "taart")


def lantaarn():
    g = m_("lantaarngroen", "3a5a44", 0.4, 0.5)
    p = [cyl(0.07, 0.04, (0, 0, 0.02), seg=24, bv=0.006, m=g), cyl(0.05, 0.12, (0, 0, 0.11), seg=22, m=mat("lantaarnglas", (1, 0.8, 0.5), 0.1, emit=(1.0, 0.62, 0.25, 4.0))), lathe([(0, 0.25), (0.02, 0.245), (0.03, 0.21), (0.065, 0.185), (0.06, 0.175), (0, 0.175)], 24, g), sp.pipe([(-0.065, 0, 0.03), (-0.075, 0, 0.12), (-0.06, 0, 0.19)], 0.005, g), sp.pipe([(0.065, 0, 0.03), (0.075, 0, 0.12), (0.06, 0, 0.19)], 0.005, g), sp.pipe([(-0.06, 0, 0.2), (-0.05, 0, 0.30), (0.05, 0, 0.30), (0.06, 0, 0.2)], 0.004, sp.CHR())]
    return join(p, "lantaarn")


if __name__ == "__main__":
    reset()
    F = [deur, deur_glas, staaldeur, sleutel, ehbo, zaklamp, patronen, bonen, blikje, hagel, water, brood, pillen, spuit, ampul, plank, hout, jerry, krat, vat, taart, lantaarn]
    obs = [f() for f in F]
    for o in obs:
        if not o.data.color_attributes.get("Col"):
            setcol(o, np.ones((len(o.data.vertices), 3)))
    bake_ao(obs, 0.18, 16, 0.8)
    if os.environ.get("SHOW"):
        x = 0
        for i, o in enumerate(obs[3:]):
            d = max(o.dimensions)
            o.scale = (0.5 / d,) * 3
            o.location = ((i % 6) * 0.65, 0, -(i // 6) * 0.7)
        for o in obs[:3]:
            o.hide_render = True
        shot(OUT + "/img/los.png", cam=(1.6, -4.2, 0.6), look=(1.6, 0, -0.45), fov=48, res=(1200, 700), spp=24)
        for o in obs:
            o.scale, o.location, o.hide_render = (1, 1, 1), (0, 0, 0), False
    export("z_los", obs)
