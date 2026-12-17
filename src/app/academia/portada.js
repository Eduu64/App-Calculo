// Portada de la academia: elegir oposición, método, muestra de preguntas y dudas.
import {BANCO, DATA, preparar, area} from '../banco.js';
import {personaje} from '../arte.js';
import {$, $$, esc, mates} from '../ui.js';
import {PREG, TEMAS} from './ita.js';
import {chispas, trayectoria, contadores} from './fx.js';
import {escenaIngenieros, escenaArsenal} from './escenas.js';

const FASES = [
  ['Planifica', 'Mira qué pide tu convocatoria y qué temas caen más. Empieza por ahí.'],
  ['Domina el temario', 'Teoría, chuletas, fórmulas y problemas resueltos, tema a tema.'],
  ['Ensaya el examen', 'Simulacros con el reloj y la penalización de cada oposición.'],
  ['Ve a por la plaza', 'Repasa tus fallos hasta que dejen de serlo.']
];
const DENTRO = [
  ['Temario completo', 'Ingenieros por prioridad, con PDF. ITA con sus 49 temas y chuletas.', '#/temario', '#/ita-temario'],
  ['Preguntas de examen', 'Corrección al momento y repaso de lo que fallas.', '#/entrenar', '#/ita-entrenar'],
  ['Ejercicios sin límite', 'Se generan al momento, con números distintos y la solución explicada.', '#/laboratorio', '#/ita-ilimitados'],
  ['Simulacros', 'Con tiempo y nota como en el examen real.', '#/simulacro', '#/ita-simulacro'],
  ['Tu progreso', 'Acierto por tema y puntos débiles, guardado en tu equipo.', '#/progreso', '#/ita-progreso']
];
const DUDAS = [
  ['¿Cuánto resta cada fallo?', 'En Ingenieros, un tercio en Matemáticas y Física; en Inglés no restan. En ITA, un cuarto en el primer ejercicio y en el de inglés.'],
  ['¿El examen de Ingenieros es igual en Tierra, Armada y Aire?', 'Matemáticas, Física, Inglés y las pruebas físicas son comunes. Cada cuerpo añade una prueba específica sobre sus cometidos.'],
  ['¿De qué constan los exámenes de ITA?', 'Tres ejercicios: un test de 70 preguntas, cinco supuestos teórico-prácticos y uno de inglés que puntúa pero no elimina.'],
  ['¿Dónde se guarda mi progreso?', 'Solo en el navegador que uses. Ingenieros e ITA llevan cuentas separadas.'],
  ['¿Es una web oficial?', 'No. Es un recurso de estudio propio, sin relación con el Ministerio de Defensa. La referencia siempre es el BOE.']
];

export function portada(v, seccion) {
  if (!v.dataset.listo) {
    v.dataset.listo = 1;
    v.innerHTML = `
    <section class="apertura">
      <div class="ap-txt"><h1>Prepara tu plaza en Defensa a tu ritmo</h1>
        <p>Temario, exámenes reales y ejercicios sin límite para estudiar por tu cuenta. Elige tu oposición.</p></div>
      <div class="puertas">
        ${[['ingenieros', escenaIngenieros, 'Ingenieros', 'Cuerpos de Ingenieros de Tierra, Armada y Aire', 'Matemáticas, Física e Inglés'],
           ['ita', escenaArsenal, 'ITA Armada', 'Ingenieros Técnicos de Arsenales', 'Informática, supuestos e Inglés']].map(([k, escena, n, cuerpo, que]) => `
        <a class="puerta p-${k}" href="#/${k}">${escena()}
          <span class="p-txt"><span class="p-nombre">${n}</span><span>${cuerpo}</span><span class="p-que">${que}</span><span class="btn btn-main">Estudiar ${n}</span></span></a>`).join('')}
      </div>
    </section>
    <section class="teo"><div class="teo-pj">${personaje('teo')}</div>
      <div class="bocadillo"><h2>Aquí estudias por tu cuenta</h2><p>Soy Teo. No hay clases ni horarios: tienes el temario, las preguntas de exámenes y ejercicios que se generan solos, con números nuevos cada vez, para entrenar sin que se acaben.</p>
      <ol class="tres"><li><b>Lee</b> el tema y su chuleta.</li><li><b>Practica</b> con preguntas reales.</li><li><b>Repite</b> con ejercicios ilimitados.</li></ol></div></section>
    <section class="numeros" aria-label="Lo que hay dentro">
      <p><b data-cuenta="${DATA.T.length}">${DATA.T.length}</b> temas de Ingenieros</p><p><b data-cuenta="${BANCO.length}">${BANCO.length}</b> preguntas de Ingenieros</p>
      <p><b data-cuenta="${TEMAS.length}">${TEMAS.length}</b> temas de ITA</p><p><b data-cuenta="${PREG.length}">${PREG.length}</b> preguntas reales de ITA</p></section>

    <section class="bloque trayecto" id="metodo" tabindex="-1">
      <h2>De la convocatoria a la plaza</h2>
      <svg viewBox="0 0 1000 300" role="img" aria-label="Un disparo traza una parábola desde la salida hasta el objetivo, tu plaza">
        <path class="suelo" d="M0 262 H1000"/>
        <g class="pieza" transform="translate(70 238)"><rect x="-6" y="-44" width="14" height="52" rx="5" transform="rotate(40)"/><circle cx="0" cy="8" r="18"/><circle cx="0" cy="8" r="6" class="eje"/></g>
        <path class="guiado" d="M96 206 Q470 -110 880 232"/><path class="arco" d="M96 206 Q470 -110 880 232"/>
        <g class="diana" transform="translate(880 232)"><circle class="onda1" r="14"/><circle class="onda2" r="14"/><path d="M0 0 V-56"/><path class="tela" d="M0 -56 L44 -45 L0 -34 Z"/><text y="40" text-anchor="middle">Tu plaza</text></g>
        <g class="bala"><circle r="9"/></g>
      </svg>
      <ol class="fases">${FASES.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    </section>

    <section class="bloque"><h2>Lo que tienes dentro</h2>
      <div class="dentro">${DENTRO.map(([t, d, c, i]) => `<article><h3>${t}</h3><p>${d}</p><p class="ir"><a href="${c}">En Ingenieros</a><a href="${i}">En ITA</a></p></article>`).join('')}</div></section>

    <section class="bloque prueba-base"><div><h2>Pon a prueba tu base</h2><p class="lead">Tres preguntas al azar de los dos bancos: una de Matemáticas, una de Física y una de un examen de ITA.</p></div><div class="mini" aria-live="polite"><button type="button" class="btn btn-main" data-mini>Empezar</button></div></section>

    <section class="bloque" id="faq" tabindex="-1"><h2>Preguntas frecuentes</h2>
      <div class="dudas">${DUDAS.map(([p, r]) => `<details><summary>${p}</summary><p>${r}</p></details>`).join('')}</div></section>

    <section class="bloque cierre"><div>${personaje('teo', 'firme')}</div><div><h2>Hoy también se estudia</h2><p>Veinte preguntas al día valen más que un atracón el último mes.</p><div class="cta"><a class="btn btn-main" href="#/entrenar">Entrenar Ingenieros</a><a class="btn btn-claro" href="#/ita-entrenar">Entrenar ITA</a></div></div></section>`;
    mini(v);
    chispas($('.apertura', v));
    contadores(v);
    parallax($('.apertura', v));
  }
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

function mini(v) {
  const caja = $('.mini', v);
  let qs, i, bien, seg, tic;
  const al = a => a[Math.floor(Math.random() * a.length)];
  const empezar = () => {
    const cipet = a => preparar(al(BANCO.filter(q => area(q.t) === a)));
    const m = cipet('mat'), f = cipet('fis'), q = al(PREG);
    qs = [m, f].map(x => ({q: x.q, o: x.perm.map(k => x.o[k]), a: x.perm.indexOf(0)})).concat({q: esc(q.q), o: q.o.map(esc), a: q.a});
    i = 0; bien = 0; pinta();
  };
  const pinta = () => {
    clearInterval(tic);
    if (i >= qs.length) {
      caja.innerHTML = `<p class="mini-fin">${bien} de ${qs.length}</p><p>${bien === 3 ? 'Muy buena base. Pasa a los simulacros.' : 'Ya sabes por dónde empezar.'}</p><button type="button" class="btn btn-main" data-mini>Otras tres</button>`;
      return;
    }
    const q = qs[i]; seg = 90;
    caja.innerHTML = `<p class="meta-q">Pregunta ${i + 1} de 3. <span data-seg>${seg} s</span></p><div class="enunciado">${q.q}</div><div class="opciones">${q.o.map((o, j) => `<button type="button" class="opcion" data-j="${j}"><span class="o-letra">${'ABCD'[j]}</span><span class="o-txt">${o}</span></button>`).join('')}</div>`;
    mates(caja);
    tic = setInterval(() => { const e = $('[data-seg]', caja); if (!e || --seg <= 0) { clearInterval(tic); if (e) corregir(-1); return; } e.textContent = `${seg} s`; }, 1000);
  };
  const corregir = j => {
    clearInterval(tic);
    const q = qs[i];
    if (j === q.a) bien++;
    $$('.opcion', caja).forEach(b => { const k = +b.dataset.j; b.dataset.estado = k === q.a ? 'ok' : k === j ? 'ko' : ''; b.disabled = true; });
    caja.insertAdjacentHTML('beforeend', `<p>${j === q.a ? 'Correcto.' : j < 0 ? 'Se acabó el tiempo.' : 'No era esa.'}</p><button type="button" class="btn btn-main" data-sig>${i === 2 ? 'Ver resultado' : 'Siguiente'}</button>`);
  };
  caja.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-mini')) empezar();
    else if (b.hasAttribute('data-sig')) { i++; pinta(); }
    else if (b.dataset.j !== undefined) corregir(+b.dataset.j);
  });
}
