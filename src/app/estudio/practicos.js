// Curso de supuestos prácticos del segundo ejercicio de ITA: clases, exámenes reales y simulacros con corrección propia.
import {enl} from '../enlace.js';
import {$, $$, esc, fmt, mates, reloj} from '../ui.js';
import {deOp, ficha, cargar} from './temas.js';
import {d, guardar, estado} from './datos.js';
import {banda} from './hoja.js';

const MIN = 90, PTS = 9, MAX = 45, CORTE = 22.5;
const deClase = s => s.split('/')[0];
let tic = 0;
const suma = p => p.reduce((a, x) => a + (x ?? 0), 0), hechas = p => p.filter(x => x !== null).length;
const ultimo = x => (d().prac.h || []).filter(z => z.x === x).at(-1);

export async function practicos(v, p, datos) {
  clearInterval(tic);
  const ex = datos.examenes.find(e => e.id === p.x);
  if (ex) return examen(v, ex);
  const cl = deOp('itap').filter(f => f.ns), g = ficha('itap-00'), reales = datos.examenes.filter(e => e.real), cae = {};
  for (const s of reales.flatMap(e => e.l)) cae[deClase(s)] = (cae[deClase(s)] || 0) + 1;
  const orden = cl.slice().sort((a, b) => (cae[b.id] || 0) - (cae[a.id] || 0) || a.n - b.n), top = Math.max(...Object.values(cae)), sig = orden.find(f => !estado(f).leido) || orden[0], act = d().prac.act;
  const fila = e => { const u = ultimo(e.id); return `<li><a href="#/supuestos?op=ita&x=${e.id}"${u ? ' class="hecho"' : ''}><b>${esc(e.t)}</b><span>${act?.x === e.id ? 'En marcha' : u ? `${fmt(suma(u.p), 1)} de ${MAX}${hechas(u.p) < 5 ? ', sin acabar de puntuar' : ''}` : 'Sin hacer'}</span>${u ? `<i class="pb" aria-hidden="true"><i style="width:${Math.max(2, suma(u.p) / MAX * 100)}%"></i></i>` : ''}</a></li>`; };
  v.innerHTML = `${banda('ita', 'Supuestos prácticos', '<p>El segundo ejercicio de ITA son cinco supuestos en 90 minutos. Cada uno vale 9 puntos y se aprueba con 22,5 de 45.</p><p>Tienes nueve clases, los siete exámenes que hemos reunido y tres simulacros nuevos.</p>')}
    <a class="tm-s" href="#/tema?id=${enl(sig.id)}"><span><small>${estado(sig).leido ? 'Para repasar' : orden.some(f => estado(f).leido) ? 'La siguiente clase' : 'Empieza por aquí'}</small><b>${esc(sig.titulo)}</b><small>Ha caído ${cae[sig.id] || 0} veces. Se estudia en ${sig.min} minutos.</small></span><span class="btn">Abrir la clase</span></a>
    ${g ? `<a class="gu" href="#/tema?id=${enl(g.id)}"><span><b>${esc(g.titulo)}</b><small>Guía general: qué cae, cómo repartir los 90 minutos y un caso real de cada tipo. ${g.min} minutos.</small></span><span class="enlace">${estado(g).leido ? 'Repasar la guía' : 'Leer la guía'}</span></a>` : ''}
    ${act ? `<p class="xt-enc"><span><b>Tienes un examen a medias.</b> El tiempo sigue corriendo.</span><a class="btn btn-main" href="#/supuestos?op=ita&x=${act.x}">Seguir</a></p>` : ''}
    <section class="bloque"><h2>Nueve clases, ordenadas por lo que más cae</h2><p>La barra cuenta en cuántos de los ${reales.flatMap(e => e.l).length} supuestos de ${reales.length} exámenes ha salido cada tipo. Cada clase parte de cero y termina con supuestos resueltos.</p>
      <ol class="pr-c">${orden.map(f => { const e = estado(f); return `<li><a href="#/tema?id=${enl(f.id)}"><span class="pr-t"><b>${esc(f.titulo)}</b><small>${f.vd ? 'Con vídeo. ' : ''}${f.min} minutos y ${f.ns} supuestos${e.estudiado ? '. Estudiada' : e.leido ? '. Leída' : ''}</small></span><span class="pr-b" aria-hidden="true"><i style="width:${(cae[f.id] || 0) / top * 100}%"></i></span><span class="pr-n"><b>${cae[f.id] || 0}</b> ${cae[f.id] === 1 ? 'vez' : 'veces'}</span></a></li>`; }).join('')}</ol></section>
    <section class="bloque xt-c"><header><h2>Exámenes reales</h2><p>Los enunciados de cada convocatoria, con el reloj en marcha. Las soluciones son nuestras y se abren al terminar.</p></header><ol class="xt-g">${reales.map(fila).join('')}</ol></section>
    <section class="bloque xt-c"><header><h2>Simulacros</h2><p>Con supuestos nuevos del mismo tipo, para cuando ya conozcas los reales.</p></header><ol class="xt-g">${datos.examenes.filter(e => !e.real).map(fila).join('')}</ol></section>`;
}

async function examen(v, ex) {
  const P = d().prac, act = P.act, mio = act?.x === ex.id, ruta = '#/supuestos?op=ita';
  const cab = `<nav class="migas" aria-label="Estás en"><a href="${ruta}">Supuestos de ITA</a> / <span>${esc(ex.t)}</span></nav><header class="cab"><h1>${esc(ex.t)}</h1></header>`;
  const volver = () => { const y = scrollY; examen(v, ex); return y; };
  if (!mio && P.ver !== ex.id) {
    const u = ultimo(ex.id);
    v.innerHTML = `${cab}<div class="sm-ini"><section class="sm-reg"><dl><div><dt>Supuestos</dt><dd>5</dd></div><div><dt>Minutos</dt><dd>${MIN}</dd></div><div><dt>Para aprobar</dt><dd>22,5<small> de ${MAX}</small></dd></div></dl><p>Resuélvelo en papel, como en el examen. Al terminar verás las soluciones y te puntuarás de 0 a 9 en cada supuesto.</p>${act ? `<p><b>Tienes otro examen a medias.</b> <a href="${ruta}&x=${act.x}">Volver a él</a></p>` : ''}<button type="button" class="btn btn-main" data-ini>${act ? 'Descartar el otro y empezar' : 'Empezar'}</button></section>
      <section><h2>Qué entra</h2><ul class="pr-q">${ex.l.map(s => `<li><a href="#/tema?id=${enl(deClase(s))}">${esc(ficha(deClase(s)).titulo)}</a></li>`).join('')}</ul>${u ? `<p>Tu última nota: <b>${fmt(suma(u.p), 1)} de ${MAX}</b>, el ${esc(u.f)}. <button type="button" class="enlace-btn" data-ver>Ver la corrección</button></p>` : ''}</section></div>`;
    $('[data-ini]', v).onclick = () => { P.act = {x: ex.id, t0: Date.now()}; delete P.ver; guardar(); examen(v, ex); scrollTo({top: 0}); };
    const b = $('[data-ver]', v); if (b) b.onclick = () => { P.ver = ex.id; guardar(); examen(v, ex); scrollTo({top: 0}); };
    return;
  }
  v.innerHTML = `${cab}<p role="status">Abriendo los supuestos…</p>`;
  const S = await Promise.all(ex.l.map(async s => (await cargar(deClase(s))).supuestos.find(z => z.id === s)));
  if (!location.hash.includes(`x=${ex.id}`)) return;
  const u = mio ? null : ultimo(ex.id), oculta = t => /^(Soluci|Estrateg|Altern|Errores|Criterios)/.test(t);
  const titulo = t => t.replace(/^\d{4}(-\d+)?, ejercicio \d+: /, '').replace(/^./, c => c.toUpperCase());
  v.innerHTML = `${cab}<div class="barra-sim">${mio ? '<b data-reloj role="timer"></b><span>Unos 18 minutos por supuesto</span><button type="button" class="btn btn-main" data-fin>Terminar y corregir</button>' : `<b data-tot></b><span data-est></span><button type="button" class="btn btn-sec" data-otra>Repetir</button>`}</div>
    <ol class="pr-e">${S.map((s, i) => `<li class="ficha-q"><h2>${i + 1}. ${titulo(s.t)}</h2>${s.p.filter(x => !oculta(x.t)).map(x => `${x.t === 'Enunciado' ? '' : `<h3>${x.t}</h3>`}${x.h}`).join('')}
      ${mio ? '' : `<div class="pr-s">${s.p.filter(x => oculta(x.t)).map(x => /^Soluci/.test(x.t) ? `<h3>${x.t}</h3>${x.h}` : `<details class="lx-det"><summary>${x.t}</summary>${x.h}</details>`).join('')}<label class="pr-p">Tu nota en este supuesto <select data-p="${i}"><option value="">Sin puntuar</option>${Array.from({length: PTS * 2 + 1}, (_, k) => `<option value="${k / 2}"${u.p[i] === k / 2 ? ' selected' : ''}>${fmt(k / 2, 1)}</option>`).join('')}</select> de ${PTS}</label><a class="enlace" href="#/tema?id=${enl(deClase(s.id))}">Repasar la clase</a></div>`}</li>`).join('')}</ol>`;
  mates(v);
  if (mio) {
    const acabar = () => { clearInterval(tic); (P.h ??= []).push({x: ex.id, f: new Date().toLocaleDateString('es-ES'), t: Math.round(Math.min(Date.now() - act.t0, MIN * 6e4) / 1000), p: ex.l.map(() => null)}); if (P.h.length > 60) P.h.shift(); P.act = null; P.ver = ex.id; guardar(); if (location.hash.includes(`x=${ex.id}`)) { volver(); scrollTo({top: 0}); } };
    $('[data-fin]', v).onclick = e => { if (!e.target.dataset.seguro) { e.target.dataset.seguro = 1; e.target.textContent = 'Pulsa otra vez para terminar'; return; } acabar(); };
    const pon = () => { const r = $('[data-reloj]', v); if (!r || P.act?.x !== ex.id) { clearInterval(tic); return; } const q = MIN * 6e4 - (Date.now() - act.t0); r.textContent = reloj(q); if (q <= 0) acabar(); };
    tic = setInterval(pon, 500); pon();
    return;
  }
  const tot = () => { const t = suma(u.p), h = hechas(u.p); $('[data-tot]', v).textContent = `${fmt(t, 1)} / ${MAX}`; $('[data-est]', v).textContent = h < 5 ? `Puntúa ${h ? `los ${5 - h} que faltan` : 'cada supuesto'} al leer su solución. Tardaste ${reloj(u.t * 1000)}` : `${t >= CORTE ? 'Aprobado' : `Te faltan ${fmt(CORTE - t, 1)} puntos para aprobar`}. Tardaste ${reloj(u.t * 1000)}`; };
  $$('[data-p]', v).forEach(s => { s.onchange = () => { u.p[s.dataset.p] = s.value === '' ? null : Number(s.value); guardar(); tot(); }; });
  $('[data-otra]', v).onclick = () => { delete P.ver; guardar(); examen(v, ex); scrollTo({top: 0}); };
  tot();
}
