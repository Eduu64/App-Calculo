// Curso ITA Armada (Ingenieros Técnicos de Arsenales, Informática).
import {enl} from '../enlace.js';
import ITA from '../data/ita.json';
import {personaje} from '../arte.js';
import {$, $$, esc, fmt, reducido, reloj} from '../ui.js';
import {generar, GENERADORES} from './ita-gen.js';
import {generarPractico, aciertaPractico, PRACTICOS} from './ita-practico-gen.js';
import {banda} from '../estudio/hoja.js';
import {landingIta, activar} from '../landing/landing.js';
import {temaIta, deOp} from '../estudio/temas.js';
import {estado, sanear, contarPregunta, anotarSeguridad} from '../estudio/datos.js';
import {segurHTML, atarSegur, trasSegur} from '../estudio/seguridad.js';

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
  const top = TEMAS.map(t => ({n: t.n, titulo: t.titulo, c: POR_TEMA[t.n]?.length || 0, url: `#/tema?id=${enl(temaIta(t.n))}${t.n ? '' : '&v=apuntes'}`})).sort((a, b) => b.c - a.c).slice(0, 8);
  v.innerHTML = landingIta({pasos: PASOS, puntos: ['', '35 puntos', '45 puntos', '5 puntos'], top, preguntas: PREG.length, examenes: EXAMENES,
    fuente: 'Resoluciones BOE-A-2025-24968 y BOE-A-2026-24731, con el mismo programa. Comprueba siempre la convocatoria vigente.'});
  activar(v);
}

// ---------- Entrenar ----------
const st = {f: 'todo', cola: [], q: null, resp: null, niv: '', ok: 0, ko: 0};
function siguiente() {
  if (!st.cola.length) {
    const pool = st.f === 'todo' ? PREG : st.f === 'fallos' ? Object.keys(datosIta().fallos).map(id => porId.get(id)).filter(Boolean) : POR_TEMA[st.f] || [];
    st.cola = barajar(pool);
  }
  st.q = st.cola.pop() || null; st.resp = null; st.niv = '';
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
      ${ver ? '' : segurHTML(st.niv)}<div class="opciones">${opciones(q, st.resp, ver)}</div>
      ${ver ? trasSegur(st.niv, st.resp === q.a, false) : ''}
      ${ver && q.nota ? `<div class="apunte nota-q">${q.nota}</div>` : ''}
      <div class="cta"><button type="button" class="btn btn-main" data-sig>${ver ? 'Siguiente' : 'Saltar'}</button>${ver ? `<a class="btn btn-sec" href="#/tema?id=${enl(temaIta(q.t))}&v=apuntes">Repasar el tema</a>` : ''}</div></div>`
    : `<div class="ficha-q"><p>${st.f === 'fallos' ? 'No tienes fallos pendientes.' : 'Este tema no tiene preguntas en los exámenes.'}</p></div>`}
    <p class="marcador" aria-live="polite">Esta sesión: ${st.ok} aciertos y ${st.ko} fallos.</p>`;
  const sel = $('select', v);
  sel.value = String(st.f);
  sel.onchange = () => { st.f = /^\d+$/.test(sel.value) ? +sel.value : sel.value; st.cola = []; siguiente(); pintarEntreno(v); };
  atarSegur(v, x => { st.niv = x; });
  $$('.opcion', v).forEach(b => b.onclick = () => responder(v, +b.dataset.j));
  const s = $('[data-sig]', v);
  if (s) s.onclick = () => { siguiente(); pintarEntreno(v); };
}
function responder(v, j) {
  if (st.resp !== null || !st.q) return;
  st.resp = j;
  const ok = j === st.q.a;
  st[ok ? 'ok' : 'ko']++;
  if (st.niv) anotarSeguridad('ita', st.niv, ok);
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
// Dos bancos de ejercicios: los del segundo ejercicio se escriben; los del test tienen opciones.
const prac = {tipo: 'todos', e: null, resp: null, ver: false, txt: '', n: 0, ok: 0};
const otroPrac = () => { prac.e = generarPractico(prac.tipo === 'todos' ? undefined : +prac.tipo); prac.resp = null; prac.ver = false; prac.txt = ''; };
let modoGen = 'practico';
const cabGen = () => `${banda('ita', 'Ejercicios sin límite', `<p>${modoGen === 'practico' ? 'Con números nuevos cada vez y solo de lo que ha caído en el segundo ejercicio. Escribe el resultado, como en el examen.' : 'Cálculos de los temas del test, con números nuevos cada vez. En los siete exámenes prácticos que hemos reunido solo han caído el cambio de base y la espera media.'}</p>`)}
    <div class="chips xt-op" role="group" aria-label="Para qué ejercicio"><button type="button" class="chip" data-modo="practico" aria-pressed="${modoGen === 'practico'}">Para los supuestos <b>${PRACTICOS.length}</b></button><button type="button" class="chip" data-modo="test" aria-pressed="${modoGen === 'test'}">Para el test <b>${GENERADORES.length}</b></button></div>`;
const atarModo = v => $$('[data-modo]', v).forEach(b => { b.onclick = () => { modoGen = b.dataset.modo; itaIlimitados(v); $(`[data-modo=${modoGen}]`, v).focus({preventScroll: true}); }; });
function practicoSinLimite(v) {
  if (!prac.e) otroPrac();
  const e = prac.e, visto = prac.ver, bien = prac.resp === true, cae = PRACTICOS.find(g => g.k === e.k).cae;
  v.innerHTML = `${cabGen()}<div class="pn-aj"><label class="filtro">Tipo de ejercicio <select><option value="todos">Todos, mezclados</option>${PRACTICOS.map((g, i) => `<option value="${i}">${g.k}</option>`).join('')}</select></label></div>
    <article class="ficha-q pn"><p class="meta-q">Ha caído en ${cae} de 7 exámenes</p><h2>${e.k}</h2><p class="p-enun gx-q">${esc(e.q)}</p>
      ${e.tabla ? `<div class="tabla gx-t"><table><thead><tr>${e.tabla[0].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${e.tabla.slice(1).map(f => `<tr>${f.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
      <form class="gx-f"><label class="sr" for="gx-r">Tu resultado</label><input id="gx-r" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Tu resultado"${visto ? ' disabled' : ''}><span>${e.u}</span>${visto ? '' : '<button class="btn btn-sec">Comprobar</button>'}</form>
      <p class="pn-r ${bien ? 'si' : prac.resp === false ? 'no' : ''}" role="status">${bien ? 'Correcto.' : prac.resp === false && !visto ? 'No coincide. Repásalo o mira cómo se hace.' : ''}</p>
      ${visto ? `<div class="pn-s"><p><b>Resultado: ${esc(e.r)}${e.u ? ` ${e.u}` : ''}</b></p><ol>${e.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
      <div class="cta">${visto ? '' : '<button type="button" class="btn btn-sec" data-ver>Ver cómo se hace</button>'}<button type="button" class="btn btn-main" data-sig>Otro ejercicio</button><a class="btn btn-sec" href="#/tema?id=${enl(e.c)}">Abrir la clase</a></div></article>
    <p class="marcador" aria-live="polite">Esta sesión: ${prac.ok} de ${prac.n} bien.</p>
    <p>SQL, algoritmos, Excel y NATURAL también caen, pero se redactan. Practícalos en <a href="#/supuestos?op=ita">Supuestos</a>.</p>`;
  const sel = $('select', v), inp = $('#gx-r', v); sel.value = prac.tipo; inp.value = prac.txt;
  const cuenta = ok => { if (prac.resp !== null) return; prac.n++; if (ok) prac.ok++; contarPregunta('ita', ok); };
  const pinta = foco => { itaIlimitados(v); $(foco, v)?.focus({preventScroll: true}); };
  sel.onchange = () => { prac.tipo = sel.value; otroPrac(); pinta('select'); };
  $('form', v).onsubmit = ev => {
    ev.preventDefault(); if (visto || !inp.value.trim()) return;
    const ok = aciertaPractico(e, inp.value); cuenta(ok);
    prac.txt = inp.value; prac.resp = ok; if (ok) prac.ver = true;
    pinta(ok ? '[data-sig]' : '#gx-r');
  };
  $('[data-ver]', v)?.addEventListener('click', () => { cuenta(false); prac.resp ??= false; prac.txt = inp.value; prac.ver = true; pinta('[data-sig]'); });
  $('[data-sig]', v).onclick = () => { otroPrac(); pinta('#gx-r'); };
  atarModo(v);
}
export function itaIlimitados(v) {
  if (modoGen === 'practico') return practicoSinLimite(v);
  if (!gen.e) otro();
  const e = gen.e, ver = gen.resp !== null;
  const boton = (oi, pos) => {
    const estado = ver ? (oi === 0 ? 'ok' : pos === gen.resp ? 'ko' : '') : '';
    const marca = estado ? `<span class="o-marca">${estado === 'ok' ? 'Correcta' : 'Tu respuesta'}</span>` : '';
    return `<button type="button" class="opcion" data-pos="${pos}" data-estado="${estado}"><span class="o-letra">${LETRAS[pos]}</span><span class="o-txt">${esc(e.o[oi])}</span>${marca}</button>`;
  };
  v.innerHTML = `${cabGen()}<div class="pn-aj">
    <label class="filtro">Tipo de ejercicio <select><option value="todos">Todos los tipos (${GENERADORES.length})</option>${GENERADORES.map((g, i) => `<option value="${i}">${g.k} (tema ${g.t})</option>`).join('')}</select></label></div>
    <div class="ficha-q"><p class="meta-q">${e.k}. Tema ${e.t}: ${esc(titulo(e.t))}</p><p class="enunciado">${esc(e.q)}</p>
      <div class="opciones">${gen.orden.map(boton).join('')}</div>
      ${ver ? `<p class="solucion" role="status">${esc(e.s)}</p>` : ''}
      <div class="cta"><button type="button" class="btn btn-main" data-sig>Otro ejercicio</button><a class="btn btn-sec" href="#/tema?id=${enl(temaIta(e.t))}&v=apuntes">Repasar el tema</a></div></div>
    <p class="marcador" aria-live="polite">Esta sesión: ${gen.ok} de ${gen.n} bien.</p>`;
  const sel = $('select', v);
  sel.value = gen.tipo; atarModo(v);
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
