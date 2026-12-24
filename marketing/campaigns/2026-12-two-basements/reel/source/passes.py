"""Close-ups, one image per light, so the edit can flicker the fire and pulse the phone."""
import sys; sys.path.insert(0, ".")
from scene import *
import time
SHOT, W, H, SPP, OUT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
sets = {"A": (cam_A, ("work", "fire", "moon", "phoneA")), "C": (cam_C, ("moon", "phoneB")), "B": (cam_B, ("work", "fire", "moon")), "D": (cam_D, ("moon", "phoneB")), "Z": (cam_Z, ("work", "fire", "moon", "fireB", "lampB"))}
build(); lights(); s = setup(W, H, SPP); cam_f, groups = sets[SHOT]; c = cam_f(); s.render.film_transparent = SHOT == "Z"
s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "16"
for g in groups:
    only((g,)); s.render.filepath = f"{OUT}/{SHOT}_{g}.exr"; q = time.time(); bpy.ops.render.render(write_still=True); print("PASS", SHOT, g, round(time.time() - q, 1), flush=True)
from bpy_extras.object_utils import world_to_camera_view
root = D.objects["phoneB" if SHOT in "CD" else "phoneA"]; w, h = PHONE["w"] / 2 - .0022, PHONE["h"] / 2 - .0022
bpy.context.view_layer.update()
print("DEPTH", SHOT, round(-(c.matrix_world.inverted() @ root.matrix_world.translation).z, 3)); print("SCREEN", SHOT, [tuple(round(v, 5) for v in world_to_camera_view(s, c, root.matrix_world @ Vector((x, -PHONE["d"] / 2 - .0002, z)))[:2]) for x, z in ((-w, h), (w, h), (w, -h), (-w, -h))])

# how near everything is (1/metres), for a little parallax when the camera drifts
m = D.materials.new("near"); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); cd = N.new("ShaderNodeCameraData"); dv = N.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[0].default_value = 1
e = N.new("ShaderNodeEmission"); o = N.new("ShaderNodeOutputMaterial"); m.node_tree.links.new(cd.outputs["View Z Depth"], dv.inputs[1]); m.node_tree.links.new(dv.outputs[0], e.inputs[0]); m.node_tree.links.new(e.outputs[0], o.inputs[0])
only(()); bpy.context.view_layer.material_override = m; c.data.dof.use_dof = False; s.cycles.samples = 4; s.cycles.use_denoising = False; s.cycles.max_bounces = 0
s.render.resolution_x = W // 2; s.render.resolution_y = H // 2; s.render.filepath = f"{OUT}/{SHOT}_near.exr"; bpy.ops.render.render(write_still=True)
