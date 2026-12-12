// Parte 13: tempos e textos vêm do roteiro (sem voz: o dono grava a narração; legenda na tela acompanha o texto).
export const DURS = [5, 6, 4, 5, 5, 5, 5, 4, 5, 4, 4, 7, 5, 5, 4, 5.0];
export const ODURS = [5.45, 5.45, 8.07, 8.07, 4.14, 7.19, 3.71, 7.19, 4.58, 4.14, 5.89, 3.71, 3.27, 5.45, 3.71];   // tempos originais do palco emprestado (Parte 6)
export const T0 = []; { let t = 0; for (const d of DURS) { T0.push(+t.toFixed(3)); t += d; } }
export const OT0 = []; { let t = 0; for (const d of ODURS) { OT0.push(+t.toFixed(3)); t += d; } }
export const DUR = +DURS.reduce((a, b) => a + b, 0).toFixed(3);
export const FALAS = [
 "100 anos de idade. E o choro de um bebê na tenda.",
 "Abraão tinha 75 anos quando Deus prometeu: farei de você uma grande nação.",
 "Ele deixou a sua terra e partiu.",
 "Deus mandou ele contar as estrelas. Assim seria a sua família.",
 "Mas os anos passavam, e Sara não tinha filhos.",
 "Até Sara riu quando ouviu que seria mãe aos 90.",
 "Então, no tempo que Deus tinha marcado, Sara ficou grávida.",
 "E deu à luz um filho a Abraão, já velho.",
 "Abraão deu ao menino o nome que Deus tinha dito: Isaque.",
 "Isaque quer dizer: ele ri.",
 "Abraão tinha 100 anos quando o filho nasceu.",
 "Sara disse: Deus me deu motivo de riso. Todos que ouvirem vão rir comigo.",
 "Quem diria a Abraão que Sara ainda iria amamentar um filho?",
 "25 anos de espera. E Deus cumpriu o que prometeu.",
 "Mas Deus ainda ia provar Abraão.",
 "Valeu a pena esperar 25 anos? Sim ou não? Comenta."
];
export const TELAS = ["O choro de um bebê", "75 anos", "Ele partiu", "Conta as estrelas", "Os anos passavam", "Sara riu", "No tempo de Deus", "Nasceu o filho", "Isaque", "Ele ri", "100 anos", "Riso para todos", "Quem diria?", "25 anos de espera", "", ""];
export const MAP = [1, 8, 4, 3, 12, 1, 10, 1, 14, 0, 9, 5, 1, 3, 3, 3];
export const OFF = {};
export const KIND = [null, null, null, null, null, null, null, null, null, null, null, null, null, null, 'black', 'cartela'];   // 'black' = tela preta com texto, 'cartela' = pergunta final
export const OV = { 0: {add:{crian:{dx:-.055,z:.1,view:'front',sx:.6,sy:.6}}}, 7: {add:{crian:{dx:-.055,z:.1,view:'front',sx:.6,sy:.6}}}, 12: {add:{crian:{dx:-.055,z:.1,view:'front',sx:.6,sy:.6}}} };   // ajustes por cena: hide / add (relativo ao Abrão) / abrao / god (luz)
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
