// Cuentas de estrategia de examen: cuándo compensa contestar, a qué ritmo se llega y con qué constancia se estudia.
import {diaAtras} from './datos.js';
const DIA = 864e5, entre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DIA);
/** Lo que resta cada fallo en el primer ejercicio de cada oposición. */
export const PENAL = {a2: 1 / 3, ita: 1 / 4, ing: 1 / 3};
export const NIVELES = {s: 'Seguro', d: 'Con dudas', a: 'A ciegas'};
/** Acierto a partir del cual contestar suma más de lo que resta. */
export const umbral = resta => resta / (1 + resta);
/** Qué hacer con un tipo de pregunta según [respuestas, aciertos]. Con menos de 10 o a menos de un error típico no se concluye. */
export function consejo(reg, resta) {
  const [n, ok] = reg || [0, 0], p = n ? ok / n : 0, u = umbral(resta), saldo = ok - (n - ok) * resta;
  const que = n < 10 ? 'pocas' : Math.abs(p - u) < Math.sqrt(u * (1 - u) / n) ? 'justo' : p > u ? 'contesta' : 'blanco';
  return {n, ok, p, saldo, que};
}
/** `est` es la lista de fechas en que se estudió cada tema, o null. La reserva final se deja para repasar. */
export function ritmo({est, examen, hoy}) {
  const hechos = est.filter(Boolean).sort(), faltan = est.length - hechos.length, dias = examen ? entre(hoy, examen) : null;
  const reserva = dias > 42 ? 14 : dias > 14 ? 7 : 0, util = dias === null ? null : dias - reserva;
  const ventana = hechos.length ? Math.max(7, Math.min(28, entre(hechos[0], hoy) + 1)) : 7;
  const lleva = hechos.filter(f => entre(f, hoy) < ventana).length / ventana * 7, necesita = util > 0 ? faltan / util * 7 : null;
  return {faltan, dias, reserva, lleva, necesita, pasado: dias !== null && dias < 0, semanas: lleva ? Math.ceil(faltan / lleva) : null, llega: necesita !== null && lleva >= necesita};
}
/** Semanas de lunes a domingo hasta hoy. Los días futuros van a null. */
export function semanas(n, ahora = Date.now()) {
  const dl = (new Date(ahora).getDay() + 6) % 7;
  return Array.from({length: n}, (_, s) => Array.from({length: 7}, (_, d) => { const atras = (n - 1 - s) * 7 + dl - d; return atras < 0 ? null : diaAtras(atras, ahora); }));
}
/** Diez preguntas para un rato corto: cuatro fallos, tres repasos y tres nuevas. Si falta de un tipo, se rellena con los otros. */
export function mezclaDia({fallos, repaso, nuevas}, n = 10) {
  const out = new Set(), mete = (l, k) => { for (const x of l) { if (!k || out.size >= n) break; if (!out.has(x)) { out.add(x); k--; } } };
  mete(fallos, 4); mete(repaso.filter(x => !fallos.includes(x)), 3); mete(nuevas, 3);
  for (const l of [nuevas, repaso, fallos]) mete(l, n);
  return [...out];
}
/** Nota si el examen fuera hoy, con el mismo peso por tema. Un tema con menos de 5 respuestas cuenta en blanco, y también uno en que contestar restaría. */
export function notaEstimada(temas, resta, max) {
  const con = temas.filter(t => t.n >= 5), suma = con.reduce((a, t) => a + Math.max(0, t.acierto - (1 - t.acierto) * resta), 0);
  return {nota: temas.length ? suma / temas.length * max : 0, sobre: con.length ? suma / con.length * max : 0, con: con.length, total: temas.length};
}
export function mejorRacha(dias) {
  let mejor = 0, n = 0, ant = null;
  for (const k of Object.keys(dias).sort()) { n = ant && entre(ant, k) === 1 ? n + 1 : 1; mejor = Math.max(mejor, n); ant = k; }
  return mejor;
}
