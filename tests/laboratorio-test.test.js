// El laboratorio dentro de Entrenar: cada etiqueta da preguntas suyas, con la correcta delante y sin HTML suelto.
import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {deLaboratorio, etiqueta, cubre} from '../src/app/laboratorio-test.js';
import {topics, generate} from '../src/generators/index.js';

test('todos los temas del laboratorio tienen una etiqueta de Entrenar', () => topics.forEach((t, i) => Object.keys(t.variants).forEach(s => assert.match(etiqueta(i, s) || '', /^m\d+$/, t.name))));
test('las preguntas son de la etiqueta pedida, con cuatro opciones y fórmulas que se pueden pintar', () => {
  for (const t of ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12', 'm13', 'm14']) {
    assert.ok(cubre(t));
    for (let n = 0; n < 12; n++) {
      const q = deLaboratorio([t], `p${n}`); if (!q) continue;
      assert.equal(q.t, t); assert.equal(new Set(q.o).size, 4); assert.equal(q.x[0], '');
      for (const o of q.o) if (o.startsWith('$')) katex.renderToString(o.slice(1, -1).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'), {strict: 'ignore'});
    }
  }
  assert.equal(deLaboratorio(['i-gram']), null);
});
test('la primera opción es la que el laboratorio da por correcta', () => {
  const e = generate('p3-0', 3, 10, null), bien = e.options.find(o => o.correct);
  const q = deLaboratorio(['m9'], 'p3'); assert.ok(q.o[0].includes(bien.math.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;')) || q.o[0].includes(bien.math));
});
