"""Downloads the work gloves (Poly Haven, CC0). Run two-basements/reel/source/assets.py first for everything else."""
import json, os, pathlib, urllib.request
here = pathlib.Path(__file__).resolve().parent
dst = pathlib.Path(os.environ.get("ASSETS", here / "../../2026-12-two-basements/reel/source/assets")) / "m/garden_gloves_01"
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "asset-fetch/1.0"}), timeout=120).read()
b = json.loads(get("https://api.polyhaven.com/files/garden_gloves_01"))["blend"]["1k"]["blend"]
for name, url in [("garden_gloves_01.blend", b["url"])] + [(k, v["url"]) for k, v in b["include"].items()]:
    p = dst / name; p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(get(url)); print(p.name)
