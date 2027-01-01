// Las secciones de cada oposición: Estudiar, Practicar, Exámenes y Mi avance. De aquí salen las páginas que guían,
// la ruta de arriba y los enlaces para seguir del final de cada pantalla.
import {enl} from '../enlace.js';
import {esc} from '../ui.js';
import {OPS, deOp} from './temas.js';
import {d, pendientes, fallos, progreso, estado} from './datos.js';
import {banda, siguiente} from './hoja.js';
import {oficiales, contar, situ, barra} from './piezas.js';

import {iconos} from '../landing/dibujos.js';

// Pantalla: [ruta, icono, título, qué encuentras, ¿solo en la edición privada?]
const G = {
  temario: ['estudio', 'libros', 'Temario', 'Todos los temas del programa, explicados desde cero.'],
  tarjetas: ['flash', 'tarjetas', 'Tarjetas', 'Repaso rápido de lo que hay que saber de memoria.'],
  preguntas: ['test', 'test', 'Preguntas por tema', 'Eliges bloque y tema. Cada opción viene explicada.'],
  repaso: ['repaso', 'crono', 'Repaso antes de olvidar', 'Lo que toca hoy, también lo que acertaste hace días.'],
  diario: ['diario', 'grafica', 'Diario de errores', 'Por qué fallas cada mes y qué te quita más puntos.'],
  fallos: ['errores', 'hoja', 'Cuaderno de fallos', 'Lo que has fallado y todavía no has recuperado.'],
  examenes: ['examenes', 'test', 'Exámenes', 'Completos, por bloque y por tema.'],
  plan: ['hoy', 'crono', 'Mi planning', 'Qué toca cada día según tu tiempo, lo que más cae y lo que fallas.'],
  avance: ['avance', 'grafica', 'Mi avance', 'Temas dominados, tiempo y puntos débiles.']
};
const con = (k, o, titulo, texto) => { const [r, i, t, x] = G[k]; return {r: `${r}?op=${enl(o)}`, n: r, i, t: titulo || t, x: texto || x}; };
const una = (r, i, t, x) => ({r, n: r.split('?')[0], i, t, x, priv: true});
const TODO = {
  ing: {
    estudiar: ['Los temas de Matemáticas y Física, sus fichas y las tarjetas.', [con('temario', 'ing', '', 'Los 30 temas oficiales, explicados desde cero.'), con('plan', 'ing'), una('temario', 'hoja', 'Fichas', 'Cada tema en una página, con sus fórmulas.'), con('tarjetas', 'ing')]],
    practicar: ['Preguntas reales y nuevas, cálculo, problemas y repaso de lo que fallas.', [una('entrenar', 'test', 'Entrenar', 'Una pregunta de examen real y, después, una nueva.'), una('laboratorio', 'grafica', 'Laboratorio de cálculo', 'Integrales, matrices y EDO con cada paso explicado.'), una('problemas', 'infinito', 'Problemas', 'De exámenes reales y con números nuevos cada vez.'), con('preguntas', 'ing'), con('repaso', 'ing'), con('fallos', 'ing'), con('diario', 'ing')]],
    examenes: ['', [con('examenes', 'ing'), una('simulacro', 'crono', 'Simulacro', 'Preguntas al azar, con el tiempo y la penalización reales.')]],
    avance: ['', [con('avance', 'ing'), una('progreso', 'grafica', 'Progreso del banco de preguntas', 'Acierto por tema en Entrenar y en los simulacros.')]]
  },
  ita: {
    estudiar: ['El temario del primer ejercicio y las clases de supuestos del segundo.', [con('temario', 'ita', '', 'Los 56 temas del primer ejercicio, explicados desde cero.'), con('plan', 'ita'), {...con('temario', 'ita'), r: 'supuestos?op=ita', n: 'supuestos', i: 'hoja', t: 'Supuestos', x: 'Nueve clases y los siete exámenes reales del segundo ejercicio.', priv: true}, con('tarjetas', 'ita')]],
    practicar: ['Preguntas reales y nuevas, exámenes de supuestos generados y repaso de lo que fallas.', [una('ita-entrenar', 'test', 'Entrenar', 'Una pregunta de examen real y, después, una nueva.'), una('ita-generador', 'infinito', 'Generador de exámenes', 'Supuestos nuevos de los tipos que caen, con reloj y nota.'), con('preguntas', 'ita'), con('repaso', 'ita'), con('fallos', 'ita'), con('diario', 'ita')]],
    examenes: ['', [con('examenes', 'ita'), una('ita-simulacro', 'crono', 'Simulacro', '70 preguntas al azar en 90 minutos.'), {...una('supuestos?op=ita', 'hoja', 'Exámenes de supuestos', 'Los siete segundos ejercicios reales, con reloj.'), otra: true}]],
    avance: ['', [con('avance', 'ita'), una('ita-progreso', 'grafica', 'Progreso del banco de preguntas', 'Acierto por tema en Entrenar y en los simulacros.')]]
  },
  a2: {
    estudiar: ['El temario del test, los supuestos del segundo ejercicio y las tarjetas de repaso.', [con('temario', 'a2', '', 'Los 58 temas en cuatro bloques, explicados desde cero.'), con('plan', 'a2'), {...con('temario', 'a2'), r: 'supuestos?op=gsi', n: 'supuestos', i: 'hoja', t: 'Supuestos', x: 'Para redactar y comparar con una solución modelo.'}, con('tarjetas', 'a2', '', 'Plazos, artículos y siglas.')]],
    practicar: ['Preguntas reales y nuevas, y repaso de lo que fallas.', [{...con('preguntas', 'a2'), r: 'entreno?op=gsi', n: 'entreno', i: 'infinito', t: 'Entrenar', x: 'Una pregunta de examen real y, después, una nueva.'}, con('preguntas', 'a2'), con('repaso', 'a2'), con('fallos', 'a2'), con('diario', 'a2')]],
    examenes: ['', [con('examenes', 'a2'), {...con('examenes', 'a2'), r: 'simulacro-guiado?op=gsi', n: 'simulacro-guiado', i: 'crono', t: 'Simulacro', x: '100 preguntas al azar en 100 minutos.'}]],
    avance: ['', [con('avance', 'a2')]]
  }
};
export const NOMBRE = {estudiar: 'Estudiar', practicar: 'Practicar', examenes: 'Exámenes', avance: 'Mi avance'};
const lista = (o, s) => TODO[o][s][1].filter(x => !__PUBLICA__ || !x.priv);
/** Sección a la que pertenece una pantalla. Los exámenes de supuestos se listan en dos sitios, pero son de Estudiar. */
export function seccionDe(o, nombre) {
  if (!TODO[o]) return null;
  if (nombre === 'tema') return 'estudiar';
  if (TODO[o][nombre]) return nombre;
  for (const s in TODO[o]) if (lista(o, s).some(x => x.n === nombre && !x.otra)) return s;
  return null;
}
const raiz = s => s === 'examenes' || s === 'avance';
/** Ruta de arriba: Oposición / Sección / Pantalla. Solo en las pantallas que cuelgan de una sección. */
export function rutaHTML(o, nombre) {
  const s = seccionDe(o, nombre); if (!s || nombre === s || nombre === 'tema') return '';
  const x = lista(o, s).find(z => z.n === nombre);
  return `<a href="#/${OPS[o].ruta}">${OPS[o].n}</a> / <a href="#/${s}?op=${enl(o)}">${NOMBRE[s]}</a> / <span aria-current="page">${x.t}</span>`;
}
const extraDe = (o, n) => {
  const pre = o + '-';
  if (n === 'estudio') { const p = progreso(deOp(o)); return p ? `Llevas el ${p} %.` : ''; }
  if (n === 'flash') { const k = pendientes('f', pre).length; return k ? `${k === 1 ? 'Una toca' : `${k} tocan`} hoy.` : ''; }
  if (n === 'repaso') { const k = pendientes('q', pre).length + pendientes('f', pre).length; return k ? `${k === 1 ? 'Una toca' : `${k} tocan`} hoy.` : 'Hoy no toca nada.'; }
  if (n === 'errores') { const k = fallos(pre).length; return k ? `${k} sin recuperar.` : 'Ahora no tienes ninguno.'; }
  return '';
};
const tarjeta = (o, x) => { const e = extraDe(o, x.n); return `<li><a href="#/${x.r}">${iconos[x.i]}<span><b>${x.t}</b><span>${x.x}</span>${e ? `<strong>${e}</strong>` : ''}</span></a></li>`; };
/** Al final de cada pantalla: el resto de su sección y el paso a la siguiente. */
export function sigueHTML(o, nombre) {
  const s = seccionDe(o, nombre); if (!s || nombre === 'tema' || ['estudiar', 'practicar'].includes(nombre)) return '';
  const l = lista(o, s).filter(x => x.n !== nombre).slice(0, 3), sig = {estudiar: 'practicar', practicar: 'examenes', examenes: 'avance', avance: 'estudiar'}[s];
  const FRASE = {practicar: 'Pasar a practicar', examenes: 'Hacer un examen', avance: 'Ver mi avance', estudiar: 'Volver a estudiar'};
  return `<div class="sg"><h2>Sigue por aquí</h2>${l.length ? `<ul class="hub">` : `<ul hidden>`}${l.map(x => tarjeta(o, x)).join('')}</ul><ul class="hub"><li class="hub-p"><a href="#/${sig}?op=${enl(o)}"><span><b>${FRASE[sig]}</b></span></a></li></ul></div>`;
}
const visto = (f, x) => Object.keys(x.q).filter(k => k.startsWith(f.id + '/')).length;
/** Estudiar: cada bloque con su avance y el tema por el que seguir. */
function bloquesHTML(o) {
  const l = oficiales(o).filter(b => b.temas.some(t => t.f)); if (!l.length) return '';
  return `<section class="sc"><h2>${l.length === 1 ? 'Tu avance' : 'Elige un bloque'}</h2><ul class="sc-l">${l.map(b => {
    const con = b.temas.filter(t => t.f), n = contar(b.temas), h = Math.round(con.reduce((a, t) => a + (t.f.min || 0), 0) / 60), sig = con.find(t => t.id === d().ult[o] && situ(t) !== 'dominado') || con.find(t => situ(t) !== 'dominado');
    return `<li><div class="sc-t"><h3>${o === 'a2' ? `<span>${b.id}</span> ` : ''}${esc(b.titulo)}</h3><p>${b.temas.length} temas, unas ${h} horas de lectura</p></div>
      <div class="sc-p">${barra(progreso(con.map(t => t.f)), `Avance de ${esc(b.titulo)}`)}<p>${n.dominado} de ${b.temas.length} dominados</p></div>
      <div class="sc-a">${sig ? `<a class="btn btn-main" href="#/tema?id=${enl(sig.id)}"><span>Tema ${sig.n}<span class="sr"> de ${esc(b.titulo)}</span></span></a>` : ''}<a class="btn btn-sec" href="#/estudio?op=${enl(o)}&b=${enl(b.id)}">Ver los ${b.temas.length}<span class="sr"> temas de ${esc(b.titulo)}</span></a></div></li>`;
  }).join('')}</ul></section>`;
}
/** Practicar: un test corto de cada bloque y los temas que más falta hace practicar. */
function testsHTML(o) {
  const x = d(), l = oficiales(o).filter(b => b.temas.some(t => t.f)); if (!l.length) return '';
  const con = deOp(o).map(f => ({f, e: estado(f), v: visto(f, x)}));
  const flojos = con.filter(z => z.e.n >= 5 && z.e.acierto < .7).sort((a, b) => a.e.acierto - b.e.acierto).slice(0, 5), leidos = con.filter(z => z.e.leido && !z.e.practicado && !flojos.includes(z)).slice(0, 5), lista = flojos.length ? flojos : leidos;
  return `<section class="sc"><h2>Test de 10 preguntas</h2><ul class="sc-l">${l.map(b => {
    const suyos = b.temas.filter(t => t.f), nt = suyos.reduce((a, t) => a + (t.f.nt || 0), 0), ids = suyos.map(t => t.id + '/'), r = Object.entries(x.q).filter(([k]) => ids.some(i => k.startsWith(i))), n = r.reduce((a, [, q]) => a + (q.n || 0), 0), ok = r.reduce((a, [, q]) => a + (q.ok || 0), 0);
    return `<li><div class="sc-t"><h3>${o === 'a2' ? `<span>${b.id}</span> ` : ''}${esc(b.titulo)}</h3><p>${nt} preguntas, cada opción explicada</p></div>
      <div class="sc-p">${barra(nt ? Math.round(r.length / nt * 100) : 0, `Preguntas vistas de ${esc(b.titulo)}`)}<p>${r.length ? `${r.length} vistas, ${n ? Math.round(ok / n * 100) : 0} % de acierto` : 'Sin empezar'}</p></div>
      <div class="sc-a"><a class="btn btn-main" href="#/test?op=${enl(o)}&b=${enl(b.id)}&n=10">Empezar<span class="sr"> un test de ${esc(b.titulo)}</span></a></div></li>`;
  }).join('')}</ul></section>${lista.length ? `<section class="sc"><h2>${flojos.length ? 'Los temas que peor llevas' : 'Leídos y sin practicar'}</h2><ul class="sc-f">${lista.map(z => `<li><a href="#/tema?id=${enl(z.f.id)}&v=test"><b>${z.f.n}. ${esc(z.f.titulo)}</b><span>${flojos.length ? `${Math.round(z.e.acierto * 100)} % de acierto` : `${z.f.nt} preguntas`}</span></a></li>`).join('')}</ul></section>` : ''}`;
}
/** Página que guía: qué hacer ahora y a dónde ir. */
function pagina(v, o, s) {
  const [texto] = TODO[o][s], sig = siguiente(o), f = fallos(o + '-').length, toca = pendientes('q', o + '-').length, est = s === 'estudiar';
  const ahora = est ? sig && [sig.url, sig.rotulo, `${sig.codigo}. ${esc(sig.t.f.titulo)}`, sig.accion]
    : !deOp(o).length ? null : toca ? [`#/repaso?op=${enl(o)}`, 'Lo más útil ahora', toca === 1 ? 'Repasar una pregunta antes de olvidarla' : `Repasar ${toca} preguntas antes de olvidarlas`, 'Empezar'] : f ? [`#/test?op=${enl(o)}&f=fallos`, 'Lo más útil ahora', f === 1 ? 'Recuperar una pregunta fallada' : `Recuperar ${f} preguntas falladas`, 'Empezar']
      : [`#/test?op=${enl(o)}&f=dia`, 'Para hoy', deOp(o).some(z => estado(z).leido) ? 'Mezcla del día: diez preguntas de lo que has estudiado' : 'Diez preguntas del primer tema', 'Empezar'];
  v.innerHTML = `${banda(o, `${NOMBRE[s]} ${OPS[o].n}`, `<p>${texto}</p>`)}
    ${ahora ? `<a class="tm-s" href="${ahora[0]}"><span><small>${ahora[1]}</small><b>${ahora[2]}</b></span><span class="btn">${ahora[3]}</span></a>` : ''}
    <ul class="hub">${lista(o, s).map(x => tarjeta(o, x)).join('')}</ul>
    ${est ? bloquesHTML(o) : testsHTML(o)}
    <ul class="hub"><li class="hub-p"><a href="#/${est ? 'practicar' : 'examenes'}?op=${enl(o)}"><span><b>${est ? 'Pasar a practicar' : 'Hacer un examen'}</b></span></a></li></ul>`;
}
const opo = p => p.op || (OPS[(d().ult.id || '').split('-')[0]] ? d().ult.id.split('-')[0] : 'a2');
export const estudiar = (v, p) => pagina(v, opo(p), 'estudiar');
export const practicar = (v, p) => pagina(v, opo(p), 'practicar');
