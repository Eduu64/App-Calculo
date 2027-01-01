import test from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync, existsSync} from 'node:fs';
import {montarPruebas, original} from '../tools/contenido/pruebas.mjs';
import {frecuenciaIng} from '../tools/contenido/frecuencia.mjs';
const ITA = 'src/app/data/ita.json';
test('las opciones de un examen real recuperan su orden original', () => {
  const o = ['w', 'x', 'y', 'z'];
  for (let a = 0; a < 4; a++) { const guardadas = [o[a], ...o.filter((_, i) => i !== a)]; assert.deepEqual(original(o, a).map(i => guardadas[i]), o); }
});
test('cada examen oficial de ITA está entero, sin las de reserva y con la correcta en su sitio', {skip: !existsSync(ITA)}, () => {
  const P = JSON.parse(readFileSync(ITA, 'utf8')).preguntas, r = montarPruebas(P), reales = r.pruebas.filter(x => x.g === 'real');
  assert.equal(reales.length, 11);
  for (const x of reales) {
    const e = x.id.slice(5).toUpperCase(), de = P.filter(q => q.e === e).sort((a, b) => a.n - b.n), l = r[`prueba-${x.id}`];
    assert.equal(x.n, /PI202[45]/.test(e) ? 55 : 70, e); assert.equal(l.length, x.n); assert.equal(new Set(l.map(q => q.id)).size, x.n);
    assert.deepEqual(de.slice(0, x.n).map(q => q.n), Array.from({length: x.n}, (_, i) => i + 1), `${e}: faltan números`);
    l.forEach((q, i) => { assert.equal(q.ord.indexOf(0), de[i].a); assert.equal(q.o.length, 4); });
  }
});
test('los test propios son de cuatro opciones distintas, con explicación e identificador único', {skip: !existsSync('contenido/extras/pruebas.json')}, () => {
  const l = JSON.parse(readFileSync('contenido/extras/pruebas.json', 'utf8')); assert.equal(new Set(l.map(x => x.id)).size, l.length);
  const mal = []; for (const x of l) x.q.forEach((q, i) => { if (new Set(q.o).size !== 4 || !q.s || !(q.a >= 0 && q.a < 4) || !q.q.trim()) mal.push(`${x.id}/${i + 1}`); });
  assert.deepEqual(mal, []); assert.ok(l.filter(x => x.op === 'ita').every(x => x.q.length === 70));
});
test('la frecuencia de Ingenieros reparte todas las materias sin perder preguntas', () => {
  const f = frecuenciaIng({MT: {T9: 62, T11: 10, EDP: 1}, MP: {T9: 7}, FT: {MAG: 17}, FP: {}});
  assert.deepEqual(f.frec.M10, {n: 62, p: 7, con: 11}); assert.equal(f.frec.M15.n, 11); assert.equal(f.test, 90);
  assert.throws(() => frecuenciaIng({MT: {T99: 1}, MP: {}, FT: {}, FP: {}}), /T99/);
});
