// Aritmética exacta y formato de los ejercicios tipo examen.
// Cada respuesta es un valor con su LaTeX (`tex`) y su equivalente numérico
// (`v` número o lista, `f` función), de modo que las opciones se comparan por valor.

export class Descarta extends Error {}
export const descarta = () => { throw new Descarta('parámetros descartados'); };

export const mcd = (a, b) => b ? mcd(b, a % b) : Math.abs(a);
export const fact = n => n < 2 ? 1 : n * fact(n - 1);
export function fr(n, d = 1) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || !d) throw new Error(`Fracción no exacta: ${n}/${d}`);
  const g = mcd(n, d) * Math.sign(d);
  return [n / g || 0, d / g];
}

// Suma de términos racional · e^k · √r · π^p · ln(m).
export class X {
  constructor(ts) {
    const m = new Map();
    for (const t of ts) {
      const k = JSON.stringify([t.e, t.r, t.p, t.l]), a = m.get(k);
      m.set(k, a ? {...t, c: fr(a.c[0] * t.c[1] + t.c[0] * a.c[1], a.c[1] * t.c[1])} : t);
    }
    this.t = [...m.values()].filter(t => t.c[0]);
  }
  mas(y) { return new X([...this.t, ...X.de(y).t]); }
  neg() { return this.por(-1); }
  menos(y) { return this.mas(X.de(y).neg()); }
  por(y, d = 1) {
    const b = typeof y === 'number' ? X.de([y, d]) : X.de(y);
    return new X(this.t.flatMap(s => b.t.map(t => {
      if (s.l && t.l) throw new Error('Producto de logaritmos');
      return mono(s.c[0] * t.c[0], s.c[1] * t.c[1], {e: fr(s.e[0] * t.e[1] + t.e[0] * s.e[1], s.e[1] * t.e[1]), r: s.r * t.r, pi: s.p + t.p, ln: s.l ?? t.l});
    }).flatMap(x => x.t)));
  }
  entre(d) { return this.por(1, d); }
  get v() { return this.t.reduce((s, t) => s + t.c[0] / t.c[1] * Math.exp(t.e[0] / t.e[1]) * Math.sqrt(t.r) * Math.PI ** t.p * (t.l ? Math.log(t.l[0] / t.l[1]) : 1), 0); }
  get tex() {
    if (!this.t.length) return '0';
    // Si el primero es negativo y hay alguno positivo, empieza por el positivo.
    const ts = this.t.slice(), i = ts.findIndex(t => t.c[0] > 0);
    if (i > 0) ts.unshift(...ts.splice(i, 1));
    return ts.map((t, k) => (t.c[0] < 0 ? '-' : k ? '+' : '') + termino(t)).join('');
  }
  static de(a) { return a instanceof X ? a : Array.isArray(a) ? mono(a[0], a[1]) : mono(a, 1); }
}
const exponente = ([n, d]) => d === 1 ? String(n) : `${n}/${d}`;
const eTex = e => e[0] === e[1] ? 'e' : `e^{${exponente(e)}}`;
const piTex = p => p === 1 ? '\\pi' : `\\pi^{${p}}`;
function termino({c, e, r, p, l}) {
  const n = Math.abs(c[0]), arriba = (r > 1 ? `\\sqrt{${r}}` : '') + (p > 0 ? piTex(p) : '') + (e[0] > 0 ? eTex(e) : '');
  const abajo = (c[1] > 1 ? c[1] : '') + (p < 0 ? piTex(-p) : '') + (e[0] < 0 ? eTex([-e[0], e[1]]) : '');
  const ln = l ? '\\ln ' + (l[1] === 1 ? l[0] : `\\frac{${l[0]}}{${l[1]}}`) : '';
  const num = (n === 1 && (arriba || (ln && !abajo)) ? '' : n) + arriba;
  return (abajo ? `\\frac{${num}}{${abajo}}` : num) + ln;
}
export function mono(n, d = 1, {e = [0, 1], r = 1, pi = 0, ln = null} = {}) {
  let c = fr(n, d), rad = r;
  if (typeof e === 'number') e = [e, 1];
  for (let k = 2; k * k <= rad; k++) while (rad % (k * k) === 0) { rad /= k * k; c = fr(c[0] * k, c[1]); }
  let l = ln === null ? null : fr(...(Array.isArray(ln) ? ln : [ln, 1]));
  if (l) {
    if (l[0] <= 0) throw new Error('Logaritmo de un número no positivo');
    if (l[0] === l[1]) return new X([]);
    if (l[0] < l[1]) { l = [l[1], l[0]]; c = fr(-c[0], c[1]); }
    for (let k = 6; k > 1; k--) {
      const a = Math.round(l[0] ** (1 / k)), b = Math.round(l[1] ** (1 / k));
      if (a ** k === l[0] && b ** k === l[1]) { l = [a, b]; c = fr(c[0] * k, c[1]); break; }
    }
  }
  return new X([{c, e: fr(...e), r: rad, p: pi, l}]);
}
export const Q = (n, d = 1) => X.de([n, d]);
export const PI = (n = 1, d = 1, p = 1) => mono(n, d, {pi: p});
export const RA = (r, n = 1, d = 1) => mono(n, d, {r});
export const EX = (e, n = 1, d = 1) => mono(n, d, {e});
export const LN = (m, n = 1, d = 1) => mono(n, d, {ln: m});
export const tx = a => X.de(a).tex;
export const par = a => { const s = typeof a === 'string' ? a : tx(a); return s.startsWith('-') ? `(${s})` : s; };

// Combinación lineal legible: lin([[3,'x'],[-1,'y'],[2,'']]) → 3x-y+2
export function lin(ts) {
  let out = '';
  for (const [k, s = ''] of ts) {
    const c = X.de(k);
    if (!c.t.length) continue;
    let neg = c.t.length === 1 && c.t[0].c[0] < 0, a = neg ? c.neg() : c, t = a.tex;
    // Entero por fracción de numerador 1: 3·(1/u) se escribe 3/u.
    if (s.startsWith('\\frac{1}{') && /^\d+$/.test(t)) t = `\\frac{${t}}` + s.slice(8);
    else if (s) t = t === '1' ? s : (a.t.length > 1 ? `\\left(${t}\\right)` : t) + (/^(\d|\\cdot)/.test(s) ? '\\cdot ' : '') + s;
    out += (neg ? '-' : out && !t.startsWith('-') ? '+' : '') + t;
  }
  return out || '0';
}
export const pot = (b, n) => n === 0 ? '1' : n === 1 ? b : `${b}^{${n}}`;
// Polinomio con coeficientes de mayor a menor grado.
export const poli = (cs, x = 'x') => lin(cs.map((c, i) => [c, i === cs.length - 1 ? '' : pot(x, cs.length - 1 - i)]));
export const horner = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
export const ex = (k, x = 'x') => k === 0 ? '1' : `e^{${lin([[k, x]])}}`;
export const fun = (n, k, x = 'x') => k < 0 ? `\\${n}(${lin([[k, x]])})` : `\\${n} ${k === 1 ? x : lin([[k, x]])}`;
export const mat = A => `\\begin{pmatrix}${A.map(f => f.map(c => typeof c === 'string' ? c : tx(c)).join('&')).join('\\\\')}\\end{pmatrix}`;
export const vmat = A => mat(A).replaceAll('pmatrix', 'vmatrix');
export const col = v => mat(v.map(c => [c]));
export const sistema = filas => `\\begin{cases}${filas.join('\\\\')}\\end{cases}`;
export const dec = (x, n = 2) => String(+x.toFixed(n)).replace('.', '{,}');

// Valores de respuesta.
export const R = (tex, v) => ({tex, v});
export const Tx = txt => ({txt});
export const Fn = (tex, f) => ({tex, f});
export const Pr = (tex, F) => ({tex: tex + '+C', f: F, prim: true});
export const Pt = (...c) => ({tex: c.some(a => /frac/.test(tx(a))) ? `\\left(${c.map(tx).join(',\\,')}\\right)` : `(${c.map(tx).join(',')})`, v: c.map(a => X.de(a).v)});
export const Se = (cs, x = '') => { // conjunto de valores
  const o = cs.map(a => X.de(a)).sort((a, b) => a.v - b.v).filter((a, i, l) => !i || a.v !== l[i - 1].v);
  return {tex: o.map(a => (x ? x + '=' : '') + a.tex).join('\\ \\text{y}\\ ').replace(/\\ \\text\{y\}\\ (?=.*\\ \\text\{y\})/g, ',\\ '), v: o.map(a => a.v)};
};
export const Cx = (a, b) => {
  const re = X.de(a), im = X.de(b), k = im.t.length === 1 ? im.t[0] : null;
  let s = !im.t.length ? '' : k && k.c[1] > 1 && !k.l ? (k.c[0] < 0 ? '-' : '') + im.por(k.c[0] < 0 ? -1 : 1).tex + 'i' : lin([[im, 'i']]);
  return {tex: !re.t.length ? s || '0' : re.tex + (s && !s.startsWith('-') ? '+' : '') + s, v: [re.v, im.v]};
};
export const Ma = A => { // matriz, sacando denominador común
  const B = A.map(f => f.map(c => X.de(c))), v = B.flat().map(c => c.v);
  const rac = B.flat().every(c => c.t.every(t => t.r === 1 && !t.p && !t.l && !t.e[0]));
  let d = 1;
  if (rac) for (const c of B.flat()) for (const t of c.t) d = d * t.c[1] / mcd(d, t.c[1]);
  return {tex: (d > 1 ? `\\frac{1}{${d}}` : '') + mat(B.map(f => f.map(c => c.por(d)))), v};
};

export const recta = (m, n) => ({tex: `y=${lin([[m, 'x'], [n]])}`, v: [X.de(m).v, X.de(n).v]});
export const INF = R('+\\infty'), MINF = R('-\\infty');

// Álgebra matricial numérica para las comprobaciones.
export const mul = (A, B) => A.map(f => B[0].map((_, j) => f.reduce((s, a, k) => s + a * B[k][j], 0)));
export const tr = A => A[0].map((_, j) => A.map(f => f[j]));
export const det = A => A.length === 1 ? A[0][0] : A[0].reduce((s, a, j) => a ? s + (j % 2 ? -a : a) * det(A.slice(1).map(f => f.filter((_, k) => k !== j))) : s, 0);
export const adj = A => A.map((_, i) => A.map((_, j) => ((i + j) % 2 ? -1 : 1) * (A.length === 1 ? 1 : det(A.filter((_, k) => k !== i).map(f => f.filter((_, k) => k !== j))))));
export const id = n => Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => +(i === j)));
export function rango(A) {
  const M = A.map(f => f.slice()); let r = 0;
  for (let j = 0; j < M[0].length && r < M.length; j++) {
    const p = M.findIndex((f, i) => i >= r && Math.abs(f[j]) > 1e-9);
    if (p < 0) continue;
    [M[r], M[p]] = [M[p], M[r]];
    for (let i = r + 1; i < M.length; i++) { const k = M[i][j] / M[r][j]; M[i] = M[i].map((a, c) => a - k * M[r][c]); }
    r++;
  }
  return r;
}
export const dot = (u, v) => u.reduce((s, a, i) => s + a * v[i], 0);
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Análisis numérico para las comprobaciones.
export const cerca = (a, b, t = 1e-6) => Array.isArray(a)
  ? Array.isArray(b) && a.length === b.length && a.every((x, i) => cerca(x, b[i], t))
  : Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= t * (1 + Math.max(Math.abs(a), Math.abs(b)));
export const der = (f, x, h = 1e-3) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
export const der2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
// Doble exponencial: admite singularidades en los extremos y b = Infinity.
export function integral(f, a, b) {
  const h = 1 / 16, H = Math.PI / 2; let s = 0;
  for (let k = -72; k <= 72; k++) {
    const t = k * h, u = H * Math.sinh(t); let x, w;
    if (b === Infinity) { x = a + Math.exp(u); w = Math.exp(u) * H * Math.cosh(t); }
    else { x = (a + b) / 2 + (b - a) / 2 * Math.tanh(u); w = (b - a) / 2 * H * Math.cosh(t) / Math.cosh(u) ** 2; if (x <= a || x >= b) continue; }
    const y = f(x) * w;
    if (Number.isFinite(y)) s += y;
  }
  return s * h;
}
const NG = [[.1488743389816312, .2955242247147529], [.4333953941292472, .2692667193099963], [.6794095682990244, .219086362515982], [.8650633666889845, .1494513491505806], [.9739065285171717, .0666713443086881]];
export function gl(f, a, b) { // Gauss-Legendre de 10 puntos
  const c = (a + b) / 2, h = (b - a) / 2;
  return h * NG.reduce((s, [x, w]) => s + w * (f(c + h * x) + f(c - h * x)), 0);
}
export const derivaA = (F, f, d) => [.13, .37, .61, .88].every(t => { const x = d[0] + t * (d[1] - d[0]); return cerca(der(F, x, 1e-3 * Math.min(1, d[1] - d[0])), f(x), 1e-5); });
// Integra y' = f(t,y) por Runge-Kutta: comprueba soluciones de EDO sin usar su fórmula.
export function rk(f, t0, y0, t1, n = 200) {
  const esc = !Array.isArray(y0), g = esc ? (t, y) => [f(t, y[0])] : f, h = (t1 - t0) / n;
  let y = esc ? [y0] : y0.slice(), t = t0; const s = (a, b, k) => a.map((x, i) => x + k * b[i]);
  for (let i = 0; i < n; i++, t += h) {
    const a = g(t, y), b = g(t + h / 2, s(y, a, h / 2)), c = g(t + h / 2, s(y, b, h / 2)), d = g(t + h, s(y, c, h));
    y = y.map((x, j) => x + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j]));
  }
  return esc ? y[0] : y;
}

export const nz = (r, a, b) => { for (;;) { const k = r.int(a, b); if (k) return k; } };
export const sg = r => r.pick([1, -1]);
export const distintos = (r, n, a, b, sin = []) => { const s = new Set(); while (s.size < n) { const k = r.int(a, b); if (!sin.includes(k)) s.add(k); } return [...s]; };

const aValor = a => a instanceof X || typeof a === 'number' || (Array.isArray(a) && a.length === 2 && a.every(Number.isInteger)) ? {tex: tx(a), v: X.de(a).v} : a;
const PUNTOS = [.07, .23, .41, .58, .76, .93];
export function igual(a, b, dom = [.2, 1.1]) {
  if (a.txt !== undefined || b.txt !== undefined) return a.txt === b.txt;
  if (a.f && b.f) {
    const xs = PUNTOS.map(t => dom[0] + t * (dom[1] - dom[0])), A = xs.map(a.f), B = xs.map(b.f);
    const c = a.prim ? [A[0], B[0]] : [0, 0];
    return a.prim ? xs.every((_, i) => cerca(A[i] - c[0], B[i] - c[1], 1e-6)) : cerca(A, B, 1e-6);
  }
  if (a.tex === b.tex) return true;
  // Un 0,5 % de margen: dos opciones que se confunden al redondear cuentan como iguales.
  return a.v !== undefined && b.v !== undefined && Array.isArray(a.v) === Array.isArray(b.v) && cerca(a.v, b.v, Array.isArray(a.v) ? 1e-6 : 5e-3);
}

// Construye el ejercicio. q: frase, p: fórmula, ok: respuesta, mal: [valor, motivo][],
// s: [título, explicación][], i: cómo reconocerlo, m: minutos, c: comprobación, d: dominio.
export function ej({q, p, ok, mal, s, i, m, c, d}) {
  const bien = aValor(ok), malas = [];
  for (const [valor, motivo] of mal) {
    const v = aValor(valor);
    if (malas.length < 3 && !igual(bien, v, d) && !malas.some(o => igual(o.v, v, d) || (o.v.tex ?? o.v.txt) === (v.tex ?? v.txt)) && (v.tex ?? v.txt) !== (bien.tex ?? bien.txt)) malas.push({v, motivo});
  }
  if (malas.length < 3) descarta();
  const cara = v => v.txt !== undefined ? {text: v.txt} : {math: v.tex};
  return {
    kind: 'examen', texto: q, prompt: p, solution: bien.tex ?? bien.txt, idea: i, minutos: m,
    options: [{...cara(bien), correct: true}, ...malas.map(o => ({...cara(o.v), correct: false, motivo: o.motivo}))],
    steps: [...s.map(([t, x]) => ({t, x})), {t: 'Resultado', x: bien.txt ?? `La respuesta es $${bien.tex}$.`}],
    check: c
  };
}
