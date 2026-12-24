# Studio

Turns HTML into finished ads and videos. Design in HTML, CSS and SVG; these tools make the files you upload.

- `brand.css`: fonts, colours, video scenes and the Reels safe area. `logo.svg`: the logo
- `templates/ad.html`, `templates/reel.html`: starting points. Copy one into the campaign folder; don't edit it here
- `render.mjs`: HTML → PNG or MP4. `voice.py`: text → voiceover. `studio.js`: times the scenes to the voice

## Still ad

```
node marketing/studio/render.mjs marketing/campaigns/<name>/ad.html --out marketing/campaigns/<name>/ad.png --size 1080x1350
```

## Reel or video ad

1. Write what's said in `lines.txt`, one line per row. Spell phone numbers and prices the way they're spoken, and put how they should
   be shown after a `|`: `Call seven oh eight, two eight six, fifty-one thirty-three. | Call (708) 286-5133.`
2. Make the voice. It prints each line's number and time:
   `python3 marketing/studio/voice.py lines.txt --out voice.wav`
3. Copy `templates/reel.html` beside `voice.wav` and `voice.js`. Give each scene its voice lines: `data-lines="0-1"`.
4. Render: `node marketing/studio/render.mjs reel.html --out reel.mp4 --audio voice.wav`
5. Look at frames: `ffmpeg -i reel.mp4 -vf "fps=1,scale=270:-1,tile=6x5" -frames:v 1 frames.png`.
   To check nothing sits under the app's buttons, render once with `--guides` to a temporary file.

Animate with CSS animations, SVG, or `window.draw = (t) => { ... }` for anything else. Timers, `requestAnimationFrame` and CSS transitions
won't show up, because every frame is drawn separately. Opening the HTML through a local web server plays it live, without sound.

Sound effects or music: mix them into the voice file with ffmpeg first, and only use sounds we made or have a licence for. ffmpeg can make
simple ones, such as a phone ring (`sine=frequency=440` with `sine=frequency=480`, two seconds on, four off).

Needs Node, Playwright, ffmpeg and Python 3. All of them are already in Claude Code's cloud sessions.
