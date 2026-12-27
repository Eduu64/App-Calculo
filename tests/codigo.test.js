import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {leerCodigo, encaja, normal} from '../src/app/estudio/codigo.js';
import {idOficial} from '../src/app/estudio/datos.js';

test('se entiende el número de un tema escrito de varias formas', () => {
  for (const s of ['III 12', 'iii12', '3.12', 'gsi 3 12', 'bloque III tema 12', 'GSI III 12']) { const c = leerCodigo(s); assert.deepEqual([c.bloque, c.n], ['III', 12], s); }
  assert.deepEqual(leerCodigo('12'), {op: null, bloque: null, n: 12});
  assert.deepEqual(leerCodigo('ita e 5'), {op: 'ita', bloque: 'E', n: 5});
  for (const s of ['redes', 'ipv6 2', '1978', 'x.500']) assert.equal(leerCodigo(s), null, s);
});
test('buscar por palabras no distingue tildes y exige todas', () => {
  const t = {op: 'a2', bloque: 'I', n: 1, texto: normal('La Constitución de 1978 y la Corona')};
  assert.ok(encaja('constitucion corona', t)); assert.ok(!encaja('constitucion redes', t)); assert.ok(encaja('', t)); assert.ok(!encaja('II 1', t));
});
test('cada tema oficial tiene su propio identificador y el reparto por bloques es el del BOE', () => {
  const P = JSON.parse(readFileSync('src/app/data/programas.json', 'utf8')), n = Object.fromEntries(Object.entries(P).map(([o, bs]) => [o, bs.map(b => b.temas.length)]));
  assert.deepEqual(n, {a2: [10, 17, 15, 16], ita: [8, 48], ing: [16, 14]});
  const ids = Object.entries(P).flatMap(([o, bs]) => bs.flatMap(b => b.temas.map(t => idOficial(o, b.id, t.n)))); assert.equal(new Set(ids).size, 144);
});
