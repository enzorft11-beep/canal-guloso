#!/bin/sh
# usage: prev.sh name t1 t2 ...  -> stills + sheet in stills/<name>
N=$1; shift; D=/home/user/canal-guloso/parte6-crayon/stills/$N; rm -rf $D; mkdir -p $D
cd /root/lemo-opuscar && node core/render/still.mjs /home/user/canal-guloso/parte6-crayon "$@" --size 540x960 --out $D 2>&1 | grep -iv "GL Driver\|note\]\|^/home"
.venv/bin/python core/render/sheet.py $D/sheet.jpg $(ls $D/t_*.jpg | sort -t_ -k2 -n) --cols 5 --w 300 >/dev/null
