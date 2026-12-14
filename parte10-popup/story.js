// Single source of truth: scene times (same as the 2D cut, so the Felix narration can drop in later), lines, titles, music sections.
export const DURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];
export const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
export const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
export const FALAS = [
  'Por que Deus mandou Abrão contar as estrelas? Ele não tinha nem um filho.',
  'Deus disse: não tenha medo, eu sou o seu escudo.',
  'Abrão respondeu: o que adianta tudo isso? Não tenho filho. Meu herdeiro será um servo da minha casa.',
  'Mas Deus disse: não será ele. O seu herdeiro será um filho seu, nascido de você.',
  'Então Deus o levou para fora.',
  'Olha para o céu e conta as estrelas, se puder. Assim será a sua descendência.',
  'E Abrão acreditou em Deus.',
  'Deus viu essa confiança e a contou como justiça.',
  'Mas ele perguntou: como vou ter certeza?',
  'Deus fez uma aliança com ele.',
  'Abrão dormia. Uma tocha de fogo passou entre os dois lados.',
  'Deus prometeu a terra a ele.',
  'Do Egito até o Eufrates.',
  'Parte 11: Sarai cansou de esperar. E tomou uma decisão.',
  'Contar não dava. Mas ele confiou.',
];
export const TELAS = ['Conta as estrelas', 'Eu sou o teu escudo', 'Sem filho|Um servo herdeiro', 'Um filho seu', 'Para fora', 'Conta, se puderes', 'Abrão creu', 'Contado como justiça', 'Como saberei?', 'Uma aliança', 'A tocha de fogo', 'A terra prometida', 'Do Egito ao Eufrates', 'Parte 11 em breve', 'Ele confiou'];
export const MAP = [3, 8, 1, 10, 2, 3, 4, 8, 12, 9, 10, 6, 11, 13, 14];       // pop-up book spread used by each scene of this part
export const OFF = { 7: 1.2, 5: 2.2 };                                                  // start offset inside the borrowed scene
export const TITLE_IN = [1.7, .5, .5, .5, .4, .5, .3, .5, .4, .3, .5, .3, .3, .5, .4];   // seconds into the scene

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
