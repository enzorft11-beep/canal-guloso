import { cues, T0, DURS } from './story.js';
import fs from 'fs';
const f = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')},${String(ms % 1000).padStart(3,'0')}`; };
const out = cues().filter(c => !(c.t0 >= T0[12] && c.t0 < T0[13])).map(c => ({ t0: c.t0, t1: c.t1, text: c.text }));
out.push({ t0: T0[12] + 1.0, t1: T0[12] + DURS[12], text: 'MAS HOUVE FOME na terra.' });
out.sort((a, b) => a.t0 - b.t0);
fs.writeFileSync('subtitles_pt.srt', out.map((c, i) => `${i + 1}\n${f(c.t0)} --> ${f(c.t1)}\n${c.text}\n`).join('\n'));
