"""The voice for Hands full, made with Qwen3-TTS from a written description. An original voice: it copies nobody.
Needs qwen-tts, torch and soundfile (marketing/studio/voice.py installs them). Run: python voices.py <folder for the takes>
Each take is the whole script in one go. A seed gives a different reading. script.md says which one we kept."""
import os, sys, time, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
OUT = sys.argv[1] if len(sys.argv) > 1 else "takes"
SCRIPT = "Both hands in a furnace. Guess what's ringing.\n\nLeave it... our AI picks up.\n\nJob's booked. You never stood up.\n\nDon't believe me? Call it. Pretend your heat's out."
SPARK = "A man in his thirties with a low, smooth, confident voice. American, Midwestern. Upbeat and quick, plenty of energy, a grin in his voice, lively ups and downs, like giving a friend a good tip on his way out the door. Conversational, normal volume, close to the microphone. Not an announcer."
# Exclamation marks in the script, or words like "great mood" here, make him shout. Asking for "relaxed" and "dry" made him sound sad.
JOBS = [("spark_12", SPARK, 12), ("spark_31", SPARK, 31), ("spark_4", SPARK, 4)]
os.makedirs(OUT, exist_ok=True)
torch.set_num_threads(int(os.environ.get("THREADS", 3)))
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
for name, voice, seed in JOBS:
    torch.manual_seed(seed); began = time.time()
    sound, rate = model.generate_voice_design(text=SCRIPT, language="English", instruct=voice, max_new_tokens=int(12.5 * (len(SCRIPT) / 9 + 4)))
    sf.write(f"{OUT}/{name}.flac", sound[0], rate); print(name, round(len(sound[0]) / rate, 1), "seconds, made in", round(time.time() - began), flush=True)
