"""Hands and people, grown from blended capsules (signed distance fields) in Blender."""
from lib import *

FING = {  # knuckle position, phalanx lengths, radius
    "i": ((-0.031, 0.046, 0.000), (0.046, 0.028, 0.024), 0.0106),
    "m": ((-0.010, 0.051, 0.002), (0.051, 0.032, 0.025), 0.0110),
    "r": ((0.012, 0.047, 0.000), (0.047, 0.030, 0.025), 0.0104),
    "p": ((0.032, 0.038, -0.004), (0.037, 0.022, 0.022), 0.0092),
}


def rx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def rz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def ry(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def hand(name, curl=(70, 85, 45), curls=None, spread=4, thumb=((-0.6, 0.75, -0.55), (0.35, 0.8, -0.65), (0.75, 0.45, -0.6)), fat=1.03, m=None, m2=None,
         armor=None, cuff=0.10, res=0.0017, tris=5200, wrist=0.0, arm=None, armlen=0.30, armdir=None):
    """A right hand: palm down, fingers along +y, thumb on -x. Angles in degrees.
    m = glove or skin, m2 = palm/finger pads, armor = knuckle guard, arm = sleeve material."""
    s = Sdf(0.008)
    s.ell((0.001, 0.012, 0.0), (0.041 * fat, 0.052, 0.0135 * fat), k=0.012)
    s.ell((-0.024, -0.008, -0.010), (0.020, 0.036, 0.017), rot=(0, 0, 0.25), k=0.014)  # ball of the thumb
    s.ell((0.028, -0.004, -0.009), (0.017, 0.038, 0.015), k=0.014)
    tips = {}
    knuck = []
    for j, (f, (p, L, r)) in enumerate(FING.items()):
        cu = curls[f] if curls and f in curls else curl
        p = np.array(p)
        R = rz(math.radians((1.5 - j) * spread))
        a = 0
        q = p
        r *= fat
        s.cap(p * (0.55, 0.3, 0.6), p, r * 1.05, r * 1.12, k=0.008)
        knuck.append((p, r))
        for i in range(3):
            a -= math.radians(cu[i])
            d = R @ rx(a) @ np.array([0, 1, 0])
            q2 = q + d * L[i]
            s.cap(q, q2, r * (1.06 - 0.07 * i), r * (0.99 - 0.08 * i), k=0.004)
            q = q2
        tips[f] = q
    p = np.array((-0.030, -0.018, -0.008))
    r = 0.0128 * fat
    for i, (d, l) in enumerate(zip(thumb, (0.038, 0.032, 0.024))):
        d = np.array(d, float)
        q = p + d / np.linalg.norm(d) * l
        s.cap(p, q, r * (1.1 - 0.08 * i), r * (1.02 - 0.08 * i), k=0.007)
        p = q
    # wrist
    W = rx(math.radians(wrist))
    w0 = np.array((0.0, -0.030, -0.002))
    w1 = w0 + W @ np.array((0, -0.055, 0))
    if armdir is not None:  # the wrist also bends sideways
        w1 = w0 + np.array(armdir, float) / np.linalg.norm(armdir) * 0.050
    s.cap(w0, w1, 0.026 * fat, 0.027 * fat, k=0.02)
    ob = s.mesh(res, m, name, smooth=2)
    decimate(ob, min(1, tris / max(1, len(ob.data.polygons))))
    boxuv(ob, 1.0)
    co = getco(ob)
    # wrinkles and darker folds near the joints, lighter knuckles
    n = fbm(co[:, 0] * 160 + co[:, 2] * 90, co[:, 1] * 160, 3)
    setcol(ob, np.repeat((0.82 + 0.36 * n)[:, None], 3, 1))
    parts = [ob]
    if armor:
        g = Sdf(0.006)
        for q, r in knuck:
            g.ell(q + np.array((0, -0.004, r * 0.50)), (0.0112, 0.021, 0.0085), k=0.011)
        a = g.mesh(0.0014, armor, "kn")
        decimate(a, 0.3)
        parts.append(a)
        for f, (q, L, r) in FING.items():  # protectors on the first phalanx
            pass
    if arm:
        L = armlen
        d = W @ np.array((0, -1, 0))
        up = W @ np.array((0, 0, 1))
        if armdir is not None:
            d = np.array(armdir, float) / np.linalg.norm(armdir)
        sl = Sdf(0.012)
        c0 = w1 - d * 0.012
        sl.cap(c0, c0 + d * L * 0.5, 0.036, 0.047).cap(c0 + d * L * 0.5, c0 + d * L, 0.047, 0.056)
        def fold(P):
            l, u, x = P @ d, P @ up, P[..., 0]
            w = fbm(x * 22 + 3, l * 16, 3, 4) * 3
            return -0.0075 * (fbm(l * 46 + w, (x * 13 + u * 15) + w * 0.4, 3, 8, ridged=True) - 0.42) + 0.0012 * (fbm(l * 180, x * 180 + u * 90, 2) - 0.5)

        a = sl.mesh(0.0042, arm, "sleeve", noise=fold)
        decimate(a, min(1, 3000 / len(a.data.polygons)))
        boxuv(a)
        parts.append(a)
        if m2:  # cuff with a strap
            c = tube([w1 - d * 0.035, w1 - d * 0.010, w1 + d * 0.030, w1 + d * 0.032, w1 + d * 0.028], r=[0.0285, 0.037, 0.0505, 0.0515, 0.049], seg=30, n=3, m=m2)
            st = tube([w1 - d * 0.022, w1 - d * 0.021, w1 - d * 0.003, w1 - d * 0.002], r=[0.030, 0.0365, 0.0400, 0.035], seg=30, n=2, m=armor or m2, sm=False)
            tab = box((0.030, 0.021, 0.005), w1 - d * 0.013 + up * 0.0385, rot=(math.radians(wrist) + 0.14, 0, 0.12), bv=0.0018, m=armor or m2)
            parts += [c, st, tab]
    return join(parts, name)


def folds(joints=(), amp=0.006, freq=1.0):
    """cloth creases: sharp ridges that run across the limb, strongest near the joints"""
    J = [np.array(j, float) for j in joints]

    def f(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]
        w = fbm(x * 9 + 5, z * 7 + y * 6, 3, 5) * 3.2
        r = fbm(z * 17 * freq + w, (x * 6 + y * 8) * freq + w * 0.4, 3, 9, ridged=True) - 0.42
        k = 0.45
        for j in J:
            k = k + 0.9 * np.exp(-np.sum((P - j) ** 2, -1) / 0.011)
        return -amp * r * np.minimum(k, 1.5) + 0.0016 * (fbm(x * 60, z * 60 + y * 50, 2, 3) - 0.5)

    return f


# ------------------------------------------------------------------ people
SKIN = {"licht": "d9a583", "midden": "b57f5a", "donker": "7a4e34"}


def head(name, skin="licht", hair="4a3524", style="kort", beard=None, age=0.0, glasses=False, female=False, m_extra=None, res=0.0042, wrinkle=0.0):
    """Head with the chin at z=0, looking along +y. Returns parts."""
    S = mat("huid_" + skin, hexc(SKIN[skin]), 0.52)
    j = 0.90 if female else 1.0
    s = Sdf(0.02)
    s.ell((0, -0.012, 0.130), (0.076, 0.094, 0.086), k=0.02)
    s.ell((0, 0.030, 0.062), (0.054 * j, 0.056, 0.062), k=0.03)
    s.ell((0, 0.055, 0.020), (0.026 * j, 0.026, 0.020), k=0.028)  # chin
    for x in (-1, 1):
        s.ell((x * 0.036, 0.042, 0.066), (0.022, 0.024, 0.022), k=0.022)  # cheeks
        s.ell((x * 0.044 * j, 0.004, 0.038), (0.013, 0.028, 0.022), k=0.025)  # jaw
        s.ell((x * 0.030, 0.070, 0.112), (0.028, 0.016, 0.010), k=0.014)  # brow
    s.cap((0, 0.076, 0.104), (0, 0.098, 0.070), 0.0085, 0.0118, k=0.012)  # nose
    for x in (-1, 1):
        s.ell((x * 0.011, 0.088, 0.066), (0.008, 0.010, 0.0075), k=0.006)
        s.sub((x * 0.031, 0.093, 0.0955), (0.0165, 0.015, 0.0105), k=0.012)  # eye sockets
        s.ell((x * 0.0775, -0.012, 0.082), (0.0075, 0.018, 0.029), rot=(0.2, 0, x * -0.35), k=0.006)  # ears
    s.ell((0, 0.079, 0.0435), (0.021, 0.010, 0.0062), k=0.008)
    s.ell((0, 0.077, 0.0335), (0.018, 0.010, 0.0062), k=0.007)
    s.sub((0, 0.0905, 0.0385), (0.022, 0.006, 0.0014), k=0.003)
    s.cap((0, -0.030, 0.06), (0, -0.042, -0.09), 0.052 * j, 0.056 * j, k=0.03)
    ob = s.mesh(res, S, name, smooth=2)
    decimate(ob, 0.55)
    co = getco(ob)
    c = np.ones((len(co), 3))

    def blob(p, r, col, a=1.0):
        d = np.linalg.norm((co - np.array(p)) / np.array(r), axis=1)
        w = np.clip(1.4 - d, 0, 1) * a
        c[:] = c * (1 - w[:, None]) + c * np.array(col) * w[:, None]

    blob((0, 0.085, 0.0385), (0.022, 0.02, 0.009), (0.66, 0.36, 0.36) if not female else (0.75, 0.22, 0.25), 1.0)
    for x in (-1, 1):
        blob((x * 0.042, 0.06, 0.064), (0.024, 0.04, 0.022), (1.0, 0.80, 0.76), 0.6)
        blob((x * 0.031, 0.086, 0.094), (0.022, 0.03, 0.014), (0.80, 0.66, 0.62), 0.7)
    blob((0, 0.1, 0.070), (0.015, 0.02, 0.012), (1.0, 0.82, 0.78), 0.6)
    if beard:
        n = fbm(co[:, 0] * 300, co[:, 2] * 300 + co[:, 1] * 200, 2)
        w = np.clip((0.062 - co[:, 2]) * 50, 0, 1) * np.clip((co[:, 1] - 0.0) * 40, 0, 1) * np.clip((co[:, 2] + 0.01) * 60, 0, 1) * (0.55 + 0.45 * n)
        lip = np.linalg.norm((co - (0, 0.085, 0.038)) / (0.02, 0.03, 0.008), axis=1)
        w *= np.clip(lip - 0.7, 0, 1)
        c = c * (1 - w[:, None]) + np.array(hexc(beard)) / np.array(hexc(SKIN[skin])) * w[:, None]
    c *= (0.93 + 0.14 * fbm(co[:, 0] * 60, co[:, 2] * 60, 3))[:, None]
    setcol(ob, c)
    parts = [ob]
    W, I, B = mat("oogwit", hexc("e9e4dc"), 0.25), mat("iris", hexc("4a6a7c"), 0.2), mat("pupil", (0.005, 0.005, 0.005), 0.1)
    H = mat("haar_" + hair, hexc(hair), 0.62, tex="bark", uv=12.0)
    lid = lambda lo, hi, x: place(lathe([(0.0136 * math.cos(e), 0.0136 * math.sin(e)) for e in np.linspace(math.radians(lo), math.radians(hi), 7)], 18, S, angle=180), (x * 0.031, 0.0735, 0.0955), (math.radians(-14), 0, 0))
    for x in (-1, 1):
        parts.append(sphere(0.0125, (x * 0.031, 0.0735, 0.0955), seg=14, rings=9, m=W))
        parts.append(sphere(0.0064, (x * 0.031, 0.0813, 0.0952), (1, 0.75, 1), seg=12, rings=7, m=I))
        parts.append(sphere(0.0033, (x * 0.031, 0.0849, 0.0952), (1, 0.6, 1), seg=10, rings=6, m=B))
        parts += [lid(26, 88, x), lid(-88, -8, x)]
        parts.append(tube([(x * 0.031 + q * 0.0128, 0.0735 + 0.0137 * math.cos(math.radians(16 + 50 * abs(q))) * math.cos(q * 1.2), 0.0955 + 0.0062 - 0.0035 * q * q) for q in (-1, -0.5, 0, 0.5, 1)], r=0.0011, seg=5, n=3, m=B))
        parts.append(tube([(x * 0.013, 0.0905, 0.1115), (x * 0.032, 0.0915, 0.1155), (x * 0.049, 0.077, 0.110)], r=[0.0028, 0.0042, 0.0016], seg=6, n=4, m=H, flat=0.6))
    if style != "kaal":
        h = Sdf(0.02)
        h.ell((0, -0.020, 0.142), (0.083, 0.099, 0.088), k=0.02)
        if style in ("lang", "paard"):
            h.ell((0, -0.062, 0.080), (0.080, 0.055, 0.085), k=0.03)
        if style == "lang":
            for x in (-1, 1):
                h.cap((x * 0.066, -0.020, 0.10), (x * 0.075, -0.030, -0.06), 0.026, 0.020, k=0.03)
            h.ell((0, -0.072, -0.03), (0.074, 0.034, 0.075), k=0.03)
        if style == "paard":
            h.path([(0, -0.10, 0.15), (0, -0.145, 0.12), (0, -0.15, 0.02), (0, -0.13, -0.06)], [0.022, 0.028, 0.024, 0.008], k=0.02)
        h.sub((0, 0.118, 0.070), (0.078, 0.092, 0.098), rot=(0.16, 0, 0), k=0.012)
        if style == "kort":
            h.sub((0, -0.02, 0.00), (0.2, 0.2, 0.075), k=0.02)
        ns = lambda P: -0.006 * (fbm(P[..., 0] * 210 + 14 * fbm(P[..., 2] * 9, P[..., 1] * 9, 2), P[..., 1] * 26 + P[..., 2] * 30, 3, 4, ridged=True) - 0.45)
        a = h.mesh(0.0042, H, "hair", noise=ns)
        if len(a.data.polygons):
            decimate(a, 0.5)
            boxuv(a)
            parts.append(a)
    if glasses:
        gm, gl = mat("montuur", (0.01, 0.01, 0.01), 0.25), mat("zonneglas", (0.01, 0.012, 0.015), 0.06, 0.2)
        for x in (-1, 1):
            parts.append(sphere(0.024, (x * 0.032, 0.0925, 0.0945), (1, 0.28, 0.82), rot=(0, 0, x * -0.22), seg=16, rings=8, m=gl))
            parts.append(tube([(x * 0.055, 0.086, 0.098), (x * 0.076, 0.04, 0.098), (x * 0.079, -0.01, 0.092)], r=0.0022, seg=6, n=3, m=gm))
        parts.append(tube([(-0.012, 0.099, 0.098), (0, 0.101, 0.101), (0.012, 0.099, 0.098)], r=0.0022, seg=6, n=3, m=gm))
    return parts


def helmet(color="b02018", loc=(0, -0.004, 0.115), visor=True, open_=True):
    """Round sports helmet over a head from head()."""
    m = mat("helm_" + color, hexc(color), 0.25)
    s = Sdf(0.02)
    s.ell(loc, (0.112, 0.130, 0.118))
    s.sub((0, 0.13, loc[2] - 0.075), (0.105, 0.105, 0.080), k=0.012)
    s.sub((0, 0.0, loc[2] - 0.15), (0.2, 0.2, 0.085), k=0.01)
    s.sub((loc[0], loc[1], loc[2] - 0.01), (0.090, 0.108, 0.100), k=0.004)
    a = s.mesh(0.005, m, "helm")
    decimate(a, 0.5)
    p = [a]
    st = mat("riem", (0.02, 0.02, 0.02), 0.8)
    for x in (-1, 1):
        p.append(tube([(x * 0.088, 0.02, 0.06), (x * 0.075, 0.035, 0.02), (x * 0.03, 0.045, -0.008), (0, 0.048, -0.012)], r=0.005, seg=6, n=5, m=st, flat=0.4))
    return p


STAND = dict(
    pelvis=(0, 0, 0.95), chest=(0, -0.005, 1.30), neck=(0, -0.015, 1.50),
    shL=(-0.185, -0.01, 1.43), shR=(0.185, -0.01, 1.43),
    elL=(-0.25, -0.03, 1.14), elR=(0.25, -0.03, 1.14),
    wrL=(-0.27, 0.06, 0.89), wrR=(0.27, 0.06, 0.89),
    hipL=(-0.095, 0, 0.93), hipR=(0.095, 0, 0.93),
    knL=(-0.105, 0.02, 0.50), knR=(0.105, 0.02, 0.50),
    anL=(-0.11, -0.02, 0.09), anR=(0.11, -0.02, 0.09),
)


def simple_hand(p, el, m, fist=False, side=1):
    """small hand at the wrist p, pointing away from the elbow"""
    p, el = np.array(p, float), np.array(el, float)
    d = (p - el) / np.linalg.norm(p - el)
    u = np.cross(d, (0, 1, 0.01))
    u /= np.linalg.norm(u)
    w = np.cross(d, u)
    s = Sdf(0.01)
    s.cap(p - d * 0.03, p + d * 0.02, 0.026, 0.030)
    s.cap(p + d * 0.03, p + d * 0.075, 0.034, 0.030, k=0.02)
    if fist:
        s.ell(p + d * 0.07, (0.042, 0.042, 0.042))
    else:
        for i, o in enumerate((-0.024, -0.008, 0.008, 0.024)):
            a = p + d * 0.085 + w * o
            s.cap(a, a + d * (0.062 - 0.007 * abs(i - 1.3)) + u * 0.012, 0.0098, 0.0075, k=0.004)
        s.cap(p + d * 0.04 + w * 0.026, p + d * 0.082 + w * 0.056, 0.0115, 0.0085, k=0.01)
    a = s.mesh(0.0052, m, "hnd", smooth=1)
    decimate(a, 0.7)
    return a


def person(name, pose=None, top="2b3a4f", legs="2b2f38", shoes="1c1a18", skin="licht", headkw=None, gloves=None, fat=1.0, scale=1.0, coat=False, vest=None,
           split=(), female=False, helm=None, extra=None, headrot=(0, 0, 0), fist=False, bare_arms=False, dress=False, res=0.011, tris=15000):
    """A dressed adult, feet at z=0, facing +y. `split` = limbs that become child objects with
    their origin in the shoulder, so that the game can move them (armL, armR)."""
    P = {k: np.array(v, float) for k, v in {**STAND, **(pose or {})}.items()}
    T_ = mat("top_" + top, hexc(top), 0.86, tex="fabric", uv=22)
    B_ = mat("broek_" + legs, hexc(legs), 0.88, tex="fabric", uv=22)
    S_ = mat("schoen_" + shoes, hexc(shoes), 0.55)
    H_ = mat("handschoen_" + gloves, hexc(gloves), 0.7, tex="leather", uv=4.0) if gloves else mat("huid_" + skin, hexc(SKIN[skin]), 0.52)
    SK = mat("huid_" + skin, hexc(SKIN[skin]), 0.52)
    f = fat
    body, arms = [], {}
    t = Sdf(0.05)
    w = 0.92 if female else 1.0
    up = P["neck"] - P["pelvis"]
    tl = np.array(Vector((0, 0, 1)).rotation_difference(Vector(up)).to_euler())
    t.ell(P["chest"] + (0, 0, 0.03), (0.165 * w * f, 0.112 * f, 0.190), rot=tl, k=0.05)
    t.ell(P["pelvis"] * 0.5 + P["chest"] * 0.5, (0.140 * w * f, 0.108 * f, 0.170), rot=tl, k=0.06)
    t.ell(P["pelvis"] + (0, 0, 0.02), (0.150 * f, 0.112 * f, 0.105), k=0.05)
    if f > 1.08:
        t.ell(P["pelvis"] * 0.55 + P["chest"] * 0.45 + (0, 0.055 * f, 0), (0.125 * f, 0.10 * f, 0.13), k=0.06)
    if female:
        t.ell(P["chest"] + (0, 0.075, 0.03), (0.125, 0.060, 0.070), k=0.05)
    t.cap(P["shL"] * 0.9 + P["neck"] * 0.1, P["shR"] * 0.9 + P["neck"] * 0.1, 0.066 * f ** 0.5, 0.066 * f ** 0.5, k=0.05)
    t.cap(P["neck"] - (0, 0, 0.05), P["neck"] - (0, 0, -0.01), 0.068, 0.060, k=0.04)
    if coat:
        for a, b in (("hipL", "knL"), ("hipR", "knR")):
            t.cap(P[a], P[a] * 0.55 + P[b] * 0.45, 0.115 * f, 0.128 * f, k=0.06)
    if dress:
        t.cap(P["pelvis"], (P["knL"] + P["knR"]) / 2, 0.15, 0.20, k=0.08)
    hem = P["pelvis"][2] - (0.10 if coat else 0.075)
    if not dress:  # the jacket hangs loose over the hips
        t.ell((P["pelvis"][0], P["pelvis"][1], hem + 0.03), (0.163 * f, 0.125 * f, 0.13), k=0.05)
    tcut = (lambda D, G: D) if dress or coat else (lambda D, G: np.maximum(D, hem - G[..., 2]))
    body.append(("t", t.mesh(res * 0.8, T_, "torso", noise=folds((P["shL"] * 0.8, P["shR"] * 0.8, P["pelvis"] + (0, 0, 0.12)), 0.008), post=tcut)))
    for sd in "LR":
        a = Sdf(0.03)
        a.cap(P["sh" + sd], P["el" + sd], 0.060 * f ** 0.5, 0.047 * f ** 0.5, k=0.03)
        if not bare_arms:
            a.cap(P["el" + sd], P["wr" + sd], 0.047 * f ** 0.5, 0.036, k=0.03)
        ar = [a.mesh(res * 0.8, T_, "arm", noise=folds((P["el" + sd], P["wr" + sd]), 0.007, 1.3))]
        if bare_arms:
            b = Sdf(0.02).cap(P["el" + sd] * 0.8 + P["sh" + sd] * 0.2, P["wr" + sd], 0.040, 0.027).mesh(0.007, SK, "fore")
            ar.append(b)
        for q in ar:
            decimate(q, 0.45)
        ar.append(simple_hand(P["wr" + sd], P["el" + sd], H_, fist))
        arms[sd] = ar
    l = Sdf(0.03)
    lsplit = [sd for sd in "LR" if "leg" + sd in split]
    for sd in "LR":
        if sd in lsplit:
            continue
        l.cap(P["hip" + sd], P["kn" + sd], 0.088 * f, 0.062, k=0.03).cap(P["kn" + sd], P["an" + sd] + (0, 0, 0.01), 0.060, 0.049, k=0.03)
    l.ell(P["pelvis"] - (0, 0, 0.02), (0.140 * f, 0.105 * f, 0.09), k=0.05)
    body.append(("l", l.mesh(res, B_, "legs", noise=folds((P["knL"], P["knR"], P["anL"] + (0, 0, 0.05), P["anR"] + (0, 0, 0.05), P["pelvis"]), 0.008))))
    legs_ = {}
    for sd in lsplit:  # loose legs, so that somebody can walk
        q = Sdf(0.03).cap(P["hip" + sd], P["kn" + sd], 0.088 * f, 0.062, k=0.03).cap(P["kn" + sd], P["an" + sd] + (0, 0, 0.01), 0.060, 0.049, k=0.03)
        o = q.mesh(res, B_, "leg", noise=folds((P["kn" + sd], P["an" + sd] + (0, 0, 0.05)), 0.008))
        decimate(o, 0.42)
        boxuv(o)
        legs_[sd] = [o]
    out = []
    for _, o in body:
        decimate(o, 0.42)
        boxuv(o)
        out.append(o)
    for sd in "LR":
        an = P["an" + sd]
        s = Sdf(0.02)
        fwd = np.array((0.02 if sd == "R" else -0.02, 1, 0))
        s.cap(an + (0, -0.015, -0.03), an + fwd * 0.155 + (0, 0, -0.050), 0.044, 0.036)
        s.cap(an + (0, 0, 0.03), an + (0, 0, -0.03), 0.048, 0.05)
        s.sub(an + (0, 0.05, -0.19), (0.5, 0.5, 0.102), k=0.006)
        o = s.mesh(0.0085, S_, "shoe")
        decimate(o, 0.5)
        (legs_[sd] if sd in legs_ else out).append(o)
    hd = head("head", skin=skin, female=female, **(headkw or {}))
    if helm:
        hd += helmet(helm)
    R = np.array(Euler(headrot).to_matrix())
    base = P["neck"] + np.array((0, 0.022, 0.065))
    for o in hd:
        setco(o, getco(o) @ R.T + base)
    out += hd
    if vest:
        vm = mat("vest_" + vest, hexc(vest), 0.7, tex="fabric", uv=6.0)
        zt = P["neck"][2] - 0.045
        lo = P["pelvis"][2] + 0.0

        def cut(D, G):
            x, y, z = np.abs(G[..., 0]), G[..., 1], G[..., 2]
            arm = 0.075 - np.hypot(x - 0.215, (z - zt + 0.13) * 0.55)  # arm holes
            neck = 0.10 - np.hypot(x, (z - zt) * 0.8 - 0.02) - 0.4 * np.maximum(0, -y)
            slit = np.where(y > 0, 0.0035 - x, -1)
            return np.maximum.reduce([D - 0.012, lo - z, z - zt - 0.02, arm, neck, slit])

        o = t.mesh(0.009, vm, "vest", post=cut)
        rf = mat("reflex", hexc("c9ccd0"), 0.35, 0.3)
        for zz in (lo + 0.09, lo + 0.22):
            q = t.mesh(0.009, rf, "band", post=lambda D, G: np.maximum.reduce([D - 0.0145, np.abs(G[..., 2] - zz) - 0.024, 0.004 - np.where(G[..., 1] > 0, np.abs(G[..., 0]), 1)]))
            decimate(q, 0.4)
            out.append(q)
        decimate(o, 0.5)
        boxuv(o)
        out.append(o)
    if extra:
        out += extra(P)
    if not dress:
        cz = P["neck"] + np.array((0, 0.004, -0.012))
        out.append(place(lathe([(0.066, -0.035), (0.070, 0.0), (0.071, 0.028), (0.067, 0.030), (0.064, 0.0)], 24, T_), cz, (-0.18, 0, 0), (1, 1.05, 1)))
    kids = []
    for sd in "LR":
        if "arm" + sd in split:
            o = join(arms[sd], f"{name}_arm{sd}")
            piv = P["sh" + sd]
            setco(o, getco(o) - piv)
            o.location = piv * scale
            o.data.transform(Matrix.Scale(scale, 4))
            kids.append(o)
        else:
            out += arms[sd]
    for sd, q in legs_.items():
        o = join(q, f"{name}_leg{sd}")
        piv = P["hip" + sd]
        setco(o, getco(o) - piv)
        o.location = piv * scale
        o.data.transform(Matrix.Scale(scale, 4))
        kids.append(o)
    ob = join(out, name)
    if len(ob.data.polygons) > tris:
        decimate(ob, tris / len(ob.data.polygons))
    ob.data.transform(Matrix.Scale(scale, 4))
    for o in kids:
        o.parent = ob
    return ob
