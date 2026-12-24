"""The designer's scene, rendered again in parts so it can really move: the room without the phone, the phone on its own, the light from the
screen, how far away things are, and his hands turning the nut driver.
DESIGN=<folder with hands.py> python passes.py <width> <height> <samples> <out folder> room|phone|mug|near|hands [first last]"""
import os, sys, time; sys.path.insert(0, os.environ["DESIGN"])
import hands as HD; from hands import *
from mathutils import Matrix
W, H, SPP, OUT, WHAT = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]; os.makedirs(OUT, exist_ok=True)
calls, tool, _arm, _drv = {}, {}, HD.arm, HD.nutdriver
moving = lambda new: {o for o in new if o.name.split(".")[0].split("_")[0] in ("sleeveR", "sleeveL", "glove", "shaft", "handle")}    # not the glove both hands are copied from
def rec_arm(*a, **k): n = set(D.objects); r = _arm(*a, **k); calls[a[1]] = (a, k); mine.update(moving(set(D.objects) - n)); return r
def rec_drv(tip, back): n = set(D.objects); _drv(tip, back); tool["at"] = (Vector(tip), Vector(back)); mine.update(moving(set(D.objects) - n))
LIGHT = os.environ.get("LIGHT", ""); mine = set(); HD.arm, HD.nutdriver = rec_arm, rec_drv
ph = HD.build_floor(); HD.light_floor(); s = setup(W, H, SPP); c = HD.cam_floor(); bpy.context.view_layer.update()
c.data.dof.focus_distance = -(c.matrix_world.inverted() @ ph.matrix_world.translation).z; s.render.film_transparent = False
s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "16"
front = [ph] + list(ph.children_recursive) + [o for o in D.objects if o.name.split(".")[0] in ("mug", "rim", "coffee", "handle") and (o.matrix_world.translation - ph.matrix_world.translation).length < .25]
print("front", [o.name for o in front], "arms", len(mine), flush=True)
def crop(x0, x1, y0, y1):
    r = s.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0
def go(name): s.render.filepath = f"{OUT}/{name}.exr"; t = time.time(); bpy.ops.render.render(write_still=True); print("PASS", name, round(time.time() - t, 1), flush=True)
def dark_metal():                                                        # the phone's own light shouldn't show on its own frame
    b = D.materials["phoneA_metal"].node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0, 0, 0, 1); b.inputs["Metallic"].default_value = 0; b.inputs["Specular IOR Level"].default_value = 0
if WHAT == "room":
    for o in front: o.visible_camera = False
    only(("work",), 5.); (go("room_work") if LIGHT != "phone" else None)
    if LIGHT != "work": dark_metal(); only(("phoneA",), 5.); go("room_light")
elif WHAT in ("phone", "mug"):
    part = [o for o in front if (o == ph or o.parent == ph) == (WHAT == "phone")]
    for o in D.objects:
        if o.type in ("MESH", "CURVE") and o not in part: o.visible_camera = False
    s.render.film_transparent = True; crop(*[float(v) for v in os.environ["CROP"].split(",")]); only(("work", "fill"), 5.); go(WHAT + "_work"); dark_metal(); only(("phoneA",), 5.); next(o for o in D.objects if o.get("screen")).visible_camera = False; go(WHAT + "_light")
elif WHAT == "near":
    for o in front: o.visible_camera = False
    m = D.materials.new("near"); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); cd = N.new("ShaderNodeCameraData"); dv = N.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[0].default_value = 1
    e = N.new("ShaderNodeEmission"); o = N.new("ShaderNodeOutputMaterial"); K = m.node_tree.links; K.new(cd.outputs["View Z Depth"], dv.inputs[1]); K.new(dv.outputs[0], e.inputs[0]); K.new(e.outputs[0], o.inputs[0])
    only(()); bpy.context.view_layer.material_override = m; c.data.dof.use_dof = False; s.cycles.samples = 4; s.cycles.use_denoising = False; s.cycles.max_bounces = 0; go("near"); print("PHONE DEPTH", c.data.dof.focus_distance)
elif WHAT == "hands":
    a, b = int(sys.argv[6]), int(sys.argv[7]); K = int(os.environ.get("POSES", 14)); crop(*[float(v) for v in os.environ["CROP"].split(",")]); only(("work",), 5.); tip, back = tool["at"]; axis = (back - tip).normalized()
    for o in front: o.visible_camera = False
    for i in range(a, b):
        for o in list(mine): D.objects.remove(o, do_unlink=True)
        mine.clear(); u = i / (K - 1); ang = math.radians(-20 + 40 * u); M = Matrix.Rotation(ang, 3, axis)                       # pose i: how far the wrist has turned the driver
        (w, hd, sh, el, wr, V, Wd, mat, seed), k = calls["R"]; q = tip + M @ (Vector(wr) - tip); e = Vector(el) + (q - Vector(wr)) * .55
        n = set(D.objects); _arm(w, hd, sh, tuple(e), tuple(q), tuple(M @ Vector(V)), tuple(M @ Vector(Wd)), mat, seed, **k); _drv(tuple(tip), tuple(back))
        (w, hd, sh, el, wr, V, Wd, mat, seed), k = calls["L"]; d = Vector((.004, -.010, .007)) * (u - .5) * 2; k = dict(k); k["curl"] = tuple(v + 5 * (u - .5) for v in k["curl"])
        _arm(w, hd, sh, tuple(Vector(el) + d * .5), tuple(Vector(wr) + d), V, Wd, mat, seed, **k); mine.update(moving(set(D.objects) - n)); go(f"hands_{i:02d}")
