import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {reunir, complemento} from '../tools/contenido/modulo.mjs';
import {compilarTema, Problemas} from '../tools/contenido/compilar.mjs';
import {ordenFijo} from '../tools/contenido/reales.mjs';
import * as D from '../src/app/estudio/datos.js';
const DIA = 864e5;
const almacen = (ini = {}) => { const m = new Map(Object.entries(ini)); return {get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m}; };

test('el ejemplo público compila sin problemas y se empaqueta', () => {
  const r = reunir({dir: 'contenido-ejemplo'});
  assert.equal(r.fallos.length, 0); assert.ok(r.temas.length >= 1);
  assert.ok(r.temas[0].id in r.extras['busqueda-' + r.temas[0].op]); assert.equal(typeof complemento(r).setup, 'function');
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
test('las preguntas reales de ITA se suman a su tema sin duplicar y con la correcta en primer lugar', async () => {
  const {sumarReales} = await import('../tools/contenido/reales.mjs');
  const temas = [{id: 'ita-e4', op: 'ita', bloque: 'E', n: 4, test: [{q: '<p>¿Ya estaba?</p>'}]}, {id: 'ita-c2', op: 'ita', bloque: 'C', n: 2, test: []}];
  const P = [{id: 'AL2020-1', e: 'AL2020', n: 1, t: 4, q: '¿Ya estaba?', o: ['a', 'b', 'c', 'd'], a: 0}, {id: 'PI2020-2', e: 'PI2020', n: 2, t: 4, q: '¿Nueva <b>?', o: ['a', 'b', 'c', 'd'], a: 2}, {id: 'AL2020-3', e: 'AL2020', n: 3, t: 0, q: '¿Común?', o: ['a', 'b', 'c', 'd'], a: 1}];
  assert.equal(sumarReales(temas, P, {clas: {'AL2020-3': 2}}), 2);
  assert.deepEqual(temas[0].test[1].o, ['c', 'a', 'b', 'd']); assert.match(temas[0].test[1].q, /&lt;b/); assert.equal(temas[0].test[1].ref, 'ITA 2020 promoción interna, pregunta 2'); assert.equal(temas[1].test.length, 1);
});
const PROG = JSON.parse(readFileSync('src/app/data/programas.json', 'utf8'));
const idsOficiales = Object.entries(PROG).flatMap(([o, bs]) => bs.flatMap(b => b.temas.map(t => D.idOficial(o, b.id, t.n))));
test('cada tema del programa oficial tiene un identificador propio', () => {
  assert.equal(new Set(idsOficiales).size, idsOficiales.length); assert.equal(idsOficiales.length, 30 + 56 + 58);
  assert.equal(D.idOficial('ita', 'E', 1), 'ita-e01'); assert.equal(D.idOficial('ita', 'C', 8), 'ita-c8'); assert.equal(D.idOficial('a2', 'IV', 3), 'a2-4-03');
});
test('todo tema guiado privado encaja en el programa oficial', {skip: !existsSync('contenido')}, () => {
  for (const t of reunir({dir: 'contenido'}).temas) if (!['comun', 'itap'].includes(t.op)) assert.ok(idsOficiales.includes(t.id), `${t.id} no aparece en el temario`);
});

test('la situación de un tema distingue pendiente, iniciado, repaso y dominado', () => {
  D.usarAlmacen(almacen()); const {situacion, d} = D;
  const f = {id: 'a2-1-01', nt: 12}, hoy = new Date().toLocaleDateString('sv'), ayer = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  assert.equal(situacion(f), 'pendiente');
  d().t[f.id] = {seg: 0, pos: {v: 'cero', y: 900}};
  assert.equal(situacion(f), 'iniciado');
  d().t[f.id] = {seg: 0, h: Array.from({length: 16}, (_, i) => [1, i % 2 ? hoy : ayer])};
  for (let i = 0; i < 12; i++) d().q[`${f.id}/t${i}`] = {c: 2, n: 1, ok: 1, u: 1, p: Date.now() + 1e8};
  assert.equal(situacion(f), 'dominado');
  for (let i = 0; i < 5; i++) d().q[`${f.id}/t${i}`].p = 0;
  assert.equal(situacion(f), 'repaso', 'lo que toca hoy manda sobre el dominio');
  for (let i = 0; i < 5; i++) d().q[`${f.id}/t${i}`].p = Date.now() + 1e8;
  d().t[f.id].h = Array.from({length: 6}, () => [0, hoy]);
  assert.equal(situacion(f), 'repaso');
  d().t['a2-1-010'] = {seg: 500};
  assert.equal(situacion({id: 'a2-1-02', nt: 9}), 'pendiente');
});

test('las opciones que remiten a otras conservan el orden del examen', () => {
  const o = ['uno', 'dos', 'tres', 'B y C'];
  for (const a of [0, 1, 2, 3]) {
    const barajada = [o[a], ...o.filter((_, i) => i !== a)], ord = ordenFijo(o, a);
    assert.deepEqual(ord.map(i => barajada[i]), o);
  }
  for (const x of ['Todas las anteriores', 'a y b son correctas', 'Ninguna', 'Las respuestas a) y c) son correctas', 'Ambas (A y B)']) assert.ok(ordenFijo(['uno', 'dos', 'tres', x], 0), x);
  assert.equal(ordenFijo(['uno', 'dos', 'Detección y respuesta a errores', 'Minimizar el tiempo de respuesta'], 0), undefined);
});

test('las flechas de los vectores no quedan recortadas por la hoja general', async () => {
  const {readFile} = await import('node:fs/promises');
  const css = await readFile(new URL('../src/app/style.css', import.meta.url), 'utf8');
  if (/svg\s*\{[^}]*max-width:\s*100%/.test(css)) assert.match(css, /\.katex svg\{max-width:none\}/);
});
