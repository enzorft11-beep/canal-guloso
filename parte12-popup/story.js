// Parte 12: tempos e textos vêm do roteiro (sem voz: o dono grava a narração; legenda na tela acompanha o texto).
export const DURS = [5, 5, 6, 6, 6, 6, 5, 5, 6, 4, 6, 5, 4, 6, 4, 5.0];
export const ODURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];   // tempos originais do palco emprestado (Parte 6)
export const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
export const OT0 = []; { let t = 0; for (const d of ODURS) { OT0.push(+t.toFixed(3)); t += d; } }
export const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
export const FALAS = [
 "Só pediram uma coisa: não olhe para trás.",
 "No calor do dia, Abraão viu três homens parados perto da tenda.",
 "Ele correu, se curvou e ofereceu água, pão e carne.",
 "Um deles disse: daqui a um ano, Sara terá um filho. Sara riu, escondida.",
 "Depois, os visitantes olharam para Sodoma. O pecado da cidade era muito grave.",
 "Abraão pediu: e se houver 50 justos? E 40? E 20? E se houver só 10?",
 "Por amor de 10 justos, eu não destruirei a cidade.",
 "À tarde, 2 anjos chegaram a Sodoma. Ló os levou para casa.",
 "Os homens da cidade cercaram a casa. Os anjos os deixaram cegos.",
 "Saiam daqui. O Senhor vai destruir este lugar.",
 "Ló demorou. Os anjos pegaram ele, a mulher e as 2 filhas pela mão.",
 "Fujam para salvar a vida. Não olhem para trás.",
 "Fogo e enxofre caíram do céu sobre Sodoma.",
 "A mulher de Ló olhou para trás. E virou uma estátua de sal.",
 "De manhã, Abraão só viu fumaça.",
 "Você teria olhado? Sim ou não? Comenta."
];
export const TELAS = ["Não olhe para trás", "Três visitantes", "Água, pão e carne", "Sara riu", "Sodoma", "E se houver só 10?", "Por amor de 10", "Dois anjos em Sodoma", "A casa cercada", "Saiam daqui", "Pela mão", "Não olhem para trás", "Fogo do céu", "Estátua de sal", "", ""];
export const MAP = [13, 0, 7, 1, 12, 8, 14, 7, 1, 12, 5, 6, 10, 12, 3, 3];
export const OFF = {};
export const KIND = [null, null, null, null, null, null, null, null, null, null, null, null, null, null, 'black', 'cartela'];   // 'black' = tela preta com texto, 'cartela' = pergunta final
export const OV = { 0: {hide:['abrao'],add:{lo:{dx:0,z:.1,view:'back'}}}, 1: {god:.7,gdx:.07}, 2: {abrao:{lean:30,rot:-.25,arm:[.9,0]},god:.5,gdx:.12}, 3: {god:.5,gdx:-.12}, 5: {god:.85,gdx:0}, 7: {hide:['abrao'],add:{lo:{dx:0,z:.075,view:'side',face:1}},god:.5,gdx:.12}, 8: {hide:['abrao'],add:{lo:{dx:0,z:.07,view:'side',face:-1}}}, 9: {hide:['abrao'],add:{lo:{dx:0,z:.1,view:'back'}}}, 10: {hide:['abrao']}, 11: {hide:['abrao','donkey','sheep']}, 12: {hide:['abrao'],add:{lo:{dx:-.04,z:.09,view:'back'}}}, 13: {hide:['abrao'],sarai:{view:'back'}} };   // ajustes por cena: hide / add (relativo ao Abrão) / abrao / god (luz)
export const TITLE_IN = [1.6, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5];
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
