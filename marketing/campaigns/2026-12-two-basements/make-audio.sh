#!/bin/bash
# Makes the reel's sound: the voice, then our own ring, wind and small sounds, all generated with ffmpeg.
# Run it from this folder. Writes voice.wav, voice.js and mix.wav (the file the reel is rendered with).
set -e
python3 ../../studio/voice.py lines.txt --out voice.wav --voice am_michael --speed 1.05

# One phone bell: two gongs struck in turn, 20 strikes a second. Rings at 6.9s and again at 9.2s, then it's picked up.
gong() { echo "exp(-14*mod(t\,0.1))*(sin(2*PI*$1*t)+0.55*sin(2*PI*$1*2.32*t)*exp(-20*mod(t\,0.1))+0.25*sin(2*PI*$1*3.9*t)*exp(-40*mod(t\,0.1)))"; }
bell="0.22*($(gong 1180))+0.2*($(gong 1490 | sed 's/mod(t/mod(t+0.05/g'))"
tick() { echo "0.25*sin(2*PI*$1*t)*exp(-16*t)+0.12*sin(2*PI*$1*1.5*t)*exp(-22*t)"; }

ffmpeg -y -loglevel error -i voice.wav \
  -f lavfi -i "aevalsrc=$bell:s=48000:d=1.35" \
  -f lavfi -i "aevalsrc=$bell:s=48000:d=1.05" \
  -f lavfi -i "anoisesrc=color=brown:r=48000:d=24.9:a=0.5:seed=4" \
  -f lavfi -i "aevalsrc=0.4*sin(2*PI*(52+30*exp(-18*t))*t)*exp(-9*t)+0.12*sin(2*PI*410*t)*exp(-30*t):s=48000:d=0.8" \
  -f lavfi -i "aevalsrc=$(tick 660):s=48000:d=0.5" \
  -f lavfi -i "aevalsrc=$(tick 880):s=48000:d=0.5" \
  -filter_complex "
  [0]aresample=48000,volume=0.72,apad=whole_dur=24.9,asplit[v][key];
  [1]afade=t=out:st=1.2:d=0.15,adelay=6900[r1];
  [2]afade=t=out:st=0.97:d=0.08,adelay=9200[r2];
  [r1][r2]amix=inputs=2:normalize=0,aecho=0.8:0.5:28|47:0.25|0.15,apad=whole_dur=24.9[ring];
  [ring][key]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=180[ringd];
  [3]highpass=f=120,lowpass=f=620,tremolo=f=0.17:d=0.6,volume=0.16,afade=t=in:d=0.4,afade=t=out:st=23.7:d=1.2[wind];
  [4]adelay=5950[clunk];
  [5]asplit=2[ta][tb]; [ta]adelay=10300[t1]; [tb]adelay=14150[t2];
  [6]adelay=15500[t3];
  [v][ringd][wind][clunk][t1][t2][t3]amix=inputs=7:normalize=0:duration=first,alimiter=limit=0.9,atrim=0:24.9[o]" \
  -map "[o]" -ar 48000 -ac 1 mix.wav
