// Dotación de la pieza: tres artilleros en miniatura que cargan, se tapan los oídos y disparan, en bucle.
// Un único reloj mueve todo, así las figuras, el fogonazo y el proyectil nunca se desincronizan.
import {reducido} from '../ui.js';

const INK = 'var(--ink)';
const S = `stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
const brazo = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="var(--olive)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const mano = (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" fill="var(--skin)" ${S} stroke-width="1.8"/>`;

// Figura con los pies en (0,0). «extra» son los brazos de cada postura.
function artillero(clase, posturas) {
  return `<g class="${clase}">
    <ellipse cx="0" cy="1" rx="17" ry="4" fill="${INK}" opacity=".15"/>
    <g class="piernas"><path class="p1" d="M-6 -20 L-7 -3" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path class="p2" d="M6 -20 L7 -3" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>
    <g class="tronco">
      <path d="M-13 -18 Q-14 -46 0 -47 Q14 -46 13 -18 Z" fill="var(--olive)" ${S}/>
      <path d="M-13 -24 H13" stroke="${INK}" stroke-width="3"/>
      <circle cx="0" cy="-59" r="13" fill="var(--skin)" ${S}/>
      <circle cx="-4.5" cy="-59" r="1.8" fill="${INK}"/><circle cx="4.5" cy="-59" r="1.8" fill="${INK}"/>
      <path class="boca" d="M-4 -52 Q0 -49 4 -52" fill="none" ${S} stroke-width="1.8"/>
      <path d="M-15 -61 Q-15 -78 0 -78 Q15 -78 15 -61 Z" fill="var(--olive-dark)" ${S}/>
      ${posturas}
    </g>
  </g>`;
}
const OIDOS = `<g class="b-oidos">${brazo('M-11 -40 L-24 -44 L-14 -58')}${brazo('M11 -40 L24 -44 L14 -58')}${mano(-13.5, -59)}${mano(13.5, -59)}</g>`;
const bocadillo = (clase, texto, x) => `<g class="${clase}" transform="translate(${x} 0)"><path d="M-34 -122 h68 a8 8 0 0 1 8 8 v12 a8 8 0 0 1 -8 8 h-28 l-7 9 -1 -9 h-32 a8 8 0 0 1 -8 -8 v-12 a8 8 0 0 1 8 -8 z" fill="var(--paper-hi)" ${S} stroke-width="1.8"/><text y="-103" text-anchor="middle" font-family="var(--display)" font-weight="800" font-size="15" fill="${INK}">${texto}</text></g>`;

export const SUELO = 398;
export const TIRO = 'M309 262 Q403 86 510 338';

export function dotacionSVG() {
  return `<g class="pieza">
    <path d="M262 372 L212 ${SUELO - 2} M266 374 L236 ${SUELO}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
    <path d="M262 372 L212 ${SUELO - 2} M266 374 L236 ${SUELO}" stroke="var(--olive-dark)" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(262 350) rotate(-62)"><g class="tubo">
      <rect x="-20" y="-11" width="120" height="22" rx="6" fill="var(--olive-dark)" ${S} stroke-width="3"/>
      <rect x="-30" y="-15" width="28" height="30" rx="6" fill="var(--olive)" ${S} stroke-width="3"/>
      <rect x="88" y="-15" width="14" height="30" rx="4" fill="var(--olive)" ${S} stroke-width="3"/>
      <path d="M8 -5 H78" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/>
    </g></g>
    <circle cx="270" cy="372" r="26" fill="#2b2a24" ${S} stroke-width="3"/><circle cx="270" cy="372" r="17" fill="none" stroke="var(--olive)" stroke-width="3"/>
    <path d="M270 355 V389 M253 372 H287" stroke="var(--olive)" stroke-width="3"/><circle cx="270" cy="372" r="6" fill="var(--signal)" ${S} stroke-width="2"/>
  </g>
  <g class="caja-municion" transform="translate(178 ${SUELO})"><rect x="-22" y="-20" width="34" height="20" rx="3" fill="var(--khaki)" ${S}/><path d="M-22 -11 H12" ${S}/><path d="M-15 -20 v-10 q4 -8 8 0 v10 M-3 -20 v-10 q4 -8 8 0 v10" fill="var(--signal)" ${S} stroke-width="1.8"/></g>
  <path class="estela" pathLength="1" d="${TIRO}" fill="none" stroke="var(--signal)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 1"/>
  <g class="cargador" transform="translate(196 ${SUELO})">${artillero('fig', `<g class="b-lleva">${brazo('M-9 -40 L4 -30 L18 -38')}${brazo('M9 -40 L18 -31 L24 -40')}${mano(19, -39)}${mano(25, -41)}</g><g class="b-reposo">${brazo('M-11 -40 L-17 -22')}${brazo('M11 -40 L17 -22')}${mano(-17, -20)}${mano(17, -20)}</g>${OIDOS}`)}</g>
  <g class="tirador" transform="translate(336 ${SUELO})">${artillero('fig', `<g class="b-cuerda">${brazo('M-11 -40 L-27 -34')}${mano(-28, -34)}${brazo('M11 -40 L22 -28')}${mano(23, -27)}</g>${OIDOS}`)}<path class="cuerda" d="M-28 -34 Q-52 -30 -76 -40" fill="none" stroke="${INK}" stroke-width="1.8"/></g>
  <g class="jefe" transform="translate(430 ${SUELO})">${artillero('fig', `<g class="b-reposo">${brazo('M-11 -40 L-17 -22')}${brazo('M11 -40 L17 -22')}${mano(-17, -20)}${mano(17, -20)}</g><g class="b-orden">${brazo('M-11 -40 L-17 -22')}${mano(-17, -20)}${brazo('M11 -40 L26 -56 L27 -78')}${mano(27, -80)}</g>${OIDOS}`)}${bocadillo('dice-oidos', '¡Oídos!', 6)}${bocadillo('dice-fuego', '¡Fuego!', 6)}</g>
  <g class="proyectil"><ellipse rx="9" ry="6" fill="var(--signal)" ${S}/></g>
  <g class="fogonazo" transform="translate(309 262)"><path d="M0 -34 L9 -12 L32 -20 L18 0 L34 16 L10 12 L4 34 L-6 12 L-28 22 L-16 2 L-32 -14 L-9 -10 Z" fill="var(--signal)" ${S}/><circle r="10" fill="#fff6d8"/></g>
  <g class="nube" fill="var(--paper-hi)" stroke="var(--muted)" stroke-width="1.5">${[[0, 0, 12], [16, -12, 9], [-10, -16, 8], [8, -30, 10], [26, -26, 7]].map(([x, y, r]) => `<circle cx="${309 + x}" cy="${262 + y}" r="${r}"/>`).join('')}</g>
  <g class="impacto" fill="none" stroke="var(--alert)" stroke-width="3.5"><circle cx="510" cy="338" r="10"/><circle cx="510" cy="338" r="10"/></g>`;
}

const PERIODO = 7000;
const tramo = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
const mezcla = (a, b, t) => a + (b - a) * t;

// Coloca cada pieza para el instante k (0 a 1) del ciclo.
function pose(svg, el, k) {
  const ver = (e, si) => e && (e.style.opacity = si ? 1 : 0);
  // Cargador: va de la caja a la recámara con el proyectil, lo mete y se retira.
  const ida = tramo(k, .04, .26), vuelta = tramo(k, .36, .46);
  const x = vuelta ? mezcla(226, 196, vuelta) : mezcla(186, 226, ida);
  const andando = (ida > 0 && ida < 1) || (vuelta > 0 && vuelta < 1);
  const paso = andando ? Math.sin(k * PERIODO / 70) : 0;
  el.cargador.setAttribute('transform', `translate(${x} ${SUELO - Math.abs(paso) * 3})`);
  el.cargador.querySelector('.p1').setAttribute('transform', `rotate(${paso * 18} -6 -20)`);
  el.cargador.querySelector('.p2').setAttribute('transform', `rotate(${-paso * 18} 6 -20)`);
  const lleva = k < .36, oidos = k >= .54 && k < .82;
  ver(el.cargador.querySelector('.b-lleva'), lleva && !oidos);
  ver(el.cargador.querySelector('.b-reposo'), !lleva && !oidos);
  ver(el.tirador.querySelector('.b-cuerda'), !oidos);
  ver(el.jefe.querySelector('.b-reposo'), !oidos && !(k >= .46 && k < .54));
  ver(el.jefe.querySelector('.b-orden'), k >= .46 && k < .54);
  for (const g of svg.querySelectorAll('.b-oidos')) ver(g, oidos);
  ver(el.cuerda, !oidos);
  ver(el.diceOidos, k >= .48 && k < .58);
  ver(el.diceFuego, k >= .60 && k < .72);
  // Proyectil: en las manos, dentro del tubo, en el aire.
  const vuelo = tramo(k, .66, .84);
  let bala = null;
  if (k < .26) bala = [x + 27, SUELO - 41, 0];
  else if (k < .34) { const t = tramo(k, .26, .34); bala = [mezcla(253, 262, t), mezcla(357, 350, t), mezcla(0, -62, t)]; }
  else if (vuelo > 0 && vuelo < 1) {
    const p = el.estela.getPointAtLength(vuelo * el.largo), q = el.estela.getPointAtLength(Math.min(el.largo, vuelo * el.largo + 2));
    bala = [p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI];
  }
  ver(el.proyectil, bala);
  if (bala) el.proyectil.setAttribute('transform', `translate(${bala[0]} ${bala[1]}) rotate(${bala[2]})`);
  el.estela.style.strokeDashoffset = 1 - vuelo;
  el.estela.style.opacity = k < .66 ? 0 : 1 - tramo(k, .88, .98);
  // Disparo: fogonazo, retroceso, humo e impacto.
  const tiro = k >= .66 && k < .70;
  ver(el.fogonazo, tiro);
  const atras = k >= .66 && k < .80 ? 16 * (1 - tramo(k, .66, .80)) : 0;
  el.tubo.setAttribute('transform', `translate(${-atras} 0)`);
  const h = tramo(k, .66, .92);
  el.humo.style.opacity = h > 0 && h < 1 ? .9 * (1 - h) : 0;
  el.humo.setAttribute('transform', `translate(${h * 18} ${-h * 34})`);
  const im = tramo(k, .84, .98);
  el.impacto.style.opacity = im > 0 && im < 1 ? 1 - im : 0;
  [...el.impacto.children].forEach((c, i) => c.setAttribute('r', 10 + im * (i ? 28 : 52)));
}

export function dotacion(v) {
  const svg = v.querySelector('.hero-art');
  if (!svg || svg.dataset.viva) return;
  svg.dataset.viva = 1;
  const $ = s => svg.querySelector(s);
  const el = {cargador: $('.cargador'), tirador: $('.tirador'), jefe: $('.jefe'), cuerda: $('.cuerda'), diceOidos: $('.dice-oidos'), diceFuego: $('.dice-fuego'),
    proyectil: $('.proyectil'), estela: $('.estela'), fogonazo: $('.fogonazo'), tubo: $('.tubo'), humo: $('.nube'), impacto: $('.impacto')};
  el.largo = el.estela.getTotalLength();
  if (reducido()) { pose(svg, el, .2); el.estela.style.opacity = 1; el.estela.style.strokeDashoffset = 0; return; }
  let visible = false, id = 0;
  const bucle = t => {
    id = 0;
    if (!svg.isConnected || !visible) return;
    pose(svg, el, (t % PERIODO) / PERIODO);
    id = requestAnimationFrame(bucle);
  };
  pose(svg, el, 0);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !id) id = requestAnimationFrame(bucle); }).observe(svg);
}
