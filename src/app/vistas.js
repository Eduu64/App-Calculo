import {enl} from './enlace.js';
import {personaje, ICONO} from './arte.js';
import {CIFRAS, CONVOCATORIAS, REQUISITOS, FASES, PRUEBAS, NO_VERIFICADO, FUENTES, ESTADO} from './data/oposicion.js';
import {DATA, TOP, PDF, FRECUENCIA, AREAS, area, debiles, BANCO, encaja, barajar, preparar} from './banco.js';
import {PLUS, FUENTES_TEMA} from './data/temario-plus.js';
import {BLOQUES, ORDEN_FICHAS, BOE_PROGRAMA, oficiales} from './data/programa.js';
import {landingIng, activar} from './landing/landing.js';
import {indiceLateral} from './academia/detalles.js';
import {ESQUEMAS} from './esquemas.js';
import {extra} from './estudio/temas.js';
import {banda} from './estudio/hoja.js';
import {contarPregunta} from './estudio/datos.js';
import {FAM, crearProblema, leerNumero, acierta} from '../generators/problemas.js';
import {datos, racha, borrar, exportar, importar, registrar} from './store.js';
import {$, $$, esc, fmt, mates, prioridad, reducido, carruselHTML, carruseles} from './ui.js';

// La copia publicada como artefacto no lleva los PDF: lo indica una meta en su HTML.
const HAY_PDF = !document.querySelector('meta[name="cipet-sin-pdf"]');

const fuente = (k, s) => {
  const f = FUENTES[k], e = ESTADO[s];
  return `<span class="fuente"><span class="estado estado-${e.cls}" title="${e.txt}">${e.txt}</span> <a href="${f.url}" rel="noopener noreferrer" target="_blank">${esc(f.ref)}</a></span>`;
};

// Barras horizontales de una sola serie: el color no codifica nada más que la magnitud.
function barras(filas, total, etiqueta = v => `${fmt(v / total * 100)} %`) {
  const max = Math.max(...filas.map(f => f[1]));
  return `<ol class="barras">${filas.map(([t, v]) => {
    const nombre = TOP[t]?.[0] ?? t, p = TOP[t]?.[1] ?? 'C';
    return `<li title="${esc(nombre)}: ${v} preguntas (${etiqueta(v)})"><span class="b-nom">${esc(nombre)} <small class="b-p">${p}</small></span><span class="b-pista"><span class="b-fill" style="--w:${(v / max * 100).toFixed(1)}%"></span></span><span class="b-val">${etiqueta(v)}</span></li>`;
  }).join('')}</ol>`;
}
const agrupar = filas => { const m = {}; for (const [t, v] of filas) m[t] = (m[t] || 0) + v; return Object.entries(m).sort((a, b) => b[1] - a[1]); };

export function inicio(v) {
  const fm = agrupar(FRECUENCIA.mat), ff = agrupar(FRECUENCIA.fis);
  const nM = fm.reduce((a, b) => a + b[1], 0), nF = ff.reduce((a, b) => a + b[1], 0);
  const trucos = carruselHTML('car-trucos', 'Trucos que dan puntos', DATA.T.filter(t => t.p !== 'C').map(t => `<article class="truco-card truco-${t.a}">
      <p class="tc-tema">${esc(TOP[t.id === 'f-mec' ? 'f-din' : t.id]?.[0] ?? t.n)} ${prioridad(t.p)}</p>
      <p class="tc-txt">${t.tr[0]}</p>
      <a class="enlace" href="#/temario?t=${enl(t.id)}">Ver el tema completo</a></article>`), '<p class="car-sub">Uno por tema, sacados del temario. Desliza o usa las flechas.</p>');
  const cae = `<div class="l-cae"><div><h3>Matemáticas</h3><p>Porcentaje de las ${nM} preguntas de test clasificadas en 7 exámenes oficiales. La letra indica la prioridad de estudio.</p>${barras(fm.slice(0, 8), nM)}</div>
    <div><h3>Física</h3><p>Porcentaje de las ${nF} preguntas de Física clasificadas, sin Química.</p>${barras(ff.slice(0, 8), nF)}</div></div>`;
  v.innerHTML = landingIng({fases: FASES, cifras: CIFRAS.map(c => ({...c, url: FUENTES[c.f].url, ref: esc(FUENTES[c.f].ref)})), cae, trucos});
  activar(v);
  carruseles(v);
  mates(v);
}

export function oposicion(v) {
  v.innerHTML = `
  <header class="cab">
    <h1>La oposición a los Cuerpos de Ingenieros</h1>
    <p class="lead">Ingreso en las escalas de oficiales y técnicas de los Cuerpos de Ingenieros de Tierra, Armada y Aire por concurso-oposición. Matemáticas, Física, Inglés y las pruebas físicas son comunes; la prueba específica cambia según el cuerpo. Cada dato indica su fuente y si lo hemos leído en el texto oficial.</p>
    <p class="aviso">Esta plataforma es un recurso de estudio independiente: no pertenece al Ministerio de Defensa. Antes de presentarte, comprueba siempre la convocatoria vigente en el BOE.</p>
  </header>

  <section class="bloque">
    <h2>Convocatorias recientes</h2>
    <div class="convs">${CONVOCATORIAS.map(c => `<article class="conv">
      <h3>Convocatoria ${c.anio}</h3><p class="conv-ref">${esc(FUENTES[c.ref].t)}</p>
      <dl><dt>Plazas</dt><dd>${c.plazas}</dd><dt>Plazo de solicitud</dt><dd>${c.plazo}</dd></dl>
      ${fuente(c.ref, c.s)}</article>`).join('')}</div>
    <p class="nota-graf">Las plazas se reparten entre los Cuerpos de Ingenieros de los tres ejércitos; el número concreto del Ejército de Tierra por especialidad figura en los anexos de cada resolución.</p>
  </section>

  <section class="bloque">
    <h2>Requisitos</h2>
    <ul class="reqs">${REQUISITOS.map(r => `<li><p>${r.t}</p>${fuente(r.f, r.s)}</li>`).join('')}</ul>
  </section>

  <section class="bloque">
    <h2>Fases del proceso, en orden</h2>
    <ol class="linea">${FASES.map(f => `<li><h3>${f.t}</h3><p>${f.d}</p>${fuente(f.f, f.s)}</li>`).join('')}</ol>
  </section>

  <section class="bloque">
    <h2>Las pruebas de conocimientos</h2>
    <div class="pruebas">${PRUEBAS.map(p => `<article class="prueba prueba-${p.k}">${personaje(p.pj, 'firme')}<h3>${p.t}</h3><ul>${p.items.map(i => `<li>${i}</li>`).join('')}</ul></article>`).join('')}</div>
    <p class="nota-graf">Formato de Matemáticas y Física: ${fuente('guia', 'v')}. Fórmula del test, P = A − E/3, y preguntas en blanco: ${fuente('orden420', 'v')} (normas octava y novena). Inglés: ${fuente('boe2025', 'p')}.</p>
  </section>

  <section class="bloque">
    <h2>Lo que aún no hemos podido verificar</h2>
    <ul class="pendiente">${NO_VERIFICADO.map(t => `<li>${t}</li>`).join('')}</ul>
  </section>

  <section class="bloque">
    <h2>Fuentes</h2>
    <ul class="fuentes">${Object.values(FUENTES).map(f => `<li><a href="${f.url}" rel="noopener noreferrer" target="_blank">${esc(f.t)}</a></li>`).join('')}</ul>
  </section>`;
}

let filtroTemario = 'all';
const AREA_N = {mat: 'Matemáticas', fis: 'Física'};
const LETRAS = ['A', 'B', 'C', 'D'];
let espia = null, testActual = [];

function aciertoTema(id) {
  let n = 0, ok = 0;
  for (const [t, r] of Object.entries(datos().temas)) if (TOP[t]?.[2] === id) { n += r.n; ok += r.ok; }
  return n ? {n, pc: ok / n} : null;
}
const barraAcierto = a => a ? `<span class="t-acierto" title="${fmt(a.pc * 100, 0)} % de acierto en ${a.n} preguntas"><span style="--w:${(a.pc * 100).toFixed(0)}%"></span></span>` : '';

export function temario(v, params = {}) {
  espia?.disconnect(); espia = null;
  const t = params.t && DATA.T.find(x => x.id === params.t);
  if (t) temaVista(v, t); else temarioIndice(v);
}

function temarioIndice(v) {
  const chips = [['all', 'Todo'], ['mat', 'Matemáticas'], ['fis', 'Física'], ['A', 'Prioridad A'], ['B', 'Prioridad B'], ['C', 'Prioridad C']];
  const ficha = id => DATA.T.find(x => x.id === id);
  const vale = (o, b) => filtroTemario === 'all' || b.area === filtroTemario || o.fichas.some(id => ficha(id).p === filtroTemario);
  const fila = o => {
    const f = ficha(o.fichas[0]);
    return `<li class="pg-tema"><a href="#/temario?t=${enl(f.id)}"><span class="pg-n">${o.n}</span>
      <span class="pg-txt"><b>${o.titulo}</b><span>${o.epigrafes}</span></span>
      <span class="pg-meta">${prioridad(f.p)}${PLUS[f.id]?.esq ? '<span class="t-tag">Con esquema</span>' : ''}${barraAcierto(aciertoTema(f.id))}</span></a></li>`;
  };
  const bloques = BLOQUES.map(b => ({...b, lista: b.temas.filter(o => vale(o, b))})).filter(b => b.lista.length);
  v.innerHTML = `
  <header class="cab t-portada">
    <h1>Temario oficial de Matemáticas y Física</h1>
    <p class="lead">Los 30 temas del programa, con su número oficial y agrupados por bloques. Cada ficha trae teoría, fórmulas, método, ejemplo resuelto, trucos y preguntas.</p>
    <p class="t-orig">Programa: <a href="${BOE_PROGRAMA}" rel="noopener noreferrer" target="_blank">anexo III de la Orden DEF/420/2020</a>. Teoría redactada con palabras propias a partir de tus apuntes de la carpeta «ejercito».</p>
    ${HAY_PDF ? '<p><a class="enlace" href="pdfs/00-Indice-y-orden-de-estudio.pdf" download>Descargar el índice (PDF)</a></p>' : ''}
  </header>
  <div class="chips t-filtros" role="group" aria-label="Filtrar temas">${chips.map(([k, l]) => `<button type="button" class="chip" aria-pressed="${filtroTemario === k}" data-f="${k}">${l}</button>`).join('')}</div>
  <div class="tema-grid">
    <aside class="tema-indice"><p class="ti-tit">Bloques</p><ol>${bloques.map(b => `<li><a href="#/temario" data-ir="pg-${b.id}">${b.titulo}</a></li>`).join('')}</ol></aside>
    <div class="tema-cuerpo">${bloques.map(b => `<section class="ts pg-bloque pg-${b.area}" id="pg-${b.id}"><h2>${b.titulo} <small>${AREA_N[b.area]}</small></h2><ol class="pg-lista">${b.lista.map(fila).join('')}</ol></section>`).join('')}</div>
  </div>`;
  $$('[data-f]', v).forEach(b => b.onclick = () => { filtroTemario = b.dataset.f; temarioIndice(v); revelar(v); });
  espia?.disconnect(); espia = indiceLateral(v);
  mates(v);
}

function miniTest(t) {
  const pool = testActual = barajar(BANCO.filter(q => encaja(q.t, 'tema:' + t.id))).slice(0, 3).map(preparar);
  return pool.map((q, i) => `<div class="mt-preg" data-i="${i}">
    <p class="mt-q"><span class="mt-n">${i + 1}</span>${q.q}</p>
    <div class="mt-ops">${q.perm.map((oi, pos) => `<button type="button" class="opcion mt-op" data-ok="${oi === 0}"><span class="o-letra">${LETRAS[pos]}</span><span class="o-txt">${q.o[oi]}</span></button>`).join('')}</div>
    <div class="mt-sol" hidden>${q.s}</div></div>`).join('') || '<p>Aún no hay preguntas de este tema en el banco.</p>';
}

function temaVista(v, t) {
  const x = PLUS[t.id] ?? {}, orden = ORDEN_FICHAS.map(id => DATA.T.find(f => f.id === id)), i = orden.indexOf(t), prog = oficiales(t.id), ant = orden[i - 1], sig = orden[i + 1];
  const ac = aciertoTema(t.id), esq = x.esq && ESQUEMAS[x.esq];
  const secciones = [
    ['s-programa', 'Qué pide el programa'], ['s-esencial', 'Lo esencial'], x.sec && ['s-teoria', 'Teoría'], esq && ['s-esquema', 'Esquema'], ['s-formulas', 'Fórmulas'],
    x.met && ['s-metodo', 'Método'], x.ej && ['s-ejemplo', 'Ejemplo resuelto'], ['s-trucos', 'Trucos y trampas'], ['s-test', 'Ponte a prueba']
  ].filter(Boolean);
  const nav = (o, rot) => o ? `<a class="t-paso t-paso-${rot}" href="#/temario?t=${enl(o.id)}"><span class="t-paso-l">${rot === 'ant' ? 'Tema anterior' : 'Tema siguiente'}</span><span class="t-paso-n">${esc(o.n)}</span></a>` : '<span></span>';
  v.innerHTML = `
  <nav class="migas" aria-label="Estás en"><a href="#/temario">Temario</a><span aria-hidden="true">/</span><span>${AREA_N[t.a]}</span></nav>
  <header class="tema-cab tema-cab-${t.a}">
    <div class="tema-cab-txt">
      <p class="tema-chapa">${prioridad(t.p)}<span class="t-tag">${AREA_N[t.a]}</span><span class="t-tag">${prog.length > 1 ? 'Temas oficiales' : 'Tema oficial'} ${prog.map(o => o.n).join(' y ')}</span></p>
      <h1>${esc(t.n)}</h1>
      ${x.res ? `<p class="lead">${x.res}</p>` : ''}
      <p class="tema-frec"><b>Cuánto cae:</b> ${t.f}</p>
      <div class="cta"><a class="btn btn-main" href="#/entrenar?f=tema:${t.id}">Entrenar este tema</a>${HAY_PDF && PDF[t.id] ? `<a class="btn btn-sec" href="pdfs/${PDF[t.id]}.pdf" download>Descargar PDF</a>` : ''}</div>
    </div>
    ${ac ? `<div class="tema-ac"><span class="k-n">${fmt(ac.pc * 100, 0)} %</span><span class="k-l">de acierto en ${ac.n} preguntas</span>${barraAcierto(ac)}</div>` : ''}
  </header>
  <div class="tema-grid">
    <aside class="tema-indice"><p class="ti-tit">En este tema</p><ol>${secciones.map(([id, l]) => `<li><a href="#/temario?t=${enl(t.id)}" data-ir="${id}">${l}</a></li>`).join('')}</ol></aside>
    <article class="tema-cuerpo">
      <section id="s-programa" class="ts"><h2>Qué pide el programa</h2><ul class="t-ideas">${prog.map(o => `<li><b>Tema ${o.n}. ${o.titulo}.</b> ${o.epigrafes}</li>`).join('')}</ul></section>
      <section id="s-esencial" class="ts"><h2>Lo esencial</h2><ul class="t-ideas">${t.ideas.map(y => `<li>${y}</li>`).join('')}</ul></section>
      ${x.sec ? `<section id="s-teoria" class="ts"><h2>Teoría</h2>${x.sec.map(s => `<div class="t-sec"><h3>${s.t}</h3><p>${s.p}</p>${s.f ? `<div class="t-sec-f">${s.f.map(f => `<div>$$${f}$$</div>`).join('')}</div>` : ''}</div>`).join('')}</section>` : ''}
      ${esq ? `<section id="s-esquema" class="ts"><h2>Esquema</h2><figure class="t-esq">${esq()}</figure></section>` : ''}
      <section id="s-formulas" class="ts"><h2>Fórmulas de memoria</h2><div class="t-forms">${t.form.map(f => `<div class="t-form">$$${f}$$</div>`).join('')}</div></section>
      ${x.met ? `<section id="s-metodo" class="ts"><h2>Método paso a paso</h2><ol class="t-metodo">${x.met.map(m => `<li>${m}</li>`).join('')}</ol></section>` : ''}
      ${x.ej ? `<section id="s-ejemplo" class="ts t-ej"><h2>Ejemplo resuelto</h2><p class="t-ej-e">${x.ej.e}</p>
        <ol class="t-ej-pasos">${x.ej.pasos.map(p => `<li hidden>${p}</li>`).join('')}</ol>
        <p class="t-ej-sol" hidden><b>Solución:</b> ${x.ej.sol}</p>
        <div class="cta"><button type="button" class="btn btn-main" data-paso>Ver el primer paso</button><button type="button" class="btn btn-sec" data-todo>Ver la solución completa</button></div></section>` : ''}
      <section id="s-trucos" class="ts"><h2>Trucos y trampas</h2><div class="t-tt">
        <div class="caja truco"><h3>Trucos que ahorran tiempo</h3><ul>${t.tr.map(y => `<li>${y}</li>`).join('')}</ul></div>
        <div class="caja trampa"><h3>Trampas típicas</h3><ul>${t.tp.map(y => `<li>${y}</li>`).join('')}</ul></div></div></section>
      <section id="s-test" class="ts"><h2>Ponte a prueba</h2><p class="nota-graf">Tres preguntas del banco sobre este tema. Cuentan para tu progreso.</p><div class="mt">${miniTest(t)}</div>
        <div class="cta"><button type="button" class="btn btn-sec" data-otras>Otras tres preguntas</button><a class="btn btn-main" href="#/entrenar?f=tema:${t.id}">Seguir entrenando este tema</a></div></section>
      ${x.src ? `<p class="t-fuente"><b>Fuente:</b> ${FUENTES_TEMA[x.src]}</p>` : ''}
    </article>
  </div>
  <nav class="t-pasos" aria-label="Otros temas">${nav(ant, 'ant')}${nav(sig, 'sig')}</nav>`;

  espia = indiceLateral(v);

  // Ejemplo resuelto paso a paso.
  const ej = $('.t-ej', v);
  if (ej) {
    const pasos = $$('.t-ej-pasos li', ej), sol = $('.t-ej-sol', ej), bp = $('[data-paso]', ej), bt = $('[data-todo]', ej);
    const fin = () => { sol.hidden = false; sol.classList.add('aparece'); bp.hidden = bt.hidden = true; };
    bp.onclick = () => {
      const s = pasos.find(li => li.hidden);
      if (s) { s.hidden = false; s.classList.add('aparece'); }
      const quedan = pasos.filter(li => li.hidden).length;
      if (!quedan) fin(); else bp.textContent = `Ver el siguiente paso (${quedan})`;
    };
    bt.onclick = () => { pasos.forEach(li => li.hidden = false); fin(); };
  }

  // Mini test con corrección en el momento.
  const enganchar = () => $$('.mt-preg', v).forEach(p => $$('.mt-op', p).forEach(b => b.onclick = () => {
    if (p.dataset.hecha) return;
    p.dataset.hecha = 1;
    const ok = b.dataset.ok === 'true';
    $$('.mt-op', p).forEach(o => { o.setAttribute('aria-disabled', 'true'); if (o.dataset.ok === 'true') o.dataset.estado = 'ok'; });
    if (!ok) b.dataset.estado = 'ko';
    const sol = $('.mt-sol', p); sol.hidden = false; sol.classList.add('aparece', ok ? 'bien' : 'mal');
    const q = testActual[+p.dataset.i];
    if (q) registrar(q, ok);
  }));
  const pintarTest = () => { $('.mt', v).innerHTML = miniTest(t); mates($('.mt', v)); enganchar(); };
  $('[data-otras]', v).onclick = pintarTest;
  enganchar();
  mates(v);
}

let filtroProb = 'all';
const MODOS = {nuevos: ['Con números nuevos', 'Problemas de varios apartados que cambian de números. Escribe tu resultado y compruébalo: vale con un 1 % de margen.'], reales: ['De exámenes reales', 'Enunciados de los exámenes de 2010, 2011 y 2019, reescritos, con solución propia comprobada con cálculo numérico.'], modelos: ['Modelos', 'Los modelos que más se repiten en la parte de desarrollo.']};
let modoProb = 'nuevos', actualProb = null, reales = [];
const semilla = () => 1 + Math.floor(Math.random() * 99999);
/** Problema largo con números nuevos: cada apartado se comprueba y se explica por separado. */
function nuevoHTML() {
  const fs = FAM.filter(f => filtroProb === 'all' || f.a === filtroProb);
  if (!actualProb || !fs.some(f => f.k === actualProb.k)) actualProb = crearProblema(fs[Math.floor(Math.random() * fs.length)].k, semilla());
  const p = actualProb;
  return `<div class="ajustes pn-aj"><label>Tipo de problema <select data-fam>${fs.map(f => `<option value="${f.k}"${f.k === p.k ? ' selected' : ''}>${f.tit}</option>`).join('')}</select></label><button type="button" class="btn btn-main" data-otro>Otros números</button><button type="button" class="btn btn-sec" data-azar>Otro tipo al azar</button></div>
  <article class="prob pn"><p class="p-tipo">${p.a === 'mat' ? 'Matemáticas' : 'Física'}. Ejercicio ${p.sem}</p><h2>${p.tit}</h2><div class="p-enun">${p.e}</div>
    <ol class="pn-l">${p.partes.map((x, i) => `<li data-i="${i}"><p id="pn-${i}">${x.q}</p>${x.v === undefined ? '' : `<form class="pn-f"><input aria-labelledby="pn-${i}" inputmode="text" autocomplete="off" placeholder="Tu resultado">${x.u ? `<span>${x.u}</span>` : ''}<button class="btn btn-sec">Comprobar</button></form>`}<p class="pn-r" role="status"></p><button type="button" class="enlace-btn" data-sol>Ver cómo se hace</button><div class="pn-s" hidden>${x.s}</div></li>`).join('')}</ol></article>`;
}
function atarNuevo(v) {
  const p = actualProb, pon = (k, s) => { actualProb = crearProblema(k, s); problemas(v); };
  $('[data-fam]', v).onchange = e => pon(e.target.value, semilla());
  $('[data-otro]', v).onclick = () => pon(p.k, semilla());
  $('[data-azar]', v).onclick = () => { const o = FAM.filter(f => f.k !== p.k && (filtroProb === 'all' || f.a === filtroProb)); pon(o[Math.floor(Math.random() * o.length)].k, semilla()); };
  $$('.pn-l li', v).forEach(li => {
    const x = p.partes[li.dataset.i], r = $('.pn-r', li), b = $('[data-sol]', li), f = $('form', li); let hecho = false;
    b.onclick = () => { $('.pn-s', li).hidden = false; b.hidden = true; hecho = true; };
    if (f) f.onsubmit = e => {
      e.preventDefault(); const n = leerNumero($('input', f).value);
      if (n === null) { r.className = 'pn-r'; r.textContent = 'Escribe un número: 3,5, -5/4 o 1,2e6.'; return; }
      const ok = acierta(n, x.v); r.className = `pn-r ${ok ? 'si' : 'no'}`; r.textContent = ok ? 'Correcto.' : acierta(-n, x.v) ? 'El valor es ese, pero revisa el signo.' : 'No coincide. Repasa las unidades o mira cómo se hace.';
      if (!hecho) { hecho = true; contarPregunta('ing', ok); }
    };
  });
}

export async function problemas(v) {
  if (!reales.length) reales = await extra('problemas-ing').catch(() => null) || [];
  if (modoProb === 'reales' && !reales.length) modoProb = 'modelos';
  const items = (modoProb === 'reales' ? reales : DATA.P).filter(p => filtroProb === 'all' || p.a === filtroProb);
  v.innerHTML = `
  ${banda('ing', 'Problemas de examen', `<p>${MODOS[modoProb][1]}</p>`)}
  <div class="chips pn-m xt-op" role="group" aria-label="Qué problemas">${Object.entries(MODOS).filter(([k]) => k !== 'reales' || reales.length).map(([k, [n]]) => `<button type="button" class="chip" aria-pressed="${modoProb === k}" data-m="${k}">${n}${k === 'reales' ? ` <b>${reales.length}</b>` : k === 'modelos' ? ` <b>${DATA.P.length}</b>` : ''}</button>`).join('')}</div>
  <div class="chips" role="group" aria-label="Filtrar problemas">${[['all', 'Todos'], ['mat', 'Matemáticas'], ['fis', 'Física']].map(([k, l]) => `<button type="button" class="chip" aria-pressed="${filtroProb === k}" data-f="${k}">${l}</button>`).join('')}</div>
  ${modoProb === 'nuevos' ? nuevoHTML() : `<div class="probs">${items.map((p, i) => `<article class="prob" data-i="${i}">
    <p class="p-tipo">${p.org ? `Examen de ${esc(p.org)}. ${esc(p.tipo)}` : esc(p.tipo.replace(" · ", ": "))}</p><h3>${esc(p.tit)}</h3><div class="p-enun">${p.e}</div>
    <ol class="p-pasos">${p.st.map(s => `<li hidden>${s}</li>`).join('')}</ol>
    <div class="p-res" hidden><p><b>Resultado:</b> ${p.sol}</p><div class="caja truco"><h4>Truco</h4>${p.tr}</div></div>
    <div class="p-acc"><button type="button" class="btn btn-sec" data-paso>Ver el primer paso</button><button type="button" class="enlace-btn" data-todo>Ver la solución completa</button></div>
  </article>`).join('')}</div>`}`;
  $$('[data-f]', v).forEach(b => b.onclick = () => { filtroProb = b.dataset.f; problemas(v); });
  $$('[data-m]', v).forEach(b => b.onclick = () => { modoProb = b.dataset.m; problemas(v); });
  if (modoProb === 'nuevos') { atarNuevo(v); mates(v); return; }
  $$('.prob', v).forEach(art => {
    const pasos = $$('.p-pasos li', art), res = $('.p-res', art), bp = $('[data-paso]', art), bt = $('[data-todo]', art);
    const fin = () => { res.hidden = false; bp.hidden = bt.hidden = true; };
    bp.onclick = () => {
      const sig = pasos.find(li => li.hidden);
      if (sig) { sig.hidden = false; sig.classList.add('aparece'); }
      const quedan = pasos.filter(li => li.hidden).length;
      if (!quedan) fin(); else bp.textContent = `Ver el siguiente paso (${quedan})`;
    };
    bt.onclick = () => { pasos.forEach(li => li.hidden = false); fin(); };
  });
  mates(v);
}

export function progreso(v) {
  const d = datos();
  const temas = Object.entries(d.temas).filter(([t]) => TOP[t]);
  const total = temas.reduce((a, [, r]) => a + r.n, 0), ok = temas.reduce((a, [, r]) => a + r.ok, 0);
  const deb = debiles();
  const sims = d.sims.slice(-12);
  const sinEmpezar = Object.keys(TOP).filter(t => TOP[t][1] === 'A' && area(t) !== 'ing' && !d.temas[t]);
  if (!total && !sims.length) {
    v.innerHTML = `<header class="cab"><h1>Tu progreso</h1></header>
    <div class="vacio">${personaje('integral', 'firme')}<div><h2>Aún no hay nada que medir</h2><p>Contesta tus primeras preguntas y aquí verás tu acierto por tema, tus puntos débiles y la evolución de tus simulacros.</p><a class="btn btn-main" href="#/entrenar">Contestar las primeras preguntas</a></div></div>`;
    return;
  }
  const filas = temas.map(([t, r]) => ({t, n: r.n, pc: r.ok / r.n})).sort((a, b) => a.pc - b.pc);
  const estado = pc => pc < .5 ? ['mal', 'Flojo'] : pc < .75 ? ['medio', 'Mejorable'] : ['bien', 'Dominado'];
  v.innerHTML = `
  <header class="cab"><h1>Tu progreso</h1><p class="lead">Se guarda solo en este navegador. Puedes exportarlo para llevarlo a otro dispositivo.</p></header>
  <section class="kpis">
    <div class="kpi"><span class="k-n">${total}</span><span class="k-l">preguntas contestadas</span></div>
    <div class="kpi"><span class="k-n">${total ? fmt(ok / total * 100, 0) : 0} %</span><span class="k-l">de acierto global</span></div>
    <div class="kpi"><span class="k-n">${sims.length}</span><span class="k-l">simulacros terminados</span></div>
    <div class="kpi"><span class="k-n">${racha()}</span><span class="k-l">días seguidos entrenando</span></div>
  </section>
  <section class="bloque dos">
    <div>
      <h2>Puntos débiles</h2>
      ${deb.length ? `<p class="nota-graf">Temas con menos del 75 % de acierto reciente, ordenados por riesgo: cuánto fallas por la prioridad del tema.</p>
      <ol class="debiles">${deb.slice(0, 6).map(x => `<li><span>${esc(TOP[x.t][0])} ${prioridad(TOP[x.t][1])}</span><span class="d-pc">${fmt(x.acierto * 100, 0)} %</span><a class="btn btn-sec" href="#/entrenar?f=${x.t}">Reforzar</a></li>`).join('')}</ol>
      <a class="btn btn-main" href="#/entrenar?modo=debiles">Entrenar mis puntos débiles</a>` : '<p>No hay temas por debajo del 75 % con al menos 3 respuestas. Sigue así.</p>'}
      ${sinEmpezar.length ? `<p class="nota-graf">Temas de prioridad A sin empezar: ${sinEmpezar.map(t => `<a href="#/entrenar?f=${t}">${esc(TOP[t][0])}</a>`).join(', ')}.</p>` : ''}
      ${Object.keys(d.fallos).length ? `<p><a class="enlace" href="#/entrenar?modo=fallos">Repasar las ${Object.keys(d.fallos).length} preguntas que fallaste</a></p>` : ''}
    </div>
    <div>
      <h2>Evolución de los simulacros</h2>
      ${sims.length >= 2 ? grafSims(sims) : '<p>Completa al menos dos simulacros para ver tu evolución.</p>'}
      ${sims.length ? `<ol class="sims">${sims.slice().reverse().slice(0, 5).map(s => `<li><span>${new Date(s.f).toLocaleDateString('es-ES')}</span><span>${AREAS[s.area]}</span><span>${s.area === 'ing' ? `${s.A}/${s.n} aciertos · ${s.apto ? 'Apto' : 'No apto'}` : `${fmt(s.nota)} / 100`}</span></li>`).join('')}</ol>` : ''}
    </div>
  </section>
  <section class="bloque">
    <h2>Acierto por tema</h2>
    <ol class="barras acierto">${filas.map(f => { const [c, l] = estado(f.pc); return `<li title="${esc(TOP[f.t][0])}: ${fmt(f.pc * 100, 0)} % en ${f.n} respuestas"><span class="b-nom">${esc(TOP[f.t][0])}</span><span class="b-pista"><span class="b-fill st-${c}" style="--w:${(f.pc * 100).toFixed(1)}%"></span></span><span class="b-val">${fmt(f.pc * 100, 0)} % <small>${l} · ${f.n}</small></span></li>`; }).join('')}</ol>
  </section>
  <section class="bloque acciones">
    <button type="button" class="btn btn-sec" id="exp">Exportar progreso</button>
    <label class="btn btn-sec">Importar progreso<input type="file" id="imp" accept="application/json,.json" hidden></label>
    <button type="button" class="btn btn-peligro" id="reset">Borrar este progreso</button>
    <p id="prog-msg" role="status"></p>
  </section>`;
  $('#exp', v).onclick = () => {
    const url = URL.createObjectURL(new Blob([exportar()], {type: 'application/json'}));
    const a = Object.assign(document.createElement('a'), {href: url, download: 'progreso-cipet.json'}); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $('#imp', v).onchange = async e => {
    try { const f = e.target.files[0]; if (f.size > 500000) throw new Error('El archivo es demasiado grande.'); importar(await f.text()); progreso(v); }
    catch (err) { $('#prog-msg', v).textContent = err.message; }
  };
  const reset = $('#reset', v);
  reset.onclick = () => {
    if (reset.dataset.confirmar) { borrar(); progreso(v); return; }
    reset.dataset.confirmar = 1; reset.textContent = 'Pulsa otra vez para borrar';
    setTimeout(() => { delete reset.dataset.confirmar; reset.textContent = 'Borrar este progreso'; }, 4000);
  };
}

// Línea de notas de simulacro (0-100). Inglés se pasa a porcentaje de aciertos.
function grafSims(sims) {
  const W = 520, H = 220, m = {l: 36, r: 12, t: 14, b: 28};
  const val = s => s.area === 'ing' ? s.A / s.n * 100 : s.nota;
  const x = i => m.l + i * (W - m.l - m.r) / Math.max(1, sims.length - 1);
  const y = n => m.t + (100 - n) * (H - m.t - m.b) / 100;
  const ejes = [0, 25, 50, 75, 100].map(n => `<g><path d="M${m.l} ${y(n)} H${W - m.r}" class="g-rej"/><text x="${m.l - 6}" y="${y(n) + 4}" text-anchor="end">${n}</text></g>`).join('');
  const pts = sims.map((s, i) => [x(i), y(val(s))]);
  return `<figure class="graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Notas de los últimos ${sims.length} simulacros sobre 100">${ejes}
    <path class="g-linea" d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}"/>
    ${pts.map((p, i) => `<g class="g-pt"><circle cx="${p[0]}" cy="${p[1]}" r="14" class="g-hit"/><circle cx="${p[0]}" cy="${p[1]}" r="5"/><title>${new Date(sims[i].f).toLocaleDateString('es-ES')} · ${AREAS[sims[i].area]}: ${fmt(val(sims[i]))} / 100</title></g>`).join('')}
  </svg><figcaption>Nota sobre 100 de cada simulacro (Inglés: porcentaje de aciertos). Pasa el cursor por un punto para ver el detalle.</figcaption></figure>`;
}
