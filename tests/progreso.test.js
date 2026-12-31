import {test} from 'node:test';
import assert from 'node:assert/strict';
// Un almacén y un «navegador» mínimos: lo que otra pestaña guarda llega como evento «storage».
const m = new Map(), oyentes = {};
const almacen = {get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)};
Object.defineProperty(globalThis, 'localStorage', {value: almacen, configurable: true});
globalThis.addEventListener = (t, f) => (oyentes[t] ??= []).push(f);
const avisar = (t, e = {}) => (oyentes[t] ?? []).forEach(f => f(e));
const D = await import('../src/app/estudio/datos.js'), S = await import('../src/app/store.js');
const KEY = 'academia.v3', leer = k => JSON.parse(m.get(k));
const limpio = () => { m.clear(); D.usarAlmacen(almacen); avisar('storage', {key: null}); };

test('lo que guarda otra pestaña no se pisa', () => {
  limpio(); D.responder({id: 'a2-1-01/q1'}, true);
  const otra = leer(KEY); otra.q['a2-1-01/q2'] = {c: 1, n: 1, ok: 1, p: 0, u: 1}; m.set(KEY, JSON.stringify(otra));
  avisar('storage', {key: KEY}); D.responder({id: 'a2-1-01/q3'}, true);
  assert.deepEqual(Object.keys(leer(KEY).q).sort(), ['a2-1-01/q1', 'a2-1-01/q2', 'a2-1-01/q3']);
  S.registrar({t: 'm1', id: 'x1'}, false);
  const c = leer('cipet.v2'); c.fallos.x2 = 1; m.set('cipet.v2', JSON.stringify(c));
  avisar('storage', {key: 'cipet.v2'}); S.registrar({t: 'm1', id: 'x3'}, false);
  assert.deepEqual(Object.keys(leer('cipet.v2').fallos).sort(), ['x1', 'x2', 'x3']);
});
test('el tiempo pendiente de guardar se escribe al cerrar la página', () => {
  limpio(); D.tema('a2-1-01').pos = {y: 900}; D.guardarLuego(); avisar('pagehide');
  assert.equal(leer(KEY).t['a2-1-01'].pos.y, 900);
});
test('un registro dañado no inutiliza la aplicación', () => {
  limpio(); m.set(KEY, '{"v":3,"t":null,"q":[],"dias":"x","fav":{},"notas":{"a2-1-01":"mía"}}'); D.usarAlmacen(almacen);
  assert.equal(D.estado({id: 'a2-1-01', nt: 15}).pct, 0); assert.equal(D.racha(), 0); assert.deepEqual(D.d().fav, []);
  assert.equal(D.d().notas['a2-1-01'], 'mía');
  m.set('cipet.v2', '{"temas":null,"sims":{}}'); avisar('storage', {key: 'cipet.v2'});
  assert.deepEqual([S.datos().temas, S.datos().sims], [{}, []]);
  assert.throws(() => S.importar('{"version":2,"temas":null}'));
});
test('la cuenta atrás usa días de calendario', () => {
  limpio(); const f = [], por = h => D.planificar({fichas: f, minutos: 30, examen: '2027-02-10', ahora: new Date(h).getTime()}).at(-1).por;
  assert.equal(por('2027-02-09T07:00'), 'el examen es mañana'); assert.equal(por('2027-02-09T21:00'), 'el examen es mañana');
  assert.equal(por('2027-02-10T07:00'), 'el examen es hoy'); assert.equal(por('2027-02-08T07:00'), 'quedan 2 días para el examen');
});
test('los días atrás no se repiten ni se saltan al cambiar la hora', () => {
  for (const h of ['2026-10-26T23:30', '2027-03-29T00:30']) {
    const l = Array.from({length: 28}, (_, i) => D.diaAtras(i, new Date(h).getTime()));
    assert.equal(new Set(l).size, 28); assert.equal(l[0], h.slice(0, 10));
    for (let i = 1; i < 28; i++) assert.equal((Date.parse(l[i - 1]) - Date.parse(l[i])) / 864e5, 1);
  }
});
