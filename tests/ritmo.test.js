import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/app/estudio/datos.js';
import {umbral, consejo, ritmo, semanas, mejorRacha} from '../src/app/estudio/ritmo.js';
const almacen = () => { const m = new Map(); return {get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)}; };

test('el umbral para contestar es el punto en que se gana lo mismo que se pierde', () => {
  for (const r of [1 / 3, 1 / 4]) { const p = umbral(r); assert.ok(Math.abs(p - (1 - p) * r) < 1e-12); }
  assert.equal(umbral(1 / 3), .25); assert.equal(umbral(1 / 4), .2);
});
test('el consejo no se da con pocas respuestas ni cuando está muy justo', () => {
  assert.equal(consejo([9, 9], 1 / 3).que, 'pocas'); assert.equal(consejo(undefined, 1 / 3).que, 'pocas');
  assert.equal(consejo([40, 24], 1 / 3).que, 'contesta'); assert.equal(consejo([40, 2], 1 / 3).que, 'blanco');
  assert.equal(consejo([40, 11], 1 / 3).que, 'justo');
  assert.ok(Math.abs(consejo([40, 24], 1 / 3).saldo - (24 - 16 / 3)) < 1e-12);
});
test('contestar con seguridad anotada guarda el nivel, el fallo confiado y no premia la suerte', () => {
  D.usarAlmacen(almacen()); const q = {id: 'a2-1-01/q1'};
  D.responder(q, false, 5, 's'); assert.deepEqual(D.d().conf.a2.s, [1, 0]); assert.deepEqual(D.confiados('a2-'), ['a2-1-01/q1']);
  D.responder(q, true, 5, 's'); assert.deepEqual(D.confiados('a2-'), []);
  for (let i = 0; i < 4; i++) D.responder({id: 'a2-1-01/q2'}, true); D.responder({id: 'a2-1-01/q2'}, true, 5, 'a');
  assert.equal(D.d().q['a2-1-01/q2'].c, 1); assert.deepEqual(D.d().conf.a2.a, [1, 1]);
  D.responder({id: 'a2-1-01/q3'}, true); assert.equal(D.d().conf.a2.d, undefined);
});
test('el ritmo compara lo que hace falta con lo que se lleva', () => {
  const hoy = '2027-01-29', est = [...Array(4).fill('2027-01-20'), ...Array(16).fill(null)];
  const r = ritmo({est, examen: '2027-04-09', hoy}); // 70 días, 14 de reserva: 8 semanas útiles
  assert.deepEqual([r.faltan, r.dias, r.reserva, r.necesita], [16, 70, 14, 2]); assert.ok(r.lleva > 2 && r.llega);
  assert.equal(ritmo({est, examen: '', hoy}).necesita, null);
  assert.equal(ritmo({est: Array(5).fill(null), examen: '2027-04-09', hoy}).llega, false);
  assert.equal(ritmo({est, examen: '2027-01-01', hoy}).pasado, true);
  assert.equal(ritmo({est: ['2027-01-20'], examen: '2027-04-09', hoy}).faltan, 0);
});
test('el mapa empieza en lunes, acaba hoy y la mejor racha se cuenta entera', () => {
  const s = semanas(26, new Date('2026-12-31T12:00').getTime());
  assert.equal(s.length, 26); assert.equal(new Date(s[0][0] + 'T12:00').getDay(), 1); assert.equal(s.at(-1).filter(Boolean).at(-1), '2026-12-31');
  assert.equal(new Set(s.flat().filter(Boolean)).size, 25 * 7 + 4);
  assert.equal(mejorRacha({'2026-10-24': 1, '2026-10-25': 1, '2026-10-26': 1, '2026-11-02': 1}), 3); assert.equal(mejorRacha({}), 0);
});
test('la mezcla del día reparte fallos, repaso y nuevas sin repetir y rellena lo que falte', async () => {
  const {mezclaDia} = await import('../src/app/estudio/ritmo.js'), l = (p, n) => Array.from({length: n}, (_, i) => p + i);
  const m = mezclaDia({fallos: l('f', 9), repaso: [...l('f', 9), ...l('r', 9)], nuevas: l('n', 30)});
  assert.equal(m.length, 10); assert.equal(new Set(m).size, 10);
  assert.deepEqual(['f', 'r', 'n'].map(p => m.filter(x => x[0] === p).length), [4, 3, 3]);
  assert.equal(mezclaDia({fallos: [], repaso: ['r0'], nuevas: l('n', 30)}).length, 10);
  assert.equal(mezclaDia({fallos: l('f', 20), repaso: [], nuevas: []}).length, 10);
  assert.equal(mezclaDia({fallos: ['f0'], repaso: [], nuevas: []}).length, 1);
});
test('la nota estimada cuenta en blanco lo no practicado y lo que restaría', async () => {
  const {notaEstimada} = await import('../src/app/estudio/ritmo.js'), t = (n, acierto) => ({n, acierto});
  assert.equal(notaEstimada([t(10, 1), t(0, null)], 1 / 3, 50).nota, 25);
  assert.ok(Math.abs(notaEstimada([t(10, .7)], 1 / 3, 50).nota - (.7 - .3 / 3) * 50) < 1e-9);
  const r = notaEstimada([t(10, .1), t(2, 1), t(10, 1), t(0, null)], 1 / 4, 40);
  assert.deepEqual([r.nota, r.con, r.total, r.sobre], [10, 2, 4, 20]); // el .1 se dejaría en blanco y con 2 respuestas no se cuenta
  assert.equal(notaEstimada([], 1 / 3, 50).nota, 0);
});
test('un fallo recuerda la opción elegida y se olvida al acertar', () => {
  D.usarAlmacen(almacen()); const q = {id: 'a2-1-01/q1'};
  D.responder(q, false, 0, '', 2); assert.equal(D.d().q[q.id].e, 2);
  D.responder(q, true, 0, '', 0); assert.equal('e' in D.d().q[q.id], false);
});
