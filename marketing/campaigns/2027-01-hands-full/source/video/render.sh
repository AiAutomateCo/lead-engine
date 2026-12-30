#!/bin/bash
# bash render.sh <folder for the picture>   Draws reel.html with marketing/studio/render.mjs in four parts at once (one part uses one processor), then joins them: picture.mp4
# NAME=-calls before it draws reel-calls.html, the version with another opening
set -e; here=$(cd "$(dirname "$0")" && pwd); out=$1; mkdir -p "$out"; studio=$here/../../../../studio/render.mjs
frames=$(node -e 'global.window={};eval(require("fs").readFileSync(process.argv[1],"utf8"));console.log(Math.round(window.T.stop*30))' "$here/timeline$NAME.js"); n=${PARTS:-4}; jobs=(); : > "$out/parts.txt"
trap 'rm -f "$here"/part-*.html' EXIT
for i in $(seq 0 $((n - 1))); do
  a=$((frames * i / n)); b=$((frames * (i + 1) / n)); sed "s#<script src=\"reel.js\">#<script>window.PART = [$a / 30, $b / 30];</script><script src=\"reel.js\">#" "$here/reel$NAME.html" > "$here/part-$i.html"
  node "$studio" "$here/part-$i.html" --out "$out/part-$i.mp4" --crf "${CRF:-13}" & jobs+=($!); echo "file 'part-$i.mp4'" >> "$out/parts.txt"
done
for j in "${jobs[@]}"; do wait "$j"; done
ffmpeg -y -v error -f concat -safe 0 -i "$out/parts.txt" -c copy "$out/picture.mp4"; echo "picture.mp4: $(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 "$out/picture.mp4") frames of $frames"
