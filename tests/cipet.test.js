import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {INGLES} from '../src/app/data/ingles.js';
import {GEN} from '../src/app/generadores.js';
import {PLUS, FUENTES_TEMA} from '../src/app/data/temario-plus.js';
import {PRUEBAS_FIS, NIVELES, BIBLIOTECA, nivelDe, plan} from '../src/app/data/fisico.js';

const banco = JSON.parse(readFileSync(new URL('../src/app/data/banco.json', import.meta.url), 'utf8'));
const todas = [...banco.M, ...banco.F, ...INGLES];

test('cada pregunta del banco tiene id único, enunciado, solución y 4 opciones distintas', () => {
  assert.equal(new Set(todas.map(q => q.id)).size, todas.length);
  for (const q of todas) {
    assert.ok(q.q && q.s && q.t, q.id);
    assert.equal(q.o.length, 4, q.id);
    assert.equal(new Set(q.o).size, 4, q.id);
  }
});

test('el temario conserva sus 25 temas y 18 problemas', () => {
  assert.equal(banco.T.length, 25);
  assert.equal(banco.P.length, 18);
});

test('los generadores producen preguntas con 4 opciones', () => {
  for (const [t, g] of GEN) for (let i = 0; i < 200; i++) {
    const r = g();
    assert.equal(r.o.length, 4, t);
    assert.ok(r.q && r.s, t);
  }
});

test('cada tema tiene teoría ampliada, método, ejemplo resuelto y fuente', () => {
  for (const t of banco.T) {
    const x = PLUS[t.id];
    assert.ok(x, t.id);
    assert.ok(x.res && x.sec.length >= 2 && x.met.length >= 2, t.id);
    assert.ok(x.ej.e && x.ej.pasos.length && x.ej.sol, t.id);
    assert.ok(FUENTES_TEMA[x.src], t.id);
  }
  assert.equal(Object.keys(PLUS).length, banco.T.length);
});

test('preparación física: cinco pruebas, niveles y planes con sesiones únicas', () => {
  assert.equal(PRUEBAS_FIS.length, 5);
  for (const p of PRUEBAS_FIS) assert.ok(p.marca.H > 0 && p.marca.M > 0 && p.como.length && p.nulos.length, p.id);
  const flex = PRUEBAS_FIS.find(p => p.id === 'flex'), carrera = PRUEBAS_FIS.find(p => p.id === 'carrera');
  assert.equal(nivelDe(flex, 5, 'H').nivel, 'principiante');
  assert.equal(nivelDe(flex, 9, 'H').nivel, 'avanzado');
  assert.equal(nivelDe(carrera, 760, 'H').nivel, 'intermedio');
  assert.equal(nivelDe(carrera, 690, 'H').nivel, 'avanzado');
  for (const n of NIVELES) {
    const p = plan(n.id), ids = p.flatMap(s => s.s.map(x => x.id));
    assert.equal(p.length, n.semanas, n.id);
    assert.equal(new Set(ids).size, ids.length, n.id);
  }
  assert.ok(BIBLIOTECA.length >= 10);
});
