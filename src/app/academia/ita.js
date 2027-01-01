// Curso ITA Armada (Ingenieros Técnicos de Arsenales, Informática).
import {enl} from '../enlace.js';
import ITA from '../data/ita.json';
import {personaje} from '../arte.js';
import {$, $$, esc, fmt, reducido, reloj} from '../ui.js';
import {generar, GENERADORES} from './ita-gen.js';
import {entreno} from '../estudio/entreno.js';
import {landingIta, activar} from '../landing/landing.js';
import {temaIta, deOp, CIFRAS} from '../estudio/temas.js';
import {estado, sanear, responder} from '../estudio/datos.js';

export {itaGenerador} from './ita-generador.js';
export const TEMAS = ITA.temas, PREG = ITA.preguntas;
const porId = new Map(PREG.map(q => [q.id, q]));
const POR_TEMA = {};
for (const q of PREG) (POR_TEMA[q.t] ??= []).push(q);
const MAX = Math.max(...Object.values(POR_TEMA).map(a => a.length));
const EXAMENES = new Set(PREG.map(q => q.e)).size;
const LETRAS = 'ABCD';
const titulo = n => TEMAS.find(t => t.n === n)?.titulo ?? '';

const KEY = 'ita.v1';
let mem;
addEventListener('storage', e => { if (e.key === KEY || e.key === null) mem = null; });
export function datosIta() {
  if (!mem) {
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; }
    mem = sanear({hechos: [], fallos: {}, temas: {}, sims: []}, mem);
  }
  return mem;
}
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* modo privado */ } };
/** Además del registro propio, la respuesta cuenta en el tema, en el repaso y en el diario. `elegida` va en el orden guardado, con la correcta la primera. */
function anotar(q, ok, {elegida, nivel = '', seg = 0} = {}) {
  const d = datosIta(), r = d.temas[q.t] ??= {n: 0, ok: 0};
  r.n++; if (ok) r.ok++;
  if (q.id) { if (ok) delete d.fallos[q.id]; else d.fallos[q.id] = 1; }
  guardar(); responder({id: `${temaDe(q)}/r-${q.id}`}, ok, seg, nivel, elegida);
}
const barajar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

export const PASOS = [
  {t: 'Solicitud', d: 'Solo por internet, en el servicio de inscripción en pruebas selectivas (modelo 790). El plazo es de 20 días hábiles desde que sale en el BOE. La convocatoria de 2026 se publicó el 25 de noviembre de 2026.'},
  {t: 'Primer ejercicio', d: '70 preguntas con 4 respuestas, de temas comunes y del programa, en 90 minutos. Puntúa de 0 a 35 y hay que llegar a 17,5. Cada fallo resta un 25 %. En Informática puedes conservar la nota de la convocatoria anterior.'},
  {t: 'Supuestos', d: 'Cinco supuestos teórico-prácticos en 90 minutos. Máximo 45 puntos, 9 por supuesto. Hay que llegar a 22,5.'},
  {t: 'Inglés', d: '50 preguntas en 60 minutos, de 0 a 5 puntos, y no elimina. Con un B2 o superior de los últimos cinco años puedes acreditarlo en vez de examinarte: B2 suma 2,5, C1 3,75 y C2 5.'}
];

export function itaInicio(v) {
  const top = TEMAS.map(t => ({n: t.n, titulo: t.titulo, c: POR_TEMA[t.n]?.length || 0, url: t.n ? `#/tema?id=${enl(temaIta(t.n))}` : '#/estudio?op=ita&b=C'})).sort((a, b) => b.c - a.c).slice(0, 8);
  v.innerHTML = landingIta({pasos: PASOS, puntos: ['', '35 puntos', '45 puntos', '5 puntos'], top, preguntas: PREG.length, examenes: EXAMENES,
    fuente: 'Resoluciones BOE-A-2025-24968 y BOE-A-2026-24731, con el mismo programa. Comprueba siempre la convocatoria vigente.'});
  activar(v);
}

// ---------- Entrenar ----------
// Las preguntas del banco pasan al formato de los temas; los cálculos con números nuevos los pone ita-gen.js.
const temaDe = q => q.t ? temaIta(q.t) : `ita-c${CIFRAS.ita.comunes?.[q.id] || 1}`;
const deBanco = q => ({id: q.id, tema: temaDe(q), q: `<p>${esc(q.q)}</p>`, o: [q.o[q.a], ...q.o.filter((_, j) => j !== q.a)].map(esc), x: ['', '', '', ''], s: q.nota || `<p>La correcta es <b>${esc(q.o[q.a])}</b>.</p>`, pr: 'oficial', ref: `ITA ${q.e}, pregunta ${q.n}`, banco: q});
const BANCO = PREG.map(deBanco), COMUN = new Set(PREG.filter(q => !q.t).map(q => q.id)), CALCULO = {};
GENERADORES.forEach((g, i) => (CALCULO[temaIta(g.t)] ??= []).push(i));
const APORTA = {
  reales: f => f === 'todo' ? BANCO : f === 'C' ? BANCO.filter(q => COMUN.has(q.id)) : f === 'E' ? BANCO.filter(q => !COMUN.has(q.id)) : BANCO.filter(q => q.tema === f),
  fallos: () => Object.keys(datosIta().fallos).map(id => porId.get(id)).filter(Boolean).map(deBanco), anotar,
  calculo: id => { const l = CALCULO[id]; if (!l) return null; const e = generar(l[Math.floor(Math.random() * l.length)]); return {id: `${id}|calc|${e.q}`, tema: id, q: `<p>${esc(e.q)}</p>`, o: e.o.map(esc), x: ['', '', '', ''], s: `<p>${esc(e.s)}</p>`, pr: 'generada', ref: ''}; }
};
export function itaEntrenar(v, p) {
  const f = /^\d+$/.test(p.f || '') ? (+p.f ? temaIta(+p.f) : 'C') : p.f;
  return entreno(v, {...p, f}, 'ita', APORTA);
}

// ---------- Simulacro ----------
const opciones = (q, elegida, ver) => q.o.map((o, j) => {
  const estado = ver ? (j === q.a ? 'ok' : j === elegida ? 'ko' : '') : j === elegida ? 'sel' : '';
  const marca = estado === 'ok' ? '<span class="o-marca">Correcta</span>' : estado === 'ko' ? '<span class="o-marca">Tu respuesta</span>' : '';
  return `<button type="button" class="opcion" data-j="${j}" data-estado="${estado}"><span class="o-letra">${LETRAS[j]}</span><span class="o-txt">${esc(o)}</span>${marca}</button>`;
}).join('');
let sim = null, tic = 0;
export const simItaEnCurso = () => !!sim && !sim.fin;
export function itaSimulacro(v) {
  clearInterval(tic);
  if (!sim) {
    const ult = datosIta().sims.slice(-5).reverse();
    v.innerHTML = `<header class="cab"><h1>Simulacro del primer ejercicio</h1><p class="lead">70 preguntas de exámenes reales en 90 minutos. Cada fallo resta un cuarto, en blanco no resta, y se supera con 17,5 sobre 35.</p>
      <div class="cta"><button type="button" class="btn btn-main" data-empezar>Empezar</button></div></header>
      ${ult.length ? `<h2>Tus últimos simulacros</h2><ul class="historial">${ult.map(s => `<li><span>${s.f}</span><b>${fmt(s.nota)} / 35</b><span>${s.ac} aciertos, ${s.fa} fallos</span></li>`).join('')}</ul>` : ''}`;
    $('[data-empezar]', v).onclick = () => { sim = {qs: barajar(PREG).slice(0, 70), r: {}, hasta: Date.now() + 90 * 60000, fin: false}; itaSimulacro(v); scrollTo({top: 0}); };
    return;
  }
  const ac = sim.qs.filter((q, i) => sim.r[i] === q.a).length, fa = Object.keys(sim.r).length - ac;
  const n = Math.max(0, (ac - fa / 4) / 2);
  v.innerHTML = `<div class="barra-sim">${sim.fin ? `<b>${fmt(n)} / 35</b><span>${ac} aciertos, ${fa} fallos, ${70 - ac - fa} en blanco. ${n >= 17.5 ? 'Superado.' : 'No superado.'}</span><button type="button" class="btn btn-sec" data-nuevo>Otro simulacro</button>`
    : `<b data-reloj></b><span data-van></span><button type="button" class="btn btn-main" data-fin>Corregir</button>`}</div>
    <h1>Simulacro</h1><ol class="hoja">${sim.qs.map((q, i) => `<li class="ficha-q" data-i="${i}"><p class="enunciado">${i + 1}. ${esc(q.q)}</p><div class="opciones">${opciones(q, sim.r[i] ?? null, sim.fin)}</div></li>`).join('')}</ol>`;
  const van = () => { const e = $('[data-van]', v); if (e) e.textContent = `${Object.keys(sim.r).length} de 70 contestadas`; };
  const terminar = () => {
    if (!sim || sim.fin) return;
    clearInterval(tic); sim.fin = true;
    const bien = sim.qs.filter((q, i) => sim.r[i] === q.a).length, mal = Object.keys(sim.r).length - bien;
    sim.qs.forEach((q, i) => { const j = sim.r[i]; if (j !== undefined) anotar(q, j === q.a, {elegida: j === q.a ? 0 : j < q.a ? j + 1 : j}); });
    datosIta().sims.push({f: new Date().toLocaleDateString('es-ES'), ac: bien, fa: mal, nota: Math.max(0, (bien - mal / 4) / 2)});
    guardar(); itaSimulacro(v); if (!v.hidden) scrollTo({top: 0});
  };
  $('.hoja', v).onclick = e => {
    const b = e.target.closest('.opcion');
    if (!b || sim.fin) return;
    const li = b.closest('li'), i = +li.dataset.i, j = +b.dataset.j;
    if (sim.r[i] === j) delete sim.r[i]; else sim.r[i] = j;
    $$('.opcion', li).forEach(o => o.dataset.estado = sim.r[i] === +o.dataset.j ? 'sel' : '');
    van();
  };
  if (sim.fin) { $('[data-nuevo]', v).onclick = () => { sim = null; itaSimulacro(v); scrollTo({top: 0}); }; return; }
  $('[data-fin]', v).onclick = () => { if (confirm(`Has contestado ${Object.keys(sim.r).length} de 70. ¿Corregir ahora?`)) terminar(); };
  const reloj_ = () => { const q = sim.hasta - Date.now(); const e = $('[data-reloj]', v); if (e) e.textContent = reloj(q); if (q <= 0) terminar(); };
  van(); reloj_();
  tic = setInterval(reloj_, 500);
}

// ---------- Progreso ----------
export function itaProgreso(v) {
  const d = datosIta(), r = Object.values(d.temas), n = r.reduce((a, x) => a + x.n, 0), ok = r.reduce((a, x) => a + x.ok, 0);
  const debiles = Object.entries(d.temas).filter(([, x]) => x.n >= 3 && x.ok / x.n < .75).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 8);
  v.innerHTML = `<header class="cab"><h1>Mi progreso en ITA</h1><p class="lead">Se guarda solo en este navegador.</p></header>
    <section class="numeros"><p><b>${deOp('ita').filter(f => estado(f).estudiado).length}/${deOp('ita').length}</b> temas estudiados</p><p><b>${n}</b> preguntas contestadas</p><p><b>${n ? Math.round(ok / n * 100) + ' %' : 'Sin datos'}</b> de acierto</p></section>
    <section class="bloque"><h2>Puntos débiles</h2>${debiles.length ? `<ol class="historial">${debiles.map(([t, x]) => `<li><span>${esc(titulo(+t))}</span><b>${Math.round(x.ok / x.n * 100)} %</b><a class="btn btn-sec" href="#/ita-entrenar?f=${t}">Reforzar</a></li>`).join('')}</ol>` : '<p>Cuando contestes al menos tres preguntas de un tema y falles más de una de cada cuatro, aparecerá aquí.</p>'}
    <div class="cta">${Object.keys(d.fallos).length ? `<a class="btn btn-main" href="#/ita-entrenar?f=fallos">Repasar mis ${Object.keys(d.fallos).length} fallos</a>` : '<a class="btn btn-main" href="#/ita-entrenar">Contestar preguntas</a>'}<button type="button" class="btn btn-peligro" data-borrar>Borrar progreso de ITA</button></div></section>`;
  $('[data-borrar]', v).onclick = () => { if (confirm('¿Borrar todo tu progreso de ITA en este navegador?')) { mem = null; localStorage.removeItem(KEY); itaProgreso(v); } };
}
