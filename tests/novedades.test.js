// Exámenes oficiales de GSI, repaso antes de olvidar, diario de errores y examen de debilidades.
import test from 'node:test'; import assert from 'node:assert/strict'; import {existsSync, readFileSync} from 'node:fs';
import {datosGsi, puntuables, frecuenciaGsi, sumarGsi} from '../tools/contenido/reales.mjs';
import {montarPruebas} from '../tools/contenido/pruebas.mjs';
import {semana, repartir, escoger, urgencia} from '../src/app/estudio/debil.js';
import {planear, masDias} from '../src/app/estudio/plan-motor.js';

const DIA = 864e5, m = new Map(), almacen = {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i], get length() { return m.size; }};
globalThis.localStorage = almacen;
const D = await import('../src/app/estudio/datos.js');
const limpia = () => { m.clear(); D.usarAlmacen(almacen); };

const hay = existsSync('contenido/a2-oficial/preguntas.json'), G = datosGsi('contenido');
test('los diez exámenes de GSI tienen cien preguntas puntuables, con cuatro opciones y su tema', {skip: !hay}, () => {
  const por = Map.groupBy(G.preguntas, q => q.e); assert.equal(por.size, 10);
  for (const [e, qs] of por) {
    assert.deepEqual(qs.map(q => q.n).sort((a, b) => a - b), Array.from({length: 105}, (_, i) => i + 1), e);
    assert.equal(puntuables(qs).length, 100, e);
  }
  for (const q of G.preguntas) { assert.match(G.clas[q.id], /^a2-[1-4]-\d\d$/, q.id); assert.equal(new Set(q.o.map(x => x.toLowerCase())).size, 4, q.id); assert.ok(q.q.length > 6 && !/<|\uFFFD/.test(q.q.replace(/<\/?[\w-]+[^>]*>|<<|<=|< /g, '')), q.id); }
  const r = montarPruebas([], [], {}, G); assert.equal(r.pruebas.filter(x => x.op === 'a2' && x.g === 'real').length, 10);
  for (const x of r.pruebas) { const l = r[`prueba-${x.id}`]; assert.equal(l.length, 100); assert.equal(new Set(l.map(q => q.id)).size, 100); for (const q of l) { const o = G.preguntas.find(z => q.id.endsWith('-' + z.id) || q.id.endsWith('/r-' + z.id)); assert.equal(q.ord.indexOf(0), o.a); } }
  const f = frecuenciaGsi(G); assert.equal(Object.values(f.frec).reduce((a, b) => a + b, 0), 1000); assert.deepEqual(f.anios, [2018, 2025]);
});
test('una pregunta anulada deja su sitio a la primera de reserva y no entra en los temas', () => {
  const q = (n, a = 0) => ({id: `AL2030-${n > 100 ? 'R' + (n - 100) : n}`, e: 'AL2030', n, q: `¿Pregunta ${n}?`, o: ['a', 'b', 'c', 'd'], a}), qs = Array.from({length: 105}, (_, i) => q(i + 1, i === 4 ? -1 : 0));
  const p = puntuables(qs); assert.equal(p.length, 100); assert.ok(!p.some(x => x.n === 5)); assert.equal(p.at(-1).n, 101);
  const t = [{id: 'a2-1-01', op: 'a2', test: []}]; assert.equal(sumarGsi(t, {preguntas: qs, clas: Object.fromEntries(qs.map(x => [x.id, 'a2-1-01']))}), 104);
});

test('una pregunta acertada vuelve con la espera que le toca y, si se olvida mucho, antes', () => {
  const t = Date.now(), a = D.repasar({c: 2, n: 2, ok: 2}, true, t); assert.equal(a.p - t, 7 * DIA);
  const b = D.repasar({c: 2, n: 6, ok: 2}, true, t); assert.equal(b.p - t, 4 * DIA);
  assert.ok(Math.abs(D.recuerdo(a, t + 7 * DIA) - .9) < 1e-9); assert.ok(D.recuerdo(a, t + 30 * DIA) < .7); assert.equal(D.recuerdo({u: 0, d: t, p: t}, t), 0);
});
test('con fecha de examen, lo que tocaría después se adelanta a los últimos diez días', () => {
  const t = Date.parse('2027-01-10T12:00'), ex = '2027-02-20', e = Date.parse(ex + 'T12:00');
  for (let i = 0; i < 60; i++) { const p = D.cuando(`ita-e01/q${i}`, {p: t + 75 * DIA, d: t}, ex, t); assert.ok(p <= e - DIA && p >= e - 10 * DIA - 1, String(i)); }
  assert.equal(D.cuando('x', {p: t + 3 * DIA, d: t}, ex, t), t + 3 * DIA); assert.equal(D.cuando('x', {p: t + 75 * DIA, d: t}, '', t), t + 75 * DIA);
  assert.equal(D.cuando('x', {p: t + 75 * DIA, d: t}, '2026-01-01', t), t + 75 * DIA);
  // La víspera no vuelve lo que se acaba de ver.
  const v = Date.parse('2027-02-18T12:00'); assert.ok(D.cuando('x', {p: v + 7 * DIA, d: v}, ex, v) >= v + DIA);
});
test('la agenda cuenta lo atrasado hoy y lo demás en su día', () => {
  limpia(); const t = Date.now(), r = p => ({c: 1, n: 1, ok: 1, u: 1, d: t - DIA, p});
  Object.assign(D.d().q, {'ita-e01/a': r(t - 5 * DIA), 'ita-e01/b': r(t - 1), 'ita-e01/c': r(t + 2 * DIA), 'a2-1-01/a': r(t - 1)}); D.d().f['ita-e01/z'] = r(t + 2 * DIA);
  const l = D.agenda('ita-', 5); assert.deepEqual(l.map(z => z.q + z.f), [2, 0, 2, 0, 0]); assert.equal(D.minutosDe({q: 10, f: 4}), 8);
});

test('cada fallo queda en el diario y admite un motivo', () => {
  limpia(); const q = {id: 'ita-e01/q1'};
  D.responder(q, false, 0, '', 2); D.responder(q, false, 0, '', 1); D.ponerMotivo(q.id, 'c');
  assert.deepEqual(D.d().fa.map(z => z[2]), ['', 'c']); assert.equal(D.d().err[q.id], 'Lo confundí');
  D.responder(q, true); assert.equal(D.d().err[q.id], undefined); assert.equal(D.d().fa.length, 2);
  D.apuntarFallo('ing-10/z-7'); D.ponerMotivo('ing-10/z-7', 'n'); assert.equal(D.d().err['ing-10/z-7'], undefined); assert.equal(D.d().fa.at(-1)[2], 'n');
});
test('un diario o un examen manipulados se descartan al leerlos', () => {
  const j = D.sanear(D.vacio(), {fa: [['ita-e01/q1', '2027-01-02', 'n'], ['x', 'ayer', ''], ['<img src=x>', '2027-01-02', ''], ['y', '2027-01-02', 'constructor'], 7], deb: {'ita-d-2027-S01': ['a'], otro: 3, mal: [1]}});
  assert.equal(j.fa.length, 2); assert.equal(j.fa[1][0], ''); assert.deepEqual(Object.keys(j.deb), ['ita-d-2027-S01']);
});

test('las semanas siguen la norma ISO', () => {
  for (const [f, s] of [['2027-01-01', '2026-S53'], ['2027-01-03', '2026-S53'], ['2027-01-04', '2027-S01'], ['2024-12-30', '2025-S01'], ['2026-06-15', '2026-S25'], ['2023-01-01', '2022-S52']]) assert.equal(semana(f), s, f);
});
test('el examen de debilidades tiene el tamaño del real y se queda con lo que cae y peor se lleva', () => {
  const temas = Array.from({length: 40}, (_, i) => ({id: `t${String(i).padStart(2, '0')}`, peso: i < 20 ? 3 : .2, n: 20, acierto: i % 2 ? .95 : .2}));
  const r = repartir(temas, 60, () => 50); assert.equal(r.reduce((a, t) => a + t.n, 0), 60); assert.equal(r.length, 10);
  assert.ok(r.every(t => Number(t.id.slice(1)) < 20 && t.id.slice(1) % 2 === 0)); assert.ok(r.every(t => t.n <= 10));
  assert.equal(repartir(temas, 60, () => 2).reduce((a, t) => a + t.n, 0), 60); assert.ok(urgencia({peso: 1, n: 0}) > urgencia({peso: 1, n: 9, acierto: .9}));
});
test('dentro de un tema van antes las falladas y se evitan las de la semana anterior', () => {
  const qs = Array.from({length: 30}, (_, i) => ({id: `q${i}`, pr: i < 10 ? 'oficial' : 'propia'})), reg = {q29: {u: 0}, q0: {u: 1}}, usadas = new Set(['q1', 'q2', 'q29']);
  const s = escoger(qs, 8, {reg, usadas, sal: 'a'}); assert.equal(s[0], 'q29'); assert.ok(!s.includes('q0') && !s.includes('q1') && !s.includes('q2')); assert.ok(s.slice(1).every(i => Number(i.slice(1)) < 10));
  assert.deepEqual(s, escoger(qs, 8, {reg, usadas, sal: 'a'})); assert.notDeepEqual(escoger(qs, 20, {sal: 'a'}), escoger(qs, 20, {sal: 'b'}));
});
test('el planning guarda minutos para lo que toca repasar y pasa lo que no cabe al día siguiente', () => {
  const temas = Array.from({length: 8}, (_, i) => ({id: 't' + i, min: 100, n: 0, acierto: 0, p: 0})), b = {temas, desde: '2027-01-11', sem: [100, 100, 100, 100, 100, 0, 0], sabidos: 2}, rep = (p, i) => p.dias[i].tareas.filter(t => t.tipo === 'repaso').reduce((a, t) => a + t.min, 0);
  assert.equal(rep(planear(b), 0), 20); const p = planear({...b, carga: [70, 0, 0, 0]}); assert.deepEqual([rep(p, 0), rep(p, 1)], [40, 30]); assert.ok(rep(p, 2) < 30);
  for (const d of p.dias) assert.ok(d.tareas.reduce((a, t) => a + t.min, 0) <= d.min); assert.equal(p.dias[1].f, masDias('2027-01-11', 1));
});
test('todos los exámenes oficiales se abren con su propio enlace', async () => {
  const {enl, interno, parametros} = await import('../src/app/enlace.js'); const src = (await import('node:fs')).readFileSync('src/app/estudio/examenes.js', 'utf8');
  for (const id of ['gsi-ral2018', 'gsi-rpi2025', 'ita-ral2024']) { const e = parametros(`op=gsi&e=${enl(id)}`).e; assert.ok(e === id || interno(id) === e); }
  assert.match(src, /x\.id === p\.e \|\| interno\(x\.id\) === p\.e/);
});
