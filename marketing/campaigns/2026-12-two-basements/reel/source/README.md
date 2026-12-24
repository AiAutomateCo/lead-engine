# How the reel is made

Run everything from this folder. `../layers`, `../dolly`, `../timeline.js` and `../mix.wav` are what the page uses.

**Sound**: `python voices.py`, then `python words.py takes/*.wav` (finds when each word is said), then `python mix.py`.
The cut points in `mix.py` count words in these takes. If the script changes, check them. The takes themselves aren't saved here.
Making them again gives the same words and voice description, but not exactly the same reading.

**Pictures**: Python 3.13 with `pip install bpy OpenEXR pillow numpy`, then `python assets.py` once.

| Command | Makes | On 4 processor cores |
| --- | --- | --- |
| `python passes.py A 864 1536 40 exr` (also `C`, `B`, `D`; `Z 1080 1920 20`) | close-ups and the end card, one image per light | about 20 minutes for all |
| `python layers.py exr ../layers` | those images as JPEGs for the page | seconds |
| `python move.py 0:126:1 648 1152 14 frames` | the camera move, frame by frame | about 30 minutes |

`A` his phone, `B` his basement, `C` her phone, `D` her basement, `Z` the end card. `scene.py` is the set.
Try changes small first: `python move.py 0:126:25 270 480 16 test`.
