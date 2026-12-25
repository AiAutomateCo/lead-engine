# Two basements: reel script

32 seconds, 1080x1920, 24 frames a second. One 3D set, built for this ad: two houses on a snowy night, cut away to the basement.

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
| 23.1 | Narrator: That's what our AI does. It books the job, and texts you the details. | His phone lights up: "Our AI booked the job. Furnace quit, tonight 10:30 PM." |
| 27.6 | Don't believe me? Call it. Pretend your heat's out. | Both houses again. Her furnace and the light in her basement come back. The last screen, the same as in every video: Call our AI demo. Pretend your heat's out. (708) 286-5133. Nobody's coming, it's a demo line. Two weeks free. No contract, no card |

The call, the shop, the (312) 555 number and the time are made up, and labelled "Example call". The call is acted for the ad, so the
narrator says "that's what our AI does", never "that was our AI".

The phones have no answer, decline or end-call buttons: Meta doesn't allow drawn buttons that do nothing. The first version had them, and its last screen didn't say
it was a demo. The owner caught both (December 25, 2026).

**Voices:** our fixed cast, the same people in every video: [`studio/voices`](../../studio/voices/README.md). The narrator's lines are `reel/source/takes/boy_3`, a copy of
the voice in Hands full. The sign-off is the same recording as in Hands full. If Ads Manager asks whether the ad uses AI, answer yes: the voices do.
**Sound:** all made by us in `reel/source/sfx.py`: ringtone, buzz, furnace, wind.
**Music:** our song, the same in every video: [`studio/music`](../../studio/music/README.md). It stops when her furnace dies, stays quiet under the phone call, and comes back in
full on "That's what our AI does".
**Pictures:** the set is ours. Props and surfaces are from Poly Haven (CC0, free for ads).

## Change it

- Words on screen, phone screens, colours: `reel.html` and `reel/reel.js`, then run
  `reel/source/render.sh reel/mix.wav <a folder to work in>`. It draws four parts at once and writes `reel.mp4`
- What's said: `marketing/studio/voice.py` with `--voice boy`, then `marketing/studio/voices/words.py <take>`, then `reel/source/mix.py`. It writes `reel/mix.wav` and
  `reel/timeline.js`, and the picture follows the new times.
  The sound of the finished reel can also be taken from `reel.mp4`: `ffmpeg -i reel.mp4 -vn mix.wav`
- The set, lights or camera: `reel/source/README.md`
