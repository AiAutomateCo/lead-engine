"""Puts the Marketing OS page together: python3 marketing/app/build.py
Reads work.json, makes a small copy of every video and picture in it, and writes the whole page to marketing/private/app/ (never in git).
Then Claude publishes that folder. See README.md beside this file."""
import json, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent; TOP = HERE.parent; OUT = TOP / "private" / "app"
work = json.loads((TOP / "work.json").read_text()); ids = [p["id"] for p in work["pieces"]]
missing = [p["file"] for p in work["pieces"] if not (TOP / p["file"]).exists()]
used = work["ads"]["versions"] + [i for c in work["tests"]["cards"] for i in c["pieces"]]
if missing or len(ids) != len(set(ids)) or set(used) - set(ids):
    sys.exit(f"Fix work.json first. Missing files: {missing}. Same id twice: {len(ids) != len(set(ids))}. Unknown ids: {set(used) - set(ids)}")
(OUT / "media").mkdir(parents=True, exist_ok=True)

def make(p):
    src = TOP / p["file"]; jpg = OUT / "media" / f"{p['id']}.jpg"; mp4 = jpg.with_suffix(".mp4"); new = lambda f: not f.exists() or f.stat().st_mtime < src.stat().st_mtime
    ff = ["ffmpeg", "-v", "error", "-y", "-threads", "2"]
    if src.suffix == ".mp4":
        if new(mp4): subprocess.run(ff + ["-i", src, "-vf", "scale=720:-2", "-c:v", "libx264", "-crf", "23", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", mp4], check=True)
        subprocess.run(ff + ["-ss", str(p.get("poster_at", 1)), "-i", src, "-frames:v", "1", "-vf", "scale=720:-2", "-q:v", "3", jpg], check=True)
    elif new(jpg):
        i = Image.open(src).convert("RGB")
        if i.width > 1000 and p["kind"] != "profile": i = i.resize((800, round(i.height * 800 / i.width)), Image.LANCZOS)
        i.save(jpg, quality=84)

with ThreadPoolExecutor(3) as pool: list(pool.map(make, work["pieces"]))
for src, name in [(HERE / "index.html", "index.html"), (TOP / "team.json", "team.json"), (TOP / "work.json", "work.json"), (TOP / "private" / "now.json", "now.json")]:
    if src.exists(): shutil.copy(src, OUT / name)
keep = {f"{p['id']}{e}" for p in work["pieces"] for e in (".jpg", ".mp4")}
for f in (OUT / "media").iterdir():
    if f.name not in keep: f.unlink()
for f in sorted(OUT.rglob("*")):
    if f.is_file(): print(f.relative_to(OUT), f"{f.stat().st_size / 1e6:.2f} MB")
