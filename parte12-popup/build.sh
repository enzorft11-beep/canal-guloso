#!/bin/sh
# As estrelas e a aliança (Parte 12, sem voz), livro pop-up de papel: one command rebuilds the film. Score: ../musica-estilos/popup12/mix.wav (original, made separately).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
mkdir -p "$HERE/out" "$HERE/stills/p"
cd "$HERE" && node -e "import('./story.js').then(({cues})=>{const f=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=(s%60).toFixed(3).replace('.',',').padStart(6,'0');return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+x};require('fs').writeFileSync('subtitles_pt.srt',cues().map((c,i)=>(i+1)+'\n'+f(c.t0)+' --> '+f(c.t1)+'\n'+c.text+'\n').join('\n'))})"
cd "$LIB"
node core/render/still.mjs "$HERE" 0 --size 1080x1920 --q "capa=1" --out "$HERE/stills/p" --prefix poster_ && cp "$HERE/stills/p/poster_0.jpg" "$HERE/poster.jpg"
[ -f "$HERE/out/video.mp4" ] || RENDER_SLOTS=1 node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
[ -f "$HERE/out/mix.wav" ] || cp "$HERE/../musica-estilos/popup12/mix.wav" "$HERE/out/mix.wav"
sh "$HERE/master.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/parte12_popup_sem_voz.mp4"
