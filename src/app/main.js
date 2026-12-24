import '../ui/main.js'; // Laboratorio de cálculo: se engancha a su propio marcado.
import {inicio, oposicion, temario, problemas, progreso} from './vistas.js';
import {entrenar, simulacroVista, teclasEntreno, simEnCurso} from './entrenar.js';
import {fisico} from './fisico.js';
import {pararTodas} from './fisico-anim.js';
import {$, $$, transicion, revelar, ondas, vigilarFormulas} from './ui.js';
import {portada} from './academia/portada.js';
import {lector, cerrarLector} from './estudio/lector.js';
import * as panel from './estudio/panel.js';
import {simulacroEnCurso} from './estudio/practica.js';
import {ficha} from './estudio/temas.js';

// El curso de ITA lleva su banco dentro (casi 1 MB): se descarga al entrar en él.
let ITA = null;
const ita = k => async (v, p) => { if (!ITA) { v.innerHTML = '<p class="lx-carga" role="status">Abriendo ITA…</p>'; ITA = await import('./academia/ita.js'); } if (!v.hidden) ITA[k](v, p); if (k === 'itaInicio' && !v.querySelector('.avisos-plazo')) $('.mar', v)?.insertAdjacentHTML('afterend', `<div class="avisos-plazo">${panel.avisoPlazo('ita')}</div>`); if (k === 'itaInicio' && !v.hidden) aparecer(v); };
import {rutaHTML, ruta} from './academia/guia.js';
import {detalles} from './academia/detalles.js';
import {borrado} from './academia/borrado.js';
import {dotacion} from './academia/dotacion.js';
import {FASES} from './data/oposicion.js';

// La portada de CIPET es la de siempre, más el guía del proceso y la dotación animada.
function cipet(v) {
  inicio(v);
  $('.hero', v).insertAdjacentHTML('afterend', '<div class="extra">' + rutaHTML({guia: 'integral', quien: 'El teniente Integral', pasos: FASES, fuente: 'Datos de la sección «La oposición», con sus fuentes.'}) + '</div>');
  ruta(v, FASES);
  dotacion(v);
}

const VISTAS = {inicio: v => portada(v), metodo: v => portada(v, 'metodo'), faq: v => portada(v, 'faq'), ingenieros: cipet, ita: ita('itaInicio'), 'ita-temario': ita('itaTemario'), 'ita-entrenar': ita('itaEntrenar'), 'ita-ilimitados': ita('itaIlimitados'), 'ita-simulacro': ita('itaSimulacro'), 'ita-progreso': ita('itaProgreso'), oposicion, temario, entrenar, simulacro: simulacroVista, problemas, fisico, progreso, laboratorio: null,
  a2: panel.a2Inicio, estudio: panel.temario, tema: lector, hoy: panel.hoy, avance: panel.avance, test: panel.test, flash: panel.flash, supuestos: panel.supuestos, 'simulacro-guiado': panel.simulacro, biblioteca: panel.biblioteca, apuntes: panel.apuntes};
// Pantallas que comparten un mismo contenedor.
const GUIADAS = new Set(['a2', 'estudio', 'tema', 'hoy', 'avance', 'test', 'flash', 'supuestos', 'simulacro-guiado', 'biblioteca', 'apuntes']);
const CURSO = {ing: 'ingenieros', ita: 'ita', a2: 'a2'};
const TITULOS = {inicio: 'Elige tu oposición', metodo: 'Método', faq: 'Preguntas frecuentes', ingenieros: 'Cuerpos de Ingenieros', ita: 'ITA Armada', 'ita-temario': 'Temario ITA', 'ita-entrenar': 'Entrenar ITA', 'ita-ilimitados': 'Ejercicios sin límite de ITA', 'ita-simulacro': 'Simulacro ITA', 'ita-progreso': 'Progreso ITA', oposicion: 'La oposición', temario: 'Temario', entrenar: 'Entrenar', simulacro: 'Simulacro', problemas: 'Problemas resueltos', fisico: 'Preparación física', progreso: 'Mi progreso', laboratorio: 'Laboratorio de cálculo', a2: 'A2 AGE', estudio: 'Temario guiado', tema: 'Tema', hoy: 'Qué estudio hoy', avance: 'Mi avance', test: 'Preguntas', flash: 'Tarjetas', supuestos: 'Supuestos prácticos', 'simulacro-guiado': 'Simulacro', biblioteca: 'Biblioteca', apuntes: 'Mis apuntes'};
const PORTADA = document.title;
const DESCRIPCIONES = {
  '': $('meta[name="description"]').content,
  ingenieros: 'Cuerpos de Ingenieros de Tierra, Armada y Aire: temario oficial de Matemáticas y Física, preguntas de examen, simulacros y preparación física.',
  ita: 'Ingenieros Técnicos de Arsenales de la Armada: temario de Informática con chuletas, preguntas de exámenes reales, ejercicios sin límite y simulacro.',
  a2: 'Gestión de Sistemas e Informática del Estado (A2): 58 temas, preguntas explicadas, tarjetas, supuestos y simulacro.'
};
let actual = null, actualT = null;
// Vistas de contenido donde los bloques aparecen al hacer scroll.
const REVELA = new Set(['ingenieros', 'oposicion', 'temario', 'problemas', 'progreso', 'fisico', 'a2', 'ita']);

// Los bloques aparecen al bajar, escalonados. Solo los que ya están en la pantalla recién pintada.
function aparecer(v) {
  $$('.bloque, .cifra, .prueba, .prob, .conv, .reqs li, .linea li, .kpi, .sig li, .acc a, .bq, .cae li', v).forEach((e, i) => { e.setAttribute('data-revela', ''); e.style.setProperty('--d', i % 4); });
  revelar(v);
}

function leer() {
  const [destino, qs] = location.hash.replace(/^#\/?/, '').split('?');
  const nombre = Object.hasOwn(VISTAS, destino) ? destino : 'inicio';
  return {nombre, params: Object.fromEntries(new URLSearchParams(qs || ''))};
}

function navegar(primera = false) {
  const {nombre, params} = leer();
  const guiada = GUIADAS.has(nombre), clave = guiada ? `${params.id || params.op || ''}|${params.v || ''}|${params.s || ''}` : params.t ?? null;
  const nueva = nombre !== actual || ((guiada || nombre.endsWith('temario')) && clave !== actualT);
  const anclado = nombre === 'metodo' || nombre === 'faq';
  const cambiar = () => {
    if (nueva) { pararTodas(); cerrarLector(); }
    const vista = anclado ? 'inicio' : guiada ? 'estudio' : nombre;
    const curso = guiada ? (nombre === 'a2' ? 'a2' : CURSO[nombre === 'tema' ? ficha(params.id)?.op : params.op] || '') : nombre.startsWith('ita') ? 'ita' : vista === 'inicio' ? '' : 'ingenieros';
    document.body.dataset.curso = curso;
    for (const el of $$('.vista')) el.hidden = el.dataset.view !== vista;
    const v = $(`[data-view="${vista}"]`);
    if (VISTAS[nombre]) VISTAS[nombre](v, params);
    if (REVELA.has(nombre)) {
      aparecer(v);
    }
    for (const a of $$('#nav a, .sub a')) {
      const h = a.getAttribute('href'), suyo = a.closest('#nav') && curso && h === `#/${curso}` && !['hoy', 'biblioteca', 'apuntes'].includes(nombre);
      a.toggleAttribute('aria-current', Boolean(suyo || h.split('?')[0] === `#/${nombre}` && (!h.includes('?') || h.includes(`op=${params.op}`)) || (nombre === 'tema' && a.closest('.sub') && h.startsWith('#/estudio'))));
    }
    document.title = nombre === 'inicio' ? PORTADA : `${TITULOS[nombre]} | Academia Oposiciones`;
    $('meta[name="description"]').content = DESCRIPCIONES[curso];
    document.body.dataset.vista = nombre;
  };
  if (primera || !nueva) cambiar(); else transicion(cambiar);
  if (!primera && nueva && !anclado) { scrollTo({top: 0}); $('#contenido').focus({preventScroll: true}); }
  actual = nombre; actualT = guiada || nombre.endsWith('temario') ? clave : null;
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
addEventListener('beforeunload', e => { if (document.body.dataset.borrando) return; if (simEnCurso() || ITA?.simItaEnCurso() || simulacroEnCurso()) e.preventDefault(); });
document.addEventListener('keydown', e => {
  if (actual === 'entrenar') teclasEntreno(e, $('[data-view="entrenar"]'));
  if (actual === 'ita-entrenar') ITA?.teclasIta(e, $('[data-view="ita-entrenar"]'));
});
// Enlace a QUIZES: mismo servidor, puerto 8080. En local apunta al mini PC.
const local = ['', 'localhost', '127.0.0.1'].includes(location.hostname);
$('#quiz').href = `https://${local ? '192.168.1.94' : location.hostname}:8080/`;
ondas();
vigilarFormulas();
detalles();
borrado();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
navegar(true);
