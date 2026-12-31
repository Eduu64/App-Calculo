import {test} from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {FAMILIAS, crearProblema, leerNumero, acierta, cif} from '../src/generators/problemas.js';
const num = (e, i) => Number([...e.matchAll(/-?\d+(?:\{,\}\d+|,\d+)?/g)][i][0].replace('{,}', '.').replace(',', '.'));
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) <= 2e-3 * (1 + Math.abs(b)), `${m}: ${a} y ${b}`);

test('los problemas de varios apartados se generan bien y su LaTeX es válido', () => {
  for (const k in FAMILIAS) {
    const vistos = new Set();
    for (let s = 1; s <= 80; s++) {
      const p = crearProblema(k, s * 7919), txt = [p.e, ...p.partes.flatMap(x => [x.q, x.s])]; vistos.add(p.e);
      assert.deepEqual(crearProblema(k, s * 7919), p);
      assert.ok(p.partes.length >= 3 && p.partes.some(x => x.v !== undefined), k);
      for (const x of p.partes) if (x.v !== undefined) assert.ok(Number.isFinite(x.v), k + x.q);
      for (const t of txt) {
        assert.doesNotMatch(t, /NaN|undefined|Infinity|\+-|--|(?<![\d,}])1x/, `${k}: ${t}`);
        const f = t.split('$'); assert.ok(f.length % 2, t); f.filter((_, i) => i % 2).forEach(z => assert.doesNotThrow(() => katex.renderToString(z, {throwOnError: true, strict: 'ignore'}), `${k}: ${z}`));
      }
    }
    assert.ok(vistos.size >= 12, `${k}: solo ${vistos.size} enunciados`);
  }
});
// Se vuelve a resolver cada tipo por un camino distinto, leyendo los datos del enunciado.
test('los resultados coinciden con un cálculo independiente', () => {
  for (let s = 1; s <= 25; s++) {
    let p = crearProblema('deposito', s), h = num(p.e, 0), D = num(p.e, 1) / 100;
    const v = p.partes[1].v; cerca(101000 + 1000 * 9.81 * h, 101000 + .5 * 1000 * v * v, 'Bernoulli'); cerca(p.partes[2].v / 1000, Math.PI * D * D / 4 * v, 'caudal');
    p = crearProblema('choque', s); const [m1, u, m2] = [0, 1, 2].map(i => num(p.e, i)), [a, b, per] = p.partes.map(x => x.v);
    cerca(m1 * u, m1 * a + m2 * b, 'momento'); cerca(per, (1 - (m1 * a * a + m2 * b * b) / (m1 * u * u)) * 100, 'energía');
    p = crearProblema('ciclo', s); const w12 = p.partes[1].v, q = p.partes[2].v, [T1, T2] = p.e.match(/de (\d+) a (\d+) K/).slice(1).map(Number), n = p.e.startsWith('Dos') ? 2 : 1;
    cerca(p.partes[3].v, w12 + q + n * 8.314 * (T1 - T2), 'trabajo neto por suma de trabajos'); assert.ok(p.partes[4].v > 0 && p.partes[4].v < (1 - T1 / T2) * 100);
    p = crearProblema('edo', s); const z = p.partes[0].s.match(/\((\d+)\+(\d*)x\)/), A = +z[1], C = +(z[2] || 1), kk = p.partes[0].s.match(/doble \$-(\d)/)[1], f = x => Math.exp(-kk * x) * (A + C * x);
    cerca(simpson(f, 0, 40, 8000), p.partes[3].v, 'área'); assert.ok(f(p.partes[2].v) >= f(p.partes[2].v + .01) && f(p.partes[2].v) >= f(p.partes[2].v - .01));
    p = crearProblema('polares', s); const c = p.e.match(/z=(\d*)\(/)[1] || 1, r = Math.sqrt(p.e.match(/y\^2=(\d+)/)[1]);
    cerca(simpson(t => 2 * t * Math.sqrt(1 + 4 * c * c * t * t), 0, r), p.partes[2].v, 'superficie');
    p = crearProblema('tangentes', s); const m = p.e.match(/y=(\d+)x-(\d*)x/), aa = +(m[2] || 1), nn = m[1] / aa, y = x => aa * x * (nn - x);
    cerca(simpson(y, 0, nn), p.partes[0].v, 'área'); cerca(2 * simpson(x => aa * nn * x - y(x), 0, nn / 2), p.partes[2].v, 'tangentes'); cerca(simpson(x => y(x) ** 2, 0, nn), p.partes[3].v, 'volumen');
    p = crearProblema('parametro', s); const [P0] = p.e.match(/ay=(-?\d+)/).slice(1).map(Number), ry = p.partes[1].v, rx = p.partes[2].v; cerca(rx - 2 * ry, P0, 'primera ecuación'); assert.ok(Math.abs(Math.abs(p.partes[4].v) - 1) > 1e-9, 'el valor pedido no puede ser ±1');
    p = crearProblema('dielectrico', s); assert.ok(p.partes[3].v > p.partes[2].v); const R = num(p.e, 0) / 100; cerca(p.partes[2].v, p.partes[1].v * 4 * R, 'V(R)=E(R)·R');
    p = crearProblema('condensador', s); const [ra, rb] = [num(p.e, 0) / 100, num(p.e, 1) / 100], V = num(p.e, 2); cerca(simpson(x => p.partes[3].v * ra * ra / x / x, ra, rb), V, 'tensión');
    p = crearProblema('giratoria', s); const Rg = num(p.e, 0) / 100, th = p.partes[0].v * Math.PI / 180, vv = p.partes[1].v; cerca(Math.tan(th), vv * vv / (Rg * Math.sin(th) * 9.81), 'tan = v²/rg');
    p = crearProblema('matriz', s); const M = p.e.match(/pmatrix\}(-?\d+)&(-?\d+)\\\\(-?\d+)&(-?\d+)/).slice(1).map(Number), l = p.partes[3].v; cerca((M[0] - l) * (M[3] - l) - M[1] * M[2] + 1, 1, 'autovalor');
  }
});
test('la respuesta admite coma, fracción y redondeo', () => {
  assert.equal(leerNumero('3,5'), 3.5); assert.equal(leerNumero('-5/4'), -1.25); assert.equal(leerNumero('1.2e3'), 1200); assert.equal(leerNumero('hola'), null);
  assert.ok(acierta(17.2, 17.155)); assert.ok(!acierta(16.5, 17.155)); assert.equal(cif(1715517), '1{,}716\\cdot10^{6}'); assert.equal(cif(-126.14), '-126{,}1');
});
test('los problemas de exámenes reales no llevan «<» que rompa el HTML', async t => {
  const {existsSync, readFileSync} = await import('node:fs'), f = 'contenido/extras/problemas-ing.json'; if (!existsSync(f)) return t.skip('sin contenido privado');
  for (const p of JSON.parse(readFileSync(f, 'utf8'))) for (const x of [p.e, ...p.st, p.sol, p.tr]) assert.doesNotMatch(x, /<(?!\/?b>)[a-zA-Z]/, `${p.id}: ${x}`);
});
