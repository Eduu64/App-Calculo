import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {FAMILIAS, crear} from '../src/app/estudio/familias.js';

test('cada familia da un resultado que coincide con el calculado por otro camino', () => {
  assert.equal(Object.keys(FAMILIAS).length, 32);
  for (const f of Object.keys(FAMILIAS)) for (let nivel = 1; nivel <= 5; nivel++) for (let s = 0; s < 40; s++) {
    const e = crear(f, {nivel, semilla: s}), cual = `${e.id}: ${e.resp.v} frente a ${e.chk}`;
    assert.ok(Number.isFinite(e.resp.v), cual);
    assert.ok(Math.abs(e.resp.v - e.chk) <= (e.holg ?? 1e-4) * Math.max(1, Math.abs(e.chk)), cual);
    assert.ok(e.pasos.length >= 2 && e.pistas.length, e.id);
  }
});
test('la misma semilla repite el ejercicio', () => {
  assert.deepEqual({...crear('gauss-3', {nivel: 4, semilla: 7})}, {...crear('gauss-3', {nivel: 4, semilla: 7})});
});
test('las fórmulas se pueden componer y no hay valores rotos', () => {
  for (const f of Object.keys(FAMILIAS)) for (const nivel of [1, 3, 5]) for (let s = 0; s < 6; s++) {
    const e = crear(f, {nivel, semilla: s}), txt = JSON.stringify([e.enunciado, e.teoria, e.pasos, e.comprobacion, e.errores, e.pistas, e.resultado]);
    assert.doesNotMatch(txt, /undefined|NaN|\[object|Infinity/, e.id);
    const h = [e.enunciado, e.teoria, e.comprobacion, e.errores, e.resultado, ...e.pistas, ...e.pasos.flatMap(p => Object.values(p))].filter(Boolean);
    for (const x of h) {
      const m = [...x.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)];
      assert.equal(x.replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g, '').includes('$'), false, `${e.id}: $ suelto en ${x}`);
      for (const k of m) assert.doesNotThrow(() => katex.renderToString(k[1] ?? k[2], {strict: 'ignore'}), `${e.id}: ${k[0]}`);
      assert.doesNotMatch(x, /\+-|--|\+\+|\+\s*=/, `${e.id}: signos en ${x}`);
    }
  }
});
