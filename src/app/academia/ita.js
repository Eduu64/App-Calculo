// Curso ITA Armada (Ingenieros Técnicos de Arsenales, Informática).
import ITA from '../data/ita.json';
import {personaje} from '../arte.js';
import {$, $$, esc, fmt, reducido, reloj} from '../ui.js';
import {generar, GENERADORES} from './ita-gen.js';
import {escenaPanorama} from './escenas.js';
import {rutaHTML, ruta} from './guia.js';
import {contadores} from './fx.js';
import {indiceLateral} from './detalles.js';

let espia;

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
export function datosIta() {
  if (!mem) {
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; }
    mem = {hechos: [], fallos: {}, temas: {}, sims: [], ...mem};
  }
  return mem;
}
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* modo privado */ } };
function anotar(q, ok) {
  const d = datosIta(), r = d.temas[q.t] ??= {n: 0, ok: 0};
  r.n++; if (ok) r.ok++;
  if (q.id) { if (ok) delete d.fallos[q.id]; else d.fallos[q.id] = 1; }
  guardar();
}
const barajar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

export const PASOS = [
  {t: 'Solicitud', d: 'Solo por internet, en el servicio de inscripción en pruebas selectivas (modelo 790). El plazo es de 20 días hábiles desde que sale en el BOE. La convocatoria de 2026 se publicó el 25 de noviembre de 2026.'},
  {t: 'Primer ejercicio', d: '70 preguntas con 4 respuestas, de temas comunes y del programa, en 90 minutos. Puntúa de 0 a 35 y hay que llegar a 17,5. Cada fallo resta un 25 %. En Informática puedes conservar la nota de la convocatoria anterior.'},
  {t: 'Supuestos', d: 'Cinco supuestos teórico-prácticos en 90 minutos. Máximo 45 puntos, 9 por supuesto. Hay que llegar a 22,5.'},
  {t: 'Inglés', d: '50 preguntas en 60 minutos, de 0 a 5 puntos, y no elimina. Con un B2 o superior de los últimos cinco años puedes acreditarlo en vez de examinarte: B2 suma 2,5, C1 3,75 y C2 5.'}
];

const barras = temas => `<ol class="cae">${temas.map(t => `<li><span>${esc(t.titulo)}</span><i style="width:${(POR_TEMA[t.n]?.length || 0) / MAX * 100}%"></i><b>${POR_TEMA[t.n]?.length || 0}</b></li>`).join('')}</ol>`;

export function itaInicio(v) {
  if (v.dataset.listo) return;
  v.dataset.listo = 1;
  const top = [...TEMAS].sort((a, b) => (POR_TEMA[b.n]?.length || 0) - (POR_TEMA[a.n]?.length || 0)).slice(0, 8);
  v.innerHTML = `
  <section class="mar">${escenaPanorama()}<div class="focos" aria-hidden="true"></div>
    <div class="mar-txt"><h1>ITA Armada</h1><p>Ingenieros Técnicos de Arsenales, especialidad Informática. Para estudiar por tu cuenta: temario completo, preguntas de exámenes reales, ejercicios sin límite y simulacro.</p>
    <div class="cta"><a class="btn btn-main" href="#/ita-temario">Estudiar el temario</a><a class="btn btn-claro" href="#/ita-ilimitados">Ejercicios sin límite</a><a class="btn btn-claro" href="#/ita-simulacro">Hacer un simulacro</a></div></div>
    <div class="mar-pj">${personaje('ada', 'feliz')}</div></section>
  <section class="numeros" aria-label="Contenido del curso"><p><b data-cuenta="${TEMAS.length}">${TEMAS.length}</b> temas con teoría y chuleta</p><p><b data-cuenta="${PREG.length}">${PREG.length}</b> preguntas reales</p><p><b data-cuenta="${EXAMENES}">${EXAMENES}</b> exámenes, de 2019 a 2025</p></section>
  ${rutaHTML({guia: 'ada', quien: 'La ingeniera Ada', pasos: PASOS, fuente: 'Resoluciones BOE-A-2025-24968 y BOE-A-2026-24731, con el mismo programa. Comprueba siempre la convocatoria vigente.'})}
  <section class="bloque"><h2>Lo que más cae</h2><p class="lead">Preguntas por tema en los ${EXAMENES} exámenes.</p>${barras(top)}</section>`;
  ruta(v, PASOS);
  contadores(v);
}

// ---------- Temario ----------
let busca = '';
const plano = s => s.replace(/<[^>]+>/g, ' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
let indiceTexto;
export function itaTemario(v, params) {
  if (params.t !== undefined) return tema(v, +params.t, params.p || 'teoria');
  indiceTexto ??= TEMAS.map(t => plano(`${t.n} ${t.titulo} ${t.teoria} ${t.chuleta}`));
  v.innerHTML = `<header class="cab"><h1>Temario de Informática</h1><p class="lead">Los temas comunes y los 48 del programa. Cada uno con teoría, chuleta y sus preguntas reales.</p>
    <input type="search" class="buscador" placeholder="Buscar en todo el temario (por ejemplo: interbloqueo, ACID, DHCP)" aria-label="Buscar en el temario" value="${esc(busca)}"></header>
    <p class="hallados" aria-live="polite"></p><div class="t-cards"></div>`;
  const lista = $('.t-cards', v), pinta = () => {
    const f = plano(busca.trim()), hechos = new Set(datosIta().hechos);
    const res = TEMAS.filter((t, i) => !f || indiceTexto[i].includes(f));
    $('.hallados', v).textContent = f ? `${res.length} temas contienen «${busca.trim()}».` : `${hechos.size} de ${TEMAS.length} estudiados.`;
    lista.innerHTML = res.map(t => `<a class="t-card ${hechos.has(t.n) ? 'hecho' : ''}" href="#/ita-temario?t=${t.n}"><span class="t-num">${t.n || 'C'}</span><span><b>${esc(t.titulo)}</b><span class="t-meta">${POR_TEMA[t.n]?.length || 0} preguntas reales${hechos.has(t.n) ? '. Estudiado' : ''}</span><i class="peso" style="width:${(POR_TEMA[t.n]?.length || 0) / MAX * 100}%"></i></span></a>`).join('');
  };
  $('.buscador', v).oninput = e => { busca = e.target.value; pinta(); };
  pinta();
}

function tema(v, n, parte) {
  const i = TEMAS.findIndex(t => t.n === n), t = TEMAS[i] ?? TEMAS[0], hecho = datosIta().hechos.includes(t.n), qs = POR_TEMA[t.n] || [];
  const paso = (o, r) => o ? `<a class="btn btn-sec" href="#/ita-temario?t=${o.n}">${r}: ${o.n || 'C'}</a>` : '<span></span>';
  v.innerHTML = `<nav class="migas" aria-label="Estás en"><a href="#/ita-temario">Temario</a> / <span>Tema ${t.n || 'común'}</span></nav>
    <header class="cab"><h1>${esc(t.titulo)}</h1><p class="lead">${qs.length} preguntas en los exámenes reales.</p>
    <div class="chips" role="group" aria-label="Qué ver">
      ${[['teoria', 'Teoría'], ['chuleta', 'Chuleta']].map(([k, l]) => `<a class="chip" aria-current="${k === parte}" href="#/ita-temario?t=${t.n}&p=${k}">${l}</a>`).join('')}
      <a class="chip" href="#/ita-entrenar?f=${t.n}">Test (${qs.length})</a>
      <button type="button" class="chip" data-imprimir>Imprimir</button>
      <button type="button" class="chip" data-hecho aria-pressed="${hecho}">${hecho ? 'Estudiado' : 'Marcar como estudiado'}</button></div></header>
    <div class="tema-grid"><aside class="tema-indice"><p class="ti-tit">En este tema</p><ol></ol></aside>
      <div class="tema-cuerpo"><article class="apunte">${parte === 'chuleta' ? t.chuleta : t.teoria}</article></div></div>
    <div class="pasar">${paso(TEMAS[i - 1], 'Anterior')}${paso(TEMAS[i + 1], 'Siguiente')}</div>`;
  // La barra lateral sale de los apartados del propio tema.
  const titulos = $$('.apunte h3', v);
  titulos.forEach((h, j) => { h.id = `ap-${j}`; h.classList.add('ts'); });
  if (titulos.length > 1) $('.tema-indice ol', v).innerHTML = titulos.map(h => `<li><a href="#/ita-temario?t=${t.n}" data-ir="${h.id}">${esc(h.textContent)}</a></li>`).join('');
  else { $('.tema-indice', v).remove(); $('.tema-grid', v).classList.add('sin-indice'); }
  espia?.disconnect(); espia = indiceLateral(v);
  $('[data-hecho]', v).onclick = () => {
    const d = datosIta(); d.hechos = hecho ? d.hechos.filter(x => x !== t.n) : [...d.hechos, t.n]; guardar(); tema(v, t.n, parte);
  };
  $('[data-imprimir]', v).onclick = () => print();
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
      <div class="cta"><button type="button" class="btn btn-main" data-sig>${ver ? 'Siguiente' : 'Saltar'}</button>${ver ? `<a class="btn btn-sec" href="#/ita-temario?t=${q.t}">Repasar el tema</a>` : ''}</div></div>`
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
      <div class="cta"><button type="button" class="btn btn-main" data-sig>Otro ejercicio</button><a class="btn btn-sec" href="#/ita-temario?t=${e.t}">Repasar el tema</a></div></div>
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
    guardar(); itaSimulacro(v); scrollTo({top: 0});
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
    <section class="numeros"><p><b>${d.hechos.length}/${TEMAS.length}</b> temas estudiados</p><p><b>${n}</b> preguntas contestadas</p><p><b>${n ? Math.round(ok / n * 100) + ' %' : 'Sin datos'}</b> de acierto</p></section>
    <section class="bloque"><h2>Puntos débiles</h2>${debiles.length ? `<ol class="historial">${debiles.map(([t, x]) => `<li><span>${esc(titulo(+t))}</span><b>${Math.round(x.ok / x.n * 100)} %</b><a class="btn btn-sec" href="#/ita-entrenar?f=${t}">Reforzar</a></li>`).join('')}</ol>` : '<p>Cuando contestes al menos tres preguntas de un tema y falles más de una de cada cuatro, aparecerá aquí.</p>'}
    <div class="cta">${Object.keys(d.fallos).length ? `<a class="btn btn-main" href="#/ita-entrenar?f=fallos">Repasar mis ${Object.keys(d.fallos).length} fallos</a>` : '<a class="btn btn-main" href="#/ita-entrenar">Contestar preguntas</a>'}<button type="button" class="btn btn-peligro" data-borrar>Borrar progreso de ITA</button></div></section>`;
  $('[data-borrar]', v).onclick = () => { if (confirm('¿Borrar todo tu progreso de ITA en este navegador?')) { mem = null; localStorage.removeItem(KEY); itaProgreso(v); } };
}
