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
// Las familias nuevas, comprobadas sin sus fórmulas: integrando el movimiento, con conservación o sumando series.
test('los problemas añadidos coinciden con un cálculo independiente', () => {
  const G = 9.81, gr = Math.PI / 180, dec = s => +s.replace('{,}', '.');
  const euler = (f, y, T, n = 20000) => { const h = T / n; let t = 0; for (let i = 0; i < n; i++) { const a = f(t, y), m = y.map((x, j) => x + h / 2 * a[j]), b = f(t + h / 2, m); y = y.map((x, j) => x + h * b[j]); t += h; } return y; };
  for (let s = 1; s <= 12; s++) {
    let p = crearProblema('tiro', s), [h, v, A] = [0, 1, 2].map(i => num(p.e, i)), T = p.partes[1].v, y = euler((t, [, , a, b]) => [a, b, 0, -G], [0, h, v * Math.cos(A * gr), v * Math.sin(A * gr)], T);
    assert.ok(Math.abs(y[1]) < .02, 'toca el suelo'); cerca(p.partes[2].v, y[0], 'alcance'); cerca(p.partes[3].v, Math.hypot(y[2], y[3]), 'velocidad final');
    p = crearProblema('sistema', s); const M = p.e.match(/pmatrix\}(-?\d+)&(-?\d+)\\\\(-?\d+)&(-?\d+)/).slice(1).map(Number), X = p.e.match(/X\(0\)=\((-?\d+),(-?\d+)\)/).slice(1).map(Number);
    cerca(p.partes[3].v, euler((t, [a, b]) => [M[0] * a + M[1] * b, M[2] * a + M[3] * b], X, .5)[0], 'sistema');
    p = crearProblema('mezcla', s); const [V, m0, Q] = [0, 1, 2].map(i => num(p.e, i)), c = dec(p.e.match(/con \$([\d{},]+)\$/)[1]), t = +p.partes[2].q.match(/\d+/)[0];
    cerca(p.partes[2].v, euler((_, [m]) => [Q * c - Q * m / V], [m0], t)[0], 'sal');
    p = crearProblema('poleas', s); const [m, B, mu, W] = [+p.e.match(/de (\d+) kg está/)[1], +p.e.match(/de (\d+)°/)[1], dec(p.e.match(/mu=([\d{},]+)\$/)[1]), +p.e.match(/otro de (\d+) kg/)[1]], a = p.partes[1].v;
    cerca(p.partes[2].v - m * G * Math.sin(B * gr) - mu * m * G * Math.cos(B * gr), m * a, 'bloque del plano');
    p = crearProblema('balistico', s); const [g, vb, Mb, L] = [0, 1, 2, 3].map(i => num(p.e, i)), vv = p.partes[0].v, H = p.partes[1].v / 100; cerca(g / 1000 * vb, (g / 1000 + Mb) * vv, 'momento'); cerca(L * (1 - Math.cos(p.partes[2].v * gr)), H, 'altura'); cerca(100 * (1 - (g / 1000 + Mb) * vv * vv / (g / 1000 * vb * vb)), p.partes[3].v, 'energía perdida');
    p = crearProblema('satelite', s); const d = 6.37e6 + +p.e.match(/a (\d+) km/)[1] * 1e3; cerca(p.partes[0].v ** 2 / d, p.partes[2].v, 'centrípeta = gravedad'); cerca((p.partes[1].v * 60) ** 2 / d ** 3, 4 * Math.PI ** 2 / (G * 6.37e6 ** 2), 'Kepler');
    p = crearProblema('rodadura', s); const k = /esfera/.test(p.e) ? .4 : /cilindro/.test(p.e) ? .5 : 1, mm = +p.e.match(/de (\d+) kg/)[1], an = +p.e.match(/de (\d+)°/)[1], l = +p.e.match(/y (\d+) m/)[1]; cerca(.5 * (1 + k) * p.partes[1].v ** 2, G * l * Math.sin(an * gr), 'energía'); cerca(mm * G * Math.sin(an * gr) - p.partes[2].v, mm * p.partes[0].v, 'Newton');
    p = crearProblema('rlc', s); const [VV] = [+p.e.match(/de (\d+) V/)[1]], I = p.partes[1].v; cerca(VV * I * p.partes[2].v, p.partes[3].v, 'potencia'); const LL = +p.e.match(/L=(\d+)/)[1] / 1e3, C = +p.e.match(/C=(\d+)/)[1] / 1e6, w = 2 * Math.PI * p.partes[4].v; cerca(w * LL, 1 / w / C, 'resonancia'); cerca(VV, I * Math.hypot(+p.e.match(/R=(\d+)/)[1], 100 * Math.PI * LL - 1 / (100 * Math.PI * C)), 'tensión');
    p = crearProblema('varilla', s); cerca(p.partes[2].v * +p.e.match(/a (\d+) m\/s/)[1], p.partes[3].v, 'potencia mecánica = eléctrica'); cerca(p.partes[0].v * p.partes[1].v, p.partes[3].v, 'VI');
    p = crearProblema('rendijas', s); const lam = num(p.e, 0) * 1e-9, sep = dec(p.e.match(/\$([\d{},]+)\$ mm/)[1]) / 1e3, D = +p.e.match(/a (\d+) m\./)[1], x = p.partes[1].v / 1e3, n = +p.partes[1].q.match(/\d+/)[0]; cerca(Math.hypot(D, x + sep / 2) - Math.hypot(D, x - sep / 2), n * lam, 'camino');
    p = crearProblema('calor', s); const [mh, T0, Ma, Ti] = [+p.e.match(/echan (\d+)/)[1], +p.e.match(/a \$(-\d+)/)[1], +p.e.match(/en (\d+) g/)[1], +p.e.match(/a (\d+) °C/)[1]], f = p.partes[2].v; cerca(Ma * 4.18 * (Ti - f), mh * (2.1 * -T0 + 334 + 4.18 * f), 'balance'); cerca(p.partes[3].v, simpson(z => Ma * 4.18 / z, Ti + 273.15, f + 273.15), 'entropía');
    p = crearProblema('fourier', s); const Am = +p.e.match(/f\(x\)=(\d+)/)[1], La = +p.e.match(/lt (\d+)\$/)[1]; cerca(2 / La * simpson(z => Am * Math.sin(Math.PI * z / La), 0, La), p.partes[1].v, 'b1');
    p = crearProblema('planos', s); const P = p.e.match(/P=\(([^)]+)\)/)[1].split(',').map(Number), nn = ['x', 'y', 'z'].map(z => { const q = p.e.split('plano')[1].match(new RegExp(`(\\d*)${z}`))[1]; return q ? +q : 1; }), dd = +p.e.match(/=(-?\d+)\$\./)[1], u = (p.partes[1].v - P[0]) / nn[0], R = P.map((z, i) => z + u * nn[i]); cerca(R.reduce((q, z, i) => q + z * nn[i], 0), dd, 'la proyección está en el plano'); cerca(Math.hypot(...R.map((z, i) => z - P[i])), p.partes[0].v, 'distancia');
    p = crearProblema('potencial', s); const pa = p.e.match(/F=\((\d+)xy\+(\d+),\\ (\d*)x\^2([+-]\d+)y/), [ex, ey] = p.partes[2].q.match(/\((\d+),(\d+)\)/).slice(1).map(Number); cerca(simpson(z => (pa[1] * z * ex * z * ey + +pa[2]) * ex + ((+pa[3] || 1) * z * z * ex * ex + +pa[4] * z * ey) * ey, 0, 1), p.partes[2].v, 'trabajo');
  }
});
