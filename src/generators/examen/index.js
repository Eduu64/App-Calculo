// Mapa tema → subapartado → familia tipo examen. Las claves son las de `topics`:
// el progreso guardado depende de ellas.
import {random} from '../../core/rng.js';
import {Descarta} from './base.js';
import * as M from './matrices.js';
import * as S from './sistemas.js';
import * as L from './limites.js';
import * as P from './primitivas.js';
import * as D from './definidas.js';
import * as E from './edo.js';
import * as F from './fourier.js';
import * as N from './series.js';
import * as I from './multiples.js';
import * as C from './complejos.js';
import * as K from './numerico.js';
import * as T from './taylor.js';
import * as V from './vectores.js';
import * as Z from './reales.js';
import * as W from './nuevas.js';

export const familias = [
  {det: M.determinante, inverse: M.inversa, rowoperations: M.filas, orthogonal: M.ortogonal},
  {system: S.sistemaLineal, rank: S.rangoParametro, kernel: S.nucleo, eig: S.espectro, jordan: S.jordan, exp: S.exponencial, compatibility: S.compatibilidad, projection: S.proyeccion},
  {limit: L.limite, asymptote: L.asintota, lateral: L.lateral, indeterminate: L.indeterminada},
  {derivative: L.derivada, implicit: L.implicita, inversefunction: L.inversa, logarithmic: L.logaritmica}
];
familias[4] = {primitive: P.primitiva, rational: P.racional, substitution: P.sustitucion, parts: P.partes, identity: P.identidad, radical: P.radical, parameterprimitive: P.primitivaDatos};
familias[5] = {definite: D.definida, improper: D.impropia, weierstrass: D.weierstrass, endpoint: D.extremo, gamma: D.gamma, symmetry: D.simetria, averagevalue: D.valorMedio, accumulation: D.acumulacion};
familias[6] = {double: I.doble, triple: I.triple, polar: I.polares, cylindrical: I.cilindricas, spherical: I.esfericas, swaporder: I.cambioOrden, jacobian: I.jacobiano};
familias[7] = {taylor: T.taylor, lagrange: T.lagrange, curvature: T.curvatura, linearization: T.linealizacion, hessian: T.hessiana};
familias[15] = {newton: K.newton, seidel: K.seidel, interpolation: K.interpolacion, simpson: K.simpson, euler: K.euler, rk4: K.rungeKutta, bisection: K.biseccion, truncation: K.richardson};
familias[16] = {pointderivative: T.derivadaPunto, tangent: T.tangente, lhopital: T.lhopital, maclaurin: T.maclaurin, implicit: T.tangenteImplicita, moving: T.limitesMoviles, newton: T.corteTangente, recognize: T.reconocer};
familias[8] = {convergence: N.convergencia, term: N.terminoGeneral, geometric: N.geometrica, telescope: N.telescopica, radius: N.radio, recurrence: N.recurrencia};
familias[9] = {power: C.potencia, roots: C.raices, polar: C.formaPolar, modulus: C.lugar, quotient: C.cociente};
familias[10] = {linear: E.lineal, euler: E.cauchyEuler, bernoulli: E.bernoulli, second: E.segundoOrden, separable: E.separable, equilibrium: E.equilibrio};
familias[11] = {system: E.sistemaComplejo, triangular: E.sistemaTriangular};
familias[12] = {cosine: F.coseno, sine: F.seno, heat: F.calor, wave: F.onda, parseval: F.parseval};
familias[13] = {divergence: V.divergencia, gradient: V.gradiente, curl: V.rotacional, line: V.circulacion, arclength: V.lineaEscalar, surface: V.superficie, flux: V.flujo, stokes: V.stokes, conservative: V.conservativo};
familias[14] = {mixed: V.mixto, moment: V.momento, distanceplane: V.distanciaPlano, parallelogram: V.areaVectores};

// Tipos sacados de los ejercicios de problemas reales.
Object.assign(familias[1], {parametervalue: Z.valorParametro, invariantlines: Z.rectasInvariantes});
Object.assign(familias[4], {quadraticden: Z.denominadorCuadratico, arctansub: Z.cambioArcotangente});
Object.assign(familias[5], {areatangents: Z.areaTangentes, arealog: Z.areaLogaritmo, integralextrema: Z.integralExtremos, revolution: Z.elipsoide, hermite: Z.hermite});
Object.assign(familias[6], {curvedregion: Z.recintoCurvo});
Object.assign(familias[10], {doubleroot: Z.raizDoble});

// Técnicas del temario añadidas después.
export const NUEVAS = {
  0: {detexpression: W.detExpresion, vandermonde: W.vandermonde}, 1: {cayley: W.cayley}, 2: {rootdifference: W.diferenciaRaices, continuity: W.continuidad},
  3: {parametric: W.parametrica, optimize: W.optimizar}, 5: {shells: W.tubos, arclength: W.longitudArco}, 6: {paraboloids: W.paraboloides}, 7: {planemin: W.minimoPlano},
  8: {weighted: W.seriePeso, exponential: W.serieExponencial}, 9: {argument: W.argumento}, 10: {homogeneous: W.homogenea, exact: W.exacta}, 11: {stability: W.estabilidad},
  12: {fouriersum: W.sumaFourier}, 13: {green: W.green}, 14: {skewlines: W.rectasCruzan, tetrahedron: W.tetraedro}, 15: {trapezoid: W.trapecios, secant: W.secante}
};
for (const [i, f] of Object.entries(NUEVAS)) Object.assign(familias[i], f);

// Marca de los códigos nuevos. Sin ella, el código es de los generadores antiguos.
export const MARCA = 'x2-';
export const esNuevo = seed => String(seed).startsWith(MARCA);

// Un ejercicio completo, con las opciones barajadas, o null si los parámetros no valen.
export function construir(seed, level, index, sub, attempt) {
  const familia = familias[index]?.[sub];
  if (!familia) throw new Error('Subapartado inválido');
  const r = random(JSON.stringify(['x2', seed, level, index, sub, attempt]));
  for (let i = 0; i < 80; i++) {
    let e;
    try { e = familia(r, level); } catch (error) { if (error instanceof Descarta) continue; throw error; }
    if (!e.check()) continue;
    const {check, ...ejercicio} = e;
    const o = ejercicio.options;
    for (let k = o.length - 1; k > 0; k--) { const j = r.int(0, k); [o[k], o[j]] = [o[j], o[k]]; }
    return {...ejercicio, seed, level, index, sub, code: [seed, level, index, sub, attempt].join(':')};
  }
  return null;
}
