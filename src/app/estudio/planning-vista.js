// Pantalla del planning: lo de hoy, la semana, lo que viene después y el orden de los temas.
import {enl} from '../enlace.js';
import {$, $$, esc, fmt} from '../ui.js';
import {OPS, ficha} from './temas.js';
import {d, guardar, dia, estado} from './datos.js';
import {ajustes, ajustar, planDe, hoyDe, rehacer, marcar, adelantar, motivo, falta} from './planning.js';
import {masDias, diaSemana, esFecha} from './plan-motor.js';
import {haCaido, banda} from './hoja.js';
import {min as tiempo, paso, barra} from './piezas.js';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], m = x => tiempo(x * 60).replace(' 0 min', ''), T = id => ficha(id);
const fecha = (f, x = {day: 'numeric', month: 'long'}) => new Date(f + 'T12:00').toLocaleDateString('es-ES', x);
const num = (x, a, b) => Math.max(a, Math.min(b, Math.round(Number(x)) || 0));
const pl = (n, uno, varios) => `${fmt(n)} ${n === 1 ? uno : varios}`;
const codigo = f => f.op === 'a2' ? `${f.bloque} ${f.n}` : f.op === 'ita' ? `${f.bloque === 'C' ? 'Común' : 'Específico'} ${f.n}` : f.op === 'itap' ? 'Supuestos' : `Tema ${f.n}`;

/** Lo que pesa cada tema, dicho con los datos que hay. */
const porQue = (o, t) => motivo(o, t) || (f => haCaido(o, f.bloque, f.n).replace(/^H/, 'h') || (t.p ? 'lo dejaste a medias' : 'es lo siguiente del programa'))(T(t.id));
const tarea = (o, t, i) => {
  const x = paso({...t, titulo: t.id && T(t.id).titulo}, o);
  return `<li${t.hecha ? ' class="ya"' : ''}><label class="pg-c"><input type="checkbox" data-i="${i}"${t.hecha ? ' checked' : ''}><span class="sr">Hecho: ${esc(x.t)}</span></label>
    <a href="${x.url}"><b>${esc(x.t)}</b><small>${t.parte > 1 ? `Parte ${t.parte}. ` : ''}${esc(porQue(o, t).replace(/^./, c => c.toUpperCase()))}</small></a><span class="pg-m">${m(t.min)}</span></li>`;
};
const corta = t => t.id ? `${t.tipo === 'test' ? 'Test de ' : t.tipo === 'refuerzo' ? 'Refuerzo de ' : ''}${T(t.id).titulo}` : {repaso: 'Repaso', simulacro: 'Simulacro', supuestos: 'Examen de supuestos'}[t.tipo];

function cambios(o, H, P) {
  const l = [], a = H.antes;
  if (a && (a.min || a.sin)) l.push(`${a.min ? `El ${fecha(a.dia)} dejaste ${m(a.min)} sin hacer` : `No has entrado en ${pl(a.sin, 'día', 'días')}`}${a.min && a.sin ? ` y después pasaron ${pl(a.sin, 'día', 'días')} sin abrir el planning` : ''}. Ya está repartido entre los días que quedan.`);
  const fl = P.orden.filter(t => t.flojo).slice(0, 3);
  if (fl.length) l.push(`${fl.length === 1 ? 'Vuelve al plan' : 'Vuelven al plan'} por bajar del 70 % de acierto: ${fl.map(t => `<a href="#/tema?id=${enl(t.id)}">${esc(T(t.id).titulo)}</a>`).join(', ')}.`);
  return l.length ? `<div class="pg-av" role="status"><b>Qué ha cambiado</b>${l.map(x => `<p>${x}</p>`).join('')}</div>` : '';
}
function resumen(o, P) {
  const A = P.ajustes, n = P.temas.length, hay = P.temas.some(t => t.peso !== undefined), fin = P.dias.at(-1)?.f, sin = !A.sem.some(Boolean);
  if (sin) return '<p>Con todos los días a cero no hay nada que repartir. Pon al menos un día de estudio.</p>';
  if (P.quedan !== null && P.quedan < 0) return '<p>La fecha de examen que pusiste ya ha pasado. Cámbiala y el planning se rehace.</p>';
  if (P.quedan === 0) return '<p>El examen es hoy. Nada nuevo: un vistazo a las chuletas y a por ello.</p>';
  const k = P.fuera.length && falta(o), media = A.sem.reduce((a, x) => a + x, 0);
  return `<dl class="pg-d">${P.quedan === null ? `<div><dt>Terminas hacia el</dt><dd>${fin ? fecha(fin) : 'hoy'}</dd></div>` : `<div><dt>Para el examen</dt><dd>${pl(P.quedan, 'día', 'días')}</dd></div>`}
    <div><dt>Temas que te da tiempo a cubrir</dt><dd>${P.dentro} <small>de ${n}</small></dd></div>${hay ? `<div><dt>De lo que ha caído, llevarás visto el</dt><dd>${Math.floor(P.cubre * 100)} %</dd></div>` : ''}</dl>
    <p>${P.quedan === null ? 'Pon la fecha del examen y elegiré qué temas caben. ' : P.fuera.length ? `No entra todo, así que van primero los que más han caído. ${k ? `Con ${m(Math.round(media * k))} a la semana en vez de ${m(media)} entrarían los ${n}. ` : 'Ni con el triple de tiempo entrarían todos. '}` : `Te da tiempo a todo el temario. `}${P.recta ? `Los últimos ${pl(P.recta, 'día', 'días')} son solo de repaso y simulacros.` : ''}</p>`;
}
const formulario = (o, A, abierto) => `<details class="pg-f"${abierto ? ' open' : ''}><summary>${A.puesto ? 'Cambiar mi tiempo o la fecha' : 'Dime cuánto tiempo tienes'}</summary>
  <form><label class="pg-ex">Fecha de tu examen de ${OPS[o].n}<input type="date" name="ex" min="${dia()}" value="${A.examen}"></label>
  <fieldset><legend>Minutos de estudio cada día</legend><div class="pg-s">${DIAS.map((n, i) => `<label>${n}<input type="number" inputmode="numeric" name="d${i}" min="0" max="720" step="5" value="${A.sem[i]}"></label>`).join('')}</div><p class="nota-graf">Pon 0 en los días que no estudias.</p></fieldset>
  ${o === 'ita' && !__PUBLICA__ ? `<label class="pg-k"><input type="checkbox" name="sup"${A.sup ? ' checked' : ''}> Preparar también los supuestos del segundo ejercicio, con un 30 % del tiempo</label>` : ''}
  <button class="btn btn-main">${A.puesto ? 'Rehacer el planning' : 'Crear mi planning'}</button></form></details>`;

function semanas(P, o) {
  const desde = masDias(dia(), 7), l = [];
  for (const D of P.dias) { if (D.f < desde) continue; const k = masDias(D.f, -diaSemana(D.f)); let s = l.at(-1); if (s?.k !== k) l.push(s = {k, d: D.f, min: 0, ids: new Set(), fase: D.fase, sim: 0}); s.min += D.min; if (D.fase === 'temas') s.fase = 'temas'; for (const t of D.tareas) { if (t.id) s.ids.add(t.id); if (t.tipo === 'simulacro') s.sim++; } }
  const v = l.filter(s => s.min); if (!v.length) return '';
  const li = s => `<li><b>${fecha(s.d, {day: 'numeric', month: 'short'})}</b><span>${s.ids.size ? [...s.ids].map(id => `<a href="#/tema?id=${enl(id)}">${esc(T(id).titulo)}</a>`).join('') : `<i>${o === 'ita' && P.ajustes.sup ? 'Repaso general y supuestos' : 'Repaso general'}</i>`}${s.sim ? `<i>${pl(s.sim, 'simulacro', 'simulacros')}</i>` : ''}</span><small>${m(s.min)}</small></li>`;
  return `<section class="bloque"><h2>Lo que viene después</h2><p>Semana a semana, si cumples lo previsto. Si no, se mueve solo.</p><ol class="pg-w">${v.slice(0, 5).map(li).join('')}</ol>${v.length > 5 ? `<details class="lx-det"><summary>Ver las otras ${v.length - 5} semanas</summary><ol class="pg-w">${v.slice(5).map(li).join('')}</ol></details>` : ''}</section>`;
}
function orden(o, P) {
  const A = P.ajustes, pos = new Map(P.orden.map((t, i) => [t.id, i])), fuera = new Set(P.fuera.map(t => t.id)), mx = Math.max(...P.temas.map(t => t.peso || 0));
  const li = t => { const f = T(t.id), c = haCaido(o, f.bloque, f.n); return `<li><div><a href="#/tema?id=${enl(t.id)}"><b>${esc(f.titulo)}</b></a><small>${codigo(f)}${c ? `. ${c}` : ''}${t.n >= 5 ? `. ${Math.round(t.acierto * 100)} % de acierto` : ''}</small>${mx ? `<i class="pb" aria-hidden="true"><i style="width:${Math.max(1, (t.peso || 0) / mx * 100)}%"></i></i>` : ''}</div>
    <label><span class="sr">Prioridad de ${esc(f.titulo)}</span><select data-pri="${enl(t.id)}"><option value="">Automática</option><option value="antes"${t.pri === 'antes' ? ' selected' : ''}>Ponlo antes</option><option value="ya"${t.pri === 'ya' ? ' selected' : ''}>Ya me lo sé</option></select></label></li>`; };
  const dentro = P.orden.filter(t => !fuera.has(t.id)), no = P.orden.filter(t => fuera.has(t.id)), listos = P.temas.filter(t => !pos.has(t.id));
  return `<section class="bloque"><h2>En qué orden van los temas</h2><p>${mx ? 'Manda lo que más ha caído por cada hora que cuesta. Si un tema se te da mal, vuelve; si lo dominas, sale.' : `De ${OPS[o].n} no tengo exámenes oficiales clasificados, así que el orden es el del programa, con lo que fallas y lo empezado por delante.`} Puedes cambiarlo tema a tema.</p>
    <ol class="pg-o">${dentro.slice(0, 8).map(li).join('')}</ol>${dentro.length > 8 ? `<details class="lx-det"><summary>Ver los otros ${dentro.length - 8}</summary><ol class="pg-o" start="9">${dentro.slice(8).map(li).join('')}</ol></details>` : ''}
    ${no.length ? `<details class="lx-det"><summary>${no.length === 1 ? 'Un tema no entra' : `${no.length} temas no entran`} con este tiempo</summary><p>De estos, léete al menos la chuleta: son pocos minutos y a veces basta para una pregunta.</p><ol class="pg-o">${no.map(li).join('')}</ol></details>` : ''}
    ${listos.length ? `<details class="lx-det"><summary>${pl(listos.length, 'tema fuera del plan', 'temas fuera del plan')} porque ya los llevas</summary><ol class="pg-o">${listos.map(li).join('')}</ol></details>` : ''}</section>`;
}

export function planning(v, o, {abierto} = {}) {
  const A = ajustes(o), H = hoyDe(o), hecho = H.tareas.filter(t => t.hecha).reduce((a, t) => a + t.min, 0), total = H.tareas.reduce((a, t) => a + t.min, 0), P = planDe(o, {primero: Math.max(0, H.min - hecho)});
  const todo = H.tareas.length > 0 && H.tareas.every(t => t.hecha), sig = H.tareas.find(t => !t.hecha), semana = P.dias.slice(1, 7);
  const ver = x => { const y = scrollY; planning(v, o, x); scrollTo({top: y, behavior: 'instant'}); };
  v.innerHTML = `${banda(o, `Mi planning de ${OPS[o].n}`, `<p>Dime tu tiempo y la fecha del examen. Cada día te pongo lo que más cuenta y, si fallas o te saltas un día, lo recoloco.</p>`)}
    <div class="chips pg-op" role="group" aria-label="Oposición">${Object.values(OPS).map(x => `<a class="chip" href="#/hoy?op=${enl(x.id)}" aria-current="${x.id === o}">${x.n}</a>`).join('')}</div>
    <section class="pg-r">${A.puesto ? '' : '<p><b>Este es un ejemplo con una hora de lunes a viernes.</b> Ajústalo a tu semana.</p>'}${A.puesto ? resumen(o, P) : ''}${formulario(o, A, abierto ?? !A.puesto)}</section>
    ${cambios(o, H, P)}
    <section class="bloque pg-h"><div class="pg-t"><h2>Hoy, ${fecha(dia(), {weekday: 'long', day: 'numeric', month: 'long'})}</h2>${total ? `<p>${hecho ? `${m(hecho)} de ${m(total)}` : m(total)}</p>` : ''}</div>
      ${total ? barra(Math.round(hecho / total * 100), 'Hecho hoy') : ''}
      <div class="chips" role="group" aria-label="Tiempo que tienes hoy">${[...new Set([0, 15, 30, 60, 120, 180, H.min])].sort((a, b) => a - b).map(x => `<button type="button" class="chip" data-m="${x}" aria-pressed="${x === H.min}">${x ? m(x) : 'Hoy no puedo'}</button>`).join('')}</div>
      ${H.tareas.length ? `<ol class="pg-l">${H.tareas.map((t, i) => tarea(o, t, i)).join('')}</ol>` : `<p class="pg-v">Hoy no toca estudiar. Si te sobra un rato, elige un tiempo aquí arriba.</p>`}
      ${todo ? '<div class="cta"><p><b>Hecho todo lo de hoy.</b></p><button type="button" class="btn btn-sec" data-mas>Adelantar media hora de mañana</button></div>' : sig ? `<div class="cta"><a class="btn btn-main" href="${paso({...sig, titulo: sig.id && T(sig.id).titulo}, o).url}">${hecho ? 'Seguir' : 'Empezar'}</a></div>` : ''}</section>
    ${semana.length ? `<section class="bloque"><h2>Los próximos días</h2><ol class="pg-g">${semana.map(D => `<li${D.min ? '' : ' class="libre"'}><b>${DIAS[diaSemana(D.f)]} ${Number(D.f.slice(8))}</b><div>${D.min ? D.tareas.map(t => `<p>${t.id ? `<a href="#/tema?id=${enl(t.id)}">${esc(corta(t))}</a>` : corta(t)} <small>${m(t.min)}</small></p>`).join('') : '<p>Libre</p>'}</div><small>${D.min ? m(D.min) : ''}</small></li>`).join('')}</ol></section>` : ''}
    ${semanas(P, o)}${orden(o, P)}`;
  const f = $('.pg-f form', v);
  f.onsubmit = e => {
    e.preventDefault(); const ex = f.ex.value, antes = A.examen;
    if (esFecha(ex)) d().cfg['ex-' + o] = ex; else delete d().cfg['ex-' + o];
    ajustar(o, {sem: DIAS.map((_, i) => num(f['d' + i].value, 0, 720)), sup: f.sup ? f.sup.checked : A.sup, ini: !A.puesto || ex !== antes ? dia() : A.ini});
    planning(v, o); $('.pg-r', v).scrollIntoView({block: 'start'});
  };
  $$('[data-m]', v).forEach(b => { b.onclick = () => { hoyDe(o, Number(b.dataset.m)); ver(); $(`[data-m="${b.dataset.m}"]`, v)?.focus({preventScroll: true}); }; });
  $$('[data-i]', v).forEach(c => { c.onchange = () => { marcar(o, Number(c.dataset.i), c.checked); ver(); $(`[data-i="${c.dataset.i}"]`, v)?.focus({preventScroll: true}); }; });
  $$('[data-pri]', v).forEach(s => { s.onchange = () => { const id = P.temas.find(t => enl(t.id) === s.dataset.pri)?.id; if (!id) return; const pri = {...ajustes(o).pri}; if (s.value) pri[id] = s.value; else delete pri[id]; ajustar(o, {pri, sem: A.sem}); ver(); }; });
  const mas = $('[data-mas]', v); if (mas) mas.onclick = () => { adelantar(o); ver(); };
}
