"""The passes (EXR) become pictures the page can load, plus geometry.js with their brightness, where each crop sits and the phone's screen.
Run: python layers.py <folder of passes> <scene-phone.json>     (needs OpenEXR, numpy and pillow). Writes layers/."""
import glob, json, os, pathlib, sys, numpy as np, OpenEXR
from PIL import Image, ImageFilter
HERE = pathlib.Path(__file__).resolve().parent; OUT = HERE / "layers"; OUT.mkdir(exist_ok=True); SRC = sys.argv[1]; J = json.loads(pathlib.Path(sys.argv[2]).read_text()); NOTES = json.loads((HERE / "scene-notes.json").read_text()); rng = np.random.default_rng(1); scale = {}
def load(p):
    c = OpenEXR.File(p).channels(); k = [n for n in c if n.split(".")[-1] in ("RGB", "RGBA")]
    return np.nan_to_num((c[k[0]].pixels if k else np.stack([c[n].pixels for n in ("RGBA" if "A" in c else "RGB")], -1)).astype(np.float32)).clip(0)
def save(name, a, m, gamma=2.2, **k): e = (a / m).clip(0, 1) ** (1 / gamma); q = (e * 255 + rng.random(e.shape[:2] + (1,)) - .5).round().clip(0, 255).astype(np.uint8); im = Image.fromarray(q); im = k["then"](im) if "then" in k else im; im.save(OUT / f"{name}.jpg", quality=94, subsampling=0); scale[name] = round(float(m), 4)
top = lambda a: min(12, max(.02, np.percentile(a, 99.97)))
save("room", (r := load(f"{SRC}/room_work.exr"))[..., :3], top(r[..., :3])); g = load(f"{SRC}/room_light.exr")[..., 2:3].repeat(3, -1); save("glow", g, top(g))
n = load(f"{SRC}/near.exr")[..., :1].repeat(3, -1) * NOTES["phone_depth"]; save("near", n, NOTES["near_max"], 2.0, then=lambda im: im.filter(ImageFilter.GaussianBlur(3)))
for part in ("mug", "phone"):
    a = load(f"{SRC}/{part}_work.exr"); l = load(f"{SRC}/{part}_light.exr"); save(part, a[..., :3], top(a[..., :3])); save(part + "_glow", l[..., 2:3].repeat(3, -1), top(l[..., 2]))
    Image.fromarray((a[..., 3].clip(0, 1) * 255).round().astype(np.uint8)).save(OUT / f"{part}_cut.png")
hands = sorted(glob.glob(f"{SRC}/hands_*.exr")); H = [load(p)[..., :3] for p in hands]
if H:
    m = top(np.concatenate(H))
    for i, a in enumerate(H): save(f"hands_{i:02d}", a, m); scale.pop(f"hands_{i:02d}")
    scale["hands"] = round(float(m), 4)
Q = np.array([J[k] for k in ("topLeft", "topRight", "bottomRight", "bottomLeft")], float) / J["picture"]; AS = 1 / J["screenAspect"]
A = []; b = []
for (x, y), (u, v) in zip([(0, 0), (1, 0), (1, AS), (0, AS)], Q): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
G = np.append(np.linalg.solve(np.array(A), np.array(b)), 1).reshape(3, 3)
(OUT / "geometry.js").write_text("window.GEO = " + json.dumps(dict(NOTES, quad=Q.round(6).tolist(), aspect=AS, corner=J["cornerRadius"], inverse=np.linalg.inv(G).tolist(), scale=scale, poses=len(H))) + ";\n"); print(scale, "poses", len(H))
