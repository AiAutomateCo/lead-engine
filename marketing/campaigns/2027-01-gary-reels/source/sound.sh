#!/bin/bash
# bash sound.sh <reel>...   Puts a new mix on reels that are already drawn. Only when the timing hasn't changed.
cd "$(dirname "$0")"; P=../../../private/reels
for r in "$@"; do ffmpeg -y -v error -i ../$r.mp4 -i $P/$r.wav -map 0:v -map 1:a -af "loudnorm=I=-14:TP=-1.5:LRA=11,apad" -shortest -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 $P/$r-s.mp4
have=$(ffmpeg -hide_banner -i $P/$r-s.mp4 -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); gain=$(python3 -c "print(max(-6, min(6, -14 - ($have))))")
ffmpeg -y -v error -i $P/$r-s.mp4 -c:v copy -af "volume=${gain}dB,alimiter=limit=0.84:level=false" -c:a aac -b:a 192k -movflags +faststart ../$r.mp4; rm $P/$r-s.mp4; echo "$r $(ffprobe -v error -show_entries format=duration -of csv=p=0 ../$r.mp4)"; done
