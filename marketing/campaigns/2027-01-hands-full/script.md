# Hands full: video script

15 seconds, 1080x1920, 30 frames a second. `reel.mp4` has the ask. `reel-post.mp4` is the same video cut at 0:10, for the unpaid post.

| Time | What you hear | What you see |
| --- | --- | --- |
| 0.0 | A phone buzzing on the floor, and funk on a small radio in the room. "Both hands in a furnace. Guess what's ringing." | The phone rings against a mug and lights the floor. Behind it he's turning a screw. He stops. The whole line is on screen from the first frame |
| 4.0 | "Leave it. Our AI picks up." | He goes back to work and we move over to his hands. The buzzing stops dead on "picks", and the full band comes in. "Example call" comes on |
| 7.0 | A text lands. "Job's booked." | In close on the phone: "Our AI booked the job. Furnace tune-up, Thursday 9 AM." |
| 8.6 | "You never stood up." | Back out. The text is on the phone and he's still turning the screw |
| 10.2 | "Don't believe me? Call it. Pretend your heat's out." | Held still: Call our AI demo. Pretend your heat's out. (708) 286-5133. Nobody's coming, it's a demo line. Two weeks free. No contract, no card |

The number and the job are made up. The furnace is off and open, so there's no flame. The phone screen is our own drawing, not a copy of a real app, and has no call buttons on it.
The end card says it's a demo because a family with no heat could see it and call.

**Voice:** made on our own computer with Qwen3-TTS (Apache 2.0, fine for ads) from a written description: a man in his thirties, Midwestern, upbeat and quick, giving a friend a good tip. It copies nobody.
The first voice was older, lower and flat, and the owner said it sounded depressed (December 25, 2026). One continuous take, `source/video/voice-spark_12.flac`. The edits: pauses shortened by a fraction of a second, the level evened out and a little room added. If Ads Manager asks whether the ad uses AI, answer yes. When posting it unpaid, switch on Meta's AI label: they
[require it for realistic computer-made voices](https://about.fb.com/news/2024/02/labeling-ai-generated-images-on-facebook-instagram-and-threads/) (2024; check the current rule first).
**Sound:** all made by us in `source/video/sounds.py`.
**Music:** "Gotta Keep On Movin'" by Bryan Teoh, public domain: see [`studio/music`](../../studio/music/README.md). It plays like a small radio in the basement until the AI picks up.
The settings are under `music` in `pace.json`.
**Picture:** the designer's 3D scene, rendered in parts by `source/video/passes.py`, so the hands, light and camera really move.

## Change it

Run these from the top of the repository.

- Words, camera, light: `source/video/reel.html`, `reel.js` and `shots.js`. Then `render.sh`, which runs
  `marketing/studio/render.mjs` in four parts at once (about 5 minutes)
- What's said, or the timing: `voices.py`, `words.py` (in Two basements), then `mix.py`. The pauses are in `pace.json`. It writes `timeline.js`, and the picture follows.
- Put sound and picture together, and cut the post version: `finish.sh`
- The scene itself: `passes.sh`, then `layers.py`. The scene is the designer's, in `source/hands.py`
