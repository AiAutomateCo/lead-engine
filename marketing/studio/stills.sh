#!/bin/bash
# bash marketing/studio/stills.sh   Draws every still ad and post again, 1080x1350, so a change to brand.css or parts.js reaches all of them.
# A page with several headlines is opened as page.html?line=a. render.mjs can't pass that on, so it goes in a small temporary page.
set -e; studio=$(cd "$(dirname "$0")" && pwd); cd "$studio/../campaigns"
draw() {  # page, line, picture
  t="${1%.html}-_$2.html"; echo "<!doctype html><style>html,body{margin:0;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style><iframe src='$(basename "$1")?line=$2'></iframe>" > "$t"
  node "$studio/render.mjs" "$t" --out "$3" --size 1080x1350 > /dev/null; rm "$t"; echo "$3"
}
draw 2026-12-two-basements/ad.html a 2026-12-two-basements/ad.png
draw 2026-12-two-basements/ad.html c 2026-12-two-basements/ad-c.png
draw 2027-01-hands-full/ad.html a 2027-01-hands-full/ad-a.png
draw 2027-01-hands-full/ad.html c 2027-01-hands-full/ad-c.png      # b was dropped in the comparison
draw 2027-01-hands-full/posts/dare.html a 2027-01-hands-full/posts/dare.png
draw 2027-01-hands-full/posts/five-ways.html a 2027-01-hands-full/posts/five-ways.png
