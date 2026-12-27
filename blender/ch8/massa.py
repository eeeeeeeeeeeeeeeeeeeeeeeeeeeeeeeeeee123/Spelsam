"""Light versions of the cast for big crowds: one mesh per person of about 520 triangles.
The pictures come from the full versions; uv1 keeps the joint number and weight."""
from zbody import *
from mathutils.kdtree import KDTree

NAMES = sys.argv[1:] or ["arbeider", "boer", "zakenman", "loopster", "kassa", "zuster", "mens_boer", "mens_zakenman", "mens_loopster", "mens_zuster", "mens_opa", "mens_oma"]
reset()
out = []
for n in NAMES:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f"{OUT}/glb/z_{n}.glb" if os.path.exists(f"{OUT}/glb/z_{n}.glb") else f"{OUT}/z_{n}.glb")
    ob = next(o for o in bpy.data.objects if o not in before and o.type == "MESH")
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects:
        o.select_set(o == ob)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = ob.data
    u1 = me.uv_layers[1].data
    P = [(tuple(me.vertices[l.vertex_index].co), tuple(u1[l.index].uv)) for l in me.loops]
    kd = KDTree(len(P))
    for i, (c, _) in enumerate(P):
        kd.insert(c, i)
    kd.balance()
    # seams are split in the file: sew the body together first
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
    bm.to_mesh(me)
    bm.free()
    t0 = len(me.polygons)
    m = ob.modifiers.new("d", "DECIMATE")
    m.ratio = 560 / t0
    bpy.ops.object.modifier_apply(modifier="d")
    me = ob.data
    u1 = me.uv_layers[1].data
    for l in me.loops:
        _, i, _ = kd.find(me.vertices[l.vertex_index].co)
        u1[l.index].uv = P[i][1]
    for p in me.polygons:
        p.use_smooth = True
    ob.name = me.name = "lo_" + n
    ob["name"] = ob.name
    out.append(ob)
    print("MASSA", n, t0, "->", len(me.polygons), flush=True)
for o in list(bpy.data.objects):
    if o not in out:
        bpy.data.objects.remove(o, do_unlink=True)
export("z_massa", out)
