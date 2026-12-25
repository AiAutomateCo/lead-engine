# Our voices

The same people in every video. The owner asked for this on December 25, 2026. Never make a new voice for a part one of them can play.
A new cast member needs the owner's yes.

| File | Who | When |
| --- | --- | --- |
| `boy.flac` | The narrator: thirties, upbeat, quick, a grin in his voice | Every video |
| `girl.flac` | Our AI receptionist: warm, calm, quick | Whenever the AI is heard |
| `caller.flac` | The customer: tired, cold, a little worried | Only in example phone calls. She's separate so a call never sounds like one person talking to herself |

**How it stays the same person:** `voice.py` copies the saved recording. Asking for "a man in his thirties" again gives a different man each time, even with the same
description. In a voice-matching check, two takes from one description scored 0.92 alike, and copies of the recording scored 0.99.

**Sign-off:** every video ends with the same recorded words, cut from `boy.flac` (words 20 to 28): "Don't believe me? Call it. Pretend your heat's out."

**Sound:** `mic.py` is the microphone sound for the narrator. Use it on the whole take, in every video.

`words.py` finds when each word is said. `cast.json` has what each recording says and the description it was made from.
The voices were made with Qwen3-TTS (Apache 2.0, fine for ads) from those descriptions. They copy no real person, and never should.
Copying is only for these three recordings. Never feed the tool a recording of a real person.
