# Five reels about your phone

Asked for by the owner on December 31, 2026, to replace the "what if" reels: about the business from the first second, funny, and made to pull in views. 15 to 20 seconds.
Nothing is posted; each needs its own yes, with its caption (`posts.md`).

**For:** Chicago HVAC shop owners. **The one message:** you can't get to the phone, so our AI picks up and books the job.

| Reel | The joke | The music, and where it stops |
| --- | --- | --- |
| 1 Gary | Your voicemail is a real man at your front desk. He says "beep" and goes back to sleep | Plucked and sneaky. Dead silence for the beep, back when he's wheeled out |
| 2 Watching | Your phone waits until both your hands are in a furnace | A slow, dusty standoff. Cut off by the ring |
| 3 Wedding | You answer every call yourself, even at the altar | An upbeat band, then a church organ. Silence for "what's the address?" |
| 4 Mammoth | "I'll call you back in five minutes," until a mammoth answers | A gentle waltz on an old record that winds down as the house freezes |
| 5 The line | Everyone who got your voicemail turns up at your shop | A busy little tune. Stops when she asks "did you get my message?" |

**Made to be watched, from our research** (`research/2026-12-30-reel-hooks.md`): the point is on screen in words from the first frame, each has one picture people haven't seen
before, and the last line calls back to the joke. None of that is proven for us yet. A duck hides in every one.

**Music:** the owner said the old song sounded like AI and like an ad, and asked for music that sounds natural and follows what's happening. So each reel has its own played piece
that stops and starts with the story. All five are from FreePD, a public-domain library that closed in 2025, through the
[Internet Archive's copy](https://archive.org/details/freepd): "Managing Mischief", "Murder On The Bayou", "Lucky Break", "Isolation Waltz" and "Busybody", all by Bryan Teoh. Each file carries its composer's note giving it to the public domain in 2020. The organ, the bells and the mammoth are made in `source/mix.py`.
Our other videos still have the old song. If the owner likes this music, that's the next thing to decide.

**Made with** `source/`: `say.py` records the voices, `mix.py` the sound, `scenes/` the pictures, `render.sh` the finished file.
