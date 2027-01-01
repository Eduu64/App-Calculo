// Preguntas de cálculo de Ingenieros: la respuesta coincide con otro camino, no hay dos opciones válidas y las fórmulas compilan.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {NUMERICAS, numerica} from '../src/app/estudio/numericas.js';

const MAL = /NaN|undefined|Infinity|null|\+-|--|\+\+|\+\s*0(?![{,\d\\])|(?<![\d,}._^c])1(?=[a-zA-Z(])/;
test('hay plantillas para los treinta temas', () => {
  const t = new Set(NUMERICAS.map(x => x[0])); assert.equal(t.size, 30);
  assert.equal(new Set(NUMERICAS.map(x => x[0] + x[1])).size, NUMERICAS.length);
});
test('cada pregunta da lo mismo por otro camino y tiene cuatro opciones distintas', () => {
  const fallos = new Map(), pon = (k, x) => fallos.has(k) || fallos.set(k, x);
  NUMERICAS.forEach(([t, k], i) => {
    for (let n = 0; n < 60; n++) {
      let e; try { e = numerica(i, n * 7919 + i); } catch (x) { pon(`${t} ${k}`, x.message); break; }
      if (!(Math.abs(e.v - e.c) <= e.h * Math.max(1, Math.abs(e.v)))) pon(`${t} ${k} cálculo`, `${e.v} ≠ ${e.c}: ${e.q}`);
      if (new Set(e.o).size !== 4) pon(`${t} ${k} opciones`, e.o.join(' | '));
      for (const z of [e.q, e.s, ...e.o]) {
        const p = z.split('$'); if (!(p.length % 2)) pon(`${t} ${k} dólar`, z);
        p.forEach((f, j) => { if (MAL.test(f)) pon(`${t} ${k} notación`, f); if (j % 2 && n < 12) try { katex.renderToString(f, {throwOnError: true, strict: false}); } catch (x) { pon(`${t} ${k} katex`, f); } });
      }
    }
  });
  assert.deepEqual([...fallos], []);
});
test('la misma semilla da la misma pregunta', () => assert.deepEqual(numerica(3, 42), numerica(3, 42)));
