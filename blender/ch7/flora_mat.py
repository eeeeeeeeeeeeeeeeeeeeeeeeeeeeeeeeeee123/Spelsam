from lib import *


def vm(name, rough=0.9):
    """material that shows the vertex colour"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    a = m.node_tree.nodes.new("ShaderNodeVertexColor")
    a.layer_name = "Col"
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = rough
    m.node_tree.links.new(a.outputs["Color"], p.inputs["Base Color"])
    return m
