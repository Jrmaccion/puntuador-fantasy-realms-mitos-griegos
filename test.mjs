// Pruebas del motor de puntuación. Ejecutar: node test.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
const html = fs.readFileSync(new URL('index.html', import.meta.url), 'utf8');
const { solve, CARDS } = new Function(html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1] + ';return{solve,CARDS}')();
const total = (h, a = [], o) => solve(h, a, o).total;
const pts = (n, h, a = []) => solve(h, a).cards.find((c) => c.n === n).pts;
let n = 0;
const eq = (a, b, m) => { assert.equal(a, b, m); n++; };

// Mazo
const by = (s) => CARDS.filter((c) => c.suit === s && c.n < 80).length;
assert.deepEqual(['gods', 'heroes', 'items', 'places', 'monsters', 'quests'].map(by), [15, 19, 11, 12, 11, 11]);
// Ejemplos del reglamento
// (el reglamento imprime 92, pero sus propios valores por carta suman 114 − 20 = 94)
const ej = solve([10, 19, 25, 30, 58, 70, 42], [43, 54]);
assert.deepEqual(ej.cards.map((c) => c.pts + (c.dead ? 10 : 0)), [18, 13, 10, 12, 18, 28, 4, 6, 5]);
eq(ej.total, 94, 'ejemplo del reglamento');
eq(pts(36, [36, 14, 16, 17, 23]), 30, 'Argo cuenta su Acuático');
eq(pts(14, [14, 68]), 15, 'Sirenas dan +10 a Poseidón');
eq(pts(13, [13], [38]), 9, 'Perséfone con la Cornucopia');
eq(total([33, 3, 39, 65, 58, 57, 72]), 124, 'mano publicada por GeekDad');
// Anulaciones
eq(total([48, 33, 20, 10]), 23 + 10 + 12 + 18, 'el loto conserva valores base');
eq(pts(23, [21, 23, 2]), 2, 'Circe anula a Helena');
eq(pts(23, [21, 23, 2, 28]), 12, 'Medea detiene a Circe');
eq(pts(23, [42, 21, 23, 2]), 12, 'Moly detiene a Circe');
eq(pts(4, [21, 4, 33]), 12, 'Atenea devuelve etiqueta tras Circe');
// Final de partida
eq(total([68, 20, 33]), 16 + 12 + 10 - 20, 'Sirenas matan a todos');
eq(total([64, 20, 34, 55]), 15 + 12 + 11 + 0, 'un Héroe vence; sacrificar al otro no compensa');
eq(total([64, 20, 34, 55, 11, 60]), 15 + 12 + 1 + 7 + 20 + 5, 'conviene sacrificar a Tiresias');
eq(total([24, 33, 48]), 45, 'el loto anula a Heracles');
eq(total([41, 58, 20]), 43, 'el Yelmo salva a Atalanta');
eq(total([59, 33, 20]), 24 + 22 - 20, 'jabalí con dos Héroes');
eq(total([59, 33, 20, 34]), 57, 'jabalí con tres Héroes');
eq(total([63, 33, 28]), 14, 'Hidra: tres en un Héroe');
eq(total([63, 33, 28], [], { hydraSum: true }), 34, 'Hidra: suma');
eq(pts(23, [2], [53, 23]), 2 - 10, 'Leteo');
eq(pts(54, [54, 15, 33]), -15, 'Estigia en mano');
// Rendimiento y estabilidad en manos al azar y en los casos con más decisiones
let s = 7, slow = 0;
const rnd = (k) => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648 * k) | 0;
const time = (h, a) => { const t = performance.now(); const r = solve(h, a); slow = Math.max(slow, performance.now() - t); return r.total; };
for (let i = 0; i < 1500; i++) {
  const d = CARDS.map((c) => c.n); for (let j = d.length - 1; j; j--) { const k = rnd(j + 1); [d[j], d[k]] = [d[k], d[j]]; }
  const h = d.slice(0, 7), a = d.slice(7).filter((x) => CARDS.find((c) => c.n === x).aft).slice(0, rnd(5));
  eq(time(h, a), time([...h].reverse(), [...a].reverse()), 'el orden no importa ' + h + '|' + a);
}
for (const h of [[4, 45, 61, 66, 33, 20, 28], [4, 61, 66, 63, 33, 20, 41], [41, 24, 58, 65, 68, 33, 20], [42, 61, 4, 24, 16, 29, 63]]) time(h, [43, 53, 55, 23, 60]);
console.log(`${n} comprobaciones correctas; cálculo más lento: ${slow | 0} ms`);
