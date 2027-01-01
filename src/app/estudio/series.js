// Exámenes de tamaño fijo: reparte el banco en series que no se pisan y pesan cada tema según las preguntas que tiene.
// Es un cálculo puro: con el mismo banco salen siempre los mismos exámenes, y por eso se pueden repetir y comparar.
export const PLAN = {
  a2: {completos: [{k: '', t: 'Examen completo', min: 100, partes: [{b: ['I', 'II', 'III', 'IV'], n: 100}]}], bloque: 25, tema: 15, segs: 60},
  ita: {completos: [{k: '', t: 'Examen completo', min: 90, partes: [{b: ['C'], n: 10}, {b: ['E'], n: 60}]}], bloque: 25, tema: 15, segs: 90 * 60 / 70},
  ing: {completos: [{k: 'M', t: 'Matemáticas', min: 120, partes: [{b: ['M'], n: 100}]}, {k: 'F', t: 'Física', min: 120, partes: [{b: ['F'], n: 100}]}], bloque: 0, tema: 15, segs: 72}
};
const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
// Las preguntas del banco que salen del mismo dato (…/b<dato>-0, -1 y -2) se separan un tercio del recorrido: así no coinciden en un examen.
const sitio = (i, sal) => { const m = /\/b([a-z0-9]+)-(\d)$/.exec(i); return m ? (huella(sal + m[1]) + m[2] / 3) % 1 : huella(sal + i); };
// En los exámenes de varios temas ninguno aporta más de TOPE preguntas, para que los más nutridos no los acaparen. Entran antes las escritas una a una.
export const TOPE = 60;
const hasta = (ids, sal) => ids.length <= TOPE ? ids : ids.map(i => [/\/[bn][a-z0-9]+-\d+$/.test(i) ? 1 : 0, huella(sal + i), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, TOPE).map(x => x[2]);
/** Ordena los ids de varios temas intercalados en proporción a su tamaño. `temas`: [{id, ids}]. */
export function intercalar(temas, sal = '') {
  return temas.flatMap(t => {
    const l = t.ids.map(i => [sitio(i, sal), i]).sort((a, b) => a[0] - b[0]), fase = huella(sal + t.id);
    return l.map(([, i], j) => [(j + fase) / l.length, i]);
  }).sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).map(x => x[1]);
}
/** Series seguidas de `n` preguntas. Lo que sobra al final no se usa: todos los exámenes son iguales de largos. */
export function trocear(ids, n) { const out = []; for (let i = 0; i + n <= ids.length; i += n) out.push(ids.slice(i, i + n)); return out; }
const de = (fichas, bs) => fichas.filter(f => bs.includes(f.bloque));
const total = fs => fs.reduce((a, f) => a + Math.min(TOPE, f.nt), 0);

/** Catálogo de exámenes de una oposición a partir de las fichas ({id, bloque, nt}), sin cargar las preguntas. */
export function catalogo(op, fichas) {
  const P = PLAN[op], uno = (clave, extra) => ({op, clave, ...extra});
  const grupo = (pre, n, min, cuantos, extra) => Array.from({length: cuantos}, (_, i) => uno(`${pre}-${i + 1}`, {i: i + 1, n, min, ...extra}));
  return {
    completos: P.completos.map(c => ({t: c.t, k: c.k, l: grupo(`${op}-c${c.k}`, c.partes.reduce((a, p) => a + p.n, 0), c.min, Math.min(...c.partes.map(p => Math.floor(total(de(fichas, p.b)) / p.n))), {tipo: 'completo', partes: c.partes, t: c.t})})),
    bloques: !P.bloque ? [] : [...new Set(fichas.map(f => f.bloque))].map(b => ({b, l: grupo(`${op}-b${b}`, P.bloque, Math.round(P.bloque * P.segs / 60), Math.floor(total(de(fichas, [b])) / P.bloque), {tipo: 'bloque', partes: [{b: [b], n: P.bloque}], b})})),
    temas: fichas.map(f => ({f, l: grupo(`${op}-t${f.id}`, P.tema, Math.round(P.tema * P.segs / 60), Math.floor(f.nt / P.tema), {tipo: 'tema', tema: f.id})})).filter(x => x.l.length)
  };
}
export const buscar = (cat, clave) => [...cat.completos, ...cat.bloques, ...cat.temas].flatMap(g => g.l).find(x => x.clave === clave);
/** Ids de un examen. `idsDe(ficha)` da los de cada tema. */
export function idsDeExamen(ex, fichas, idsDe) {
  const sal = ex.tipo[0], T = f => ({id: f.id, ids: idsDe(f)});
  if (ex.tipo === 'tema') return trocear(intercalar([T(fichas.find(f => f.id === ex.tema))], sal), ex.n)[ex.i - 1];
  return ex.partes.flatMap(p => trocear(intercalar(de(fichas, p.b).map(f => ({id: f.id, ids: hasta(idsDe(f), sal)})), sal), p.n)[ex.i - 1]);
}
/** El siguiente que conviene hacer: el primero sin hacer o, si están todos, el de peor nota. */
export const siguienteDe = (l, hechos) => l.find(x => !hechos[x.clave]?.length) ?? l.slice().sort((a, b) => hechos[a.clave].at(-1).nota - hechos[b.clave].at(-1).nota)[0];
