// Direcciones: nombre público de GSI, enlaces antiguos y parámetros manipulados.
import test from 'node:test';
import assert from 'node:assert/strict';
import {enl, interno, canonico, parametros} from '../src/app/enlace.js';
import {sanear, usarAlmacen, importarTodo} from '../src/app/estudio/datos.js';

test('GSI se lee «gsi» en los enlaces y los antiguos siguen valiendo', () => {
  assert.equal(enl('a2-1-01'), 'gsi-1-01'); assert.equal(interno(enl('a2')), 'a2'); assert.equal(enl('ita-c1'), 'ita-c1');
  assert.equal(canonico('#/a2'), '#/gsi'); assert.equal(canonico('#/tema?id=a2-1-01&v=test'), '#/tema?id=gsi-1-01&v=test'); assert.equal(canonico('#/test?op=a2&b=II'), '#/test?op=gsi&b=II');
  assert.equal(enl('a2p-01'), 'gsip-01'); assert.equal(interno('gsip-01'), 'a2p-01');
  assert.deepEqual(parametros('op=gsi&id=gsi-2-03'), {op: 'a2', id: 'a2-2-03'});
});
test('los parámetros raros se descartan', () => {
  assert.deepEqual(parametros('op=constructor&t=__proto__&x=' + encodeURIComponent('"><img src=x>')), {});
  assert.deepEqual(parametros('op=ita&x=2019-20&e=ita-c-1'), {op: 'ita', x: '2019-20', e: 'ita-c-1'});
});
test('una copia manipulada no cuela HTML ni claves ajenas, y las notas se respetan', () => {
  const m = new Map(); usarAlmacen({getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k), key: i => [...m.keys()][i], get length() { return m.size; }});
  importarTodo(JSON.stringify({formato: 'academia-oposiciones', fecha: '2026-12-31', academia: {v: 3, notas: {'a2-1-01': 'si a<b entonces'}, cfg: {x: '<b>x'}, sims: [{nota: '<i>'}, {nota: 5}], enc: {url: 'javascript:alert(1)'}}, otras: {'ita.v1': '{}', otra: 'x'}}));
  const j = JSON.parse(m.get('academia.v3'));
  assert.equal(j.notas['a2-1-01'], 'si a<b entonces'); assert.equal(j.cfg.x, ''); assert.deepEqual(j.sims, [{nota: 5}]); assert.equal(j.enc, null); assert.ok(m.has('ita.v1') && !m.has('otra'));
  assert.equal(sanear({a: {}}, {a: []}).a.length, undefined);
});
