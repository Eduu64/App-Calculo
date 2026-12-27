import test from 'node:test';
import assert from 'node:assert/strict';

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
