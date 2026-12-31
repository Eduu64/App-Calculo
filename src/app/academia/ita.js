// Curso ITA Armada (Ingenieros Técnicos de Arsenales, Informática).
import ITA from '../data/ita.json';
import {personaje} from '../arte.js';
import {$, $$, esc, fmt, reducido, reloj} from '../ui.js';
import {generar, GENERADORES} from './ita-gen.js';
import {landingIta, activar} from '../landing/landing.js';
import {temaIta, deOp} from '../estudio/temas.js';
import {estado, sanear, contarPregunta} from '../estudio/datos.js';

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
function anotar(q, ok) {
  const d = datosIta(), r = d.temas[q.t] ??= {n: 0, ok: 0};
  r.n++; if (ok) r.ok++;
  if (q.id) { if (ok) delete d.fallos[q.id]; else d.fallos[q.id] = 1; }
  guardar(); contarPregunta('ita', ok);
}
const barajar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

export const PASOS = [
  {t: 'Solicitud', d: 'Solo por internet, en el servicio de inscripción en pruebas selectivas (modelo 790). El plazo es de 20 días hábiles desde que sale en el BOE. La convocatoria de 2026 se publicó el 25 de noviembre de 2026.'},
  {t: 'Primer ejercicio', d: '70 preguntas con 4 respuestas, de temas comunes y del programa, en 90 minutos. Puntúa de 0 a 35 y hay que llegar a 17,5. Cada fallo resta un 25 %. En Informática puedes conservar la nota de la convocatoria anterior.'},
  {t: 'Supuestos', d: 'Cinco supuestos teórico-prácticos en 90 minutos. Máximo 45 puntos, 9 por supuesto. Hay que llegar a 22,5.'},
  {t: 'Inglés', d: '50 preguntas en 60 minutos, de 0 a 5 puntos, y no elimina. Con un B2 o superior de los últimos cinco años puedes acreditarlo en vez de examinarte: B2 suma 2,5, C1 3,75 y C2 5.'}
];

export function itaInicio(v) {
  const top = TEMAS.map(t => ({n: t.n, titulo: t.titulo, c: POR_TEMA[t.n]?.length || 0, url: `#/tema?id=${temaIta(t.n)}${t.n ? '' : '&v=apuntes'}`})).sort((a, b) => b.c - a.c).slice(0, 8);
  v.innerHTML = landingIta({pasos: PASOS, puntos: ['', '35 puntos', '45 puntos', '5 puntos'], top, preguntas: PREG.length, examenes: EXAMENES,
    fuente: 'Resoluciones BOE-A-2025-24968 y BOE-A-2026-24731, con el mismo programa. Comprueba siempre la convocatoria vigente.'});
  activar(v);
}

// ---------- Entrenar ----------
const st = {f: 'todo', cola: [], q: null, resp: null, ok: 0, ko: 0};
function siguiente() {
  if (!st.cola.length) {
    const pool = st.f === 'todo' ? PREG : st.f === 'fallos' ? Object.keys(datosIta().fallos).map(id => porId.get(id)).filter(Boolean) : POR_TEMA[st.f] || [];
    st.cola = barajar(pool);
  }
  st.q = st.cola.pop() || null; st.resp = null;
}
const opciones = (q, elegida, ver) => q.o.map((o, j) => {
  const estado = ver ? (j === q.a ? 'ok' : j === elegida ? 'ko' : '') : j === elegida ? 'sel' : '';
  const marca = estado === 'ok' ? '<span class="o-marca">Correcta</span>' : estado === 'ko' ? '<span class="o-marca">Tu respuesta</span>' : '';
  return `<button type="button" class="opcion" data-j="${j}" data-estado="${estado}"><span class="o-letra">${LETRAS[j]}</span><span class="o-txt">${esc(o)}</span>${marca}</button>`;
}).join('');

export function itaEntrenar(v, params) {
  if (params.f !== undefined) {
    const f = /^\d+$/.test(params.f) ? +params.f : params.f;
    if (f !== st.f) { st.f = f; st.cola = []; st.q = null; }
  }
  if (!st.q) siguiente();
  pintarEntreno(v);
}
function pintarEntreno(v) {
  const q = st.q, ver = st.resp !== null;
  v.innerHTML = `<header class="cab"><h1>Entrenar</h1><p class="lead">Preguntas de exámenes reales, corregidas al momento. Con las teclas 1 a 4 respondes y con Intro pasas.</p>
    <label class="filtro">Qué practicar <select><option value="todo">Todo el banco (${PREG.length})</option><option value="fallos">Mis fallos (${Object.keys(datosIta().fallos).length})</option>${TEMAS.filter(t => POR_TEMA[t.n]).map(t => `<option value="${t.n}">${t.n || 'C'}. ${esc(t.titulo)} (${POR_TEMA[t.n].length})</option>`).join('')}</select></label></header>
    ${q ? `<div class="ficha-q"><p class="meta-q">Examen ${q.e}, pregunta ${q.n}. Tema ${q.t || 'común'}: ${esc(titulo(q.t))}</p><p class="enunciado">${esc(q.q)}</p>
      <div class="opciones">${opciones(q, st.resp, ver)}</div>
      ${ver && q.nota ? `<div class="apunte nota-q">${q.nota}</div>` : ''}
      <div class="cta"><button type="button" class="btn btn-main" data-sig>${ver ? 'Siguiente' : 'Saltar'}</button>${ver ? `<a class="btn btn-sec" href="#/tema?id=${temaIta(q.t)}&v=apuntes">Repasar el tema</a>` : ''}</div></div>`
    : `<div class="ficha-q"><p>${st.f === 'fallos' ? 'No tienes fallos pendientes.' : 'Este tema no tiene preguntas en los exámenes.'}</p></div>`}
    <p class="marcador" aria-live="polite">Esta sesión: ${st.ok} aciertos y ${st.ko} fallos.</p>`;
  const sel = $('select', v);
  sel.value = String(st.f);
  sel.onchange = () => { st.f = /^\d+$/.test(sel.value) ? +sel.value : sel.value; st.cola = []; siguiente(); pintarEntreno(v); };
  $$('.opcion', v).forEach(b => b.onclick = () => responder(v, +b.dataset.j));
  const s = $('[data-sig]', v);
  if (s) s.onclick = () => { siguiente(); pintarEntreno(v); };
}
function responder(v, j) {
  if (st.resp !== null || !st.q) return;
  st.resp = j;
  const ok = j === st.q.a;
  st[ok ? 'ok' : 'ko']++;
  anotar(st.q, ok);
  pintarEntreno(v);
}
export function teclasIta(e, v) {
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  const j = '1234'.indexOf(e.key);
  if (j >= 0) responder(v, j);
  else if (e.key === 'Enter' && st.resp !== null && !e.target.closest('a,button')) { siguiente(); pintarEntreno(v); }
}

// ---------- Ejercicios sin límite ----------
const gen = {tipo: 'todos', e: null, orden: [], resp: null, n: 0, ok: 0};
function otro() {
  gen.e = generar(gen.tipo === 'todos' ? undefined : +gen.tipo);
  gen.resp = null;
  gen.orden = barajar([0, 1, 2, 3]);
}
export function itaIlimitados(v) {
  if (!gen.e) otro();
  const e = gen.e, ver = gen.resp !== null;
  const boton = (oi, pos) => {
    const estado = ver ? (oi === 0 ? 'ok' : pos === gen.resp ? 'ko' : '') : '';
    const marca = estado ? `<span class="o-marca">${estado === 'ok' ? 'Correcta' : 'Tu respuesta'}</span>` : '';
    return `<button type="button" class="opcion" data-pos="${pos}" data-estado="${estado}"><span class="o-letra">${LETRAS[pos]}</span><span class="o-txt">${esc(e.o[oi])}</span>${marca}</button>`;
  };
  v.innerHTML = `<header class="cab"><h1>Ejercicios sin límite</h1><p class="lead">Se generan al momento con números nuevos, así que no se acaban. Para practicar el cálculo que luego cae en el test y en los supuestos.</p>
    <label class="filtro">Qué practicar <select><option value="todos">Todos los tipos (${GENERADORES.length})</option>${GENERADORES.map((g, i) => `<option value="${i}">${g.k} (tema ${g.t})</option>`).join('')}</select></label></header>
    <div class="ficha-q"><p class="meta-q">${e.k}. Tema ${e.t}: ${esc(titulo(e.t))}</p><p class="enunciado">${esc(e.q)}</p>
      <div class="opciones">${gen.orden.map(boton).join('')}</div>
      ${ver ? `<p class="solucion" role="status">${esc(e.s)}</p>` : ''}
      <div class="cta"><button type="button" class="btn btn-main" data-sig>Otro ejercicio</button><a class="btn btn-sec" href="#/tema?id=${temaIta(e.t)}&v=apuntes">Repasar el tema</a></div></div>
    <p class="marcador" aria-live="polite">Esta sesión: ${gen.ok} de ${gen.n} bien.</p>`;
  const sel = $('select', v);
  sel.value = gen.tipo;
  sel.onchange = () => { gen.tipo = sel.value; otro(); itaIlimitados(v); };
  $$('.opcion', v).forEach(b => b.onclick = () => {
    if (gen.resp !== null) return;
    gen.resp = +b.dataset.pos;
    gen.n++;
    const ok = gen.orden[gen.resp] === 0;
    if (ok) gen.ok++;
    anotar(e, ok);
    itaIlimitados(v);
  });
  $('[data-sig]', v).onclick = () => { otro(); itaIlimitados(v); };
}

// ---------- Simulacro ----------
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
    sim.qs.forEach((q, i) => { if (sim.r[i] !== undefined) anotar(q, sim.r[i] === q.a); });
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
