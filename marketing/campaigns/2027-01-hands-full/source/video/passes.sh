#!/bin/bash
# PY=<python with bpy> ASSETS=<the Poly Haven props> bash passes.sh <folder for the passes>   All the parts of the picture, about 10 minutes. Then: python layers.py <folder> ../../scene-phone.json
here=$(cd "$(dirname "$0")" && pwd); export DESIGN=${DESIGN:-$here/..}; o=$1; run() { "$PY" "$here/passes.py" "$@"; }; front=0.1,0.5666667,0.28125,0.65625
run 540 960 4 "$o" near
CROP=0.4,1.0,0.2375,0.4625 run 1080 1920 20 "$o" hands 0 14          # 14 positions of the wrist
LIGHT=phone run 540 960 32 "$o" room; LIGHT=work run 1080 1920 28 "$o" room
CROP=$front run 2160 3840 24 "$o" phone; CROP=$front run 2160 3840 20 "$o" mug
