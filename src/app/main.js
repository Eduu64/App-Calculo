import '../ui/main.js'; // Laboratorio de cálculo: se engancha a su propio marcado.
import {inicio, oposicion, temario, problemas, progreso} from './vistas.js';
import {entrenar, simulacroVista, teclasEntreno, simEnCurso} from './entrenar.js';
import {fisico} from './fisico.js';
import {pararTodas} from './fisico-anim.js';
import {$, $$, transicion, revelar, ondas} from './ui.js';

const VISTAS = {inicio, oposicion, temario, entrenar, simulacro: simulacroVista, problemas, fisico, progreso, laboratorio: null};
const TITULOS = {inicio: 'Entrenamiento para la oposición', oposicion: 'La oposición', temario: 'Temario', entrenar: 'Entrenar', simulacro: 'Simulacro', problemas: 'Problemas resueltos', fisico: 'Preparación física', progreso: 'Mi progreso', laboratorio: 'Laboratorio de cálculo'};
let actual = null, actualT = null;
// Vistas de contenido donde los bloques aparecen al hacer scroll.
const REVELA = new Set(['inicio', 'oposicion', 'temario', 'problemas', 'progreso', 'fisico']);

function leer() {
  const [ruta, qs] = location.hash.replace(/^#\/?/, '').split('?');
  const nombre = ruta in VISTAS ? ruta : 'inicio';
  return {nombre, params: Object.fromEntries(new URLSearchParams(qs || ''))};
}

function navegar(primera = false) {
  const {nombre, params} = leer();
  const nueva = nombre !== actual || (nombre === 'temario' && (params.t ?? null) !== actualT);
  const cambiar = () => {
    if (nueva) pararTodas();
    for (const el of $$('.vista')) el.hidden = el.dataset.view !== nombre;
    const v = $(`[data-view="${nombre}"]`);
    if (VISTAS[nombre]) VISTAS[nombre](v, params);
    if (REVELA.has(nombre)) {
      $$('.bloque, .cifra, .prueba, .prob, .conv, .reqs li, .linea li, .kpi', v).forEach((e, i) => { e.setAttribute('data-revela', ''); e.style.setProperty('--d', i % 4); });
      revelar(v);
    }
    for (const a of $$('#nav a')) a.toggleAttribute('aria-current', a.getAttribute('href') === `#/${nombre}`);
    document.title = `CIPET · ${TITULOS[nombre]}`;
    document.body.dataset.vista = nombre;
  };
  if (primera || !nueva) cambiar(); else transicion(cambiar);
  if (!primera && nueva) { scrollTo({top: 0}); $('#contenido').focus({preventScroll: true}); }
  actual = nombre; actualT = nombre === 'temario' ? (params.t ?? null) : null;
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
addEventListener('beforeunload', e => { if (simEnCurso()) e.preventDefault(); });
document.addEventListener('keydown', e => { if (actual === 'entrenar') teclasEntreno(e, $('[data-view="entrenar"]')); });
ondas();
navegar(true);
