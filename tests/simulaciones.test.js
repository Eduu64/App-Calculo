import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {SIMULACIONES} from '../tools/contenido/simulaciones.mjs';
const r = await build({entryPoints: ['src/app/estudio/simulaciones.js'], bundle: true, format: 'esm', write: false});
const {SIM, inicial} = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const cerca = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} no es ${b}`);
const M = (k, p, t = 0) => SIM[k].mide({...inicial(SIM[k]), ...p}, t);

test('la lista del compilador coincide con las simulaciones que existen', () => assert.deepEqual([...SIMULACIONES].sort(), Object.keys(SIM).sort()));
test('las lecturas físicas son correctas', () => {
  cerca(M('proyectil', {v: 20, a: 45, h: 0, g: 9.8}).Alcance[0], 400 / 9.8);
  cerca(M('plano-inclinado', {a: 30, mu: 0}).Aceleración[0], 4.9); assert.equal(M('plano-inclinado', {a: 10, mu: .5}).Aceleración[0], 0);
  cerca(M('muelle', {m: 1, k: 100, b: 0}).Periodo[0], .628318);
  const m = M('muelle', {m: 1, k: 100, b: 0, A: .2}, 1.234); cerca(m['Energía cinética'][0] + m['Energía elástica'][0], 2, 1e-3);
  cerca(M('pendulo', {l: 1, a: 60})['Periodo real'][0], 2.00709 * 1.0732, 2e-3);
  cerca(M('choque', {e: 1})['Energía perdida'][0], 0, 1e-9);
  cerca(M('orbita', {v: 1}, 1).Distancia[0], 1, 2e-3); cerca(M('orbita', {v: 1.2}, 1 / (2 - 1.44) ** 1.5).Distancia[0], 1, 1e-2);
  const g = M('gas-ideal', {pr: 3, x: 2}, 3); cerca(g.Calor[0], 0, 1e-6); cerca(g.Temperatura[0], 300 * 2 ** -.4);
  cerca(M('rlc', {R: 40, L: 200, C: 30, F: 64.97, V: 230})['Intensidad eficaz'][0], 5.75, 1e-3);
  cerca(M('lorentz', {v: 5, B: .08}).Radio[0], 6.527, 1e-3);
  cerca(M('riemann', {fn: 0, b: 2, n: 60, m: 2})['Suma de los rectángulos'][0], 8 / 3, 1e-3);
  cerca(M('newton', {fn: 0, x0: 3.5, n: 6})['x₆'][0], Math.SQRT2, 1e-9);
  cerca(M('taylor', {fn: 1, n: 11, x: 1}).Error[0], 0, 1e-8); cerca(M('fourier', {fn: 2, n: 40})['Error cuadrático medio'][0], 0, 1e-5);
});
test('todas dibujan en los extremos de sus controles sin fallar', () => {
  const c = new Proxy({}, {get: () => () => {}, set: () => true}); let malos = 0;
  const vig = new Proxy({}, {get: (_, k) => (...a) => { for (const x of a.flat(3)) if (typeof x === 'number' && !Number.isFinite(x)) malos++; return k === 'ejes' ? {X: v => v, Y: v => v, curva: () => {}} : undefined; }});
  for (const [k, s] of Object.entries(SIM)) for (const f of [0, .5, 1]) for (const t of [0, .5, 1]) {
    const p = Object.fromEntries(s.p.map(x => [x[0], Array.isArray(x[2]) ? Math.round(f * (x[2].length - 1)) : x[2] + (x[3] - x[2]) * f]));
    const T = (typeof s.T === 'function' ? s.T(p) : s.T) * t; const q = new Proxy(vig, {get: (o, z) => z === 'c' ? c : o[z]});
    assert.doesNotThrow(() => { s.pinta(q, p, T); s.mide(p, T); }, k); assert.equal(malos, 0, `${k} ${f} ${t}`);
  }
});
