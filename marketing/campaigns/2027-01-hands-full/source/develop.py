"""python develop.py final <folder>   Light groups -> scene.jpg, scene-dark.jpg, scene-big.jpg, scene-near.png and scene-phone.json."""
import sys, json, os, subprocess, numpy as np, OpenEXR
from PIL import Image, ImageDraw, ImageFilter
import bpy
src, dst = sys.argv[1:3]; EV, GLOW, FILL = .65, .40, .62
def load(p):
    c = OpenEXR.File(p).channels(); n = [x for x in c if x.split(".")[-1] in ("RGB", "RGBA")]
    return np.nan_to_num((c[n[0]].pixels[..., :3] if n else np.stack([c[x].pixels for x in "RGB"], -1)).astype(np.float32)).clip(0)
s = bpy.context.scene; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.view_settings.exposure = EV
s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_depth = "16"
def film(a, tmp="_film.png"):
    h, w = a.shape[:2]; i = bpy.data.images.new("x", w, h, float_buffer=True, alpha=False); i.colorspace_settings.name = "Linear Rec.709"
    i.pixels.foreach_set(np.dstack([a[::-1], np.ones((h, w), np.float32)]).ravel()); i.update(); i.save_render(tmp, scene=s)
    j = bpy.data.images.load(os.path.abspath(tmp)); j.colorspace_settings.name = "Non-Color"; p = np.empty(w * h * 4, np.float32); j.pixels.foreach_get(p); bpy.data.images.remove(j); os.remove(tmp)
    q = p.reshape(h, w, 4)[::-1, :, :3] * 255 + np.random.default_rng(1).random((h, w, 1)) - .5       # a little dither, so the dark top doesn't band
    return Image.fromarray(q.round().clip(0, 255).astype(np.uint8))
work, glow = load(src + "-work.exr"), load(src + "-phoneA.exr"); work += load(src + "-fill.exr") * FILL; h, w = work.shape[:2]; k = w / 1080
info = json.load(open(src + "-phone.json")); c = [tuple(v * k for v in info[n]) for n in ("topLeft", "topRight", "bottomRight", "bottomLeft")]
m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).polygon(c, fill=255); r = int(16 * k); m = m.filter(ImageFilter.GaussianBlur(1)); glow *= 1 - (np.asarray(m).astype(np.float32) / 255)[..., None]
y = np.linspace(0, 1920, h)[:, None, None]; t = ((y - 120) / 480).clip(0, 1); top = (.36 + .64 * t * t * (3 - 2 * t)).astype(np.float32); work *= top
for name, a in (("scene", work + glow * GLOW), ("scene-dark", work)):
    im = film(a)
    if name == "scene" and w > 1080: im.save(f"{dst}/scene-big.jpg", quality=92, subsampling=0)
    im.resize((1080, 1920), Image.LANCZOS).save(f"{dst}/{name}.jpg", quality=94, subsampling=0)
if os.path.exists(src + "-near.exr"):
    n = load(src + "-near.exr")[..., 0]; im = Image.fromarray(((n / 4).clip(0, 1) * 255).round().astype(np.uint8)).resize((1080, 1920), Image.BOX); im.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2)).save(f"{dst}/scene-near.png")
    info["near"] = "scene-near.png: brightness / 255 * 4 = 1 / distance in metres. Phone about 0.56, furnace about 0.15."
json.dump(info, open(f"{dst}/scene-phone.json", "w"), indent=1); print("developed", w, h)
