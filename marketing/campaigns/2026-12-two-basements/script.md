# Two basements: reel script

34 seconds, 1080x1920, 24 frames a second. One 3D set, built for this ad: two houses on a snowy night, cut away to the basement.

| Time | What you hear | What you see |
| --- | --- | --- |
| 0.0 | Narrator: You can't be in two basements at once. | Both houses in the snow. The line is the headline from the first frame |
| 2.6 | So while you're fixing this furnace… | The camera flies down into the warm basement: tools out, burners lit |
| 4.7 | that one just quit. | It slides through the wall into the other basement. The furnace sputters and dies, the light goes, a phone lights up |
| 6.9 | And now your phone's ringing. | Close on his phone, buzzing on the stool |
| 9.2 | *Phone call.* AI: Thanks for calling Maple Heating. What's going on? | Her phone in the cold. The call connects. "Example call" is on screen from the ring to the text |
| 13.2 | Caller: Hi, um… our furnace just quit. It's freezing in here. | Her phone, with the dead furnace behind it |
| 17.9 | AI: Oh no. I can have someone there tonight, at 10:30. | Back in the warm basement. The job goes on; nobody touches the phone |
| 21.0 | Caller: Oh, yes. Yes, please. | Her phone |
| 23.2 | Narrator: That's what our AI does. It books the job, and texts you the details. | His phone lights up: "Job booked. No heat, furnace quit. 42 Birch Lane. Tonight, 10:30 PM" |
| 27.5 | Hear it for yourself. Call, and pretend your heat's out. The first two weeks are free. | Both houses again. Her furnace and the light in her basement come back. The number, dialled digit by digit, then "First two weeks free" |

The call, the shop, the (312) 555 number, the address and the times are made up, and labelled "Example call". The call is acted for the ad, so the
narrator says "that's what our AI does", never "that was our AI".

**Voices:** made on our own computer with Qwen3-TTS (Apache 2.0, fine for ads) from written descriptions of the speaker. They're original voices.
They don't copy a real person, and we never should.
If Ads Manager asks whether the ad uses AI, answer yes: the voices do. The narrator is one continuous take: a Midwestern man in his thirties, upbeat and quick,
the same man as in Hands full. The first one was older and flat, and the owner said he sounded depressed (December 25, 2026).
**Sound:** all made by us in `reel/source/sfx.py`: ringtone, buzz, furnace, wind, keypad tones.
**Music:** "Downtown Boogie" by Bryan Teoh, public domain: see [`studio/music`](../../studio/music/README.md). It stops when her furnace dies, stays quiet under the phone call, and comes back in
full on "That's what our AI does".
**Pictures:** the set is ours. Props and surfaces are from Poly Haven (CC0, free for ads).

## Change it

- Words on screen, phone screens, colours: `reel.html` and `reel/reel.js`, then run
  `reel/source/render.sh mix.wav <a folder to work in>`. It draws four parts at once and writes `reel.mp4`
- What's said, or the sounds: `reel/source/`, in this order: `voices.py`, `words.py`, `mix.py`. The takes we kept are in `takes/`. It writes `mix.wav` and `timeline.js`; the picture follows the new times.
  The sound of the finished reel can also be taken from `reel.mp4`: `ffmpeg -i reel.mp4 -vn mix.wav`
- The set, lights or camera: `reel/source/README.md`
