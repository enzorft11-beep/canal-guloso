#!/bin/sh
# Abrão (Parte 6), Impasto Oil Painting: one command rebuilds the film. Music comes from musica-estilos/impasto (original, numpy).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
[ -f "$HERE/out/mix.wav" ] || cp "$HERE/../musica-estilos/impasto/mix.wav" "$HERE/out/mix.wav"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte6_impasto.mp4"
