#!/bin/sh
# usage: sh make-shells.sh 2028
y=$1; mkdir -p "$y" "image/$y"
sed "s#/data/2027\.#/data/$y.#g" 2027/1.html > "$y/1.html"
for i in $(seq 2 365); do cp "$y/1.html" "$y/$i.html"; done
[ -f "data/$y.js" ] || cp data/2027.js "data/$y.js"
[ -f "data/$y.css" ] || cp data/2027.css "data/$y.css"
[ -f "data/$y.json" ] || echo '[]' > "data/$y.json"
