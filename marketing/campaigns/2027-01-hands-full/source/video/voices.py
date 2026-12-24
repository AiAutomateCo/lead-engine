"""The voice for Hands full, made with Qwen3-TTS from a written description. An original voice: it copies nobody.
Needs qwen-tts, torch and soundfile (marketing/studio/voice.py installs them). Run: python voices.py <folder for the takes>
Each take is the whole script in one go. A seed gives a different reading. script.md says which one we kept."""
import os, sys, time, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
OUT = sys.argv[1] if len(sys.argv) > 1 else "takes"
SCRIPT = "Both hands in a furnace. Guess what's ringing.\n\nLeave it... our AI picks up.\n\nJob's booked. You never stood up.\n\nDon't believe me? Call it. Pretend your heat's out."
JOB = "A man in his fifties, a furnace repairman from Illinois, talking over his shoulder to a buddy while he works. Low, slightly rough voice. Plain Midwestern American speech, unhurried and quietly amused, very dry sense of humor. Speaks softly, close to the microphone, the way people really talk. Not an announcer."
WARM = "A man in his sixties with a deep, warm, slightly gravelly voice. American, Midwestern. Relaxed, with a dry sense of humor, like talking to a friend in the next room while he works. Natural pauses, conversational, close to the microphone. Not an announcer."
JOBS = [("job_7", JOB, 7), ("job_8", JOB, 8), ("warm_12", WARM, 12), ("job_19", JOB, 19)]
os.makedirs(OUT, exist_ok=True)
torch.set_num_threads(int(os.environ.get("THREADS", 3)))
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
for name, voice, seed in JOBS:
    torch.manual_seed(seed); began = time.time()
    sound, rate = model.generate_voice_design(text=SCRIPT, language="English", instruct=voice, max_new_tokens=int(12.5 * (len(SCRIPT) / 9 + 4)))
    sf.write(f"{OUT}/{name}.wav", sound[0], rate); print(name, round(len(sound[0]) / rate, 1), "seconds, made in", round(time.time() - began), flush=True)
