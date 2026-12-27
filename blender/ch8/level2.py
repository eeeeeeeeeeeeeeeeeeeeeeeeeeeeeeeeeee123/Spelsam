"""Level 2: a supermarket at night, half plundered."""
from bouw import *
import spul as sp

SHOW = os.environ.get("SHOW")
reset()
LINO = mat("lino", hexc("eeeae0"), 1.0, tex="z_lino", uv=0.4167)
STUC = mat("stuc", hexc("d8d4c6"), 1.0, tex="z_stuc", uv=0.5)
BAND = mat("band_groen", hexc("3f7a4a"), 1.0, tex="z_stuc", uv=0.5)
BET = mat("beton", hexc("b0aca2"), 1.0, tex="concrete", uv=0.4)
STEEN = mat("steen", hexc("d8cfc4"), 1.0, tex="z_baksteen", uv=0.5)
PLA = mat("plafond", hexc("d8d6cc"), 1.0, tex="z_plafond", uv=0.4167)
PLI = mat("plint", hexc("3a3a38"), 0.5)
KOZ = mat("kozijn", hexc("5a6064"), 0.4, 0.5)
P = math.pi
H = Huis("z_level2")
H.room("winkel", 0, -22, 30, 0, 3.4, floor=LINO, wall=STUC, ceil=PLA, plint=PLI, low=(0.9, BAND))
H.room("magazijn", 8, -30, 21, -22.15, 3.6, floor=BET, wall=STEEN, ceil=BET)
H.door(14.0, -22.07, "z", 1.8, 2.2, KOZ)
MAAN = mat("maanglas", (1, 1, 1), 0.2, emit=(0.10, 0.17, 0.30, 0.55))
H.door(6.0, 0, "z", 2.4, 2.4, KOZ)
for x in (12.5, 17.5, 22.5, 27.0):
    H.window(x, 0, "z", 3.8 if x < 27 else 3.0, 0.5, 2.2, frame=KOZ, glass=MAAN)

R = sp.rnd(5)
PAL = ["b8322c", "d8a32c", "2c6a8a", "3f7a3a", "d8d4c4", "7a3a6a", "c86a2c", "2a3f7a", "c9b48a", "a8281c", "4a9a8a", "e0c8b0"]
SCH, LIJ = sp.m_("schapgrijs", "a8acae", 0.45, 0.3), sp.m_("prijslijst", "e2c23a", 0.5)


NAMES = ["SOEP", "KOFFIE", "RIJST", "THEE", "KOEK", "PASTA", "SUIKER", "MUESLI", "BONEN", "CHIPS", "ZOUT", "BLOEM", "SAUS", "WAS", "CACAO", "MELK", "ERWTEN", "HAVER", "NOTEN", "ZEEP", "SNOEP", "TOMAAT", "MOSTERD", "JAM", "PUREE", "SAP", "TONIJN", "BESCHUIT", "MAIS", "STROOP", "OLIE", "LINZEN"]


def atlas():
    """fronts of 32 made-up products"""
    from PIL import ImageDraw, ImageFont
    r = sp.rnd(77)
    N = 160
    im = Image.new("RGB", (8 * N, 4 * N))
    d = ImageDraw.Draw(im)
    h = lambda c: tuple(int(c[i : i + 2], 16) for i in (0, 2, 4))
    for i, n in enumerate(NAMES):
        x, y = (i % 8) * N, (i // 8) * N
        c, e, f = h(PAL[i % len(PAL)]), h(PAL[(i * 5 + 3) % len(PAL)]), h(("f4ecd8", "ffffff", "20242a")[i % 3])
        d.rectangle((x, y, x + N, y + N), fill=c)
        k = i % 4
        if k == 0:
            d.ellipse((x + 22, y + 52, x + N - 22, y + N + 20), fill=e)
            d.ellipse((x + 40, y + 78, x + N - 40, y + N + 4), fill=f)
        elif k == 1:
            d.rectangle((x, y + 92, x + N, y + N - 12), fill=e)
            for j in range(5):
                d.ellipse((x + 14 + j * 28, y + 100, x + 34 + j * 28, y + 134), fill=f)
        elif k == 2:
            d.polygon([(x, y + N), (x + N, y + 60), (x + N, y + N)], fill=e)
            d.ellipse((x + 88, y + 92, x + 144, y + 148), fill=f)
        else:
            d.rounded_rectangle((x + 16, y + 74, x + N - 16, y + N - 14), 12, fill=f)
            d.ellipse((x + 50, y + 86, x + 110, y + 138), fill=e)
        d.rounded_rectangle((x + 8, y + 16, x + N - 8, y + 60), 7, fill=f if k != 3 else e)
        s_ = 34
        while True:
            ft = ImageFont.load_default(s_)
            w = d.textlength(n, font=ft)
            if w < N - 26:
                break
            s_ -= 1
        d.text((x + N / 2 - w / 2, y + 38 - s_ * 0.62), n, font=ft, fill=(c if sum(f) > 380 else (245, 240, 225)) if k != 3 else (250, 246, 235))
        for j in range(3):
            d.line((x + 20, y + N - 10 + j * 3, x + 60, y + N - 10 + j * 3), fill=tuple(int(v * 0.7) for v in c))
    p = OUT + "/img/z_waar.png"
    im.save(p)
    m = mat("waar", (1, 1, 1), 0.42)
    nt = m.node_tree
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(p)
    nt.links.new(t.outputs["Color"], next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"])
    return m


WAAR = atlas()


def boxes(l):
    """many packets in one go: (x,y,z,sx,sy,sz,number)"""
    V, G, U = [], [], []
    F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]
    for x, y, z, sx, sy, sz, n in l:
        c = [(x + a * sx / 2, y + b * sy / 2, z + d * sz) for d in (0, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        u0, v0 = (n % 8) / 8, 1 - (n // 8 + 1) / 4
        e = 0.004
        for i, f in enumerate(F):
            k = len(V)
            V += [c[j] for j in f]
            G.append((k, k + 1, k + 2, k + 3))
            if i in (0, 2):
                U += [(u0 + e, v0 + e * 2), (u0 + 0.125 - e, v0 + e * 2), (u0 + 0.125 - e, v0 + 0.25 - e), (u0 + e, v0 + 0.25 - e)]
            else:
                U += [(u0 + e + a * 0.004, v0 + 0.25 - e * 2 - b * 0.004) for a, b in ((0, 1), (1, 1), (1, 0), (0, 0))]
    return [mesh("waar", V, G, WAAR, smooth=False, uv=U)]


def shelf_goods(x0, x1, y, z, face, r, fill, h=0.34, d=0.36):
    """one board full of products; face = -1 front at -y"""
    l = []
    x = x0 + 0.02
    while x < x1 - 0.08:
        w, hh = r.uniform(0.07, 0.19), r.uniform(0.12, h - 0.06)
        c = int(r.integers(32))
        n = r.integers(2, 6)
        for i in range(n):
            if x + w > x1 - 0.02:
                break
            if r.random() < fill:
                dd = r.uniform(0.0, 0.05) if r.random() < 0.8 else r.uniform(0.05, 0.15)
                l.append((x + w / 2, y - face * -1 * 0 + face * (d / 2 - 0.06 - dd), z, w * 0.93, 0.12, hh, c))
            x += w
        x += r.uniform(0.0, 0.06)
    return l


def schap(L, seed, fill=0.6):
    """gondola along x, both sides"""
    r = sp.rnd(seed)
    p = [box((L, 0.05, 1.75), (0, 0, 0.92), m=SCH), box((L, 0.86, 0.14), (0, 0, 0.07), m=SCH)]
    for x in (-L / 2, L / 2):
        p.append(box((0.04, 0.86, 1.80), (x, 0, 0.90), bv=0.004, m=SCH))
    l = []
    for f in (-1, 1):
        for k, z in enumerate((0.14, 0.54, 0.94, 1.34)):
            dp = 0.40 if k else 0.42
            p.append(box((L - 0.04, dp, 0.02), (0, f * (0.025 + dp / 2), z), m=SCH))
            p.append(box((L - 0.04, 0.006, 0.035), (0, f * (0.028 + dp), z + 0.004), m=LIJ))
            l += shelf_goods(-L / 2 + 0.04, L / 2 - 0.04, f * 0.22, z + 0.01, f, r, fill * (0.75 + 0.5 * r.random()))
    return join(p + boxes(l), "schap")


def koelwand(L, seed):
    r = sp.rnd(seed)
    W, B = sp.WIT(), sp.ZW()
    p = [box((L, 0.75, 0.25), (0, 0, 0.125), m=B), box((L, 0.75, 0.25), (0, 0, 2.08), bv=0.01, m=W), box((L, 0.05, 2.0), (0, 0.35, 1.05), m=mat("koelbinnen", hexc("c8d4d8"), 0.5, emit=(0.35, 0.6, 0.75, 0.10)))]
    l = []
    for z in (0.26, 0.62, 0.98, 1.34, 1.66):
        p.append(box((L, 0.5, 0.015), (0, 0.10, z), m=SCH))
        l += [(x, y + 0.10, zz, sx, sy, sz, c) for x, y, zz, sx, sy, sz, c in shelf_goods(-L / 2, L / 2, 0.0, z + 0.01, -1, r, 0.45, 0.30)]
    n = max(1, round(L / 0.9))
    for i in range(n + 1):
        p.append(box((0.045, 0.05, 1.75), (-L / 2 + i * L / n, -0.36, 1.12), m=B))
    return join(p + boxes(l), "koelwand")


def kar():
    C = sp.CHR()
    p = []
    a = lambda t: (0.27 - 0.06 * t, -0.42 + 0.84 * t)  # half width and y
    for z, k in ((0.52, 0.80), (0.64, 0.86), (0.76, 0.93), (0.90, 1.0)):
        q = [(-0.21 * k, -0.42, z), (0.21 * k, -0.42, z), (0.27 * k, 0.42, z + 0.05 * (k - 0.8) * 5), (-0.27 * k, 0.42, z + 0.05 * (k - 0.8) * 5), (-0.21 * k, -0.42, z)]
        p.append(sp.pipe(q, 0.004, C, 5, sm=False))
    for t in np.linspace(0, 1, 9):
        w, y = 0.21 + 0.06 * t, -0.42 + 0.84 * t
        p.append(sp.pipe([(-w, y, 0.92 + 0.03 * t), (-w * 0.8, y, 0.52), (w * 0.8, y, 0.52), (w, y, 0.92 + 0.03 * t)], 0.0028, C, 4, sm=False))
    for x in np.linspace(-0.16, 0.16, 6):
        p.append(sp.pipe([(x, -0.42, 0.90), (x * 0.8, -0.42, 0.52), (x * 0.9, 0.42, 0.52), (x, 0.42, 0.94)], 0.0028, C, 4, sm=False))
    p += [sp.pipe([(-0.27, 0.42, 0.95), (-0.27, 0.56, 1.02), (0.27, 0.56, 1.02), (0.27, 0.42, 0.95)], 0.011, sp.m_("handvatrood", "b8322c", 0.4), sm=False)]
    for x in (-0.22, 0.22):
        p.append(sp.pipe([(x, 0.40, 0.52), (x, 0.38, 0.16), (x * 0.85, -0.40, 0.16)], 0.011, C, 6, sm=False))
        for y in (0.36, -0.38):
            p.append(cyl(0.055, 0.03, (x, y, 0.055), "x", seg=12, m=sp.RUB()))
    return join(p, "kar")


def kassa():
    G_, Z = sp.m_("kassagrijs", "8a9096", 0.4), sp.ZW()
    p = [box((0.75, 2.6, 0.85), (0, 0, 0.425), bv=0.01, m=G_), box((0.52, 1.5, 0.02), (0, -0.4, 0.862), m=sp.RUB()), box((0.75, 0.05, 0.12), (0, -1.27, 0.90), m=sp.m_("handvatrood", "b8322c", 0.4)),
         box((0.36, 0.30, 0.10), (0.1, 0.62, 0.92), bv=0.01, m=Z), box((0.36, 0.04, 0.28), (0.1, 0.72, 1.12), (0.25, 0, 0), bv=0.008, m=Z), box((0.30, 0.02, 0.22), (0.1, 0.697, 1.12), (0.25, 0, 0), m=mat("scherm_uit", (0.01, 0.012, 0.015), 0.1)),
         cyl(0.02, 1.4, (-0.3, 1.1, 1.5), m=sp.CHR(), seg=12), box((0.30, 0.10, 0.26), (-0.3, 1.1, 2.2), bv=0.01, m=sp.m_("kassalicht", "c8cdc8", 0.3))]
    return join(p, "kassa")


def fruit(seed):
    r = sp.rnd(seed)
    p = []
    for i in range(3):
        p.append(place(box((0.72, 1.0, 0.03), m=sp.HOUTL()), (i * 0.76 - 0.76, 0, 0.72), (0.28, 0, 0)))
        for s in (-1, 1):
            p.append(place(box((0.02, 1.0, 0.14), m=sp.HOUTL()), (i * 0.76 - 0.76 + s * 0.36, 0, 0.78), (0.28, 0, 0)))
        c = ("a8281c", "c86a1c", "6a8a2c")[(i + seed) % 3]
        for k in range(26):
            y = r.uniform(-0.45, 0.45)
            p.append(sphere(0.042, (i * 0.76 - 0.76 + r.uniform(-0.31, 0.31), y, 0.775 + y * 0.28 + (0.05 if k > 18 else 0)), seg=8, rings=6, m=sp.m_("fruit_" + c, c, 0.4)))
    p.append(box((2.3, 0.9, 0.55), (0, 0.05, 0.28), m=sp.m_("fruitkist", "3f5a3a", 0.6)))
    return join(p, "fruit")


def pallet(seed, h=3):
    r = sp.rnd(seed)
    W = mat("palethout", hexc("a8906a"), 0.8, tex="wood", uv=1.0)
    p = [box((1.2, 0.09, 0.02), (0, y, 0.13), m=W) for y in np.linspace(-0.36, 0.36, 7)] + [box((0.09, 0.8, 0.10), (x, 0, 0.06), m=W) for x in (-0.5, 0, 0.5)]
    for k in range(h):
        for i in range(3):
            for j in range(2):
                if k == h - 1 and r.random() < 0.4:
                    continue
                p.append(place(copy(sp.doos((0.38, 0.38, 0.33), 0, ("a8814e", "b8946a")[r.integers(2)])), (-0.4 + i * 0.4, -0.2 + j * 0.4, 0.14 + k * 0.335), (0, 0, r.uniform(-0.05, 0.05))))
    return join(p, "pallet")


sch = [schap(4.0, i, (0.75, 0.55, 0.35, 0.6)[i]) for i in range(4)]
XS = (4.5, 8.0, 11.5, 15.0, 18.5, 22.0, 25.5)
for i, x in enumerate(XS):
    for j, z in enumerate((-10.0, -16.0)):
        if (i, j) == (4, 0):  # one has fallen over against the next
            H.put(sch[2], x + 0.9, z, P / 2, h=1.2, tilt=(0, 0), y=0.0, col=False)
            o = H.props[-1]
            q = getco(o)
            c = np.array((x + 0.43, -z, 0.0))
            q = (np.array(Matrix.Rotation(1.02, 3, "Y")) @ (q - (x + 0.9, -z, 0) + (0.43, 0, 0)).T).T + c
            setco(o, q)
            H.cols += [x - 0.1, z - 2.0, x + 2.1, z + 2.0, 1.2]
            continue
        H.put(sch[(i * 2 + j) % 4], x, z, P / 2, h=1.8)
        for e in (-1, 1):  # goods at the end of the row
            if (i + j + e) % 3 == 0:
                H.put(sp.doos((0.5, 0.4, 0.4), 0), x, z + e * 2.3, 0.1, h=0.5)
kw = [koelwand(4.5, 3), koelwand(4.5, 9)]
for i, x in enumerate((2.6, 7.2, 18.6)):
    H.put(kw[i % 2], x, -21.55, 0)
# bakery
rek = join([box((2.0, 0.5, 0.03), (0, 0, z), m=sp.HOUTL()) for z in (0.5, 0.95, 1.4)] + [box((0.05, 0.5, 1.7), (x, 0, 0.85), m=sp.HOUT()) for x in (-1, 1)] + [box((2.05, 0.05, 1.7), (0, 0.24, 0.85), m=sp.HOUT())] + [place(sp.soft((0.30, 0.13, 0.12), (0, 0, 0), sp.m_("broodje", "a8662c", 0.75), 0.95, 0.03, i), (-0.8 + 0.33 * (i % 6), -0.05, (0.58, 1.03, 1.48)[i % 3]), (0, 0, 1.3)) for i in range(12) if i not in (3, 7, 10)], "broodrek")
H.put(rek, 24.0, -21.6, 0)
H.put(rek, 26.6, -21.6, 0)
H.put(sp.bord("BAKKERIJ", 1.8, 0.36, "7a4a22", "f4e4c0", 0.22), 25.3, -21.97, 0, y=2.5, col=False)
toon = join([box((3.4, 0.7, 1.0), (0, 0, 0.5), bv=0.02, m=sp.HOUT()), box((3.5, 0.8, 0.04), (0, 0, 1.02), bv=0.01, m=sp.HOUTL())], "toonbank")
H.put(toon, 25.6, -19.4, 0, h=1.0)
# fruit along the west wall, chemist on the east wall
for i, z in enumerate((-4.2, -7.0)):
    H.put(fruit(i), 1.0, z, P / 2, h=0.9)
drog = schap(3.6, 11, 0.4)
H.put(drog, 29.5, -8.6, P / 2)
H.put(drog, 29.5, -13.2, P / 2)
H.put(sp.bord("DROGIST", 1.6, 0.34, "2a6a5a", "ffffff", 0.21), 29.97, -8.6, -P / 2, y=2.5, col=False)
# checkouts and trolleys
ks = kassa()
for x in (10.5, 14.0, 17.5, 21.0):
    H.put(ks, x, -4.6, 0, h=0.95)
kr = kar()
for i in range(6):
    H.put(kr, 2.2 + i * 0.34, -1.0, P / 2, h=0.9)
for x, z, r in ((9.4, -7.0, 0.6), (13.3, -13.0, 1.9), (20.4, -7.2, 2.5), (27.4, -16.0, 0.4), (6.2, -17.2, 1.2)):
    H.put(kr, x, z, r, h=0.9)
H.put(place(copy(kr), (0, 0, 0.30), (0, P / 2, 0)), 16.7, -6.8, 0.8, y=0, h=0.6)
vr = join([box((2.4, 1.0, 0.85), (0, 0, 0.425), bv=0.03, m=sp.WIT()), box((2.2, 0.82, 0.02), (0, 0, 0.86), m=sp.m_("vriesglas", "223038", 0.05))], "vriezer")
H.put(vr, 27.9, -4.0, P / 2, h=0.9)
H.put(vr, 24.4, -3.2, 0, h=0.9)
# storage
for i, (x, z, r) in enumerate(((9.2, -23.6, 0.1), (9.3, -26.0, P / 2), (11.4, -28.9, 0.05), (17.2, -29.0, 0), (19.9, -24.2, P / 2), (19.8, -27.0, 1.5), (17.0, -25.2, 0.3))):
    H.put(pallet(i, 2 + i % 3), x, z, r, h=1.4)
st = join([box((2.4, 0.6, 0.03), (0, 0, z), m=SCH) for z in (0.3, 1.0, 1.7, 2.4)] + [box((0.05, 0.05, 2.5), (x, y, 1.25), m=sp.m_("stelblauw", "2c4a7a", 0.5)) for x in (-1.2, 1.2) for y in (-0.28, 0.28)] + [place(copy(sp.doos((0.5, 0.45, 0.4), 0)), (-0.85 + 0.56 * (i % 4), 0, (0.32, 1.02, 1.72)[i // 4]), (0, 0, 0.08 * ((i % 3) - 1))) for i in range(12) if i not in (2, 5, 11)], "stelling")
H.put(st, 14.2, -29.55, 0)
H.put(st, 8.45, -28.3, P / 2)
# signs and rubbish
NM = ["CONSERVEN", "KOFFIE & THEE", "PASTA & RIJST", "SNOEP & CHIPS", "FRISDRANK", "HUISHOUD"]
for i in range(6):
    b = sp.bord(NM[i], 1.7, 0.36, "3f7a4a", "ffffff", 0.18)
    H.put(b, XS[i] + 1.75, -7.7, 0, y=2.75, col=False)
    H.props.append(tube([(XS[i] + 1.0, 7.7, 2.9), (XS[i] + 1.0, 7.7, 3.4)], r=0.004, seg=4, n=1, m=sp.CHR(), sm=False))
    H.props.append(tube([(XS[i] + 2.5, 7.7, 2.9), (XS[i] + 2.5, 7.7, 3.4)], r=0.004, seg=4, n=1, m=sp.CHR(), sm=False))
H.put(sp.bord("DE VOORDEELREUS", 3.6, 0.6, "b8322c", "fff2c8", 0.36), 6.0, -0.02, P, y=2.9, col=False)
H.put(sp.bord("MAGAZIJN", 1.2, 0.24, "3a3a3a", "ffffff", 0.14), 14.0, -21.97, 0, y=2.45, col=False)
for i in range(15):
    H.put(sp.rommel(i + 20, 9, 1.0), R.uniform(2, 28), R.uniform(-20, -2), i, y=0.002, col=False)
r = sp.rnd(8)
l = []
for i in range(130):  # goods all over the floor
    x, z = r.uniform(3, 28), r.uniform(-20.5, -5.5)
    l.append((x, -z, 0.0, r.uniform(0.08, 0.2), r.uniform(0.08, 0.2), r.uniform(0.05, 0.12), int(r.integers(32))))
H.props += boxes(l)
gl = []
for i in range(5):  # cans that rolled away
    for k in range(6):
        x, z, a = r.uniform(4, 26), r.uniform(-19, -6), r.uniform(0, 6)
        gl.append(place(cyl(0.037, 0.11, (0, 0, 0.037), "x", seg=12, m=sp.m_("waar_" + PAL[r.integers(4)], PAL[0], 0.42)), (x, -z, 0), (0, 0, a)))
H.props.append(join(gl, "blikjes"))

on, off = sp.tl(1.5), sp.tl(1.5, on=False)
cold = (0.86, 0.97, 1.0)
for x in (3.0, 9.0, 15.0, 21.0, 27.0):
    for z in (-3.0, -10.0, -16.5, -20.0):
        a = (x, z) in ((9.0, -16.5), (21.0, -3.0), (27.0, -20.0))
        H.put(on if a else off, x, z, P / 2, y=3.4, col=False)
        if a:
            H.lamp(x, z, 3.32, (1.45, 0.25), 24, cold, ry=P / 2)
H.put(on, 12.5, -26.0, 0, y=3.6, col=False)
H.lamp(12.5, -26.0, 3.52, (1.45, 0.25), 16, (1.0, 0.8, 0.55))
for x in (12.5, 17.5, 22.5, 27.0):  # moonlight
    H.lamp(x, -0.35, 1.7, (3.2, 2.0), 13, (0.42, 0.62, 1.0), down=P / 2, ry=P + P)
for x in (2.6, 7.2, 18.6):
    H.lamp(x, -21.0, 1.7, (4.0, 0.3), 5, (0.55, 0.85, 1.0), down=P / 2 - 0.5, ry=0)
e = sp.bord("UITGANG", 0.75, 0.24, "0a7a3a", "e8ffe8", 0.12, 1.2)
H.put(e, 6.0, -0.04, P, y=2.5, col=False)
H.lamp(6.0, -0.5, 2.3, (0.4, 0.2), 3, (0.2, 1.0, 0.45))
H.spots = dict(start=[6.0, -1.6, 0.0], uit=[6.0, -0.9],
    lijst=dict(bonen=[13.2, -16.2], water=[2.4, -19.6], brood=[25.6, -20.6], pillen=[28.3, -11.0], hagel=[14.3, -27.6]))
H.build(res=1536, spp=48, skyE=0.0,
    show=[((6, 1.6, -1.5), (6.3, 1.4, -10), 80), ((9.7, 1.6, -6.5), (9.9, 1.2, -18), 80), ((14, 1.6, -23), (14, 1.2, -30), 85), ((28, 1.7, -18), (10, 1.2, -5), 80)] if SHOW else None)
