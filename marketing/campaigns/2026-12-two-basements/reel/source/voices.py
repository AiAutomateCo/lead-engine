"""The three voices, made with Qwen3-TTS from written descriptions. Original voices: they copy nobody.
Needs qwen-tts, torch and soundfile (marketing/studio/voice.py installs them). A seed gives a different reading; these are the ones we kept."""
import os, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
NARRATOR = "A man in his sixties with a deep, warm, slightly gravelly voice. American, Midwestern. Unhurried and relaxed, with a dry sense of humor, like telling a friend a story late at night. Natural pauses, conversational, close to the microphone. Not an announcer."
RECEPTIONIST = "A friendly woman in her thirties answering the phone at a small business. American. Calm, warm and helpful, natural and quick, not salesy."
CALLER = "A woman in her forties calling from a freezing house at night. American. Tired, cold and a little worried, slightly shaky, speaking naturally on the phone."
SCRIPT = "You can't be in two basements at once. So while you're fixing this furnace... that one just quit. And now, your phone's ringing.\n\nThat's what our AI does. It books the job, and texts you the details. Hear it for yourself. Call, and pretend your heat's out. The first two weeks are free."
JOBS = [
    ("narr_warm_12", SCRIPT, NARRATOR, 12),
    ("ai_31", "Thanks for calling Maple Heating. What's going on?\n\nOh no. I can have someone there tonight, at ten thirty. Does that work?", RECEPTIONIST, 31),
    ("caller_41", "Hi, um... our furnace just quit. It's freezing in here.\n\nOh, yes. Yes, please. Thank you.", CALLER, 41),
]
os.makedirs("takes", exist_ok=True)
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
for name, text, voice, seed in JOBS:
    torch.manual_seed(seed); sound, rate = model.generate_voice_design(text=text, language="English", instruct=voice, max_new_tokens=int(12.5 * (len(text) / 11 + 3)))
    sf.write(f"takes/{name}.wav", sound[0], rate); print(name, round(len(sound[0]) / rate, 1), "seconds")
