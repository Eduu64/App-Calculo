// Portada ilustrada: las tres oposiciones con tu progreso, tu día, los plazos, el método y tres preguntas.
import {$, prepararMates} from '../ui.js';
import {resumenInicio, plazosAbiertos} from '../estudio/inicio.js';
import {metodo} from '../estudio/hoja.js';
import {portadaHTML, tarjetas, activar} from '../landing/landing.js';

const DUDAS = [
  ['¿Cuánto resta cada fallo?', 'En Ingenieros, un tercio en Matemáticas y Física; en Inglés no restan. En ITA, un cuarto en el primer ejercicio y en el de inglés. En GSI, un tercio.'],
  ['¿El examen de Ingenieros es igual en Tierra, Armada y Aire?', 'Matemáticas, Física, Inglés y las pruebas físicas son comunes. Cada cuerpo añade una prueba específica sobre sus cometidos.'],
  ['¿De qué constan los exámenes de ITA?', 'Tres ejercicios: un test de 70 preguntas, cinco supuestos teórico-prácticos y uno de inglés que puntúa pero no elimina.'],
  ['¿Dónde se guarda mi progreso?', 'Solo en el navegador que uses. Cada proceso lleva su cuenta. En «Mi avance» puedes descargar una copia.'],
  ['¿Es una web oficial?', 'No. Es un recurso de estudio propio, sin relación con la Administración. La referencia siempre es el BOE.']
];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const RETO = `<section class="reto" aria-labelledby="reto-t">
  <div class="reto-teo"><h2 id="reto-t">Tres preguntas para probarte</h2><div class="reto-habla"><p class="reto-dice" aria-live="polite"></p></div><p class="ir reto-ir"><span>Más preguntas:</span><a href="#/entrenar">Ingenieros</a><a href="#/ita-entrenar">ITA</a><a href="#/test?op=gsi">GSI</a></p></div>
  <div class="reto-mazo"><div class="reto-carta"><p role="status">Barajando preguntas…</p></div></div>
</section>`;
// El reto usa los bancos completos: se descargan solo si te acercas a él.
function alAcercarse(el, fn) {
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; io.disconnect();
    try { await fn(); } catch { $('.reto-carta', el).innerHTML = '<p>No se han podido cargar las preguntas. Comprueba la conexión y recarga la página.</p>'; }
  }, {rootMargin: '300px'}); io.observe(el);
}

export function portada(v, seccion) {
  if (!v.dataset.listo) {
    v.dataset.listo = 1;
    v.innerHTML = portadaHTML({dia: '<section class="dia"><div data-resumen></div><div data-plazos></div></section>', metodo: metodo(), reto: __PUBLICA__ ? '' : RETO, dudas: DUDAS});
    activar(v);
    if (!__PUBLICA__) alAcercarse($('.reto', v), async () => { const [m] = await Promise.all([import('./reto.js'), prepararMates()]); m.reto(v); });
  }
  $('[data-procesos]', v).innerHTML = tarjetas();
  $('[data-resumen]', v).innerHTML = resumenInicio();
  const pl = plazosAbiertos();
  $('[data-plazos]', v).innerHTML = pl.length ? `<h2>Plazos de solicitud</h2><ul class="plazos">${pl.map(p => `<li><span class="pl-f" aria-hidden="true"><b>${+p.hasta.slice(8)}</b>${MESES[+p.hasta.slice(5, 7) - 1]}</span><p><b>${p.t}.</b> <a href="${p.url}" target="_blank" rel="noopener noreferrer">Convocatoria en el BOE</a></p></li>`).join('')}</ul><p class="pl-nota">Son 20 días hábiles contados por nosotros desde la publicación. Confirma la fecha en la sede antes de fiarte.</p>` : '';
  $('.dia', v).classList.toggle('sin-plazos', !pl.length);
  if (seccion) requestAnimationFrame(() => $('#' + seccion, v).scrollIntoView());
}
