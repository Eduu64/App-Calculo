import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {INGLES} from '../src/app/data/ingles.js';
import {GEN} from '../src/app/generadores.js';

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
