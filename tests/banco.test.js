import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {sumarBanco, sumarNumericas} from '../tools/contenido/banco.mjs';

const sin = t => t;
const con = (txt, f) => { const d = mkdtempSync(join(tmpdir(), 'banco-')); try { mkdirSync(join(d, 'banco')); writeFileSync(join(d, 'banco', '01.txt'), txt); return f(d); } finally { rmSync(d, {recursive: true}); } };
const CAB = '@@ ita-e01 | ¿Qué es {t}? | ¿Qué término es {d}?\n', FILAS = ['uno = primera cosa', 'dos = segunda cosa', 'tres = tercera cosa', 'cuatro = cuarta cosa'];
const tema = () => [{id: 'ita-e01', op: 'ita', test: []}];

test('cada fila da una pregunta directa y otra inversa, con la correcta delante y motivos en los fallos', () => con(CAB + FILAS.join('\n'), d => {
  const t = tema(), r = sumarBanco(t, d, sin); assert.deepEqual(r.mal, []); assert.equal(r.filas, 4); assert.ok(t[0].test.length >= 8);
  for (const q of t[0].test) { assert.equal(q.o.length, 4); assert.equal(new Set(q.o).size, 4); assert.equal(q.pr, 'propia'); }
  assert.ok(t[0].test.some(q => q.q.includes('uno') && q.o[0].toLowerCase().includes('primera cosa')));
  const otra = tema(); sumarBanco(otra, d, sin); assert.deepEqual(otra, t, 'siempre salen las mismas');
}));
test('añadir una fila no cambia el identificador de las demás', () => {
  const ids = f => con(CAB + f.join('\n'), d => { const t = tema(); sumarBanco(t, d, sin); return new Map(t[0].test.filter(q => /-[01]$/.test(q.id)).map(q => [q.id, q.q])); });
  const a = ids(FILAS), b = ids([...FILAS, 'cinco = quinta cosa']); for (const [k, v] of a) assert.equal(b.get(k), v);
});
test('avisa de filas repetidas, tablas cortas y temas que no existen', () => {
  const mal = txt => con(txt, d => sumarBanco(tema(), d, sin).mal.length);
  assert.ok(mal(CAB + [...FILAS, 'uno = otra cosa'].join('\n'))); assert.ok(mal(CAB + FILAS.slice(0, 2).join('\n'))); assert.ok(mal(CAB.replace('e01', 'e99') + FILAS.join('\n')));
});
test('las preguntas de cálculo son fijas y no se repiten', () => {
  const nuevo = () => [{id: 'ing-02', test: []}, {id: 'ita-e22', test: []}, {id: 'a2-2-08', test: []}], a = nuevo(), b = nuevo(); sumarNumericas(a, sin); sumarNumericas(b, sin); assert.deepEqual(a, b);
  for (const t of a) { assert.ok(t.test.length >= 14, t.id); assert.equal(new Set(t.test.map(q => q.q)).size, t.test.length); assert.equal(new Set(t.test.map(q => q.id)).size, t.test.length); for (const q of t.test) assert.equal(new Set(q.o).size, 4); }
});
test('el banco privado completo no tiene fallos, respuestas contradictorias ni identificadores repetidos', {skip: !existsSync('contenido/banco')}, async () => {
  const {reunir} = await import('../tools/contenido/modulo.mjs'), {temas} = reunir();
  for (const t of temas) {
    const ids = new Set(), resp = new Map();
    for (const q of t.test) {
      assert.ok(!ids.has(q.id), q.id); ids.add(q.id); assert.equal(new Set(q.o).size, 4, q.id);
      if (/incorrecta/i.test(q.q)) continue;
      const k = q.q; if (!resp.has(k)) resp.set(k, new Set()); resp.get(k).add(q.o[0]);
      // Otra pregunta igual no puede tener como correcta una opción que aquí es falsa.
    }
    for (const q of t.test) if (!/incorrecta/i.test(q.q)) for (const o of q.o.slice(1)) assert.ok(!resp.get(q.q).has(o), `${q.id}: «${o}» es correcta y falsa`);
  }
});
