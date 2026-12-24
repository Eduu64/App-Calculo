// Pantallas del sistema de estudio: temario oficial, sesión del día, avance, tests, tarjetas, supuestos, biblioteca y apuntes.
import {$, $$, esc, fmt, mates} from '../ui.js';
import {PROGRAMAS, OPS, CIFRAS, ficha, deOp, cargar, extra, preguntasDe, mezclar} from './temas.js';
import {d, guardar, estado, progreso, pendientes, fallos, racha, segundosHoy, planificar, exportarTodo, importarTodo, CRITERIOS, dia, opDe} from './datos.js';
import {montarTest, montarTarjetas, montarSimulacro, REGLAS} from './practica.js';
import {ejercicioHTML, montarProfesor} from './profesor.js';
import {FAMILIAS, crear} from './familias.js';
import {oficiales, corto, contar, resumen, situ, sello, tira, detalle, barra, min, paso, SITU, ICO} from './piezas.js';
import {a2Inicio as portadaA2} from './a2.js';

const op = p => { const u = opDe(d().ult.id || ''); return OPS[p.op] ? p.op : OPS[u] ? u : 'a2'; };
const cab = (t, l, extra = '') => `<header class="cab"><h1>${t}</h1>${l ? `<p class="lead">${l}</p>` : ''}${extra}</header>`;
const elegirOp = (o, ruta) => `<div class="chips" role="group" aria-label="Oposición">${Object.values(OPS).map(x => `<a class="chip" href="#/${ruta}?op=${x.id}" aria-current="${x.id === o}">${x.n}</a>`).join('')}</div>`;

// ---------- Plazos de solicitud. Cálculo propio a partir del BOE; caducan solos. ----------
const PLAZOS = {
  ita: {hasta: '2026-12-24', t: 'El plazo de solicitud de ITA 2026 acaba en torno al 24 de diciembre', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24731'},
  a2: {hasta: '2026-12-28', t: 'El plazo de solicitud de A2 AGE acaba en torno al 28 de diciembre', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24839'}
};
/** Plazos que siguen abiertos, para enseñarlos con su fecha en la portada. */
export const plazosAbiertos = (hoy = dia()) => Object.entries(PLAZOS).filter(([, p]) => hoy <= p.hasta).map(([op, p]) => ({op, ...p}));
export const avisoPlazo = (o, hoy = dia()) => (o ? [o] : Object.keys(PLAZOS)).filter(k => PLAZOS[k] && hoy <= PLAZOS[k].hasta).map(k => `<p class="aviso"><b>${PLAZOS[k].t}.</b> Son 20 días hábiles contados por nosotros desde la publicación. Confirma la fecha en la sede antes de fiarte. <a href="${PLAZOS[k].url}" target="_blank" rel="noopener noreferrer">Convocatoria en el BOE</a></p>`).join('');

// ---------- Resumen de la portada ----------
export function resumenInicio() {
  const h = new Date().getHours(), meta = d().cfg.meta || 60, hoy = segundosHoy(), u = ficha(d().ult.id), r = racha(), o = u ? u.op : null;
  const plan = o && OPS[o] ? planificar({fichas: deOp(o), minutos: 60, examen: d().cfg['ex-' + o]})[0] : null, act = d().dias[dia()] || {}, q = Object.values(act).reduce((a, x) => a + (x.q || 0), 0);
  return `<section class="hoy" aria-label="Tu día"><div><h2>${h < 6 || h >= 21 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes'}</h2>
    ${u ? `<p>Lo último que abriste fue <b>${esc(u.titulo)}</b>, de ${OPS[u.op]?.n || 'Fundamentos'}.</p><div class="cta"><a class="btn btn-main" href="#/tema?id=${u.id}">Seguir estudiando</a><a class="btn btn-sec" href="#/hoy?op=${o in OPS ? o : 'a2'}">Qué estudio hoy</a></div>` : `<p>Elige una oposición y abre su primer tema. A partir de ahí, aquí verás por dónde vas.</p><div class="cta"><a class="btn btn-sec" href="#/hoy">Preparar una sesión</a></div>`}</div>
    <div class="hoy-dat"><p><b>${min(hoy)}</b> de ${meta} min de hoy</p>${barra(Math.min(100, Math.round(hoy / 60 / meta * 100)), 'Objetivo diario')}<p>${q ? `${q} preguntas contestadas hoy. ` : ''}${r > 1 ? `Llevas ${r} días seguidos.` : ''}${plan ? ` Siguiente paso: ${paso(plan, o).t.replace(/^./, c => c.toLowerCase())}.` : ''}</p></div></section>`;
}
export const avanceTarjeta = o => { const fs = deOp(o), n = oficiales(o).reduce((a, b) => a + b.temas.length, 0); return {pct: progreso(fs), listos: oficiales(o).flatMap(b => b.temas).filter(t => t.f).length, total: n}; };

export const a2Inicio = v => portadaA2(v, avisoPlazo('a2'));

// ---------- Temario oficial ----------
export function temario(v, p) {
  const o = op(p), O = OPS[o], bs = oficiales(o), tot = bs.flatMap(b => b.temas), hechos = tot.filter(t => t.f), n = contar(tot);
  const ant = (b, t) => o === 'ita' && b.id === 'E' ? `#/ita-temario?t=${t.n}` : '';
  const caen = (b, t) => { const k = o === 'ita' && CIFRAS.ita.frec?.[b.id + t.n]; return k ? `. Han caído ${k} preguntas` : ''; };
  const fila = (b, t) => {
    const k = situ(t), url = t.f ? `#/tema?id=${t.id}` : ant(b, t), eti = url ? `a href="${url}"` : 'div';
    return `<li data-q="${esc(t.id)}" data-s="${k}"><${eti} class="fila f-${k}"><span class="op-n">${t.n}</span><span class="fila-t"><b>${esc(corto(t))}</b>${t.f || url || caen(b, t) ? `<small>${t.f ? detalle(t) : url ? 'Abre los apuntes anteriores' : 'Aún sin clase guiada'}${caen(b, t)}</small>` : ''}</span>${sello(k)}</${url ? 'a' : 'div'}></li>`;
  };
  v.innerHTML = cab(`Temario de ${O.n}`, `${hechos.length} de los ${tot.length} temas del programa oficial tienen clase guiada, test y tarjetas.${o === 'a2' ? '' : ` También sigues teniendo el <a href="${o === 'ita' ? '#/ita-temario' : '#/temario'}">temario anterior</a>, completo.`}${o === 'ita' && CIFRAS.ita.anios ? ` «Han caído» cuenta las ${fmt(CIFRAS.ita.preguntas)} preguntas de los ${CIFRAS.ita.examenes} exámenes analizados, de ${CIFRAS.ita.anios[0]} a ${CIFRAS.ita.anios[1]}. Sirve para priorizar, no para predecir.` : ''}`) +
    `<div class="buscar"><label>Buscar un tema <input type="search" class="buscador" placeholder="Cifrado, recursos, redes…" autocomplete="off"></label>
      <div class="chips" role="group" aria-label="Filtrar por situación"><button type="button" class="chip" data-f="" aria-pressed="true">Todos <b>${tot.length}</b></button>${Object.keys(SITU).filter(k => n[k]).map(k => `<button type="button" class="chip" data-f="${k}" aria-pressed="false"><i class="pt s-${k}"></i>${SITU[k][0]} <b>${n[k]}</b></button>`).join('')}</div></div><p class="hallados" aria-live="polite"></p>` +
    bs.map(b => `<section class="op-sec bq-${b.id.toLowerCase()}" id="b-${b.id}"><header class="op-t">${o === 'a2' ? `<span class="bq-ico">${ICO[b.id]}</span>` : ''}<div><h2>${o === 'a2' ? `Bloque ${b.id}` : esc(b.titulo)}</h2>${o === 'a2' ? `<p>${esc(b.titulo)}</p>` : ''}</div>${tira(b.temas)}<p class="bq-r">${resumen(contar(b.temas))}</p>${b.temas.some(t => t.f) ? `<a class="enlace" href="#/test?op=${o}&b=${b.id}">Preguntas ${o === 'a2' ? 'del bloque' : 'de esta parte'}</a>` : ''}</header><ol class="op-l">${b.temas.map(t => fila(b, t)).join('')}</ol></section>`).join('');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); let idx, filtro = '';
  const aplicar = async () => {
    const txt = $('.buscador', v).value.trim(), q = norm(txt); if (q.length > 1) idx ??= await extra('busqueda'); let k = 0;
    for (const li of $$('.op-l li', v)) { const id = li.dataset.q, t = tot.find(x => x.id === id), ok = (!filtro || li.dataset.s === filtro) && (q.length < 2 || norm(t.t + ' ' + (t.e || []).join(' ') + ' ' + (t.f?.titulo || '')).includes(q) || idx?.[id]?.includes(q)); li.hidden = !ok; k += ok; }
    for (const s of $$('.op-sec', v)) s.hidden = !$$('.op-l li', s).some(l => !l.hidden);
    $('.hallados', v).textContent = q.length > 1 ? `${k === 1 ? 'Un tema trata' : `${k} temas tratan`} «${txt}».${k ? '' : ' Prueba con otra palabra o quita el filtro.'}` : '';
  };
  $('.buscador', v).oninput = aplicar;
  $$('[data-f]', v).forEach(b => { b.onclick = () => { filtro = b.dataset.f; $$('[data-f]', v).forEach(x => x.setAttribute('aria-pressed', x === b)); aplicar(); }; });
  if (p.b) requestAnimationFrame(() => $('#b-' + CSS.escape(p.b), v)?.scrollIntoView());
}

// ---------- Qué estudio hoy ----------
export function hoy(v, p) {
  const o = op(p), m = Math.max(5, Math.min(600, Number(p.min) || d().cfg.min || 60)), ex = d().cfg['ex-' + o] || '', fs = deOp(o), plan = planificar({fichas: fs, minutos: m, examen: ex});
  v.innerHTML = cab('Qué estudio hoy', 'Dime cuánto tiempo tienes. El reparto sale de tus tarjetas pendientes, tus fallos y el siguiente tema sin estudiar.', elegirOp(o, 'hoy')) + `
    <div class="chips" role="group" aria-label="Tiempo disponible">${[15, 30, 60, 120, 180].map(x => `<button type="button" class="chip" data-m="${x}" aria-pressed="${x === m}">${x < 60 ? `${x} min` : `${x / 60} h`}</button>`).join('')}<label class="filtro">Otro tiempo, en minutos <input type="number" min="5" max="600" value="${m}" data-otro></label></div>
    ${plan.length ? `<ol class="plan">${plan.map(s => { const x = paso(s, o); return `<li><b>${s.min} min</b><div><h3>${esc(x.t)}</h3><p>Porque ${esc(s.por)}.</p></div><a class="btn btn-sec" href="${x.url}">Empezar</a></li>`; }).join('')}</ol>` : `<div class="lx-vacio"><p>${fs.length ? 'Has terminado todo lo pendiente.' : 'Todavía no hay temas guiados de esta oposición.'}</p></div>`}
    <section class="bloque"><h2>Tus ajustes</h2><div class="ajustes"><label>Objetivo diario, en minutos <input type="number" min="10" max="600" step="5" value="${d().cfg.meta || 60}" data-meta></label><label>Fecha de tu examen de ${OPS[o].n} <input type="date" value="${esc(ex)}" data-ex></label></div><p class="nota-graf">Con la fecha puesta, en los últimos 30 días el plan da más peso a los fallos y al repaso que a los temas nuevos.</p></section>`;
  const ir = x => { d().cfg.min = x; guardar(); location.hash = `#/hoy?op=${o}&min=${x}`; };
  $$('[data-m]', v).forEach(b => { b.onclick = () => ir(Number(b.dataset.m)); });
  $('[data-otro]', v).onchange = e => ir(Number(e.target.value) || 60);
  $('[data-meta]', v).onchange = e => { d().cfg.meta = Math.max(10, Number(e.target.value) || 60); guardar(); };
  $('[data-ex]', v).onchange = e => { if (e.target.value) d().cfg['ex-' + o] = e.target.value; else delete d().cfg['ex-' + o]; guardar(); hoy(v, p); };
}

// ---------- Avance ----------
export function avance(v, p) {
  const o = op(p), fs = deOp(o), x = d(), qs = Object.entries(x.q).filter(([k]) => k.startsWith(o + '-')), n = qs.reduce((a, [, r]) => a + r.n, 0), ok = qs.reduce((a, [, r]) => a + r.ok, 0), seg = fs.reduce((a, f) => a + (x.t[f.id]?.seg || 0), 0);
  const con = fs.map(f => ({f, e: estado(f)})), deb = con.filter(z => z.e.n >= 5 && z.e.acierto < .7).sort((a, b) => a.e.acierto - b.e.acierto).slice(0, 8), err = {}; for (const [k, t] of Object.entries(x.err)) if (k.startsWith(o + '-')) err[t] = (err[t] || 0) + 1;
  const dias = Array.from({length: 28}, (_, i) => { const k = dia(Date.now() - (27 - i) * 864e5), z = x.dias[k]?.[o]; return {k, m: Math.round((z?.seg || 0) / 60), q: z?.q || 0}; }), mx = Math.max(10, ...dias.map(z => z.m));
  const bs = oficiales(o), sit = contar(bs.flatMap(b => b.temas)), tt = dias.reduce((a, z) => a + z.m, 0), con0 = sit.pendiente + sit.iniciado + sit.repaso + sit.dominado;
  v.innerHTML = cab(`Mi avance en ${OPS[o].n}`, 'Se guarda solo en este navegador. Haz una copia de vez en cuando.', elegirOp(o, 'avance')) + `
    <section class="av"><div class="av-g"><p><strong>${sit.dominado}</strong> de ${con0} temas guiados dominados</p>
      <div class="av-b" role="img" aria-label="${resumen({...sit, sin: 0})}">${['dominado', 'repaso', 'iniciado', 'pendiente'].filter(k => sit[k]).map(k => `<i class="s-${k}" style="flex:${sit[k]}"></i>`).join('')}</div>
      <p class="av-l">${['dominado', 'repaso', 'iniciado', 'pendiente'].map(k => `<span class="ley s-${k}">${SITU[k][0]}: <b>${sit[k]}</b></span>`).join('')}</p></div>
      <dl class="av-d"><div><dt>Preguntas contestadas</dt><dd>${n}</dd></div><div><dt>Acierto</dt><dd>${n ? Math.round(ok / n * 100) + ' %' : 'Sin datos'}</dd></div><div><dt>Tiempo con temas abiertos</dt><dd>${min(seg)}</dd></div></dl></section>
    <section class="bloque"><h2>Últimas cuatro semanas</h2>${tt || dias.some(z => z.q) ? `<div class="dias" role="img" aria-label="Minutos por día. Total: ${tt} minutos">${dias.map(z => `<i style="height:${Math.max(z.m ? 6 : 2, z.m / mx * 100)}%" class="${z.m ? 'si' : ''}" title="${z.k.split('-').reverse().join('/')}: ${z.m} min, ${z.q} preguntas"></i>`).join('')}</div><p class="dias-e"><span>${dias[0].k.split('-').slice(1).reverse().join('/')}</span><span>${min(tt * 60)} en total. El día más largo, ${Math.max(...dias.map(z => z.m))} min</span><span>Hoy</span></p>`
      : `<div class="lx-vacio"><p>Todavía no hay actividad. Abre un tema o contesta unas preguntas y aquí verás los minutos de cada día.</p><p><a class="btn btn-main" href="#/hoy?op=${o}">Preparar una sesión</a></p></div>`}</section>
    <section class="bloque"><h2>Qué reforzar</h2>${deb.length ? `<ol class="historial ref">${deb.map(({f, e}) => `<li><span>${esc(f.titulo)}</span><span class="ref-b">${barra(Math.round(e.acierto * 100), 'Acierto reciente')}</span><b>${Math.round(e.acierto * 100)} %</b><a class="btn btn-sec" href="#/tema?id=${f.id}&v=test">Reforzar</a></li>`).join('')}</ol>` : `<p>${n ? 'Ningún tema baja del 70 % de acierto reciente.' : 'Aquí aparecerán los temas con al menos cinco respuestas y menos del 70 % de acierto.'}</p>`}
    ${Object.keys(err).length ? `<h3>Por qué fallas</h3><p>Según lo que tú has marcado al corregir.</p><ul class="lista-err">${Object.entries(err).sort((a, b) => b[1] - a[1]).map(([t, k]) => `<li>${esc(t)}: <b>${k}</b></li>`).join('')}</ul>` : ''}</section>
    <section class="bloque"><h2>Tema a tema</h2><div class="tabla"><table><thead><tr><th>Tema</th><th>Situación</th><th>Preguntas vistas</th><th>Acierto reciente</th><th>Tiempo</th></tr></thead>${bs.filter(b => b.temas.some(t => t.f)).map(b => `<tbody><tr class="tb"><th colspan="5" scope="rowgroup">${o === 'a2' ? `Bloque ${b.id}. ` : ''}${esc(b.titulo)}</th></tr>${b.temas.filter(t => t.f).map(({f}) => { const e = estado(f); return `<tr><td><a href="#/tema?id=${f.id}">${f.n}. ${esc(f.titulo)}</a></td><td>${sello(situ({f}))}</td><td>${e.vistas} de ${f.nt}</td><td>${e.acierto === null ? 'Sin datos' : Math.round(e.acierto * 100) + ' %'}</td><td>${min(x.t[f.id]?.seg || 0)}</td></tr>`; }).join('')}</tbody>`).join('')}</table></div>
    <details class="lx-det"><summary>Cómo se calcula cada estado</summary><ul>${Object.values(CRITERIOS).map(c => `<li>${c}</li>`).join('')}</ul><p>Un tema «necesita repaso» cuando tu acierto reciente baja del 70 % con cinco respuestas o más, o cuando hoy te tocan cinco o más de sus preguntas y tarjetas.</p><p>El porcentaje de un tema suma 20 por leerlo, 25 por marcarlo como estudiado, 25 por practicarlo y 30 por dominarlo.</p></details></section>
    <section class="bloque"><h2>Copia de tu progreso</h2><p>Incluye las tres oposiciones, el laboratorio, tus notas y tus subrayados.</p><div class="cta"><button type="button" class="btn btn-main" data-exp>Descargar copia</button><label class="btn btn-sec">Recuperar una copia<input type="file" accept="application/json,.json" class="sr"></label></div><p role="status" class="lx-guardado"></p></section>
    <section class="bloque"><h2>Empezar de cero</h2><p>Borra el progreso de las tres oposiciones, el laboratorio y las marcas físicas. Antes te pedirá confirmación.</p><button type="button" class="btn btn-peligro" data-borrar-todo>Borrar todo mi progreso</button></section>`;
  $('[data-exp]', v).onclick = () => { const u = URL.createObjectURL(new Blob([exportarTodo()], {type: 'application/json'})), a = Object.assign(document.createElement('a'), {href: u, download: `academia-progreso-${dia()}.json`}); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  $('input[type=file]', v).onchange = async e => { const s = $('[role=status]', v), fi = e.target.files[0]; if (!fi) return; try { if (!confirm('La copia sustituirá tu progreso actual en este navegador. ¿Continuar?')) return; const m = importarTodo(await fi.text()); avance(v, p); $('[role=status]', v).textContent = m + ' Recarga la página para verlo en todas las secciones.'; } catch (x2) { s.textContent = `No se ha recuperado nada: ${x2.message}`; } };
}

// ---------- Test por selección, tarjetas, supuestos y simulacro ----------
export async function test(v, p) {
  const o = op(p), fs = deOp(o), bs = PROGRAMAS[o], b = p.b || '', f = p.f || '', n = Number(p.n) || 20, pre = o + '-';
  v.innerHTML = cab('Preguntas', `Preguntas de los temas guiados de ${OPS[o].n}, con la explicación de cada opción.${o === 'ita' ? ' Las de exámenes reales siguen en <a href="#/ita-entrenar">su propio banco</a>.' : o === 'ing' ? ' El <a href="#/entrenar">banco de exámenes anteriores</a> sigue disponible.' : ''}`, elegirOp(o, 'test')) + `<form class="ajustes"><label>De qué <select name="b"><option value="">Todo el temario</option>${bs.map(x => `<option value="${x.id}">${o === 'a2' ? `Bloque ${x.id}. ` : ''}${esc(x.titulo)}</option>`).join('')}${fs.map(x => `<option value="${x.id}">Tema ${x.n}. ${esc(x.titulo)}</option>`).join('')}</select></label><label>Cuáles <select name="f"><option value="">Todas</option><option value="nuevas">Las que no he visto</option><option value="fallos">Mis fallos</option><option value="repaso">Las que toca repasar</option><option value="fav">Favoritas</option><option value="oficial">Solo de exámenes oficiales</option></select></label><label>Cuántas <select name="n">${[10, 20, 50, 100].map(x => `<option>${x}</option>`).join('')}</select></label></form><div class="caja-test"><p role="status">Preparando las preguntas…</p></div>`;
  const F = $('form', v); F.b.value = b; F.f.value = f; F.n.value = String([10, 20, 50, 100].includes(n) ? n : 20);
  F.onchange = () => { location.hash = `#/test?op=${o}&b=${F.b.value}&f=${F.f.value}&n=${F.n.value}`; };
  const deEsto = fs.filter(x => !b || x.id === b || x.bloque === b), ids = {fallos: () => fallos(pre), repaso: () => pendientes('q', pre), fav: () => d().fav}[f]?.();
  let qs = await preguntasDe(ids ? ids.map(k => k.split('/')[0]).filter(t => deEsto.some(z => z.id === t)) : mezclar(deEsto).slice(0, b ? 99 : Math.max(12, n / 4)).map(z => z.id), ids);
  if (f === 'nuevas') qs = qs.filter(q => !d().q[q.id]); if (f === 'oficial') qs = (await preguntasDe(deEsto.filter(z => z.nof).map(z => z.id))).filter(q => q.pr === 'oficial');
  const caja = $('.caja-test', v); if (caja) montarTest(caja, mezclar(qs).slice(0, n), {titulo: 'Test', vacio: {fallos: 'No tienes fallos pendientes.', repaso: 'Hoy no toca repasar ninguna pregunta.', fav: 'No has guardado ninguna pregunta.', oficial: 'En esta selección no hay preguntas de exámenes oficiales comprobadas.', nuevas: 'Ya has visto todas las preguntas de esta selección.'}[f] || 'Todavía no hay preguntas de esta selección.'});
}
export async function flash(v, p) {
  const o = op(p), fs = deOp(o), pend = pendientes('f', o + '-'), vistos = fs.filter(f => estado(f).leido || estado(f).estudiado || Object.keys(d().f).some(k => k.startsWith(f.id + '/')));
  v.innerHTML = cab('Tarjetas', 'Primero las que toca repasar hoy y después otras nuevas de los temas que ya has leído.', elegirOp(o, 'flash')) + '<div class="caja-test"><p role="status">Preparando las tarjetas…</p></div>';
  const s = new Set(pend), ts = await Promise.all([...new Set([...pend.map(k => k.split('/')[0]), ...vistos.map(f => f.id)])].filter(id => ficha(id)).map(cargar)), todas = ts.flatMap(t => t.tarjetas), a = todas.filter(c => s.has(c.id)), nuevas = mezclar(todas.filter(c => !d().f[c.id])).slice(0, Math.max(0, 20 - a.length));
  const caja = $('.caja-test', v); if (caja) montarTarjetas(caja, [...a, ...nuevas], {titulo: a.length ? `${a.length} para hoy y ${nuevas.length} nuevas` : `${nuevas.length} tarjetas nuevas`, vacio: 'Lee algún tema y sus tarjetas aparecerán aquí.'});
}
export function supuestos(v, p) {
  const o = op(p), fs = deOp(o).filter(f => f.ns);
  v.innerHTML = cab('Supuestos prácticos', o === 'a2' ? 'El segundo ejercicio pide un supuesto con cinco cuestiones en 180 minutos. Redacta tu respuesta en papel antes de abrir la solución.' : 'Lee el enunciado, resuélvelo en papel y compara.', elegirOp(o, 'supuestos')) + (fs.length ? `<ol class="historial sup">${fs.map(f => `<li><span><b>${esc(f.titulo)}</b><small>${o === 'a2' ? `Bloque ${f.bloque}, tema ${f.n}` : `Tema ${f.n}`}. ${f.ns === 1 ? 'Un supuesto' : `${f.ns} supuestos`} con solución${o === 'a2' ? '. Reserva 180 minutos' : ''}</small></span><a class="btn btn-sec" href="#/tema?id=${f.id}&v=supuestos">Abrir</a></li>`).join('')}</ol>` : `<div class="lx-vacio"><p>Aún no hay supuestos guiados de ${OPS[o].n}.</p></div>`);
}
export async function simulacro(v, p) {
  const o = REGLAS[p.op] ? p.op : 'a2';
  const fs = deOp(o), tt = PROGRAMAS[o].reduce((x, b) => x + b.temas.length, 0);
  v.innerHTML = cab(`Simulacro de ${OPS[o].n}`, fs.length < tt ? `De momento usa las preguntas de los ${fs.length} temas guiados, de ${tt} del programa.${o === 'ita' ? ' Para un examen solo con preguntas reales de todo el temario, usa el <a href="#/ita-simulacro">simulacro de ITA</a>.' : ''}` : '', '') + '<div class="caja-test"><p role="status">Preparando el examen…</p></div>';
  const qs = await preguntasDe(fs.map(f => f.id)), caja = $('.caja-test', v);
  const reparto = n => { const g = {}; for (const q of mezclar(qs)) (g[ficha(q.tema).bloque] ??= []).push(q); const ks = Object.keys(g), out = []; const peso = Object.fromEntries(PROGRAMAS[o].map(b => [b.id, b.temas.length])), tot = ks.reduce((a, k) => a + peso[k], 0); for (const k of ks) out.push(...g[k].splice(0, Math.floor(n * peso[k] / tot))); const resto = mezclar(ks.flatMap(k => g[k])); return mezclar([...out, ...resto.slice(0, n - out.length)]); };
  if (caja) montarSimulacro(caja, o, qs, reparto);
}

// ---------- Biblioteca ----------
const SEC = {fundamentos: 'Fundamentos', formulario: 'Formulario', glosario: 'Glosario', legislacion: 'Legislación', practica: 'Generador guiado', descargas: 'Para imprimir', buscar: 'Buscar en todo'};
export async function biblioteca(v, p) {
  const s = SEC[p.s] ? p.s : 'fundamentos', norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  v.innerHTML = cab('Biblioteca', 'Lo que sirve para las tres oposiciones, en un sitio.', `<div class="chips" role="group" aria-label="Sección">${Object.entries(SEC).map(([k, n]) => `<a class="chip" href="#/biblioteca?s=${k}" aria-current="${k === s}">${n}</a>`).join('')}</div>`) + '<div class="bib"></div>';
  const c = $('.bib', v), nada = `<div class="lx-vacio"><p>Esta sección todavía no tiene contenido.</p></div>`;
  const lista = (datos, ph, pinta, texto) => { if (!datos?.length) { c.innerHTML = nada; return; } c.innerHTML = `<label class="filtro">Buscar <input type="search" class="buscador" placeholder="${ph}"></label><p class="hallados" aria-live="polite"></p><div class="bib-l"></div>`; const l = $('.bib-l', c), idx = datos.map(x => norm(texto(x))); const ver = q => { const r = datos.filter((_, i) => !q || idx[i].includes(q)); $('.hallados', c).textContent = q ? `${r.length} resultados.` : `${datos.length} entradas.`; l.innerHTML = r.slice(0, 150).map(pinta).join(''); mates(l); }; $('.buscador', c).oninput = e => ver(norm(e.target.value.trim())); ver(''); };
  if (s === 'fundamentos') { const fs = deOp('comun'); c.innerHTML = fs.length ? `<p>Lo que hace falta recordar antes de empezar, desde cero.</p><ol class="op-l">${fs.map((f, i) => `<li><a class="fila" href="#/tema?id=${f.id}"><span class="op-n">${i + 1}</span><span class="fila-t"><b>${esc(f.titulo)}</b><small>${detalle({f})}</small></span>${sello(situ({f}))}</a></li>`).join('')}</ol>` : nada; }
  if (s === 'formulario') lista(await extra('formulario'), 'Por ejemplo: partes, Bernoulli, impedancia', x => `<article class="fo"><p class="lx-meta">${esc(x.g)}</p><h3>${esc(x.n)}</h3><div>$$${esc(x.f)}$$</div><p>${x.s}</p><p><b>Cuándo se usa.</b> ${x.c}</p>${x.e ? `<details class="lx-det"><summary>Ejemplo</summary><p>${x.e}</p></details>` : ''}${x.t && ficha(x.t) ? `<a class="enlace" href="#/tema?id=${x.t}">Ver el tema</a>` : ''}</article>`, x => [x.g, x.n, x.s, x.c].join(' '));
  if (s === 'glosario') lista(await extra('glosario'), 'Por ejemplo: ENS, normalización, SOLID', x => `<article class="fo"><h3>${esc(x.n)}</h3>${x.a ? `<p class="lx-meta">${esc(x.a)}</p>` : ''}<p>${x.d}</p>${x.e ? `<p><b>Ejemplo.</b> ${x.e}</p>` : ''}${x.c ? `<p><b>No lo confundas.</b> ${x.c}</p>` : ''}${(x.t || []).filter(ficha).map(t => `<a class="enlace" href="#/tema?id=${t}">${esc(ficha(t).titulo)}</a>`).join(' ')}</article>`, x => [x.n, x.a, x.d].join(' '));
  if (s === 'legislacion') lista(await extra('legislacion'), 'Por ejemplo: recurso de alzada, 39/2015', x => `<article class="fo"><h3>${esc(x.n)}</h3><p class="lx-meta">${esc(x.r)}. Última actualización del texto: ${esc(x.u)}. Consultada el ${esc(x.f)}.</p><p>${x.d}</p>${x.k?.length ? `<details class="lx-det"><summary>Artículos clave</summary><ul>${x.k.map(k => `<li>${k}</li>`).join('')}</ul></details>` : ''}<a class="enlace" href="https://www.boe.es/buscar/act.php?id=${esc(x.r)}" target="_blank" rel="noopener noreferrer">Texto vigente en el BOE</a> ${(x.t || []).filter(ficha).map(t => `<a class="enlace" href="#/tema?id=${t}">${esc(ficha(t).titulo)}</a>`).join(' ')}</article>`, x => [x.n, x.r, x.d, ...(x.k || [])].join(' '));
  if (s === 'descargas') { const x = await extra('descargas'); c.innerHTML = x?.length ? x.map(g => `<section class="bloque"><h2>${esc(g.g)}</h2><ul class="desc">${g.l.map(z => `<li><a href="materiales/${encodeURI(z.a)}" target="_blank" rel="noopener">${esc(z.n)}</a><small>${esc(z.k)}</small></li>`).join('')}</ul></section>`).join('') : nada; }
  if (s === 'practica') {
    c.innerHTML = `<p>Ejercicios con números nuevos y el desarrollo completo de esos números. El código repite exactamente el mismo ejercicio.</p><form class="ajustes"><label>Tipo <select name="f">${Object.entries(FAMILIAS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label>Nivel <select name="n"><option value="1">1. Fundamentos</option><option value="2">2. Básico</option><option value="3" selected>3. Intermedio</option><option value="4">4. Oposición</option><option value="5">5. Avanzado</option></select></label><label>Código <input name="c" inputmode="numeric" placeholder="Opcional" autocomplete="off"></label><button class="btn btn-main">Generar</button></form><div class="gen"></div>`;
    const F = $('form', c), g = $('.gen', c); if (FAMILIAS[p.f]) F.f.value = p.f; if (/^[1-5]$/.test(p.n)) F.n.value = p.n; if (/^\d+$/.test(p.c)) F.c.value = p.c; const haz = () => { const sem = /^\d+$/.test(F.c.value.trim()) ? Number(F.c.value.trim()) : undefined, e = crear(F.f.value, {nivel: Number(F.n.value), semilla: sem}); g.innerHTML = `<p class="lx-meta">Generado automáticamente. Código ${e.id.split('/').at(-1)}.</p>${ejercicioHTML(e)}`; mates(g); montarProfesor(g, [e]); $('[data-modo=practicar]', g).click(); }; F.onsubmit = e => { e.preventDefault(); haz(); }; haz();
  }
  if (s === 'buscar') {
    c.innerHTML = '<label class="filtro">Buscar en todos los temas <input type="search" class="buscador" placeholder="Por ejemplo: silencio administrativo"></label><p class="hallados" aria-live="polite"></p><ul class="bus"></ul>'; const idx = await extra('busqueda') || {};
    $('.buscador', c).oninput = e => { const q = norm(e.target.value.trim()), r = q.length > 2 ? Object.entries(idx).filter(([, t]) => t.includes(q)).map(([id, t]) => ({id, n: t.split(q).length - 1, i: t.indexOf(q), t})).sort((a, b) => b.n - a.n) : []; $('.hallados', c).textContent = q.length > 2 ? `${r.length} temas lo mencionan.` : 'Escribe al menos tres letras.'; $('.bus', c).innerHTML = r.slice(0, 40).map(x => `<li><a href="#/tema?id=${x.id}&v=completo"><b>${esc(ficha(x.id).titulo)}</b></a> <small>${OPS[ficha(x.id).op]?.n || 'Fundamentos'}, ${x.n} veces</small><p>…${esc(x.t.slice(Math.max(0, x.i - 60), x.i))}<mark>${esc(q)}</mark>${esc(x.t.slice(x.i + q.length, x.i + q.length + 90))}…</p></li>`).join(''); };
    $('.buscador', c).focus();
  }
}

// ---------- Mis apuntes ----------
export function apuntes(v) {
  const x = d(), tit = id => ficha(id)?.titulo || id, notas = Object.entries(x.notas), sub = Object.entries(x.sub).filter(z => z[1].length), item = id => { const [t, k, niv, sem] = id.split('/'); if (t === 'gen' && FAMILIAS[k]) return `<li><span>${FAMILIAS[k]}, nivel ${esc(niv)}, código ${esc(sem)}</span><a class="btn btn-sec" href="#/biblioteca?s=practica&f=${k}&n=${esc(niv)}&c=${esc(sem)}">Abrir</a></li>`; if (!ficha(t)) return ''; const vi = k ? (/^e/.test(k) ? '&v=ejercicios' : '&v=test') : ''; return `<li><span>${esc(tit(t))}${k ? `, ${esc(k)}` : ''}</span><a class="btn btn-sec" href="#/tema?id=${t}${vi}">Abrir</a></li>`; };
  v.innerHTML = cab('Mis apuntes', 'Tus notas, subrayados y marcadores de los temas guiados.') + `
    <section class="bloque"><h2>Notas</h2>${notas.length ? notas.map(([id, t]) => `<article class="fo"><h3><a href="#/tema?id=${esc(id)}">${esc(tit(id))}</a></h3><p class="pre">${esc(t)}</p></article>`).join('') : '<p>Al final de cada tema tienes un espacio para escribir.</p>'}</section>
    <section class="bloque"><h2>Subrayados</h2>${sub.length ? sub.map(([id, l]) => `<article class="fo"><h3><a href="#/tema?id=${esc(id)}">${esc(tit(id))}</a></h3><ul>${l.map((t, i) => `<li><mark>${esc(t)}</mark> <button type="button" class="enlace-btn" data-q="${esc(id)}" data-i="${i}">Quitar</button></li>`).join('')}</ul></article>`).join('') : '<p>Selecciona un fragmento de un tema y pulsa «Subrayar selección».</p>'}</section>
    <section class="bloque"><h2>Favoritos</h2>${x.fav.length ? `<ul class="historial">${x.fav.map(item).join('')}</ul>` : '<p>Puedes guardar temas, preguntas y ejercicios.</p>'}</section>
    <section class="bloque"><h2>Marcados para repasar</h2>${x.rep.length ? `<ul class="historial">${x.rep.map(item).join('')}</ul>` : '<p>En cada ejercicio tienes el botón «Marcar para repasar».</p>'}</section>`;
  $$('[data-q]', v).forEach(b => { b.onclick = () => { x.sub[b.dataset.q].splice(Number(b.dataset.i), 1); guardar(); apuntes(v); }; });
}
