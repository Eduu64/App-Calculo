// El temario de cada proceso: bloques con su avance y una fila por tema, con su estado solo cuando ya lo has empezado.
import {enl} from '../enlace.js';
import {$, $$, esc} from '../ui.js';
import {OPS, CIFRAS, extra} from './temas.js';
import {d, guardar, estado, progreso, CRITERIOS} from './datos.js';
import {oficiales, corto, situ, contar, resumen, detalle, barra, SITU} from './piezas.js';
import {normal, encaja, leerCodigo} from './codigo.js';
import {temario as motivo} from '../landing/dibujos.js';

export const CASILLAS = [['leido', 'L', 'Leído'], ['estudiado', 'E', 'Estudiado'], ['practicado', 'P', 'Practicado'], ['dominado', 'D', 'Dominado']];
const CODIGO = {C: 'Comunes', E: 'Específicos', M: 'Matemáticas', F: 'Física'};
const logrado = f => { const e = f ? estado(f) : {}, l = CASILLAS.filter(([k]) => e[k]).map(c => c[2].toLowerCase()); return l.length ? `. Casillas rellenas: ${l.join(', ')}` : ''; };
export const epigrafe = t => [t.t, ...(t.e || [])].join(' ').trim();
const plano = s => normal(s).replace(/[.,;:]/g, '');

const veces = n => `${n} ${n === 1 ? 'vez' : 'veces'}`;
/** Frase con lo que ha caído un tema en los exámenes reunidos. En Ingenieros hay recuentos que comparten dos temas. */
export function haCaido(o, b, n) {
  const x = CIFRAS[o]?.frec?.[b + n]; if (!x) return '';
  if (typeof x === 'number') return `Ha caído ${veces(x)}`;
  const p = x.p ? `${x.p} ${x.p === 1 ? 'problema' : 'problemas'}` : '';
  return !x.n ? p ? `Ha caído en ${p}, no en el test` : 'No ha caído en los exámenes reunidos' : `Ha caído ${veces(x.n)} en el test${p ? ` y en ${p}` : ''}${x.con ? `, junto con el tema ${x.con}` : ''}`;
}
/** Los temas que más han caído, con su barra. Los que comparten recuento salen en una sola línea. */
export function ranking(o, cuantos = 6) {
  const l = [], ya = new Set(), bs = oficiales(o);
  for (const b of bs) for (const t of b.temas) { const x = CIFRAS[o]?.frec?.[b.id + t.n], n = x?.n ?? x; if (!n || ya.has(b.id + t.n)) continue; if (x.con) ya.add(b.id + x.con); l.push({b, t, n, con: x.con}); }
  if (!l.length) return '';
  const grupos = new Set(l.map(z => z.b)).size > 1 ? bs.map(b => [b.titulo, l.filter(z => z.b === b)]).filter(([, z]) => z.length) : [['', l]];
  return `<section class="bloque rk"><h2>Lo que más ha caído</h2><p>Preguntas de test en los exámenes reunidos y cómo llevas cada tema.</p><div class="rk-g">${grupos.map(([g, z]) => { z.sort((a, b) => b.n - a.n); const m = z[0].n; return `<div>${g ? `<h3>${esc(g)}</h3>` : ''}<ol>${z.slice(0, cuantos).map(({b, t, n, con}) => `<li><a href="#/tema?id=${enl(t.id)}"><span>${t.n}${con ? ` y ${con}` : ''}. ${esc(corto(t))}${con ? ` y ${esc(corto(b.temas.find(z => z.n === con)).replace(/^./, c => c.toLowerCase()))}` : ''}<small>${SITU[situ(t)]?.[0] ?? ''}</small></span><b>${n}</b><i aria-hidden="true"><i style="width:${n / m * 100}%"></i></i></a></li>`).join('')}</ol></div>`; }).join('')}</div></section>`;
}

function fila(o, b, t) {
  const k = situ(t), url = t.f ? `#/tema?id=${enl(t.id)}` : '', caen = haCaido(o, b.id, t.n), epi = epigrafe(t);
  const aqui = d().ult[o] === t.id, p = d().t[t.id]?.pos?.p;
  return `<li data-id="${esc(t.id)}" data-b="${b.id}" data-n="${t.n}" data-s="${k}"${aqui ? ' data-aqui' : ''}><${url ? `a href="${url}"` : 'div'} class="h-f">
    <span class="h-n">${t.n}</span><span class="h-t"><b>${esc(corto(t))}</b>${plano(epi) !== plano(corto(t)) ? `<span class="h-e">${esc(epi)}</span>` : ''}<span class="h-d">${t.f ? detalle(t) : 'En preparación'}${caen ? `. <strong>${caen}</strong>` : ''}</span>
    ${aqui ? `<span class="h-a">Lo dejaste aquí${p > 3 && !estado(t.f).leido ? `, al ${p} %` : ''}</span>` : ''}</span>${['pendiente', 'sin'].includes(k) ? `<span class="sr">. ${SITU[k][0]}</span>` : `<span class="h-s"><span class="h-k k-${k}">${k === 'repaso' ? 'Toca repasar' : SITU[k][0]}</span><span class="sr">${logrado(t.f)}</span></span>`}</${url ? 'a' : 'div'}></li>`;
}
const media = b => progreso(b.temas.map(t => t.f).filter(Boolean));
/** Marcado del temario para una lista de bloques. */
export const hojaHTML = (o, bs) => `<div class="hoja hoja-${o}">${bs.map(b => `<section class="h-b h-b-${b.id.toLowerCase()}" data-bloque="${b.id}" aria-label="${esc(o === 'a2' ? `Bloque ${b.id}. ${b.titulo}` : b.titulo)}">
  <header>${o === 'a2' ? `<span class="h-id" aria-hidden="true">${b.id}</span>` : ''}<div><h2>${esc(b.titulo)}</h2><p>${b.temas.length} temas. ${resumen(contar(b.temas)).replace(/^./, c => c.toUpperCase())}.</p></div>
  ${OPS[o] ? `<div class="h-pg"><p><b>${media(b)} %</b> completado</p>${barra(media(b), 'Avance del bloque')}</div><a class="btn btn-sec" href="#/test?op=${enl(o)}&b=${b.id}">Hacer preguntas</a>` : ''}</header>
  <ol class="h-ol">${b.temas.map(t => fila(o, b, t)).join('')}</ol></section>`).join('')}</div>`;

const chips = n => `<button type="button" class="chip" data-f="" aria-pressed="true">Todos <b>${Object.values(n).reduce((a, x) => a + x, 0)}</b></button>${['repaso', 'iniciado', 'pendiente', 'dominado', 'sin'].map(k => !n[k] ? '' : `<button type="button" class="chip" data-f="${k}" aria-pressed="false">${SITU[k][0]} <b>${n[k]}</b></button>`).join('')}`;

/** Hoja con buscador, filtros, salto entre bloques, regla para el pulgar y modo «tapar títulos». */
export function montarHoja(caja, o, {bloque = ''} = {}) {
  const bs = oficiales(o), tot = bs.flatMap(b => b.temas.map(t => ({...t, b: b.id}))), cfg = d().cfg;
  const con = cfg['epi-temario'] ?? false;
  const buscables = new Map(tot.map(t => [t.id, {op: o, bloque: t.b, n: t.n, texto: normal(`${corto(t)} ${epigrafe(t)}`)}]));
  caja.innerHTML = `<div class="h-m"><label class="h-q"><span class="sr">Buscar por número o título</span><input type="search" placeholder="Número o título: ${o === 'a2' ? 'III 12' : o === 'ita' ? 'E 12' : '12'}, ${o === 'ing' ? 'fluidos' : 'redes'}" autocomplete="off" enterkeyhint="search"></label>
      <div class="chips h-fs" role="group" aria-label="Filtrar por estado">${chips(contar(tot))}</div>
      <div class="h-op"><button type="button" class="chip" data-epi aria-pressed="${con}">Ver programa del BOE</button><button type="button" class="chip" data-tapar aria-pressed="false">Tapar títulos</button></div></div>
    <p class="h-av" role="status"></p>${hojaHTML(o, bs)}
    <nav class="h-pie" aria-label="Saltar a un bloque">${bs.map(b => `<button type="button" data-ir="${b.id}">${o === 'a2' ? `<span class="sr">Bloque </span>${b.id}` : CODIGO[b.id]}</button>`).join('')}<button type="button" data-ir-tema>Ir a un tema</button></nav>
    <div class="h-regla" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Recorrer los temas" aria-valuemin="1" aria-valuemax="${tot.length}" aria-valuenow="1"></div><p class="h-globo" aria-hidden="true" hidden></p>`;
  const hoja = $('.hoja', caja), lis = $$('.h-ol li', hoja), aviso = $('.h-av', caja), campo = $('input', caja), regla = $('.h-regla', caja), globo = $('.h-globo', caja);
  hoja.classList.toggle('con-epi', con);
  let filtro = '', idx, turno = 0;

  const aplicar = async () => {
    const mio = ++turno, txt = campo.value.trim(), q = normal(txt), cod = leerCodigo(q), hondo = q.length > 2 && !cod;
    pinta(txt, q, cod, hondo && !idx);
    // El título responde al momento; el contenido se busca cuando ha llegado su índice.
    if (hondo && !idx) { idx = {...await extra('busqueda-' + o).catch(() => null)}; if (!__PUBLICA__ && o === 'ita') { const ap = (await import('../academia/ita-apuntes.js')).textos(); for (const k in ap) idx[k] = `${idx[k] || ''} ${ap[k]}`; } if (mio === turno) pinta(txt, q, cod); }
  };
  const pinta = (txt, q, cod, buscando) => {
    let n = 0, dentro = 0;
    for (const li of lis) {
      const t = buscables.get(li.dataset.id), titulo = encaja(q, t), cont = !titulo && !cod && q.length > 2 && idx?.[li.dataset.id]?.includes(q);
      const ok = (!filtro || li.dataset.s === filtro) && (titulo || cont);
      li.hidden = !ok; li.classList.toggle('h-dentro', !!cont); n += ok; dentro += ok && !!cont;
    }
    for (const s of $$('.h-b', hoja)) s.hidden = !$$('li', s).some(l => !l.hidden);
    aviso.textContent = !q && !filtro ? '' : !n && buscando ? 'Buscando dentro de los temas…' : !n ? `Ningún tema ${q ? `coincide con «${txt}»` : `está en «${SITU[filtro][0].toLowerCase()}»`}${q && filtro ? ' con este filtro' : ''}. ${q ? 'Prueba con el número o con otra palabra.' : ''}`
      : `${n} ${n === 1 ? 'tema' : 'temas'}${dentro ? `. ${dentro === n ? 'Lo tratan' : `${dentro} lo tratan`} dentro del contenido, no en el título` : ''}.`;
    marcas();
  };
  campo.oninput = aplicar;
  campo.onkeydown = e => { if (e.key !== 'Enter') return; const l = lis.filter(x => !x.hidden); if (campo.value.trim() && l.length === 1) $('a', l[0])?.click(); };
  $$('[data-f]', caja).forEach(b => { b.onclick = () => { filtro = b.dataset.f; $$('[data-f]', caja).forEach(x => x.setAttribute('aria-pressed', x === b)); aplicar(); }; });
  $('[data-epi]', caja).onclick = e => { const v = hoja.classList.toggle('con-epi'); e.currentTarget.setAttribute('aria-pressed', v); cfg['epi-temario'] = v; guardar(); };

  // Tapar: se recuerda el título a partir del número. El primer toque destapa y el segundo abre.
  const tapados = () => $$('li.tapado', hoja).length;
  const contarTapados = () => { aviso.textContent = `Di el título antes de tocar la fila. Destapados: ${lis.length - tapados()} de ${lis.length}.`; };
  $('[data-tapar]', caja).onclick = e => {
    const v = hoja.classList.toggle('tapada'); e.currentTarget.setAttribute('aria-pressed', v);
    for (const li of lis) { li.classList.toggle('tapado', v); const a = $('a', li); if (a) v ? a.setAttribute('aria-label', `Tema ${li.dataset.n}. Título tapado, pulsa para verlo`) : a.removeAttribute('aria-label'); }
    if (v) contarTapados(); else aplicar();
  };
  hoja.addEventListener('click', e => { const li = e.target.closest('li.tapado'); if (!li) return; e.preventDefault(); li.classList.remove('tapado'); $('a', li)?.removeAttribute('aria-label'); contarTapados(); });

  const irBloque = b => $(`[data-bloque="${CSS.escape(b)}"]`, hoja)?.scrollIntoView();
  $$('[data-ir]', caja).forEach(b => { b.onclick = () => irBloque(b.dataset.ir); });

  // Regla: una marca por tema en el borde derecho. Se arrastra con el pulgar y dice por qué tema vas.
  let vis = lis;
  const marcas = () => { vis = lis.filter(l => !l.hidden); regla.innerHTML = vis.map((l, i) => `<i class="s-${l.dataset.s}${l.dataset.b !== vis[i - 1]?.dataset.b ? ' ini' : ''}"></i>`).join(''); regla.hidden = vis.length < 8; regla.setAttribute('aria-valuemax', vis.length); };
  const nombre = l => `${o === 'a2' ? `${l.dataset.b} ` : ''}${l.dataset.n}. ${hoja.classList.contains('tapada') && l.classList.contains('tapado') ? 'Título tapado' : $('.h-t b', l).textContent}`;
  const poner = i => { i = Math.max(0, Math.min(vis.length - 1, i)); const l = vis[i]; if (!l) return; scrollTo({top: l.getBoundingClientRect().top + scrollY - innerHeight * .3, behavior: 'instant'}); lis.forEach(x => x.classList.toggle('h-mira', x === l)); regla.setAttribute('aria-valuenow', i + 1); regla.setAttribute('aria-valuetext', nombre(l)); globo.textContent = nombre(l); };
  const mover = e => { const r = regla.getBoundingClientRect(); poner(Math.floor((e.clientY - r.top) / r.height * vis.length)); };
  const soltar = () => { globo.hidden = true; lis.forEach(x => x.classList.remove('h-mira')); };
  regla.onpointerdown = e => { regla.setPointerCapture(e.pointerId); globo.hidden = false; mover(e); };
  regla.onpointermove = e => { if (regla.hasPointerCapture(e.pointerId)) mover(e); };
  regla.onpointerup = regla.onpointercancel = soltar; regla.onblur = soltar;
  regla.onkeydown = e => { const a = Number(regla.getAttribute('aria-valuenow')) - 1, k = {ArrowDown: a + 1, ArrowRight: a + 1, ArrowUp: a - 1, ArrowLeft: a - 1, PageDown: a + 10, PageUp: a - 10, Home: 0, End: vis.length - 1}[e.key]; if (k === undefined) { if (e.key === 'Enter') $('a', vis[a])?.click(); return; } e.preventDefault(); globo.hidden = false; poner(k); };
  marcas();
  // La regla solo se ve mientras la hoja está en pantalla.
  new IntersectionObserver(([e]) => regla.classList.toggle('fuera', !e.isIntersecting), {rootMargin: '-45% 0px -45% 0px'}).observe(hoja);
  if (bloque) requestAnimationFrame(() => irBloque(bloque));
}

/** Por dónde seguir: el último tema abierto o el primero sin dominar. */
export function siguiente(o) {
  const x = d(), con = oficiales(o).flatMap(b => b.temas.map(t => ({...t, b: b.id}))).filter(t => t.f), u = con.find(t => t.id === x.ult[o]);
  const t = u && !estado(u.f).dominado ? u : con.find(z => situ(z) !== 'dominado');
  if (!t) return null;
  const e = estado(t.f), p = x.t[t.id]?.pos?.p || 0, sigue = t === u, leyendo = sigue && !e.leido && p > 3;
  return {t, p: leyendo ? p : 0, rotulo: sigue ? 'Lo dejaste aquí' : con.some(z => situ(z) !== 'pendiente') ? 'Lo siguiente' : 'Empieza por aquí',
    codigo: o === 'a2' ? `${t.b} ${t.n}` : `${t.n}`, url: `#/tema?id=${enl(t.id)}${sigue && e.leido ? '&v=test' : ''}`, accion: sigue && e.leido ? 'Hacer su test' : leyendo ? 'Seguir leyendo' : 'Abrir el tema',
    dato: leyendo ? `Has leído el ${p} %.` : sigue && e.practicado ? `Llevas un ${Math.round(e.acierto * 100)} % de acierto reciente.` : sigue && e.leido ? 'Ya lo has leído. Falta comprobar qué ha quedado.' : `Se lee en ${t.f.min} minutos y tiene ${t.f.nt} preguntas.`};
}

const EXAMEN = {a2: ['100 preguntas en 100 minutos', 'Un tercio'], ita: ['70 preguntas en 90 minutos', 'Un cuarto'], ing: ['Hasta 100 preguntas en 2 horas', 'Un tercio']};
const fecha = s => new Date(s + 'T12:00').toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'});
/** Cabecera ilustrada para las pantallas de una oposición que no son el temario. */
export const banda = (o, h1, txt) => `<header class="tm tm-${o}"><div class="tm-t"><h1>${h1}</h1>${txt}</div><div class="tm-d">${motivo[o]}</div></header>`;
/** Cabecera del temario: avance, por dónde seguir y las reglas del examen en una línea. */
export function cabecera(o, titulo) {
  const O = OPS[o], ts = oficiales(o).flatMap(b => b.temas), ex = d().cfg['ex-' + o], s = siguiente(o), pct = progreso(ts.map(t => t.f).filter(Boolean));
  return `<header class="tm tm-${o}"><div class="tm-t"><h1>${titulo || O.n}</h1><p>${ts.length} temas. ${resumen(contar(ts)).replace(/^./, c => c.toUpperCase())}.</p><div class="tm-p">${barra(pct, 'Avance del temario')}<b>${pct} %</b></div>
    <p class="tm-x">Examen tipo test: ${EXAMEN[o][0].replace(/^./, c => c.toLowerCase())}. Cada fallo resta ${EXAMEN[o][1].toLowerCase()}. ${ex ? `Tu fecha: ${fecha(ex)}.` : ''} <a href="#/hoy?op=${enl(o)}">${ex ? 'Cambiar fecha' : 'Poner la fecha de mi examen'}</a></p></div><div class="tm-d">${motivo[o]}</div></header>
    ${s ? `<a class="tm-s" href="${s.url}"><span><small>${s.rotulo}</small><b>${s.codigo}. ${esc(s.t.f.titulo)}</b><small>${s.dato}</small></span><span class="btn">${s.accion}</span></a>` : ts.some(t => t.f) ? '<p class="tm-s"><b>Has dominado todo el temario.</b></p>' : ''}`;
}
/** Una marca por tema, enlazada. Para la portada y el pie del lector. */
export const mini = (o, bs, actual = '') => `<div class="mini-h">${bs.map(b => `<p>${o === 'a2' ? `<b>${b.id}</b>` : ''}<span>${b.temas.map(t => `<a href="#/tema?id=${enl(t.id)}" class="s-${situ(t)}"${t.id === actual ? ' aria-current="true"' : ''} title="${t.n}. ${esc(corto(t))}"><span aria-hidden="true">${t.n}</span><span class="sr">Tema ${t.n}, ${esc(corto(t))}. ${SITU[situ(t)][0]}</span></a>`).join('')}</span></p>`).join('')}</div>`;
export const metodo = () => `<ol class="met">${CASILLAS.map(([k, l, n]) => `<li><span class="met-c" aria-hidden="true">${l}</span><h3>${n}</h3><p>${CRITERIOS[k]}</p></li>`).join('')}</ol>`;
