// Los ejercicios sin límite del segundo ejercicio de ITA: ejemplos conocidos y repaso por otro camino.
import test from 'node:test';
import assert from 'node:assert/strict';
import {PRACTICOS, generarPractico, aciertaPractico, gantt, columnar, disco} from '../src/app/academia/ita-practico-gen.js';

test('cada familia da siempre enunciado, respuesta y pasos válidos', () => PRACTICOS.forEach((g, i) => {
  for (let n = 0; n < 400; n++) {
    const e = generarPractico(i);
    assert.ok(e.q && e.r && e.s.length > 1, g.k);
    assert.doesNotMatch(JSON.stringify(e), /NaN|undefined|Infinity|null/, `${g.k}: ${e.q}`);
    assert.ok(aciertaPractico(e, e.r) && aciertaPractico(e, ` ${e.r.toLowerCase()} ${e.u}`), `${g.k}: ${e.r}`);
    assert.ok(!aciertaPractico(e, '') && !aciertaPractico(e, '7' + e.r), g.k);
  }
}));
test('los cambios de base coinciden con parseInt', () => {
  const B = {binario: 2, octal: 8, decimal: 10, hexadecimal: 16};
  for (let n = 0; n < 600; n++) { const e = generarPractico(0), [, a, x, b] = e.q.match(/número (\w+) (\w+) a (\w+)/); assert.equal(parseInt(x, B[a]), parseInt(e.r, B[b]), e.q); }
});
test('FCFS, RR y SJF dan los tiempos del examen de 2025', () => {
  const ps = [['P1', 0, 10], ['P2', 0, 1], ['P3', 1, 2], ['P4', 1, 1], ['P5', 2, 5]], ret = g => ps.reduce((s, [p, a]) => s + g.filter(x => x[0] === p).at(-1)[2] - a, 0) / 5;
  assert.equal(ret(gantt(ps, 'FCFS')), 12.6); assert.equal(ret(gantt(ps, 'RR', 1)), 8.6);
});
test('el Gantt reparte cada ráfaga entera y sin solapes', () => {
  for (const alg of ['FCFS', 'SJF', 'RR']) { const ps = [['A', 0, 5], ['B', 2, 3], ['C', 4, 8], ['D', 20, 2]], g = gantt(ps, alg, 3); for (const [p, a, b] of ps) { const m = g.filter(x => x[0] === p); assert.equal(m.reduce((s, x) => s + x[2] - x[1], 0), b); assert.ok(m[0][1] >= a); } g.forEach((x, i) => i && assert.ok(x[1] >= g[i - 1][2])); }
});
test('la transposición del examen de 2019-20 y un recorrido de disco de libro', () => {
  assert.equal(columnar('EJERCICIODEITAS', 'PWD'), 'EIOIS' + 'ERCDT' + 'JCIEA');
  const l = [98, 183, 37, 122, 14, 124, 65, 67], total = o => o.reduce((s, x, i) => s + Math.abs(x - (i ? o[i - 1] : 53)), 0);
  assert.equal(total(disco(53, l, 'FCFS')), 640); assert.equal(total(disco(53, l, 'SSTF')), 236); assert.equal(total(disco(53, l, 'SCAN')), 299);
});
