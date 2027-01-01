// Lector de temas: vistas, índice, posición, notas, subrayado, buscador y modo concentración.
import {enl} from '../enlace.js';
import {$, $$, esc, mates, reducido} from '../ui.js';
import {cargar, ficha, OPS, deOp} from './temas.js';
import {d, tema as reg, sumarTiempo, guardar, guardarLuego, alternar, estado, CRITERIOS, dia, opDe} from './datos.js';
import {montarSimulaciones} from './simulaciones.js';
import {ejercicioHTML, montarProfesor} from './profesor.js';
import {montarTest, montarTarjetas} from './practica.js';
import {mini, CASILLAS} from './hoja.js';
import {oficiales} from './piezas.js';

const VISTAS = [['cero', 'Desde cero'], ['completo', 'Tema completo'], ['esquemas', 'Esquemas'], ['ejercicios', 'Ejercicios'], ['chuleta', 'Chuleta'], ['apuntes', 'Apuntes de examen'], ['tarjetas', 'Tarjetas'], ['test', 'Test'], ['supuestos', 'Supuestos']];
let limpiar = () => {};
export const cerrarLector = () => { limpiar(); limpiar = () => {}; document.body.classList.remove('concentracion'); };
const sec = (a, t, h, cls = '') => h ? `<section class="ts lx-sec ${cls}" id="${a}"><h2>${t}</h2>${h}</section>` : '';

function cuerpo(t, vista, ap) {
  const des = t.desarrollo.map(x => sec(x.a, x.t, x.h)).join('');
  const figs = () => { const caja = document.createElement('div'); caja.innerHTML = t.mapa + t.desarrollo.map(x => x.h).join(''); return $$('.dg, .tabla', caja).map(f => f.outerHTML).join(''); };
  switch (vista) {
    case 'cero': return sec('antes', 'Antes de empezar, necesitas saber esto', t.antes) + sec('sencilla', 'La idea, explicada de forma sencilla', t.sencilla) + sec('mapa', 'Mapa del tema', t.mapa) + des + sec('confusiones', 'Conceptos que se confunden', t.confusiones) + sec('memorizar', 'Lo que debes memorizar', t.memorizar) + sec('trampas', 'Trampas de examen', t.trampas) + sec('fuentes', 'Fuentes', t.fuentes, 'lx-fuentes');
    case 'completo': return sec('mapa', 'Mapa del tema', t.mapa) + des + sec('confusiones', 'Conceptos que se confunden', t.confusiones) + sec('memorizar', 'Lo que debes memorizar', t.memorizar) + sec('trampas', 'Trampas de examen', t.trampas) + sec('fuentes', 'Fuentes', t.fuentes, 'lx-fuentes');
    case 'esquemas': return sec('esquemas', 'Esquemas y tablas del tema', figs());
    case 'chuleta': return sec('chuleta', 'Chuleta para repasar en cinco minutos', t.chuleta, 'lx-chuleta') + sec('memorizar', 'Lo que debes memorizar', t.memorizar);
    case 'apuntes': return (t.op === 'ita' && t.bloque === 'C' ? '<p class="lx-meta">Estos apuntes reúnen los ocho temas comunes.</p>' : '') + ap.map((x, i) => sec(`resumen-${i}`, ap.length > 1 ? `Resumen: ${esc(x.titulo)}` : 'Resumen', `<div class="apunte">${x.teoria}</div>`) + sec(`hoja-${i}`, ap.length > 1 ? `En una hoja: ${esc(x.titulo)}` : 'En una hoja', `<div class="apunte">${x.chuleta}</div>`)).join('');
    case 'ejercicios': return t.ejercicios.length ? `<section class="lx-sec" id="ejercicios"><h2>Ejercicios resueltos</h2>${t.ejercicios.map(ejercicioHTML).join('')}</section>` : '';
    case 'supuestos': return t.supuestos.map((s, i) => `<section class="lx-sec lx-sup" id="s${i + 1}"><h2>${s.t}</h2><p class="lx-meta">Tiempo recomendado: ${s.min} minutos. Resuélvelo antes de abrir la solución.</p><div class="rj" data-rj="${i + 1}" data-min="${s.min}"></div>${s.p.map(p => /^(Soluci|Estrateg|Altern|Errores|Criterios)/.test(p.t) ? `<details class="lx-det"><summary>${p.t}</summary>${p.h}</details>` : `<h3>${p.t}</h3>${p.h}`).join('')}</section>`).join('');
    default: return '';
  }
}

/** Cuenta atrás de un supuesto. Se guarda cuándo empezó, así que sobrevive a una recarga. */
function atarReloj(r, id) {
  const cs = $$('.rj', r); if (!cs.length) return () => {};
  const lee = () => { const m = /^([a-z0-9-]+#\d+)\|(\d+)$/.exec(String(d().cfg.rel || '')); return m && {k: m[1], t0: Number(m[2])}; };
  const pon = () => { const x = lee(); cs.forEach(c => {
    const k = `${id}#${c.dataset.rj}`, va = x?.k === k, q = va ? Math.round(c.dataset.min * 60 - (Date.now() - x.t0) / 1000) : 0;
    if (c.dataset.va !== String(va)) {
      c.dataset.va = va; c.innerHTML = va ? '<b role="timer"></b><button type="button" class="btn btn-sec">Parar el reloj</button>' : `<button type="button" class="btn btn-sec">Hacerlo con reloj (${c.dataset.min} min)</button>`;
      $('button', c).onclick = () => { d().cfg.rel = va ? '' : `${k}|${Date.now()}`; guardar(); pon(); $('button', c).focus({preventScroll: true}); };
    }
    if (va) { const a = Math.abs(q), h = Math.floor(a / 3600), t = `${h ? h + ':' : ''}${String(Math.floor(a % 3600 / 60)).padStart(h ? 2 : 1, '0')}:${String(a % 60).padStart(2, '0')}`; $('b', c).textContent = q >= 0 ? `Quedan ${t}` : a > 86400 ? 'Tiempo agotado' : `Te has pasado ${t}`; c.classList.toggle('fin', q < 0); }
  }); };
  pon(); const i = setInterval(pon, 1000); return () => clearInterval(i);
}

/** Capítulos del vídeo: saltan al segundo y marcan por dónde va. */
function atarVideos(r) {
  for (const f of $$('.vd', r)) {
    const v = $('video', f), bs = $$('[data-seg]', f);
    bs.forEach(b => { b.onclick = () => { const s = Number(b.dataset.seg); if (v.readyState) v.currentTime = s; else v.addEventListener('loadedmetadata', () => { v.currentTime = s; }, {once: true}); v.play().catch(() => {}); }; });
    v.ontimeupdate = () => { const a = bs.findLast(b => Number(b.dataset.seg) <= v.currentTime + .3); bs.forEach(b => b === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  }
}

let turno = 0;
export async function lector(v, {id, v: vista, a}) {
  cerrarLector(); const mio = ++turno; let parar = () => {};
  const f = ficha(id);
  if (!f) { v.innerHTML = `<div class="lx-vacio"><h1>Este tema todavía no está elaborado</h1><p>Forma parte del programa oficial, pero aún no tiene contenido.</p><a class="btn btn-main" href="#/">Volver al inicio</a></div>`; return; }
  v.innerHTML = `<p class="lx-carga" role="status">Abriendo ${esc(f.titulo)}…</p>`;
  let t, ap = [];
  try { t = await cargar(id); if (!__PUBLICA__ && t.op === 'ita') ap = (await import('../academia/ita-apuntes.js')).apuntesDe(id); } catch { v.innerHTML = `<div class="lx-vacio"><h1>No se ha podido abrir el tema</h1><p>Puede que la aplicación se haya actualizado mientras la tenías abierta. Recarga la página.</p><button type="button" class="btn btn-main" data-rec>Recargar</button></div>`; $('[data-rec]', v).onclick = () => location.reload(); return; }
  if (mio !== turno || !location.hash.includes(enl(id))) return; // se ha navegado a otro sitio mientras cargaba
  const r = reg(id), esP = ['itap', 'a2p'].includes(t.op), casa = OPS[opDe(id)], guia = t.id === 'itap-00' || t.op === 'a2p', op = esP ? null : OPS[t.op], lista = deOp(t.op), i = lista.findIndex(x => x.id === id);
  const hay = {ejercicios: t.ejercicios.length, tarjetas: t.tarjetas.length, test: t.test.length, supuestos: t.supuestos.length, chuleta: t.chuleta, apuntes: ap.length, esquemas: f.nd};
  vista = VISTAS.some(x => x[0] === vista) ? vista : r.vista && !a ? r.vista : 'cero';
  if (vista in hay && !hay[vista]) vista = 'cero';
  r.vista = vista; d().ult[t.op] = id; d().ult.id = id; guardar();
  const e = estado(f), fav = d().fav.includes(id), letra = d().cfg.letra || 1;
  const enlace = k => `#/tema?id=${enl(id)}&v=${k}`;
  v.innerHTML = `
  <div class="lx-barra" role="progressbar" aria-label="Avance de lectura" aria-valuemin="0" aria-valuemax="100"><i></i></div>
  <nav class="migas" aria-label="Estás en">${op ? `<a href="#/${op.ruta}">${op.n}</a> / <a href="${op.temario}">Temario</a> / ` : esP ? `<a href="#/${casa.ruta}">${casa.n}</a> / <a href="#/supuestos?op=${enl(casa.id)}">Supuestos</a> / ` : ''}<span>${guia ? 'Guía general' : `${esP ? 'Clase' : 'Tema'} ${t.n}`}</span></nav>
  <header class="lx-cab"><p class="lx-meta">${/^[IV]+$/.test(t.bloque) ? `Bloque ${t.bloque}, tema ${t.n}` : op ? `Tema ${t.n}` : guia ? 'Guía general de supuestos' : esP ? `Clase ${t.n} de supuestos` : 'Fundamentos'}</p><h1>${esc(t.titulo)}</h1>
    <ul class="lx-datos"><li>${t.min} min de estudio</li><li>Dificultad ${t.dif} de 5</li><li>${t.test.length ? `${t.test.length} preguntas` : t.supuestos.length ? `${t.supuestos.length} supuestos` : 'Un caso real de cada tipo'}</li>${t.ejercicios.length ? `<li>${t.ejercicios.length} ejercicios</li>` : ''}<li>${{elaborado: 'Elaborado, sin segunda revisión', revisado: 'Revisado', verificado: 'Verificado'}[t.estado]} el ${esc(t.rev.split('-').reverse().join('/'))}</li></ul>
    ${t.objetivos.length ? `<details class="lx-det"><summary>Qué sabrás hacer al terminar</summary><ul>${t.objetivos.map(o => `<li>${esc(o)}</li>`).join('')}</ul>${t.oficial ? `<p><b>Epígrafe oficial:</b> ${esc(t.oficial)}</p>` : ''}</details>` : ''}
    <ol class="lx-estados">${CASILLAS.slice(0, esP ? 2 : 4).map(([k, , n]) => `<li class="${e[k] ? 'si' : ''}" title="${esc(CRITERIOS[k])}"><i aria-hidden="true"></i>${n}<span class="sr">: ${e[k] ? 'conseguido' : 'pendiente'}</span></li>`).join('')}</ol></header>
  <div class="lx-tabs chips" role="group" aria-label="Forma de estudiar el tema">${VISTAS.filter(([k]) => !(k in hay) || hay[k]).map(([k, n]) => `<a class="chip" href="${enlace(k)}" aria-current="${k === vista}">${n}</a>`).join('')}</div>
  <div class="lx-util"><label class="lx-busca"><span class="sr">Buscar en el tema</span><input type="search" placeholder="Buscar en el tema" autocomplete="off"></label><span class="lx-hall" aria-live="polite"></span>
    <button type="button" data-x="menos" aria-label="Letra más pequeña">A−</button><button type="button" data-x="mas" aria-label="Letra más grande">A+</button>
    <button type="button" data-x="foco" aria-pressed="false">Concentración</button><button type="button" data-x="fav" aria-pressed="${fav}">Favorito</button><button type="button" data-x="subraya">Subrayar selección</button><button type="button" data-x="imprime">Imprimir o PDF</button></div>
  <div class="lx-grid"><aside class="lx-indice" aria-label="Índice del tema"><details open><summary>En este tema</summary><ol></ol></details></aside>
    <article class="lx-txt" style="--letra:${letra}">${cuerpo(t, vista, ap)}</article></div>
  <section class="lx-notas"><h2><label for="lx-nota">Mis notas del tema</label></h2><textarea id="lx-nota" rows="4" placeholder="Escribe aquí tus dudas, reglas o recordatorios. Se guardan solas en este navegador.">${esc(d().notas[id] || '')}</textarea><p class="lx-guardado" role="status"></p></section>
  <div class="lx-fin"><button type="button" class="btn btn-main" data-x="est" aria-pressed="${e.estudiado}">${e.estudiado ? 'Estudiado. Quitar la marca' : 'Marcar como estudiado'}</button>${esP ? (vista === 'supuestos' ? `<a class="btn btn-sec" href="#/supuestos?op=${enl(casa.id)}">Volver a los supuestos</a>` : !t.supuestos.length ? `<a class="btn btn-sec" href="#/tema?id=${enl(lista[i + 1].id)}">Empezar la primera clase</a>` : `<a class="btn btn-sec" href="${enlace('supuestos')}">Resolver los supuestos</a>`) : vista !== 'test' ? `<a class="btn btn-sec" href="${enlace('test')}">Hacer el test</a>` : ''}</div>
  ${op ? `<nav class="lx-hoja" aria-label="Otros temas de esta parte">${mini(t.op, oficiales(t.op).filter(b => b.temas.some(z => z.id === id)), id)}<button type="button" class="btn btn-sec" data-ir-tema>Ir a otro tema</button></nav>` : ''}
  <div class="pasar">${lista[i - 1] ? `<a class="btn btn-sec" href="#/tema?id=${enl(lista[i - 1].id)}">Anterior: ${esc(lista[i - 1].titulo)}</a>` : '<span></span>'}${lista[i + 1] ? `<a class="btn btn-sec" href="#/tema?id=${enl(lista[i + 1].id)}">Siguiente: ${esc(lista[i + 1].titulo)}</a>` : ''}</div>`;
  document.title = `${t.titulo} | Academia Casilla`;
  const art = $('.lx-txt', v), quitar = [];
  if (vista === 'test') montarTest(art, t.test, {volver: `#/tema?id=${enl(id)}`, titulo: 'Test del tema'});
  else if (vista === 'tarjetas') montarTarjetas(art, t.tarjetas, {titulo: 'Tarjetas del tema'});
  else { mates(art); atarVideos(art); parar = atarReloj(art, id); quitar.push(montarSimulaciones(art)); if (vista === 'ejercicios') montarProfesor(art, t.ejercicios, id); }

  // Índice con el apartado actual resaltado.
  const hs = $$('.lx-sec', art).filter(s => s.id), ind = $('.lx-indice ol', v);
  if (hs.length > 1) {
    ind.innerHTML = hs.map(s => `<li><a href="${enlace(vista)}&a=${s.id}" data-a="${s.id}">${esc($('h2', s).textContent)}</a></li>`).join('');
    ind.onclick = ev => { const l = ev.target.closest('a'); if (!l) return; ev.preventDefault(); $('#' + CSS.escape(l.dataset.a), art).scrollIntoView({behavior: reducido() ? 'auto' : 'smooth'}); };
    const io = new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) for (const l of $$('a', ind)) l.toggleAttribute('aria-current', l.dataset.a === x.target.id); }, {rootMargin: '-15% 0px -75% 0px'});
    hs.forEach(s => io.observe(s)); quitar.push(() => io.disconnect());
    if (innerWidth < 992) $('.lx-indice details', v).open = false;
  } else $('.lx-grid', v).classList.add('sin-indice');

  // Avance, última posición y «leído» al llegar al final.
  const barra = $('.lx-barra', v), lectura = vista === 'cero' || vista === 'completo';
  const mover = () => {
    const c = art.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - c.top) / Math.max(1, c.height)));
    $('i', barra).style.transform = `scaleX(${p})`; barra.setAttribute('aria-valuenow', Math.round(p * 100));
    const r = reg(id);
    if (lectura && scrollY > 200) { r.pos = {v: vista, y: Math.round(-c.top), p: Math.round(p * 100)}; if (p > .97 && !r.leido) { r.leido = dia(); } guardarLuego(); }
  };
  addEventListener('scroll', mover, {passive: true}); quitar.push(() => removeEventListener('scroll', mover)); 
  requestAnimationFrame(() => {
    if (a) $('#' + CSS.escape(a), art)?.scrollIntoView();
    else if (lectura && r.pos?.v === vista && r.pos.y > 300) {
      const y0 = r.pos.y, b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-main lx-seguir'; b.textContent = 'Seguir donde lo dejaste';
      b.onclick = () => { scrollTo({top: art.getBoundingClientRect().top + scrollY + y0, behavior: reducido() ? 'auto' : 'smooth'}); b.remove(); };
      $('.lx-cab', v)?.append(b);
    }
    mover(); pintarSub();
  });

  // Subrayado y buscador con la API de resaltado, sin tocar el texto.
  const nodos = () => { const w = document.createTreeWalker(art, NodeFilter.SHOW_TEXT), out = []; let n; while ((n = w.nextNode())) if (!n.parentElement.closest('.katex, svg, button, textarea')) out.push(n); return out; };
  const buscar = q => { const out = []; const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const nq = norm(q); if (!nq) return out; for (const n of nodos()) { const s = norm(n.data); if (s.length !== n.data.length) continue; let k = -1; while ((k = s.indexOf(nq, k + 1)) >= 0) { const g = new Range(); g.setStart(n, k); g.setEnd(n, k + nq.length); out.push(g); } } return out; };
  const HL = globalThis.CSS?.highlights;
  function pintarSub() { if (!HL) return; const rs = (d().sub[id] || []).flatMap(s => buscar(s).slice(0, 1)); HL.set('subrayado', new Highlight(...rs)); }
  quitar.push(() => { HL?.delete('subrayado'); HL?.delete('busqueda'); });
  let hall = [], cual = -1;
  const caja = $('.lx-busca input', v), cuantos = $('.lx-hall', v);
  caja.oninput = () => { hall = caja.value.trim().length > 1 ? buscar(caja.value.trim()) : []; cual = -1; HL?.set('busqueda', new Highlight(...hall)); cuantos.textContent = caja.value.trim().length > 1 ? `${hall.length} resultados${hall.length ? '. Intro para ir al siguiente' : ''}` : ''; };
  caja.onkeydown = ev => { if (ev.key === 'Enter' && hall.length) { ev.preventDefault(); cual = (cual + 1) % hall.length; hall[cual].startContainer.parentElement.scrollIntoView({block: 'center'}); cuantos.textContent = `${cual + 1} de ${hall.length}`; } };

  const nota = $('#lx-nota', v); const aviso = $('.lx-guardado', v); let tn = 0;
  const apuntar = () => { if (!tn) return; clearTimeout(tn); tn = 0; if (nota.value.trim()) d().notas[id] = nota.value; else delete d().notas[id]; aviso.textContent = guardar() ? 'Nota guardada.' : 'No se ha podido guardar: el navegador no tiene espacio.'; };
  nota.oninput = () => { clearTimeout(tn); tn = setTimeout(apuntar, 500); };
  nota.onchange = apuntar; addEventListener('pagehide', apuntar); quitar.push(() => { apuntar(); removeEventListener('pagehide', apuntar); });
  const X = {
    menos: () => tam(-.1), mas: () => tam(.1),
    foco: b => { const s = document.body.classList.toggle('concentracion'); b.setAttribute('aria-pressed', s); },
    fav: b => b.setAttribute('aria-pressed', alternar('fav', id)),
    imprime: () => { $$('.lx-txt details', v).forEach(x => { x.open = true; }); print(); },
    subraya: () => {
      const s = getSelection(), txt = s.toString().trim(), l = d().sub[id] ??= [];
      if (!txt || !art.contains(s.anchorNode)) { cuantos.textContent = 'Selecciona primero un fragmento del tema.'; return; }
      const trozos = txt.split(/\n+/).map(z => z.trim()).filter(z => z.length > 2);
      const ya = l.findIndex(z => trozos.some(y => z === y || z.includes(y))); if (ya >= 0) l.splice(ya, 1); else l.push(...trozos);
      guardar(); s.removeAllRanges(); pintarSub(); cuantos.textContent = ya >= 0 ? 'Subrayado quitado.' : HL ? 'Subrayado guardado.' : 'Guardado en Mis apuntes. Este navegador no puede resaltarlo aquí.';
    },
    est: b => { const r = reg(id); r.est = r.est ? null : dia(); guardar(); b.setAttribute('aria-pressed', !!r.est); b.textContent = r.est ? 'Estudiado. Quitar la marca' : 'Marcar como estudiado'; const li = $$('.lx-estados li', v)[1], sr = $('.sr', li); li.classList.toggle('si', !!r.est); if (sr) sr.textContent = r.est ? ': conseguido' : ': pendiente'; }
  };
  const tam = k => { const n = Math.max(.8, Math.min(1.6, (d().cfg.letra || 1) + k)); d().cfg.letra = Number(n.toFixed(1)); art.style.setProperty('--letra', d().cfg.letra); guardar(); };
  $$('[data-x]', v).forEach(b => { b.onclick = () => X[b.dataset.x](b); });
  const esc2 = ev => { if (ev.key === 'Escape' && document.body.classList.contains('concentracion')) X.foco($('[data-x=foco]', v)); };
  addEventListener('keydown', esc2); quitar.push(() => removeEventListener('keydown', esc2));
  // Tiempo de estudio: solo cuenta con la pestaña visible y actividad en los últimos dos minutos.
  let act = Date.now(); const viva = () => { act = Date.now(); }, ev = ['scroll', 'pointerdown', 'keydown'];
  ev.forEach(k => addEventListener(k, viva, {passive: true}));
  const cron = setInterval(() => { if (!document.hidden && Date.now() - act < 12e4) sumarTiempo(id, 15); }, 15000);
  quitar.push(() => { clearInterval(cron); ev.forEach(k => removeEventListener(k, viva)); });
  // Ampliar diagramas.
  art.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('.dg-marco')) ev.target.click(); });
  art.addEventListener('click', ev => { const g = ev.target.closest('.dg-marco'); if (!g) return; const dl = document.createElement('dialog'); dl.className = 'lx-zoom'; dl.innerHTML = `<form method="dialog"><button class="btn btn-sec">Cerrar</button></form>${g.outerHTML}`; document.body.append(dl); dl.onclose = () => dl.remove(); dl.showModal(); });
  quitar.push(() => parar());
  limpiar = () => quitar.forEach(q => q?.());
}
