// Single source of truth: scene times (same as the 2D cut, so the Felix narration can drop in later), lines, titles, music sections.
const DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];
const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
const FALAS = [
  'Abrão perdeu a esposa para o faraó. Por uma mentira.',
  'Com fome, ele desceu ao Egito. Sarai era muito bonita.',
  'Com medo, ele pediu: diz que és minha irmã. Assim me tratarão bem, e eu continuo vivo.',
  'Mas deu errado. Os egípcios viram Sarai, e ela foi levada para a casa do faraó.',
  'Abrão ganhou presentes. Mas perdeu Sarai.',
  'Ovelhas, bois, jumentos, servos, camelos. Ele tinha tudo, menos a esposa.',
  'E a promessa? Estava em risco.',
  'Foi então que Deus agiu. Mandou grandes pragas sobre o faraó e a sua casa.',
  'O faraó chamou Abrão. E quis saber a verdade.',
  'O que você fez? Por que não me disse?',
  'O faraó devolveu Sarai e disse: pegue e vá embora.',
  'Abrão saiu do Egito com tudo.',
  'Foi medo. Mas Deus guardou a promessa.',
  'Parte 8: a terra não cabia os dois. Quem ficaria com o melhor?',
  'Um homem com medo. E uma promessa.',
];
const TELAS = ['Por uma mentira', 'Desceu ao Egito', 'Diz que és minha irmã', 'Levada ao faraó', 'Presentes|Mas sem Sarai', 'Ovelhas|Bois|Jumentos|Camelos', 'A promessa em risco', 'Deus agiu', 'O faraó chamou Abrão', 'Que é isto que fizeste?', 'Toma-a e vai-te', 'Saiu do Egito', 'Deus guardou a promessa', 'Parte 8 em breve', 'Uma promessa'];
const TITLE_IN = [1.4, .6, .5, .6, .4, .5, .3, .6, .5, .3, .6, .3, .3, .5, .4];   // seconds into the scene

// subtitles: split each line at sentence ends, time by characters, min 1.8 s; a chunk under 1.8 s merges with its neighbour
function cues(starts = T0, durs = DURS) {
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
function sceneAt(t) { let i = 0; while (i < T0.length - 1 && t >= T0[i + 1]) i++; return i; }
