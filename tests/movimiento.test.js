import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {avance, pasoActivo} from '../src/app/academia/movimiento.js';

test('el avance va de 0 al asomar a 1 al salir', () => {
  assert.equal(avance(900, 600, 900).p, 0);
  assert.equal(avance(-600, 600, 900).p, 1);
  assert.equal(avance(5000, 600, 900).p, 0);
  assert.equal(avance(0, 600, 900).e, 1);
});
test('la sección fijada recorre todos los pasos en orden y no se sale', () => {
  const alto = 4320, vh = 900, vistos = [];
  for (let y = 300; y >= -(alto + 500); y -= 20) { const {i, q} = pasoActivo(y, alto, vh, 4); assert.ok(i >= 0 && i < 4 && q >= 0 && q <= 1); if (vistos.at(-1) !== i) vistos.push(i); }
  assert.deepEqual(vistos, [0, 1, 2, 3]);
});
test('nada depende de servidores externos ni oculta contenido sin movimiento', () => {
  const css = readFileSync('src/app/academia/movimiento.css', 'utf8'), js = readFileSync('src/app/academia/movimiento.js', 'utf8') + readFileSync('src/app/academia/portada.js', 'utf8');
  assert.doesNotMatch(css, /@import|url\(/);
  assert.doesNotMatch(js, /fetch\(|<script|src="http/);
  // La sección solo se fija con .con-scroll, que no se pone con «reducir movimiento».
  assert.match(js, /if \(reducido\(\)\) return;\s+v\.classList\.add\('con-scroll'\)/);
});

test('borrar todo pone a cero los registros y respeta lo escrito salvo que se pida', async () => {
  const D = await import('../src/app/estudio/datos.js');
  const m = new Map(), al = {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), key: i => [...m.keys()][i], get length() { return m.size; }};
  const llenar = () => {
    m.clear();
    for (const k of ['cipet.v2', 'ita.v1', 'cipet.fisico', 'calculo-intensivo-v1', 'calculo-vistos-v1', 'calculo-propios-v1', 'calculo-tema']) m.set(k, 'x');
    m.set('academia.v3', JSON.stringify({...D.vacio(), t: {'ing-01': {seg: 90}}, q: {'ing-01/1': {n: 1}}, notas: {'ing-01': 'mi nota'}, fav: ['ing-01'], cfg: {min: 45}}));
    D.usarAlmacen(al);
  };
  llenar(); D.sumarTiempo('ing-01', 5); D.borrarTodo();
  await new Promise(r => setTimeout(r, 500)); // un guardado pendiente no debe resucitar nada
  let j = JSON.parse(m.get('academia.v3'));
  assert.deepEqual([...m.keys()].sort(), ['academia.v3', 'calculo-propios-v1', 'calculo-tema']);
  assert.deepEqual([j.t, j.q, j.notas, j.fav, j.cfg], [{}, {}, {'ing-01': 'mi nota'}, ['ing-01'], {min: 45}]);
  llenar(); D.borrarTodo(true); j = JSON.parse(m.get('academia.v3'));
  assert.deepEqual([...m.keys()].sort(), ['academia.v3', 'calculo-tema']);
  assert.deepEqual([j.notas, j.fav, j.cfg], [{}, [], {min: 45}]);
});
