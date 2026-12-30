# Studio

Turns HTML into finished ads and videos. Design in HTML, CSS and SVG; these tools make the files you upload.

- `brand.css`: fonts, colours, video scenes, the Reels safe area, and the look every piece shares. `logo.svg`: the logo
- `parts.js`: the shared parts, ready to drop in: `<div data-part="header">`, `footer`, `end` (a video's last screen) and `ring` (a phone ringing).
  **Use these, don't redraw them**: the owner wants every piece to match. `stills.sh` draws every still ad and post again after a change
- `voices/`: the fixed cast, the same people in every video
- `templates/ad.html`, `templates/reel.html`: starting points. Copy one into the campaign folder; don't edit it here
- `render.mjs`: HTML → PNG or MP4. `voice.py`: text → voiceover. `studio.js`: times the scenes to the voice

## Still ad

```
node marketing/studio/render.mjs marketing/campaigns/<name>/ad.html --out marketing/campaigns/<name>/ad.png --size 1080x1350
```

## Reel or video ad

1. Write what's said in `lines.txt`, one line per row. Spell phone numbers and prices the way they're spoken, and put how they should
   be shown after a `|`: `Call seven oh eight, two eight six, fifty-one thirty-three. | Call (708) 286-5133.`
2. Make the voice. It reads the whole script in one natural take, then prints each line's number and time:
   `python3 marketing/studio/voice.py lines.txt --out voice.wav --voice boy --take 1`
   The narrator is always `boy`, our AI is always `girl`, and the customer on the phone is always `caller`. Make two or three takes. The owner's ear decides, not ours
3. Copy `templates/reel.html` beside `voice.wav` and `voice.js`. Give each scene its voice lines: `data-lines="0-1"`.
4. Render: `node marketing/studio/render.mjs reel.html --out reel.mp4 --audio voice.wav`
5. Look at frames: `ffmpeg -i reel.mp4 -vf "fps=1,scale=270:-1,tile=6x5" -frames:v 1 frames.png`.
   To check nothing sits under the app's buttons, render once with `--guides` to a temporary file.

Animate with CSS animations, SVG, or `window.draw = (t) => { ... }` for anything else. Timers, `requestAnimationFrame` and CSS transitions
won't show up, because every frame is drawn separately. Opening the HTML through a local web server plays it live, without sound.

Music: `music/` has our song and `bed.py`, which lays it under a voice. Every reel uses it. `voices/mic.py` gives the narrator the same sound every time.
Sound effects: mix them into the voice file with ffmpeg first. Only use sounds and music we made or have a licence for. ffmpeg can make
simple ones, such as a phone ring (`sine=frequency=440` with `sine=frequency=480`, two seconds on, four off).

## A film look

For a video that carries a campaign, build the scene in 3D instead of drawing it flat. `campaigns/2026-12-two-basements/reel/source/`
shows how: Blender runs from Python on this computer (`pip install bpy`, Python 3.13), with free CC0 props from Poly Haven.
Two tricks keep it quick without a graphics card. Close-ups are rendered once per light, and the page flickers, mixes and drifts them. Only the
shot where the camera really travels is rendered frame by frame. Show the owner a few still frames before the long render.

Needs Node, Playwright, ffmpeg and Python 3. All of them are already in Claude Code's cloud sessions.
