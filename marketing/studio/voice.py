"""Makes a voiceover from a text file, one spoken line per row.

    python3 marketing/studio/voice.py lines.txt --out voice.wav [--voice am_michael] [--speed 1.0]

Writes voice.wav, and voice.js beside it with each line's start and end time for the captions.
"[pause 0.8]" on its own row adds silence. "spoken words | shown words" lets the caption differ from what's
said, for phone numbers: "seven oh eight, two eight six... | (708) 286-5133".

The voice is Kokoro-82M (Apache 2.0 licence, fine for ads). It runs on this computer; the first run downloads
about 340 MB. Voices to try: am_michael, am_fenrir, am_puck (male), af_heart, af_bella (female).
"""

import argparse
import json
import pathlib
import re
import subprocess
import sys
import urllib.request
import venv

CACHE = pathlib.Path.home() / ".cache" / "automateco-voice"
FILES = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
GAP = 0.22  # quiet between lines, in seconds


def set_up():
    """Installs the voice into its own folder once, then carries on there."""
    python = CACHE / "env" / "bin" / "python"
    if pathlib.Path(sys.prefix) != CACHE / "env":
        if not (CACHE / "ready").exists():
            print("Setting up the voice. This happens once.", flush=True)
            venv.create(CACHE / "env", with_pip=True, clear=True)
            subprocess.run([python, "-m", "pip", "install", "-q", "--disable-pip-version-check", "kokoro-onnx==0.6.1", "soundfile"], check=True)
            for name in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
                urllib.request.urlretrieve(FILES + name, CACHE / name)
            (CACHE / "ready").touch()
        sys.exit(subprocess.run([python, __file__, *sys.argv[1:]]).returncode)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("lines", type=pathlib.Path)
    p.add_argument("--out", type=pathlib.Path, required=True)
    p.add_argument("--voice", default="am_michael")
    p.add_argument("--speed", type=float, default=1.0)
    a = p.parse_args()
    set_up()

    import numpy as np
    import soundfile as sf
    from kokoro_onnx import Kokoro

    kokoro = Kokoro(str(CACHE / "kokoro-v1.0.onnx"), str(CACHE / "voices-v1.0.bin"))
    sound, timing, rate, at = [], [], 24000, 0.0

    def add(samples):
        nonlocal at
        sound.append(samples)
        at += len(samples) / rate

    for row in a.lines.read_text().splitlines():
        row = row.strip()
        if not row or row.startswith("#"):
            continue
        if pause := re.fullmatch(r"\[pause ([\d.]+)\]", row):
            add(np.zeros(int(float(pause[1]) * rate), dtype=np.float32))
            continue
        said, _, shown = (part.strip() for part in row.partition("|"))
        samples, rate = kokoro.create(said, voice=a.voice, speed=a.speed, lang="en-us")
        start = at
        add(samples.astype(np.float32))
        timing.append({"text": shown or said, "start": round(start, 3), "end": round(at, 3)})
        add(np.zeros(int(GAP * rate), dtype=np.float32))

    if not timing:
        sys.exit(f"No lines to say in {a.lines}")
    a.out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(a.out, np.concatenate(sound), rate)
    a.out.with_suffix(".js").write_text(f"window.VOICE = {json.dumps(timing, indent=1)};\n")
    for i, line in enumerate(timing):
        print(f"{i}  {line['start']:5.1f}-{line['end']:5.1f}s  {line['text']}")


main()
