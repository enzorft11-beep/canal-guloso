#!/bin/sh
# Ló escolhe primeiro (Parte 8), gravura em cobre: rebuilds the film. Music: out/mix.wav (original score, musica-estilos/engraving8).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
mkdir -p "$HERE/out" "$HERE/stills"
[ -f "$HERE/out/mix.wav" ] || cp "$HERE/../musica-estilos/engraving8/mix.wav" "$HERE/out/mix.wav"
cd "$LIB"
[ -f "$HERE/out/video.mp4" ] || RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte8_engraving.mp4"
node core/render/still.mjs "$HERE" 0 --size 1080x1920 --q "capa=1" --out "$HERE/stills/p" --prefix poster_ && cp "$HERE/stills/p/poster_0.jpg" "$HERE/poster.jpg"
