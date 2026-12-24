import {test} from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {clave, generate, topics} from '../src/generators/index.js';
import {familias} from '../src/generators/examen/index.js';

const SEMILLAS = 12;
// Notación que no debe aparecer: 1x, +-, exponente 1, 0x, valores rotos y raíz de 1.
const PROHIBIDO = [/(?<![\d,}._])1(?=[a-zA-Z(]|\\pi|\\sqrt|\\ln|\\sin|\\cos)/, /\+-|--|-\+|\+\+/, /\^(1(?!\d)|\{1\})/, /(?<![\d,}.])0(?=[a-zA-Z])/, /NaN|undefined|Infinity|\[object/, /\\sqrt\{1\}/];
const limpia = s => s.replace(/\^\{-1\}/g, '').replace(/\\text\{[^}]*\}/g, '').replace(/_(\{(?:[^{}]|\{[^{}]*\})*\}|\w)\^(\{(?:[^{}]|\{[^{}]*\})*\}|\w)/g, '_ ');
const formulas = t => { const p = t.split('$'); assert.ok(p.length % 2, 'Falta un $: ' + t); return p.filter((_, i) => i % 2); };

for (const [index, grupo] of familias.entries()) {
  if (!grupo) continue;
  test('Examen: ' + topics[index].name, () => {
    assert.deepEqual(Object.keys(grupo).sort(), Object.keys(topics[index].variants).sort(), 'faltan subapartados');
    for (const sub of Object.keys(grupo)) for (let level = 1; level <= 5; level++) {
      const vistos = new Set();
      for (let s = 0; s < SEMILLAS; s++) {
        const e = generate('p' + s, level, index, sub), donde = e.code;
        vistos.add(clave(e));
        assert.ok(e.seed.startsWith('x2-'), donde);
        assert.equal(e.options.length, 4, donde);
        assert.equal(e.options.filter(o => o.correct).length, 1, donde);
        assert.equal(new Set(e.options.map(o => o.math ?? o.text)).size, 4, donde);
        for (const o of e.options) assert.ok(o.correct || o.motivo, donde + ': distractor sin motivo');
        assert.equal(e.options.find(o => o.correct).math ?? e.options.find(o => o.correct).text, e.solution, donde);
        assert.ok(e.texto && e.idea && e.minutos >= .5 && e.minutos <= 4, donde);
        assert.ok(e.steps.length >= 2 && e.steps.every(p => p.t && p.x), donde);
        assert.equal(e.steps.at(-1).t, 'Resultado', donde);
        const textos = [e.texto, e.idea, ...e.steps.flatMap(p => [p.t, p.x]), ...e.options.flatMap(o => [o.motivo ?? '', o.text ?? ''])];
        for (const f of [e.prompt, ...e.options.map(o => o.math ?? ''), ...textos.flatMap(formulas)]) {
          for (const malo of PROHIBIDO) assert.doesNotMatch(limpia(f), malo, donde);
          assert.doesNotThrow(() => katex.renderToString(f, {throwOnError: true, strict: 'ignore'}), donde + ': ' + f);
        }
        // Respuesta limpia: sin más de 3 decimales y con números que se manejan a mano.
        assert.doesNotMatch(e.solution, /\{,\}\d{4}|\d\.\d/, donde);
        for (const n of e.solution.match(/\d+/g) ?? []) assert.ok(+n < 20000, donde + ': ' + e.solution);
        if (s === 0) assert.deepEqual(generate(e.seed, level, index, sub, new Set(), +e.code.split(':').at(-1)), e, donde);
      }
      assert.ok(vistos.size >= 3, `poca variedad en ${index}:${sub}:${level} (${vistos.size})`);
    }
  });
}

test('Un código sin la marca x2- se abre con el generador antiguo', () => {
  const e = generate('123-456', 3, 0, 'det', new Set(), 0);
  assert.equal(e.code, '123-456:3:0:det:0');
  assert.equal(e.texto, undefined);
  assert.equal(typeof e.steps[0], 'string');
});
