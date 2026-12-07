// Single source of truth: scene times (same as the 2D cut, so the Felix narration can drop in later), lines, titles, music sections.
export const DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];
export const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
export const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
export const FALAS = [
  '75 anos, nenhum filho. E uma ordem: sai da tua terra.',
  'Abrão morava em Harã. A mulher dele, Sarai, não tinha filhos.',
  'A ordem completa: deixa a casa do teu pai. Vai para a terra que eu te mostrarei.',
  'E Deus prometeu: uma grande nação, um nome grande, e bênção para todas as famílias da terra.',
  'Abrão obedeceu. Partiu sem saber para onde ia.',
  'Sarai foi com ele. Ló, o sobrinho, também. E todos os que viviam com eles.',
  'Seguiram caminho rumo a Canaã. E chegaram.',
  'Passaram por Siquém, ao carvalho de Moré. Mas já havia gente na terra: os cananeus.',
  'Ali Deus prometeu: à tua descendência darei esta terra.',
  'Abrão não construiu uma torre. Construiu um altar.',
  'Em Betel, outro altar. E ali ele invocou o nome do Senhor.',
  'E seguiu andando, sempre rumo ao sul.',
  'Mas houve fome na terra.',
  'Parte 7: com fome na terra prometida, para onde ele iria?',
  'Um homem sem filhos. E uma promessa.',
];
export const TELAS = ['Sai da tua terra', 'Abrão e Sarai', 'Deixa tudo|Uma terra que não se vê', 'Nação|Nome|Bênção', '75 anos', 'Sarai, Ló e todos', 'Rumo a Canaã', 'Siquém|Já havia gente', 'À tua descendência', 'Torre não. Altar.', 'Betel', 'Rumo ao sul', 'Houve fome', 'Parte 7 em breve', 'Uma promessa'];
export const TITLE_IN = [1.9, .5, .4, .5, .6, .6, .3, .5, .5, .3, .7, .4, .5, .5, .4];   // seconds into the scene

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

// --- engraving additions: plate numbers (roman) and scripture reference per scene
export const ROM = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
export const REFS = ['Gênesis 12:1','Gênesis 11:30','Gênesis 12:1','Gênesis 12:2-3','Gênesis 12:4','Gênesis 12:5','Gênesis 12:5','Gênesis 12:6','Gênesis 12:7','Gênesis 12:7','Gênesis 12:8','Gênesis 12:9','Gênesis 12:10','Gênesis 12:10','Gênesis 12:1-2'];
