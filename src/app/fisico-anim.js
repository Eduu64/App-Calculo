// Animaciones propias de los ejercicios: un soldado caricaturizado de perfil, dibujado en SVG
// y movido por fotogramas clave. Cada pose fija pelvis, inclinación del tronco y cada miembro,
// bien con ángulos (superior y flexión) o con un punto de apoyo que se resuelve con cinemática inversa.
import {reducido} from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const LON = {tronco: 36, cuello: 15, muslo: 27, pierna: 27, brazo: 21, antebrazo: 20};
const rad = g => g * Math.PI / 180;
// Ángulo medido desde la vertical hacia abajo, positivo hacia delante (+x).
const dir = g => [Math.sin(rad(g)), Math.cos(rad(g))];
const mas = (p, l, g) => { const d = dir(g); return [p[0] + l * d[0], p[1] + l * d[1]]; };

// Dos segmentos que deben llegar a un punto: devuelve la articulación intermedia.
function ik(a, t, l1, l2, pref) {
  let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy);
  const dmax = l1 + l2 - .01, dmin = Math.abs(l1 - l2) + .01;
  if (d > dmax) { t = [a[0] + dx / d * dmax, a[1] + dy / d * dmax]; dx = t[0] - a[0]; dy = t[1] - a[1]; d = dmax; }
  if (d < dmin) d = dmin;
  const base = Math.atan2(dy, dx), c = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const j1 = [a[0] + l1 * Math.cos(base + c), a[1] + l1 * Math.sin(base + c)];
  const j2 = [a[0] + l1 * Math.cos(base - c), a[1] + l1 * Math.sin(base - c)];
  const elige = {'x+': (p, q) => p[0] >= q[0], 'x-': (p, q) => p[0] <= q[0], 'y+': (p, q) => p[1] >= q[1], 'y-': (p, q) => p[1] <= q[1]}[pref] ?? (() => true);
  return [elige(j1, j2) ? j1 : j2, t];
}

function miembro(raiz, m, t, l1, l2, signo) {
  if (Array.isArray(m)) { const g = -t + m[0]; const j = mas(raiz, l1, g); return [j, mas(j, l2, g + signo * m[1])]; }
  return ik(raiz, m.to, l1, l2, m.pref);
}

export function esqueleto(p) {
  const pelvis = [p.x, p.y], hombro = mas(pelvis, LON.tronco, 180 - p.t), cabeza = mas(hombro, LON.cuello, 180 - p.t - (p.hd || 0));
  const pierna = m => miembro(pelvis, m, p.t, LON.muslo, LON.pierna, -1);
  const brazo = m => miembro(hombro, m, p.t, LON.brazo, LON.antebrazo, 1);
  return {t: p.t, pelvis, hombro, cabeza, l1: pierna(p.l1), l2: pierna(p.l2), a1: brazo(p.a1), a2: brazo(p.a2), giro: p.t + (p.hd || 0)};
}

const mezcla = (a, b, k) => {
  if (typeof a === 'number') return a + (b - a) * k;
  if (Array.isArray(a)) return a.map((v, i) => mezcla(v, b[i], k));
  if (a && typeof a === 'object') { const o = {}; for (const c in a) o[c] = c === 'pref' ? a[c] : mezcla(a[c], b[c], k); return o; }
  return a;
};
const suave = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;

const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const linea = (a, b, c) => `M${P(...a)}L${P(...b)}L${P(...c)}`;

// Dibujo del soldado a partir del esqueleto. Colores fijos de los personajes del sitio.
function pinta(g, e, ex) {
  const bota = (rod, pie) => { const ang = Math.atan2(pie[1] - rod[1], pie[0] - rod[0]) - Math.PI / 2; return `M${P(...pie)}l${(Math.cos(ang) * 9).toFixed(1)} ${(Math.sin(ang) * 9).toFixed(1)}`; };
  const [k1, f1] = e.l1, [k2, f2] = e.l2, [c1, m1] = e.a1, [c2, m2] = e.a2;
  const gc = e.giro, cab = e.cabeza;
  const casco = (() => { const r = 14.5, a0 = rad(gc - 90 - 100), a1 = rad(gc - 90 + 100); return `M${P(cab[0] + r * Math.cos(a0), cab[1] + r * Math.sin(a0))}A${r} ${r} 0 0 1 ${P(cab[0] + r * Math.cos(a1), cab[1] + r * Math.sin(a1))}Z`; })();
  const ojo = mas(cab, 7, 112 - gc), boca = mas(cab, 8.5, 62 - gc), fr = dir(90 - gc);
  const mochila = ex.mochila ? (() => { const c = mas(mas(e.pelvis, 22, 180 - e.t), 11, -90 - e.t); return `<rect class="f-mochila" x="${(c[0] - 9).toFixed(1)}" y="${(c[1] - 15).toFixed(1)}" width="18" height="30" rx="5" transform="rotate(${e.t.toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})"/>`; })() : '';
  g.innerHTML = `
    <path class="f-lejos f-pierna" d="${linea(e.pelvis, k2, f2)}"/><path class="f-lejos f-bota" d="${bota(k2, f2)}"/>
    <path class="f-lejos f-brazo" d="${linea(e.hombro, c2, m2)}"/>
    ${mochila}
    <path class="f-tronco" d="M${P(...e.pelvis)}L${P(...e.hombro)}"/>
    <path class="f-pierna" d="${linea(e.pelvis, k1, f1)}"/><path class="f-bota" d="${bota(k1, f1)}"/>
    <path class="f-cuello" d="M${P(...e.hombro)}L${P(...mas(e.hombro, 7, 180 - gc))}"/>
    <circle class="f-cara" cx="${cab[0].toFixed(1)}" cy="${cab[1].toFixed(1)}" r="13"/>
    <path class="f-casco" d="${casco}"/>
    <circle class="f-ojo" cx="${ojo[0].toFixed(1)}" cy="${ojo[1].toFixed(1)}" r="2"/>
    <circle class="f-moflete" cx="${mas(cab, 7.5, 80 - gc)[0].toFixed(1)}" cy="${mas(cab, 7.5, 80 - gc)[1].toFixed(1)}" r="2.6"/>
    <path class="f-boca" d="M${P(...boca)}l${(fr[0] * 3.5).toFixed(1)} ${(fr[1] * 3.5).toFixed(1)}"/>
    <path class="f-visera" d="M${P(...mas(cab, 14, 132 - gc))}l${(fr[0] * 6).toFixed(1)} ${(fr[1] * 6).toFixed(1)}"/>
    <path class="f-brazo" d="${linea(e.hombro, c1, m1)}"/><circle class="f-mano" cx="${m1[0].toFixed(1)}" cy="${m1[1].toFixed(1)}" r="3.6"/>`;
}

// Atrezo de cada ejercicio, detrás del personaje.
const ATREZO = {
  suelo: '<path class="f-suelo" d="M10 150H230"/>',
  almohadilla: '<path class="f-suelo" d="M10 150H230"/><rect class="f-pad" x="158" y="143" width="20" height="7" rx="2"/>',
  barra: '<path class="f-suelo" d="M10 150H230"/><path class="f-poste" d="M60 150V24M180 150V24"/><path class="f-barra" d="M54 26H186"/>',
  pista: '<path class="f-suelo" d="M10 150H230"/><g class="f-desliza"><path class="f-calle" d="M0 158H60M90 158H150M180 158H240M270 158H330"/></g>',
  conos: '<path class="f-suelo" d="M10 150H230"/><g class="f-desliza"><path class="f-cono" d="M20 150l6-16 6 16zM110 150l6-16 6 16zM200 150l6-16 6 16zM290 150l6-16 6 16z"/></g>',
  agua: '<rect class="f-agua" x="0" y="112" width="240" height="58"/><g class="f-desliza"><path class="f-ola" d="M0 112q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0"/></g>',
  ruta: '<path class="f-suelo" d="M10 150H230"/><g class="f-desliza"><path class="f-piedra" d="M30 150q5-6 10 0M130 150q4-5 8 0M230 150q5-6 10 0M330 150q4-5 8 0"/></g>'
};

// Fotogramas: [pose, duración hasta el siguiente en ms].
const pie = (x, pref = 'x+') => ({to: [x, 150], pref});
const flexArriba = {x: 110, y: 125.4, t: 63, hd: -8, a1: {to: [144, 150], pref: 'y-'}, a2: {to: [140, 150], pref: 'y-'}, l1: pie(62, 'y-'), l2: pie(60, 'y-')};
const flexAbajo = {x: 115.2, y: 140.6, t: 80, hd: -10, a1: {to: [144, 150], pref: 'y-'}, a2: {to: [140, 150], pref: 'y-'}, l1: pie(62, 'y-'), l2: pie(60, 'y-')};
const carrera = (y1, y2, vel) => [
  [{x: 120, y: y1, t: 14, hd: -10, l1: [38, 25], l2: [-28, 80], a1: [-45, 85], a2: [45, 80]}, vel],
  [{x: 120, y: y2, t: 14, hd: -10, l1: [5, 70], l2: [5, 15], a1: [0, 85], a2: [0, 85]}, vel],
  [{x: 120, y: y1, t: 14, hd: -10, l1: [-28, 80], l2: [38, 25], a1: [45, 80], a2: [-45, 85]}, vel],
  [{x: 120, y: y2, t: 14, hd: -10, l1: [5, 15], l2: [5, 70], a1: [0, 85], a2: [0, 85]}, vel]
];
const brazos = (s1, e1, s2, e2) => ({a1: [s1, e1], a2: [s2, e2]});

export const EJERCICIOS = {
  flexiones: {atrezo: 'almohadilla', f: [[flexArriba, 700], [flexAbajo, 300], [flexAbajo, 600], [flexArriba, 400]]},
  plancha: {atrezo: 'suelo', f: [
    [{x: 114.5, y: 137.4, t: 76.5, hd: -14, a1: [76.5, 90], a2: [76.5, 90], l1: pie(62, 'y-'), l2: pie(60, 'y-')}, 1400],
    [{x: 114.5, y: 136.2, t: 76.2, hd: -14, a1: [76.2, 90], a2: [76.2, 90], l1: pie(62, 'y-'), l2: pie(60, 'y-')}, 1400]]},
  carrera: {atrezo: 'pista', f: carrera(98, 92, 230)},
  sprint: {atrezo: 'conos', f: carrera(100, 92, 160)},
  marcha: {atrezo: 'ruta', mochila: true, f: [
    [{x: 120, y: 97, t: 8, hd: -4, l1: [22, 6], l2: [-18, 20], a1: [-22, 18], a2: [22, 18]}, 520],
    [{x: 120, y: 95, t: 8, hd: -4, l1: [2, 4], l2: [2, 30], a1: [0, 15], a2: [0, 15]}, 520],
    [{x: 120, y: 97, t: 8, hd: -4, l1: [-18, 20], l2: [22, 6], a1: [22, 18], a2: [-22, 18]}, 520],
    [{x: 120, y: 95, t: 8, hd: -4, l1: [2, 30], l2: [2, 4], a1: [0, 15], a2: [0, 15]}, 520]]},
  natacion: {atrezo: 'agua', f: [0, 1, 2, 3, 4].map(i => [{x: 96, y: 118, t: 90, hd: -6 + (i % 2) * 18,
    a1: [180 - i * 90, i === 1 ? 40 : 10], a2: [i * 90, i === 3 ? 40 : 10],
    l1: [i % 2 ? 6 : -6, 10], l2: [i % 2 ? -6 : 6, 10]}, i === 4 ? 0 : 450])},
  sentadilla: {atrezo: 'suelo', f: [
    [{x: 108, y: 96, t: 2, hd: -4, l1: pie(116), l2: pie(112), ...brazos(92, 0, 92, 0)}, 800],
    [{x: 92, y: 122, t: 38, hd: -26, l1: pie(116), l2: pie(112), ...brazos(128, 0, 128, 0)}, 500],
    [{x: 92, y: 122, t: 38, hd: -26, l1: pie(116), l2: pie(112), ...brazos(128, 0, 128, 0)}, 700]]},
  salto: {atrezo: 'suelo', f: [
    [{x: 108, y: 97, t: 2, hd: -4, l1: pie(116), l2: pie(112), ...brazos(10, 10, 10, 10)}, 400],
    [{x: 96, y: 118, t: 34, hd: -24, l1: pie(116), l2: pie(112), ...brazos(-60, 20, -60, 20)}, 260],
    [{x: 108, y: 70, t: 0, hd: -4, l1: {to: [113, 124], pref: 'x+'}, l2: {to: [110, 124], pref: 'x+'}, ...brazos(175, 5, 170, 5)}, 300],
    [{x: 108, y: 97, t: 2, hd: -4, l1: pie(116), l2: pie(112), ...brazos(60, 20, 60, 20)}, 300],
    [{x: 100, y: 112, t: 22, hd: -14, l1: pie(116), l2: pie(112), ...brazos(40, 30, 40, 30)}, 500]]},
  zancada: {atrezo: 'suelo', f: [
    [{x: 112, y: 97, t: 0, hd: -4, l1: pie(150), l2: {to: [82, 150], pref: 'x+'}, ...brazos(0, 30, 0, 30)}, 700],
    [{x: 112, y: 122, t: 0, hd: -4, l1: pie(150), l2: {to: [82, 150], pref: 'y+'}, ...brazos(0, 30, 0, 30)}, 500],
    [{x: 112, y: 122, t: 0, hd: -4, l1: pie(150), l2: {to: [82, 150], pref: 'y+'}, ...brazos(0, 30, 0, 30)}, 500]]},
  dominadas: {atrezo: 'barra', f: [
    [{x: 118, y: 106, t: -4, hd: 0, a1: {to: [124, 27], pref: 'x+'}, a2: {to: [114, 27], pref: 'x+'}, l1: [8, 30], l2: [4, 40]}, 600],
    [{x: 118, y: 72, t: -4, hd: -6, a1: {to: [124, 27], pref: 'x+'}, a2: {to: [114, 27], pref: 'x+'}, l1: [8, 30], l2: [4, 40]}, 400],
    [{x: 118, y: 72, t: -4, hd: -6, a1: {to: [124, 27], pref: 'x+'}, a2: {to: [114, 27], pref: 'x+'}, l1: [8, 30], l2: [4, 40]}, 500]]},
  burpee: {atrezo: 'suelo', f: [
    [{x: 108, y: 97, t: 2, hd: -4, l1: pie(116), l2: pie(112), a1: {to: [112, 126], pref: 'x-'}, a2: {to: [108, 126], pref: 'x-'}}, 350],
    [{x: 98, y: 124, t: 60, hd: -30, l1: pie(116), l2: pie(112), a1: {to: [140, 150], pref: 'y-'}, a2: {to: [136, 150], pref: 'y-'}}, 300],
    [{x: 110, y: 125.4, t: 63, hd: -8, l1: pie(62, 'y-'), l2: pie(60, 'y-'), a1: {to: [142, 150], pref: 'y-'}, a2: {to: [138, 150], pref: 'y-'}}, 450],
    [{x: 98, y: 124, t: 60, hd: -30, l1: pie(116), l2: pie(112), a1: {to: [140, 150], pref: 'y-'}, a2: {to: [136, 150], pref: 'y-'}}, 280],
    [{x: 108, y: 72, t: 0, hd: -6, l1: {to: [113, 124], pref: 'x+'}, l2: {to: [110, 124], pref: 'x+'}, a1: {to: [126, 20], pref: 'x-'}, a2: {to: [116, 20], pref: 'x-'}}, 380]]}
};

function poseEn(fr, ms) {
  const total = fr.reduce((a, b) => a + b[1], 0) || 1;
  let t = ((ms % total) + total) % total;
  for (let i = 0; i < fr.length; i++) {
    const [a, d] = fr[i];
    if (t <= d || i === fr.length - 1) return d ? mezcla(a, fr[(i + 1) % fr.length][0], suave(Math.min(1, t / d))) : a;
    t -= d;
  }
  return fr[0][0];
}
// Fotograma fijo (para las fases explicadas y para quien prefiere menos movimiento).
export function fotograma(clave, i) {
  const ex = EJERCICIOS[clave], g = document.createElementNS(NS, 'g');
  pinta(g, esqueleto(ex.f[Math.min(i, ex.f.length - 1)][0]), ex);
  return `<svg class="f-anim f-fijo f-${clave}" viewBox="0 0 240 170" aria-hidden="true">${ATREZO[ex.atrezo].replace('f-desliza', 'f-quieto')}<g class="f-pj">${g.innerHTML}</g></svg>`;
}

// Monta una animación en un contenedor. Devuelve una función para pararla.
const activas = new Set();
export function animar(el, clave) {
  const ex = EJERCICIOS[clave]; if (!ex) return;
  el.innerHTML = `<svg class="f-anim f-${clave}" viewBox="0 0 240 170" role="img" aria-label="${el.dataset.alt || ''}">${ATREZO[ex.atrezo]}<g class="f-pj"></g></svg>`;
  const g = el.querySelector('.f-pj'), fr = ex.f;
  const dibuja = ms => pinta(g, esqueleto(poseEn(fr, ms)), ex);
  if (reducido()) { dibuja(fr.length > 1 ? fr[0][1] + fr[1][1] * .5 : 0); return () => {}; }
  let id = 0, t0 = performance.now(), visible = true;
  const bucle = now => { if (visible) dibuja(now - t0); id = requestAnimationFrame(bucle); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; }) : null;
  io?.observe(el);
  id = requestAnimationFrame(bucle);
  const parar = () => { cancelAnimationFrame(id); io?.disconnect(); activas.delete(parar); };
  activas.add(parar);
  return parar;
}
export const pararTodas = () => [...activas].forEach(f => f());
