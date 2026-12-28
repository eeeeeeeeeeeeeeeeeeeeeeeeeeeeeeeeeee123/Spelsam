"""People for every country: one flat material with the colours in the vertices, loose arms and legs, so that
the game can draw a whole crowd with a handful of draw calls. mensen.py <name> ...: one part file per call."""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from common import *

ALLES = ("armL", "armR", "legL", "legR")
KL = lambda c, r=0.8: mat("kl_" + c, hexc(c), r)


def strohoed(P, c="d8bf86", band="2a4a7a", y=0.0):
    b = P["neck"] + np.array((0, 0.015, 0.232 + y))
    return [lathe([(0.19, -0.012), (0.185, 0.0), (0.10, 0.012), (0.098, 0.09), (0.075, 0.115), (0, 0.118)], 20, KL(c), loc=b, rot=(-0.06, 0, 0)), lathe([(0.102, 0.012), (0.103, 0.045), (0.099, 0.046)], 20, KL(band), loc=b, rot=(-0.06, 0, 0))]


def pet(P, c="1c2a4a"):
    b = P["neck"] + np.array((0, 0.005, 0.225))
    return [lathe([(0.100, 0), (0.104, 0.03), (0.09, 0.075), (0, 0.085)], 18, KL(c), loc=b), place(cyl(0.095, 0.008, seg=18, m=KL(c)), b + (0, 0.075, 0.004), (-0.15, 0, 0))]


def camera(P):
    c = P["chest"] + np.array((0, 0.15, -0.06))
    return [box((0.12, 0.05, 0.075), c, bv=0.008, seg=1, m=KL("141414", 0.4)), cyl(0.028, 0.05, c + (0, 0.045, 0), "y", seg=12, m=KL("222222", 0.3)), tube([c + (-0.06, 0, 0.03), c + (-0.09, -0.06, 0.22), P["neck"] + (-0.05, -0.05, 0.02)], r=0.006, seg=4, n=4, m=KL("141414")), tube([c + (0.06, 0, 0.03), c + (0.09, -0.06, 0.22), P["neck"] + (0.05, -0.05, 0.02)], r=0.006, seg=4, n=4, m=KL("141414"))]


def rugzak(P, c="b0502a"):
    c0 = P["chest"] + np.array((0, -0.19, 0.0))
    return [box((0.30, 0.17, 0.42), c0, bv=0.05, m=KL(c)), box((0.22, 0.06, 0.18), c0 + (0, -0.10, -0.08), bv=0.03, seg=1, m=KL(c))]


def bloemen(P):
    """flowers on the holiday shirt"""
    rng, o = np.random.default_rng(3), []
    for i in range(34):
        a, z = rng.uniform(0, 2 * math.pi), rng.uniform(0.98, 1.44)
        r = (0.150 + 0.03 * math.sin((z - 0.95) * 6), 0.118)
        p = (r[0] * math.cos(a) * 1.08, r[1] * math.sin(a) * 1.08 - 0.004, z)
        o.append(sphere(0.026, p, (1, 1, 1), seg=7, rings=5, m=KL(["f0d040", "f4f0e4", "e85a3a"][i % 3])))
    return o


W = {
    "henk": dict(top="d8702a", legs="b8a888", shoes="5a3a22", skin="licht", bare_arms=True, fat=1.17, headkw=dict(hair="d8d4cc", style="kaal", beard="cfccc4", age=1.0, glasses=False), extra=lambda P: strohoed(P, band="8a1a1a") + bloemen(P) + camera(P)),
    "toerist": dict(top="e8e0d0", legs="8a9ab0", shoes="f0f0ec", skin="licht", bare_arms=True, headkw=dict(hair="5a4028", style="kort", glasses=True), extra=lambda P: rugzak(P)),
    "dame": dict(top="8a1f3a", legs="1c1c20", shoes="1a1a1a", skin="licht", female=True, headkw=dict(hair="3a2414", style="lang")),
    "heer": dict(top="3a3f48", legs="2a2c32", shoes="1a1410", skin="licht", coat=True, headkw=dict(hair="8a8680", style="kort")),
    "vrouw": dict(top="2a6a7a", legs="d8cdb8", shoes="7a4a2a", skin="donker", female=True, headkw=dict(hair="100c0a", style="paard")),
    "man": dict(top="4a6a3a", legs="3a3a3e", shoes="3a2a1a", skin="donker", headkw=dict(hair="100c0a", style="kort", beard="100c0a")),
    "ober": dict(top="f0eee8", legs="141416", shoes="101010", skin="licht", headkw=dict(hair="1a1410", style="kort"), extra=lambda P: [box((0.30, 0.02, 0.50), P["pelvis"] + (0, 0.13, -0.18), bv=0.01, seg=1, m=KL("f4f2ee")), box((0.10, 0.02, 0.04), P["neck"] + (0, 0.085, -0.06), m=KL("101010"))]),
    "agent": dict(top="1c2a4a", legs="161c2c", shoes="101010", skin="licht", headkw=dict(hair="2a1c10", style="kort"), extra=lambda P: pet(P)),
    "tegast": dict(top="c89a3a", legs="4a3a5a", shoes="2a1a10", skin="donker", female=True, dress=True, headkw=dict(hair="1a100a", style="lang")),
}
def tulband(P, c="c8501e"):
    b = P["neck"] + np.array((0, 0.0, 0.235))
    o = [lathe([(0.02, 0.10), (0.085, 0.09), (0.125, 0.045), (0.130, 0.0), (0.105, -0.035)], 20, KL(c), loc=b, rot=(0.12, 0, 0))]
    for i in range(5):
        a = 0.5 + i * 0.25
        o.append(tube([b + (0.122 * math.cos(t), 0.128 * math.sin(t), 0.012 + 0.055 * math.sin(t * 1.0 + a) * (0.6 + 0.1 * i)) for t in np.linspace(0, 2 * math.pi, 15)], r=0.017, seg=6, n=1, m=KL(c)))
    return o


def zuidwester(P, c="e0b818"):
    b = P["neck"] + np.array((0, -0.01, 0.20))
    return [lathe([(0.17, -0.06), (0.165, -0.045), (0.112, 0.015), (0.105, 0.07), (0.07, 0.105), (0, 0.112)], 20, KL(c), loc=b, rot=(-0.12, 0, 0))]


def das(P, c="8a1f24"):
    n = P["neck"]
    return [box((0.045, 0.012, 0.36), n + (0, 0.115, -0.24), (0.10, 0, 0), bv=0.004, seg=1, m=KL(c)), box((0.05, 0.02, 0.04), n + (0, 0.085, -0.045), bv=0.006, seg=1, m=KL(c))]


def bivak(P, c="2a2a22"):
    b = P["neck"] + np.array((0, 0.0, 0.0))
    return [lathe([(0.095, -0.02), (0.10, 0.03), (0.098, 0.075), (0.09, 0.10)], 18, KL(c), loc=b + (0, 0.018, 0.02))]


W["stroper"] = dict(top="4a4a30", legs="3a3826", shoes="1a1610", skin="donker", headkw=dict(hair="0c0a08", style="kort"), extra=lambda P: pet(P, "3a3a24") + bivak(P, "6a2a1a"))
W["stroper2"] = dict(top="5a4a34", legs="2e3226", shoes="1a1610", skin="licht", bare_arms=True, headkw=dict(hair="2a1a10", style="kort", beard="2a1a10"), extra=lambda P: strohoed(P, "5a4a30", "2a2018") + bivak(P, "2a2a22"))
W["ranger"] = dict(top="6a7a4a", legs="5a5a3a", shoes="3a2a18", skin="donker", headkw=dict(hair="0c0a08", style="kort"), extra=lambda P: strohoed(P, "7a6a44", "3a3020") + rugzak(P, "4a4a2a"))
W["indier"] = dict(top="e8e2d2", legs="e8e2d2", shoes="6a4a2a", skin="donker", coat=True, headkw=dict(hair="101010", style="kort", beard="1a1614"), extra=lambda P: tulband(P))
W["indiase"] = dict(top="b01a5a", legs="b01a5a", shoes="c89a3a", skin="donker", female=True, dress=True, headkw=dict(hair="0c0a0a", style="lang"), extra=lambda P: [tube([P["neck"] + (-0.16, 0.05, -0.02), P["chest"] + (-0.02, 0.16, 0.05), P["pelvis"] + (0.17, 0.10, 0.10), P["pelvis"] + (0.20, -0.06, -0.10)], r=[0.045, 0.06, 0.06, 0.05], seg=8, n=5, m=KL("e0a030"), flat=0.5)])
W["indier2"] = dict(top="3a6a9a", legs="8a7a5a", shoes="4a3018", skin="donker", headkw=dict(hair="101010", style="kort"), extra=lambda P: tulband(P, "e0b030"))
W["kantoor"] = dict(top="f0f0ec", legs="1e222c", shoes="101010", skin="licht", headkw=dict(hair="0e0c0c", style="kort", glasses=True), extra=lambda P: das(P))
W["kantoorv"] = dict(top="d8dce4", legs="2a2c38", shoes="16161a", skin="licht", female=True, headkw=dict(hair="0e0c0c", style="lang"))
W["kantoor2"] = dict(top="2a3040", legs="1e222c", shoes="101010", skin="licht", coat=True, headkw=dict(hair="4a4a4a", style="kort"), extra=lambda P: das(P, "2a5a8a"))
W["cowboy"] = dict(top="a83a2a", legs="3a4a68", shoes="5a3418", skin="licht", headkw=dict(hair="8a6a3a", style="kort", beard="8a6a3a"), extra=lambda P: strohoed(P, "8a6238", "2a1a10"))
W["boerin"] = dict(top="5a8ab0", legs="4a5a7a", shoes="7a4a2a", skin="licht", female=True, headkw=dict(hair="c89a4a", style="paard"))
W["regen"] = dict(top="e0b818", legs="2a3a5a", shoes="2a5a3a", skin="licht", coat=True, headkw=dict(hair="8a8680", style="kort"), extra=lambda P: zuidwester(P))
W["regenv"] = dict(top="2a6aa0", legs="3a3a44", shoes="a02a2a", skin="licht", coat=True, female=True, headkw=dict(hair="a86a3a", style="lang"), extra=lambda P: zuidwester(P, "2a6aa0"))
ZITTEN = dict(pelvis=(0, 0, 0.56), chest=(0, 0.02, 0.90), neck=(0, 0.05, 1.11), shL=(-0.185, 0.02, 1.04), shR=(0.185, 0.02, 1.04), elL=(-0.27, 0.05, 0.78), elR=(0.27, 0.05, 0.78), wrL=(-0.16, 0.30, 0.79), wrR=(0.16, 0.30, 0.79),
              hipL=(-0.10, 0.02, 0.53), hipR=(0.10, 0.02, 0.53), knL=(-0.13, 0.42, 0.50), knR=(0.13, 0.42, 0.50), anL=(-0.12, 0.36, 0.09), anR=(0.12, 0.36, 0.09))
W["zit1"] = {**W["dame"], "top": "d8b03a", "pose": ZITTEN}
W["zit2"] = {**W["heer"], "top": "4a5a7a", "coat": False, "pose": ZITTEN}
W["henkzit"] = {**W["henk"], "pose": ZITTEN, "extra": lambda P: strohoed(P, band="8a1a1a") + camera(P)}


def plat(ob):
    """material colours into the corners of the faces, one material for everything"""
    me = ob.data
    cols = np.array([[*next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"].default_value][:3] for m in me.materials])
    c = np.ones(len(me.vertices) * 4)
    if "Col" in me.color_attributes:
        me.color_attributes["Col"].data.foreach_get("color", c)
        me.color_attributes.remove(me.color_attributes["Col"])
    c = c.reshape(-1, 4)[:, :3]
    vi = np.zeros(len(me.loops), int)
    me.loops.foreach_get("vertex_index", vi)
    mi, lt = np.zeros(len(me.polygons), int), np.zeros(len(me.polygons), int)
    me.polygons.foreach_get("material_index", mi)
    me.polygons.foreach_get("loop_total", lt)
    q = np.ones((len(me.loops), 4))
    q[:, :3] = np.clip(c[vi] * cols[np.repeat(mi, lt)], 0, 1)
    a = me.color_attributes.new("Col", "BYTE_COLOR", "CORNER")
    a.data.foreach_set("color", q.ravel())
    me.color_attributes.active_color = a
    me.materials.clear()
    me.materials.append(mat("mens", (1, 1, 1), 0.82))
    me.polygons.foreach_set("material_index", np.zeros(len(me.polygons), int))
    return ob


if __name__ == "__main__":
    names = sys.argv[1].split(",")
    reset()
    allo = []
    for i, n in enumerate(names):
        k = dict(W[n])
        sit = "pose" in k
        near = n.startswith("henk")
        ob = person(n, res=0.013 if near else 0.017, tris=9000 if near else 1900, split=() if sit else ALLES, **k)
        parts = [ob] + list(ob.children)
        for o in parts[1:]:
            t = 1500 if near else 300
            if len(o.data.polygons) > t:
                decimate(o, t / len(o.data.polygons))
        bake_ao(parts, dist=0.35, samples=16, strength=0.8, spread=False)
        for o in parts:
            plat(o)
        allo += parts
        ob.location.x = 0
    export("r_mens_" + sys.argv[2], allo)
    if os.environ.get("SHOW"):
        for i, n in enumerate(names):
            bpy.data.objects[n].location.x = i * 0.95 - (len(names) - 1) * 0.47
        m = bpy.data.materials["mens"]
        at = m.node_tree.nodes.new("ShaderNodeVertexColor")
        at.layer_name = "Col"
        m.node_tree.links.new(at.outputs[0], next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED").inputs["Base Color"])
        shot(f"{OUT}/img/r_mens_{sys.argv[2]}.png", (0.4, 4.6, 1.5), (0, 0, 0.95), 50, (1100, 620), 20)
