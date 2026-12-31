// Las secciones de cada oposición: Estudiar, Practicar, Exámenes y Mi avance. De aquí salen las páginas que guían,
// la ruta de arriba y los enlaces para seguir del final de cada pantalla.
import {enl} from '../enlace.js';
import {esc} from '../ui.js';
import {OPS, deOp} from './temas.js';
import {d, pendientes, fallos, progreso, estado} from './datos.js';
import {banda, siguiente} from './hoja.js';

import {iconos} from '../landing/dibujos.js';

// Pantalla: [ruta, icono, título, qué encuentras, ¿solo en la edición privada?]
const G = {
  temario: ['estudio', 'libros', 'Temario', 'Todos los temas del programa, explicados desde cero.'],
  tarjetas: ['flash', 'tarjetas', 'Tarjetas', 'Repaso rápido de lo que hay que saber de memoria.'],
  preguntas: ['test', 'test', 'Preguntas por tema', 'Eliges bloque y tema. Cada opción viene explicada.'],
  fallos: ['errores', 'hoja', 'Cuaderno de fallos', 'Lo que has fallado y todavía no has recuperado.'],
  examenes: ['examenes', 'test', 'Exámenes', 'Completos y por tema, siempre con las mismas preguntas.'],
  avance: ['avance', 'grafica', 'Mi avance', 'Temas dominados, tiempo y puntos débiles.']
};
const con = (k, o, titulo, texto) => { const [r, i, t, x] = G[k]; return {r: `${r}?op=${enl(o)}`, n: r, i, t: titulo || t, x: texto || x}; };
const una = (r, i, t, x) => ({r, n: r.split('?')[0], i, t, x, priv: true});
const TODO = {
  ing: {
    estudiar: ['Los temas de Matemáticas y Física, sus fichas y el cálculo paso a paso.', [con('temario', 'ing', '', 'Los 30 temas oficiales, explicados desde cero.'), una('temario', 'hoja', 'Fichas', 'Cada tema en una página, con sus fórmulas.'), una('laboratorio', 'grafica', 'Laboratorio de cálculo', 'Integrales, matrices y EDO con cada paso explicado.'), con('tarjetas', 'ing')]],
    practicar: ['Preguntas de examen, problemas y repaso de lo que fallas.', [una('entrenar', 'test', 'Entrenar', 'Preguntas de examen de Matemáticas, Física e Inglés.'), una('problemas', 'infinito', 'Problemas', 'De exámenes reales y con números nuevos cada vez.'), con('preguntas', 'ing'), con('fallos', 'ing')]],
    examenes: ['', [con('examenes', 'ing'), una('simulacro', 'crono', 'Simulacro', 'Preguntas al azar, con el tiempo y la penalización reales.')]],
    avance: ['', [con('avance', 'ing'), una('progreso', 'grafica', 'Progreso del banco de preguntas', 'Acierto por tema en Entrenar y en los simulacros.')]]
  },
  ita: {
    estudiar: ['El temario del primer ejercicio y las clases de supuestos del segundo.', [con('temario', 'ita', '', 'Los 56 temas del primer ejercicio, explicados desde cero.'), {...con('temario', 'ita'), r: 'supuestos?op=ita', n: 'supuestos', i: 'hoja', t: 'Supuestos', x: 'Nueve clases y los siete exámenes reales del segundo ejercicio.', priv: true}, con('tarjetas', 'ita')]],
    practicar: ['Preguntas de exámenes reales, ejercicios nuevos y repaso de lo que fallas.', [una('ita-entrenar', 'test', 'Entrenar', 'Preguntas de exámenes reales, por tema.'), una('ita-ilimitados', 'infinito', 'Ejercicios sin límite', 'Números nuevos cada vez, separados en supuestos y test.'), con('preguntas', 'ita'), con('fallos', 'ita')]],
    examenes: ['', [con('examenes', 'ita'), una('ita-simulacro', 'crono', 'Simulacro', '70 preguntas al azar en 90 minutos.'), {...una('supuestos?op=ita', 'hoja', 'Exámenes de supuestos', 'Los siete segundos ejercicios reales, con reloj.'), otra: true}]],
    avance: ['', [con('avance', 'ita'), una('ita-progreso', 'grafica', 'Progreso del banco de preguntas', 'Acierto por tema en Entrenar y en los simulacros.')]]
  },
  a2: {
    estudiar: ['El temario del test, los supuestos del segundo ejercicio y las tarjetas de repaso.', [con('temario', 'a2', '', 'Los 58 temas en cuatro bloques, explicados desde cero.'), {...con('temario', 'a2'), r: 'supuestos?op=gsi', n: 'supuestos', i: 'hoja', t: 'Supuestos', x: 'Para redactar y comparar con una solución modelo.'}, con('tarjetas', 'a2', '', 'Plazos, artículos y siglas.')]],
    practicar: ['Preguntas por tema y repaso de lo que fallas.', [con('preguntas', 'a2'), con('fallos', 'a2')]],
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
  if (n === 'errores') { const k = fallos(pre).length; return k ? `${k} sin recuperar.` : 'Ahora no tienes ninguno.'; }
  return '';
};
const tarjeta = (o, x) => { const e = extraDe(o, x.n); return `<li><a href="#/${x.r}">${iconos[x.i]}<span><b>${x.t}</b><span>${x.x}</span>${e ? `<strong>${e}</strong>` : ''}</span></a></li>`; };
/** Al final de cada pantalla: el resto de su sección y el paso a la siguiente. */
export function sigueHTML(o, nombre) {
  const s = seccionDe(o, nombre); if (!s || nombre === 'tema' || ['estudiar', 'practicar'].includes(nombre)) return '';
  const l = lista(o, s).filter(x => x.n !== nombre), sig = {estudiar: 'practicar', practicar: 'examenes', examenes: 'avance', avance: 'estudiar'}[s];
  const FRASE = {practicar: 'Pasar a practicar', examenes: 'Hacer un examen', avance: 'Ver mi avance', estudiar: 'Volver a estudiar'};
  return `<div class="sg"><h2>Sigue por aquí</h2><ul class="hub">${l.slice(0, 3).map(x => tarjeta(o, x)).join('')}<li class="hub-p"><a href="#/${sig}?op=${enl(o)}"><span><b>${FRASE[sig]}</b></span></a></li></ul></div>`;
}
/** Página que guía: qué hacer ahora y a dónde ir. */
function pagina(v, o, s) {
  const [texto] = TODO[o][s], sig = siguiente(o), f = fallos(o + '-').length, leidos = deOp(o).filter(x => estado(x).leido).length;
  const ahora = s === 'estudiar' ? sig && [sig.url, sig.rotulo, `${sig.codigo}. ${esc(sig.t.f.titulo)}`, 'Abrir el tema']
    : f ? [`#/test?op=${enl(o)}&f=fallos`, 'Lo más útil ahora', f === 1 ? 'Recuperar una pregunta fallada' : `Recuperar ${f} preguntas falladas`, 'Empezar']
      : [`#/${lista(o, s)[0].r}`, leidos ? 'Lo más útil ahora' : 'Empieza por aquí', lista(o, s)[0].t, 'Empezar'];
  v.innerHTML = `${banda(o, `${NOMBRE[s]} ${OPS[o].n}`, `<p>${texto}</p>`)}
    ${ahora ? `<a class="tm-s" href="${ahora[0]}"><span><small>${ahora[1]}</small><b>${ahora[2]}</b></span><span class="btn">${ahora[3]}</span></a>` : ''}
    <ul class="hub">${lista(o, s).map(x => tarjeta(o, x)).join('')}<li class="hub-p"><a href="#/${s === 'estudiar' ? 'practicar' : 'examenes'}?op=${enl(o)}"><span><b>${s === 'estudiar' ? 'Pasar a practicar' : 'Hacer un examen'}</b></span></a></li></ul>`;
}
const opo = p => p.op || (OPS[(d().ult.id || '').split('-')[0]] ? d().ult.id.split('-')[0] : 'a2');
export const estudiar = (v, p) => pagina(v, opo(p), 'estudiar');
export const practicar = (v, p) => pagina(v, opo(p), 'practicar');
