// Cálculo puro del planning: reparte los temas que más caen entre los días que quedan.
const MAX_DIAS = 400, MINIMO = 10;
export const SEMANA = [60, 60, 60, 60, 60, 0, 0];
const mediodia = s => new Date(s + 'T12:00');
export const masDias = (s, n) => { const f = mediodia(s); f.setDate(f.getDate() + n); return f.toLocaleDateString('sv'); };
export const esFecha = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(+mediodia(s)) && mediodia(s).toLocaleDateString('sv') === s;
export const entre = (a, b) => Math.round((mediodia(b) - mediodia(a)) / 864e5);
/** 0 es lunes y 6, domingo. */
export const diaSemana = s => (mediodia(s).getDay() + 6) % 7;

/** Lo que le falta a un tema, en minutos, y cuánto conviene ponerlo antes: preguntas que puede dar por minuto invertido. */
export function valorar(t) {
  const flojo = t.n >= 5 && t.acierto < .7;
  const leer = t.leido || t.dominado ? 0 : Math.max(MINIMO, Math.round(t.min * (1 - Math.min(90, t.p || 0) / 100)));
  const test = t.dominado || t.practicado ? 0 : 15, refuerzo = flojo && !t.dominado ? 20 : 0;
  const saber = t.dominado ? 1 : t.n >= 5 ? t.acierto : 0, coste = leer + test + refuerzo;
  const tareas = [refuerzo && {tipo: 'refuerzo', id: t.id, min: refuerzo}, leer && {tipo: 'leer', id: t.id, min: leer}, test && {tipo: 'test', id: t.id, min: test}].filter(Boolean);
  return {...t, coste, tareas, flojo, orden: t.peso === undefined ? 0 : t.peso * (1 - saber) / (coste + 10)};
}
/** Orden de estudio. Manda lo que pides tú; después, lo que más cae por el tiempo que cuesta. Sin datos de exámenes, primero lo flojo y lo empezado. */
export function ordenar(temas) {
  const empezado = t => t.flojo ? 2 : t.p || t.leido ? 1 : 0;
  return temas.filter(t => t.pri !== 'ya').map((t, i) => [valorar(t), i]).filter(([t]) => t.coste)
    .sort(([a, i], [b, j]) => (b.pri === 'antes') - (a.pri === 'antes') || (a.peso === undefined ? empezado(b) - empezado(a) : b.orden - a.orden) || i - j).map(x => x[0]);
}
/** Días finales sin temas nuevos, según lo que dura la preparación entera. No depende de hoy: si no, la fase final no llegaría nunca. */
export const recta = n => n >= 42 ? 14 : n >= 14 ? 7 : n >= 5 ? 2 : Math.max(0, n);

/**
 * `sem`: minutos de lunes a domingo. `primero`: minutos del primer día, si no son los de siempre. `simulacro`: minutos que dura.
 * Devuelve los días con sus tareas, los temas que da tiempo a terminar y los que se quedan fuera.
 */
export function planear({temas, clases = [], sem = SEMANA, primero, desde, inicio = desde, examen = '', simulacro = 90, sabidos = 0, carga}) {
  const quedan = examen ? entre(desde, examen) : null, n = quedan === null ? MAX_DIAS : Math.max(0, Math.min(MAX_DIAS, quedan)), fin = quedan === null ? 0 : recta(Math.max(n, entre(inicio, examen)));
  const lista = ordenar(temas), cola = lista.flatMap(t => t.tareas.map(x => ({...x}))), cl = clases.map(c => ({tipo: 'clase', id: c.id, min: c.min}));
  const hechos = new Set(), dias = []; let atraso = 0, deTemas = 0, deClases = 0, vistos = sabidos, giro = 0;
  const ultimoSem = sem.findLastIndex(m => m > 0);
  for (let i = 0; i < n; i++) {
    atraso += carga?.[i] || 0;
    const f = masDias(desde, i), min = i || primero === undefined ? sem[diaSemana(f)] : primero, D = {f, min, fase: n - i <= fin ? 'repaso' : 'temas', tareas: []};
    dias.push(D); if (min < 5) { D.min = 0; continue; }
    let q = min; const add = (tipo, m, x) => { m = Math.min(m, q); if (m > 0) { D.tareas.push({tipo, min: m, ...x}); q -= m; } };
    if (D.fase === 'repaso') {
      // La víspera, nada largo.
      const que = n - i === 1 ? 2 : giro++ % 3;
      if (que === 0 && q >= simulacro) add('simulacro', simulacro); else if (que === 1 && clases.length && q >= 90) add('supuestos', 90);
      add('repaso', q); continue;
    }
    const sabe = vistos > 0 || hechos.size > 0 || atraso > 0;
    if (sabe) {
      if (diaSemana(f) === ultimoSem && i && vistos + hechos.size >= 8 && q >= simulacro) add('simulacro', simulacro);
      else {
        // Lo que toca repasar ese día manda, entre la quinta parte del tiempo y dos quintas partes. Lo que no cabe pasa al siguiente.
        const cinco = m => Math.max(5, Math.round(m / 5) * 5), antes = q;
        add('repaso', Math.min(cinco(min * .4), Math.max(cinco(min * .2), Math.ceil(atraso / 5) * 5))); atraso = Math.max(0, atraso - (antes - q));
      }
    }
    while (q >= 5 && (cola.length || cl.length)) {
      // El segundo ejercicio se lleva tres de cada diez minutos mientras queden clases.
      const deC = cl.length && (!cola.length || deClases < .3 * (deTemas + deClases + q)), l = deC ? cl : cola, t = l[0];
      if (D.tareas.length && q < MINIMO && t.min > q) break;
      let m = Math.min(q, t.min); const resto = t.min - m;
      // Mejor no dejar un pico de cinco minutos para mañana.
      if (resto && resto < MINIMO && m - (MINIMO - resto) >= MINIMO) m -= MINIMO - resto;
      D.tareas.push({tipo: t.tipo, id: t.id, min: m, ...(t.partes || resto ? {parte: (t.partes || 0) + 1} : {})}); q -= m; t.min -= m; t.partes = (t.partes || 0) + 1;
      if (deC) deClases += m; else deTemas += m;
      if (!t.min) { l.shift(); if (!deC && !cola.some(z => z.id === t.id)) hechos.add(t.id); }
      if (resto) break;
    }
    if (q > 0) { const r = D.tareas.find(x => x.tipo === 'repaso'); if (r) r.min += q; else if (q < MINIMO && D.tareas.length) D.tareas.at(-1).min += q; else add('repaso', q); }
    if (quedan === null && !cola.length && !cl.length) break;
  }
  return {dias, orden: lista, entran: lista.filter(t => hechos.has(t.id)), fuera: lista.filter(t => !hechos.has(t.id)), quedan, recta: fin};
}
