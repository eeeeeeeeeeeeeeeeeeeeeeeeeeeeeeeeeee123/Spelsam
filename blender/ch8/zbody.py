"""People and zombies for chapter 8. Every body part is a dense signed distance field, painted
per vertex (skin, cloth, wounds, blood), then baked to one light mesh with a colour and a
normal/roughness picture. A second uv layer tells the game which joint moves which vertex."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7"))
from body import *

BONES = ["hip", "chest", "head", "shL", "elL", "shR", "elR", "hipL", "knL", "hipR", "knR"]
PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9]
J = dict(
    pelvis=(0, 0, 0.95), chest=(0, 0.0, 1.16), neck=(0, -0.01, 1.485),
    shL=(-0.185, -0.01, 1.42), shR=(0.185, -0.01, 1.42),
    elL=(-0.285, 0.00, 1.16), elR=(0.285, 0.00, 1.16),
    wrL=(-0.325, 0.09, 0.93), wrR=(0.325, 0.09, 0.93),
    hipL=(-0.095, 0, 0.92), hipR=(0.095, 0, 0.92),
    knL=(-0.105, 0.015, 0.50), knR=(0.105, 0.015, 0.50),
    anL=(-0.11, -0.02, 0.09), anR=(0.11, -0.02, 0.09),
)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def n3(P, f, o=4, s=0, r=False):
    """something like 3D noise from 2D slices"""
    x, y, z = P[..., 0] * f, P[..., 1] * f, P[..., 2] * f
    return 0.5 * (fbm(x + 0.71 * z + 3.1, y - 0.63 * z, o, s, ridged=r) + fbm(z - 0.47 * x, y * 0.8 + 0.55 * x + 9.2, o, s + 5, ridged=r))


def mix(c, d, w):
    return c * (1 - w[..., None]) + np.asarray(d, float) * w[..., None]


class Paint:
    """colour + roughness of a part while it is being painted"""

    def __init__(self, P, col, rough):
        self.P = P
        self.c = np.broadcast_to(np.asarray(col, float), (len(P), 3)).copy()
        self.r = np.full(len(P), float(rough))

    def over(self, col, w, rough=None):
        w = np.clip(w, 0, 1)
        self.c = mix(self.c, col, w)
        if rough is not None:
            self.r = self.r * (1 - w) + rough * w

    def mul(self, k):
        self.c = self.c * (k[:, None] if np.ndim(k) == 1 else k)


def splat(P, c, r, seed=0, drip=0.45):
    """blood spot: ragged, with streaks running down"""
    d = P - np.array(c)
    z = d[..., 2]
    z = np.where(z < 0, z * drip, z)
    q = np.sqrt(d[..., 0] ** 2 + d[..., 1] ** 2 * 0.6 + z**2) / r
    n = n3(P * (1, 1, 0.45), 16, 4, seed) - 0.5
    f = n3(P, 60, 2, seed + 3) - 0.5
    return ss(0.12, -0.10, q - 0.75 + n * 1.5 + f * 0.35)


BLOOD, DRIED = np.array((0.16, 0.006, 0.004)), np.array((0.085, 0.012, 0.007))


def bleed(p, spots, amount=1.0):
    P = p.P
    for i, (c, r) in enumerate(spots):
        m = splat(P, c, r, 40 + i * 7) * amount
        t = n3(P, 22, 3, 90 + i)
        e = n3(P * (1, 1, 0.35), 48, 3, 60 + i)
        p.over(BLOOD * 0.40 + DRIED * 0.60, m * (0.55 + 0.45 * ss(0.36, 0.56, e)), 0.5)
        p.over(BLOOD * 0.95, m * ss(0.50, 0.66, t) * 0.9, 0.17)
        p.over(BLOOD * 0.25, m * ss(0.60, 0.72, e) * 0.7, 0.3)
    # loose drops
    f = n3(P, 170, 1, 77)
    near = np.zeros(len(P))
    for c, r in spots:
        near = np.maximum(near, np.exp(-np.linalg.norm(P - np.array(c), axis=1) / (r * 1.9)))
    p.over(BLOOD * 0.8, ss(0.80, 0.84, f + near * 0.13) * ss(0.2, 0.5, near) * amount, 0.35)


def skin(P, tone, dead, seed=0):
    p = Paint(P, hexc(tone), 0.55)
    a, b = n3(P, 14, 4, seed), n3(P, 55, 3, seed + 9)
    p.mul(0.80 + 0.28 * a + 0.16 * b)
    if dead:
        p.over(hexc("8f9680"), np.full(len(P), 0.72))
        p.over(hexc("6d7a63"), ss(0.45, 0.75, a) * 0.6)
        p.over(hexc("6a5566"), ss(0.56, 0.72, n3(P, 9, 3, seed + 3)) * 0.55)  # bruises
        v = n3(P, 24, 3, seed + 21, True)
        p.over(hexc("3f4a52"), ss(0.62, 0.80, v) * 0.55, 0.45)  # veins
        p.over(hexc("b9ad8a"), ss(0.60, 0.8, n3(P, 40, 2, seed + 31)) * 0.35)
    else:
        p.over(hexc("c97f66"), ss(0.5, 0.8, a) * 0.22)
        p.over(hexc("8a5a3c"), ss(0.70, 0.78, b) * 0.35)  # age spots
    return p


def wound(P, c, r, seed=0):
    """depth mask of a bite: 1 in the middle"""
    d = np.linalg.norm((P - np.array(c)) / r, axis=-1)
    return ss(1.15, 0.45, d + (n3(P, 30, 3, seed) - 0.5) * 1.1)


def paint_wound(p, m, P):
    s = n3(P * (1, 1, 0.3), 90, 2, 4)
    p.over(hexc("6d1a18"), ss(0.02, 0.35, m) * 0.95, 0.35)
    p.over(hexc("2a0505"), ss(0.45, 0.95, m), 0.22)
    p.over(hexc("8f2a22"), ss(0.45, 0.95, m) * ss(0.48, 0.62, s), 0.18)
    p.over(hexc("b9a58a"), ss(0.7, 1.0, m) * ss(0.63, 0.70, s) * 0.8, 0.3)


# ------------------------------------------------------------------ one part
class Part:
    def __init__(self, hi, joint, weight, tris, uvscale=1.0, open_=False):
        self.hi, self.joint, self.weight, self.tris, self.uvs = hi, joint, weight, tris, uvscale


def paintmesh(ob, p):
    me = ob.data
    at = me.color_attributes.get("Col") or me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    at.data.foreach_set("color", np.column_stack([np.clip(p.c, 0, 1), np.clip(p.r, 0.03, 1)]).astype(np.float32).ravel())
    me.materials.clear()


def merge(hi):
    """several dense pieces of one part"""
    r = hi[0]
    if len(hi) > 1:
        for o in [q for q in bpy.context.view_layer.objects if q]:
            o.select_set(False)
        for o in hi:
            o.select_set(True)
        bpy.context.view_layer.objects.active = hi[0]
        bpy.ops.object.join()
    return bpy.context.view_layer.objects.active if len(hi) > 1 else r


# ------------------------------------------------------------------ head
def zhead(s, res=0.0030):
    dead, fem, old = s.get("dead", True), s.get("female", False), s.get("old", 0.0)
    tone, seed = s.get("tone", "c79a7c"), s.get("seed", 0)
    lief = s.get("lief", False)  # a young, soft face that is seen from close by
    j = 0.80 if lief else 0.90 if fem else 1.0
    gape = 0.024 if dead else 0.0
    h = Sdf(0.02)
    h.ell((0, -0.012, 0.130), (0.076, 0.094, 0.086), k=0.02)
    h.ell((0, 0.030, 0.066), (0.052 * j, 0.054, 0.056), k=0.03)
    h.ell((0, 0.050, 0.022 - gape), (0.028 * j, 0.027, 0.018), k=0.026)  # chin
    for x in (-1, 1):
        h.ell((x * 0.045, 0.040, 0.078 - 0.008 * lief), (0.018, 0.022, 0.015 + 0.006 * lief), k=0.018 + 0.014 * lief)  # cheekbone
        h.cap((x * 0.056 * j, -0.004, 0.055), (x * 0.030 * j, 0.046, 0.022 - gape), 0.013, 0.012, k=0.022)  # jaw
        h.ell((x * 0.030, 0.071 - 0.0045 * lief, 0.112 + 0.003 * lief), (0.028, 0.015, 0.0095), k=0.012 + 0.008 * lief)  # brow
        if dead or old > 0.4:
            h.sub((x * 0.056, 0.055, 0.046), (0.017, 0.024, 0.024), k=0.022)  # hollow cheeks
    if lief:
        h.cap((0, 0.076, 0.100), (0, 0.0945, 0.0725), 0.0068, 0.0082, k=0.012)
        for x in (-1, 1):
            h.ell((x * 0.0085, 0.086, 0.0685), (0.0062, 0.0080, 0.0058), k=0.006)
            h.sub((x * 0.0048, 0.0910, 0.0640), (0.0024, 0.0045, 0.0026), k=0.002)
    elif not s.get("nonose"):
        h.cap((0, 0.076, 0.104), (0, 0.099, 0.070), 0.0085, 0.0115, k=0.012)
        for x in (-1, 1):
            h.ell((x * 0.011, 0.088, 0.066), (0.008, 0.010, 0.0075), k=0.006)
            h.sub((x * 0.0062, 0.0945, 0.0605), (0.0035, 0.006, 0.0040), k=0.002)
    else:
        h.sub((0, 0.092, 0.074), (0.010, 0.016, 0.015), k=0.006)
    for x in (-1, 1):
        h.sub((x * 0.031, 0.094, 0.0955), (0.0175, 0.0165, 0.0120), k=0.010)
        h.ell((x * (0.0775 - 0.004 * lief), -0.012, 0.082), (0.0075, 0.018 - 0.004 * lief, 0.029 - 0.007 * lief), rot=(0.2, 0, x * -0.35), k=0.006)
        h.sub((x * 0.083, -0.007, 0.084), (0.005, 0.010, 0.017), rot=(0.2, 0, x * -0.35), k=0.004)
    if dead:
        h.ell((0, 0.079, 0.0475), (0.023, 0.011, 0.0058), k=0.008)
        h.ell((0, 0.066, 0.031 - gape), (0.021, 0.011, 0.0060), k=0.008)
        h.sub((0, 0.082, 0.037 - gape * 0.5), (0.0215, 0.036, 0.0110 + gape * 0.20), k=0.004)
    elif lief:  # a small smile
        h.ell((0, 0.0785, 0.0436), (0.0150, 0.0085, 0.0040), k=0.009)
        h.ell((0, 0.0770, 0.0338), (0.0125, 0.0090, 0.0052), k=0.009)
        for x in (-1, 1):
            h.ell((x * 0.0135, 0.0735, 0.0408), (0.0080, 0.0070, 0.0040), k=0.010)
            h.sub((x * 0.0080, 0.0885, 0.0392), (0.0085, 0.0050, 0.0010), rot=(0, x * -0.22, 0), k=0.0022)
    else:
        h.ell((0, 0.079, 0.0440), (0.021, 0.010, 0.0060), k=0.008)
        h.ell((0, 0.077, 0.0335), (0.018, 0.010, 0.0062), k=0.007)
        h.sub((0, 0.0905, 0.0385), (0.023, 0.006, 0.0015), k=0.003)
    h.cap((0, -0.030, 0.06), (0, -0.040, -0.085), 0.050 * j, 0.054 * j, k=0.03)
    for x in () if lief else (-1, 1):  # neck tendons
        h.cap((x * 0.048, -0.02, 0.055), (x * 0.018, 0.012, -0.075), 0.012, 0.010, k=0.012)
    bites = s.get("facebite", [])
    wr = 0.0001 if lief else 0.0009 + 0.0022 * old + (0.0008 if dead else 0)

    def nz(P):
        z = P[..., 2]
        fr = np.clip(P[..., 1] * 14, 0, 1)
        w = fbm(z * 95 + 3 * fbm(P[..., 0] * 40, z * 30, 2, 7), P[..., 0] * 22 + P[..., 1] * 26, 3, 3, ridged=True) - 0.45
        d = -wr * w * (0.5 + fr) + 0.0008 * (n3(P, 260, 2, 8) - 0.5)
        for i, (c, r) in enumerate(bites):
            d = d + 0.013 * wound(P, c, r, i)
        return d

    ob = h.mesh(res, None, "kop", noise=nz)
    P = getco(ob)
    p = skin(P, tone, dead, seed)
    if lief:  # even skin, a blush
        p.c = p.c * 0.35 + np.array(hexc(tone)[:3]) * 0.65
        for x in (-1, 1):
            p.over(hexc("d8786a"), ss(1.2, 0.1, np.linalg.norm((P - (x * 0.046, 0.060, 0.070)) / (0.022, 0.03, 0.017), axis=1)) * 0.38)
    for x in (-1, 1):
        d = np.linalg.norm((P - (x * 0.031, 0.078, 0.095)) / (0.026, 0.03, 0.021), axis=1)
        p.over(hexc("4a3234") if dead else hexc("9c6a58"), ss(1.25, 0.6, d) * (0.85 if dead else 0.12 if lief else 0.45))
    mo = np.linalg.norm((P - (0, 0.078, 0.038 - gape * 0.5)) / (0.028, 0.034, 0.017 + gape * 0.35), axis=1)
    if dead:
        p.over(hexc("3a0d0c"), ss(1.15, 0.8, mo), 0.3)
        p.over((0.010, 0.002, 0.002), ss(0.075, 0.062, P[:, 1]) * ss(0.95, 0.75, mo), 0.4)
        for i, (c, r) in enumerate(bites):
            paint_wound(p, wound(P, c, r, i), P)
        bleed(p, [((0.02, 0.02, -0.05), 0.04)] + s.get("headblood", []))
        q_ = Paint(P, p.c, 0.5)
        q_.r = p.r.copy()
        bleed(q_, [((0, 0.078, 0.014), 0.044 * s.get("mouthblood", 1.0))])
        k_ = ss(0.060, 0.046, P[:, 2] - 0.2 * np.abs(P[:, 0]))
        p.c = mix(p.c, q_.c, k_)
        p.r = p.r * (1 - k_) + q_.r * k_
    else:
        p.over(hexc("a4503f") if not fem else hexc("a83a40"), ss(1.0, 0.6, np.linalg.norm((P - np.column_stack([0 * P[:, 0], 0 * P[:, 0] + 0.085, 0.0385 + (0.26 if lief else 0) * np.abs(P[:, 0])])) / (0.022, 0.02, 0.0095), axis=1)) * (0.6 if lief else 0.75), 0.4)
        p.over(hexc("d08870"), ss(1.2, 0.3, np.linalg.norm((P - (0, 0.1, 0.070)) / (0.014, 0.02, 0.012), axis=1)) * 0.5)
    if s.get("stubble"):
        w = ss(0.064, 0.050, P[:, 2]) * ss(0.0, 0.03, P[:, 1]) * ss(-0.03, 0.0, P[:, 2]) * (0.4 + 0.6 * n3(P, 300, 1, 5)) * (mo > 1)
        p.over(hexc(s["stubble"]), w * 0.75)
    paintmesh(ob, p)
    parts = [ob]

    def add(o, col, rough, blood=0.0):
        q = Paint(getco(o), col, rough)
        if blood:
            q.over(BLOOD, ss(0.62 - blood * 0.2, 0.75 - blood * 0.2, n3(q.P, 70, 2, seed)), 0.2)
        paintmesh(o, q)
        parts.append(o)

    for x in (-1, 1):
        e = (x * 0.031, 0.0730, 0.0955)
        o = sphere(0.0136 if lief else 0.0130, e, seg=40, rings=26)
        q = Paint(getco(o), hexc("d8d2bd") if dead else hexc("e6e0d6"), 0.12)
        a = np.hypot(q.P[:, 0] - e[0], q.P[:, 2] - e[2] + 0.0004)
        f = q.P[:, 1] > e[1]
        if dead:
            q.over(hexc("8e2018"), ss(0.55, 0.75, n3(q.P, 210, 3, 6, True)) * 0.7)
            q.over(hexc("b9bfae"), ss(0.0074, 0.0062, a) * f * 0.9)
            q.over(hexc("4c5148"), ss(0.0034, 0.0022, a) * f * 0.85)
        else:
            q.over(hexc(s.get("eye", "4a6a7c")), ss(0.0068, 0.0060, a) * f)
            q.over((0.004, 0.004, 0.004), ss(0.0034, 0.0028, a) * f)
        paintmesh(o, q)
        parts.append(o)
        lid = lambda lo, hi: place(lathe([((0.0146 if lief else 0.0141) * math.cos(t), (0.0146 if lief else 0.0141) * math.sin(t)) for t in np.linspace(math.radians(lo), math.radians(hi), 9)], 40, None, angle=180), e, (math.radians(-14), 0, 0))
        up = lid(20 if dead else 30 if lief else 26, 88)
        dn = lid(-88, -14 if dead else -8)
        for o in (up, dn):
            q = skin(getco(o), tone, dead, seed)
            q.mul(np.full(len(q.P), 0.62 if dead else 0.96 if lief else 0.85))
            if lief and o is up:  # lashes
                q.over(hexc("2a1a12"), ss(0.0046, 0.0030, np.abs(q.P[:, 2] - e[2] - 0.004)) * (q.P[:, 1] > e[1] + 0.006) * 0.8)
            paintmesh(o, q)
            parts.append(o)
        if s.get("brow", True):
            b = tube([(x * 0.013, 0.0905, 0.1115), (x * 0.032, 0.0915, 0.1155), (x * 0.049, 0.077, 0.110)], r=[0.0014, 0.0022, 0.0008] if lief else [0.0030, 0.0046, 0.0016], seg=8, n=6, flat=0.6)
            add(b, hexc(s.get("hair", "6b6660")), 0.8)
    if dead:  # teeth
        r_ = np.random.default_rng(seed)
        for row, zz, sg in ((0, 0.0440, 1), (1, 0.0330 - gape, -1)):
            for i in range(-5, 6):
                if r_.random() < 0.18:
                    continue
                a = i * 0.21
                x, y = math.sin(a) * 0.0185, 0.058 + math.cos(a) * 0.0195 - (0.006 if row else 0)
                t = sphere(1, (x, y, zz), (0.0021, 0.0016, 0.0046), seg=8, rings=6, rot=(0, 0, -a))
                q = Paint(getco(t), hexc("b8a578"), 0.25)
                q.over(hexc("5a3a22"), ss(0.45, 0.7, n3(q.P, 320, 2, 3)))
                q.over(BLOOD, ss(0.0, 0.004, sg * (q.P[:, 2] - zz)) * 0.8, 0.2)
                paintmesh(t, q)
                parts.append(t)
    hs, hc = s.get("style", "krans"), hexc(s.get("hair", "8d8a84"))
    if hs != "kaal":
        g = Sdf(0.02)
        g.ell((0, -0.020, 0.142), (0.083, 0.099, 0.088), k=0.02)
        if hs == "krul":  # a permed old lady
            r_ = np.random.default_rng(3)
            for _ in range(95):
                a, e = r_.uniform(0, 6.28), r_.uniform(-0.35, 1.45)
                d = np.array((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
                g.ell(np.array((0, -0.024, 0.140)) + d * (0.086, 0.098, 0.088), (0.017, 0.017, 0.017), k=0.006)
        if hs in ("lang", "sluik"):
            g.ell((0, -0.062, 0.080), (0.080, 0.055, 0.085), k=0.03)
            for x in (-1, 1):
                g.cap((x * 0.068, -0.020, 0.10), (x * 0.078, -0.016, -0.09), 0.024, 0.010, k=0.03)
            g.ell((0, -0.070, -0.04), (0.072, 0.030, 0.085), k=0.03)
        if hs == "knot":
            g.ell((0, -0.115, 0.165), (0.036, 0.034, 0.034), k=0.012)
        if hs == "staart":
            g.path([(0, -0.10, 0.15), (0, -0.145, 0.12), (0, -0.15, 0.02), (0, -0.13, -0.08)], [0.022, 0.028, 0.022, 0.006], k=0.02)
        if hs == "bruid":  # shoulder length, waved, a parting at the side
            g.ell((0, -0.056, 0.085), (0.086, 0.060, 0.090), k=0.03)
            for x in (-1, 1):
                g.path([(x * 0.066, 0.012, 0.150), (x * 0.081, 0.004, 0.090), (x * 0.078, -0.004, 0.030), (x * 0.088, -0.002, -0.030), (x * 0.070, 0.012, -0.072)], [0.020, 0.021, 0.024, 0.022, 0.010], k=0.02)
            g.ell((0, -0.066, -0.01), (0.080, 0.036, 0.075), k=0.03)
        g.sub((0, 0.118, 0.070 if not lief else 0.074), (0.078 - 0.012 * lief, 0.092, 0.098 - 0.018 * lief), rot=(0.16, 0, 0), k=0.012)
        if hs in ("kort", "knot", "staart"):
            g.sub((0, -0.02, 0.00), (0.2, 0.2, 0.075), k=0.02)
        if hs == "krans":  # bald on top, a ring of hair at the sides
            g.sub((0, 0.020, 0.215), (0.105, 0.120, 0.105), k=0.010)
            g.sub((0, -0.02, 0.00), (0.2, 0.2, 0.070), k=0.02)
        am = 0.009 if hs == "krul" else 0.0075
        strand = lambda P: -am * (fbm(P[..., 0] * 230 + 16 * fbm(P[..., 2] * 9, P[..., 1] * 9, 2), P[..., 1] * 26 + P[..., 2] * 26, 3, 4, ridged=True) - 0.45) + 0.012 * ss(0.56, 0.7, n3(P, 16, 3, seed + 2)) * (1 if dead else 0)
        a = g.mesh(0.0032, None, "haar", noise=strand)
        if len(a.data.polygons):
            q = Paint(getco(a), hc, 0.72)
            q.mul(0.55 + 0.9 * n3(q.P * (1, 0.3, 0.3), 170, 3, 6))
            if dead:
                q.over(DRIED, ss(0.60, 0.72, n3(q.P, 13, 3, seed + 6)) * 0.8, 0.5)
            paintmesh(a, q)
            parts.append(a)
    if s.get("sluier"):  # a veil that falls from the back of the head, and a little wreath
        g = Sdf(0.01)
        g.path([(0, -0.050, 0.196), (0, -0.092, 0.150), (0, -0.132, 0.040), (0, -0.165, -0.12), (0, -0.185, -0.34)], [0.052, 0.080, 0.105, 0.135, 0.165], k=0.05)
        g.sub((0, 0.075, 0.10), (0.20, 0.120, 0.30), k=0.006)
        g.sub((0, 0.040, -0.16), (0.34, 0.170, 0.34), k=0.01)
        a = g.mesh(0.0042, None, "sluier", noise=lambda Q: 0.0050 * np.sin(np.arctan2(Q[..., 0], -Q[..., 1] + 0.02) * 17 + 2 * Q[..., 2] * 9) * ss(0.20, 0.02, Q[..., 2]), post=lambda D, G: np.maximum(D, -G[..., 2] - 0.36))
        q = Paint(getco(a), hexc("f6f6f4"), 0.85)
        q.mul(0.90 + 0.16 * n3(q.P * (1, 1, 0.1), 60, 2, 5))
        paintmesh(a, q)
        parts.append(a)
        for i in range(17):
            t = -1.45 + 2.9 * i / 16
            add(sphere(0.0105 if i % 2 else 0.0085, (0.088 * math.sin(t), -0.020 + 0.092 * math.cos(t) * 0.72, 0.200 - 0.022 * math.cos(t) - 0.016 * abs(math.sin(t))), seg=8, rings=6), hexc("f4f0e6" if i % 3 else "e8b8b4"), 0.7)
    if s.get("glasses"):
        gm = hexc(s["glasses"])
        for x in (-1, 1):
            add(place(lathe([(0.0200, -0.0012), (0.0225, -0.0012), (0.0225, 0.0012), (0.0200, 0.0012), (0.0200, -0.0012)], 28), (x * 0.032, 0.0945, 0.0945), (math.pi / 2 - 0.05, 0, x * -0.16)), gm, 0.25)
            add(tube([(x * 0.054, 0.088, 0.098), (x * 0.077, 0.04, 0.098), (x * 0.080, -0.01, 0.094)], r=0.0018, seg=8, n=3), gm, 0.25)
        add(tube([(-0.011, 0.101, 0.098), (0, 0.104, 0.101), (0.011, 0.101, 0.098)], r=0.0018, seg=8, n=3), gm, 0.25)
    cap = s.get("cap")
    if cap:
        g = Sdf(0.01)
        g.ell((0, -0.016, 0.158), (0.090, 0.106, 0.072))
        g.sub((0, -0.016, 0.060), (0.2, 0.25, 0.070), k=0.004)
        if s.get("capkind") == "pet":
            g.ell((0, 0.105, 0.136), (0.070, 0.062, 0.006), rot=(-0.22, 0, 0), k=0.006)
        rib = (lambda P: 0.0022 * np.sin(np.arctan2(P[..., 0], P[..., 1] + 0.016) * 60)) if s.get("capkind") == "muts" else (lambda P: 0.0012 * (n3(P, 60, 3, 4) - 0.5))
        a = g.mesh(0.0034, None, "pet", noise=rib)
        q = Paint(getco(a), hexc(cap), 0.85)
        q.mul(0.75 + 0.5 * n3(q.P, 30, 4, 2))
        if dead:
            bleed(q, [((0.05, 0.05, 0.17), 0.04)])
        paintmesh(a, q)
        parts.append(a)
    if s.get("mask"):  # raider: scarf over nose and mouth
        g = Sdf(0.012)
        g.ell((0, 0.018, 0.040), (0.066, 0.086, 0.052))
        g.cap((0, -0.01, 0.0), (0, -0.02, -0.06), 0.066, 0.072, k=0.03)
        a = g.mesh(0.0034, None, "sjaal", noise=folds((), 0.007, 2.2), post=lambda D, G: np.maximum(D, G[..., 2] - 0.074 - 0.12 * np.maximum(0, G[..., 1] - 0.06)))
        q = Paint(getco(a), hexc(s["mask"]), 0.9)
        q.mul(0.7 + 0.6 * n3(q.P, 40, 3, 5))
        paintmesh(a, q)
        parts.append(a)
    off = np.array(J["neck"]) + (0, 0.022, 0.055)
    for o in parts:
        setco(o, getco(o) * 1.06 + off)
    return merge(parts)


# ------------------------------------------------------------------ cloth patterns
def cloth(p, kind, col, col2, seed=0, dirt=0.6):
    P = p.P
    c, d = hexc(col), hexc(col2 or col)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    p.over(c, np.ones(len(P)), 0.9)
    if kind == "streep":
        p.over(d, ss(0.25, 0.4, np.abs(np.mod((x + 0.25 * y) * 26, 1) - 0.5)))
    elif kind == "ruit":
        a, b = np.abs(np.mod((x + 0.3 * y) * 12, 1) - 0.5), np.abs(np.mod(z * 12, 1) - 0.5)
        p.over(d, ss(0.22, 0.27, a) * 0.6)
        p.over(d, ss(0.22, 0.27, b) * 0.6)
        p.over((0.01, 0.01, 0.01), ss(0.44, 0.47, np.maximum(a, b)) * 0.5)
    elif kind == "bloem":
        u, v = np.mod(x * 15 + np.floor(z * 15) * 0.5, 1) - 0.5, np.mod(z * 15, 1) - 0.5
        a = np.arctan2(v, u)
        r = np.hypot(u, v)
        p.over(d, ss(0.30, 0.26, r / (0.75 + 0.25 * np.cos(a * 5))))
        p.over(hexc("e8c850"), ss(0.09, 0.07, r))
    p.mul(0.86 + 0.28 * n3(P, 240, 2, 3))
    p.mul(0.80 + 0.36 * n3(P, 7, 4, seed + 4))
    if dirt:
        p.over(hexc("4a4032"), ss(0.50, 0.75, n3(P, 6, 4, seed + 14) + 0.10 * ss(0.7, 0.1, z)) * dirt, 0.95)
    return p


def zbody(name, s):
    """s: spec (see zombies.py). Returns the parts of one person."""
    dead, fem, fat = s.get("dead", True), s.get("female", False), s.get("fat", 1.0)
    seed, tone = s.get("seed", 0), s.get("tone", "c79a7c")
    P = {k: np.array(v, float) for k, v in J.items()}
    top, leg = s.get("top", ("effen", "5a6a78", None)), s.get("legs", ("effen", "33363c", None))
    slv, coat, dress = s.get("sleeve", 1.0), s.get("coat", False), s.get("dress", False)
    bites, holes, spots = s.get("bites", []), s.get("holes", []), s.get("blood", [])
    dirt = 0.6 if dead else 0.0
    out = []
    clothy = lambda Q: None

    def wdef(Q):
        d = 0
        for i, (c, r) in enumerate(bites):
            d = d + 0.022 * wound(Q, c, r, i)
        for i, (c, r) in enumerate(holes):
            d = d + 0.007 * wound(Q, c, r, 30 + i)
        return d

    def finish(p):
        Q = p.P
        for i, (c, r) in enumerate(holes):
            m = wound(Q, c, r, 30 + i)
            sk = skin(Q, tone, dead, seed)
            w = ss(0.30, 0.55, m)
            p.over(sk.c, w)
            p.r = p.r * (1 - w) + sk.r * w
            p.over((0.02, 0.018, 0.015), ss(0.12, 0.3, m) * ss(0.5, 0.3, m) * 0.8)
        for i, (c, r) in enumerate(bites):
            paint_wound(p, wound(Q, c, r, i), Q)
        if dead:
            bleed(p, spots)
        return p

    # torso
    w = 0.92 if fem else 1.0
    t = Sdf(0.05)
    bare = top[0] == "bloot"
    cm = P["pelvis"] * 0.35 + P["neck"] * 0.65
    t.ell(cm + (0, 0, 0.0), (0.165 * w * fat, 0.112 * fat, 0.190), k=0.05)
    t.ell(P["pelvis"] * 0.62 + P["neck"] * 0.38, (0.158 * w * fat, 0.110 * fat, 0.180), k=0.06)
    t.ell(P["pelvis"] + (0, 0, 0.02), (0.150 * fat, 0.112 * fat, 0.105), k=0.05)
    if fat > 1.08:
        t.ell((0, 0.075 * fat, 1.10), (0.135 * fat, 0.115 * fat, 0.15), k=0.06)
    if fem:
        t.ell((0, 0.072, 1.26), (0.120, 0.058, 0.066), k=0.05)
    if s.get("old", 0) > 0.5:
        t.ell((0, -0.070, 1.36), (0.12, 0.06, 0.10), k=0.06)  # bent back
    t.cap(P["shL"] * 0.9 + P["neck"] * 0.1, P["shR"] * 0.9 + P["neck"] * 0.1, 0.056 * fat**0.5, 0.056 * fat**0.5, k=0.05)
    t.cap(P["neck"] - (0, 0, 0.05), P["neck"] + (0, 0, 0.01), 0.066, 0.058, k=0.04)
    for x in (-1, 1):
        t.cap((x * 0.03, -0.02, 1.475), (x * 0.135, -0.015, 1.435), 0.050, 0.052, k=0.05)
    hem = 0.845
    if coat:
        hem = 0.52
        for a, b in (("hipL", "knL"), ("hipR", "knR")):
            t.cap(P[a], P[a] * 0.3 + P[b] * 0.7, 0.112 * fat, 0.135 * fat, k=0.07)
    if dress:
        hem = 0.46
        t.cap(P["pelvis"], (0, 0.01, 0.50), 0.150 * fat, 0.235, k=0.08)
    if not dress and not bare:
        t.ell((0, 0, hem + 0.03 if not coat else 0.86), (0.180 * fat, 0.126 * fat, 0.15), k=0.07)
    mut = s.get("mutant")
    lumps, spikes = [], []
    if mut:  # hump, growths and splinters of bone
        R = np.random.default_rng(seed)
        t.ell((0.11, -0.10, 1.45), (0.17, 0.13, 0.15), k=0.06).ell((-0.05, -0.14, 1.36), (0.17, 0.11, 0.19), k=0.06).ell((0.21, -0.02, 1.46), (0.11, 0.10, 0.10), k=0.05)
        for i in range(26):
            a, b = R.uniform(-1.5, 1.5), R.uniform(-0.7, 1.2)
            c = np.array((0.05, -0.10, 1.38)) + np.array((0.24 * math.sin(a) * math.cos(b), -0.15 * math.cos(a) * math.cos(b), 0.20 * math.sin(b)))
            lumps.append((c, R.uniform(0.022, 0.050)))
            t.ell(c, (lumps[-1][1],) * 3, k=0.012)
        for a, b in (((0.22, -0.05, 1.50), (0.33, -0.10, 1.74)), ((0.13, -0.12, 1.54), (0.17, -0.23, 1.76)), ((0.27, -0.02, 1.44), (0.44, -0.04, 1.58)), ((0.0, -0.20, 1.46), (-0.02, -0.36, 1.62)), ((-0.12, -0.18, 1.40), (-0.18, -0.33, 1.52))):
            spikes.append((np.array(a, float), np.array(b, float)))
            t.cap(a, b, 0.026, 0.004, k=0.010)
    F = folds((P["shL"] * 0.8, P["shR"] * 0.8, P["pelvis"] + (0, 0, 0.12)), 0.009 if not bare else 0.0)

    def tpost(D, G):
        x, y, z = G[..., 0], G[..., 1], G[..., 2]
        rag = 0.05 * (fbm(np.arctan2(x, y) * 5, z * 3, 3, seed + 2) - 0.5) if dead else 0
        D = np.maximum(D, hem + rag - z) if not bare else np.maximum(D, 0.90 - z)
        if coat or s.get("open"):  # open front
            v = np.where(y > 0, 0.012 + 0.045 * np.clip((1.45 - z) * 0.6, 0, 1) - np.abs(x + 0.01), -1)
            D = np.maximum(D, np.where(np.abs(x) < 0.2, np.minimum(v, 0.5), -1) * 0.0 + D)
        return D

    ob = t.mesh(0.0046, None, "romp", noise=lambda Q: F(Q) + wdef(Q) + (0.0035 * (n3(Q, 18, 3, 9) - 0.5) if bare else 0), post=tpost)
    p = Paint(getco(ob), (0.5, 0.5, 0.5), 0.8)
    Q = p.P
    x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]
    if bare:
        p = skin(Q, tone, dead, seed)
    else:
        cloth(p, *top, seed=seed, dirt=dirt)
    fr = y > 0.02
    ex = s.get("front")
    if ex == "knoop":  # button strip
        p.mul(1 - 0.5 * ss(0.004, 0.001, np.abs(np.abs(x) - 0.016)) * fr)
        for zz in np.arange(0.95, 1.45, 0.085):
            p.over(hexc("d9d4c6"), ss(0.0085, 0.0070, np.hypot(x, z - zz)) * fr, 0.3)
    elif ex in ("jasje", "doktersjas", "vest"):  # open jacket over a shirt
        v = 0.022 + 0.115 * ss(1.06, 1.46, z) if ex != "vest" else 0.030 + 0.07 * ss(1.15, 1.46, z)
        m = ss(0.002, -0.002, np.abs(x) - v) * fr * (z > hem - 0.02)
        p.over(hexc(s.get("shirt", "d8dade")), m, 0.85)
        p.mul(1 - 0.75 * ss(0.007, 0.0, np.abs(np.abs(x) - v)) * fr)
        lap = ss(0.004, -0.004, np.abs(np.abs(x) - v - 0.028) - 0.026) * fr * ss(1.12, 1.16, z)
        p.mul(1 - 0.22 * lap)
        if s.get("tie"):
            tw = 0.012 + 0.020 * ss(1.42, 1.08, z)
            p.over(hexc(s["tie"]), ss(0.002, -0.002, np.abs(x + 0.012 * np.sin(z * 14)) - tw) * fr * (z > 1.05) * (z < 1.45), 0.5)
    elif ex == "schort":  # apron
        m = np.maximum(ss(0.105, 0.100, np.abs(x)) * (z < 1.36) * (z > 1.10), ss(0.168, 0.163, np.abs(x)) * (z <= 1.10)) * (y > -0.03)
        st = ss(0.012, 0.009, np.abs(np.abs(x) - 0.085 + (z - 1.36) * 0.25)) * (z > 1.34)
        p.over(hexc(s.get("apron", "e4e2dc")), np.maximum(m, st), 0.85)
        p.over(hexc("1d1d1d"), ss(0.03, 0.02, np.abs(np.hypot(x * 1.0, z - 1.24) - 0.0)) * fr * (1 if s.get("logo") else 0) * 0.85)
    elif ex == "overall":
        m = np.maximum(ss(0.115, 0.110, np.abs(x)) * (z < 1.34) * fr, (z < 1.09) * 1.0)
        st = ss(0.018, 0.015, np.abs(np.abs(x) - 0.088)) * (z > 1.30)
        w_ = np.maximum(m, st)
        q = cloth(Paint(Q, (0, 0, 0), 0.9), "effen", s.get("apron", "2f4668"), None, seed, dirt)
        p.c = mix(p.c, q.c, w_)
        for sx in (-1, 1):
            p.over(hexc("c9b26a"), ss(0.011, 0.009, np.hypot(x - sx * 0.088, z - 1.315)) * fr, 0.25)
    elif ex == "hivis":
        for zz in (1.02, 1.20):
            p.over(hexc("c9ccd0"), ss(0.027, 0.023, np.abs(z - zz)), 0.35)
    elif ex == "leer":
        p.r[:] = 0.42
        p.mul(1 - 0.7 * ss(0.006, 0.0, np.abs(x + 0.03)) * fr)
        p.over(hexc("b8bcc0"), ss(0.0035, 0.002, np.abs(x + 0.03)) * fr * ss(0.3, 0.5, np.abs(np.mod(z * 150, 1) - 0.5)), 0.25)
    if bare:  # torn open belly with ribs
        for i in range(5):
            zz = 1.30 - i * 0.034
            m = wound(Q, *bites[0], 0) if bites else np.zeros(len(Q))
            p.over(hexc("c9b795"), 0 * m)
    finish(p)
    if s.get("ribs") and bites:
        c0, r0 = bites[0]
        m = ss(0.45, 0.85, wound(Q, c0, r0, 0))
        k = np.abs(np.mod((z - c0[2] + 0.35 * np.abs(x - c0[0])) / 0.030, 1) - 0.5)
        p.over(hexc("c6b28c"), m * ss(0.30, 0.18, k) * ss(0.35, 0.55, n3(Q, 40, 2, 3)), 0.35)
    if mut:
        for c, rr in lumps:
            d = np.linalg.norm(Q - c, axis=1) / rr
            p.over(hexc("7a3f4a"), ss(1.55, 1.05, d) * 0.8, 0.3)
            p.over(hexc("c9b45a"), ss(1.02, 0.55, d + 0.5 * (n3(Q, 60, 2, 8) - 0.5)) * (Q[:, 1] < c[1] + rr * 0.3) * 0.75, 0.15)
        for a, b in spikes:
            u = np.clip(((Q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
            d = np.linalg.norm(Q - (a + u[:, None] * (b - a)), axis=1)
            p.over(hexc("d2c4a0"), ss(0.040, 0.026, d) * ss(0.12, 0.35, u), 0.35)
            p.over(BLOOD * 0.6, ss(0.055, 0.035, d) * ss(0.40, 0.10, u) * 0.9, 0.2)
        v = n3(Q, 13, 4, 61, True)
        p.over(hexc("2c1238"), ss(0.60, 0.78, v) * 0.75, 0.3)
    if s.get("frost"):
        p.over(hexc("dfe8ee"), ss(0.52, 0.70, n3(Q, 11, 4, 5) + 0.25 * ss(1.3, 1.5, z)) * 0.85, 0.7)
    paintmesh(ob, p)
    parts = [ob]
    if not dress and not bare:  # collar
        o = place(lathe([(0.064, -0.035), (0.069, 0.0), (0.072, 0.028), (0.068, 0.030), (0.062, 0.0), (0.058, -0.03)], 60, None), P["neck"] + (0, 0.004, -0.012), (-0.18, 0, 0), (1, 1.05, 1))
        q = cloth(Paint(getco(o), (0, 0, 0), 0.9), *top, seed=seed, dirt=dirt)
        if s.get("shirt"):
            q.over(hexc(s["shirt"]), np.ones(len(q.P)))
        finish(q)
        paintmesh(o, q)
        parts.append(o)
    hipz = P["pelvis"][2]
    out.append(Part(merge(parts), 1, lambda V: ss(0.98, 1.22, V[:, 2]) if not (coat or dress) else ss(1.0, 1.24, V[:, 2]), 2900 if mut else 1500 if not (coat or dress) else 1800, 1.0))

    # arms, with the hand
    for sd in "LR":
        sh, el, wr = P["sh" + sd], P["el" + sd], P["wr" + sd]
        ax = (el - sh) / np.linalg.norm(el - sh)
        lo = (wr - el) / np.linalg.norm(wr - el)
        L1, L2 = np.linalg.norm(el - sh), np.linalg.norm(wr - el)
        # skin arm
        a = Sdf(0.02)
        thin = 0.86 if s.get("old", 0) > 0.4 or dead else 1.0
        a.cap(sh, el, 0.047 * thin * fat**0.5, 0.037 * thin, k=0.02).cap(el, wr, 0.040 * thin, 0.026, k=0.02)
        pcs = []
        big = mut and sd == "R"
        al = []
        if big:  # the arm that never stopped growing
            a.cap(sh, el, 0.092, 0.078, k=0.03).cap(el, wr, 0.085, 0.066, k=0.03).ell(el * 0.55 + wr * 0.45 + (0.02, -0.01, 0), (0.10, 0.095, 0.12), k=0.05)
            for i in range(15):
                u = R.uniform(0, 1)
                q0 = sh + (el - sh) * u * 2 if u < 0.5 else el + (wr - el) * (u - 0.5) * 2
                an = R.uniform(0, 6.28)
                al.append((q0 + np.array((math.cos(an), math.sin(an), 0)) * 0.078, R.uniform(0.016, 0.036)))
                a.ell(al[-1][0], (al[-1][1],) * 3, k=0.012)
            for u, dd in ((0.15, (0.14, -0.06, 0.05)), (0.5, (0.16, 0.0, 0.06)), (0.8, (0.13, -0.05, 0.03))):
                q0 = el + (wr - el) * u
                a.cap(q0, q0 + np.array(dd) * 1.25, 0.024, 0.003, k=0.01)
        if slv < 1 or True:
            o = a.mesh(0.0042, None, "huidarm", noise=lambda Q: 0.0018 * (n3(Q, 45, 3, 7) - 0.5) + 0.42 * wdef(Q))
            q = finish(skin(getco(o), tone, dead, seed + 4))
            if big:
                q.over(hexc("6d2a2c"), ss(0.42, 0.68, n3(q.P, 11, 4, 71)) * 0.75, 0.3)
                q.over(hexc("2c1238"), ss(0.60, 0.78, n3(q.P, 13, 4, 61, True)) * 0.75, 0.3)
                for c, rr in al:
                    d_ = np.linalg.norm(q.P - c, axis=1) / rr
                    q.over(hexc("c9b45a"), ss(1.1, 0.6, d_) * 0.7, 0.15)
                q.over(hexc("d2c4a0"), ss(0.115, 0.135, np.linalg.norm(q.P - (el + (wr - el) * np.clip(((q.P - el) @ (wr - el)) / ((wr - el) @ (wr - el)), 0, 1)[:, None]), axis=1)) * (q.P[:, 2] < el[2] + 0.05), 0.35)
            paintmesh(o, q)
            pcs.append(o)
        if slv > 0:
            c = Sdf(0.03)
            tk = 1.0 if not s.get("thick") else 1.22
            if slv > 1.0 - 1e-6 or slv > 0.5:
                e2 = el + (wr - el) * min(1, (slv - 0.5) * 2)
                c.cap(sh, el, 0.060 * tk * fat**0.5, 0.047 * tk, k=0.03).cap(el, e2, 0.047 * tk, 0.038 * tk, k=0.03)
                end, dr, ln = e2, lo, 1
            else:
                e2 = sh + (el - sh) * slv * 2
                c.cap(sh, e2, 0.060 * tk * fat**0.5, 0.054 * tk, k=0.03)
                end, dr = e2, ax
            fo = folds((el, wr), 0.0075, 1.3)

            def apost(D, G, end=end, dr=dr):
                r_ = 0.030 * (n3(G, 26, 2, seed + 8) - 0.5) * 2 if dead else 0
                return np.maximum(D, (G - end) @ dr - 0.004 + r_)

            o = c.mesh(0.0042, None, "mouw", noise=lambda Q: fo(Q) + wdef(Q), post=apost)
            q = cloth(Paint(getco(o), (0, 0, 0), 0.9), *(s.get("mouw") or top), seed=seed, dirt=dirt)
            if ex == "leer":
                q.r[:] = 0.42
            finish(q)
            if dead:
                bleed(q, [(wr, 0.07)])
            if s.get("frost"):
                q.over(hexc("dfe8ee"), ss(0.52, 0.70, n3(q.P, 11, 4, 5)) * 0.85, 0.7)
            paintmesh(o, q)
            pcs.append(o)
        # hand: fingers hooked like claws
        d = lo
        u = np.cross(d, (0, 1, 0.01))
        u /= np.linalg.norm(u)
        if u[0] * (1 if sd == "R" else -1) > 0:
            u = -u
        v = np.cross(d, u)
        hnd = Sdf(0.008)
        hnd.cap(wr - d * 0.03, wr + d * 0.02, 0.023, 0.027, k=0.012)
        hnd.ell(wr + d * 0.055, (0.030, 0.030, 0.030), k=0.02)
        for i, of in enumerate((-0.027, -0.009, 0.009, 0.026)):
            b = wr + d * 0.082 + v * of
            hnd.cap(wr + d * 0.045 + v * of * 0.6, b, 0.0105, 0.0100, k=0.010)
            cl = (0.35, 0.95, 1.5) if dead else (0.25, 0.6, 0.9)
            pp = b
            ln_ = (0.040, 0.027, 0.022) if i < 3 else (0.032, 0.021, 0.018)
            for an, l in zip(cl, ln_):
                dd = d * math.cos(an) + u * math.sin(an)
                pn = pp + dd * l
                hnd.cap(pp, pn, 0.0083, 0.0072, k=0.003)
                pp = pn
        sg = 1 if (np.cross(d, u) @ np.array((0, 1, 0))) > 0 else -1
        b = wr + d * 0.03 + v * sg * 0.026
        c1 = b + (d * 0.6 + v * sg * 0.7 + u * 0.35) * 0.038
        hnd.cap(b, c1, 0.0115, 0.0095, k=0.008).cap(c1, c1 + (d * 0.85 + u * 0.5) * 0.030, 0.0092, 0.0070, k=0.004)
        o = hnd.mesh(0.0026, None, "klauw", noise=lambda Q: 0.0012 * (n3(Q, 150, 2, 5) - 0.5))
        gl = s.get("gloves")
        q = skin(getco(o), tone, dead, seed + 5) if not gl else cloth(Paint(getco(o), (0, 0, 0), 0.6), "effen", gl, None, seed, dirt)
        if big:
            q.over(hexc("4a1c22"), ss(0.35, 0.65, n3(q.P, 30, 3, 5)) * 0.7, 0.3)
        if dead:
            bleed(q, [(wr + d * 0.09, 0.06), (wr + d * 0.14, 0.05)])
            q.over((0.015, 0.012, 0.008), ss(0.150, 0.162, (q.P - wr) @ d) * 0.7)
        if big:
            setco(o, wr + (getco(o) - wr) * 2.0)
        paintmesh(o, q)
        pcs.append(o)
        jn = 4 if sd == "L" else 6
        out.append(Part(merge(pcs), jn, lambda V, el=el, n=(ax + lo) / np.linalg.norm(ax + lo): ss(-0.045, 0.045, (V - el) @ n), 2100 if big else 1150, 1.15))

    # legs, with the shoe
    for sd in "LR":
        hp, kn, an = P["hip" + sd], P["kn" + sd], P["an" + sd]
        pcs = []
        lg = s.get("leglen", 1.0)
        bareleg = dress or lg < 1
        if True:
            a = Sdf(0.02)
            a.cap(hp, kn, 0.070 * fat, 0.047, k=0.02).cap(kn, an, 0.050, 0.033, k=0.02).ell(kn + (0, -0.02, -0.12), (0.046, 0.05, 0.10), k=0.03)
            o = a.mesh(0.0048, None, "huidbeen", noise=lambda Q: 0.0018 * (n3(Q, 45, 3, 7) - 0.5) + wdef(Q))
            q = finish(skin(getco(o), tone, dead, seed + 6))
            paintmesh(o, q)
            pcs.append(o)
        if not dress or lg > 0:
            c = Sdf(0.03)
            tk = 1.0 if not s.get("thick") else 1.1
            c.cap(hp, kn, 0.088 * fat * tk, 0.064 * tk, k=0.03).cap(kn, an + (0, 0, 0.01), 0.062 * tk, 0.054 * tk, k=0.03)
            fo = folds((kn, an + (0, 0, 0.05), hp), 0.010)
            zt = 0.055 + (1 - lg) * 0.80

            def lpost(D, G, zt=zt):
                r_ = 0.10 * (n3(G * (1, 1, 0.4), 22, 3, seed + 8 + (sd == "R")) - 0.5) if dead else 0
                return np.maximum(D, zt + r_ - G[..., 2])

            o = c.mesh(0.0048, None, "pijp", noise=lambda Q: fo(Q) + wdef(Q), post=lpost)
            q = cloth(Paint(getco(o), (0, 0, 0), 0.9), *leg, seed=seed + 2, dirt=dirt)
            finish(q)
            if dead:
                q.over(hexc("3a3022"), ss(0.45, 0.05, q.P[:, 2]) * ss(0.35, 0.6, n3(q.P, 9, 3, 8)) * 0.8, 0.95)
            paintmesh(o, q)
            pcs.append(o)
        kind = s.get("shoe", ("schoen", "1c1a18"))
        g = Sdf(0.02)
        fw = np.array((0.02 if sd == "R" else -0.02, 1, 0))
        g.cap(an + (0, -0.015, -0.03), an + fw * 0.155 + (0, 0, -0.050), 0.044, 0.036)
        g.cap(an + (0, 0, 0.03), an + (0, 0, -0.03), 0.048, 0.05)
        if kind[0] == "laars":
            g.cap(an + (0, 0, 0.0), an + (0, 0.005, 0.20), 0.055, 0.066, k=0.03)
        g.sub(an + (0, 0.05, -0.19), (0.5, 0.5, 0.102), k=0.006)
        if kind[0] == "slof":
            g.sub(an + (0, -0.05, 0.06), (0.12, 0.10, 0.062), k=0.01)
        o = g.mesh(0.0042, None, "schoen", noise=lambda Q: 0.002 * (n3(Q, 40, 3, 3) - 0.5))
        q = Paint(getco(o), hexc(kind[1]), 0.55 if kind[0] != "slof" else 0.95)
        q.mul(0.75 + 0.5 * n3(q.P, 30, 3, 2))
        q.over((0.02, 0.018, 0.016), ss(0.030, 0.024, q.P[:, 2]))
        if dead:
            bleed(q, [(an + (0.02, 0.1, 0.0), 0.05)])
            q.over(hexc("3a3022"), ss(0.45, 0.65, n3(q.P, 20, 3, 18)) * 0.6, 0.95)
        paintmesh(o, q)
        pcs.append(o)
        jn = 8 if sd == "L" else 10
        out.append(Part(merge(pcs), jn, lambda V, kn=kn: ss(0.060, -0.060, V[:, 2] - kn[2]), 1050, 0.95))
    hd = zhead(s)
    zn = P["neck"][2]
    out.append(Part(hd, 2, lambda V: ss(zn - 0.03, zn + 0.05, V[:, 2]), s.get("koptris", 2900 if s.get("style") != "krul" else 3400), 1.75))
    return out


# ------------------------------------------------------------------ bake
def finish_person(name, parts, res=1024, scale=1.0):
    """dense parts -> one light object with pictures OUT/img/<name>_c.png, _n.png"""
    G_ = 6.0
    lows, highs = [], []
    for i, pt in enumerate(parts):
        lo = copy(pt.hi, "lo")
        lo.data.materials.clear()
        n = len(lo.data.polygons) * 2 if len(lo.data.polygons[0].vertices) == 4 else len(lo.data.polygons)
        n = sum(len(f.vertices) - 2 for f in lo.data.polygons)
        for a in list(lo.data.color_attributes):
            lo.data.color_attributes.remove(a)
        while lo.data.uv_layers:
            lo.data.uv_layers.remove(lo.data.uv_layers[0])
        md = lo.modifiers.new("dc", "DECIMATE")
        md.ratio = min(1, pt.tris / n)
        apply_mods(lo)
        V = getco(lo)
        w = np.clip(pt.weight(V), 0, 1)
        lay = lo.data.uv_layers.new(name="UVMap")
        l2 = lo.data.uv_layers.new(name="Bot")
        vi = np.zeros(len(lo.data.loops), int)
        lo.data.loops.foreach_get("vertex_index", vi)
        l2.data.foreach_set("uv", np.column_stack([np.full(len(V), pt.joint), w])[vi].ravel())
        lo.data.uv_layers.active_index = 0
        setco(lo, (V - (0, 0, 1)) * pt.uvs + (i * G_, 0, 0))
        setco(pt.hi, (getco(pt.hi) - (0, 0, 1)) * pt.uvs + (i * G_, 0, 0))
        lows.append(lo)
        highs.append(pt.hi)
    lo = merge(lows)
    lo.name = lo.data.name = name
    hi = merge(highs)
    me = lo.data
    me.uv_layers.active_index = 0
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    hi.data.polygons.foreach_set("use_smooth", [True] * len(hi.data.polygons))
    active(lo)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0.0025, area_weight=0.3)
    bpy.ops.object.mode_set(mode="OBJECT")
    # material that shows the painted colours
    m = bpy.data.materials.new("verf")
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    at = nt.nodes.new("ShaderNodeAttribute")
    at.attribute_name = "Col"
    nt.links.new(at.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(at.outputs["Alpha"], b.inputs["Roughness"])
    hi.data.materials.clear()
    hi.data.materials.append(m)
    bm = bpy.data.materials.new(name)
    bm.use_nodes = True
    me.materials.clear()
    me.materials.append(bm)
    tn = bm.node_tree.nodes.new("ShaderNodeTexImage")
    bm.node_tree.nodes.active = tn
    sc = bpy.context.scene
    for o in [q for q in bpy.context.view_layer.objects if q]:
        o.select_set(False)
        o.hide_render = o not in (lo, hi)
    hi.select_set(True)
    lo.select_set(True)
    bpy.context.view_layer.objects.active = lo
    sc.world.light_settings.distance = 0.10
    k = sc.render.bake
    k.use_selected_to_active = True
    k.cage_extrusion = 0.012
    k.max_ray_distance = 0.045
    k.margin = 6
    k.target = "IMAGE_TEXTURES"
    k.use_clear = True

    def run(kind, sp, **kw):
        im = bpy.data.images.new(kind, res, res, alpha=False, float_buffer=True)
        tn.image = im
        sc.cycles.samples = sp
        bpy.ops.object.bake(type=kind, **kw)
        a = np.zeros(res * res * 4, np.float32)
        im.pixels.foreach_get(a)
        bpy.data.images.remove(im)
        return a.reshape(res, res, 4)[..., :3]

    col = run("DIFFUSE", 2, pass_filter={"COLOR"})
    nor = run("NORMAL", 4, normal_space="TANGENT")
    rgh = run("ROUGHNESS", 1)
    occ = run("AO", 24)[..., :1]
    c = np.clip(col * (0.30 + 0.70 * np.clip(occ, 0, 1) ** 0.9), 0, 1)
    c = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - 0.055)
    from PIL import Image

    os.makedirs(OUT + "/img", exist_ok=True)
    for suf, a in (("c", c), ("n", np.concatenate([nor[..., :2], rgh[..., :1]], -1))):
        Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + 0.5).astype(np.uint8)).save(f"{OUT}/img/{name}_{suf}.png")
    bpy.data.objects.remove(hi, do_unlink=True)
    # back together
    V = getco(lo)
    i = np.round(V[:, 0] / G_).astype(int)
    u = np.array([pt.uvs for pt in parts])[i][:, None]
    V[:, 0] -= i * G_
    V = (V / u + (0, 0, 1)) * scale
    setco(lo, V)
    bm.node_tree.nodes.remove(tn)
    lo["pic"] = name
    for o in [q for q in bpy.context.view_layer.objects if q]:
        o.hide_render = False
    return lo


def joints(scale=1.0):
    """joint positions in game axes, in the order of BONES"""
    q = [J["pelvis"], J["chest"], J["neck"], J["shL"], J["elL"], J["shR"], J["elR"], J["hipL"], J["knL"], J["hipR"], J["knR"]]
    return [[round(a * scale, 4), round(c * scale, 4), round(-b * scale, 4)] for a, b, c in q]


def preview(ob, name, path, turn=0.0, res=(520, 900)):
    m = ob.data.materials[0]
    nt = m.node_tree
    p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    a, b = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeTexImage")
    a.image = bpy.data.images.load(f"{OUT}/img/{name}_c.png")
    b.image = bpy.data.images.load(f"{OUT}/img/{name}_n.png")
    b.image.colorspace_settings.name = "Non-Color"
    sp, cb, nm = nt.nodes.new("ShaderNodeSeparateColor"), nt.nodes.new("ShaderNodeCombineColor"), nt.nodes.new("ShaderNodeNormalMap")
    L = nt.links.new
    L(a.outputs[0], p.inputs["Base Color"])
    L(b.outputs[0], sp.inputs[0])
    L(sp.outputs[0], cb.inputs[0])
    L(sp.outputs[1], cb.inputs[1])
    cb.inputs[2].default_value = 1
    L(cb.outputs[0], nm.inputs["Color"])
    L(nm.outputs[0], p.inputs["Normal"])
    L(sp.outputs[2], p.inputs["Roughness"])
    d = 3.3
    shot(path + "_a.png", cam=(math.sin(turn) * d, math.cos(turn) * d, 1.35), look=(0, 0, 0.92), fov=36, res=res, spp=24, sun=3.2, sky=0.5)
    shot(path + "_b.png", cam=(math.sin(turn) * 0.75, math.cos(turn) * 0.75, 1.68), look=(0, 0.0, 1.60), fov=32, res=(700, 900), spp=24, sun=3.2, sky=0.5)
    for n in (a, b, sp, cb, nm):
        nt.nodes.remove(n)
