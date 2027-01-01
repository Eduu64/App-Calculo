import DATA from './data/banco.json';
import {INGLES} from './data/ingles.js';
import {GEN as BASE, pick} from './generadores.js';
import {NUMERICAS, numerica} from './estudio/numericas.js';
import {datos} from './store.js';

export {DATA};
// Etiqueta de Entrenar que corresponde a cada tema de Ingenieros.
const ETIQUETA = 'm15 m2 m1 m4 m3 m5 m6 m7 m8 m9 m9 m10 m12 m10 m13 m14 f-cin f-rel f-est f-din f-te f-sol f-grav f-flu f-cal f-ter f-ond f-ele f-mag f-em'.split(' ');
const GEN = [...BASE, ...NUMERICAS.map(([t], i) => [ETIQUETA[+t.slice(4) - 1], () => numerica(i, Math.floor(Math.random() * 2 ** 32))])];
// Nombre, prioridad y tema del temario al que pertenece cada etiqueta de pregunta.
export const TOP = {
  m9: ['EDO', 'A', 'm9'], m5: ['Integrales', 'A', 'm5'], m3: ['Funciones de una variable', 'A', 'm3'],
  m1: ['Matrices y determinantes', 'B', 'm1'], m2: ['Sistemas lineales', 'B', 'm2'], m4: ['Complejos y series', 'B', 'm4'], m11: ['Laplace y Fourier', 'B', 'm11'], m7: ['Integrales múltiples', 'B', 'm7'],
  m6: ['Varias variables', 'C', 'm6'], m8: ['Análisis vectorial', 'C', 'm8'], m10: ['Sistemas de EDO', 'C', 'm10'], m12: ['Métodos numéricos', 'C', 'm12'], m13: ['EDP', 'C', 'm13'], m14: ['Álgebra vectorial', 'C', 'm14'], m15: ['Espacios vectoriales', 'C', 'm15'],
  'f-cin': ['Cinemática', 'A', 'f-mec'], 'f-rel': ['Movimiento relativo', 'A', 'f-mec'], 'f-est': ['Estática', 'A', 'f-mec'], 'f-din': ['Dinámica', 'A', 'f-mec'], 'f-te': ['Trabajo y energía', 'A', 'f-mec'],
  'f-sol': ['Sólido rígido y choques', 'A', 'f-sol'], 'f-ele': ['Campo eléctrico y circuitos', 'A', 'f-ele'], 'f-ter': ['Termodinámica', 'A', 'f-ter'],
  'f-mag': ['Magnetismo e inducción', 'B', 'f-mag'], 'f-flu': ['Fluidos', 'B', 'f-flu'], 'f-ond': ['Ondas y MAS', 'B', 'f-ond'], 'f-grav': ['Gravitación', 'B', 'f-grav'],
  'f-cal': ['Calor y transmisión', 'C', 'f-cal'], 'f-em': ['Ondas EM y óptica', 'C', 'f-em'],
  'i-gram': ['Gramática y vocabulario', 'A', 'i'], 'i-read': ['Comprensión escrita', 'A', 'i']
};
export const area = t => t.startsWith('f-') ? 'fis' : t.startsWith('i-') ? 'ing' : 'mat';
export const AREAS = {mat: 'Matemáticas', fis: 'Física', ing: 'Inglés'};
export const PDF = {
  m9: '01-EDO', m5: '02-Integrales', m3: '03-Funciones', 'f-mec': '04-Mecanica', 'f-ele': '05-Campo-electrico', 'f-ter': '06-Termodinamica',
  'f-sol': '07-Solido-rigido-choques', m1: '08-Matrices-determinantes', m2: '09-Sistemas-lineales', m11: '10-Laplace-Fourier', m4: '11-Complejos-series',
  m7: '12-Integrales-multiples', 'f-mag': '13-Magnetismo-induccion', 'f-flu': '14-Fluidos', 'f-ond': '15-Ondas-MAS', 'f-grav': '16-Gravitacion'
};
const sinEtiqueta = s => typeof s === 'string' ? s.replace(/\$[^$]+\$/g, m => m.replace(/<(?=[a-zA-Z/])/g, '\\lt ')) : s;
for (const q of [...DATA.M, ...DATA.F]) { q.q = sinEtiqueta(q.q); q.o = q.o.map(sinEtiqueta); q.s = sinEtiqueta(q.s); }
export const BANCO = [...DATA.M, ...DATA.F, ...INGLES];
export const porId = new Map(BANCO.map(q => [q.id, q]));

// Filtro: 'all' | 'mat' | 'fis' | 'ing' | 'A' | 'B' | 'C' | 'tema:<id del temario>' | etiqueta exacta
export function encaja(t, f) {
  if (!f || f === 'all') return true;
  if (f in AREAS) return area(t) === f;
  if (f === 'A' || f === 'B' || f === 'C') return area(t) !== 'ing' && TOP[t]?.[1] === f;
  if (f.startsWith('tema:')) return TOP[t]?.[2] === f.slice(5);
  return t === f;
}

export function generada(f) {
  const pool = GEN.filter(g => encaja(g[0], f));
  if (!pool.length) return null;
  for (let i = 0; i < 12; i++) {
    const g = pick(pool), r = g[1]();
    if (new Set(r.o).size === 4) return {t: g[0], q: r.q, o: r.o, s: r.s, gen: true};
  }
  return null;
}

export function barajar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const preparar = q => ({...q, perm: barajar([0, 1, 2, 3])});

// Peso de cada etiqueta en el examen real (frecuencia en los tests analizados).
const MMAP = {T1: 'm1', T2: 'm2', T3: 'm3', T4: 'm4', T5: 'm5', T6: 'm6', T7: 'm7', T8: 'm8', T9: 'm9', T10: 'm10', T11: 'm11', T12: 'm12', T15: 'm15', EDP: 'm13'};
const FMAP = {CIN: 'f-cin', EST: 'f-est', DIN: 'f-din', TE: 'f-te', SR: 'f-sol', GRAV: 'f-grav', FLU: 'f-flu', CAL: 'f-cal', TER: 'f-ter', OND: 'f-ond', ELE: 'f-ele', MAG: 'f-mag', EM: 'f-em'};
export const PESO = (() => {
  const W = {}, S = DATA.S;
  const nM = Object.values(S.MT).reduce((a, b) => a + b, 0), nF = Object.values(S.FT).reduce((a, b) => a + b, 0);
  for (const [k, v] of Object.entries(S.MT)) W[MMAP[k]] = (W[MMAP[k]] || 0) + v / nM;
  for (const [k, v] of Object.entries(S.FT)) W[FMAP[k]] = (W[FMAP[k]] || 0) + v / nF;
  W['f-rel'] = .03; W.m14 = .01;
  W['i-read'] = .5; W['i-gram'] = .5;
  return W;
})();
export const FRECUENCIA = {mat: Object.entries(DATA.S.MT).map(([k, v]) => [MMAP[k], v]), fis: Object.entries(DATA.S.FT).map(([k, v]) => [FMAP[k], v])};

// Puntos débiles: acierto bajo ponderado por la prioridad del tema.
const PRIO = {A: 3, B: 2, C: 1};
export function debiles() {
  const d = datos().temas;
  return Object.entries(d).filter(([t, r]) => r.n >= 3 && TOP[t])
    .map(([t, r]) => {
      const reciente = r.hist.length ? r.hist.reduce((a, b) => a + b, 0) / r.hist.length : r.ok / r.n;
      return {t, acierto: reciente, n: r.n, riesgo: (1 - reciente) * PRIO[TOP[t][1]]};
    })
    .filter(x => x.acierto < .75).sort((a, b) => b.riesgo - a.riesgo);
}

function sortearEtiqueta(tops) {
  const total = tops.reduce((a, t) => a + (PESO[t] || .01), 0);
  let r = Math.random() * total;
  for (const t of tops) { r -= PESO[t] || .01; if (r <= 0) return t; }
  return tops[0];
}

// Construye un simulacro con el reparto de temas del examen real.
export function simulacro(ar, n) {
  const tops = Object.keys(TOP).filter(t => area(t) === ar);
  const porT = {};
  for (const q of barajar(BANCO)) if (area(q.t) === ar) (porT[q.t] ??= []).push(q);
  const qs = [];
  for (let i = 0; i < n; i++) {
    const t = sortearEtiqueta(tops);
    let q = porT[t]?.pop() || generada(t);
    if (!q) { const resto = Object.values(porT).flat(); q = resto.length ? resto.pop() : generada(ar); for (const k in porT) porT[k] = porT[k].filter(x => x !== q); }
    if (q) qs.push(preparar(q));
  }
  return qs;
}
