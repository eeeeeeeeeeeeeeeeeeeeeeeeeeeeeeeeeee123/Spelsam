"""Animals. Body plus loose parts (name_p_part, origin in the joint) so the game can make them walk.
Colours in the vertices, one material. dieren.py <pack> <name,name,...>"""
import os, sys
sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch8"), os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ch7")]
from common import *
from mensen import plat

KL = lambda c, r=0.85: mat("kl_" + c, hexc(c), r)


def part(o, name, piv):
    o.name = name
    setco(o, getco(o) - np.array(piv))
    o.location = piv
    return o


def paint_(o, fn):
    """fn(co) -> colours"""
    setcol(o, np.clip(fn(getco(o)), 0, 1))
    return o


def cut(o, n):
    if len(o.data.polygons) > n:
        decimate(o, n / len(o.data.polygons))
    return o


def poten(name, m, L, res=0.02, tris=160, hoof="2a2420"):
    """legs: list (tag, [points from the hip down], [radii])"""
    out = []
    for tag, pts, rs in L:
        s = Sdf(0.03).path(pts, rs)
        o = cut(s.mesh(res, m, "poot"), tris)
        f = np.array(pts[-1])
        h = cyl(rs[-1] * 1.12, 0.07 if rs[-1] < 0.1 else 0.12, f + (0, 0.004, 0.0), seg=8, m=KL(hoof))
        out.append(part(join([o, h]), f"{name}_p_{tag}", pts[0]))
    return out


def schaap():
    W, Z = KL("e6dcc4"), KL("2c2622")
    b = Sdf(0.10).ell((0, 0, 0.62), (0.25, 0.46, 0.25)).ell((0, 0.30, 0.70), (0.20, 0.22, 0.21)).mesh(0.024, W, "vacht", noise=lambda G: 0.035 * np.sin(G[..., 0] * 34 + 3 * np.sin(G[..., 1] * 9)) * np.sin(G[..., 1] * 31) * np.sin(G[..., 2] * 33 + G[..., 0] * 8))
    cut(b, 1100)
    co = getco(b)
    setcol(b, np.repeat((0.62 + 0.42 * np.clip((co[:, 2] - 0.38) / 0.4, 0, 1))[:, None], 3, 1))
    k = Sdf(0.03).cap((0, 0.42, 0.80), (0, 0.60, 0.94), 0.085, 0.075).ell((0, 0.64, 0.96), (0.075, 0.10, 0.085)).cap((0, 0.68, 0.94), (0, 0.79, 0.86), 0.055, 0.042).cap((0.06, 0.60, 1.0), (0.17, 0.585, 0.95), 0.022, 0.018).cap((-0.06, 0.60, 1.0), (-0.17, 0.585, 0.95), 0.022, 0.018)
    h = cut(k.mesh(0.016, Z, "kop"), 340)
    t = sphere(0.05, (0, -0.47, 0.60), (0.7, 0.8, 1.8), seg=7, rings=6, m=W)
    a = part(join([h]), "schaap_p_kop", (0, 0.38, 0.76))
    L = [(n, [(x, y, 0.50), (x, y + 0.02, 0.26), (x, y, 0.03)], [0.055, 0.032, 0.030]) for n, x, y in (("LV", -0.12, 0.26), ("RV", 0.12, 0.26), ("LA", -0.12, -0.28), ("RA", 0.12, -0.28))]
    return [join([b, t], "schaap"), a] + poten("schaap", Z, L)


ALLE = dict(schaap=schaap)


def maak(names):
    out = []
    for n in names:
        o = ALLE[n]()
        bake_ao(o, dist=0.35, samples=14, strength=0.75, spread=False)
        for x in o:
            plat(x)
        for x in o[1:]:
            x.parent = o[0]
        out += o
    return out


if __name__ == "__main__":
    reset()
    o = maak(sys.argv[2].split(","))
    export(sys.argv[1], o)
    if os.environ.get("SHOW"):
        x = 0
        for q in [q for q in o if not q.parent]:
            w = max(c.co[0] for c in q.data.vertices)
            q.location.x = x + w
            x += 2 * w + 0.8
        m = bpy.data.materials["mens"]
        at = m.node_tree.nodes.new("ShaderNodeVertexColor")
        at.layer_name = "Col"
        m.node_tree.links.new(at.outputs[0], next(q for q in m.node_tree.nodes if q.type == "BSDF_PRINCIPLED").inputs["Base Color"])
        R_ = x * 0.75 + 1.5
        shot(f"{OUT}/img/{sys.argv[1]}.png", (x * 0.9, R_, 0.5 * R_), (x / 2, 0, 0.6), 50, (1100, 620), 20)
