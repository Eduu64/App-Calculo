// Arranque: solo la portada, la hoja del temario y el buscador. Cada pantalla se descarga al abrirla.
import {enl, interno, canonico, parametros} from './enlace.js';
import {$, $$, transicion, ondas, vigilarFormulas, prepararMates} from './ui.js';
import {portada} from './academia/portada.js';
import {ficha, temaIta} from './estudio/temas.js';
import {detalles} from './academia/detalles.js';
import {borrado} from './academia/borrado.js';
import {seccionDe, rutaHTML, sigueHTML} from './estudio/secciones.js';

const MODULOS = {repaso: () => import('./estudio/repaso.js'), diario: () => import('./estudio/diario.js'), entreno: () => import('./estudio/entreno.js'), panel: () => import('./estudio/panel.js'), lector: () => import('./estudio/lector.js'), practica: () => import('./estudio/practica.js'), secciones: () => import('./estudio/secciones.js')};
const DE = (modulo, ...ks) => ks.map(([ruta, fn]) => [ruta, [modulo, fn]]);
// Ruta: [módulo, función]. La portada no necesita ninguno.
const VISTAS = {inicio: v => portada(v), metodo: v => portada(v, 'metodo'), faq: v => portada(v, 'faq'), ...Object.fromEntries([
  ...DE('panel', ['a2', 'a2Inicio'], ['estudio', 'temario'], ['hoy', 'hoy'], ['avance', 'avance'], ['test', 'test'], ['errores', 'errores'], ['flash', 'flash'], ['supuestos', 'supuestos'], ['examenes', 'examenes'], ['simulacro-guiado', 'simulacro'], ['biblioteca', 'biblioteca'], ['apuntes', 'apuntes']),
  ...DE('repaso', ['repaso', 'repaso']), ...DE('diario', ['diario', 'diario']), ...DE('lector', ['tema', 'lector']), ...DE('entreno', ['entreno', 'entrenarGsi']), ...DE('secciones', ['estudiar', 'estudiar'], ['practicar', 'practicar'])])};
// La edición pública no incluye estos módulos ni los datos que traen dentro (ver ediciones/publica.json).
if (!__PUBLICA__) {
  Object.assign(MODULOS, {vistas: () => import('./vistas.js'), entrenar: () => import('./entrenar.js'), fisico: () => import('./fisico.js'), ita: () => import('./academia/ita.js'), lab: () => import('../ui/main.js')});
  Object.assign(VISTAS, Object.fromEntries([
    ...DE('vistas', ['ingenieros', 'inicio'], ['oposicion', 'oposicion'], ['temario', 'temario'], ['problemas', 'problemas'], ['progreso', 'progreso']),
    ...DE('entrenar', ['entrenar', 'entrenar'], ['simulacro', 'simulacroVista']), ...DE('fisico', ['fisico', 'fisico']), ...DE('lab', ['laboratorio', '']),
    ...DE('ita', ['ita', 'itaInicio'], ['ita-entrenar', 'itaEntrenar'], ['ita-generador', 'itaGenerador'], ['ita-simulacro', 'itaSimulacro'], ['ita-progreso', 'itaProgreso'])]));
}
const M = {};
async function preparar(nombre) {
  const k = VISTAS[nombre][0]; if (!k || M[k]) return;
  const [m] = await Promise.all([MODULOS[k](), prepararMates(), k === 'panel' || k === 'lector' || k === 'repaso' ? MODULOS.practica().then(x => { M.practica = x; }) : 0]); M[k] = m;
}
// Pantallas que comparten un mismo contenedor.
const GUIADAS = new Set(['a2', 'estudiar', 'practicar', 'estudio', 'tema', 'hoy', 'avance', 'test', 'errores', 'flash', 'supuestos', 'examenes', 'simulacro-guiado', 'biblioteca', 'apuntes', 'entreno', 'repaso', 'diario']);
const CURSO = {itap: 'ita', a2p: 'a2', ing: 'ingenieros', ita: 'ita', a2: 'a2'};
const TITULOS = {estudiar: 'Estudiar', practicar: 'Practicar', inicio: 'Tus temarios', metodo: 'Método', faq: 'Preguntas frecuentes', ingenieros: 'Cuerpos de Ingenieros', ita: 'ITA Armada', 'ita-entrenar': 'Entrenar ITA', 'ita-generador': 'Generador de exámenes', entreno: 'Entrenar', repaso: 'Repaso antes de olvidar', diario: 'Diario de errores', 'ita-simulacro': 'Simulacro ITA', 'ita-progreso': 'Progreso ITA', oposicion: 'La oposición', temario: 'Temario', entrenar: 'Entrenar', simulacro: 'Simulacro', problemas: 'Problemas resueltos', fisico: 'Preparación física', progreso: 'Mi progreso', laboratorio: 'Laboratorio de cálculo', a2: 'GSI', estudio: 'Temario guiado', tema: 'Tema', hoy: 'Mi planning', avance: 'Mi avance', test: 'Preguntas', errores: 'Cuaderno de fallos', flash: 'Tarjetas', supuestos: 'Supuestos prácticos', examenes: 'Exámenes', 'simulacro-guiado': 'Simulacro', biblioteca: 'Biblioteca', apuntes: 'Mis apuntes'};
const PORTADA = document.title;
const DESCRIPCIONES = {
  '': $('meta[name="description"]').content,
  ingenieros: 'Cuerpos de Ingenieros de Tierra, Armada y Aire: temario oficial de Matemáticas y Física, preguntas de examen, simulacros y preparación física.',
  ita: 'Ingenieros Técnicos de Arsenales de la Armada: temario de Informática con chuletas, preguntas de exámenes reales, ejercicios sin límite y simulacro.',
  a2: 'Gestión de Sistemas e Informática del Estado (A2): 58 temas, preguntas explicadas, tarjetas, supuestos y simulacro.'
};
let actual = null, actualT = null, turno = 0;
function leer() {
  // Los apuntes de ITA viven ahora dentro de cada tema: los enlaces antiguos llevan allí.
  const viejo = !__PUBLICA__ && location.hash.match(/^#\/ita-temario(?:\?(.*))?$/);
  if (viejo) { const n = new URLSearchParams(viejo[1] || '').get('t'); history.replaceState(null, '', n === null ? '#/estudio?op=ita' : `#/tema?id=${enl(temaIta(+n))}&v=apuntes`); }
  const nuevo = canonico(location.hash); if (nuevo !== location.hash) history.replaceState(null, '', nuevo);
  const [ruta, qs] = location.hash.replace(/^#\/?/, '').split('?'), destino = interno(ruta);
  const nombre = Object.hasOwn(VISTAS, destino) ? destino : 'inicio';
  return {nombre, params: parametros(qs)};
}

function fallo() {
  $('#fallo')?.remove(); cerrarMenu();
  $('#contenido').insertAdjacentHTML('afterbegin', '<div id="fallo" class="aviso" role="alert"><p><b>No se ha podido abrir esta pantalla.</b> Comprueba la conexión con el servidor y recarga. Tu progreso está guardado.</p><button type="button" class="btn btn-main">Recargar</button></div>');
  $('#fallo button').onclick = () => location.reload(); scrollTo({top: 0});
}
async function navegar(primera = false) {
  const {nombre, params} = leer(), mio = ++turno;
  if (typeof VISTAS[nombre] !== 'function' && !M[VISTAS[nombre][0]]) {
    const lento = setTimeout(() => document.body.classList.add('cargando'), 180);
    try { await preparar(nombre); } catch { if (mio === turno) fallo(); return; } finally { clearTimeout(lento); document.body.classList.remove('cargando'); }
    if (mio !== turno) return;
  }
  $('#fallo')?.remove();
  const guiada = GUIADAS.has(nombre), clave = guiada ? `${params.id || params.op || ''}|${params.v || ''}|${params.s || ''}|${params.t || ''}|${params.x || ''}|${params.e || ''}` : params.t ?? null;
  const nueva = nombre !== actual || ((guiada || nombre.endsWith('temario')) && clave !== actualT);
  const anclado = nombre === 'metodo' || nombre === 'faq';
  const cambiar = () => {
    if (nueva) { M.fisico?.pararTodas(); M.lector?.cerrarLector(); }
    const vista = anclado ? 'inicio' : guiada ? 'estudio' : nombre;
    const curso = guiada ? (nombre === 'a2' ? 'a2' : CURSO[nombre === 'tema' ? ficha(params.id)?.op : params.op] || '') : nombre.startsWith('ita') ? 'ita' : vista === 'inicio' ? '' : 'ingenieros';
    document.body.dataset.curso = curso;
    for (const el of $$('.vista')) el.hidden = el.dataset.view !== vista;
    const v = $(`[data-view="${vista}"]`);
    const V = VISTAS[nombre]; if (typeof V === 'function') V(v); else M[V[0]][V[1]]?.(v, params);
    const opo = {ingenieros: 'ing', ita: 'ita', a2: 'a2'}[curso], sec = opo && seccionDe(opo, nombre);
    for (const a of $$('#nav a, .sub a')) {
      const h = a.getAttribute('href').split('?')[0], enSub = a.closest('.sub');
      a.toggleAttribute('aria-current', enSub ? h === `#/${sec || enl(nombre)}` : Boolean(curso && h === `#/${enl(curso)}` && !['hoy', 'biblioteca', 'apuntes'].includes(nombre)) || h === `#/${enl(nombre)}`);
    }
    // Dentro de un examen o de una clase no se ofrecen salidas.
    const suelta = opo && !params.x && !(nombre === 'examenes' && params.e), ruta = $('#ruta'), sigue = $('#sigue');
    ruta.innerHTML = suelta ? rutaHTML(opo, nombre) : ''; ruta.hidden = !ruta.innerHTML;
    sigue.innerHTML = suelta ? sigueHTML(opo, nombre) : ''; sigue.hidden = !sigue.innerHTML;
    for (const s of $$('.sub')) { const a = $('[aria-current]', s); if (a && s.scrollWidth > s.clientWidth) s.scrollLeft = a.offsetLeft - s.offsetLeft - (s.clientWidth - a.offsetWidth) / 2; }
    document.title = nombre === 'inicio' ? PORTADA : `${TITULOS[nombre]} | Academia Casilla`;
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
addEventListener('beforeunload', e => { if (document.body.dataset.borrando) return; if (M.entrenar?.simEnCurso() || M.ita?.simItaEnCurso()) e.preventDefault(); });
document.addEventListener('keydown', e => {
  if (actual === 'entrenar') M.entrenar.teclasEntreno(e, $('[data-view="entrenar"]'));
});
ondas();
vigilarFormulas();
detalles();
borrado();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// Lo que llega de otro aparato se ve enseguida en las pantallas de resumen. En un test o leyendo un tema no se toca nada.
const RESUMEN = new Set(['inicio', 'a2', 'ita', 'ingenieros', 'hoy', 'avance', 'estudio', 'estudiar', 'practicar', 'examenes', 'repaso', 'diario', 'progreso', 'ita-progreso']);
const refrescar = () => { const v = $('.vista:not([hidden])'); if (RESUMEN.has(actual) && !/[?&][ex]=/.test(location.hash) && !$('dialog[open]') && !v?.querySelector('.tst, .barra-sim') && !v?.contains(document.activeElement?.closest('input,select,textarea'))) { const y = scrollY; navegar(true).then(() => scrollTo({top: y, behavior: 'instant'})); } };
if (__PUBLICA__) navegar(true); else import('./estudio/servidor.js').then(m => m.arrancar(refrescar)).catch(() => {}).then(() => navegar(true));
