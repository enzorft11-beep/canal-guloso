// Abrão e Ló (Da Criação à Cruz, Parte 8) — copperplate engraving, 80 s, 1080x1920
import { makeFilm } from './film.js';
const q = new URLSearchParams(location.search);
const ctx = document.getElementById('c').getContext('2d');
await Promise.all(['600 40px "Bodoni Moda"', '500 40px "Bodoni Moda"', 'italic 500 40px "Bodoni Moda"', '400 40px "Pinyon Script"'].map(f => document.fonts.load(f, 'ÃÉÇÍÓÂÊÔÁÚãéçíóâêôáúõ·0123')));
const film = makeFilm(q);
window.DUR = film.DUR;
window.TEXTS = t => film.texts(t);
window.render = t => film.render(ctx, t);
window.render(parseFloat(q.get('t') ?? '2.5'));
window.READY = true;
