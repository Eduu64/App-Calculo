// Generador de exámenes de supuestos de ITA: ejemplos de los exámenes reales y repaso por otro camino.
import test from 'node:test';
import assert from 'node:assert/strict';
import {FAMILIAS, MAX, modelo, suelto, sortear, sembrar, acierta, gantt, columnar, disco, pasadas, particion, binaria, alfabeto} from '../src/app/academia/ita-supuestos-gen.js';

test('cada familia da siempre un supuesto de 9 puntos completo y corregible', () => FAMILIAS.forEach(f => {
  for (let n = 0; n < 400; n++) {
    const e = suelto(f.id, n), txt = JSON.stringify(e);
    assert.equal(Math.round(e.p.reduce((a, p) => a + p.pts, 0) * 100), MAX * 100, f.id);
    assert.doesNotMatch(txt, /NaN|undefined|Infinity|\[object/, `${f.id} ${n}`);
    for (const p of e.p) {
      assert.ok(p.q && p.s, f.id);
      if (p.r === undefined) continue;
      assert.ok(acierta(p, p.r) && acierta(p, ` ${p.r.toLowerCase()} ${p.m === 'num' ? p.u : ''}`), `${f.id} ${n}: ${p.r}`);
      assert.ok(!acierta(p, '') && !acierta(p, '7' + p.r), `${f.id} ${n}: ${p.r}`);
    }
  }
}));
test('un número de modelo da siempre el mismo examen, con cinco tipos distintos', () => {
  for (let n = 1; n < 200; n++) { const a = modelo(n); assert.deepEqual(a, modelo(n)); assert.equal(new Set(a.map(x => x.k)).size, 5); }
  assert.notDeepEqual(modelo(1), modelo(2));
});
test('sale más lo que más ha caído', () => {
  const r = sembrar(5), c = {}; for (let i = 0; i < 4000; i++) for (const k of sortear(r)) c[k] = (c[k] || 0) + 1;
  assert.ok(c.bases > c.procesos && c.procesos > c.disco && c.disco > 1000, JSON.stringify(c));
});
test('los cambios de base coinciden con parseInt', () => {
  const B = {binario: 2, octal: 8, decimal: 10, hexadecimal: 16};
  for (let n = 0; n < 600; n++) for (const p of suelto('bases', n).p) {
    const e = suelto('bases', n), [, de, x] = (p.q.match(/el (\w+) <b>(\w+)/) || e.e.match(/(decimal|octal|hexadecimal) <b>(\w+)/)), a = p.q.match(/a (\w+)\.$/)[1];
    assert.equal(parseInt(x, B[de]), parseInt(p.r, B[a]));
  }
});
test('FCFS, RR y SJF dan los tiempos del examen de 2025', () => {
  const ps = [['P1', 0, 10], ['P2', 0, 1], ['P3', 1, 2], ['P4', 1, 1], ['P5', 2, 5]], ret = g => ps.reduce((s, [p, a]) => s + g.filter(x => x[0] === p).at(-1)[2] - a, 0) / 5;
  assert.equal(ret(gantt(ps, 'FCFS')), 12.6); assert.equal(ret(gantt(ps, 'RR', 1)), 8.6);
});
test('el Gantt reparte cada ráfaga entera y sin solapes', () => {
  for (const alg of ['FCFS', 'SJF', 'RR']) { const ps = [['A', 0, 5], ['B', 2, 3], ['C', 4, 8], ['D', 20, 2]], g = gantt(ps, alg, 3); for (const [p, a, b] of ps) { const m = g.filter(x => x[0] === p); assert.equal(m.reduce((s, x) => s + x[2] - x[1], 0), b); assert.ok(m[0][1] >= a); } g.forEach((x, i) => i && assert.ok(x[1] >= g[i - 1][2])); }
});
test('la transposición del examen de 2019-20, la sustitución de 2021 y los recorridos de disco', () => {
  assert.equal(columnar('EJERCICIODEITAS', 'PWD'), 'EIOIS' + 'ERCDT' + 'JCIEA');
  for (const k of ['NAVE', 'TIMON']) assert.equal([...alfabeto(k)].sort().join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  const l = [98, 183, 37, 122, 14, 124, 65, 67], total = o => o.reduce((s, x, i) => s + Math.abs(x - (i ? o[i - 1] : 53)), 0);
  assert.equal(total(disco(53, l, 'FIFO')), 640); assert.equal(total(disco(53, l, 'SSTF')), 236); assert.equal(total(disco(53, l, 'SCAN')), 299);
  assert.equal(total(disco(53, l, 'C-SCAN')), 130 + 169 + 23); assert.deepEqual(disco(80, [7, 21, 81, 72], 'LIFO'), [72, 81, 21, 7]);
});
test('las trazas de los algoritmos', () => {
  assert.deepEqual(pasadas([5, 1, 4, 2, 8]), [[1, 4, 2, 5, 8], [1, 2, 4, 5, 8], [1, 2, 4, 5, 8]]);
  for (let n = 0; n < 300; n++) { const r = sembrar(n), l = Array.from({length: 7}, () => Math.floor(r() * 50)), p = particion(l), i = p.indexOf(l[6]); assert.deepEqual([...p].sort(), [...l].sort()); assert.ok(p.slice(0, i).every(x => x <= l[6])); }
  assert.deepEqual(binaria([1, 3, 5, 7, 9, 11, 13], 11), [4, 6]);
});
test('corrige con puntos de miles, coma decimal y listas con otros separadores', () => {
  assert.ok(acierta({r: '4096', m: 'num', u: 'bytes'}, '4.096 bytes')); assert.ok(acierta({r: '12,5', m: 'num'}, '12.50')); assert.ok(!acierta({r: '12,5', m: 'num'}, '125'));
  assert.ok(acierta({r: '1, 4, 2', m: 'lista'}, '1 4 2')); assert.ok(!acierta({r: '1, 4, 2', m: 'lista'}, '1 2 4')); assert.ok(acierta({r: '1F4', m: 'texto'}, '01f4')); assert.ok(acierta({r: '-3', m: 'num'}, '−3'));
});
