#!/bin/bash
# bash finish.sh <picture.mp4 from render.mjs> <folder with mix.wav and mix-post.wav>   Puts sound to picture at -14 LUFS and cuts the post version.
# NAME=-calls before it makes reel-calls.mp4 instead
set -e; here=$(cd "$(dirname "$0")" && pwd); out=$here/../..; end=$(node -e 'global.window={};eval(require("fs").readFileSync(process.argv[1],"utf8"));console.log(Math.round(window.T.end*30)/30)' "$here/timeline$NAME.js")
loud() { ffmpeg -hide_banner -nostats -i "$1" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | node -e 'const j=JSON.parse(require("fs").readFileSync(0,"utf8").match(/\{[^{}]*\}\s*$/)[0]);console.log(`loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}`)'; }
video="-c:v libx264 -preset slow -crf ${CRF:-19} -maxrate 10M -bufsize 16M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart"
ffmpeg -y -v error -i "$1" -i "$2/mix.wav" -map 0:v -map 1:a -af "$(loud "$2/mix.wav"),apad" -shortest $video "$out/reel$NAME.mp4"
[ -n "$NAME" ] && exit
ffmpeg -y -v error -t "$end" -i "$1" -i "$2/mix-post.wav" -map 0:v -map 1:a -af "$(loud "$2/mix-post.wav"),apad" -t "$end" $video "$out/reel-post.mp4"
ls -la "$out/reel.mp4" "$out/reel-post.mp4"
