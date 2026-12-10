// Single source of truth: scene times (same as Parte 6/7 so the same mix pipeline and the Felix narration drop in), lines, titles.
export const DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];
export const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
export const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
export const PARTE = 8;
export const FALAS = [
  'Como assim Abrão deixou Ló pegar a melhor terra?',
  'Os rebanhos cresceram tanto que a terra não cabia os dois.',
  'Os pastores começaram a brigar. Então Abrão disse a Ló: não haja briga entre nós, somos parentes.',
  'Escolha a terra que quiser. Se for para a esquerda, eu vou para a direita. Você decide primeiro.',
  'Ló olhou o vale do Jordão.',
  'Era verde, cheio de água, como um jardim. Ló pensou: esse é o melhor.',
  'Ló escolheu e foi embora.',
  'Armou as tendas perto de Sodoma. Mas aquela gente era muito má.',
  'Abrão ficou sozinho, com o que sobrou.',
  'Foi então que Deus falou com ele.',
  'Levanta os olhos. Tudo o que você vê, eu darei a você.',
  'Como o pó da terra.',
  'Abrão se mudou. E levantou um altar.',
  'Parte 9: Ló morava perto de Sodoma. Até que a guerra chegou.',
  'O melhor, mas para quem?',
];
export const TELAS = ['Quem escolhe primeiro?', 'Terra pequena demais', 'Não haja briga|Somos parentes', 'Escolha você', 'O vale do Jordão', 'Verde como um jardim', 'Ló partiu', 'Perto de Sodoma', 'Abrão ficou só', 'Deus falou', 'Levanta os olhos', 'Como o pó da terra', 'Um altar em Hebrom', 'Parte 9 em breve', 'O melhor para quem?'];
export const TITLE_IN = [1.6, .5, .5, .5, .3, .6, .3, .6, .4, .3, .5, .3, .4, .5, .4];   // seconds into the scene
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
export const REFS = ['Gênesis 13:9','Gênesis 13:5-6','Gênesis 13:7-8','Gênesis 13:9','Gênesis 13:10','Gênesis 13:10','Gênesis 13:11','Gênesis 13:12-13','Gênesis 13:11','Gênesis 13:14','Gênesis 13:14-15','Gênesis 13:16','Gênesis 13:18','Gênesis 14:1-12','Gênesis 13:11'];
