#!/bin/bash
# bash render.sh <reel> [parts]     Draws one reel in parts at the same time, joins them and adds the sound: ../<reel>.mp4
# bash render.sh <reel> look 1.5 4  Saves small pictures at those seconds instead, for checking
set -e; cd "$(dirname "$0")"; reel=$1; P=../../../private/reels; mkdir -p $P/look $P/parts; R=../../../studio/render.mjs
page() { sed "s#REEL#$reel#g; s#/\*FILL\*/#$2#" reel.html > "part-$reel-$1.html"; }
trap 'rm -f part-'$reel'-*.html' EXIT
if [ "$2" = look ]; then shift 2; for t in "$@"; do page "$t" "window.LOOK = $t;"; sed -i "s#window.frame(t + .*#window.frame($t); };#" "part-$reel-$t.html"; done
  node shots.mjs "$reel" "$@"; exit; fi
n=${2:-4}; frames=$(node -e 'global.window={};eval(require("fs").readFileSync(process.argv[1],"utf8"));console.log(Math.round(window.T.stop*30))' timeline/$reel.js); jobs=(); : > $P/parts/$reel.txt
for i in $(seq 0 $((n-1))); do a=$((frames*i/n)); b=$((frames*(i+1)/n)); page $i "window.PART = [$a / 30, $b / 30];"; node $R part-$reel-$i.html --out $P/parts/$reel-$i.mp4 --crf 14 > $P/parts/$reel-$i.log 2>&1 & jobs+=($!); echo "file '$reel-$i.mp4'" >> $P/parts/$reel.txt; done
for j in "${jobs[@]}"; do wait $j || { cat $P/parts/$reel-*.log; exit 1; }; done
ffmpeg -y -v error -f concat -safe 0 -i $P/parts/$reel.txt -i $P/$reel.wav -map 0:v -map 1:a -af "loudnorm=I=-14:TP=-1.5:LRA=11,apad" -shortest -c:v libx264 -preset medium -crf 20 -maxrate 9M -bufsize 14M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart ../$reel.mp4
echo "$reel: $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 ../$reel.mp4), $frames frames"
# one last level check: the same loudness on every reel
have=$(ffmpeg -hide_banner -i ../$reel.mp4 -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); gain=$(python3 -c "print(max(-6, min(6, -14 - ($have))))")
ffmpeg -y -v error -i ../$reel.mp4 -c:v copy -af "volume=${gain}dB,alimiter=limit=0.84:level=false" -c:a aac -b:a 192k -movflags +faststart $P/$reel-level.mp4 && mv $P/$reel-level.mp4 ../$reel.mp4
