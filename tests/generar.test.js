import test from 'node:test';
import assert from 'node:assert/strict';
import {deGrupo, deTema, parecidas} from '../src/app/estudio/generar.js';
import {hechosDe, grupo, llano} from '../tools/contenido/hechos.mjs';
const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const f = [['FIFO', 'Atiende por orden de llegada'], ['SJF', 'Elige la ráfaga más corta'], ['Round Robin', 'Reparte turnos iguales de procesador'], ['Prioridades', 'Mira el número asignado a cada proceso'], ['HRRN', 'Compara la espera acumulada con el servicio']];
const g = grupo('Planificación', 'planificacion', 'Algoritmo', 'Qué hace', f), cierto = new Map(f);
test('las preguntas generadas tienen cuatro opciones distintas y una sola buena', () => {
  const r = azar(11), formas = new Set();
  for (let i = 0; i < 600; i++) {
    const q = deGrupo(g, r); formas.add(q.k[0]);
    assert.equal(new Set(q.o).size, 4); assert.equal(q.x.length, 4);
    const [c, x] = q.k.split('|'), par = o => { const [a, b] = o.slice(3).split('</b>: '); return cierto.get(a) === b; };
    if (c === 'd') assert.equal(q.o[0], cierto.get(x));
    if (c === 'i') { assert.equal(q.o[0], x); assert.ok(q.q.includes(cierto.get(x))); }
    if (c === 'p') assert.deepEqual(q.o.map(par), [true, false, false, false]);
    if (c === 'n') assert.deepEqual(q.o.map(par), [false, true, true, true]);
  }
  assert.deepEqual([...formas].sort(), ['d', 'i', 'n', 'p']);
});
test('no junta explicaciones casi iguales ni acepta grupos ambiguos', () => {
  assert.ok(parecidas('Cifra los datos guardados en disco', 'Cifra datos guardados en el disco duro'));
  assert.ok(!parecidas('Atiende por orden de llegada', 'Elige la ráfaga más corta'));
  assert.equal(grupo('x', '', 'A', 'B', [['a1', 'mismo texto'], ['a2', 'mismo texto'], ['a3', 'otro texto'], ['a4', 'un texto más']]), null);
});
test('saca los datos de tablas, confusiones y definiciones', () => {
  const tabla = `<table><tr><th>Algoritmo</th><th>Qué hace</th></tr>${f.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`;
  const h = hechosDe({desarrollo: [{t: 'Planificación', a: 'planificacion', h: tabla}], confusiones: '', tarjetas: []});
  assert.equal(h.length, 1); assert.equal(h[0].f.length, 5);
  const t = {id: 'ita-e12', hechos: h}, v = []; for (let i = 0; i < 10; i++) { const q = deTema(t, v, azar(i + 3)); assert.ok(!v.includes(q.id)); v.push(q.id); assert.equal(q.pr, 'generada'); assert.equal(q.a, 'planificacion'); }
  assert.equal(llano('<em>a</em> &lt; b'), 'a < b');
});
