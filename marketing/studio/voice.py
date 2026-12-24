"""Makes a natural voiceover from a text file, one spoken line per row.

    python3 marketing/studio/voice.py lines.txt --out voice.wav [--voice warm] [--take 1]

Writes voice.wav, and voice.js beside it with each line's start and end time for the captions.
"spoken words | shown words" lets the caption differ from what's said, for phone numbers:
"seven oh eight, two eight six... | (708) 286-5133". A blank row makes a longer pause.

The whole script is read in one take, so it flows the way a person talks. Every --take is a different reading, and
sometimes a slightly different voice: make two or three and keep the best. Allow about ten minutes for each minute of speech.

--voice is one of the names in VOICES below, or your own description of the speaker in plain English. Describe an age,
a place, a mood and a way of talking. Never name or describe a real person: we don't copy anyone's voice.

The voice is Qwen3-TTS (Apache 2.0 licence, fine for ads). It runs on this computer; the first run downloads about 6 GB.
"""

import argparse
import difflib
import json
import pathlib
import re
import subprocess
import sys
import venv

CACHE = pathlib.Path.home() / ".cache" / "automateco-voice"
NEEDS = ["qwen-tts==0.1.1", "torch==2.9.1", "torchaudio==2.9.1", "soundfile", "faster-whisper"]
VOICES = {
    "warm": "A man in his sixties with a deep, warm, slightly gravelly voice. American, Midwestern. Unhurried and relaxed, with a dry "
            "sense of humor, like telling a friend a story late at night. Natural pauses, conversational, close to the microphone. Not an announcer.",
    "trade": "A man in his late forties, a Chicago tradesman with a low, slightly rough voice. Plain spoken, wry and confident. Talks the way "
             "a real person talks to a friend, relaxed, with a hint of a smile. Not an announcer.",
    "desk": "A friendly woman in her thirties answering the phone at a small business. American. Calm, warm and helpful, natural and quick, not salesy.",
    "caller": "A woman in her forties calling from a freezing house at night. American. Tired, cold and a little worried, speaking naturally on the phone.",
}


def set_up():
    """Installs the voice into its own folder once, then carries on there."""
    python = CACHE / "env" / "bin" / "python"
    if pathlib.Path(sys.prefix) != CACHE / "env":
        if not (CACHE / "ready-qwen").exists():
            print("Setting up the voice. This happens once and takes a few minutes.", flush=True)
            venv.create(CACHE / "env", with_pip=True, clear=True)
            pip = [python, "-m", "pip", "install", "-q", "--disable-pip-version-check"]
            subprocess.run([*pip, "--extra-index-url", "https://download.pytorch.org/whl/cpu", *NEEDS], check=True)
            (CACHE / "ready-qwen").touch()
        sys.exit(subprocess.run([python, __file__, *sys.argv[1:]]).returncode)


def plain(text):
    return re.sub(r"[^a-z0-9' ]", " ", text.lower().replace("’", "'")).split()


def line_times(path, spoken, length):
    """Listens back to the take and finds where each line starts and ends."""
    import numpy as np
    from faster_whisper import WhisperModel

    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    parts, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(np.frombuffer(raw, np.float32), word_timestamps=True)
    heard = [(token, w.start, w.end) for part in parts for w in part.words for token in plain(w.word)]
    script = [(token, i) for i, line in enumerate(spoken) for token in plain(line)]
    found = [[] for _ in spoken]
    match = difflib.SequenceMatcher(None, [t for t, _ in script], [t for t, _, _ in heard], autojunk=False)
    for a, b, n in match.get_matching_blocks():
        for k in range(n):
            found[script[a + k][1]].append(heard[b + k])
    numbers = "oh zero one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty sixty seventy eighty ninety hundred".split()
    missing = [t for t, i in script if t not in {h[0] for h in heard} and t not in numbers]
    starts = [f[0][1] for f in found if f] + [length]
    times = []
    for f in found:  # a line runs to the last word heard before the next line, because numbers come back as digits
        later = min((s for s in starts if f and s > f[0][1]), default=length)
        times.append((f[0][1], max(h[2] for h in heard if f[0][1] <= h[1] < later)) if f else None)
    for i, time in enumerate(times):  # a line that wasn't recognised sits between its neighbours
        if not time:
            before = times[i - 1][1] if i else 0.0
            times[i] = (before, next((t[0] for t in times[i + 1:] if t), length))
    return times, missing, " ".join(h[0] for h in heard)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("lines", type=pathlib.Path)
    p.add_argument("--out", type=pathlib.Path, required=True)
    p.add_argument("--voice", default="warm")
    p.add_argument("--take", type=int, default=1)
    a = p.parse_args()
    set_up()

    import soundfile as sf
    import torch
    from qwen_tts import Qwen3TTSModel

    said, shown, script = [], [], ""
    for row in a.lines.read_text().splitlines():
        row = row.strip()
        if row.startswith("#"):
            continue
        if not row:
            script = script.rstrip() + "\n\n" if script else ""
            continue
        words, _, caption = (part.strip() for part in row.partition("|"))
        said.append(words)
        shown.append(caption or words)
        script += words + " "
    if not said:
        sys.exit(f"No lines to say in {a.lines}")

    torch.manual_seed(a.take)
    model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
    limit = int(12.5 * (len(script) / 9 + 4))  # stops a take that never finishes
    sound, rate = model.generate_voice_design(text=script.strip(), language="English", instruct=VOICES.get(a.voice, a.voice), max_new_tokens=limit)
    a.out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(a.out, sound[0], rate)

    times, missing, heard = line_times(a.out, said, len(sound[0]) / rate)
    timing = [{"text": text, "start": round(float(s), 3), "end": round(float(e), 3)} for text, (s, e) in zip(shown, times)]
    a.out.with_suffix(".js").write_text(f"window.VOICE = {json.dumps(timing, indent=1)};\n")
    for i, line in enumerate(timing):
        print(f"{i}  {line['start']:5.1f}-{line['end']:5.1f}s  {line['text']}")
    print(f"Heard: {heard}")
    if missing:
        print(f"Check by ear, not heard clearly: {', '.join(missing)}")


main()
