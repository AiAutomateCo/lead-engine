# Ten reels

**Goal:** find out which kind of opening holds HVAC shop owners. Unpaid Instagram reels, not ads.
**For:** owners of small heating and cooling shops around Chicago.
**The one message:** you do the job, our AI gets the phone.
**Offer:** only 8 and 10 ask people to call the demo. The rest end on one line and our name.
**Judged by:** how long people watch, and how many send it to someone. Compare after the same number of days. With so few followers, expect small numbers and treat
close results as a tie.

**Status:** made. The owner said not to post yet (December 30, 2026). Nothing goes out without a yes to each one.

| # | Reel | Kind | Hook on screen |
| --- | --- | --- | --- |
| 1 | `01-new-guy.mp4` | Funny | We hired a new guy to answer the phones. |
| 2 | `02-night-shift.mp4` | Funny | Our shop camera caught the new guy at 2 AM. |
| 3 | `03-noise.mp4` | Funny | "It just started making a noise." |
| 4 | `04-friday.mp4` | Funny | Friday. 4:59 PM. Nobody move. |
| 5 | `05-quiet-day.mp4` | Funny | POV: somebody at the shop said "quiet day today." |
| 6 | `06-stop-answering.mp4` | Professional | Stop answering your phone in the middle of a job. |
| 7 | `07-after-the-beep.mp4` | Professional | What happens after your voicemail beeps? |
| 8 | `08-two-endings.mp4` | Professional, asks for the call | Same call. Two endings. |
| 9 | `09-google-charge.mp4` | Professional | Google can charge you for a call you never answered. |
| 10 | `10-one-night.mp4` | Professional, asks for the call | One cold night at a heating shop. |

The rubber duck is "the new guy". He's hired and fired in 1, caught on camera in 2, stares at the phone in 4, and said the word in 5.

Words to post with them: `posts.md`. Why these hooks: `../../research/2026-12-30-reel-hooks.md`.

## How they're made

`source/lines.json` has every spoken line. `say.py` records them with our fixed voices, `mix.py` makes the sound and the timing, `scenes/` has one file per
reel, and `render.sh` draws it. The 3D props are free to use (Poly Haven, CC0): `fetch.py` downloads them into `marketing/private/reels/assets`, which isn't in git.
Three.js 0.188 and cannon-es go in `marketing/private/reels/three`.
