"""The laundry factory of level 2: a hall with a conveyor belt and everything that hangs over it. -> b_was
The belt runs from y = 0 to y = 56 (z = 0 .. -56 in the game), its top at 0.90 m, 2.7 m wide."""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
from common import *
from lib import fbm, setcol
import spul as sp

P = math.pi
SHOW = os.environ.get("SHOW")
reset()
KL = lambda c, r=0.6, m=0.0: mat("w_" + c, hexc(c), r, m)
ST = mat("w_staal", hexc("a8adb2"), 0.35, 0.85)
SD = mat("w_plaat", hexc("8a9298"), 0.6, 0.3, tex="z_staal", uv=0.5)
BT = mat("w_beton", hexc("a09c94"), 0.75, tex="concrete", uv=0.35)
GL = KL("e0a818", 0.55)
RB = KL("16181a", 0.8)
BL = KL("2a5a80", 0.45)
WS = mat("w_was", hexc("e8e6de"), 0.95, tex="fabric", uv=4)
WB = mat("w_wasb", hexc("b4c6d6"), 0.95, tex="fabric", uv=4)
TL = mat("tl_was", (1, 1, 1), 0.5, emit=(1.0, 0.98, 0.92, 5.0))
GLAS = mat("w_glas", hexc("20303a"), 0.05, 0.2)
out = []


def add(q, n):
    o = join(q, n)
    out.append(o)
    return o


# ------------------------------------------------ the hall
q = [box((22, 72, 0.2), (0, 28, -0.1), m=BT)]
for s in (-1, 1):
    q += [box((0.25, 72, 3.2), (s * 11, 28, 1.6), m=mat("w_muur", hexc("c8c4b8"), 0.9, tex="z_stuc", uv=0.4)), box((0.2, 72, 1.0), (s * 11, 28, 5.7), m=SD), box((0.1, 72, 2.0), (s * 11, 28, 4.2), m=mat("raam_was", hexc("b8d0e0"), 0.3, emit=(0.62, 0.78, 0.95, 1.1)))]
    q += [box((0.16, 0.12, 2.1), (s * 10.92, y, 4.2), m=SD) for y in np.arange(-6, 64, 2.5)]
    q += [box((0.30, 0.34, 6.2), (s * 9.6, y, 3.1), bv=0.02, m=BL) for y in np.arange(-5, 64, 8)]
    q += [box((0.10, 72, 0.012), (s * 2.6, 28, 0.004), m=GL)]
    for z, r, c in ((3.5, 0.09, "b0b4b8"), (3.8, 0.06, "b84a2a"), (4.05, 0.05, "2a7a9a")):
        q.append(cyl(r, 71, (s * 10.6, 28, z), "y", seg=14, m=KL(c, 0.4, 0.5)))
for x in (-1, 1):
    q.append(box((9.2, 0.25, 6.2), (x * 6.4, 64, 3.1), m=mat("w_muur", hexc("c8c4b8"), 0.9, tex="z_stuc", uv=0.4)))
q += [box((3.6, 0.25, 2.8), (0, 64, 4.8), m=SD), box((3.9, 0.35, 0.15), (0, 64, 3.42), m=GL)]
q += [box((22, 72, 0.12), (0, 28, 6.3), m=SD)]
for y in np.arange(-5, 64, 4):
    q += [box((22, 0.14, 0.14), (0, y, 6.05), m=ST), box((22, 0.10, 0.10), (0, y, 5.45), m=ST)]
    q += [tube([(x, y, 5.45), (x + 1.1, y, 6.05), (x + 2.2, y, 5.45)], r=0.03, seg=6, n=1, m=ST) for x in np.arange(-11, 10.8, 2.2)]
for y in np.arange(-3, 64, 5):
    for x in (-5.5, 0, 5.5):
        q += [box((0.24, 2.4, 0.08), (x, y, 5.30), m=KL("e8e8e4")), box((0.18, 2.3, 0.02), (x, y, 5.25), m=TL)]
add(q, "hal")

# ------------------------------------------------ four metres of belt
q = [box((2.7, 4.0, 0.03), (0, 2, 0.885), m=mat("w_band", hexc("2c3034"), 0.85, tex="fabric", uv=6))]
for s in (-1, 1):
    q += [box((0.10, 4.0, 0.34), (s * 1.42, 2, 0.90), bv=0.01, m=ST), box((0.05, 4.0, 0.06), (s * 1.42, 2, 1.10), bv=0.01, m=GL)]
    q += [box((0.09, 0.09, 0.75), (s * 1.38, y, 0.37), m=ST) for y in (0.4, 2.4)]
    q += [cyl(0.05, 0.03, (s * 1.48, y, 0.86), "x", seg=14, m=RB) for y in np.arange(0.25, 4, 0.5)]
q += [cyl(0.05, 2.7, (0, y, 0.82), "x", seg=12, m=ST) for y in np.arange(0.25, 4, 0.5)]
add(q, "band")

# ------------------------------------------------ the steam press: a frame, and a plate for half the belt
q = []
for s in (-1, 1):
    q += [box((0.35, 0.9, 3.5), (s * 1.85, 0, 1.75), bv=0.03, m=BL), box((0.10, 1.0, 0.5), (s * 1.62, 0, 1.4), m=GL)]
q += [box((4.05, 1.0, 0.7), (0, 0, 3.6), bv=0.04, m=BL), box((3.0, 0.05, 0.42), (0, -0.53, 3.6), m=GL), text("STOOMPERS", 0.34, 0.01, RB, (0, -0.56, 3.6), (P / 2, 0, 0))]
q += [cyl(0.07, 0.9, (x, 0.2, 4.3), "z", seg=14, m=ST) for x in (-0.8, 0.8)]
add(q, "pers")
q = [box((1.28, 0.86, 0.26), (0, 0, 0.13), bv=0.03, m=ST), box((1.22, 0.80, 0.02), (0, 0, 0.0), m=mat("w_heet", hexc("4a2010"), 0.6, emit=(1.0, 0.24, 0.05, 1.5))), cyl(0.10, 1.9, (0, 0, 1.15), "z", seg=18, m=ST), box((1.0, 0.5, 0.16), (0, 0, 0.34), bv=0.02, m=BL)]
q += [box((1.28, 0.02, 0.24), (0, -0.44, 0.13), m=GL)]
add(q, "plaat")

# ------------------------------------------------ the brush roller over the whole width: duck
q = []
for s in (-1, 1):
    q.append(box((0.24, 0.5, 2.6), (s * 1.75, 0, 1.3), bv=0.03, m=GL))
q += [box((3.7, 0.5, 0.35), (0, 0, 2.7), bv=0.03, m=GL), text("PAS OP: HOOFD", 0.24, 0.01, RB, (0, -0.26, 2.7), (P / 2, 0, 0))]
add(q, "borstel")
q = [cyl(0.10, 3.2, (0, 0, 0), "x", seg=16, m=ST)]
r = np.random.default_rng(4)
C = [KL("c03a2a", 0.9), KL("2a6ab0", 0.9), KL("e8e0d0", 0.9)]
for i in range(26):
    x = -1.45 + i * 0.116
    for j in range(14):
        a = j / 14 * 2 * P + i * 0.3
        q.append(box((0.10, 0.035, 0.30), (x, -math.sin(a) * 0.24, math.cos(a) * 0.24), (a, 0, 0), m=C[(i + j // 5) % 3]))
add(q, "borstel_rol")

# ------------------------------------------------ a gripper on a rail, for one lane
q = [cyl(0.05, 2.6, (0, 0, 2.0), "z", seg=14, m=ST), box((0.42, 0.42, 0.34), (0, 0, 0.75), bv=0.04, m=GL)]
for i in range(3):
    a = i / 3 * 2 * P
    q.append(tube([(math.cos(a) * 0.12, math.sin(a) * 0.12, 0.62), (math.cos(a) * 0.40, math.sin(a) * 0.40, 0.42), (math.cos(a) * 0.36, math.sin(a) * 0.36, 0.12), (math.cos(a) * 0.20, math.sin(a) * 0.20, 0.0)], r=0.035, seg=8, n=5, m=ST))
q.append(box((0.10, 0.10, 0.05), (0, -0.2, 0.8), m=mat("w_lampje", hexc("e02020"), 0.4, emit=(1, 0.1, 0.05, 3))))
add(q, "grijper")

# ------------------------------------------------ the big washing machine
q = [box((2.3, 2.0, 2.7), (0, 0, 1.35), bv=0.05, m=mat("w_wasm", hexc("d4d8da"), 0.4, 0.2)), box((2.32, 0.05, 0.42), (0, -1.0, 2.35), m=BL)]
q += [lathe([(0.62, 0.0), (0.80, 0.0), (0.84, 0.06), (0.80, 0.14), (0.66, 0.14), (0.62, 0.08)], seg=40, m=ST, loc=(0, -1.0, 1.25), rot=(P / 2, 0, 0))]
q += [box((0.10, 0.10, 0.22), (0.86, -1.10, 1.25), bv=0.02, m=RB)]
q += [cyl(0.05, 0.03, (-0.8 + i * 0.22, -1.04, 2.35), "y", seg=14, m=KL(c, 0.5)) for i, c in enumerate(("e0e0e0", "c03020", "30a040"))]
q += [box((0.5, 0.02, 0.18), (0.7, -1.04, 2.35), m=mat("w_scherm", hexc("102018"), 0.3, emit=(0.2, 1.0, 0.4, 1.2)))]
add(q, "trommel")
q = [cyl(0.63, 0.04, (0, 0.10, 0), "y", seg=36, m=mat("w_binnen", hexc("5a666e"), 0.4, 0.6))]
for i, (c, s) in enumerate((("e8e6de", 0.30), ("b4c6d6", 0.26), ("e0c8c0", 0.24), ("e8e6de", 0.28), ("a8b8a8", 0.2))):
    a = i / 5 * 2 * P
    q.append(sp.soft((s * 1.5, 0.12, s * 1.4), (math.cos(a) * 0.34, 0.02, math.sin(a) * 0.34), mat("wk_" + c, hexc(c), 0.95, tex="fabric", uv=4), 0.9, 0.03, i, 0.10))
add(q, "trommel_rol")
add([cyl(0.62, 0.03, (0, 0, 0), "y", seg=36, m=mat("w_ruit", hexc("a8c8d8"), 0.05, 0.1, alpha=0.18))], "trommel_ruit")

# ------------------------------------------------ sheets on a rail, piles, bags, roll cages
def laken(c, w, h, seed):
    n, m_ = 14, 10
    v, f, uv = [], [], []
    for j in range(m_ + 1):
        for i in range(n + 1):
            u, t = i / n, j / m_
            v.append(((u - 0.5) * w * (1 - 0.06 * math.sin(t * 3)), 0.05 * math.sin(u * 19 + seed) * (0.3 + t) + 0.03 * math.sin(u * 7 + t * 5), -t * h * (1 - 0.03 * math.sin(u * 6 + seed))))
            uv.append((u * w * 5, t * h * 5))
    for j in range(m_):
        for i in range(n):
            a = j * (n + 1) + i
            f.append((a, a + n + 1, a + n + 2, a + 1))
    return mesh("laken", v, f, mat("wl_" + c, hexc(c), 0.95, tex="fabric", uv=1, double=True), uv=uv)


for k, c in enumerate(("e8e6de", "c4d4e2")):
    add([laken(c, 1.9, 2.0, k * 3 + 1), tube([(-1.0, 0, 0.02), (1.0, 0, 0.02)], r=0.02, seg=8, n=1, m=ST), cyl(0.02, 1.3, (0, 0, 0.66), "z", seg=8, m=ST)], "laken%d" % (k + 1))
q = []
for i in range(9):
    q.append(sp.soft((0.62, 0.46, 0.085), (0.01 * math.sin(i * 3), 0.01 * math.cos(i * 5), 0.045 + i * 0.082), WS if i % 3 else WB, 0.5, 0.008, i, 0.05))
decimate(add(q, "stapel"), 0.12)
q = [sp.soft((0.95, 0.85, 0.75), (0, 0, 0.36), mat("w_zak", hexc("b87a3a"), 0.95, tex="fabric", uv=3), 0.9, 0.06, 5, 0.16), sp.soft((0.35, 0.35, 0.3), (0, 0, 0.80), mat("w_zak", hexc("b87a3a"), 0.95, tex="fabric", uv=3), 0.8, 0.04, 6, 0.1), tube([(0.12 * math.cos(t), 0.12 * math.sin(t), 0.72) for t in np.linspace(0, 2 * P, 13)], r=0.02, seg=8, n=1, m=RB)]
add(q, "baal")
q = [box((0.85, 0.75, 0.05), (0, 0, 0.18), m=ST)] + [cyl(0.06, 0.04, (x, y, 0.06), "x", seg=14, m=RB) for x in (-0.36, 0.36) for y in (-0.3, 0.3)]
for s in (-1, 1):
    q += [tube([(s * 0.42, y, 0.18), (s * 0.42, y, 1.75)], r=0.012, seg=6, n=1, m=ST) for y in np.linspace(-0.36, 0.36, 6)] + [tube([(s * 0.42, -0.36, z), (s * 0.42, 0.36, z)], r=0.012, seg=6, n=1, m=ST) for z in (0.7, 1.2, 1.75)]
for z in (0.22, 0.72, 1.22):
    q += [sp.soft((0.36, 0.60, 0.42), (x, 0, z + 0.22), WS if x * (z - 0.7) >= 0 else WB, 0.5, 0.015, int(z * 9 + x * 5), 0.06) for x in (-0.2, 0.2)]
decimate(add(q, "rolkar"), 0.25)
# the soft heap you are lying in
q = [sp.soft((1.2, 1.1, 0.36), (0, 0, 0.12), WS, 0.85, 0.06, 31, 0.13), sp.soft((0.6, 0.5, 0.3), (0.3, 0.38, 0.2), WB, 0.85, 0.05, 32, 0.1), sp.soft((0.5, 0.45, 0.25), (-0.34, 0.42, 0.2), mat("wk_e0c8c0", hexc("e0c8c0"), 0.95, tex="fabric", uv=4), 0.85, 0.05, 33, 0.1)]
add(q, "hoop")

bake_ao([o for o in out if o.name not in ("trommel_ruit", "hal")], dist=0.4, samples=8, strength=0.7, spread=False)
print([(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in out], flush=True)
export("b_was", out)
if SHOW:
    x = -8
    for o in out[1:]:
        o.location = (x, 0, 2.2 if "laken" in o.name else 1 if "rol" in o.name and o.name != "rolkar" else 0)
        x += max(1.2, o.dimensions[0] + 0.3)
    out[0].location = (0, 60, 0)
    box((60, 60, 0.02), (0, 0, -0.02), m=KL("6a6a66"))
    shot(OUT + "/img/b_was.png", (4, -17, 5), (4, 0, 1.5), 60, (1700, 620), 10)
