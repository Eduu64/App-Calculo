// Portada y landings de cada oposición: ilustración a todo el ancho y secciones propias. Aquí solo hay marcado;
// los datos llegan del temario y del progreso, y lo reservado (bancos de ITA e Ingenieros) lo pasa quien llama.
import {enl} from '../enlace.js';
import {$, $$, esc} from '../ui.js';
import {OPS, deOp} from '../estudio/temas.js';
import {oficiales, corto, situ, contar, resumen, SITU} from '../estudio/piezas.js';
import {siguiente} from '../estudio/hoja.js';
import {avisoPlazo} from '../estudio/inicio.js';
import {portada as escenaPortada, escenas, heroes, pasos, pruebas, fronton, iconos} from './dibujos.js';

const ir = (id, t) => `<button type="button" class="l-bt l-s" data-l-ir="${id}">${t}</button>`;

/** Lista de temas de un bloque, con su situación. */
const lista = b => `<ol class="l-tl">${b.temas.map(t => { const k = situ(t), c = `<span>${t.n}</span><span>${esc(corto(t))}${['pendiente', 'sin'].includes(k) ? `<span class="sr">. ${SITU[k][0]}</span>` : `<small class="l-e-${k}"><span class="sr">. </span>${k === 'repaso' ? 'Toca repasar' : SITU[k][0]}</small>`}</span>`; return `<li>${t.f ? `<a href="#/tema?id=${enl(t.id)}">${c}</a>` : `<div>${c}</div>`}</li>`; }).join('')}</ol>`;
const practica = (l, n) => `<div class="l-pc${n ? ' l-pc2' : ''}">${l.map(([i, u, t, x]) => `<a href="${u}">${iconos[i]}<h3>${t}</h3><p>${x}</p></a>`).join('')}</div>`;
const horas = b => Math.round(b.temas.reduce((a, t) => a + (t.f?.min || 0), 0) / 60);

function hero(o, h1, texto, segundo) {
  const s = siguiente(o), av = avisoPlazo(o);
  return `<header class="l-hh"><div class="l-w l-g"><div class="l-tx"><h1>${h1}</h1><p>${texto}</p><div class="l-ac"><a class="l-bt" href="${OPS[o].temario}">Abrir el temario</a>${segundo}</div></div><div class="l-es">${heroes[o]}</div></div></header>
  ${s || av || deOp(o).length ? `<div class="l-av"><div class="l-w">${s ? `<a class="l-sg" href="${s.url}"><span><small>${s.rotulo}</small><b>${s.codigo}. ${esc(s.t.f.titulo)}</b><small>${s.dato}</small></span><span class="l-bt">${s.accion}</span></a>` : deOp(o).length ? '<p><b>Has dominado todo el temario.</b></p>' : ''}${av}</div></div>` : ''}`;
}

/* Portada */
const TARJETA = {
  a2: ['Gestión de Sistemas e Informática', 'Test de 100 preguntas en 100 minutos y un supuesto práctico.'],
  ita: ['Ingenieros Técnicos de Arsenales', 'Test de 70 preguntas en 90 minutos, supuestos e inglés.'],
  ing: ['Cuerpo de Ingenieros Politécnicos', 'Matemáticas, Física, Inglés B1 y pruebas físicas.']
};
/** Tarjetas de la portada. Se repintan en cada visita porque llevan el progreso. */
export const tarjetas = () => ['a2', 'ita', 'ing'].map(o => {
  const O = OPS[o], [n, x] = TARJETA[o], ts = oficiales(o).flatMap(b => b.temas), s = siguiente(o), u = __PUBLICA__ && o !== 'a2' ? O.temario : `#/${O.ruta}`;
  return `<article class="l-op"><a class="l-op-a" href="${u}">${escenas[o]}<div><h3>${O.n}</h3><p><b>${n}</b></p><p>${ts.length} temas. ${x}</p><p class="l-re">${resumen(contar(ts))}.</p><span class="l-en">Ver ${O.n}</span></div></a>${s ? `<a class="l-si" href="${s.url}"><small>${s.rotulo}</small><b>${s.codigo}. ${esc(s.t.f.titulo)}</b></a>` : ''}</article>`;
}).join('');
const PASOS = [['Lo entiendes', 'La protección de datos empieza con las llaves de tu casa y un fontanero. La norma viene después.'], ['Lo practicas', 'Cada pregunta explica por qué falla cada opción, también si has acertado.'], ['Lo repasas', 'Lo que fallas vuelve antes. Lo que dominas, más tarde.']];
// Solo en la edición pública. Importes sin validar: ver PLAN_VERSION_PAGO.md antes de publicar.
const PRECIO = `<section class="l-pr"><div class="l-w"><div class="l-cab"><div><h2>Empieza gratis y paga solo si te sirve</h2><p>Eliges cómo pagar según lo cerca que tengas el examen.</p></div></div><div class="l-pl"><div><h3>Gratis</h3><p class="l-e">0 €</p><p>La hoja completa del temario y dos temas enteros de cada oposición, con su test.</p></div><div><h3>Mes a mes</h3><p class="l-e">9,99 € <small>al mes</small></p><p>Una oposición completa. Para probar en serio o para la recta final.</p></div><div><h3>Hasta el examen</h3><p class="l-e">49 € <small>una vez</small></p><p>Una oposición completa. Para quien empieza con tiempo por delante.</p></div></div></div></section>`;
export const portadaHTML = ({dia, metodo, reto, dudas}) => `<div class="ld ld-inicio">
  <header class="l-w l-he"><h1>Academia para oposiciones técnicas del Estado</h1><div><p>Preparas GSI, ITA de la Armada o Ingenieros del Ejército desde casa, con el temario oficial explicado desde cero.</p><div class="l-ac"><button type="button" class="l-bt" data-l-ir="l-op">Elegir oposición</button>${ir('metodo', 'Ver cómo se estudia')}</div></div></header>
  <div class="l-fo">${escenaPortada}</div>
  <section id="l-op" tabindex="-1"><div class="l-w"><h2>Tres oposiciones, cada una con su examen</h2><div class="l-tr" data-procesos></div></div></section>
  <div class="l-w l-dia">${dia}</div>
  <section class="l-me" id="metodo" tabindex="-1"><div class="l-w"><h2>Cómo se estudia un tema</h2><ol class="l-pa">${PASOS.map(([t, x], i) => `<li>${pasos[i]}<h3>${t}</h3><p>${x}</p></li>`).join('')}</ol><h3 class="l-h3">Cada tema tiene cuatro casillas</h3><p>Se rellenan solas según lees y practicas. La segunda la marcas tú.</p>${metodo}</div></section>
  ${reto ? `<div class="l-w">${reto}</div>` : ''}${__PUBLICA__ ? PRECIO : ''}
  <section class="l-fa" id="faq" tabindex="-1"><div class="l-w"><div><h2>Preguntas frecuentes</h2></div><div class="l-faq">${dudas.map(([p, r]) => `<details name="dudas"><summary>${p}</summary><p>${r}</p></details>`).join('')}</div></div></section></div>`;

/* GSI: el edificio */
export const landingA2 = ({ahora, tarjetas, boe}) => `<div class="ld ld-a2">${hero('a2', 'Gestión de Sistemas e Informática del Estado', 'La oposición de informática del grupo A2. Un test de 100 preguntas, un supuesto práctico y 58 temas explicados desde cero.', ir('l-examen', 'Ver el examen'))}
  <section><div class="l-w"><h2>58 temas que se sostienen en cuatro bloques</h2><p>Cada columna es un bloque del programa oficial. Pulsa un tema para estudiarlo.</p><div class="l-fr">${fronton}</div><div class="l-co">${oficiales('a2').map(b => `<div><p class="l-nu"><span class="sr">Bloque </span>${b.id}</p><h3>${esc(b.titulo)}</h3><p>${b.temas.length} temas${horas(b) ? `, unas ${horas(b)} horas de lectura` : ''}</p>${lista(b)}</div>`).join('')}</div><div class="l-ba"></div></div></section>
  <section class="l-me"><div class="l-w"><h2>Qué hacer ahora en GSI</h2><div class="l-ah">${ahora}</div></div></section>
  <section class="l-ex" id="l-examen" tabindex="-1"><div class="l-w"><h2>Dos ejercicios y hay que aprobar los dos</h2><p>Las barras van a escala: el segundo dura casi el doble.</p><div class="l-d"><div><h3>Primer ejercicio: test de los cuatro bloques</h3><div class="l-ti l-t1">100 minutos</div><p>Hasta 100 preguntas de cuatro opciones, más 5 de reserva. Cada fallo resta un tercio y en blanco no resta. Se aprueba con 25 de 50. El mínimo directo no puede bajar del 30 %.</p></div><div><h3>Segundo ejercicio: un supuesto a elegir entre dos</h3><div class="l-ti">180 minutos</div><p>Cinco cuestiones por escrito. De los 50 puntos, 30 son de conocimientos, 10 de análisis, 5 de sistemática y 5 de expresión escrita. Se aprueba con 25. El mínimo directo no puede bajar del 35 %.</p></div></div><p class="l-nt">Vale la ley vigente el día de cada ejercicio. Fuente: <a href="${boe}" target="_blank" rel="noopener noreferrer">BOE-A-2026-24839</a>, comprobada el 22/12/2026.</p></div></section>
  <section><div class="l-w"><h2>Practica GSI como te lo van a preguntar</h2>${practica(tarjetas)}</div></section></div>`;

/* ITA: la travesía */
export const landingIta = ({pasos: ps, puntos, fuente, top, preguntas, examenes}) => { const [c, e] = oficiales('ita'); return `<div class="ld ld-ita">${hero('ita', 'Ingenieros Técnicos de Arsenales de la Armada', `Informática al servicio de los barcos. Preparas los 56 temas y entrenas con ${preguntas} preguntas de exámenes reales.`, '<a class="l-bt l-s" href="#/ita-entrenar">Entrenar preguntas</a>')}
  <section class="l-ru"><div class="l-w"><h2>De la solicitud a la plaza hay cuatro escalas</h2><ol>${ps.map((p, i) => `<li><span class="l-bo" aria-hidden="true">${i + 1}</span><h3>${p.t}</h3>${puntos[i] ? `<p class="l-pu">${puntos[i]}</p>` : ''}<p>${p.d}</p></li>`).join('')}</ol><p class="l-nt">${fuente}</p></div></section>
  <section class="l-cq"><div class="l-w"><div><h2>Lo que más ha caído en ${examenes} exámenes</h2><p>Número de preguntas de cada materia. Empieza por aquí si vas con poco tiempo.</p></div><ol>${top.map(t => `<li><a href="${t.url}"><span>${esc(t.titulo)}</span><i style="width:${t.c / top[0].c * 100}%"></i><b>${t.c}</b></a></li>`).join('')}</ol></div></section>
  <section class="l-me"><div class="l-w"><h2>8 temas comunes y 48 de Informática</h2><div class="l-c l-c3"><div><h3>Comunes</h3>${lista(c)}</div><div><h3>Específicos</h3>${lista(e)}</div></div></div></section>
  <section><div class="l-w"><h2>Primero estudias y después practicas</h2><h3 class="l-h3">Estudiar</h3>${practica([['libros', '#/estudio?op=ita', 'Temario', 'Los 56 temas del primer ejercicio, con teoría y apuntes.'], ['hoja', '#/supuestos?op=ita', 'Supuestos', 'Nueve clases y los exámenes reales del segundo ejercicio.']], 2)}<h3 class="l-h3">Practicar</h3>${practica([['test', '#/ita-entrenar', 'Entrenar', `${preguntas} preguntas de ${examenes} exámenes.`], ['infinito', '#/ita-ilimitados', 'Sin límite', 'Ejercicios que cambian de números, separados en supuestos y test.'], ['tarjetas', '#/examenes?op=ita', 'Exámenes', 'Completos y por tema, siempre con las mismas preguntas.'], ['crono', '#/ita-simulacro', 'Simulacro', '70 preguntas en 90 minutos.']])}</div></section></div>`; };

/* Ingenieros: tres pruebas */
const INST = [['Matemáticas', 'Test de hasta 100 preguntas en 2 horas y problemas en 3 horas.', 'Cada fallo resta un tercio', 'mat'], ['Física', 'El mismo formato que Matemáticas. Pesan la mecánica, el campo eléctrico y la termodinámica.', 'Cada fallo resta un tercio', 'fis'], ['Inglés', 'Nivel B1. Dos partes de 30 preguntas y 50 minutos cada una. Apto con 30 aciertos.', 'Los fallos no restan', 'ing']];
export const landingIng = ({fases, cifras, cae, trucos}) => { const [m, f] = oficiales('ing'); return `<div class="ld ld-ing">${hero('ing', 'Cuerpo de Ingenieros del Ejército de Tierra', 'Para entrar hay que pasar Matemáticas, Física e Inglés. Aquí las tres se preparan por separado, porque cada una tiene sus reglas.', '<a class="l-bt l-s" href="#/entrenar">Entrenar preguntas</a>')}
  <section><div class="l-w"><h2>Tres pruebas, cada una con sus reglas</h2><ul class="l-in">${INST.map(([t, x, r, k]) => `<li>${pruebas[k]}<div><h3>${t}</h3><p>${x}</p><p><b>${r}</b></p><a class="l-en" href="#/entrenar?f=${k}">Entrenar ${t}</a></div></li>`).join('')}</ul></div></section>
  <section class="l-or"><div class="l-w"><div><h2>Ocho fases hasta la academia</h2><p class="l-n0">${cifras[0].n}</p><p>${cifras[0].l} (<a href="${cifras[0].url}" target="_blank" rel="noopener noreferrer">${cifras[0].ref}</a>).</p><ul>${cifras.slice(1).map(c => `<li><b>${c.n}</b> ${c.l}</li>`).join('')}</ul><a class="l-bt" href="#/oposicion">Ver requisitos y fuentes</a></div><ol>${fases.map((x, i) => `<li><b>${i + 1}</b><div><h3>${x.t}</h3><p>${x.d}</p></div></li>`).join('')}</ol></div></section>
  <section><div class="l-w"><h2>16 temas de Matemáticas y 14 de Física</h2><div class="l-c"><div><h3>Matemáticas</h3>${lista(m)}</div><div><h3>Física</h3>${lista(f)}</div></div></div></section>
  <section class="l-me"><div class="l-w"><h2>Lo que más cae en el test</h2>${cae}</div></section>
  <section><div class="l-w"><h2>Primero estudias y después practicas</h2><h3 class="l-h3">Estudiar</h3>${practica([['libros', '#/estudio?op=ing', 'Temario', 'Los 30 temas de Matemáticas y Física, explicados desde cero.'], ['grafica', '#/laboratorio', 'Laboratorio de cálculo', 'Ejercicios nuevos cada vez, con todos los pasos.']], 2)}<h3 class="l-h3">Practicar</h3>${practica([['hoja', '#/problemas', 'Problemas', 'De exámenes reales y con números nuevos.'], ['test', '#/examenes?op=ing', 'Exámenes', 'Cerrados, siempre con las mismas preguntas.'], ['crono', '#/simulacro', 'Simulacro', 'Con el tiempo y la penalización del examen.'], ['correr', '#/fisico', 'Prueba física', 'Tus marcas y qué entrenar cada día.']])}${trucos}</div></section></div>`; };

/** Botones que saltan a una sección de la misma página. */
export function activar(v) {
  $$('[data-l-ir]', v).forEach(b => { b.onclick = () => { const x = $('#' + b.dataset.lIr, v); x.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); x.focus({preventScroll: true}); }; });
}
