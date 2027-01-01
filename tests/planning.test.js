import test from 'node:test';
import assert from 'node:assert/strict';
import {planear, ordenar, valorar, recta, masDias, entre, esFecha, diaSemana} from '../src/app/estudio/plan-motor.js';

const T = (id, peso, x = {}) => ({id, peso, min: 60, leido: false, practicado: false, dominado: false, n: 0, acierto: 0, p: 0, ...x});
const LV = [60, 60, 60, 60, 60, 0, 0], LUNES = '2027-01-04', suma = D => D.tareas.reduce((a, t) => a + t.min, 0);
const muchos = Array.from({length: 40}, (_, i) => T('t' + i, 40 - i));

test('fechas: cambios de hora, bisiestos y fechas imposibles', () => {
  assert.equal(masDias('2027-03-27', 2), '2027-03-29'); assert.equal(entre('2027-03-27', '2027-03-29'), 2); assert.equal(entre('2027-10-30', '2027-11-01'), 2);
  assert.equal(diaSemana(LUNES), 0); assert.ok(esFecha('2028-02-29')); for (const x of ['2027-02-29', '2027-2-1', 'x', null, 20270101]) assert.ok(!esFecha(x), String(x));
});
test('primero lo que más cae por minuto, y lo dominado o ya sabido no vuelve', () => {
  const l = ordenar([T('poco', 1), T('mucho', 8), T('largo', 8, {min: 200}), T('hecho', 20, {dominado: true}), T('ya', 20, {pri: 'ya'}), T('pido', .1, {pri: 'antes'})]);
  assert.deepEqual(l.map(t => t.id), ['pido', 'mucho', 'largo', 'poco']);
});
test('sin datos de exámenes se sigue el programa, con lo flojo y lo empezado delante', () => {
  const U = (id, x) => T(id, undefined, x);
  assert.deepEqual(ordenar([U('a'), U('b', {min: 20}), U('c', {p: 40}), U('d', {leido: true, practicado: true, n: 10, acierto: .4})]).map(t => t.id), ['d', 'c', 'a', 'b']);
});
test('un tema que se falla vuelve al plan como refuerzo y uno leído a medias pide menos tiempo', () => {
  assert.deepEqual(valorar(T('x', 5, {leido: true, practicado: true, n: 10, acierto: .5})).tareas, [{tipo: 'refuerzo', id: 'x', min: 20}]);
  assert.equal(valorar(T('x', 5, {p: 50})).tareas[0].min, 30); assert.equal(valorar(T('x', 5, {leido: true, practicado: true, n: 10, acierto: .9})).coste, 0);
});
test('ningún día pasa del tiempo que tienes y los días libres quedan vacíos', () => {
  for (const sem of [LV, [15, 0, 20, 0, 0, 180, 240], [5, 7, 9, 11, 13, 17, 19], [0, 0, 0, 0, 0, 0, 480]]) {
    const p = planear({temas: muchos, clases: [{id: 'c1', min: 63}, {id: 'c2', min: 63}], sem, desde: LUNES, examen: '2027-04-20', simulacro: 90});
    p.dias.forEach(D => { const m = sem[diaSemana(D.f)]; assert.ok(suma(D) === (m < 5 ? 0 : m), `${D.f} ${m} ${suma(D)}`); for (const t of D.tareas) assert.ok(t.min > 0); });
  }
});
test('con poco tiempo entran los que más caen y el resto se declara fuera', () => {
  const p = planear({temas: muchos, sem: LV, desde: LUNES, examen: '2027-02-15', simulacro: 90});
  assert.ok(p.entran.length > 5 && p.fuera.length > 5); assert.equal(p.entran.length + p.fuera.length, 40);
  assert.ok(Math.min(...p.entran.map(t => t.peso)) > Math.max(...p.fuera.map(t => t.peso)));
  const q = planear({temas: muchos, sem: LV.map(m => m * 2), desde: LUNES, examen: '2027-02-15', simulacro: 90}); assert.ok(q.entran.length > p.entran.length);
});
test('saltarse días reparte lo pendiente sin perder los temas importantes', () => {
  const a = planear({temas: muchos, sem: LV, desde: LUNES, examen: '2027-02-15'}), b = planear({temas: muchos, sem: LV, desde: '2027-01-11', inicio: LUNES, examen: '2027-02-15'});
  assert.equal(b.dias[0].tareas[0].id, a.dias[0].tareas[0].id); assert.ok(b.entran.length < a.entran.length); assert.equal(b.entran[0].id, a.entran[0].id);
});
test('los últimos días son de repaso y la víspera no lleva simulacro', () => {
  assert.deepEqual([60, 20, 6, 2, 0].map(recta), [14, 7, 2, 2, 0]);
  const p = planear({temas: muchos, clases: [{id: 'c', min: 60}], sem: Array(7).fill(120), desde: LUNES, examen: '2027-03-15'}), fin = p.dias.slice(-14);
  assert.ok(fin.every(D => D.fase === 'repaso' && !D.tareas.some(t => t.id))); assert.ok(fin.some(D => D.tareas.some(t => t.tipo === 'simulacro'))); assert.deepEqual(p.dias.at(-1).tareas.map(t => t.tipo), ['repaso']);
});
test('la fase de repaso empieza el mismo día se mire cuando se mire', () => {
  const de = desde => planear({temas: muchos, sem: LV, desde, inicio: LUNES, examen: '2027-03-15'}).dias.find(D => D.fase === 'repaso').f;
  for (const f of ['2027-01-20', '2027-02-10', '2027-03-01']) assert.equal(de(f), de(LUNES));
  assert.equal(de('2027-03-08'), '2027-03-08');
});
test('los supuestos se llevan una parte del tiempo, no todo', () => {
  const clases = Array.from({length: 10}, (_, i) => ({id: 'c' + i, min: 63})), p = planear({temas: muchos, clases, sem: LV, desde: LUNES, examen: '2027-04-20'});
  let c = 0, t = 0; for (const D of p.dias.slice(0, 28)) for (const x of D.tareas) { if (x.tipo === 'clase') c += x.min; else if (x.id) t += x.min; }
  assert.ok(c / (c + t) > .2 && c / (c + t) < .45, String(c / (c + t)));
});
test('casos límite: examen hoy, pasado, sin temas, sin tiempo y sin fecha', () => {
  assert.equal(planear({temas: muchos, sem: LV, desde: LUNES, examen: LUNES}).dias.length, 0); assert.equal(planear({temas: muchos, sem: LV, desde: LUNES, examen: '2026-01-01'}).dias.length, 0);
  assert.equal(planear({temas: muchos, sem: Array(7).fill(0), desde: LUNES, examen: '2027-03-01'}).entran.length, 0);
  assert.ok(planear({temas: [], sem: LV, desde: LUNES}).dias.length <= 2);
  const p = planear({temas: muchos, sem: LV, desde: LUNES}); assert.equal(p.fuera.length, 0); assert.ok(p.dias.length < 120);
});
test('cambiar el tiempo de hoy no toca los demás días', () => {
  const p = planear({temas: muchos, sem: LV, primero: 20, desde: LUNES, examen: '2027-03-15'}); assert.equal(suma(p.dias[0]), 20); assert.equal(suma(p.dias[1]), 60);
  assert.equal(suma(planear({temas: muchos, sem: LV, primero: 0, desde: LUNES, examen: '2027-03-15'}).dias[0]), 0);
});
