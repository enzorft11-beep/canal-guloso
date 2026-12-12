#!/bin/sh
# Egito (Parte 7), aquarela: rebuilds the film. Music comes from musica-estilos/watercolor7/mix.wav (original score).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
mkdir -p "$HERE/out"
cd "$LIB"
RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
cp "$HERE/../musica-estilos/watercolor7/mix.wav" "$HERE/out/mix.wav"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte7_watercolor.mp4"
