"""python shoot.py W H samples out [work phoneA fill near]   Renders one picture per light, plus how near everything is."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from hands import *; import time
from bpy_extras.object_utils import world_to_camera_view
W, H, SPP, OUT = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; what = sys.argv[5:] or ["work", "phoneA", "fill", "near"]
ph = build_floor(); light_floor(); s = setup(W, H, SPP); c = cam_floor(); s.render.film_transparent = False; bpy.context.view_layer.update()
c.data.dof.focus_distance = -(c.matrix_world.inverted() @ ph.matrix_world.translation).z
w, h = PHONE["w"] / 2 - .0022, PHONE["h"] / 2 - .0022
import json, os
if os.environ.get("CROP"):
    x0, x1, y0, y1 = (float(v) for v in os.environ["CROP"].split(",")); c.data.dof.use_dof = False; s.render.use_border = s.render.use_crop_to_border = True
    s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0 / 1080, x1 / 1080, 1 - y1 / 1920, 1 - y0 / 1920
q = [world_to_camera_view(s, c, ph.matrix_world @ Vector((x, -PHONE["d"] / 2 - .0002, z))) for x, z in ((-w, h), (w, h), (w, -h), (-w, -h))]
px = [[round(p.x * 1080, 2), round((1 - p.y) * 1920, 2)] for p in q]; print("SCREEN", px, flush=True)
json.dump({"about": "Corners of the phone's screen in scene.jpg, in pixels from the top left (same in scene-dark.jpg and scene-near.png; multiply by 1.5 for scene-big.jpg). cornerRadius is a share of the width of the screen.", "picture": [1080, 1920], "topLeft": px[0], "topRight": px[1], "bottomRight": px[2], "bottomLeft": px[3], "screenAspect": round(w / h, 4), "cornerRadius": round(.0108 / (2 * w), 4)}, open(OUT + "-phone.json", "w"), indent=1)
s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "16"
scr = [o for o in D.objects if o.get("screen")][0]
for g in what:
    if g == "near": continue
    only((g,), 5.); s.cycles.samples = SPP if g == "work" else SPP * 2 // 3
    if g == "phoneA": b = D.materials["phoneA_metal"].node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0, 0, 0, 1); b.inputs["Metallic"].default_value = 0; b.inputs["Specular IOR Level"].default_value = 0
    scr.visible_camera = g != "phoneA"; s.render.filepath = f"{OUT}-{g}.exr"; t = time.time(); bpy.ops.render.render(write_still=True); print("PASS", g, round(time.time() - t, 1), flush=True)
if "near" in what:
    scr.visible_camera = True; m = D.materials.new("near"); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); cd = N.new("ShaderNodeCameraData"); dv = N.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[0].default_value = 1
    e = N.new("ShaderNodeEmission"); o = N.new("ShaderNodeOutputMaterial"); K = m.node_tree.links; K.new(cd.outputs["View Z Depth"], dv.inputs[1]); K.new(dv.outputs[0], e.inputs[0]); K.new(e.outputs[0], o.inputs[0])
    only(()); bpy.context.view_layer.material_override = m; c.data.dof.use_dof = False; s.cycles.samples = 4; s.cycles.use_denoising = False; s.cycles.max_bounces = 0; s.render.filepath = f"{OUT}-near.exr"; bpy.ops.render.render(write_still=True)
