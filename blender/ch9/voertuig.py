"""Square-built cars and trucks from side profiles: used by Kenya and America."""
from autos import *
from lib import boolean, sharp, recalc

BAND = lambda: mat("rubber", (0.016, 0.016, 0.017), 0.88)
RVS = lambda: mat("velg", hexc("8a8c8c"), 0.4, 0.8)
GLAS = lambda: mat("ruit_", hexc("20282c"), 0.08, 0.2)
LICHT = lambda c="fff0d0", e=1.5: mat("licht_" + c, hexc(c), 0.2, emit=(*hexc(c)[:3], e))


def wiel(name, r, w, rim="c8c0a8", noppen=22):
    """wheel around x, middle in the origin"""
    h = w / 2
    p = [lathe([(r * 0.60, -h * 0.9), (r * 0.80, -h), (r * 0.95, -h * 0.86), (r, -h * 0.6), (r, h * 0.6), (r * 0.95, h * 0.86), (r * 0.80, h), (r * 0.60, h * 0.9)], 28, BAND(), rot=(0, P / 2, 0)),
         lathe([(0, h * 0.35), (r * 0.18, h * 0.45), (r * 0.24, h * 0.18), (r * 0.50, h * 0.10), (r * 0.55, h * 0.75), (r * 0.62, h * 0.82)], 24, KL(rim, 0.5), rot=(0, P / 2, 0)),
         lathe([(0, h * 0.35), (r * 0.18, h * 0.45), (r * 0.24, h * 0.18), (r * 0.50, h * 0.10), (r * 0.55, h * 0.75), (r * 0.62, h * 0.82)], 24, KL(rim, 0.5), rot=(0, -P / 2, 0))]
    for i in range(noppen):
        a = 2 * P * i / noppen
        for s in (-1, 1):
            p.append(box((h * 0.8, r * 0.13, 0.03), (s * h * 0.48, r * math.cos(a + s * 0.07), r * math.sin(a + s * 0.07)), (a + s * 0.07 - P / 2, 0, 0), m=BAND()))
    for s in (-1, 1):
        for i in range(5):
            a = 2 * P * i / 5
            p.append(cyl(0.014, 0.03, (s * h * 0.3, r * 0.34 * math.cos(a), r * 0.34 * math.sin(a)), "x", seg=6, m=RVS()))
    return join(p, name)


def profiel(poly, w, m, bv=0.03, x=0.0, arches=()):
    """side view (y, z) made w wide; arches: (y, z, r) cut out"""
    o = extrude(poly, w, m, rot=(0, 0, 0))
    co = getco(o)
    setco(o, np.stack([co[:, 2] + x, co[:, 0], co[:, 1]], 1))
    o.data.update()
    for y, z, r in arches:
        c = cyl(r, w + 1, (x, y, z), "x", seg=26)
        boolean(o, c)
    if bv:
        bevel(o, bv, 2)
        sharp(o, 40)
    return o


def lampen(p, y, z, x, r=0.09, c="fff0d0", s=1):
    for k in (-1, 1):
        p.append(lathe([(0, 0.03), (r * 0.8, 0.018), (r, 0), (r * 1.08, -0.03), (r * 0.9, -0.08)], 20, CHR(), loc=(k * x, y, z), rot=(-s * P / 2, 0, 0)))
        p.append(cyl(r * 0.88, 0.012, (k * x, y + s * 0.024, z), "y", seg=20, m=LICHT(c)))


def stoel(x, y, z, c="4a3a28"):
    return [box((0.50, 0.50, 0.14), (x, y, z), bv=0.04, m=LEER(c)), box((0.50, 0.12, 0.60), (x, y - 0.27, z + 0.34), (-0.12, 0, 0), bv=0.04, m=LEER(c))]
