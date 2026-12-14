#!/bin/sh
# Abrão (Parte 6), shadow puppetry: one command rebuilds the film. Music comes from ../musica-estilos/shadow/mix.wav.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
mkdir -p "$HERE/out"; cp "$HERE/../musica-estilos/shadow/mix.wav" "$HERE/out/mix.wav"
cd "$LIB"
RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte6_shadow.mp4"
