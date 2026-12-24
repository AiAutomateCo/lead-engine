"""The travelling shot: from the street, down into the warm basement, through the wall, into the one going cold."""
import sys; sys.path.insert(0, ".")
from scene import *
W, H, SPP = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); OUT = sys.argv[5]; FPS = 24
a, z, step = (int(v) for v in sys.argv[1].split(":"))
def S(t, a, b): u = max(0, min(1, (t - a) / (b - a))); return u * u * u * (u * (6 * u - 15) + 10)
def cam(t):
    return (CAM_W[0] - 1.75 * S(t, 0, 1.) + .08 * S(t, .8, 2.6) + BX * S(t, 2.3, 3.75),
            CAM_W[1] + 10.7 * S(t, 0, 1.15) + .55 * S(t, .7, 2.7) - .15 * S(t, 2.3, 3.) + .60 * S(t, 3.1, 5.9),
            CAM_W[2] - .33 * S(t, 0, 1.1) - .12 * S(t, 3.1, 5.9))
def noise(t, k): return math.sin(t * 17.3 + k * 2.1) * .5 + math.sin(t * 29.7 + k * 5.3) * .3 + math.sin(t * 47.1 + k) * .2
def dying(t):                      # the second furnace: steady, sputters, gone
    if t < 3.70: return 1.
    if t > 4.20: return 0.
    u = (t - 3.70) / .5; return max(0, (1 - u) * (.55 + .65 * math.sin(u * 34) ** 2))
build(); lights(); s = setup(W, H, SPP); c = cam_W(); s.render.fps = FPS
for f in range(-1, 160):
    c.location = cam(f / FPS); c.keyframe_insert("location", frame=f)
s.render.use_motion_blur = True; s.render.motion_blur_shutter = .5
only(("work", "fire", "moon", "fireB", "lampB")); L = {o.name: (o, o.data.energy) for o in D.objects if o.type == "LIGHT"}
scr = [o for o in D.objects if o.get("screen") == "phoneB"][0].data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
import time
for f in range(a, z, step):
    t = f / FPS; s.frame_set(f); d = dying(t)
    for o in D.objects:
        if o.get("flame") is not None:
            k = (d if o["group"] == "fireB" else 1.); g = .85 + .18 * noise(t, o["flame"] + (9 if o["group"] == "fireB" else 0)); o.scale = (.4 + .6 * k, max(.001, g * k), .4 + .6 * k); o.hide_render = k < .02
    L["fireglow"][0].data.energy = L["fireglow"][1] * (1 + .12 * noise(t, 1)); L["fireglowB"][0].data.energy = L["fireglowB"][1] * d * (1 + .12 * noise(t, 4))
    L["lampB"][0].data.energy = L["lampB"][1] * (1 - S(t, 3.75, 4.45)); on = S(t, 4.75, 4.9); scr.default_value = 3.2 * on
    s.render.filepath = f"{OUT}/{f:04d}.png"; q = time.time(); bpy.ops.render.render(write_still=True); print("FRAME", f, round(time.time() - q, 1), flush=True)
