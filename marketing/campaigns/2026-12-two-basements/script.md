# Two basements: reel script

34 seconds, 1080x1920, 24 frames a second. One 3D set, built for this ad: two houses on a snowy night, cut away to the basement.

| Time | What you hear | What you see |
| --- | --- | --- |
| 0.0 | Narrator: You can't be in two basements at once. | Both houses in the snow. The line is the headline from the first frame |
| 1.7 | So while you're fixing this furnace… | The camera flies down into the warm basement: tools out, burners lit |
| 4.7 | that one just quit. | It slides through the wall into the other basement. The furnace sputters and dies, the light goes, a phone lights up |
| 7.0 | And now your phone's ringing. | Close on his phone, buzzing on the stool |
| 9.1 | *Phone call.* AI: Thanks for calling Maple Heating. What's going on? | Her phone in the cold. The call connects. "Example call" stays on screen for the whole call |
| 13.1 | Caller: Hi, um… our furnace just quit. It's freezing in here. | Her phone, with the dead furnace behind it |
| 17.8 | AI: Oh no. I can have someone there tonight, at 10:30. | Back in the warm basement. The job goes on; nobody touches the phone |
| 21.0 | Caller: Oh, yes. Yes, please. | Her phone |
| 23.2 | Narrator: That was our AI. It booked the job, and texted you the details. | His phone lights up: "Job booked. No heat, furnace quit. Tonight, 10:30 PM" |
| 27.3 | Hear it for yourself. Call, and pretend your heat's out. The first two weeks are free. | Both houses again. Her windows come back on. The number, dialled digit by digit, then "First two weeks free" |

The call, the shop, the (312) 555 number and the times are made up, and labelled "Example call".

**Voices:** made on our own computer with Qwen3-TTS (Apache 2.0, fine for ads) from written descriptions of the speaker. They're original voices.
They don't copy a real person, and we never should. The narrator is one continuous take, a Midwestern man in his sixties.
**Sound:** all made by us in `reel/source/sfx.py`: ringtone, buzz, furnace, wind, keypad tones, a quiet chord. No licensed music.
**Pictures:** the set is ours. Props and surfaces are from Poly Haven (CC0, free for ads).

## Change it

- Words on screen, phone screens, colours: `reel.html` and `reel/reel.js`, then render from the top of the repository:
  `node marketing/studio/render.mjs marketing/campaigns/2026-12-two-basements/reel.html --out reel.mp4 --fps 24 --crf 21 --audio mix.wav`
- What's said, or the sounds: `reel/source/`, in this order: `voices.py`, `words.py`, `mix.py`. It writes `mix.wav` and `timeline.js`; the picture follows the new times.
  The sound of the finished reel can also be taken from `reel.mp4`: `ffmpeg -i reel.mp4 -vn mix.wav`
- The set, lights or camera: `reel/source/README.md`
