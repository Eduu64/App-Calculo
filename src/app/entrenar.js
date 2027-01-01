import {BANCO, TOP, AREAS, area, encaja, generada, preparar, barajar, simulacro, debiles, porId, DATA} from './banco.js';
import {datos, registrar, registrarSimulacro} from './store.js';
import {personaje} from './arte.js';
import {anotarSeguridad, responder, apuntarFallo} from './estudio/datos.js';
import {cargar} from './estudio/temas.js';
import {motivoHTML, atarMotivo} from './estudio/motivo.js';
import {segurHTML, atarSegur, trasSegur} from './estudio/seguridad.js';
import {$, $$, esc, fmt, mates, prioridad, reloj, transicion} from './ui.js';

const LETRAS = 'ABCD';
const nombreTema = t => TOP[t]?.[0] ?? t;

function opciones(q, elegida, revelar) {
  return q.perm.map((oi, pos) => {
    let estado = '';
    if (revelar) { if (oi === 0) estado = 'ok'; else if (pos === elegida) estado = 'ko'; }
    else if (pos === elegida) estado = 'sel';
    const marca = estado === 'ok' ? '<span class="o-marca">Correcta</span>' : estado === 'ko' ? '<span class="o-marca">Tu respuesta</span>' : '';
    return `<button type="button" class="opcion" data-pos="${pos}" data-estado="${estado}" ${revelar ? 'aria-disabled="true"' : ''}><span class="o-letra">${LETRAS[pos]}</span><span class="o-txt">${q.o[oi]}${revelar && oi && q.x?.[oi] ? `<small class="o-x">${q.x[oi]}</small>` : ''}</span>${marca}</button>`;
  }).join('');
}

function filtroSelect(actual) {
  const grupos = [['Bloques', [['all', 'Todas las materias'], ['mat', 'Matemáticas'], ['fis', 'Física'], ['ing', 'Inglés'], ['A', 'Prioridad A (Mates y Física)'], ['B', 'Prioridad B'], ['C', 'Prioridad C']]]];
  for (const [a, n] of Object.entries(AREAS)) {
    const temas = DATA.T.filter(t => t.a === a).map(t => [`tema:${t.id}`, t.n]);
    const etiquetas = Object.keys(TOP).filter(t => area(t) === a && !(a === 'mat' && temas.length)).map(t => [t, nombreTema(t)]);
    grupos.push([n, a === 'mat' ? temas : a === 'fis' ? [...temas, ...etiquetas.filter(([t]) => TOP[t][2] === 'f-mec')] : etiquetas]);
  }
  return `<select id="f-sel">${grupos.map(([g, ops]) => `<optgroup label="${g}">${ops.map(([k, l]) => `<option value="${k}" ${k === actual ? 'selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>`).join('')}</select>`;
}

// ---------- Entrenamiento libre ----------
const st = {f: 'all', modo: 'libre', que: 'alterna', turno: 0, q: null, resp: null, niv: '', ses: {ok: 0, ko: 0, bl: 0}, orden: [], clave: '', vistas: new Set()};
let pide = 0;

const TODAS = Object.keys(TOP), QUE = {alterna: 'Alternar', reales: 'Sin generadas', nuevas: 'Solo generadas'};
let lab = null;
/** Pregunta con números nuevos: de cálculo salen sobre todo del laboratorio y del resto, de los generadores propios. */
function nueva(tags) {
  const m = tags.filter(t => lab?.cubre(t));
  const q = m.length && Math.random() < .65 * m.length / tags.length + .1 ? lab.deLaboratorio(m) : null;
  if (q) return q;
  for (const t of barajar(tags)) { const g = generada(t); if (g) return g; }
  return m.length ? lab.deLaboratorio(m) : null;
}
// Tema del programa al que corresponde cada etiqueta: allí están las preguntas de exámenes oficiales.
const TEMAS_DE = {m15: [1], m2: [2], m1: [3], m4: [4], m3: [5], m5: [6], m6: [7], m7: [8], m8: [9], m9: [10, 11], m10: [12, 14], m12: [13], m13: [15], m14: [16], 'f-cin': [17], 'f-rel': [18], 'f-est': [19], 'f-din': [20], 'f-te': [21], 'f-sol': [22], 'f-grav': [23], 'f-flu': [24], 'f-cal': [25], 'f-ter': [26], 'f-ond': [27], 'f-ele': [28], 'f-mag': [29], 'f-em': [30]};
/** Preguntas de examen (oficiales o adaptadas) que aún no han salido en esta sesión. Mira los temas de seis en seis para no cargarlos todos. */
async function deExamen(tags) {
  const ts = barajar(tags.flatMap(t => (TEMAS_DE[t] || []).map(n => [t, `ing-${String(n).padStart(2, '0')}`])));
  for (let i = 0; i < ts.length; i += 6) {
    const l = (await Promise.all(ts.slice(i, i + 6).map(async ([t, id]) => { try { return (await cargar(id)).test.filter(q => q.pr === 'oficial' || q.pr === 'adaptada').map(q => ({...q, t, tema: id})); } catch { return []; } }))).flat().filter(q => !st.vistas.has(q.id));
    if (l.length) return barajar(l);
  }
  return [];
}
/** Alterna: primero una de examen, después una generada. Cuando se acaban las de examen, siguen las escritas para la academia. */
async function siguiente() {
  const mio = ++pide; st.niv = '';
  if (st.modo === 'fallos') { const l = barajar(Object.keys(datos().fallos).map(id => porId.get(id)).filter(Boolean)); st.q = l.length ? preparar(l[0]) : null; return true; }
  const deb = st.modo === 'debiles' ? debiles().slice(0, 5).map(x => x.t) : [], tags = deb.length ? deb : TODAS.filter(t => encaja(t, st.modo === 'debiles' ? 'all' : st.f));
  const toca = st.que === 'nuevas' || st.que === 'alterna' && st.turno % 2 === 1, clave = st.modo + tags.join();
  st.turno++;
  const escrita = async () => {
    if (!st.orden.length || st.clave !== clave) { const l = await deExamen(tags); st.orden = l.length ? l : barajar(BANCO.filter(q => tags.includes(q.t))); st.clave = clave; if (!l.length) st.vistas.clear(); }
    const q = st.orden.pop() || null; if (q?.tema) st.vistas.add(q.id); return q;
  };
  const q = toca ? nueva(tags) || await escrita() : await escrita() || (st.que === 'reales' ? null : nueva(tags));
  if (mio !== pide) return false;
  st.q = q && preparar(q); st.t0 = Date.now(); return true;
}
const sello = q => q.gen ? ['gen', q.lab ? 'Generada en el laboratorio' : 'Generada ahora'] : q.tema ? ['real', q.pr === 'oficial' ? 'De examen oficial' : 'De examen, adaptada'] : ['tipo', 'Escrita, tipo examen'];

export async function entrenar(v, params) {
  if (!lab) { v.innerHTML = '<p role="status">Preparando las preguntas…</p>'; try { lab = await import('./laboratorio-test.js'); } catch { /* sin él, quedan los demás generadores */ } if (v.hidden) return; }
  // Un enlace con filtro o modo empieza pregunta nueva: la respuesta anterior no puede quedarse puesta.
  const modo = params.modo || (params.f ? 'libre' : st.modo), f = params.f || st.f;
  if (f !== st.f || modo !== st.modo) Object.assign(st, {f, modo, q: null, resp: null, orden: [], turno: 0});
  if (st.q || await siguiente()) pintarEntreno(v);
}

function pintarEntreno(v) {
  const q = st.q, s = st.ses, tot = s.ok + s.ko + s.bl;
  const nota = tot ? Math.max(0, (s.ok - s.ko / 3) / tot * 100) : 0;
  const nFallos = Object.keys(datos().fallos).length;
  const respondida = st.resp !== null;
  const ok = respondida && st.resp >= 0 && q.perm[st.resp] === 0;
  v.innerHTML = `
  <header class="cab"><h1>Entrenar</h1><p class="lead">Una pregunta de examen real y, después, una generada con números nuevos. Cada respuesta se corrige al momento y cuenta para tus puntos débiles.</p></header>
  <div class="entreno">
    <aside class="panel" aria-label="Configuración">
      <div class="modos" role="group" aria-label="Modo">
        ${[['libre', 'Por tema'], ['debiles', 'Puntos débiles'], ['fallos', `Repaso de fallos (${nFallos})`]].map(([k, l]) => `<button type="button" class="chip" data-modo="${k}" aria-pressed="${st.modo === k}">${l}</button>`).join('')}
      </div>
      ${st.modo === 'libre' ? `<label>Qué practicar ${filtroSelect(st.f)}</label>
` : ''}${st.modo === 'fallos' ? '' : `
      <div class="modos" role="group" aria-label="Qué preguntas salen">${Object.entries(QUE).map(([k, l]) => `<button type="button" class="chip" data-que="${k}" aria-pressed="${st.que === k}">${l}</button>`).join('')}</div>`}
      <dl class="marcador">
        <div><dt>Aciertos</dt><dd>${s.ok}</dd></div><div><dt>Fallos</dt><dd>${s.ko}</dd></div><div><dt>En blanco</dt><dd>${s.bl}</dd></div>
        <div class="m-nota"><dt>Nota estilo examen</dt><dd>${fmt(nota)}<small> / 100</small></dd></div>
      </dl>
      <p class="nota-graf">La nota aplica aciertos − fallos/3 sobre las preguntas de esta sesión.</p>
      <a class="enlace" href="#/simulacro">Hacer un simulacro</a> <a class="enlace" href="#/laboratorio">Elegir nivel y tema en el laboratorio</a>
    </aside>
    ${q ? `<article class="pregunta" aria-live="polite">
      <div class="q-meta">${area(q.t) !== 'ing' ? prioridad(TOP[q.t]?.[1] ?? 'C') : ''}<span>${AREAS[area(q.t)]} · ${esc(nombreTema(q.t))}</span><span class="q-${sello(q)[0]}">${sello(q)[1]}</span></div>${q.ref ? `<p class="q-ref">${esc(q.ref)}</p>` : ''}
      <div class="q-txt">${q.q}</div>
      ${respondida ? '' : segurHTML(st.niv)}<div class="opciones" role="group" aria-label="Opciones">${opciones(q, st.resp, respondida)}</div>
      ${respondida && st.resp >= 0 ? trasSegur(st.niv, ok, false) : ''}
      ${respondida ? `<div class="sol sol-${st.resp === -1 ? 'bl' : ok ? 'ok' : 'ko'}">
        ${personaje(area(q.t) === 'ing' ? 'speak' : area(q.t) === 'fis' ? 'newton' : 'integral', st.resp === -1 ? 'firme' : ok ? 'feliz' : 'triste')}
        <div><p class="sol-tit">${st.resp === -1 ? 'En blanco.' : ok ? '¡Correcta!' : 'Incorrecta.'}</p><div>${q.s}</div>${q.tema ? `<a class="enlace" href="#/tema?id=${q.tema}&v=completo">Ver esto en el tema</a>` : ''}</div></div>${st.resp >= 0 && !ok && !q.gen ? motivoHTML(idDiario(q)) : ''}` : ''}
      <div class="q-acc">${respondida ? '' : `<button type="button" class="btn btn-sec" id="blanco">Dejar en blanco</button>`}
        <button type="button" class="btn btn-main" id="sig">${respondida ? 'Siguiente pregunta' : 'Saltar'}</button></div>
      <p class="atajos">Atajos: <kbd>1</kbd>–<kbd>4</kbd> o <kbd>A</kbd>–<kbd>D</kbd> para contestar, <kbd>Intro</kbd> para seguir.</p>
    </article>` : `<div class="vacio">${personaje('integral', 'feliz')}<div><h2>${st.modo === 'fallos' ? 'No tienes fallos pendientes' : 'No hay preguntas para este filtro'}</h2><p>${st.modo === 'fallos' ? 'Cada pregunta que falles aparecerá aquí hasta que la aciertes.' : 'Prueba con otro tema o bloque.'}</p></div></div>`}
  </div>`;
  $$('[data-modo]', v).forEach(b => b.onclick = () => { st.modo = b.dataset.modo; st.resp = null; st.orden = []; st.turno = 0; siguiente().then(ok => ok && transicion(() => pintarEntreno(v))); });
  const sel = $('#f-sel', v); if (sel) sel.onchange = () => { st.f = sel.value; st.resp = null; st.orden = []; st.turno = 0; history.replaceState(null, '', `#/entrenar?f=${encodeURIComponent(st.f)}`); siguiente().then(ok => ok && pintarEntreno(v)); };
  $$('[data-que]', v).forEach(b => b.onclick = () => { Object.assign(st, {que: b.dataset.que, turno: 0, resp: null}); siguiente().then(ok => { if (!ok) return; pintarEntreno(v); $(`[data-que=${st.que}]`, v)?.focus({preventScroll: true}); }); });
  if (q) {
    atarSegur(v, x => { st.niv = x; }); atarMotivo(v);
    $$('.opcion', v).forEach(b => b.onclick = () => contestar(v, +b.dataset.pos));
    const bl = $('#blanco', v); if (bl) bl.onclick = () => { st.resp = -1; s.bl++; pintarEntreno(v); };
    $('#sig', v).onclick = () => avanzar(v);
  }
  mates(v);
}
const TEMA = {T1: 2, T2: 3, T3: 5, T4: 4, T5: 6, T6: 7, T7: 8, T8: 9, T9: 10, T10: 12, T11: 15, EDP: 15, T12: 13, T15: 1, CIN: 17, EST: 19, DIN: 20, TE: 21, SR: 22, GRAV: 23, FLU: 24, CAL: 25, TER: 26, OND: 27, ELE: 28, MAG: 29, EM: 30};
/** Nombre en el diario de errores: el de la pregunta del tema o, si es del banco antiguo, el del tema al que corresponde su materia. */
const idDiario = q => q.tema ? q.id : `ing-${TEMA[q.t] ? String(TEMA[q.t]).padStart(2, '0') : 'otros'}/z-${q.id}`;
function contestar(v, pos) {
  if (st.resp !== null) return;
  st.resp = pos; const ok = st.q.perm[pos] === 0;
  ok ? st.ses.ok++ : st.ses.ko++;
  // Las de los temas van también al cuaderno de fallos y al avance del tema.
  if (st.q.tema) { responder(st.q, ok, Math.min(600, (Date.now() - st.t0) / 1000), st.niv, st.q.perm[pos]); registrar({t: st.q.t}, ok, false); }
  else { if (st.niv) anotarSeguridad('ing', st.niv, ok); registrar(st.q, ok); if (!ok && !st.q.gen) apuntarFallo(idDiario(st.q)); }
  pintarEntreno(v);
  $('.sol', v)?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
async function avanzar(v) { if (!await siguiente()) return; st.resp = null; transicion(() => pintarEntreno(v)); $('.pregunta', v)?.scrollIntoView({block: 'nearest'}); }
export function teclasEntreno(e, v) {
  if (!st.q || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,select,textarea')) return;
  const k = e.key.toLowerCase(), pos = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
  if (pos >= 0 && k.length === 1 && st.resp === null) { e.preventDefault(); contestar(v, pos); }
  else if (e.key === 'Enter' && st.resp !== null && !e.target.closest('button,a')) { e.preventDefault(); avanzar(v); }
}

// ---------- Simulacro ----------
let sim = null, tic = null;
const CONF = {mat: {n: 40}, fis: {n: 40}};

export function simulacroVista(v) {
  if (sim) return pintarSim(v);
  v.innerHTML = `
  <header class="cab"><h1>Simulacro cronometrado</h1><p class="lead">Como el examen: el reloj corre, las soluciones se ven al entregar y la nota se calcula con las reglas de cada prueba.</p></header>
  <div class="sim-elige">
    ${[['mat', 'Matemáticas', 'integral', 'Reparto de temas según su frecuencia real. 72 segundos por pregunta. Nota: aciertos − fallos/3, sobre 100.'],
       ['fis', 'Física', 'newton', 'Mecánica, electricidad y termodinámica pesan lo que pesan en el examen. 72 segundos por pregunta y la misma penalización.'],
       ['ing', 'Inglés', 'speak', 'Parte 1, comprensión escrita, y parte 2, gramática y vocabulario. Los errores no restan; apto con la mitad de aciertos o más.']]
      .map(([k, t, pj, d]) => `<article class="sim-op">${personaje(pj, 'firme')}<h2>${t}</h2><p>${d}</p>
        ${k !== 'ing' ? `<label>Preguntas <select data-n="${k}">${[20, 40, 60, 100].map(n => `<option ${n === CONF[k].n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : `<p class="nota-graf">El examen real tiene 2 partes de 30 preguntas y 50 minutos cada una. Aquí: 15 de comprensión y 30 de gramática, con 100 segundos por pregunta.</p>`}
        <button type="button" class="btn btn-main" data-go="${k}">Empezar ${t}</button></article>`).join('')}
  </div>`;
  $$('[data-n]', v).forEach(s => s.onchange = () => { CONF[s.dataset.n].n = +s.value; });
  $$('[data-go]', v).forEach(b => b.onclick = () => empezar(v, b.dataset.go));
}

function empezar(v, ar) {
  let qs, seg;
  if (ar === 'ing') {
    const lect = barajar(BANCO.filter(q => q.t === 'i-read')), gram = barajar(BANCO.filter(q => q.t === 'i-gram')).slice(0, 30);
    qs = [...lect, ...gram].map(preparar); seg = 100;
  } else { qs = simulacro(ar, CONF[ar].n); seg = 72; }
  sim = {ar, qs, resp: new Array(qs.length).fill(null), dudas: new Set(), i: 0, fin: Date.now() + qs.length * seg * 1000, hecho: false};
  clearInterval(tic);
  tic = setInterval(() => {
    if (!sim || sim.hecho) return clearInterval(tic);
    const left = sim.fin - Date.now(), el = document.getElementById('crono');
    if (left <= 0) { entregar(v); return; }
    if (el) { el.textContent = reloj(left); el.classList.toggle('poco', left < 300000); }
  }, 1000);
  transicion(() => pintarSim(v));
}

function resultado() {
  const ok = sim.qs.filter((q, i) => sim.resp[i] !== null && q.perm[sim.resp[i]] === 0).length;
  const ko = sim.resp.filter(r => r !== null).length - ok, bl = sim.qs.length - ok - ko;
  return {ok, ko, bl, nota: Math.max(0, (ok - ko / 3) / sim.qs.length * 100)};
}

function entregar(v) {
  sim.hecho = true; clearInterval(tic);
  sim.qs.forEach((q, i) => { if (sim.resp[i] !== null) registrar(q, q.perm[sim.resp[i]] === 0); });
  const r = resultado();
  registrarSimulacro({f: Date.now(), area: sim.ar, n: sim.qs.length, A: r.ok, E: r.ko, B: r.bl, nota: Math.round(r.nota * 10) / 10, apto: sim.ar === 'ing' ? r.ok >= sim.qs.length / 2 : undefined});
  sim.i = 0;
  transicion(() => pintarSim(v));
}

function pintarSim(v) {
  const q = sim.qs[sim.i], n = sim.qs.length;
  let cabecera;
  if (sim.hecho) {
    const r = resultado(), ing = sim.ar === 'ing', apto = r.ok >= n / 2;
    const porTema = {};
    sim.qs.forEach((x, i) => { const p = porTema[x.t] ??= {ok: 0, n: 0}; p.n++; if (sim.resp[i] !== null && x.perm[sim.resp[i]] === 0) p.ok++; });
    const peores = Object.entries(porTema).filter(([, p]) => p.n >= 2).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).slice(0, 3);
    const bueno = ing ? apto : r.nota >= 50;
    cabecera = `<section class="sim-res">
      ${personaje(ing ? 'speak' : sim.ar === 'fis' ? 'newton' : 'integral', bueno ? 'feliz' : 'triste')}
      <div><p class="r-nota">${ing ? `${r.ok} <small>de ${n} aciertos</small>` : `${fmt(r.nota)} <small>/ 100</small>`}</p>
      <p class="r-veredicto">${ing ? (apto ? 'Apto: has llegado a la mitad de aciertos.' : `No apto: te faltan ${Math.ceil(n / 2) - r.ok} aciertos para la mitad.`) : `${r.ok} aciertos, ${r.ko} fallos y ${r.bl} en blanco. Los fallos te han restado ${fmt(r.ko / 3)} aciertos.`}</p>
      ${peores.length ? `<p>Donde más has fallado: ${peores.map(([t, p]) => `<a href="#/entrenar?f=${t}">${esc(nombreTema(t))}</a> (${p.ok}/${p.n})`).join(', ')}.</p>` : ''}
      <div class="q-acc"><button type="button" class="btn btn-main" id="otro">Hacer otro simulacro</button><a class="btn btn-sec" href="#/progreso">Ver mi progreso</a></div></div></section>`;
  } else {
    cabecera = `<div class="sim-barra"><span class="crono" id="crono" aria-label="Tiempo restante">${reloj(sim.fin - Date.now())}</span>
      <span>Pregunta ${sim.i + 1} de ${n} · ${sim.resp.filter(r => r !== null).length} contestadas${sim.ar === 'ing' ? ` · Parte ${q.t === 'i-read' ? '1, comprensión' : '2, gramática'}` : ''}</span>
      <button type="button" class="btn btn-main" id="entregar">Entregar</button></div>`;
  }
  v.innerHTML = `<header class="cab"><h1>Simulacro de ${AREAS[sim.ar]}</h1></header>${cabecera}
  <nav class="sim-mapa" aria-label="Mapa de preguntas">${sim.qs.map((x, i) => {
    let e = '';
    if (sim.hecho) e = sim.resp[i] === null ? 'bl' : x.perm[sim.resp[i]] === 0 ? 'ok' : 'ko';
    else if (sim.resp[i] !== null) e = 'resp';
    return `<button type="button" data-i="${i}" data-estado="${e}" ${sim.dudas.has(i) ? 'data-duda' : ''} ${i === sim.i ? 'aria-current="true"' : ''} aria-label="Pregunta ${i + 1}">${i + 1}</button>`;
  }).join('')}</nav>
  <article class="pregunta">
    <div class="q-meta">${sim.hecho ? `<span>${esc(nombreTema(q.t))}</span>` : '<span>El tema se muestra al entregar</span>'}${q.gen ? '<span class="q-gen">Generada</span>' : ''}</div>
    <div class="q-txt">${q.q}</div>
    <div class="opciones">${opciones(q, sim.resp[sim.i], sim.hecho)}</div>
    ${sim.hecho ? `<div class="sol sol-${sim.resp[sim.i] === null ? 'bl' : q.perm[sim.resp[sim.i]] === 0 ? 'ok' : 'ko'}"><div>${q.s}</div></div>` : ''}
    <div class="q-acc">
      <button type="button" class="btn btn-sec" id="ant" ${sim.i === 0 ? 'disabled' : ''}>Anterior</button>
      ${sim.hecho ? '' : `<button type="button" class="btn btn-sec" id="borrar">Borrar respuesta</button><button type="button" class="btn btn-sec" id="duda" aria-pressed="${sim.dudas.has(sim.i)}">Marcar para revisar</button>`}
      <button type="button" class="btn btn-main" id="sigp" ${sim.i === n - 1 ? 'disabled' : ''}>Siguiente</button>
    </div>
  </article>`;
  const ir = i => { sim.i = i; pintarSim(v); };
  $$('.sim-mapa button', v).forEach(b => b.onclick = () => ir(+b.dataset.i));
  $('#ant', v).onclick = () => sim.i > 0 && ir(sim.i - 1);
  $('#sigp', v).onclick = () => sim.i < n - 1 && ir(sim.i + 1);
  if (!sim.hecho) {
    $$('.opcion', v).forEach(b => b.onclick = () => { sim.resp[sim.i] = +b.dataset.pos; ir(Math.min(n - 1, sim.i + (sim.i < n - 1 ? 1 : 0))); });
    $('#borrar', v).onclick = () => { sim.resp[sim.i] = null; pintarSim(v); };
    $('#duda', v).onclick = () => { sim.dudas.has(sim.i) ? sim.dudas.delete(sim.i) : sim.dudas.add(sim.i); pintarSim(v); };
    const ent = $('#entregar', v);
    ent.onclick = () => {
      const sin = sim.resp.filter(r => r === null).length;
      if (sin && !ent.dataset.confirmar) { ent.dataset.confirmar = 1; ent.textContent = `Quedan ${sin} sin contestar. Entregar igualmente`; return; }
      entregar(v);
    };
  } else $('#otro', v).onclick = () => { sim = null; simulacroVista(v); };
  mates(v);
}
export const simEnCurso = () => sim && !sim.hecho;
