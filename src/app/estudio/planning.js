// Planning automático con el progreso guardado. El reparto lo hace plan-motor.js; aquí se leen los ajustes y se fijan las
// tareas de cada día, para que no bailen mientras se hacen.
import {d, guardar, dia, estado, pendientes, agenda, minutosDe} from './datos.js';
import {deOp, CIFRAS} from './temas.js';
import {planear, SEMANA, esFecha, entre, diaSemana} from './plan-motor.js';

// ---------- Con el progreso guardado ----------
const num = (x, a, b, si) => Number.isFinite(Number(x)) && x !== '' && x !== null ? Math.max(a, Math.min(b, Math.round(Number(x)))) : si;
/** Ajustes del planning, comprobados uno a uno: vienen del navegador o de una copia. */
export function ajustes(o) {
  const c = d().cfg['pl-' + o], g = c && typeof c === 'object' && !Array.isArray(c) ? c : {}, base = num(d().cfg.meta, 10, 600, 60);
  const ids = new Set(deOp(o).map(f => f.id)), ex = d().cfg['ex-' + o];
  return {puesto: !!c, sem: Array.isArray(g.sem) && g.sem.length === 7 ? g.sem.map(m => num(m, 0, 720, 0)) : SEMANA.map(m => m && base), sup: g.sup !== 0,
    pri: Object.fromEntries(Object.entries(g.pri && typeof g.pri === 'object' ? g.pri : {}).filter(([k, v]) => ids.has(k) && (v === 'ya' || v === 'antes'))), examen: esFecha(ex) ? ex : '', ini: esFecha(g.ini) && g.ini <= dia() ? g.ini : dia()};
}
export function ajustar(o, x) { const {sem, sup, pri, ini} = {...ajustes(o), ...x}; d().cfg['pl-' + o] = {sem, sup: sup ? 1 : 0, pri, ini}; rehacer(o); }
export const SIMULACRO = {ita: 90, a2: 100, ing: 120};
/** Peso de un tema: preguntas que le tocan en un examen, contando solo los exámenes que traen su bloque. */
export function peso(o, f) {
  const c = CIFRAS[o]; if (!c?.frec || !Object.keys(c.frec).length) return undefined;
  const x = c.frec[f.bloque + f.n] ?? 0;
  if (typeof x !== 'number') return Math.max(.3, x.n / (x.con ? 2 : 1) + 2 * x.p / (x.con ? 2 : 1));
  return Math.max(.1, x / (c.porBloque?.[f.bloque] || c.examenes || 1));
}
export function temasDe(o, pri = ajustes(o).pri) {
  return deOp(o).map(f => { const e = estado(f), t = d().t[f.id]; return {id: f.id, peso: peso(o, f), min: f.min || 60, leido: e.leido || e.estudiado, practicado: e.practicado, dominado: e.dominado, n: e.n, acierto: e.acierto ?? 0, p: num(t?.pos?.p, 0, 100, 0), pri: pri[f.id]}; });
}
/** Clases del segundo ejercicio de ITA sin ver, primero la guía y luego por las veces que ha caído cada tipo. */
function clasesDe(o, sup) {
  if (o !== 'ita' || !sup) return [];
  const cae = CIFRAS.ita?.supuestos || {};
  return deOp('itap').filter(f => { const e = estado(f); return !e.leido && !e.estudiado; }).sort((a, b) => !b.n - !a.n || (cae[b.id] || 0) - (cae[a.id] || 0) || a.n - b.n).map(f => ({id: f.id, min: f.min || 60}));
}
export function planDe(o, {primero, sem, desde = dia()} = {}) {
  const a = ajustes(o), temas = temasDe(o, a.pri), sabidos = temas.filter(t => t.leido || t.pri === 'ya').length;
  const p = planear({temas, clases: clasesDe(o, a.sup), sem: sem || a.sem, primero, desde, inicio: a.ini, examen: a.examen, simulacro: SIMULACRO[o], sabidos, carga: agenda(o + '-', 30).map(minutosDe)});
  const fuera = new Set(p.fuera.map(t => t.id)), total = temas.reduce((s, t) => s + (t.peso ?? 1), 0);
  return {...p, ajustes: a, temas, cubre: total ? temas.filter(t => !fuera.has(t.id)).reduce((s, t) => s + (t.peso ?? 1), 0) / total : 0, dentro: temas.length - fuera.size};
}
/** Cuántas veces más tiempo haría falta para que entrase todo, o null si ni con el triple. */
export function falta(o) { const {sem} = ajustes(o); return [1.25, 1.5, 2, 2.5, 3].find(k => !planDe(o, {sem: sem.map(m => Math.round(m * k))}).fuera.length) || null; }

// ---------- Las tareas de hoy ----------
const respuestas = id => Object.entries(d().q).reduce((a, [k, r]) => a + (k.startsWith(id + '/') ? r.n || 0 : 0), 0);
const movimiento = o => { const x = d().dias[dia()]?.[o]; return (x?.q || 0) + (x?.f || 0); };
const DE_TEMA = ['leer', 'clase', 'test', 'refuerzo'], TIPOS = [...DE_TEMA, 'repaso', 'simulacro', 'supuestos'];
const sims = o => d().sims.filter(s => s.op === o).length + Object.entries(d().ex).reduce((a, [k, l]) => a + (k.startsWith(o + '-d') && /-S\d\d$/.test(k) ? l.length : 0), 0), exs = () => (d().prac.h || []).length;
function guardado(o) {
  const p = d().plan[o], ids = new Set([...deOp(o), ...deOp('itap')].map(f => f.id));
  if (!p || typeof p !== 'object' || !esFecha(p.dia) || !Array.isArray(p.tareas)) return null;
  return {...p, min: num(p.min, 0, 720, 0), tareas: p.tareas.filter(t => t && TIPOS.includes(t.tipo) && Number.isFinite(t.min) && (!DE_TEMA.includes(t.tipo) || ids.has(t.id)))};
}
const inicial = (o, t) => ({...t, s0: t.id ? d().t[t.id]?.seg || 0 : 0, q0: t.id ? respuestas(t.id) : t.tipo === 'simulacro' ? sims(o) : t.tipo === 'supuestos' ? exs() : 0});
/** Da por hecha una tarea cuando el progreso lo demuestra. Lo que marcas a mano manda. */
function revisar(o, p) {
  const deTest = p.tareas.reduce((a, t) => a + (t.tipo === 'test' || t.tipo === 'refuerzo' ? respuestas(t.id) - t.q0 : 0), 0);
  for (const t of p.tareas) {
    if (t.mano || t.hecha) continue;
    const r = t.id && d().t[t.id];
    t.hecha = t.tipo === 'leer' || t.tipo === 'clase' ? !!(r?.leido || r?.est || (r?.seg || 0) - t.s0 >= t.min * 48)
      : t.tipo === 'test' || t.tipo === 'refuerzo' ? respuestas(t.id) - t.q0 >= 10
      : t.tipo === 'simulacro' ? sims(o) > t.q0 : t.tipo === 'supuestos' ? exs() > t.q0 : movimiento(o) - deTest - (p.m0 || 0) >= Math.max(5, Math.min(40, t.min * .7));
  }
  return p;
}
/** Tareas de hoy. Se fijan la primera vez que se piden cada día; `min` cambia el tiempo de hoy y conserva lo ya hecho. */
export function hoyDe(o, min) {
  const ant = guardado(o), hoy = dia(), esHoy = ant?.dia === hoy;
  if (esHoy && min === undefined) return revisar(o, ant === d().plan[o] ? ant : (d().plan[o] = ant));
  const hechas = esHoy ? revisar(o, ant).tareas.filter(t => t.hecha) : [], gastado = hechas.reduce((a, t) => a + t.min, 0), a = ajustes(o);
  const total = min ?? a.sem[diaSemana(hoy)], resto = Math.max(0, total - gastado), nuevo = planDe(o, {primero: resto});
  let antes = esHoy ? ant.antes : undefined;
  if (ant && !esHoy) { const p = ant.tareas.filter(t => !t.hecha).reduce((s, t) => s + t.min, 0), sin = Math.max(0, entre(ant.dia, hoy) - 1); antes = {dia: ant.dia, min: p, sin}; }
  // Si el repaso de hoy ya está hecho no se pide otra vez.
  const tareas = (nuevo.dias[0]?.tareas || []).filter(t => !(t.tipo === 'repaso' && hechas.some(h => h.tipo === 'repaso')));
  d().plan[o] = {dia: hoy, min: total, m0: esHoy ? ant.m0 || 0 : 0, tareas: [...hechas, ...tareas.map(t => inicial(o, t))], ...(antes ? {antes} : {})};
  guardar(); return d().plan[o];
}
/** Recalcula lo que queda de hoy tras cambiar un ajuste. */
export function rehacer(o, conMin = true) { const p = guardado(o); guardar(); return p?.dia === dia() ? hoyDe(o, conMin ? p.min : ajustes(o).sem[diaSemana(dia())]) : hoyDe(o); }
export function marcar(o, i, si) { const t = hoyDe(o).tareas[i]; if (t) { t.hecha = si; t.mano = 1; guardar(); } }
/** Un día de ventaja: añade a hoy lo primero de mañana. */
export function adelantar(o, m = 30) { const p = hoyDe(o); return hoyDe(o, Math.max(p.min, p.tareas.filter(t => t.hecha).reduce((a, t) => a + t.min, 0)) + m); }

/** Por qué está cada tarea en la lista, en pocas palabras. */
export function motivo(o, t) {
  const pre = o + '-';
  if (t.tipo === 'repaso') { const f = pendientes('q', pre).length, k = pendientes('f', pre).length; return [f && `${f} ${f === 1 ? 'pregunta' : 'preguntas'} a punto de olvidarse`, k && `${k} ${k === 1 ? 'tarjeta toca' : 'tarjetas tocan'} hoy`].filter(Boolean).join(' y ') || 'para no olvidar lo ya visto'; }
  if (t.tipo === 'simulacro') return 'mide cómo vas con el tiempo real';
  if (t.tipo === 'supuestos') return 'un segundo ejercicio real, con reloj';
  if (t.tipo === 'clase') { const n = CIFRAS.ita?.supuestos?.[t.id]; return n ? `sale en ${n} de los ${CIFRAS.ita.examenesSup} exámenes de supuestos` : 'prepara el segundo ejercicio'; }
  const e = estado({id: t.id, nt: 10});
  if (t.tipo === 'refuerzo') return `tu acierto reciente es del ${Math.round((e.acierto || 0) * 100)} %`;
  return t.tipo === 'test' ? 'comprueba lo que has leído' : '';
}
/** Siguiente tarea sin hacer, para la portada y las páginas de cada oposición. */
export const siguienteTarea = o => hoyDe(o).tareas.find(t => !t.hecha) || null;
