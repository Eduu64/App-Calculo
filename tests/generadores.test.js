// Los generadores del banco: opciones distintas, notación correcta y KaTeX sin errores.
import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {GEN} from '../src/app/generadores.js';

const MAL = /NaN|undefined|Infinity|\+-|--|\+0|(?<![\d,}._])1(?=[a-zA-Z(])/;
test('cada generador del banco da cuatro opciones distintas y fórmulas limpias', () => {
  GEN.forEach(([tema, g], i) => {
    for (let n = 0; n < 150; n++) {
      const e = g();
      assert.equal(new Set(e.o).size, 4, `${tema} ${i}: ${e.o}`);
      for (const t of [e.q, e.s, ...e.o]) {
        const p = t.split('$');
        assert.ok(p.length % 2, t);
        p.filter((_, j) => j % 2).forEach(f => { assert.ok(!MAL.test(f), `${tema}: ${f}`); if (n < 25) katex.renderToString(f, {throwOnError: true, strict: false}); });
      }
    }
  });
});
