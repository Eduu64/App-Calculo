// Unión del progreso de dos aparatos y guardado en el servidor, con un servidor de mentira.
import test from 'node:test'; import assert from 'node:assert/strict';
import {fundir, unir} from '../src/app/estudio/fundir.js';
const q = (d, n, ok, u = 1) => ({c: 1, n, ok, u, d, p: d + 1}), ac = x => ({v: 3, t: {}, q: {}, f: {}, e: {}, fav: [], dias: {}, err: {}, fa: [], cfg: {}, conf: {}, enc: null, plan: {}, sims: [], ex: {}, ...x});
const U = (a, b, c) => unir({academia: a, otras: {}}, {academia: b, otras: {}}, c && {academia: c, otras: {}}).academia;
test('con base se suman los intentos de los dos aparatos, aunque estuvieran sin conexión', () => {
  const b = ac({q: {a: q(10, 3, 2)}, dias: {'2027-01-02': {ita: {q: 5, ok: 3, seg: 100}}}, conf: {ita: {s: [4, 3]}}});
  const l = ac({q: {a: q(30, 5, 4), b: q(20, 1, 1)}, dias: {'2027-01-02': {ita: {q: 8, ok: 5, seg: 160}}}, conf: {ita: {s: [6, 4]}}}), r = ac({q: {a: q(25, 4, 2, 0), c: q(21, 1, 0, 0)}, dias: {'2027-01-02': {ita: {q: 7, ok: 3, seg: 150}}}, conf: {ita: {s: [5, 4]}}});
  const x = U(l, r, b); assert.deepEqual([x.q.a.n, x.q.a.ok, x.q.a.d, x.q.a.u], [6, 4, 30, 1]); assert.deepEqual(Object.keys(x.q).sort(), ['a', 'b', 'c']);
  assert.deepEqual(x.dias['2027-01-02'].ita, {q: 10, ok: 5, seg: 210}); assert.deepEqual(x.conf.ita.s, [7, 5]);
});
test('sin base no se cuenta nada dos veces ni se pierde nada', () => {
  const a = ac({q: {a: q(10, 3, 2)}, fa: [['a', '2027-01-01', 'n']], dias: {d: {ita: {q: 5}}}}); assert.deepEqual(U(a, structuredClone(a)), a);
  const x = U(a, ac({q: {a: q(20, 2, 2), z: q(1, 1, 1)}, fa: [['z', '2026-12-31', '']], dias: {d: {ita: {q: 9}}}})); assert.equal(x.q.a.n, 3); assert.equal(x.q.a.d, 20); assert.ok(x.q.z); assert.equal(x.dias.d.ita.q, 9); assert.deepEqual(x.fa.map(z => z[0]), ['z', 'a']);
});
test('lo borrado en un aparato se borra en el otro, salvo que allí haya cambiado', () => {
  const b = ac({fav: ['x', 'y'], err: {a: 'Leí mal', b: 'Leí mal'}, q: {a: q(1, 1, 1), b: q(1, 1, 1)}}), l = ac({fav: ['y'], err: {}, q: {}}), r = ac({fav: ['x', 'y', 'z'], err: {a: 'Leí mal', b: 'Lo confundí'}, q: {a: q(1, 1, 1), b: q(5, 2, 2)}}), x = U(l, r, b);
  assert.deepEqual(x.fav, ['y', 'z']); assert.deepEqual(x.err, {b: 'Lo confundí'}); assert.deepEqual(Object.keys(x.q), ['b']);
  assert.deepEqual(U(ac({enc: null}), ac({enc: {k: 1}}), ac({enc: {k: 1}})).enc, null);
});
test('el historial de un tema conserva las respuestas repetidas', () => {
  const h = n => Array.from({length: n}, () => [1, '2027-01-01']), x = U(ac({t: {a: {seg: 10, h: h(5)}}}), ac({t: {a: {seg: 12, h: [...h(3), [0, '2027-01-02']]}}}), ac({t: {a: {seg: 8, h: h(3)}}})); assert.equal(x.t.a.h.length, 6); assert.equal(x.t.a.seg, 14);
});
test('los registros antiguos también se unen y las claves peligrosas se descartan', () => {
  const j = JSON.stringify, x = unir({academia: ac(), otras: {'ita.v1': j({temas: {3: {n: 5, ok: 2}}, fallos: {}}), 'calculo-vistos-v1': 'a,b'}}, {academia: ac(), otras: {'ita.v1': j({temas: {3: {n: 4, ok: 2}, 4: {n: 1, ok: 1}}, fallos: {k: 1}}), 'calculo-vistos-v1': 'c,b'}}, {academia: ac(), otras: {'ita.v1': j({temas: {3: {n: 3, ok: 1}}, fallos: {k: 1}})}});
  assert.deepEqual(JSON.parse(x.otras['ita.v1']), {temas: {3: {n: 6, ok: 3}, 4: {n: 1, ok: 1}}, fallos: {}}); assert.equal(x.otras['calculo-vistos-v1'], 'c,b,a');
  const m = fundir({a: 1}, JSON.parse('{"__proto__":{"malo":1},"constructor":{"x":1}}')); assert.equal(({}).malo, undefined); assert.deepEqual(Object.keys(m), ['a']);
});

// ---------- Ida y vuelta completa: dos aparatos y un servidor ----------
globalThis.__PUBLICA__ = false; const srv = new Map(); let corte = null;
class Cajon { m = new Map(); get length() { return this.m.size; } key(i) { return [...this.m.keys()][i] ?? null; } getItem(k) { return this.m.get(k) ?? null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } }
globalThis.StorageEvent ??= class extends Event { constructor(t, i) { super(t); this.key = i.key; } };
const oye = new EventTarget(); globalThis.addEventListener = (...a) => oye.addEventListener(...a); globalThis.dispatchEvent = e => oye.dispatchEvent(e); globalThis.location = {protocol: 'https:'}; globalThis.document = {hidden: false};
globalThis.fetch = async (u, {method = 'GET', body, headers} = {}) => { if (corte) return corte(method); if (method === 'PUT') { assert.equal(headers['X-Casilla'], '1'); srv.set(u, body); return new Response(null, {status: 204}); } return srv.has(u) ? new Response(srv.get(u)) : new Response('', {status: 404}); };
const aparato = async n => { const c = new Cajon(); globalThis.localStorage = c; const D = await import(`../src/app/estudio/datos.js`); return {c, D}; };
const S = await import('../src/app/estudio/servidor.js');
const usar = ({c, D}) => { globalThis.localStorage = c; D.usarAlmacen(c); };
test('dos aparatos acaban con el mismo progreso y el servidor guarda una copia al día', async () => {
  const A = await aparato(1), B = await aparato(2), R = (x, id, ok) => { usar(x); x.D.responder({id}, ok); };
  R(A, 'ita-e01/q1', true); assert.equal(await S.sincronizar(), false); assert.equal(S.marcha.est, 'bien'); assert.ok(srv.has('progreso/casilla.json')); assert.ok(!/ita-e01/.test(srv.get('progreso/casilla.json')), 'va comprimido');
  R(B, 'ita-e01/q2', false); assert.equal(await S.sincronizar(), true); assert.deepEqual(Object.keys(B.D.d().q).sort(), ['ita-e01/q1', 'ita-e01/q2']);
  usar(A); assert.equal(await S.sincronizar(), true); assert.equal(Object.keys(A.D.d().q).length, 2); assert.equal(await S.sincronizar(), false);
  R(A, 'ita-e01/q1', true); await S.sincronizar(); R(B, 'ita-e01/q1', false); await S.sincronizar(); usar(A); await S.sincronizar(); assert.equal(A.D.d().q['ita-e01/q1'].n, 3); assert.equal(A.D.d().dias[A.D.dia()].ita.q, 3); // la primera unión no tiene base: se queda con el mayor, no suma
  assert.equal([...srv.keys()].filter(k => /copia-\d/.test(k)).length, 1); assert.equal((await S.copias()).length, 1);
  // El servidor pierde la última subida de A (otro escribió a la vez): no se borra nada.
  const viejo = srv.get('progreso/casilla.json'); R(A, 'ita-e01/q9', true); await S.sincronizar(); srv.set('progreso/casilla.json', viejo); await S.sincronizar(); assert.ok(A.D.d().q['ita-e01/q9']); usar(B); await S.sincronizar(); assert.ok(B.D.d().q['ita-e01/q9']);
  // Borrar en uno borra en los dos.
  usar(A); A.D.borrarTodo(); S.mandar(); await S.sincronizar(); usar(B); await S.sincronizar(); assert.equal(Object.keys(B.D.d().q).length, 0);
  assert.ok(!A.D.exportarTodo().includes('casilla.sinc'));
});
test('un fichero estropeado o manipulado no rompe la app ni mete etiquetas', async () => {
  const A = await aparato(3); usar(A); A.D.responder({id: 'ita-e02/q1'}, true);
  srv.set('progreso/casilla.json', '{roto'); await S.sincronizar(); assert.equal(S.marcha.est, 'bien');
  srv.set('progreso/casilla.json', JSON.stringify({formato: 'casilla-servidor', academia: {v: 3, err: {'ita-e02/q1': '<img src=x onerror=alert(1)>'}, q: 7, '__proto__': {p: 1}}, otras: {'calculo-tema': 'dark', 'otra': 'x'}, vez: {}})); await S.sincronizar();
  assert.ok(!JSON.stringify(A.D.d()).includes('<img')); assert.ok(A.D.d().q['ita-e02/q1']); assert.equal(A.c.getItem('otra'), null); assert.equal(A.c.getItem('calculo-tema'), null);
});
test('sin sesión, sin servidor o sin soporte se sigue guardando aquí y se dice', async () => {
  const A = await aparato(4); usar(A); A.D.responder({id: 'ita-e02/q1'}, true);
  corte = () => ({type: 'opaqueredirect', status: 0}); await S.sincronizar(); assert.equal(S.marcha.est, 'sesion');
  corte = () => { throw new TypeError('red'); }; await S.sincronizar(); assert.equal(S.marcha.est, 'error');
  corte = m => new Response('', {status: m === 'GET' ? 404 : 405}); await S.sincronizar(); assert.equal(S.marcha.est, 'nada'); corte = null;
  assert.ok(A.D.d().q['ita-e02/q1']);
});
