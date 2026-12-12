#!/bin/sh
# O resgate de Ló (Parte 9) · Xilogravura: rebuilds the film. The score comes from ../musica-estilos/woodcut9/mix.wav (composed separately).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
mkdir -p "$HERE/out" "$HERE/stills"
cd "$LIB"
[ -f "$HERE/out/video.mp4" ] || RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
cp "$HERE/../musica-estilos/woodcut9/mix.wav" "$HERE/out/mix.wav"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte9_woodcut.mp4"
node core/render/still.mjs "$HERE" 0 --size 1080x1920 --q "poster=1" --out "$HERE/stills/p" --prefix poster_ && cp "$HERE/stills/p/poster_0.jpg" "$HERE/poster.jpg"
