# How the picture is made

It reuses the Two basements set. `hands.py` adds the open furnace, gloves, sleeves and camera. Python 3.13 with
`pip install bpy OpenEXR pillow numpy`. Run from this folder:

1. `python ../../2026-12-two-basements/reel/source/assets.py` and `python gloves.py`, once: free CC0 props.
2. `python shoot.py 1620 2880 24 /tmp/hands`: one picture per light. About 8 minutes on 4 busy cores.
   Try changes small first: `python shoot.py 405 720 16 /tmp/test`.
3. `python develop.py /tmp/hands ..`: adds the lights together and saves `scene.jpg`, `scene-dark.jpg` (phone off), `scene-big.jpg`,
   `scene-near.png` and `scene-phone.json`. Brightness, phone glow and fill are the three numbers at its top; changing them needs no new render.
4. `bash marketing/studio/stills.sh`: the ads and posts, from `../ad.html` and `../posts/`.

`video/` belongs to the video.
