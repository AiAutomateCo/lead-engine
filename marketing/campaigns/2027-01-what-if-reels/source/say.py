"""Records every line in lines.json with our fixed cast, one clip per line, and keeps the take that's heard right.
Run with the voice tool's own Python: ~/.cache/automateco-voice/env/bin/python say.py [takes] [only these reels...]"""
import difflib, json, pathlib, re, sys, subprocess, numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
HERE = pathlib.Path(__file__).resolve().parent; CAST = HERE.parents[2] / "studio/voices"; INFO = json.loads((CAST / "cast.json").read_text())
takes = int(sys.argv[1]) if len(sys.argv) > 1 else 2; only = sys.argv[2:]
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32); ear = WhisperModel("small.en", device="cpu", compute_type="int8")
who = {v: m.create_voice_clone_prompt(ref_audio=sf.read(CAST / f"{v}.flac", dtype="float32"), ref_text=INFO[v]["said"]) for v in ("boy", "girl", "caller")}
plain = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower()).split()
for reel, lines in json.loads((HERE / "lines.json").read_text()).items():
    if only and reel not in only: continue
    for i, (v, text) in enumerate(lines):
        for k in range(1, takes + 1):
            f = HERE / "voice" / f"{reel}_{i}_{k}.flac"
            if f.exists(): continue
            torch.manual_seed(k * 100 + i); x, sr = m.generate_voice_clone(text=text, language="English", voice_clone_prompt=who[v], max_new_tokens=int(12.5 * (len(text) / 9 + 3)))
            sf.write(f, x[0], sr); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
            w = [[round(float(q.start), 2), round(float(q.end), 2), q.word.strip()] for s in ear.transcribe(np.frombuffer(raw, np.float32), word_timestamps=True)[0] for q in s.words]
            score = difflib.SequenceMatcher(None, plain(text), plain(" ".join(q[2] for q in w))).ratio(); f.with_suffix(".json").write_text(json.dumps({"score": round(score, 2), "secs": round(len(x[0]) / sr, 2), "words": w}))
            print(f.stem, f"{score:.2f} {len(x[0]) / sr:.1f}s", " ".join(q[2] for q in w), flush=True)
