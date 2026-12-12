// Parte 11: tempos e textos vêm do roteiro (sem voz: o dono grava a narração; legenda na tela acompanha o texto).
export const DURS = [5, 7, 7, 5, 5, 4, 7, 5, 4, 5, 5, 5, 5, 3, 6.0];
export const ODURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];   // tempos originais do palco emprestado (Parte 6)
export const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
export const OT0 = []; { let t = 0; for (const d of ODURS) { OT0.push(+t.toFixed(3)); t += d; } }
export const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
export const FALAS = [
 "10 anos esperando um filho. Então ela entregou outra mulher ao marido.",
 "Deus tinha prometido um filho a Abrão. Já fazia 10 anos que eles moravam em Canaã. E nada.",
 "Então Sarai disse: o Senhor não me deixou ter filhos. Fica com a minha serva, Agar.",
 "Abrão aceitou. Agar ficou grávida e começou a desprezar Sarai.",
 "Sarai passou a maltratar Agar. E ela fugiu para o deserto.",
 "Junto a uma fonte, o anjo do Senhor a encontrou.",
 "Volte para a sua senhora. Você terá um filho, e o nome dele será Ismael: Deus ouve.",
 "E Agar chamou o Senhor de: o Deus que me vê.",
 "Ela voltou. Ismael nasceu quando Abrão tinha 86 anos.",
 "13 anos depois, com 99 anos, Deus apareceu a ele.",
 "Seu nome não será mais Abrão. Será Abraão: pai de muitas nações.",
 "E Sarai agora seria Sara. Dela nasceria o filho prometido.",
 "Abraão caiu com o rosto no chão. E riu.",
 "Um homem de 100 anos... e uma mulher de 90?",
 "Sarai errou? Sim ou não? Comenta."
];
export const TELAS = ["10 anos esperando", "Deus prometeu um filho", "Fica com a minha serva", "Agar ficou grávida", "Agar fugiu", "A fonte no deserto", "Você terá um filho", "O Deus que me vê", "Ela voltou", "13 anos depois", "Abraão: pai de muitas nações", "Sara", "E ele riu", "", ""];
export const MAP = [12, 3, 1, 7, 13, 10, 0, 8, 6, 4, 14, 1, 10, 3, 3];
export const OFF = {};
export const KIND = [null, null, null, null, null, null, null, null, null, null, null, null, null, 'black', 'cartela'];   // 'black' = tela preta com texto, 'cartela' = pergunta final
export const OV = { 2: {add:{agar:{dx:-.075,z:.095,view:'side',face:1,eyes:'down'}}}, 3: {add:{agar:{dx:-.07,z:.085,view:'side',face:1,arm:[.5,.5]}}}, 4: {add:{agar:{dx:.15,z:.09,view:'back'}}}, 5: {hide:['abrao','sarai'],add:{agar:{dx:.02,z:.095,view:'side',face:1,eyes:'up',arm:[.9,.1]}},god:.7,gdx:.07}, 6: {hide:['abrao','sarai'],add:{agar:{dx:0,z:.09,view:'front',eyes:'up'}},god:.6,gdx:0}, 7: {hide:['abrao'],add:{agar:{dx:0,z:.08,view:'front',eyes:'up',arm:[.4,.2],mouth:'open'}},god:.85,gdx:0}, 8: {hide:['lo','servo','donkey','sheep']}, 12: {hide:['sarai'],abrao:{rot:-1.4,eyes:'closed',arm:[.3,.3],staff:0,lean:0,mouth:'open'}} };   // ajustes por cena: hide / add (relativo ao Abrão) / abrao / god (luz)
export const TITLE_IN = [1.6, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5];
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
