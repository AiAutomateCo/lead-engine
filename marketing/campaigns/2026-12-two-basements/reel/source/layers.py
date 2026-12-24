"""EXR layers -> dithered 8-bit JPEGs the page can load, plus layers.js with each one's brightness scale."""
import OpenEXR, numpy as np, glob, json, os, sys
from PIL import Image, ImageFilter
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); rng = np.random.default_rng(1); scale = {}
def alpha(p):
    c = OpenEXR.File(p).channels(); return c["RGBA"].pixels[..., 3] if "RGBA" in c else c["A"].pixels
def load(p):
    c = OpenEXR.File(p).channels(); k = [n for n in c if n.split(".")[-1] in ("RGB", "RGBA")]
    return (c[k[0]].pixels[..., :3] if k else np.stack([c[n].pixels for n in "RGB"], -1)).astype(np.float32)
for p in sorted(glob.glob(src + "/*.exr")):
    n = os.path.basename(p)[:-4]; a = np.nan_to_num(load(p)).clip(0)
    if n.endswith("moon"): a = a * np.float32([.80, 1.03, 1.])   # the page's film look turns blue a little purple; this puts it back
    if n.endswith("near"): a = a[..., :1].repeat(3, -1); m = 2.5; e = (a / m).clip(0, 1)
    else: m = float(min(12, max(.05, np.percentile(a, 99.97)))); e = (a / m).clip(0, 1) ** (1 / 2.2)
    q = (e * 255 + rng.random(e.shape[:2] + (1,)) - .5).round().clip(0, 255).astype(np.uint8)
    im = Image.fromarray(q)
    if n.endswith("near"): im = im.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(3))   # near things keep a clean edge when they move
    im.save(f"{dst}/{n}.jpg", quality=93, subsampling=0); scale[n] = round(m, 4)
if os.path.exists(src + "/Z_work.exr"): Image.fromarray((alpha(src + "/Z_work.exr").clip(0, 1) * 255).round().astype(np.uint8)).save(f"{dst}/Z_alpha.jpg", quality=95)
open(f"{dst}/layers.js", "w").write("window.LAYERS = " + json.dumps(scale) + ";\n"); print(scale)
