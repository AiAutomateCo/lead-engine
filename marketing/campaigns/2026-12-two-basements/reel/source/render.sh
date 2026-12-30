#!/bin/bash
# bash render.sh <mix.wav> <folder to work in>   Draws reel.html in four parts at once, joins them and puts the sound to it at -14 LUFS: ../../reel.mp4
set -e; here=$(cd "$(dirname "$0")" && pwd); top=$here/../..; out=$2; mkdir -p "$out"; n=${PARTS:-4}; jobs=(); : > "$out/parts.txt"
frames=$(node -e 'global.window={};eval(require("fs").readFileSync(process.argv[1],"utf8"));console.log(Math.round(window.T.stop*24))' "$here/../timeline.js"); trap 'rm -f "$top"/part-*.html' EXIT
for i in $(seq 0 $((n - 1))); do
  a=$((frames * i / n)); b=$((frames * (i + 1) / n)); sed "s#<script src=\"reel/reel.js\">#<script>window.PART = [$a / 24, $b / 24];</script><script src=\"reel/reel.js\">#" "$top/reel.html" > "$top/part-$i.html"
  node "$top/../../studio/render.mjs" "$top/part-$i.html" --out "$out/part-$i.mp4" --fps 24 --crf 14 & jobs+=($!); echo "file 'part-$i.mp4'" >> "$out/parts.txt"
done
for j in "${jobs[@]}"; do wait "$j"; done
ffmpeg -y -v error -f concat -safe 0 -i "$out/parts.txt" -c copy "$out/picture.mp4"; echo "picture.mp4: $(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 "$out/picture.mp4") frames of $frames"
loud=$(ffmpeg -hide_banner -nostats -i "$1" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | node -e 'const j=JSON.parse(require("fs").readFileSync(0,"utf8").match(/\{[^{}]*\}\s*$/)[0]);console.log(`loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}`)')
ffmpeg -y -v error -i "$out/picture.mp4" -i "$1" -map 0:v -map 1:a -af "$loud,apad" -shortest -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart "$top/reel.mp4"; ls -la "$top/reel.mp4"
