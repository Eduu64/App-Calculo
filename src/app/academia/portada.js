// Portada de la academia: elegir oposición, tu día, cómo se prepara un tema, preguntas, método y dudas.
import {retoHTML, reto} from './reto.js';
import {personaje} from '../arte.js';
import {$, $$, esc, mates, revelar, reducido} from '../ui.js';
import {CIFRAS, FICHAS, OPS} from '../estudio/temas.js';
import {resumenInicio, plazosAbiertos, avanceTarjeta} from '../estudio/panel.js';
import {oficiales, situ, contar, corto, SITU} from '../estudio/piezas.js';
import {generate, topics} from '../../generators/index.js';
import {trayectoria, contadores} from './fx.js';
import {movimiento} from './movimiento.js';
import {escenaIngenieros} from './escenas.js';

// Ilustración de A2: un edificio público y una red de nodos.
const NODOS = [[60, 70], [180, 130], [300, 60], [430, 120], [540, 60], [90, 200], [520, 190]];
const escenaA2 = () => `<svg class="escena" viewBox="0 0 600 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="600" height="480" fill="#232a63"/><g stroke="#7d8bf0" stroke-width="2" fill="none" opacity=".6"><path class="red-a2" pathLength="1" d="M60 70L180 130L300 60L430 120L540 60M180 130L300 190L430 120M60 70L90 200L180 130M540 60L520 190L430 120"/></g><g class="nodos-a2" fill="#aeb8ff">${NODOS.map(([x, y], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="9"/>`).join('')}</g><g fill="#e8ebff"><path d="M150 250L300 175L450 250Z"/><rect x="150" y="258" width="300" height="16"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${170 + i * 58}" y="280" width="28" height="110"/>`).join('')}<rect x="140" y="394" width="320" height="18"/></g></svg>`;

const PANELES = [
  ['ingenieros', 'ing', '<img class="escena" src="fotos/ingenieros.webp" srcset="fotos/ingenieros-760.webp 760w, fotos/ingenieros.webp 1270w" sizes="(max-width:45rem) 100vw, 62vw" alt="Antenas y radar sobre un monte" width="1270" height="950" fetchpriority="high" data-respaldo>', 'Ingenieros', 'Tierra, Armada y Aire', 'Matemáticas, Física e Inglés'],
  ['ita', 'ita', '<img class="escena" src="fotos/l61.webp" srcset="fotos/l61-900.webp 900w, fotos/l61.webp 1600w" sizes="(max-width:45rem) 100vw, 70vw" alt="El buque Juan Carlos I navegando" width="1600" height="1067" fetchpriority="high">', 'ITA Armada', 'Ingenieros Técnicos de Arsenales', 'Informática, supuestos e Inglés'],
  ['a2', 'a2', escenaA2(), 'A2 AGE', 'Gestión de Sistemas e Informática', '58 temas, test y supuesto']
];
const FASES = [
  ['Planifica', 'Mira qué pide tu convocatoria y qué temas caen más. Empieza por ahí.'],
  ['Domina el temario', 'Teoría, chuletas, fórmulas y problemas resueltos, tema a tema.'],
  ['Ensaya el examen', 'Simulacros con el reloj y la penalización de cada oposición.'],
  ['Ve a por la plaza', 'Repasa tus fallos hasta que dejen de serlo.']
];
const DENTRO = [
  ['Temario completo', 'Los programas oficiales de las tres oposiciones, tema a tema, con su chuleta y su test.', '#/temario', '#/ita-temario', '#/estudio?op=a2'],
  ['Práctica sin límite', 'Ejercicios con números nuevos en Ingenieros e ITA, y tarjetas de memoria en A2.', '#/laboratorio', '#/ita-ilimitados', '#/flash?op=a2'],
  ['Simulacros', 'Con el reloj en marcha y la penalización de cada oposición.', '#/simulacro', '#/ita-simulacro', '#/simulacro-guiado?op=a2'],
  ['Tu progreso', 'Una casilla por tema oficial. Cambian según lees, practicas y aciertas.', '#/progreso', '#/ita-progreso', '#/avance?op=a2']
];
// Los valores con los que arranca cada simulacro de la app.
const SIMULACROS = [
  ['ing', 'Ingenieros', 40, 48, 'un tercio'],
  ['ita', 'ITA Armada', 70, 90, 'un cuarto'],
  ['a2', 'A2 AGE', 100, 100, 'un tercio']
];
const DUDAS = [
  ['¿Cuánto resta cada fallo?', 'En Ingenieros, un tercio en Matemáticas y Física; en Inglés no restan. En ITA, un cuarto en el primer ejercicio y en el de inglés. En A2, un tercio.'],
  ['¿El examen de Ingenieros es igual en Tierra, Armada y Aire?', 'Matemáticas, Física, Inglés y las pruebas físicas son comunes. Cada cuerpo añade una prueba específica sobre sus cometidos.'],
  ['¿De qué constan los exámenes de ITA?', 'Tres ejercicios: un test de 70 preguntas, cinco supuestos teórico-prácticos y uno de inglés que puntúa pero no elimina.'],
  ['¿Dónde se guarda mi progreso?', 'Solo en el navegador que uses. Cada oposición lleva su cuenta. En «Mi avance» puedes descargar una copia.'],
  ['¿Es una web oficial?', 'No. Es un recurso de estudio propio, sin relación con la Administración. La referencia siempre es el BOE.']
];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const suma = k => FICHAS.reduce((s, f) => s + (f[k] || 0), 0);
const cifra = (n, t) => `<p data-revela><b data-cuenta="${n}">${n}</b><span>${t}</span></p>`;
const enlaces = ([, , c, i, a]) => `<p class="ir"><a href="${c}">En Ingenieros</a><a href="${i}">En ITA</a><a href="${a}">En A2</a></p>`;

// ---------- Escenas de «Así se prepara un tema»: todas salen del contenido real de la app ----------
const indice = () => `<div class="es-indice" aria-hidden="true">${['ing', 'ita', 'a2'].map(o => `<div class="es-col"><p>${OPS[o].n}</p><div class="es-vent"><ul>${oficiales(o).flatMap(b => b.temas).slice(0, 26).map(t => `<li><span>${t.n}</span>${esc(corto(t))}</li>`).join('')}</ul></div></div>`).join('')}</div>`;
const taller = () => '<div class="es-taller"><div class="es-mazo"></div><button type="button" class="btn btn-claro" data-otro-ej>Cambiar los números</button></div>';
const examen = () => `<div class="es-examen">${SIMULACROS.map(([o, n, q, min, resta]) => `<div class="es-ex ex-${o}"><p class="es-ex-n">${n}</p>
  <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="es-pista" cx="60" cy="60" r="52"/><circle class="es-arco" cx="60" cy="60" r="52" pathLength="1"/><path class="es-aguja" d="M60 60V20"/><circle cx="60" cy="60" r="4.5"/></svg>
  <p class="es-ex-d"><b>${q}</b> preguntas</p><p class="es-ex-d"><b>${min}</b> minutos</p><p class="es-ex-r">Cada fallo resta ${resta}</p></div>`).join('')}</div>`;
const casillas = () => {
  const todos = [];
  const filas = ['ing', 'ita', 'a2'].map(o => {
    const ts = oficiales(o).flatMap(b => b.temas); todos.push(...ts);
    return `<div class="es-op"><p><b>${OPS[o].n}</b><span>${avanceTarjeta(o).pct}\u00a0%</span></p><div class="es-cas">${ts.map((t, i) => `<i class="s-${situ(t)}" style="--i:${i}"></i>`).join('')}</div></div>`;
  }).join('');
  const n = contar(todos);
  return `${filas}<p class="es-ley">${['dominado', 'repaso', 'iniciado', 'pendiente'].map(k => `<span class="ley s-${k}">${SITU[k][0]} <b>${n[k]}</b></span>`).join('')}</p>`;
};
const ESCENAS = [indice, taller, examen, () => '<div class="es-casillas" data-casillas></div>'];

// Tres ejercicios del laboratorio, generados en el momento.
function ponerEjercicios(v) {
  const caja = $('.es-mazo', v);
  caja.innerHTML = [5, 0, 10].map((tema, i) => {
    let e = null;
    for (let k = 0; k < 12; k++) { e = generate(Math.floor(Math.random() * 1e9), 3, tema); if (e.prompt && e.prompt.length < 90) break; }
    return `<article class="es-ej" style="--i:${i}"><p class="es-ej-t">${esc(topics[tema].name)}</p><p>${e.texto || 'Resuelve:'}</p><div>$$${e.prompt}$$</div></article>`;
  }).join('');
  mates(caja);
}

export function portada(v, seccion) {
  if (!v.dataset.listo) {
    v.dataset.listo = 1;
    v.innerHTML = `
    <section class="ap" data-p>
      <div class="ap-txt"><h1><span class="ap-l"><span>Academia</span></span> <span class="ap-l"><span>Oposiciones</span></span></h1>
        <p>Tu espacio personal de preparación y entrenamiento.</p></div>
      <div class="ap-paneles">
        ${PANELES.map(([k, o, imagen, n, cuerpo, que], i) => `
        <a class="oferta p-${k}" href="#/${k}" style="--i:${i}"><span class="oferta-img">${imagen}</span>
          <span class="oferta-txt"><span class="oferta-n">${n}</span><span class="oferta-c">${cuerpo}</span><span class="oferta-q">${que}</span><span class="oferta-av" data-av="${o}"></span><span class="btn btn-main">Estudiar ${n}</span></span></a>`).join('')}
      </div>
    </section>

    <section class="dia env"><div data-resumen></div><div data-plazos></div></section>

    <section class="manifiesto env">
      <div class="teo-pj" data-p>${personaje('teo')}</div>
      <div><h2 class="sr">Aquí estudias por tu cuenta</h2>
      <p class="frase" data-palabras>No hay clases ni horarios. Tienes el temario, las preguntas de los exámenes y ejercicios que cambian de números cada vez, para entrenar sin que se acaben.</p></div>
    </section>
    <section class="cuentas env" aria-label="Lo que hay dentro">
      ${cifra(FICHAS.length, 'temas con clase guiada')}${cifra(suma('nt'), 'preguntas de test en los temas')}${cifra(CIFRAS.ita.preguntas, 'de ellas, reales de exámenes de ITA')}${cifra(suma('nf'), 'tarjetas para memorizar')}</section>

    <section class="fijos" data-fijo="${DENTRO.length}" aria-labelledby="fijos-t">
      <div class="fijos-marco env">
        <div class="fijos-cab"><h2 id="fijos-t">Así se prepara un tema</h2>
          <ol class="fijos-pasos">${DENTRO.map(([t], i) => `<li><button type="button" data-ir-paso="${i}">${t}</button></li>`).join('')}</ol></div>
        ${DENTRO.map((d, i) => `<article class="fijo f-${i}${i ? '' : ' activo'}" data-paso="${i}"><div class="fijo-txt"><h3>${d[0]}</h3><p>${d[1]}</p>${enlaces(d)}</div><div class="fijo-esc">${ESCENAS[i]()}</div></article>`).join('')}
      </div>
    </section>

    <div class="env">${retoHTML}</div>

    <section class="noche trayecto" id="metodo" tabindex="-1" data-p><div class="env">
      <h2 data-revela="linea"><span>De la convocatoria a la plaza</span></h2>
      <svg viewBox="0 0 1000 300" role="img" aria-label="Un disparo traza una parábola que pasa por los cuatro pasos, de la convocatoria a tu plaza">
        <g class="curvas-fondo">${[0, 1, 2].map(i => `<path d="M${-20 + i * 30} ${150 + i * 34} C 220 ${90 + i * 40} 380 ${210 + i * 22} 620 ${150 + i * 30} S 900 ${120 + i * 34} 1020 ${160 + i * 30}"/>`).join('')}</g>
        <path class="colina" d="M720 262 C 780 262 820 152 875 152 C 930 152 960 262 1010 262 Z"/>
        <g class="cota-lineas">${[0, 1].map(i => `<path d="M${800 + i * 22} ${230 - i * 34} Q 875 ${196 - i * 34} ${950 - i * 22} ${230 - i * 34}"/>`).join('')}</g>
        <path class="suelo" d="M0 262 H1000"/>
        <path class="conector" d="M125 191 V300"/><path class="conector" d="M375 45 V300"/><path class="conector" d="M625 39 V300"/><path class="conector" d="M875 262 V300"/>
        <g class="pieza" transform="translate(44 246)"><rect x="-4" y="-7" width="50" height="14" rx="5" transform="rotate(-43.9)"/><circle r="18"/><circle r="6" class="eje"/></g>
        <path class="guiado" d="M77.1 214.1 Q476.1 -170 875 150"/><path class="arco" d="M77.1 214.1 Q476.1 -170 875 150"/>
        <g class="diana" transform="translate(875 152)"><circle class="onda1" r="14"/><circle class="onda2" r="14"/><path d="M0 0 V-56"/><path class="tela" d="M0 -56 L44 -45 L0 -34 Z"/></g>
        <text class="rotulo-plaza" x="875" y="236" text-anchor="middle">Tu plaza</text>
        ${[[125, 171], [375, 25], [625, 19]].map(([x, y], i) => `<g class="paso-p" data-x="${x}" transform="translate(${x} ${y})"><circle class="pulso" r="17"/><circle r="17"/><text y="7" text-anchor="middle">${i + 1}</text></g>`).join('')}
        <g class="bala"><circle r="9"/></g>
      </svg>
      <ol class="fases">${FASES.map(([t, d], i) => `<li data-x="${[125, 375, 625, 875][i]}"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    </div></section>

    <section class="faq env" id="faq" tabindex="-1"><h2 data-revela="linea"><span>Preguntas frecuentes</span></h2>
      <div class="dudas">${DUDAS.map(([p, r]) => `<details data-revela name="dudas"><summary>${p}</summary><p>${r}</p></details>`).join('')}</div></section>

    <section class="remate" data-p><div class="env"><div class="remate-pj">${personaje('teo', 'firme')}</div>
      <div><h2 data-revela="linea"><span>Hoy también se estudia</span></h2><p>Veinte preguntas al día valen más que un atracón el último mes.</p>
      <div class="cta"><a class="btn btn-tinta" href="#/entrenar">Entrenar Ingenieros</a><a class="btn btn-tinta" href="#/ita-entrenar">Entrenar ITA</a><a class="btn btn-tinta" href="#/test?op=a2">Entrenar A2</a></div></div></div></section>`;
    reto(v);
    // Si la foto no está (no va en el repositorio), vuelve la ilustración propia.
    $('[data-respaldo]', v)?.addEventListener('error', e => e.target.replaceWith(Object.assign(document.createElement('div'), {innerHTML: escenaIngenieros()}).firstElementChild), {once: true});
    ponerEjercicios(v);
    $('[data-otro-ej]', v).onclick = () => ponerEjercicios(v);
    for (const g of [$$('.cuentas p', v), $$('.dudas details', v)]) g.forEach((e, i) => e.style.setProperty('--d', i));
    contadores(v);
    puntero($('.ap', v));
  }
  $('[data-resumen]', v).innerHTML = resumenInicio();
  const pl = plazosAbiertos();
  $('[data-plazos]', v).innerHTML = pl.length ? `<h2>Plazos de solicitud</h2><ul class="plazos">${pl.map(p => `<li><span class="pl-f" aria-hidden="true"><b>${+p.hasta.slice(8)}</b>${MESES[+p.hasta.slice(5, 7) - 1]}</span><p><b>${p.t}.</b> <a href="${p.url}" target="_blank" rel="noopener noreferrer">Convocatoria en el BOE</a></p></li>`).join('')}</ul><p class="pl-nota">Son 20 días hábiles contados por nosotros desde la publicación. Confirma la fecha en la sede antes de fiarte.</p>` : '';
  $('.dia', v).classList.toggle('sin-plazos', !pl.length);
  for (const [, o] of PANELES) { const a = avanceTarjeta(o); $(`[data-av=${o}]`, v).textContent = `${a.listos} temas guiados. Llevas un ${a.pct}\u00a0%.`; }
  $('[data-casillas]', v).innerHTML = casillas();
  trayectoria(v);
  revelar(v);
  requestAnimationFrame(() => { movimiento(v); if (seccion) $('#' + seccion, v).scrollIntoView(); });
}

// Las fotos del hero siguen un poco al puntero, solo con ratón.
function puntero(caja) {
  if (reducido() || !matchMedia('(hover:hover)').matches) return;
  caja.addEventListener('pointermove', e => {
    const r = caja.getBoundingClientRect();
    caja.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    caja.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  }, {passive: true});
}
