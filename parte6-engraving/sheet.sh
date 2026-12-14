#!/bin/sh
# usage: sheet.sh name t1 t2 ... ; renders stills + contact sheet in stills/<name>
N=$1; shift
cd /root/lemo-opuscar
rm -rf /home/user/canal-guloso/parte6-engraving/stills/$N
node core/render/still.mjs /home/user/canal-guloso/parte6-engraving "$@" --size 1080x1920 --out /home/user/canal-guloso/parte6-engraving/stills/$N 2>&1 | grep -v "WebGL\|^/home" | head -20
.venv/bin/python core/render/sheet.py /home/user/canal-guloso/parte6-engraving/stills/$N.jpg $(ls /home/user/canal-guloso/parte6-engraving/stills/$N/*.jpg | sort -t_ -k2 -n) --cols 5 --w 360 | tail -1
