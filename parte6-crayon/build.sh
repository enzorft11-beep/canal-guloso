#!/bin/sh
# Abrão (Parte 6), Crayon Picture Book: one command rebuilds the film. Score: ../musica-estilos/crayon/mix.wav (original, made separately).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
cd "$LIB"
RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
[ -f "$HERE/out/mix.wav" ] || cp "$HERE/../musica-estilos/crayon/mix.wav" "$HERE/out/mix.wav"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte6_crayon.mp4"
