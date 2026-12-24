#!/bin/bash
# Makes ad-a.png and ad-c.png. render.mjs can't pass ?line= to a page, so each one is opened inside a small temporary page.
cd "${1:-$(dirname "$0")/..}" || exit 1
STUDIO=$(git rev-parse --show-toplevel)/marketing/studio
for l in a c; do   # b was dropped in the comparison; add it back here to see it
  echo "<!doctype html><style>html,body{margin:0;height:100%;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style><iframe src='ad.html?line=$l'></iframe>" > "_$l.html"
  node "$STUDIO/render.mjs" "_$l.html" --out "ad-$l.png" --size 1080x1350; rm "_$l.html"
done
