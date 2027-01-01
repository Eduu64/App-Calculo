// Test, tarjetas y simulacro. Se usan dentro de un tema y en las secciones de cada oposición.
import {enl} from '../enlace.js';
import {$, $$, esc, fmt, mates, reloj} from '../ui.js';
import {responder, tarjeta, alternar, d, guardar, guardarLuego} from './datos.js';
import {mezclar, ficha} from './temas.js';
import {ERRORES} from './profesor.js';
import {segurHTML, atarSegur, trasSegur} from './seguridad.js';
import {dudosasHTML} from './estrategia.js';

const LETRAS = 'ABCD', PROC = {propia: 'Elaboración propia', oficial: 'Oficial', adaptada: 'Oficial adaptada', academia: 'Academia', generada: 'Generada automáticamente'};
export const etiqueta = q => `<span class="pr pr-${q.pr}">${PROC[q.pr]}${q.ref ? `: ${esc(q.ref)}` : ''}</span>`;
const temaDe = q => q.tema || q.id.split('/')[0];
export const preparar = q => ({...q, perm: q.ord ?? mezclar([0, 1, 2, 3])});
export function opciones(q, resp, ver) {
  return q.perm.map((oi, pos) => {
    const est = ver ? (oi === 0 ? 'ok' : pos === resp ? 'ko' : '') : pos === resp ? 'sel' : '';
    return `<button type="button" class="opcion" data-pos="${pos}" data-estado="${est}" ${ver ? 'aria-disabled="true"' : ''}><span class="o-letra">${LETRAS[pos]}</span><span class="o-txt">${q.o[oi]}${ver && oi && q.x[oi] ? `<small class="o-x">${q.x[oi]}</small>` : ''}</span>${est === 'ok' ? '<span class="o-marca">Correcta</span>' : est === 'ko' ? '<span class="o-marca">Tu respuesta</span>' : ''}</button>`;
  }).join('');
}
const nomTema = t => ficha(t) ? `<a href="#/tema?id=${enl(t)}">${esc(ficha(t).titulo)}</a>` : 'Temas comunes';
const teoria = q => q.a !== undefined && ficha(temaDe(q)) ? `<a class="enlace" href="#/tema?id=${enl(temaDe(q))}&v=completo${q.a ? '&a=' + q.a : ''}">Repasar la teoría de esta pregunta</a>` : '';
const explica = q => `<div class="sol-x"><p class="sol-tit">Explicación</p>${q.s}${teoria(q)}</div>`;

// Teclas 1 a 4 (o A a D) en el test que está a la vista.
let enTest = null;
globalThis.document?.addEventListener('keydown', e => {
  if (!enTest?.isConnected || enTest.closest('[hidden]') || e.altKey || e.ctrlKey || e.metaKey || e.key.length !== 1 || e.target.closest?.('input,select,textarea') || $('dialog[open]')) return;
  const k = e.key.toLowerCase(), pos = Math.max('1234'.indexOf(k), 'abcd'.indexOf(k)), b = pos < 0 ? null : $(`.tst .opcion[data-pos="${pos}"]:not([aria-disabled])`, enTest);
  if (b) { e.preventDefault(); b.click(); }
});
export function montarTest(caja, banco, {titulo = 'Test', vacio = 'No hay preguntas para esta selección.', alTerminar} = {}) {
  if (!banco.length) { caja.innerHTML = `<div class="lx-vacio"><h2>${titulo}</h2><p>${vacio}</p></div>`; return; }
  enTest = caja;
  let cola = mezclar(banco), i = 0, q, resp = null, ok = 0, t0 = 0, niv = ''; const res = [];
  const sig = () => { q = preparar(cola[i]); resp = null; niv = ''; t0 = Date.now(); pinta(); };
  function pinta() {
    const ver = resp !== null;
    caja.innerHTML = `<section class="tst"><h2>${titulo}</h2><p class="lx-meta">Pregunta ${i + 1} de ${cola.length}. Llevas ${ok} aciertos.</p><div class="ficha-q"><p class="meta-q">${etiqueta(q)}</p><div class="enunciado">${q.q}</div>${ver ? '' : segurHTML(niv)}<div class="opciones" role="group" aria-label="Opciones">${opciones(q, resp, ver)}</div>
      ${ver ? trasSegur(niv, !q.perm[resp]) : ''}${ver ? explica(q) + (q.perm[resp] ? selError(q) : '') : ''}<div class="cta">${ver ? `<button type="button" class="btn btn-main" data-sig>${i + 1 < cola.length ? 'Siguiente' : 'Ver el resumen'}</button>` : '<button type="button" class="btn btn-sec" data-bl>Dejar en blanco</button>'}<button type="button" class="btn btn-sec" data-fav aria-pressed="${d().fav.includes(q.id)}">Favorita</button></div></div></section>`;
    mates(caja);
    atarSegur(caja, x => { niv = x; });
    $$('.opcion', caja).forEach(b => { b.onclick = () => { if (resp !== null) return; resp = Number(b.dataset.pos); const bien = q.perm[resp] === 0; if (bien) ok++; responder(q, bien, Math.min(600, (Date.now() - t0) / 1000), niv, q.perm[resp]); res.push([q, bien]); pinta(); $('[data-sig]', caja).focus({preventScroll: true}); }; });
    const s = $('[data-sig]', caja); if (s) s.onclick = avanza; const bl = $('[data-bl]', caja); if (bl) bl.onclick = () => { res.push([q, null]); avanza(); };
    $('[data-fav]', caja).onclick = e => e.target.setAttribute('aria-pressed', alternar('fav', q.id)); atarError(caja);
  }
  const avanza = () => { i++; if (i < cola.length) sig(); else resumen(); };
  function resumen() {
    const mal = res.filter(r => r[1] === false).map(r => r[0]), bl = res.filter(r => r[1] === null).length;
    caja.innerHTML = `<section class="tst"><h2>Resumen</h2><p class="tst-nota"><b>${ok}</b> aciertos, <b>${mal.length}</b> fallos y <b>${bl}</b> en blanco de ${cola.length}.</p>${mal.length ? `<h3>Para repasar</h3><ul class="tst-mal">${mal.map(m => `<li>${m.q}${teoria(m)}</li>`).join('')}</ul>` : ''}<div class="cta"><button type="button" class="btn btn-main" data-otra>Repetir el test</button>${mal.length ? '<button type="button" class="btn btn-sec" data-solo>Solo los fallos</button>' : ''}</div></section>`;
    mates(caja); $('[data-otra]', caja).onclick = () => montarTest(caja, banco, {titulo, vacio, alTerminar}); const s = $('[data-solo]', caja); if (s) s.onclick = () => montarTest(caja, mal, {titulo: 'Repaso de los fallos'}); alTerminar?.(res);
  }
  sig();
}
const selError = q => `<label class="pf-error">¿Por qué has fallado? <select data-err="${esc(q.id)}"><option value="">Elige el tipo de error</option>${ERRORES.map(x => `<option ${d().err[q.id] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
const atarError = r => $$('[data-err]', r).forEach(s => { s.onchange = () => { if (s.value) d().err[s.dataset.err] = s.value; else delete d().err[s.dataset.err]; guardar(); }; });

export function montarTarjetas(caja, lista, {titulo = 'Tarjetas', vacio = 'No tienes tarjetas pendientes.'} = {}) {
  let cola = mezclar(lista), hechas = 0, vista = false;
  const pinta = () => {
    if (!cola.length) { caja.innerHTML = `<div class="lx-vacio"><h2>${titulo}</h2><p>${hechas ? `Has repasado ${hechas} tarjetas. Las que has sabido volverán dentro de unos días.` : vacio}</p></div>`; return; }
    const c = cola[0];
    caja.innerHTML = `<section class="tst"><h2>${titulo}</h2><p class="lx-meta">Quedan ${cola.length}. Dificultad ${c.d} de 3.</p><div class="flash ${vista ? 'vuelta' : ''}"><div class="fl-p">${c.p}</div>${vista ? `<div class="fl-r">${c.r}</div>` : ''}</div>
      <div class="cta">${vista ? '<button type="button" class="btn btn-sec" data-k="0">No la sabía</button><button type="button" class="btn btn-main" data-k="1">La sabía</button>' : '<button type="button" class="btn btn-main" data-ver>Ver la respuesta</button>'}</div></section>`;
    mates(caja);
    const v = $('[data-ver]', caja); if (v) { v.onclick = () => { vista = true; pinta(); $('[data-k="1"]', caja).focus({preventScroll: true}); }; }
    $$('[data-k]', caja).forEach(b => { b.onclick = () => { const ok = b.dataset.k === '1'; tarjeta(c.id, ok); hechas++; cola.shift(); if (!ok) cola.splice(Math.min(4, cola.length), 0, c); vista = false; pinta(); $('[data-ver]', caja)?.focus({preventScroll: true}); }; });
  };
  pinta();
}

// ---------- Simulacro con las reglas de cada convocatoria ----------
export const REGLAS = {
  a2: {n: 100, min: 100, resta: 1 / 3, max: 50, corte: 25, regla: 'Cien preguntas en cien minutos. Cada fallo resta un tercio y en blanco no resta (anexo IX, BOE-A-2026-24839).', aviso: 'La nota se muestra en proporción directa de 0 a 50. En la oposición real, la Comisión fija la puntuación mínima, que no puede bajar del 30 % de la máxima.'},
  ita: {n: 70, min: 90, resta: 1 / 4, max: 35, corte: 17.5, regla: 'Setenta preguntas en noventa minutos. Cada fallo resta un cuarto y en blanco no resta (BOE-A-2026-24731).', aviso: 'Se supera con 17,5 puntos sobre 35.'}
};
export const nota = (r, ac, fa, n = r.n) => Math.max(0, (ac - fa * r.resta) / n * r.max);
let sim = null, tic = 0;
export const simulacroEnCurso = () => !!sim && !sim.fin;
/** `def` convierte el simulacro en un examen cerrado: {clave, R, url, oficial}. Un examen a medias se guarda y sobrevive a la recarga. */
export function montarSimulacro(caja, op, banco, reparto, def) {
  const R = def?.R ?? REGLAS[op], K = def?.clave ?? op, otra = () => montarSimulacro(caja, op, banco, reparto, def); clearInterval(tic);
  if (sim && (sim.k !== K && sim.fin || !sim.fin && !d().enc)) sim = null;
  const enc = d().enc;
  if (!sim && enc?.k === K) {
    const m = new Map(banco.map(q => [q.id, q])), qs = enc.qs.map(([id, perm]) => m.has(id) ? {...m.get(id), perm} : null);
    if (qs.every(Boolean)) sim = {k: K, op, qs, r: enc.r, du: new Set(enc.du), t0: enc.t0, min: enc.min, fin: false}; else d().enc = null;
  }
  const apunta = () => { d().enc = {k: K, url: def?.url ?? `#/simulacro-guiado?op=${enl(op)}`, qs: sim.qs.map(q => [q.id, q.perm]), r: sim.r, du: [...sim.du], t0: sim.t0, min: sim.min}; guardarLuego(); };
  if (!sim || sim.k !== K) {
    const ajeno = d().enc?.k !== K && d().enc, ult = (def ? d().ex[K] || [] : d().sims.filter(s => s.op === op)).slice(-5).reverse(), n = Math.min(R.n, banco.length), raya = R.corte ? `<u style="left:${R.corte / R.max * 100}%"></u>` : '';
    caja.innerHTML = `<div class="sm-ini"><section class="sm-reg"><dl><div><dt>Preguntas</dt><dd>${n}</dd></div><div><dt>Minutos</dt><dd>${Math.round(R.min * n / R.n)}</dd></div>${R.corte ? `<div><dt>Para aprobar</dt><dd>${fmt(R.corte)}<small> de ${R.max}</small></dd></div>` : `<div><dt>Nota</dt><dd>${R.max}<small> como máximo</small></dd></div>`}</dl>
      <p>${R.regla}</p><p>${R.aviso}</p>${n < R.n ? `<p><b>El banco tiene ${banco.length} preguntas</b>, así que este simulacro será más corto que el real.</p>` : ''}${ajeno ? `<p><b>Tienes otro examen a medias.</b> <a href="${esc(ajeno.url)}">Volver a él</a></p>` : ''}<button type="button" class="btn btn-main" ${n ? '' : 'disabled'}>${ajeno ? 'Descartar el otro y empezar' : def ? 'Empezar el examen' : 'Empezar el simulacro'}</button></section>
      <section><h2>${def ? 'Tus intentos' : 'Tus últimos simulacros'}</h2>${ult.length ? `<ol class="sm-hist">${ult.map(s => `<li><span>${esc(s.f)}</span><span class="sm-b" role="img" aria-label="${fmt(s.nota, 2)} de ${R.max}${R.corte ? `. El aprobado está en ${fmt(R.corte)}` : ''}"><i class="${s.nota >= (R.corte ?? 5) ? 'si' : ''}" style="width:${s.nota / R.max * 100}%"></i>${raya}</span><b>${fmt(s.nota, 2)}</b><small>${s.ac} aciertos, ${s.fa} fallos y ${s.n - s.ac - s.fa} en blanco en ${reloj(s.t * 1000)}</small></li>`).join('')}</ol>${raya ? '<p class="nota-graf">La raya marca el aprobado.</p>' : ''}` : '<p>Cuando termines el primero verás aquí la nota, los fallos y el tiempo, para comparar con los siguientes.</p>'}</section></div>`;
    $('button', caja).onclick = () => { sim = {k: K, op, qs: (reparto ? reparto(n) : mezclar(banco).slice(0, n)).map(preparar), r: {}, du: new Set(), t0: Date.now(), min: R.min * n / R.n, fin: false}; apunta(); guardar(); otra(); scrollTo({top: 0}); };
    return;
  }
  const S = sim, n = S.qs.length, ac = S.qs.filter((q, i) => q.perm[S.r[i]] === 0).length, fa = Object.keys(S.r).length - ac, no = nota(R, ac, fa, n);
  const porTema = {}; if (S.fin) S.qs.forEach((q, i) => { const t = porTema[temaDe(q)] ??= {n: 0, ok: 0, ko: 0}; t.n++; if (S.r[i] !== undefined) t[q.perm[S.r[i]] === 0 ? 'ok' : 'ko']++; });
  const peor = Object.entries(porTema).filter(x => x[1].ko).sort((a, b) => b[1].ko - a[1].ko);
  const dudosas = () => { const l = [...S.du].filter(i => S.r[i] !== undefined), b = l.filter(i => S.qs[i].perm[S.r[i]] === 0).length; return dudosasHTML({n: l.length, ok: b, con: no, sin: nota(R, ac - b, fa - (l.length - b), n)}); };
  caja.innerHTML = `<div class="barra-sim">${S.fin ? `<b>${fmt(no, 2)} / ${R.max}</b><span>${ac} aciertos, ${fa} fallos, ${n - ac - fa} en blanco en ${reloj(S.t * 1000)}</span><button type="button" class="btn btn-sec" data-otro>${def ? 'Repetir este examen' : 'Otro simulacro'}</button>${def ? `<a class="btn btn-main" href="#/examenes?op=${enl(op)}">Ver los exámenes</a>` : ''}` : '<b data-reloj role="timer"></b><span data-van></span><button type="button" class="btn btn-main" data-fin>Corregir</button>'}</div>
    ${S.fin && Object.keys(porTema).some(ficha) ? `<section class="bloque"><h2>Rendimiento por tema</h2><div class="tabla"><table><thead><tr><th>Tema</th><th>Aciertos</th><th>Fallos</th><th>Total</th></tr></thead><tbody>${Object.entries(porTema).sort((a, b) => b[1].ko - a[1].ko).map(([t, x]) => `<tr><td>${nomTema(t)}</td><td>${x.ok}</td><td>${x.ko}</td><td>${x.n}</td></tr>`).join('')}</tbody></table></div>${peor.some(([t]) => ficha(t)) ? `<p><b>Qué estudiar ahora:</b> ${peor.slice(0, 3).map(([t]) => nomTema(t)).join(', ')}.</p>` : ''}${dudosas()}</section>` : S.fin ? dudosas() : ''}
    <ol class="hoja">${S.qs.map((q, i) => `<li class="ficha-q" data-i="${i}">${S.fin ? `<p class="meta-q">${etiqueta(q)}</p>` : ''}<div class="enunciado"><b>${i + 1}.</b> ${q.q}</div><div class="opciones">${opciones(q, S.r[i] ?? null, S.fin)}</div>${S.fin ? explica(q) : `<button type="button" class="chip sm-dud" data-duda aria-pressed="${S.du.has(i)}">Dudosa</button>`}</li>`).join('')}</ol>`;
  mates(caja);
  if (S.fin) { $('[data-otro]', caja).onclick = () => { sim = null; otra(); scrollTo({top: 0}); }; return; }
  const van = () => { $('[data-van]', caja).textContent = `${Object.keys(S.r).length} de ${n} contestadas`; };
  const acabar = () => {
    if (S.fin) return; S.fin = true; S.t = Math.round(Math.min(Date.now() - S.t0, S.min * 6e4) / 1000); clearInterval(tic);
    let a = 0, f = 0; S.qs.forEach((q, i) => { if (S.r[i] === undefined) return; const ok = q.perm[S.r[i]] === 0; ok ? a++ : f++; responder(q, ok, 0, S.du.has(i) ? 'd' : '', q.perm[S.r[i]]); });
    const reg = {op, f: new Date().toLocaleDateString('es-ES'), n, ac: a, fa: f, t: S.t, nota: nota(R, a, f, n)};
    d().enc = null; if (def) { const l = d().ex[K] ??= []; l.push({...reg, max: R.max}); if (l.length > 10) l.shift(); }
    if (!def || def.oficial) { d().sims.push(reg); if (d().sims.length > 80) d().sims.shift(); } guardar();
    if (caja.isConnected && !caja.closest('[hidden]')) { otra(); scrollTo({top: 0}); }
  };
  $('.hoja', caja).onclick = ev => { const u = ev.target.closest('[data-duda]'); if (u) { const i = Number(u.closest('[data-i]').dataset.i), on = !S.du.has(i); if (on) S.du.add(i); else S.du.delete(i); u.setAttribute('aria-pressed', on); apunta(); return; } const b = ev.target.closest('.opcion'); if (!b || S.fin) return; const li = b.closest('[data-i]'), i = li.dataset.i, p = Number(b.dataset.pos); if (S.r[i] === p) delete S.r[i]; else S.r[i] = p; $$('.opcion', li).forEach(o => { o.dataset.estado = Number(o.dataset.pos) === S.r[i] ? 'sel' : ''; }); van(); apunta(); };
  $('[data-fin]', caja).onclick = e => { const falta = n - Object.keys(S.r).length; if (falta && !e.target.dataset.seguro) { e.target.dataset.seguro = 1; e.target.textContent = `Faltan ${falta}. Corregir igualmente`; return; } acabar(); };
  const pon = () => { const q = S.min * 6e4 - (Date.now() - S.t0), r = $('[data-reloj]', caja); if (r) r.textContent = reloj(q); if (q <= 0) acabar(); };
  pon(); van(); tic = setInterval(pon, 500);
}
