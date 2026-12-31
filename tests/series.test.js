import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {PLAN, catalogo, buscar, idsDeExamen, siguienteDe} from '../src/app/estudio/series.js';
import {reunir} from '../tools/contenido/modulo.mjs';

const falso = (op, bs) => Object.entries(bs).flatMap(([b, l]) => l.map((nt, i) => ({id: `${op}-${b}${i}`, bloque: b, nt})));
const ids = f => Array.from({length: f.nt}, (_, i) => `${f.id}/q${i}`);
function revisar(op, fs, de) {
  const cat = catalogo(op, fs), bloque = new Map(fs.flatMap(f => de(f).map(i => [i, f.bloque])));
  for (const g of [...cat.completos, ...cat.bloques, ...cat.temas]) {
    const vistos = new Set();
    for (const x of g.l) {
      const l = idsDeExamen(x, fs, de);
      assert.equal(l.length, x.n, x.clave); assert.equal(new Set(l).size, x.n, x.clave);
      for (const i of l) { assert.ok(!vistos.has(i), `${x.clave} repite ${i}`); vistos.add(i); }
      assert.deepEqual(idsDeExamen(buscar(cat, x.clave), fs, de), l, 'siempre el mismo examen');
      if (x.partes) for (const p of x.partes) assert.equal(l.filter(i => p.b.includes(bloque.get(i))).length, p.n, x.clave);
    }
  }
  return cat;
}
test('todos los exámenes de un grupo tienen el mismo tamaño y no comparten preguntas', () => {
  const cat = revisar('a2', falso('a2', {I: [18, 21, 40], II: [15, 90], III: [50, 60], IV: [16, 33]}), ids);
  assert.equal(cat.completos[0].l.length, 3); assert.equal(cat.bloques.find(b => b.b === 'II').l.length, 4);
  const ita = revisar('ita', falso('ita', {C: [23, 30], E: [70, 80, 40]}), ids);
  assert.equal(ita.completos[0].l.length, 3); assert.equal(ita.completos[0].l[0].n, 70);
});
test('cada tema pesa en el examen lo que pesa en el banco', () => {
  const fs = falso('a2', {I: [100, 200], II: [300], III: [200], IV: [200]}), cat = catalogo('a2', fs);
  for (const x of cat.completos[0].l) for (const f of fs) { const n = idsDeExamen(x, fs, ids).filter(i => i.startsWith(f.id + '/')).length; assert.ok(Math.abs(n - f.nt / 10) <= 2, `${x.clave} ${f.id}: ${n}`); }
});
test('el siguiente examen es el que falta o el de peor nota', () => {
  const l = [{clave: 'a'}, {clave: 'b'}, {clave: 'c'}];
  assert.equal(siguienteDe(l, {a: [{nota: 3}]}).clave, 'b');
  assert.equal(siguienteDe(l, {a: [{nota: 3}], b: [{nota: 9}, {nota: 2}], c: [{nota: 5}]}).clave, 'b');
});
test('con el contenido privado salen exámenes completos en las tres oposiciones', {skip: !existsSync('contenido')}, () => {
  const {temas} = reunir({dir: 'contenido'});
  for (const op of Object.keys(PLAN)) {
    const ts = temas.filter(t => t.op === op), fs = ts.map(t => ({id: t.id, bloque: t.bloque, nt: t.test.length})), m = new Map(ts.map(t => [t.id, t.test.map(q => q.id)]));
    const cat = revisar(op, fs, f => m.get(f.id));
    assert.ok(cat.completos.every(c => c.l.length >= 2), op); assert.equal(cat.temas.length, fs.length, 'todos los temas tienen examen');
  }
  // Curso de supuestos: cada examen tiene cinco y todos existen.
  const {extras} = reunir({dir: 'contenido'}), sup = new Set(temas.filter(t => t.op === 'itap').flatMap(t => t.supuestos.map(s => s.id)));
  for (const e of extras.practicos.examenes) { assert.equal(e.l.length, 5, e.id); for (const s of e.l) assert.ok(sup.has(s), s); }
});
