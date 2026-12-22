// Portada de la academia: elegir oposición, método, muestra de preguntas y dudas.
import {BANCO} from '../banco.js';
import {retoHTML, reto} from './reto.js';
import {personaje} from '../arte.js';
import {$} from '../ui.js';
import {CIFRAS, FICHAS} from '../estudio/temas.js';
import {resumenInicio, avisoPlazo, avanceTarjeta} from '../estudio/panel.js';
import {chispas, trayectoria, contadores} from './fx.js';
import {escenaIngenieros} from './escenas.js';

// Ilustración de A2: un edificio público y una red de nodos.
const escenaA2 = () => `<svg class="escena" viewBox="0 0 600 480" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="600" height="480" fill="#232a63"/><g stroke="#7d8bf0" stroke-width="2" fill="none" opacity=".6"><path d="M60 70L180 130L300 60L430 120L540 60M180 130L300 190L430 120M60 70L90 200L180 130M540 60L520 190L430 120"/></g><g fill="#aeb8ff">${[[60, 70], [180, 130], [300, 60], [430, 120], [540, 60], [90, 200], [520, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g><g fill="#e8ebff"><path d="M150 250L300 175L450 250Z"/><rect x="150" y="258" width="300" height="16"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${170 + i * 58}" y="280" width="28" height="110"/>`).join('')}<rect x="140" y="394" width="320" height="18"/></g></svg>`;

const FASES = [
  ['Planifica', 'Mira qué pide tu convocatoria y qué temas caen más. Empieza por ahí.'],
  ['Domina el temario', 'Teoría, chuletas, fórmulas y problemas resueltos, tema a tema.'],
  ['Ensaya el examen', 'Simulacros con el reloj y la penalización de cada oposición.'],
  ['Ve a por la plaza', 'Repasa tus fallos hasta que dejen de serlo.']
];
const DENTRO = [
  ['Temario completo', 'Los programas oficiales de las tres oposiciones, tema a tema.', '#/temario', '#/ita-temario', '#/estudio?op=a2'],
  ['Preguntas de examen', 'Corrección al momento y repaso de lo que fallas.', '#/entrenar', '#/ita-entrenar', '#/test?op=a2'],
  ['Práctica sin límite', 'Ejercicios con números nuevos en Ingenieros e ITA, y tarjetas de memoria en A2.', '#/laboratorio', '#/ita-ilimitados', '#/flash?op=a2'],
  ['Simulacros', 'Con tiempo y nota como en el examen real.', '#/simulacro', '#/ita-simulacro', '#/simulacro-guiado?op=a2'],
  ['Tu progreso', 'Acierto por tema y puntos débiles, guardado en tu equipo.', '#/progreso', '#/ita-progreso', '#/avance?op=a2']
];
const ICONOS = [
  ['#dfecdf', '#295e52', '<path d="M16 8Q10 4 3 6V25Q10 23 16 27Q22 23 29 25V6Q22 4 16 8V27"/><path class="accent " pathLength="1" d="M8 11L12 12M8 16L12 17M21 6V16L24 14L26 16V6"/>'],
  ['#e0ecfa', '#205780', '<path d="M10 6H7Q5 6 5 9V26Q5 29 8 29H24Q27 29 27 26V9Q27 6 24 6H22M11 4Q11 3 13 3H19Q21 3 21 5V8H11Z"/><path class="accent " pathLength="1" d="M10 18L14 22L22 14"/>'],
  ['#e1efef', '#146263', '<path d="M16 16C13 12 11 9 8 9A7 7 0 0 0 8 23C11 23 13 20 16 16S21 9 24 9A7 7 0 0 1 24 23C21 23 19 20 16 16"/><path class="accent " pathLength="1" d="M8 23C11 23 13 20 16 16S21 9 24 9"/>'],
  ['#f9ecd4', '#735125', '<path d="M27 18A11 11 0 1 1 5 18A11 11 0 1 1 27 18M16 7V3M12 3H20M24 10L27 7"/><path class="accent needle" pathLength="1" d="M16 11V18L20 20"/>'],
  ['#efe6f3', '#63457d', '<path d="M4 4V28H29M10 23V19M17 23V15M24 23V12"/><path class="accent " pathLength="1" d="M8 14L13 10L17 12L26 4M20 4H26V10"/>'],
];
const DUDAS = [
  ['¿Cuánto resta cada fallo?', 'En Ingenieros, un tercio en Matemáticas y Física; en Inglés no restan. En ITA, un cuarto en el primer ejercicio y en el de inglés. En A2, un tercio.'],
  ['¿El examen de Ingenieros es igual en Tierra, Armada y Aire?', 'Matemáticas, Física, Inglés y las pruebas físicas son comunes. Cada cuerpo añade una prueba específica sobre sus cometidos.'],
  ['¿De qué constan los exámenes de ITA?', 'Tres ejercicios: un test de 70 preguntas, cinco supuestos teórico-prácticos y uno de inglés que puntúa pero no elimina.'],
  ['¿Dónde se guarda mi progreso?', 'Solo en el navegador que uses. Cada oposición lleva su cuenta. En «Mi avance» puedes descargar una copia.'],
  ['¿Es una web oficial?', 'No. Es un recurso de estudio propio, sin relación con la Administración. La referencia siempre es el BOE.']
];

export function portada(v, seccion) {
  if (!v.dataset.listo) {
    v.dataset.listo = 1;
    v.innerHTML = `
    <section class="apertura">
      <div class="ap-txt"><h1>Academia Oposiciones</h1>
        <p>Tu espacio personal de preparación y entrenamiento.</p></div>
      <div data-resumen></div>
      <div class="puertas">
        ${[['ingenieros', '<img class="escena" src="fotos/ingenieros.webp" alt="Antenas y radar sobre un monte" width="1270" height="950" fetchpriority="high" data-respaldo>', 'Ingenieros', 'Cuerpos de Ingenieros de Tierra, Armada y Aire', 'Matemáticas, Física e Inglés'],
           ['ita', '<img class="escena" src="fotos/l61.jpg" alt="El buque Juan Carlos I navegando" width="1920" height="1280" fetchpriority="high">', 'ITA Armada', 'Ingenieros Técnicos de Arsenales', 'Informática, supuestos e Inglés'],
           ['a2', escenaA2(), 'A2 AGE', 'Gestión de Sistemas e Informática', '58 temas, test y supuesto']].map(([k, imagen, n, cuerpo, que]) => `
        <a class="puerta p-${k}" href="#/${k}">${imagen}
          <span class="p-txt"><span class="p-nombre">${n}</span><span>${cuerpo}</span><span class="p-que">${que}</span><span class="p-av" data-av="${k}"></span><span class="btn btn-main">Estudiar ${n}</span></span></a>`).join('')}
      </div>
    </section>
    <section class="teo"><div class="teo-pj">${personaje('teo')}</div>
      <div class="bocadillo"><h2>Aquí estudias por tu cuenta</h2><p>Soy Teo. No hay clases ni horarios: tienes el temario, las preguntas de exámenes y ejercicios que se generan solos, con números nuevos cada vez, para entrenar sin que se acaben.</p>
      <ol class="tres"><li><b>Lee</b> el tema y su chuleta.</li><li><b>Practica</b> con preguntas reales.</li><li><b>Repite</b> con ejercicios ilimitados.</li></ol></div></section>
    <section class="numeros" aria-label="Lo que hay dentro">
      <p><b data-cuenta="30">30</b> temas oficiales de Ingenieros</p><p><b data-cuenta="${BANCO.length}">${BANCO.length}</b> preguntas de Ingenieros</p>
      <p><b data-cuenta="${CIFRAS.ita.temas}">${CIFRAS.ita.temas}</b> temas de ITA</p><p><b data-cuenta="${CIFRAS.ita.preguntas}">${CIFRAS.ita.preguntas}</b> preguntas reales de ITA</p><p><b data-cuenta="${FICHAS.length}">${FICHAS.length}</b> temas guiados con test</p></section>

    <section class="bloque trayecto" id="metodo" tabindex="-1">
      <h2>De la convocatoria a la plaza</h2>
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
        <g class="paso-p" data-x="125" transform="translate(125 171)"><circle class="pulso" r="17"/><circle r="17"/><text y="7" text-anchor="middle">1</text></g><g class="paso-p" data-x="375" transform="translate(375 25)"><circle class="pulso" r="17"/><circle r="17"/><text y="7" text-anchor="middle">2</text></g><g class="paso-p" data-x="625" transform="translate(625 19)"><circle class="pulso" r="17"/><circle r="17"/><text y="7" text-anchor="middle">3</text></g>
        <g class="bala"><circle r="9"/></g>
      </svg>
      <ol class="fases">${FASES.map(([t, d], i) => `<li data-x="${[125, 375, 625, 875][i]}"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    </section>

    <section class="bloque"><h2>Lo que tienes dentro</h2>
      <div class="dentro">${DENTRO.map(([t, d, c, i, a], n) => `<article><span class="ico-rec" style="--shade:${ICONOS[n][0]};--pen:${ICONOS[n][1]}"><svg viewBox="0 0 32 32" aria-hidden="true">${ICONOS[n][2]}</svg></span><h3>${t}</h3><p>${d}</p><p class="ir"><a href="${c}">En Ingenieros</a><a href="${i}">En ITA</a><a href="${a}">En A2</a></p></article>`).join('')}</div></section>

    ${retoHTML}

    <section class="bloque" id="faq" tabindex="-1"><h2>Preguntas frecuentes</h2>
      <div class="dudas">${DUDAS.map(([p, r]) => `<details><summary>${p}</summary><p>${r}</p></details>`).join('')}</div></section>

    <section class="bloque cierre"><div>${personaje('teo', 'firme')}</div><div><h2>Hoy también se estudia</h2><p>Veinte preguntas al día valen más que un atracón el último mes.</p><div class="cta"><a class="btn btn-main" href="#/entrenar">Entrenar Ingenieros</a><a class="btn btn-claro" href="#/ita-entrenar">Entrenar ITA</a><a class="btn btn-claro" href="#/test?op=a2">Entrenar A2</a></div></div></section>`;
    reto(v);
    // Si la foto no está (no va en el repositorio), vuelve la ilustración propia.
    $('[data-respaldo]', v)?.addEventListener('error', e => e.target.replaceWith(Object.assign(document.createElement('div'), {innerHTML: escenaIngenieros()}).firstElementChild), {once: true});
    chispas($('.apertura', v));
    contadores(v);
    parallax($('.apertura', v));
  }
  $('[data-resumen]', v).innerHTML = resumenInicio() + avisoPlazo();
  for (const [k, o] of [['ingenieros', 'ing'], ['ita', 'ita'], ['a2', 'a2']]) { const a = avanceTarjeta(o); $(`[data-av=${k}]`, v).textContent = `${a.listos} de ${a.total} temas guiados. Llevas un ${a.pct}\u00a0%`; }
  trayectoria(v);
  if (seccion) requestAnimationFrame(() => $('#' + seccion, v).scrollIntoView());
}

function parallax(caja) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  caja.addEventListener('pointermove', e => {
    const r = caja.getBoundingClientRect();
    caja.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    caja.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
}
