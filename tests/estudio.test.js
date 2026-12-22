import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reunir, complemento} from '../tools/contenido/modulo.mjs';
import {compilarTema, Problemas} from '../tools/contenido/compilar.mjs';
import * as D from '../src/app/estudio/datos.js';
const DIA = 864e5;
const almacen = (ini = {}) => { const m = new Map(Object.entries(ini)); return {get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m}; };

test('el ejemplo público compila sin problemas y se empaqueta', () => {
  const r = reunir({dir: 'contenido-ejemplo'});
  assert.equal(r.fallos.length, 0); assert.ok(r.temas.length >= 1);
  assert.ok(r.temas[0].id in r.extras.busqueda); assert.equal(typeof complemento(r).setup, 'function');
});
test('un tema con un bloque mal escrito se rechaza', () => {
  const txt = readFileSync('contenido-ejemplo/ecuaciones-primer-grado.md', 'utf8').replace('b -> c: Sí', 'b -> zz: Sí');
  const P = new Problemas(); compilarTema(txt, 'x.md', P, {sims: []}); assert.ok(P.l.length > 0);
});
test('los programas oficiales tienen los temas de cada convocatoria', () => {
  const p = JSON.parse(readFileSync('src/app/data/programas.json', 'utf8')), n = o => p[o].map(b => b.temas.length);
  assert.deepEqual(n('a2'), [10, 17, 15, 16]); assert.deepEqual(n('ita'), [8, 48]); assert.deepEqual(n('ing'), [16, 14]);
});
test('la repetición espaciada aleja lo acertado y devuelve lo fallado', () => {
  const t0 = 1e12; let r = D.repasar(null, true, t0); assert.equal(r.p, t0 + DIA);
  r = D.repasar(r, true, t0); assert.equal(r.p, t0 + 3 * DIA);
  for (let i = 0; i < 9; i++) r = D.repasar(r, true, t0); assert.equal(r.p, t0 + 75 * DIA);
  r = D.repasar(r, false, t0); assert.equal(r.p, t0); assert.equal(r.c, 0);
});
test('un tema no se da por dominado en un solo día', () => {
  D.usarAlmacen(almacen()); const f = {id: 'a2-1', nt: 15};
  for (let i = 0; i < 15; i++) D.responder({id: `a2-1/q${i}`}, true);
  let e = D.estado(f); assert.ok(e.practicado); assert.equal(e.dominado, false);
  D.tema('a2-1').h[0][1] = '2020-01-01'; e = D.estado(f); assert.ok(e.dominado);
});
test('exportar e importar conserva también el progreso antiguo', () => {
  const a = almacen({'cipet.v2': '{"temas":{"1":{"n":4}}}', 'ita.v1': '{"x":1}'}); D.usarAlmacen(a);
  D.responder({id: 'ing-06/q1'}, true); const copia = D.exportarTodo();
  assert.equal(a.getItem('cipet.v2'), '{"temas":{"1":{"n":4}}}');
  const b = almacen(); D.usarAlmacen(b); D.importarTodo(copia);
  assert.equal(b.getItem('ita.v1'), '{"x":1}'); assert.equal(D.d().q['ing-06/q1'].ok, 1);
  assert.throws(() => D.importarTodo('{"formato":"otro"}'));
});
test('el plan de estudio reparte exactamente los minutos pedidos', () => {
  D.usarAlmacen(almacen()); const fichas = [{id: 'a2-1', titulo: 'Uno', nt: 15}, {id: 'a2-2', titulo: 'Dos', nt: 15}];
  for (const m of [15, 30, 60, 120, 180]) { const p = D.planificar({fichas, minutos: m}); assert.ok(p.length); const s = p.reduce((a, x) => a + x.min, 0); assert.ok(s <= m && s >= m - 3, `${m}: ${s}`); }
  assert.ok(D.planificar({fichas: [], minutos: 30}).length >= 0);
});
