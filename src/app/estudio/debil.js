// Examen de debilidades: del tamaño del real, pero solo con los temas que más caen y peor se llevan. Cálculo puro; cambia cada semana.
export const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
/** Semana ISO de una fecha: «2027-S01». */
export function semana(dia) {
  const f = new Date(dia + 'T12:00'); f.setDate(f.getDate() + 3 - (f.getDay() + 6) % 7);
  const a = f.getFullYear(), uno = new Date(a, 0, 4, 12); return `${a}-S${String(1 + Math.round(((f - uno) / 864e5 - 3 + (uno.getDay() + 6) % 7) / 7)).padStart(2, '0')}`;
}
/** Lo que se sabe de un tema, de 0 a 1. Con menos de cinco respuestas no se sabe nada: cuenta como flojo. */
export const saber = t => t.n >= 5 ? t.acierto : t.leido ? .5 : .35;
export const urgencia = t => (t.peso ?? 1) * (1.05 - saber(t));
/** Cuántas preguntas pone cada tema. `hay` son las disponibles de cada uno. */
export function repartir(temas, n, hay = () => Infinity) {
  const k = Math.max(3, Math.min(15, Math.round(n / 6))), tope = Math.max(3, Math.ceil(n * .16));
  const l = temas.filter(t => hay(t.id) > 0).map(t => ({...t, u: urgencia(t)})).sort((a, b) => b.u - a.u || a.id.localeCompare(b.id));
  const sel = l.slice(0, k).map(t => ({id: t.id, u: t.u, n: 0})); let quedan = n;
  const cabe = t => t.n < Math.min(tope, hay(t.id));
  // De una en una al que más lejos está de lo que le toca. Si los elegidos se agotan, entra el siguiente de la lista.
  while (quedan > 0) {
    let c = sel.filter(cabe);
    if (!c.length) { const s = l[sel.length]; if (!s) break; sel.push({id: s.id, u: s.u, n: 0}); c = [sel.at(-1)]; }
    c.reduce((a, t) => t.u / (t.n + 1) > a.u / (a.n + 1) ? t : a).n++; quedan--;
  }
  return sel.filter(t => t.n).map(({id, n: m}) => ({id, n: m}));
}
/** Elige las preguntas de un tema: falladas, sin ver (antes las oficiales) y, al final, las que ya se aciertan. `usadas` son las de semanas anteriores. */
export function escoger(qs, n, {reg = {}, usadas = new Set(), sal = ''} = {}) {
  const orden = q => { const r = reg[q.id]; return (r && !r.u ? 0 : !r ? q.pr === 'oficial' ? 1 : 2 : 3) + (usadas.has(q.id) && !(r && !r.u) ? 4 : 0); };
  return qs.map(q => [orden(q), huella(sal + q.id), q.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map(x => x[2]);
}
