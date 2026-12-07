#!/bin/sh
# Abrão (Parte 6), aquarela: rebuilds the film. Music comes from musica-estilos/watercolor/mix.wav (original score).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
cd "$LIB"
RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
cp "$HERE/../musica-estilos/watercolor/mix.wav" "$HERE/out/mix.wav"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte6_watercolor.mp4"
