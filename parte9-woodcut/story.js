// Single source of truth: scene times (same as Parte 6/7 so the same mix pipeline and the Felix narration drop in), lines, titles.
export const DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];
export const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
export const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
export const PARTE = 9;
export const FALAS = [
  'Quatro reis levaram Ló. Abrão tinha só 318 homens.',
  'Reis em guerra venceram Sodoma e levaram Ló.',
  'Um fugitivo avisou Abrão. Ele reuniu 318 homens treinados da sua casa e saiu atrás dos reis.',
  'À noite, Abrão dividiu os homens e chegou de surpresa. Foi atrás dos reis até Damasco.',
  'Ló e tudo o que era dele voltaram.',
  'Na volta, o rei de Sodoma veio ao encontro de Abrão.',
  'Mas outro rei chegou primeiro.',
  'Melquisedeque, rei de Salém, trouxe pão e vinho. Era sacerdote do Deus Altíssimo.',
  'Ele abençoou Abrão em nome de Deus.',
  'Abrão deu a décima parte de tudo.',
  'O rei de Sodoma ofereceu os bens. Abrão disse: não quero nada.',
  'Nem um fio de linha.',
  'Ninguém diria: eu enriqueci Abrão.',
  'Parte 10: de noite, Deus mandou Abrão contar as estrelas.',
  'Contra quatro reis, só 318 homens.',
];
export const TELAS = ['Quatro reis|318 homens', 'Ló foi levado', '318 homens', 'De noite, de surpresa', 'Ló voltou livre', 'O rei de Sodoma', 'Outro rei chegou', 'Pão e vinho', 'Abençoado', 'A décima parte', 'Não quero nada', 'Nem um fio', 'Ninguém enriqueceu Abrão', 'Parte 10 em breve', 'Só 318 homens'];
// subtitles: split each line at sentence ends, time by characters, min 1.8 s; a chunk under 1.8 s merges with its neighbour
export function cues(starts = T0, durs = DURS) {
  const out = [];
  FALAS.forEach((f, i) => {
    let parts = f.split(/(?<=[.:?])\s+/).filter(Boolean);
    const total = durs[i] - .15;
    const fit = ps => { const n = ps.reduce((a, p) => a + p.length, 0); return ps.map(p => p.length / n * total); };
    let d = fit(parts);
    while (parts.length > 1 && Math.min(...d) < 1.8) { const k = d.indexOf(Math.min(...d)); const j = k === parts.length - 1 ? k - 1 : (k === 0 ? 1 : (d[k - 1] < d[k + 1] ? k - 1 : k + 1)); const a = Math.min(j, k); parts.splice(a, 2, parts[a] + ' ' + parts[a + 1]); d = fit(parts); }
    let t = starts[i] + .05;
    parts.forEach((p, k) => { out.push({ t0: +t.toFixed(3), t1: +(t + d[k]).toFixed(3), text: p }); t += d[k]; });
  });
  return out;
}
export function sceneAt(t) { let i = 0; while (i < T0.length - 1 && t >= T0[i + 1]) i++; return i; }

