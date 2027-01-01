// Pantallas del sistema de estudio: temario oficial, sesión del día, avance, tests, tarjetas, supuestos, biblioteca y apuntes.
import {enl} from '../enlace.js';
import {$, $$, esc, fmt, mates} from '../ui.js';
import {PROGRAMAS, OPS, CIFRAS, ficha, deOp, cargar, extra, preguntasDe, mezclar} from './temas.js';
import {d, guardar, estado, progreso, pendientes, fallos, racha, segundosHoy, exportarTodo, importarTodo, CRITERIOS, dia, diaAtras, confiados, opDe, MOTIVOS} from './datos.js';
import {montarTest, montarTarjetas, montarSimulacro, REGLAS} from './practica.js';
import {ejercicioHTML, montarProfesor, ERRORES} from './profesor.js';
import {FAMILIAS, crear} from './familias.js';
import {oficiales, corto, contar, resumen, situ, sello, tira, detalle, barra, min, paso, SITU, ICO} from './piezas.js';
import {a2Inicio as portadaA2} from './a2.js';
import {mezclaDia} from './ritmo.js';
import {notaHTML, ritmoHTML, seguridadHTML, constanciaHTML} from './estrategia.js';
import {recargarCon} from '../academia/borrado.js';
import {practicos} from './practicos.js';
import {examenes as listaExamenes} from './examenes.js';
import {planning} from './planning-vista.js';
import {activo, posible, marcha, alCambiar, sincronizar, encender, copias, volver, mandar} from './servidor.js';
import {cabecera, montarHoja, hojaHTML, ranking, banda} from './hoja.js';

const op = p => { const u = opDe(d().ult.id || ''); return OPS[p.op] ? p.op : OPS[u] ? u : 'a2'; };
const cab = (t, l, extra = '') => `<header class="cab"><h1>${t}</h1>${l ? `<p class="lead">${l}</p>` : ''}${extra}</header>`;
const elegirOp = (o, ruta) => `<div class="chips" role="group" aria-label="Oposición">${Object.values(OPS).map(x => `<a class="chip" href="#/${ruta}?op=${enl(x.id)}" aria-current="${x.id === o}">${x.n}</a>`).join('')}</div>`;

export const a2Inicio = portadaA2, examenes = listaExamenes;

// ---------- Temario oficial ----------
export function temario(v, p) {
  const o = op(p), c = CIFRAS[o], c1 = CIFRAS.ing;
  v.innerHTML = cabecera(o, `Temario de ${OPS[o].n}`) + ranking(o) + '<div data-hoja></div>' + (o === 'ing' && !__PUBLICA__ ? '<p class="nota-graf">Las <a href="#/temario">fichas de fórmulas</a> de cada tema siguen disponibles.</p>' + (c1 ? `<p class="nota-graf">«Ha caído» cuenta ${fmt(c1.test)} preguntas de test y ${fmt(c1.problemas)} problemas de exámenes anteriores ya clasificados por materia. Sirve para priorizar, no para predecir.</p>` : '') : o !== 'ing' && CIFRAS[o]?.anios ? `<p class="nota-graf">«Ha caído» cuenta las ${fmt(c.preguntas)} preguntas de los ${c.examenes} exámenes ${o === 'a2' ? 'oficiales publicados por el INAP' : 'analizados'}, de ${c.anios[0]} a ${c.anios[1]}. ${o === 'a2' ? 'El reparto por temas es nuestro. ' : ''}Sirve para priorizar, no para predecir.</p>` : '');
  montarHoja($('[data-hoja]', v), o, {bloque: p.b});
}

// ---------- Planning: qué estudio hoy y qué viene después ----------
export const hoy = (v, p) => planning(v, op(p));

// ---------- Avance ----------
export function avance(v, p) {
  const o = op(p), fs = deOp(o), x = d(), qs = Object.entries(x.q).filter(([k]) => k.startsWith(o + '-')), n = qs.reduce((a, [, r]) => a + r.n, 0), ok = qs.reduce((a, [, r]) => a + r.ok, 0), seg = fs.reduce((a, f) => a + (x.t[f.id]?.seg || 0), 0);
  const con = fs.map(f => ({f, e: estado(f)})), deb = con.filter(z => z.e.n >= 5 && z.e.acierto < .7).sort((a, b) => a.e.acierto - b.e.acierto).slice(0, 8), err = {}; for (const [k, t] of Object.entries(x.err)) if (k.startsWith(o + '-')) err[t] = (err[t] || 0) + 1;
  const dias = Array.from({length: 28}, (_, i) => { const k = diaAtras(27 - i), z = x.dias[k]?.[o]; return {k, m: Math.round((z?.seg || 0) / 60), q: z?.q || 0}; }), mx = Math.max(10, ...dias.map(z => z.m));
  const bs = oficiales(o), sit = contar(bs.flatMap(b => b.temas)), tt = dias.reduce((a, z) => a + z.m, 0), con0 = sit.pendiente + sit.iniciado + sit.repaso + sit.dominado;
  v.innerHTML = cab(`Mi avance en ${OPS[o].n}`, activo() && marcha.est !== 'nada' ? 'Se guarda en este navegador y en tu servidor, así que lo tienes igual en el móvil y en el ordenador.' : 'Se guarda solo en este navegador. Haz una copia de vez en cuando.', elegirOp(o, 'avance')) + `
    <section class="av"><div class="av-g"><p><strong>${sit.dominado}</strong> de ${con0} temas guiados dominados</p>
      <div class="av-b" role="img" aria-label="${resumen({...sit, sin: 0})}">${['dominado', 'repaso', 'iniciado', 'pendiente'].filter(k => sit[k]).map(k => `<i class="s-${k}" style="flex:${sit[k]}"></i>`).join('')}</div>
      <p class="av-l">${['dominado', 'repaso', 'iniciado', 'pendiente'].map(k => `<span class="ley s-${k}">${SITU[k][0]}: <b>${sit[k]}</b></span>`).join('')}</p></div>
      <dl class="av-d"><div><dt>Preguntas contestadas</dt><dd>${n}</dd></div><div><dt>Acierto</dt><dd>${n ? Math.round(ok / n * 100) + ' %' : 'Sin datos'}</dd></div><div><dt>Tiempo con temas abiertos</dt><dd>${min(seg)}</dd></div></dl></section>
    ${notaHTML(o)}
    ${ritmoHTML(o)}
    <section class="bloque"><h2>Últimas cuatro semanas</h2>${tt || dias.some(z => z.q) ? `<div class="dias" role="img" aria-label="Minutos por día. Total: ${tt} minutos">${dias.map(z => `<i style="height:${Math.max(z.m ? 6 : 2, z.m / mx * 100)}%" class="${z.m ? 'si' : ''}" title="${z.k.split('-').reverse().join('/')}: ${z.m} min, ${z.q} preguntas"></i>`).join('')}</div><p class="dias-e"><span>${dias[0].k.split('-').slice(1).reverse().join('/')}</span><span>${min(tt * 60)} en total. El día más largo, ${Math.max(...dias.map(z => z.m))} min</span><span>Hoy</span></p>`
      : `<div class="lx-vacio"><p>Todavía no hay actividad. Abre un tema o contesta unas preguntas y aquí verás los minutos de cada día.</p><p><a class="btn btn-main" href="#/hoy?op=${enl(o)}">Preparar una sesión</a></p></div>`}</section>
    ${constanciaHTML()}
    <section class="bloque"><h2>Qué reforzar</h2>${deb.length ? `<ol class="historial ref">${deb.map(({f, e}) => `<li><span>${esc(f.titulo)}</span><span class="ref-b">${barra(Math.round(e.acierto * 100), 'Acierto reciente')}</span><b>${Math.round(e.acierto * 100)} %</b><a class="btn btn-sec" href="#/tema?id=${enl(f.id)}&v=test">Reforzar</a></li>`).join('')}</ol>` : `<p>${n ? 'Ningún tema baja del 70 % de acierto reciente.' : 'Aquí aparecerán los temas con al menos cinco respuestas y menos del 70 % de acierto.'}</p>`}
    ${fallos(o + '-').length ? `<p><a class="btn btn-main" href="#/errores?op=${enl(o)}">Abrir mi cuaderno de fallos (${fallos(o + '-').length})</a></p>` : ''}
    ${Object.keys(err).length ? `<h3>Por qué fallas</h3><p>Según lo que tú has marcado al corregir. El detalle de cada mes está en el <a href="#/diario?op=${enl(o)}">diario de errores</a>.</p><ul class="lista-err">${Object.entries(err).sort((a, b) => b[1] - a[1]).map(([t, k]) => `<li>${esc(t)}: <b>${k}</b></li>`).join('')}</ul>` : ''}</section>
    ${seguridadHTML(o)}
    <section class="bloque"><h2>Tema a tema</h2><div class="tabla"><table><thead><tr><th>Tema</th><th>Situación</th><th>Preguntas vistas</th><th>Acierto reciente</th><th>Tiempo</th></tr></thead>${bs.filter(b => b.temas.some(t => t.f)).map(b => `<tbody><tr class="tb"><th colspan="5" scope="rowgroup">${o === 'a2' ? `Bloque ${b.id}. ` : ''}${esc(b.titulo)}</th></tr>${b.temas.filter(t => t.f).map(({f}) => { const e = estado(f); return `<tr><td><a href="#/tema?id=${enl(f.id)}">${f.n}. ${esc(f.titulo)}</a></td><td>${sello(situ({f}))}</td><td>${e.vistas} de ${f.nt}</td><td>${e.acierto === null ? 'Sin datos' : Math.round(e.acierto * 100) + ' %'}</td><td>${min(x.t[f.id]?.seg || 0)}</td></tr>`; }).join('')}</tbody>`).join('')}</table></div>
    <details class="lx-det"><summary>Cómo se calcula cada estado</summary><ul>${Object.values(CRITERIOS).map(c => `<li>${c}</li>`).join('')}</ul><p>Un tema «necesita repaso» cuando tu acierto reciente baja del 70 % con cinco respuestas o más, o cuando hoy te tocan cinco o más de sus preguntas y tarjetas.</p><p>El porcentaje de un tema suma 20 por leerlo, 25 por marcarlo como estudiado, 25 por practicarlo y 30 por dominarlo.</p></details></section>
    ${posible() && marcha.est !== 'nada' ? '<section class="bloque" data-serv><h2>Tu progreso en el servidor</h2><p role="status" data-est></p><div class="cta"></div><div data-cop></div></section>' : ''}
    <section class="bloque"><h2>Copia de tu progreso</h2><p>Incluye las tres oposiciones, el laboratorio, tus notas y tus subrayados.</p><div class="cta"><button type="button" class="btn btn-main" data-exp>Descargar copia</button><label class="btn btn-sec">Recuperar una copia<input type="file" accept="application/json,.json" class="sr"></label></div><p role="status" class="lx-guardado"></p></section>
    <section class="bloque"><h2>Empezar de cero</h2><p>Borra el progreso de las tres oposiciones, el laboratorio y las marcas físicas. Antes te pedirá confirmación.</p><button type="button" class="btn btn-peligro" data-borrar-todo>Borrar todo mi progreso</button></section>`;
  servidorHTML($('[data-serv]', v));
  $('[data-exp]', v).onclick = () => { const u = URL.createObjectURL(new Blob([exportarTodo()], {type: 'application/json'})), a = Object.assign(document.createElement('a'), {href: u, download: `casilla-progreso-${dia()}.json`}); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  $('input[type=file]', v).onchange = async e => { const s = $('[role=status]', v), fi = e.target.files[0]; if (!fi) return; try { if (!confirm('La copia sustituirá tu progreso actual en este navegador. ¿Continuar?')) return; const dicho = importarTodo(await fi.text()); mandar(); recargarCon(dicho); } catch (x2) { s.textContent = `No se ha recuperado nada: ${x2.message}`; } };
}

const hora = ms => new Date(ms).toLocaleString('es-ES', {weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'});
let soltar = null;
function servidorHTML(s) {
  soltar?.(); soltar = null; if (!s) return;
  const pinta = () => {
    if (!s.isConnected) return soltar?.(); const on = activo();
    $('[data-est]', s).innerHTML = !on ? 'Apagado en este aparato. Lo que hagas aquí no llega a los demás.' : {espera: 'Comparando con el servidor…', bien: `Al día. Última comprobación: ${marcha.cuando ? hora(marcha.cuando) : 'ahora'}.`, sesion: 'Tu sesión ha caducado, así que no se está guardando en el servidor. <a href="./">Vuelve a entrar</a> y se pondrá al día.', grande: 'Tu progreso no cabe en el servidor. Sigue guardado en este navegador.', error: 'Ahora mismo no llego al servidor. Lo guardo aquí y lo subiré en cuanto vuelva.', nada: 'Este servidor no guarda progreso.'}[marcha.est];
    $('.cta', s).innerHTML = on ? '<button type="button" class="btn btn-main" data-ya>Guardar ahora</button><button type="button" class="btn btn-sec" data-ver>Ver las copias</button><button type="button" class="btn btn-sec" data-no>Apagar en este aparato</button>' : '<button type="button" class="btn btn-main" data-si>Encender</button>';
    const pon = (k, f) => { const b = $(`[data-${k}]`, s); if (b) b.onclick = f; };
    pon('ya', () => { $('[data-est]', s).textContent = 'Guardando…'; sincronizar(); }); pon('si', () => encender(true)); pon('no', () => encender(false));
    pon('ver', async () => {
      const c = $('[data-cop]', s); c.innerHTML = '<p role="status">Buscando las copias…</p>'; const l = await copias().catch(() => []);
      c.innerHTML = l.length ? `<p>El servidor guarda cómo estaba tu progreso cada uno de los últimos siete días que estudiaste.</p><ol class="historial">${l.map((z, i) => `<li><span>${hora(z.fecha)}</span><b>${fmt(z.n)} respuestas</b><button type="button" class="btn btn-sec" data-c="${i}">Volver a esta<span class="sr">, del ${hora(z.fecha)}</span></button></li>`).join('')}</ol>` : '<p>Todavía no hay copias. La primera se hace el segundo día que estudies.</p>';
      $$('[data-c]', c).forEach(b => { b.onclick = async () => { const z = l[+b.dataset.c]; if (!confirm(`Tu progreso volverá a como estaba el ${hora(z.fecha)}, en todos tus aparatos. ¿Continuar?`)) return; await volver(z); recargarCon('Copia del servidor recuperada.'); }; });
    });
  };
  soltar = alCambiar(pinta); pinta();
}

// ---------- Test por selección, tarjetas, supuestos y simulacro ----------
export async function test(v, p) {
  const o = op(p), fs = deOp(o), bs = PROGRAMAS[o], b = p.b || '', f = p.f || '', n = Number(p.n) || 20, pre = o + '-';
  v.innerHTML = cab('Preguntas', `Preguntas de los temas guiados de ${OPS[o].n}, con la explicación de cada opción.${o === 'ita' ? ' Las de exámenes reales siguen en <a href="#/ita-entrenar">su propio banco</a>.' : o === 'ing' ? ' El <a href="#/entrenar">banco de exámenes anteriores</a> sigue disponible.' : ''}`, elegirOp(o, 'test')) + `<form class="ajustes"><label>De qué <select name="b"><option value="">Todo el temario</option>${bs.map(x => `<option value="${x.id}">${o === 'a2' ? `Bloque ${x.id}. ` : ''}${esc(x.titulo)}</option>`).join('')}${fs.map(x => `<option value="${x.id}">Tema ${x.n}. ${esc(x.titulo)}</option>`).join('')}</select></label><label>Cuáles <select name="f"><option value="">Todas</option><option value="dia">Mezcla del día (10)</option><option value="nuevas">Las que no he visto</option><option value="fallos">Mis fallos</option><option value="confiados">Fallos en los que iba seguro</option><option value="repaso">Las que toca repasar</option><option value="fav">Favoritas</option><option value="oficial">Solo de exámenes oficiales</option></select></label><label>Cuántas <select name="n">${[10, 20, 50, 100].map(x => `<option>${x}</option>`).join('')}</select></label></form><div class="caja-test"><p role="status">Preparando las preguntas…</p></div>`;
  const F = $('form', v); F.b.value = b; F.f.value = f; F.n.value = String([10, 20, 50, 100].includes(n) ? n : 20);
  F.onchange = () => { location.hash = `#/test?op=${enl(o)}&b=${F.b.value}&f=${F.f.value}&n=${F.n.value}`; };
  const deEsto = fs.filter(x => !b || x.id === b || x.bloque === b), ids = {fallos: () => fallos(pre), confiados: () => confiados(pre), repaso: () => pendientes('q', pre), fav: () => d().fav}[f]?.();
  let qs = await preguntasDe(ids ? ids.map(k => k.split('/')[0]).filter(t => deEsto.some(z => z.id === t)) : mezclar(deEsto).slice(0, b ? 99 : Math.max(12, n / 4)).map(z => z.id), ids && b ? ids.filter(k => deEsto.some(z => z.id === k.split('/')[0])) : ids);
  if (f === 'dia') {
    // Las nuevas salen de lo ya estudiado; si aún no hay nada, del primer tema.
    const est = deEsto.filter(z => { const e = estado(z); return e.leido || e.estudiado || e.vistas; }), base = est.length ? est : deEsto.slice(0, 1), suyas = l => mezclar(l.filter(k => deEsto.some(z => z.id === k.split('/')[0])));
    const fa = suyas(fallos(pre)), re = suyas(pendientes('q', pre)), nu = mezclar((await preguntasDe(mezclar(base).slice(0, 8).map(z => z.id))).filter(q => !d().q[q.id])).map(q => q.id);
    const el = mezclaDia({fallos: fa, repaso: re, nuevas: nu}); qs = await preguntasDe(el.map(k => k.split('/')[0]), el);
  }
  if (f === 'nuevas') qs = qs.filter(q => !d().q[q.id]); if (f === 'oficial') qs = (await preguntasDe(deEsto.filter(z => z.nof).map(z => z.id))).filter(q => q.pr === 'oficial');
  const caja = $('.caja-test', v); if (caja) montarTest(caja, mezclar(qs).slice(0, n), {titulo: f === 'dia' ? 'Mezcla del día' : 'Test', alTerminar: f === 'dia' ? () => { d().cfg['mz-' + o] = dia(); guardar(); } : undefined, vacio: {fallos: 'No tienes fallos pendientes.', confiados: 'No tienes fallos de los que ibas seguro.', repaso: 'Hoy no toca repasar ninguna pregunta.', fav: 'No has guardado ninguna pregunta.', oficial: 'En esta selección no hay preguntas de exámenes oficiales comprobadas.', nuevas: 'Ya has visto todas las preguntas de esta selección.'}[f] || 'Todavía no hay preguntas de esta selección.'});
}
/** Cuaderno de fallos: lo que contestaste, lo correcto y por qué, agrupado por tema y listo para imprimir. */
export async function errores(v, p) {
  const o = op(p), pre = o + '-', x = d(), TIPOS = [...Object.values(MOTIVOS), ...ERRORES], t = TIPOS.includes(p.t) ? p.t : '', ids = fallos(pre).filter(k => !t || x.err[k] === t), hay = TIPOS.filter(e => fallos(pre).some(k => x.err[k] === e));
  v.innerHTML = cab('Cuaderno de fallos', 'Las preguntas de los temas y de los exámenes que aún no has recuperado. Al acertarlas en un test, salen de aquí.', elegirOp(o, 'errores')) + '<div class="cu"><p role="status">Reuniendo tus fallos…</p></div>';
  const qs = await preguntasDe(ids.map(k => k.split('/')[0]), ids), PR = await extra('pruebas') || [], c = $('.cu', v); if (!c) return;
  const cabeza = id => { const f = ficha(id), z = PR.find(k => k.id === id); return f ? `<a href="#/tema?id=${enl(id)}">${esc(f.titulo)}</a>` : z ? `<a href="#/examenes?op=${enl(o)}&e=${enl(id)}">${esc(z.g === 'ingles' ? `Inglés: ${z.t}` : z.t)}</a>` : 'Temas comunes'; };
  if (!fallos(pre).length) { c.innerHTML = `<div class="lx-vacio"><p>No tienes fallos pendientes en ${OPS[o].n}.</p><p><a class="btn btn-main" href="#/test?op=${enl(o)}&f=dia">Hacer la mezcla del día</a></p></div>`; return; }
  const g = {}; for (const q of qs) (g[q.tema] ??= []).push(q);
  c.innerHTML = `<div class="cu-m">${hay.length ? `<label class="filtro">Motivo <select><option value="">Todos</option>${hay.map(e => `<option${e === t ? ' selected' : ''}>${e}</option>`).join('')}</select></label>` : ''}<button type="button" class="chip" data-tapa aria-pressed="false">Tapar respuestas</button><button type="button" class="btn btn-sec" data-imp>Imprimir o PDF</button><a class="btn btn-main" href="#/test?op=${enl(o)}&f=fallos">Hacer un test con mis fallos</a></div>
    <p class="lx-meta">${qs.length === 1 ? '1 pregunta' : `${qs.length} preguntas`} de ${Object.keys(g).length === 1 ? '1 tema' : `${Object.keys(g).length} temas`}.</p>
    ${Object.entries(g).sort((a, b) => b[1].length - a[1].length).map(([id, l]) => `<section class="bloque cu-t"><h2>${cabeza(id)}</h2><ol>${l.map(q => { const r = x.q[q.id]; return `<li><div class="enunciado">${q.q}</div><div class="cu-r">${r.e ? `<p class="cu-mal"><b>Contestaste:</b> ${q.o[r.e]}${q.x[r.e] ? `<small>${q.x[r.e]}</small>` : ''}</p>` : ''}<p class="cu-bien"><b>Correcta:</b> ${q.o[0]}</p><div>${q.s}</div></div><p class="lx-meta">${r.n - r.ok === 1 ? 'Fallada una vez' : `Fallada ${r.n - r.ok} veces`}${x.err[q.id] ? `. Motivo: ${esc(x.err[q.id].toLowerCase())}` : ''}${x.cs[q.id] ? '. Ibas seguro' : ''}.</p></li>`; }).join('')}</ol></section>`).join('')}`;
  mates(c);
  const s = $('select', c); if (s) s.onchange = () => { location.hash = `#/errores?op=${enl(o)}${s.value ? '&t=' + encodeURIComponent(s.value) : ''}`; };
  $('[data-tapa]', c).onclick = e => { const on = c.classList.toggle('tapado'); e.currentTarget.setAttribute('aria-pressed', String(on)); };
  $('[data-imp]', c).onclick = () => print();
}
export async function flash(v, p) {
  const o = op(p), fs = deOp(o), pend = pendientes('f', o + '-'), vistos = fs.filter(f => estado(f).leido || estado(f).estudiado || Object.keys(d().f).some(k => k.startsWith(f.id + '/')));
  v.innerHTML = cab('Tarjetas', 'Primero las que toca repasar hoy y después otras nuevas de los temas que ya has leído.', elegirOp(o, 'flash')) + '<div class="caja-test"><p role="status">Preparando las tarjetas…</p></div>';
  const s = new Set(pend), ts = await Promise.all([...new Set([...pend.map(k => k.split('/')[0]), ...vistos.map(f => f.id)])].filter(id => ficha(id)).map(cargar)), todas = ts.flatMap(t => t.tarjetas), a = todas.filter(c => s.has(c.id)), nuevas = mezclar(todas.filter(c => !d().f[c.id])).slice(0, Math.max(0, 20 - a.length));
  const caja = $('.caja-test', v); if (caja) montarTarjetas(caja, [...a, ...nuevas], {titulo: a.length ? `${a.length} para hoy y ${nuevas.length} nuevas` : `${nuevas.length} tarjetas nuevas`, vacio: 'Lee algún tema y sus tarjetas aparecerán aquí.'});
}
export async function supuestos(v, p) {
  const o = op(p), datos = !__PUBLICA__ && o === 'ita' && await extra('practicos');
  if (datos) return practicos(v, p, datos);
  const fs = deOp(o).filter(f => f.ns), gs = o === 'a2' ? deOp('a2p') : [];
  v.innerHTML = banda(o, 'Supuestos prácticos', o === 'a2' ? '<p>El segundo ejercicio pide desarrollar un supuesto en 180 minutos.</p><p>Escribe tu respuesta en papel, con el reloj puesto, antes de abrir la solución.</p>' : '<p>Lee el enunciado, resuélvelo en papel y compara.</p>') + `<div class="xt-op">${elegirOp(o, 'supuestos')}</div>` + gs.map(g => `<a class="gu" href="#/tema?id=${enl(g.id)}"><span><b>${esc(g.titulo)}</b><small>Guía general: elegir supuesto, montar el guion y redactar. ${g.min} minutos.</small></span><span class="enlace">${estado(g).leido ? 'Repasar la guía' : 'Leer la guía'}</span></a><section class="bloque xt-c"><header><h2>Examen oficial de 2024</h2><p>Los dos supuestos que publicó el INAP para promoción interna, resumidos y con una solución propia.</p></header><ol class="xt-g xt-p"><li><a href="#/tema?id=${enl(g.id)}&v=supuestos&a=s1"><b>Sistemas: una agencia que se separa de su ministerio</b><span>180 min</span></a></li><li><a href="#/tema?id=${enl(g.id)}&v=supuestos&a=s2"><b>Desarrollo: el permiso de conducir en el móvil</b><span>180 min</span></a></li></ol></section><h2 class="su-t">Supuestos propios, por tema</h2>`).join('') + (fs.length ? `<ol class="historial sup">${fs.map(f => `<li><span><b>${esc(f.titulo)}</b><small>${o === 'a2' ? `Bloque ${f.bloque}, tema ${f.n}` : `Tema ${f.n}`}. ${f.ns === 1 ? 'Un supuesto' : `${f.ns} supuestos`} con solución${o === 'a2' ? '. Reserva 180 minutos' : ''}</small></span><a class="btn btn-sec" href="#/tema?id=${enl(f.id)}&v=supuestos">Abrir</a></li>`).join('')}</ol>` : `<div class="lx-vacio"><p>Aún no hay supuestos guiados de ${OPS[o].n}.</p></div>`);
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
  v.innerHTML = cab('Biblioteca', 'Lo que sirve para los tres procesos.', `<div class="chips" role="group" aria-label="Sección">${Object.entries(SEC).map(([k, n]) => `<a class="chip" href="#/biblioteca?s=${k}" aria-current="${k === s}">${n}</a>`).join('')}</div>`) + '<div class="bib"></div>';
  const c = $('.bib', v), nada = `<div class="lx-vacio"><p>Esta sección todavía no tiene contenido.</p></div>`;
  const lista = (datos, ph, pinta, texto) => { if (!datos?.length) { c.innerHTML = nada; return; } c.innerHTML = `<label class="filtro">Buscar <input type="search" class="buscador" placeholder="${ph}"></label><p class="hallados" aria-live="polite"></p><div class="bib-l"></div>`; const l = $('.bib-l', c), idx = datos.map(x => norm(texto(x))); const ver = q => { const r = datos.filter((_, i) => !q || idx[i].includes(q)); $('.hallados', c).textContent = q ? `${r.length} resultados.` : `${datos.length} entradas.`; l.innerHTML = r.slice(0, 150).map(pinta).join(''); mates(l); }; $('.buscador', c).oninput = e => ver(norm(e.target.value.trim())); ver(''); };
  if (s === 'fundamentos') { const fs = deOp('comun'); c.innerHTML = fs.length ? hojaHTML('comun', [{id: 'base', titulo: 'Lo que conviene saber antes de empezar', temas: fs.map((f, i) => ({id: f.id, n: i + 1, t: f.titulo, f}))}]) : nada; }
  if (s === 'formulario') lista(await extra('formulario'), 'Por ejemplo: partes, Bernoulli, impedancia', x => `<article class="fo"><p class="lx-meta">${esc(x.g)}</p><h3>${esc(x.n)}</h3><div>$$${esc(x.f)}$$</div><p>${x.s}</p><p><b>Cuándo se usa.</b> ${x.c}</p>${x.e ? `<details class="lx-det"><summary>Ejemplo</summary><p>${x.e}</p></details>` : ''}${x.t && ficha(x.t) ? `<a class="enlace" href="#/tema?id=${enl(x.t)}">Ver el tema</a>` : ''}</article>`, x => [x.g, x.n, x.s, x.c].join(' '));
  if (s === 'glosario') lista(await extra('glosario'), 'Por ejemplo: ENS, normalización, SOLID', x => `<article class="fo"><h3>${esc(x.n)}</h3>${x.a ? `<p class="lx-meta">${esc(x.a)}</p>` : ''}<p>${x.d}</p>${x.e ? `<p><b>Ejemplo.</b> ${x.e}</p>` : ''}${x.c ? `<p><b>No lo confundas.</b> ${x.c}</p>` : ''}${(x.t || []).filter(ficha).map(t => `<a class="enlace" href="#/tema?id=${enl(t)}">${esc(ficha(t).titulo)}</a>`).join(' ')}</article>`, x => [x.n, x.a, x.d].join(' '));
  if (s === 'legislacion') lista(await extra('legislacion'), 'Por ejemplo: recurso de alzada, 39/2015', x => `<article class="fo"><h3>${esc(x.n)}</h3><p class="lx-meta">${esc(x.r)}. Última actualización del texto: ${esc(x.u)}. Consultada el ${esc(x.f)}.</p><p>${x.d}</p>${x.k?.length ? `<details class="lx-det"><summary>Artículos clave</summary><ul>${x.k.map(k => `<li>${k}</li>`).join('')}</ul></details>` : ''}<a class="enlace" href="https://www.boe.es/buscar/act.php?id=${enl(esc(x.r))}" target="_blank" rel="noopener noreferrer">Texto vigente en el BOE</a> ${(x.t || []).filter(ficha).map(t => `<a class="enlace" href="#/tema?id=${enl(t)}">${esc(ficha(t).titulo)}</a>`).join(' ')}</article>`, x => [x.n, x.r, x.d, ...(x.k || [])].join(' '));
  if (s === 'descargas') { const x = await extra('descargas'); c.innerHTML = x?.length ? x.map(g => `<section class="bloque"><h2>${esc(g.g)}</h2><ul class="desc">${g.l.map(z => `<li><a href="materiales/${encodeURI(z.a)}" target="_blank" rel="noopener">${esc(z.n)}</a><small>${esc(z.k)}</small></li>`).join('')}</ul></section>`).join('') : nada; }
  if (s === 'practica') {
    c.innerHTML = `<p>Ejercicios con números nuevos y el desarrollo completo de esos números. El código repite exactamente el mismo ejercicio.</p><form class="ajustes"><label>Tipo <select name="f">${Object.entries(FAMILIAS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label>Nivel <select name="n"><option value="1">1. Fundamentos</option><option value="2">2. Básico</option><option value="3" selected>3. Intermedio</option><option value="4">4. Oposición</option><option value="5">5. Avanzado</option></select></label><label>Código <input name="c" inputmode="numeric" placeholder="Opcional" autocomplete="off"></label><button class="btn btn-main">Generar</button></form><div class="gen"></div>`;
    const F = $('form', c), g = $('.gen', c); if (FAMILIAS[p.f]) F.f.value = p.f; if (/^[1-5]$/.test(p.n)) F.n.value = p.n; if (/^\d+$/.test(p.c)) F.c.value = p.c; const haz = () => { const sem = /^\d+$/.test(F.c.value.trim()) ? Number(F.c.value.trim()) : undefined, e = crear(F.f.value, {nivel: Number(F.n.value), semilla: sem}); g.innerHTML = `<p class="lx-meta">Generado automáticamente. Código ${e.id.split('/').at(-1)}.</p>${ejercicioHTML(e)}`; mates(g); montarProfesor(g, [e]); $('[data-modo=practicar]', g).click(); }; F.onsubmit = e => { e.preventDefault(); haz(); }; haz();
  }
  if (s === 'buscar') {
    c.innerHTML = '<label class="filtro">Buscar en todos los temas <input type="search" class="buscador" placeholder="Por ejemplo: silencio administrativo"></label><p class="hallados" aria-live="polite"></p><ul class="bus"></ul>'; const idx = Object.assign({}, ...await Promise.all(['a2', 'ita', 'ing', 'comun'].map(o => extra('busqueda-' + o))));
    $('.buscador', c).oninput = e => { const q = norm(e.target.value.trim()), r = q.length > 2 ? Object.entries(idx).filter(([, t]) => t.includes(q)).map(([id, t]) => ({id, n: t.split(q).length - 1, i: t.indexOf(q), t})).sort((a, b) => b.n - a.n) : []; $('.hallados', c).textContent = q.length > 2 ? `${r.length} temas lo mencionan.` : 'Escribe al menos tres letras.'; $('.bus', c).innerHTML = r.slice(0, 40).map(x => `<li><a href="#/tema?id=${enl(x.id)}&v=completo"><b>${esc(ficha(x.id).titulo)}</b></a> <small>${OPS[ficha(x.id).op]?.n || 'Fundamentos'}, ${x.n} veces</small><p>…${esc(x.t.slice(Math.max(0, x.i - 60), x.i))}<mark>${esc(q)}</mark>${esc(x.t.slice(x.i + q.length, x.i + q.length + 90))}…</p></li>`).join(''); };
    $('.buscador', c).focus();
  }
}

// ---------- Mis apuntes ----------
export function apuntes(v) {
  const x = d(), tit = id => ficha(id)?.titulo || id, notas = Object.entries(x.notas), sub = Object.entries(x.sub).filter(z => z[1].length), item = id => { const [t, k, niv, sem] = id.split('/'); if (t === 'gen' && FAMILIAS[k]) return `<li><span>${FAMILIAS[k]}, nivel ${esc(niv)}, código ${esc(sem)}</span><a class="btn btn-sec" href="#/biblioteca?s=practica&f=${k}&n=${esc(niv)}&c=${esc(sem)}">Abrir</a></li>`; if (!ficha(t)) return ''; const vi = k ? (/^e/.test(k) ? '&v=ejercicios' : '&v=test') : ''; return `<li><span>${esc(tit(t))}${k ? `, ${esc(k)}` : ''}</span><a class="btn btn-sec" href="#/tema?id=${enl(t)}${vi}">Abrir</a></li>`; };
  v.innerHTML = cab('Mis apuntes', 'Tus notas, subrayados y marcadores de los temas guiados.') + `
    <section class="bloque"><h2>Notas</h2>${notas.length ? notas.map(([id, t]) => `<article class="fo"><h3><a href="#/tema?id=${enl(esc(id))}">${esc(tit(id))}</a></h3><p class="pre">${esc(t)}</p></article>`).join('') : '<p>Al final de cada tema tienes un espacio para escribir.</p>'}</section>
    <section class="bloque"><h2>Subrayados</h2>${sub.length ? sub.map(([id, l]) => `<article class="fo"><h3><a href="#/tema?id=${enl(esc(id))}">${esc(tit(id))}</a></h3><ul>${l.map((t, i) => `<li><mark>${esc(t)}</mark> <button type="button" class="enlace-btn" data-q="${esc(id)}" data-i="${i}">Quitar</button></li>`).join('')}</ul></article>`).join('') : '<p>Selecciona un fragmento de un tema y pulsa «Subrayar selección».</p>'}</section>
    <section class="bloque"><h2>Favoritos</h2>${x.fav.length ? `<ul class="historial">${x.fav.map(item).join('')}</ul>` : '<p>Puedes guardar temas, preguntas y ejercicios.</p>'}</section>
    <section class="bloque"><h2>Marcados para repasar</h2>${x.rep.length ? `<ul class="historial">${x.rep.map(item).join('')}</ul>` : '<p>En cada ejercicio tienes el botón «Marcar para repasar».</p>'}</section>`;
  $$('[data-q]', v).forEach(b => { b.onclick = () => { const l = d().sub[b.dataset.q] || [], i = l.indexOf(x.sub[b.dataset.q][b.dataset.i]); if (i >= 0) l.splice(i, 1); guardar(); apuntes(v); }; });
}
