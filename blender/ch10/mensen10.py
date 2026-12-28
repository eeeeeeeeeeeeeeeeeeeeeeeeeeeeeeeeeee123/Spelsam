"""The crowd of chapter 10: residents, staff, villagers.  -> b_mens_g (or "b_mens_" + second argument)"""
import os, sys
H_ = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(H_, "../ch9"), os.path.join(H_, "../ch8"), os.path.join(H_, "../ch7")]
import mensen as M
from mensen import *


def vest(P, c):
    """an open cardigan"""
    o = []
    for s in (-1, 1):
        o.append(box((0.10, 0.03, 0.50), P["pelvis"] + (s * 0.095, 0.118, 0.22), bv=0.012, seg=1, m=KL(c)))
    return o


def schort(P, c="f0ece2"):
    return [box((0.28, 0.02, 0.62), P["pelvis"] + (0, 0.125, -0.10), bv=0.01, seg=1, m=KL(c)), box((0.22, 0.02, 0.28), P["pelvis"] + (0, 0.130, 0.34), bv=0.01, seg=1, m=KL(c))]


W = M.W
OUD = dict(skin="licht", fat=1.12)
W["oma1"] = dict(OUD, top="8a5a78", legs="8a5a78", shoes="a87a84", female=True, dress=True, headkw=dict(hair="d8d4cc", style="kort", age=1.0, glasses=True), extra=lambda P: vest(P, "c8b8a0"))
W["oma2"] = dict(OUD, top="4a7a8a", legs="4a7a8a", shoes="6a4a3a", female=True, dress=True, headkw=dict(hair="e4e0d8", style="kort", age=1.0), extra=lambda P: vest(P, "2a4a5a"))
W["opa1"] = dict(OUD, top="b8a888", legs="5a4e40", shoes="6b3b2a", headkw=dict(hair="d0ccc4", style="kaal", age=1.0, glasses=True), extra=lambda P: vest(P, "5a6a4a"))
W["opa2"] = dict(OUD, top="8fa3bb", legs="8fa3bb", shoes="6b3b2a", headkw=dict(hair="c4c0b8", style="kort", age=1.0, beard="c8c4bc"))
W["zusterw"] = dict(top="e8ecee", legs="e8ecee", shoes="f4f4f0", skin="licht", female=True, bare_arms=True, headkw=dict(hair="5a3a24", style="paard"))
W["verkoper"] = dict(top="3a5a7a", legs="2a2c34", shoes="3a2a1a", skin="licht", fat=1.2, headkw=dict(hair="6a4a2a", style="kort", beard="6a4a2a"), extra=lambda P: schort(P))
W["jongen"] = dict(top="2a2c34", legs="1a1c22", shoes="e8e8e4", skin="donker", coat=True, headkw=dict(hair="14100c", style="kort"))
W["meisje"] = dict(top="d83a5a", legs="3a4a68", shoes="f0f0ec", skin="licht", female=True, headkw=dict(hair="b8823a", style="paard"))
W["winterv"] = dict(top="6a2a3a", legs="2a2a30", shoes="2a1a14", skin="licht", coat=True, female=True, headkw=dict(hair="4a2a1a", style="lang"), extra=lambda P: [lathe([(0.10, -0.03), (0.115, 0.0), (0.105, 0.05)], 16, KL("e8e0d0"), loc=P["neck"] + (0, 0.02, 0.02))])
W["opazit"] = {**W["opa1"], "pose": ZITTEN}
W["omazit"] = {**W["oma1"], "pose": ZITTEN}
W["omazit2"] = {**W["oma2"], "pose": ZITTEN, "dress": False}
# people from long ago
W["kind1"] = dict(top="6a7078", legs="4a3a2a", shoes="4a2e1c", skin="licht", headkw=dict(hair="a8843a", style="kort"))
W["kind2"] = dict(top="7a2f28", legs="3a4456", shoes="3a2418", skin="licht", headkw=dict(hair="3a2414", style="kort"))
W["kind3"] = dict(top="5a7a4a", legs="5a7a4a", shoes="4a2e1c", skin="licht", female=True, dress=True, headkw=dict(hair="6a4424", style="paard"))
W["marietje"] = dict(top="3a6aa8", legs="3a6aa8", shoes="8a2a24", skin="licht", female=True, dress=True, headkw=dict(hair="c8963c", style="paard"), extra=lambda P: [sphere(0.045, P["neck"] + (0.05 * s, -0.125, 0.20), (1, 0.4, 0.7), 12, 8, KL("c8302a")) for s in (-1, 1)])
W["roosje"] = dict(top="c8302a", legs="35507a", shoes="f0f0ec", skin="licht", female=True, headkw=dict(hair="7a4a26", style="paard"))
W["soldaat"] = dict(top="4e5434", legs="4e5434", shoes="14110e", skin="licht", helm="3c4228", fat=1.08, headkw=dict(hair="7a4e2a", style="kort"), extra=lambda P: [cyl(0.155, 0.045, P["pelvis"] + (0, 0, 0.13), seg=24, m=KL("5a4a30"))])
W["bruid"] = dict(top="f2efe8", legs="f2efe8", shoes="f4f4f0", skin="licht", female=True, dress=True, headkw=dict(hair="c8963c", style="lang"), extra=lambda P: [lathe([(0.12, -0.05), (0.145, 0.0), (0.115, 0.06)], 18, KL("fbfaf6"), loc=P["neck"] + (0, 0.02, 0.0))])
SETS = dict(g="oma1,oma2,opa1,opa2,zusterw,verkoper,jongen,meisje,winterv,opazit,omazit,omazit2", h="kind1,kind2,kind3,marietje,roosje,soldaat,bruid")

if __name__ == "__main__":
    letter = sys.argv[1]
    names = SETS[letter].split(",")
    reset()
    allo = []
    for n in names:
        k = dict(W[n])
        ob = person(n, res=0.016, tris=2300, split=() if "pose" in k else ALLES, **k)
        parts = [ob] + list(ob.children)
        for o in parts[1:]:
            if len(o.data.polygons) > 320:
                decimate(o, 320 / len(o.data.polygons))
        bake_ao(parts, dist=0.35, samples=14, strength=0.8, spread=False)
        for o in parts:
            plat(o)
        allo += parts
        print(n, flush=True)
    export("b_mens_" + letter, allo)
    for i, n in enumerate(names):
        bpy.data.objects[n].location.x = i * 0.95 - (len(names) - 1) * 0.47
    m = bpy.data.materials["mens"]
    at = m.node_tree.nodes.new("ShaderNodeVertexColor")
    at.layer_name = "Col"
    m.node_tree.links.new(at.outputs[0], next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED").inputs["Base Color"])
    shot(f"{OUT}/img/b_mens_{letter}.png", (0.4, 9.6, 1.5), (0, 0, 0.95), 62, (1500, 420), 12)
