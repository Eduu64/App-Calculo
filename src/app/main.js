import '../ui/main.js'; // Laboratorio de cálculo: se engancha a su propio marcado.
import {inicio, oposicion, temario, problemas, progreso} from './vistas.js';
import {entrenar, simulacroVista, teclasEntreno, simEnCurso} from './entrenar.js';
import {fisico} from './fisico.js';
import {pararTodas} from './fisico-anim.js';
import {$, $$, transicion, revelar, ondas} from './ui.js';
import {portada} from './academia/portada.js';
import {itaInicio, itaTemario, itaEntrenar, itaIlimitados, itaSimulacro, itaProgreso, teclasIta, simItaEnCurso} from './academia/ita.js';
import {rutaHTML, ruta} from './academia/guia.js';
import {detalles} from './academia/detalles.js';
import {dotacion} from './academia/dotacion.js';
import {FASES} from './data/oposicion.js';

// La portada de CIPET es la de siempre, más el guía del proceso y la dotación animada.
function cipet(v) {
  inicio(v);
  $('.hero', v).insertAdjacentHTML('afterend', '<div class="extra">' + rutaHTML({guia: 'integral', quien: 'El teniente Integral', pasos: FASES, fuente: 'Datos de la sección «La oposición», con sus fuentes.'}) + '</div>');
  ruta(v, FASES);
  dotacion(v);
}

const VISTAS = {inicio: v => portada(v), metodo: v => portada(v, 'metodo'), faq: v => portada(v, 'faq'), ingenieros: cipet, ita: itaInicio, 'ita-temario': itaTemario, 'ita-entrenar': itaEntrenar, 'ita-ilimitados': itaIlimitados, 'ita-simulacro': itaSimulacro, 'ita-progreso': itaProgreso, oposicion, temario, entrenar, simulacro: simulacroVista, problemas, fisico, progreso, laboratorio: null};
const TITULOS = {inicio: 'Elige tu oposición', metodo: 'Método', faq: 'Preguntas frecuentes', ingenieros: 'Cuerpos de Ingenieros', ita: 'ITA Armada', 'ita-temario': 'Temario ITA', 'ita-entrenar': 'Entrenar ITA', 'ita-ilimitados': 'Ejercicios sin límite de ITA', 'ita-simulacro': 'Simulacro ITA', 'ita-progreso': 'Progreso ITA', oposicion: 'La oposición', temario: 'Temario', entrenar: 'Entrenar', simulacro: 'Simulacro', problemas: 'Problemas resueltos', fisico: 'Preparación física', progreso: 'Mi progreso', laboratorio: 'Laboratorio de cálculo'};
const PORTADA = document.title;
const DESCRIPCIONES = {
  '': $('meta[name="description"]').content,
  ingenieros: 'Cuerpos de Ingenieros de Tierra, Armada y Aire: temario oficial de Matemáticas y Física, preguntas de examen, simulacros y preparación física.',
  ita: 'Ingenieros Técnicos de Arsenales de la Armada: temario de Informática con chuletas, preguntas de exámenes reales, ejercicios sin límite y simulacro.'
};
let actual = null, actualT = null;
// Vistas de contenido donde los bloques aparecen al hacer scroll.
const REVELA = new Set(['ingenieros', 'oposicion', 'temario', 'problemas', 'progreso', 'fisico']);

function leer() {
  const [destino, qs] = location.hash.replace(/^#\/?/, '').split('?');
  const nombre = Object.hasOwn(VISTAS, destino) ? destino : 'inicio';
  return {nombre, params: Object.fromEntries(new URLSearchParams(qs || ''))};
}

function navegar(primera = false) {
  const {nombre, params} = leer();
  const nueva = nombre !== actual || (nombre.endsWith('temario') && (params.t ?? null) !== actualT);
  const anclado = nombre === 'metodo' || nombre === 'faq';
  const cambiar = () => {
    if (nueva) pararTodas();
    const vista = anclado ? 'inicio' : nombre;
    const curso = nombre.startsWith('ita') ? 'ita' : vista === 'inicio' ? '' : 'ingenieros';
    document.body.dataset.curso = curso;
    for (const el of $$('.vista')) el.hidden = el.dataset.view !== vista;
    const v = $(`[data-view="${vista}"]`);
    if (VISTAS[nombre]) VISTAS[nombre](v, params);
    if (REVELA.has(nombre)) {
      $$('.bloque, .cifra, .prueba, .prob, .conv, .reqs li, .linea li, .kpi', v).forEach((e, i) => { e.setAttribute('data-revela', ''); e.style.setProperty('--d', i % 4); });
      revelar(v);
    }
    for (const a of $$('#nav a, .sub a')) {
      const h = a.getAttribute('href'), suyo = a.closest('#nav') && curso && h === `#/${curso}`;
      a.toggleAttribute('aria-current', Boolean(suyo || h === `#/${nombre}`));
    }
    document.title = nombre === 'inicio' ? PORTADA : `${TITULOS[nombre]} | Academia Defensa`;
    $('meta[name="description"]').content = DESCRIPCIONES[curso];
    document.body.dataset.vista = nombre;
  };
  if (primera || !nueva) cambiar(); else transicion(cambiar);
  if (!primera && nueva && !anclado) { scrollTo({top: 0}); $('#contenido').focus({preventScroll: true}); }
  actual = nombre; actualT = nombre.endsWith('temario') ? (params.t ?? null) : null;
  cerrarMenu();
}

const menu = $('#menu-btn');
function cerrarMenu() { menu.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-abierto'); }
menu.onclick = () => {
  const abierto = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!abierto));
  document.body.classList.toggle('menu-abierto', !abierto);
};

addEventListener('hashchange', () => navegar());
addEventListener('beforeunload', e => { if (simEnCurso() || simItaEnCurso()) e.preventDefault(); });
document.addEventListener('keydown', e => {
  if (actual === 'entrenar') teclasEntreno(e, $('[data-view="entrenar"]'));
  if (actual === 'ita-entrenar') teclasIta(e, $('[data-view="ita-entrenar"]'));
});
// Enlace a QUIZES: mismo servidor, puerto 8080. En local apunta al mini PC.
const local = ['', 'localhost', '127.0.0.1'].includes(location.hostname);
$('#quiz').href = `https://${local ? '192.168.1.94' : location.hostname}:8080/`;
ondas();
detalles();
navegar(true);
