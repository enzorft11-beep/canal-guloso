// writes subtitles_pt.srt from story.js
import { cues } from './story.js'; import fs from 'fs';
const f = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), x = Math.floor(ms % 60000 / 1000), z = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')},${String(z).padStart(3, '0')}`; };
fs.writeFileSync(new URL('./subtitles_pt.srt', import.meta.url), cues().map((c, i) => `${i + 1}\n${f(c.t0)} --> ${f(c.t1)}\n${c.text}\n`).join('\n'));
