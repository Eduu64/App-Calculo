// Animaciones propias de los ejercicios: un soldado caricaturizado dibujado en SVG.
// El esqueleto se calcula a partir de una pose (pelvis, inclinación del tronco, cabeza y cada miembro)
// y se viste encima: cabeza, tronco y botas se dibujan en coordenadas locales y se giran enteras,
// así el dibujo no se deforma. Los miembros con un punto de apoyo se resuelven con cinemática
// inversa eligiendo siempre la flexión anatómica (codo hacia atrás, rodilla hacia delante).
// Las comprobaciones de solapes y límites articulares están en tests/fisico-anim.test.js.

export const LON = {hombro: 31, cuello: 34, cabeza: 18, radio: 14, muslo: 25, pierna: 25, brazo: 19, antebrazo: 18, mano: 5};
const ANCHO = {muslo: 11, pierna: 10, brazo: 8.5, antebrazo: 8, borde: 3.2};
const C = {
  tinta: '#1d2a22', verde: '#5f7d3d', verdeOsc: '#3f5528', piel: '#f2c49d', pielOsc: '#d6a07a', bota: '#2b2724',
  suela: '#6d6156', casco: '#506832', cinto: '#2f3b22', hebilla: '#e5b93c', mochila: '#b9a46c', mochilaOsc: '#8f7d4c', moflete: '#ea8a72'
};
const rad = g => g * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
// Ángulo medido desde la vertical hacia abajo, positivo hacia delante (+x).
const dir = g => [Math.sin(rad(g)), Math.cos(rad(g))];
const mas = (p, l, g) => { const d = dir(g); return [p[0] + l * d[0], p[1] + l * d[1]]; };
export const angulo = (a, b) => deg(Math.atan2(b[0] - a[0], b[1] - a[1]));
export const norm = g => { g = ((g + 180) % 360 + 360) % 360 - 180; return g === -180 ? 180 : g; };
// Giro SVG (grados, horario) de un punto local.
export const girar = ([x, y], r) => { const c = Math.cos(rad(r)), s = Math.sin(rad(r)); return [x * c - y * s, x * s + y * c]; };
const sumar = (a, b) => [a[0] + b[0], a[1] + b[1]];
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

// Flexión de una articulación: en el codo el antebrazo gira hacia delante; en la rodilla, la pierna hacia atrás.
export const flexion = (tipo, sup, inf) => tipo === 'brazo' ? norm(inf - sup) : norm(sup - inf);

function resuelve(raiz, m, l1, l2, tipo) {
  if (Array.isArray(m)) {
    const j = mas(raiz, l1, m[0]);
    return {r: raiz, j, f: mas(j, l2, m[1]), sup: norm(m[0]), inf: norm(m[1]), alcanza: true};
  }
  let [tx, ty] = m.to, dx = tx - raiz[0], dy = ty - raiz[1], d = Math.hypot(dx, dy);
  const alcanza = d <= l1 + l2 + .3;
  const dmax = l1 + l2 - .001, dmin = Math.abs(l1 - l2) + .01;
  if (d > dmax) { tx = raiz[0] + dx / d * dmax; ty = raiz[1] + dy / d * dmax; d = dmax; }
  d = Math.max(d, dmin);
  const base = Math.atan2(ty - raiz[1], tx - raiz[0]);
  const c = Math.acos(lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const f = [tx, ty];
  const opciones = [base + c, base - c].map(a => {
    const j = [raiz[0] + l1 * Math.cos(a), raiz[1] + l1 * Math.sin(a)];
    const sup = angulo(raiz, j), inf = angulo(j, f);
    return {r: raiz, j, f, sup, inf, alcanza, fx: flexion(tipo, sup, inf)};
  });
  return opciones[0].fx >= opciones[1].fx ? opciones[0] : opciones[1];
}

// Esqueleto en perfil. Pose: {x, y, t, hd, l1, l2, a1, a2, pf1, pf2, e}.
// t: inclinación del tronco (0 de pie, 90 tumbado boca abajo mirando a +x). hd: giro extra de la cabeza.
// Miembro: [ángulo del segmento superior, ángulo del inferior] en el mundo, o {to: [x, y]}.
// 1 es el lado cercano (se dibuja delante) y 2 el lejano.
export function esqueleto(p) {
  const t = p.t, hd = p.hd || 0, P = [p.x, p.y];
  const arriba = 180 - t;
  const S = mas(P, LON.hombro, arriba), N = mas(P, LON.cuello, arriba), H = mas(N, LON.cabeza, arriba - hd);
  const pierna = (m, pf) => {
    const s = resuelve(P, m, LON.muslo, LON.pierna, 'pierna');
    const neutro = -s.inf;
    const deseo = pf ?? (s.f[1] >= 143 ? lim(0, neutro - 35, neutro + 55) : neutro + 15);
    s.pie = apoya(s.f, deseo, neutro);
    return s;
  };
  const brazo = m => resuelve(S, m, LON.brazo, LON.antebrazo, 'brazo');
  return {vista: 'perfil', t, hd, P, S, N, H, giro: t + hd, e: p.e || 0,
    piernas: [pierna(p.l1, p.pf1), pierna(p.l2, p.pf2)], brazos: [brazo(p.a1), brazo(p.a2)]};
}

// Puntos de la bota (local: tobillo en el origen, punta hacia +x) para comprobar el apoyo.
export const BOTA = {punta: [13.5, 5.5], talon: [-6.5, 5.5]};
// El pie gira lo justo para no meterse en el suelo (como al apoyar la punta), dentro del rango del tobillo.
const fondoBota = (f, r) => f[1] + Math.max(girar(BOTA.punta, r)[1], girar(BOTA.talon, r)[1]);
function apoya(f, deseo, neutro) {
  if (fondoBota(f, deseo) <= 150) return deseo;
  let mejor = deseo, fondo = Infinity;
  for (let d = 0; d <= 110; d++) for (const r of [deseo - d, deseo + d]) {
    if (r < neutro - 55 || r > neutro + 75) continue;
    const b = fondoBota(f, r);
    if (b <= 150) return r;
    if (b < fondo) { fondo = b; mejor = r; }
  }
  return mejor;
}
export const puntosBota = s => [BOTA.punta, BOTA.talon].map(q => sumar(s.f, girar(q, s.pie)));
// Barbilla en coordenadas del mundo (para la almohadilla de las flexiones).
export const barbilla = e => sumar(e.H, girar([6, 13.6], e.giro));
export const ojo = e => e.vista === 'frente' ? [e.H[0], e.H[1] + 3.4] : sumar(e.H, girar([7.5, 3.4], e.giro));

// Vista de frente (solo dominadas). Pose: {x, ys, m1, m2, p1, p2, e}.
export function esqueletoFrente(p) {
  const S = [[p.x - 15, p.ys], [p.x + 15, p.ys]], Ca = [[p.x - 7, p.ys + 31], [p.x + 7, p.ys + 31]];
  // Codos siempre hacia fuera.
  // Desde arriba (crol) el codo se da directamente: el brazo se ve acortado cuando apunta al fondo.
  const brazo = (i, m) => p.c1 ? {r: S[i], j: i ? p.c2 : p.c1, f: m} : resuelveFuera(S[i], m, i === 0 ? -1 : 1);
  return {vista: 'frente', x: p.x, ys: p.ys, e: p.e || 0, H: [p.x, p.ys - 18], S, Ca,
    brazos: [brazo(0, p.m1), brazo(1, p.m2)], pies: [p.p1, p.p2]};
}
function resuelveFuera(raiz, m, lado) {
  const l1 = LON.brazo, l2 = LON.antebrazo;
  let [tx, ty] = m, dx = tx - raiz[0], dy = ty - raiz[1], d = Math.hypot(dx, dy);
  const alcanza = d <= l1 + l2 + .3;
  if (d > l1 + l2 - .001) { const k = (l1 + l2 - .001) / d; tx = raiz[0] + dx * k; ty = raiz[1] + dy * k; d = l1 + l2 - .001; }
  const base = Math.atan2(ty - raiz[1], tx - raiz[0]);
  const c = Math.acos(lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const js = [base + c, base - c].map(a => [raiz[0] + l1 * Math.cos(a), raiz[1] + l1 * Math.sin(a)]);
  const j = lado < 0 ? (js[0][0] <= js[1][0] ? js[0] : js[1]) : (js[0][0] >= js[1][0] ? js[0] : js[1]);
  return {r: raiz, j, f: [tx, ty], alcanza};
}

// ---------- Dibujo ----------
const n1 = v => (Math.round(v * 10) / 10).toString();
const pt = p => `${n1(p[0])} ${n1(p[1])}`;
// Acorta el último tramo para que el trazo acabe bajo la mano o la bota y no asome por debajo.
const recorta = (pts, k) => {
  if (!k) return pts;
  const a = pts[pts.length - 2], b = pts[pts.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [...pts.slice(0, -1), [b[0] - (b[0] - a[0]) / d * k, b[1] - (b[1] - a[1]) / d * k]];
};
const trazo = (pts, w, color, k = 0) => {
  const d = 'M' + recorta(pts, k).map(pt).join('L');
  return `<path d="${d}" fill="none" stroke="${C.tinta}" stroke-width="${n1(w + ANCHO.borde)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const grupo = (p, r, dentro) => `<g transform="translate(${pt(p)}) rotate(${n1(r)})">${dentro}</g>`;
const mano = (p, lejos) => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${LON.mano}" fill="${lejos ? C.pielOsc : C.piel}" stroke="${C.tinta}" stroke-width="1.8"/>`;

const BOTA_SVG = (lejos) => `<path d="M-5.5 -3.5L3.5 -3.5Q12.5 -3 13.5 2.5L13.5 5.5L-6.5 5.5Q-7.5 0 -5.5 -3.5Z" fill="${lejos ? '#1c1916' : C.bota}" stroke="${C.tinta}" stroke-width="1.8" stroke-linejoin="round"/>` +
  `<path d="M-6 5.5H13" stroke="${C.suela}" stroke-width="1.6"/>`;

function tronco(mochila) {
  return (mochila ? `<rect x="-22" y="-37" width="14" height="32" rx="4.5" fill="${C.mochila}" stroke="${C.tinta}" stroke-width="2"/>` +
      `<path d="M-21 -26H-9M-22 -14H-8" stroke="${C.mochilaOsc}" stroke-width="2"/><rect x="-21" y="-42" width="12" height="7" rx="3.5" fill="${C.verdeOsc}" stroke="${C.tinta}" stroke-width="1.8"/>` : '') +
    `<path d="M-10.5 5C-13 -8 -13 -27 -11 -33Q-8 -40.5 0.5 -40.5Q11.5 -40.5 12.5 -32C14 -20 14 -6 11.5 5Q10.5 8.5 6 8.5L-6 8.5Q-10.5 8.5 -10.5 5Z" fill="${C.verde}" stroke="${C.tinta}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="M-12.2 -3.5L13.4 -3.5L13 1.8L-11.8 1.8Z" fill="${C.cinto}"/>` +
    `<rect x="8" y="-4.4" width="5" height="7" rx="1.2" fill="${C.hebilla}" stroke="${C.tinta}" stroke-width="1.2"/>` +
    `<path d="M2.5 -27H9V-21.5Q5.7 -19.7 2.5 -21.5Z" fill="none" stroke="${C.tinta}" stroke-width="1.2" opacity=".55"/>` +
    `<path d="M-2.5 -38.5L1.2 -33.5L4.8 -38.8" fill="none" stroke="${C.tinta}" stroke-width="1.3" opacity=".7"/>` +
    (mochila ? `<path d="M-8.5 -36Q-2 -30 -1 -6" fill="none" stroke="${C.mochilaOsc}" stroke-width="3" stroke-linecap="round"/>` : '');
}

function cabezaPerfil(esf) {
  const ojos = esf
    ? `<path d="M5.4 4.4L7.6 2.5L9.8 4.4" fill="none" stroke="${C.tinta}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<ellipse cx="7.5" cy="3.6" rx="1.9" ry="2.3" fill="${C.tinta}"/><circle cx="8.1" cy="2.8" r=".7" fill="#fff"/>`;
  const boca = esf ? `<path d="M8.4 10.6H12.6" stroke="${C.tinta}" stroke-width="1.7" stroke-linecap="round"/>`
    : `<path d="M8.2 10Q10.6 11.8 12.8 9.8" fill="none" stroke="${C.tinta}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<circle r="${LON.radio}" fill="${C.piel}" stroke="${C.tinta}" stroke-width="2.2"/>` +
    `<path d="M13.2 1Q17.6 3.6 13.4 6.2" fill="${C.piel}" stroke="${C.tinta}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M-14 1.5Q-9.5 4.5 -7 1.8L-7 -2Z" fill="#6b4a33"/>` +
    `<ellipse cx="5" cy="8.2" rx="2.7" ry="1.6" fill="${C.moflete}" opacity=".6"/>` + ojos + boca +
    `<path d="M-4 8Q-0.5 13.6 6.5 13.8" fill="none" stroke="${C.cinto}" stroke-width="1.5"/>` +
    `<path d="M-17 2.8C-18 -18 -3 -20.5 3.5 -19.6C13 -18.2 17 -11 17.2 -5.2L21.6 -3.7Q22.6 -1.5 20 -1L-16 4.4Z" fill="${C.casco}" stroke="${C.tinta}" stroke-width="2.1" stroke-linejoin="round"/>` +
    `<path d="M-15.6 -1.2Q0 -6.4 17 -5.4" fill="none" stroke="${C.verdeOsc}" stroke-width="1.6"/>` +
    `<path d="M-8 -14Q-1 -17.8 6 -16.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>`;
}

function perfil(e, ex) {
  const [b1, b2] = e.brazos, [p1, p2] = e.piernas;
  const brazo = (b, lejos) => trazo([b.r, b.j, b.f], ANCHO.brazo, lejos ? C.verdeOsc : C.verde, 3) + mano(b.f, lejos);
  const pierna = (s, lejos) => trazo([s.r, s.j, s.f], ANCHO.muslo, lejos ? C.verdeOsc : C.verde, 4) + grupo(s.f, s.pie, BOTA_SVG(lejos));
  return brazo(b2, true) + pierna(p2, true) +
    trazo([mas(e.P, 30, 180 - e.t), e.H], 8, C.piel) +
    grupo(e.P, e.t, tronco(ex.mochila)) +
    pierna(p1, false) +
    grupo(e.H, e.giro, cabezaPerfil(e.e > .5)) +
    brazo(b1, false);
}

function frente(e, nadador, delante = '') {
  const {x, ys, H} = e;
  const [hx, hy] = H;
  const piel = C.piel, ropa = nadador ? C.piel : C.verde;
  const piernas = e.Ca.map((c, i) => {
    const f = e.pies[i], rod = [(c[0] + f[0]) / 2 + (i ? 1.5 : -1.5), (c[1] + f[1]) / 2];
    const pie = nadador
      ? `<ellipse cx="${n1(f[0])}" cy="${n1(f[1] + 3)}" rx="4.6" ry="6.4" fill="${piel}" stroke="${C.tinta}" stroke-width="1.8"/>`
      : `<path d="M${n1(f[0] - 6)} ${n1(f[1] - 1)}h12q2.5 0 2.5 6h-17q0-6 2.5-6z" fill="${C.bota}" stroke="${C.tinta}" stroke-width="1.8"/>`;
    return trazo([c, rod, f], ANCHO.muslo, ropa, 3) + pie;
  }).join('');
  const torso = `<path d="M${x - 16} ${ys - 2}Q${x} ${ys - 9} ${x + 16} ${ys - 2}L${x + 13.5} ${ys + 33}Q${x} ${ys + 37} ${x - 13.5} ${ys + 33}Z" fill="${nadador ? piel : C.verde}" stroke="${C.tinta}" stroke-width="2.2" stroke-linejoin="round"/>` +
    (nadador
      ? `<path d="M${x - 14.3} ${ys + 24}L${x + 14.3} ${ys + 24}L${x + 13.5} ${ys + 33}Q${x} ${ys + 37} ${x - 13.5} ${ys + 33}Z" fill="${C.verdeOsc}" stroke="${C.tinta}" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<path d="M${x} ${ys + 2}V${ys + 20}" stroke="${C.pielOsc}" stroke-width="1.6" stroke-linecap="round"/>`
      : `<path d="M${x - 14.6} ${ys + 25}L${x + 14.6} ${ys + 25}L${x + 14.1} ${ys + 30.5}L${x - 14.1} ${ys + 30.5}Z" fill="${C.cinto}"/>` +
        `<rect x="${x - 3.5}" y="${ys + 24}" width="7" height="7.5" rx="1.3" fill="${C.hebilla}" stroke="${C.tinta}" stroke-width="1.2"/>` +
        `<path d="M${x - 5} ${ys - 5}L${x} ${ys + 1}L${x + 5} ${ys - 5}" fill="none" stroke="${C.tinta}" stroke-width="1.3" opacity=".7"/>`);
  const esf = e.e > .5;
  const cuello = `<path d="M${hx - 4} ${hy + 8}h8v12h-8z" fill="${piel}" stroke="${C.tinta}" stroke-width="1.8"/>`;
  const orejas = [-1, 1].map(d => `<ellipse cx="${n1(hx + d * 13.4)}" cy="${n1(hy + 4)}" rx="3" ry="3.8" fill="${piel}" stroke="${C.tinta}" stroke-width="1.8"/>`).join('');
  let cabeza;
  if (nadador) {
    // Visto desde arriba: nuca con gorro y la cinta de las gafas.
    cabeza = cuello + orejas +
      `<circle cx="${n1(hx)}" cy="${n1(hy)}" r="13.5" fill="#d8452f" stroke="${C.tinta}" stroke-width="2.2"/>` +
      `<path d="M${n1(hx - 13.2)} ${n1(hy + 3)}Q${n1(hx)} ${n1(hy + 6.5)} ${n1(hx + 13.2)} ${n1(hy + 3)}" fill="none" stroke="${C.tinta}" stroke-width="2.4"/>` +
      `<path d="M${n1(hx - 7)} ${n1(hy - 9)}q7-4 13 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>`;
  } else {
    const ojos = [-5, 5].map(d => esf
      ? `<path d="M${n1(hx + d - 2.2)} ${n1(hy + 4.6)}l2.2-2l2.2 2" fill="none" stroke="${C.tinta}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<ellipse cx="${n1(hx + d)}" cy="${n1(hy + 3.6)}" rx="1.9" ry="2.3" fill="${C.tinta}"/><circle cx="${n1(hx + d + .6)}" cy="${n1(hy + 2.8)}" r=".7" fill="#fff"/>`).join('');
    cabeza = cuello + orejas +
      `<circle cx="${n1(hx)}" cy="${n1(hy)}" r="13.5" fill="${piel}" stroke="${C.tinta}" stroke-width="2.2"/>` +
      [-1, 1].map(d => `<ellipse cx="${n1(hx + d * 8)}" cy="${n1(hy + 8.2)}" rx="2.5" ry="1.5" fill="${C.moflete}" opacity=".6"/>`).join('') + ojos +
      (esf ? `<path d="M${n1(hx - 2.5)} ${n1(hy + 10.4)}h5" stroke="${C.tinta}" stroke-width="1.7" stroke-linecap="round"/>`
        : `<path d="M${n1(hx - 3)} ${n1(hy + 9.6)}q3 2.2 6 0" fill="none" stroke="${C.tinta}" stroke-width="1.6" stroke-linecap="round"/>`) +
      `<path d="M${n1(hx - 17)} ${n1(hy + 2.5)}C${n1(hx - 17)} ${n1(hy - 21.5)} ${n1(hx + 17)} ${n1(hy - 21.5)} ${n1(hx + 17)} ${n1(hy + 2.5)}Q${n1(hx)} ${n1(hy - 1.6)} ${n1(hx - 17)} ${n1(hy + 2.5)}Z" fill="${C.casco}" stroke="${C.tinta}" stroke-width="2.1" stroke-linejoin="round"/>` +
      `<path d="M${n1(hx - 9)} ${n1(hy - 13)}q8-4.5 15-1" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".35"/>`;
  }
  // Lo que va «delante» (la barra de dominadas) se pinta sobre el cuerpo y bajo las manos, que la agarran.
  const brazos = e.brazos.map(b => trazo([b.r, b.j, b.f], ANCHO.brazo, nadador ? piel : C.verde, 3)).join('');
  return piernas + torso + cabeza + brazos + delante + e.brazos.map(b => mano(b.f, false)).join('');
}

// ---------- Escenarios ----------
const SUELO = `<path d="M8 150H232" stroke="${C.tinta}" stroke-width="2.5" stroke-linecap="round"/>`;
// Almohadilla de las flexiones: bajo la barbilla en la posición de abajo.
export const PAD = {x: 133, y: 131, w: 20, h: 19};
// La barra de dominadas va delante del cuerpo: al subir, la cabeza pasa por detrás.
const BARRA = `<path d="M52 36H188" stroke="${C.tinta}" stroke-width="5" stroke-linecap="round"/><path d="M54 35H186" stroke="#8a968d" stroke-width="1.3" stroke-linecap="round"/>`;
const ATREZO = {
  suelo: SUELO,
  almohadilla: SUELO + `<rect x="${PAD.x}" y="${PAD.y}" width="${PAD.w}" height="${PAD.h}" rx="3" fill="#f2b33d" stroke="${C.tinta}" stroke-width="1.8"/><path d="M${PAD.x + 3} ${PAD.y + 5}H${PAD.x + PAD.w - 3}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`,
  barra: SUELO + `<path d="M58 150V30M182 150V30" stroke="#55655a" stroke-width="5" stroke-linecap="round"/>`,
  pista: SUELO + `<g class="f-desliza"><path d="M0 159H60M90 159H150M180 159H240M270 159H330" stroke="#c2412d" stroke-width="3"/></g>`,
  conos: SUELO + `<g class="f-desliza"><path d="M20 150l6-16 6 16zM110 150l6-16 6 16zM200 150l6-16 6 16zM290 150l6-16 6 16z" fill="#f2b33d" stroke="${C.tinta}" stroke-width="1.5" stroke-linejoin="round"/></g>`,
  piscina: `<rect x="0" y="0" width="240" height="170" fill="#7fb7c9"/><path d="M0 22H240M0 148H240" stroke="#f2f2ea" stroke-width="3" stroke-dasharray="10 8"/>` +
    `<g class="f-desliza"><path d="M10 50q8-4 16 0M100 40q8-4 16 0M190 54q8-4 16 0M280 44q8-4 16 0M40 126q8-4 16 0M130 132q8-4 16 0M220 124q8-4 16 0M310 130q8-4 16 0" fill="none" stroke="#e9f5f8" stroke-width="2" stroke-linecap="round"/></g>`,
  ruta: SUELO + `<g class="f-desliza"><path d="M30 150q5-6 10 0M130 150q4-5 8 0M230 150q5-6 10 0M330 150q4-5 8 0" fill="none" stroke="#4c5b50" stroke-width="2"/></g>`
};

// ---------- Poses ----------
// Cuerpo recto apoyado en las puntas de los pies (flexiones, plancha y burpee): la punta queda fija.
const PUNTA = [50, 150];
export function cuerpoRecto({t, hd = -14, e = 0}, codos = false, punta = PUNTA, ik = false) {
  const K = -t, r = 58;
  const tobillo = sumar(punta, girar(BOTA.punta, r).map(v => -v));
  const P = mas(tobillo, LON.muslo + LON.pierna - (ik ? .01 : 0), 180 + K);
  const S = mas(P, LON.hombro, 180 - t);
  const pierna = ik ? {to: tobillo} : [K, K];
  const pose = {x: P[0], y: P[1], t, hd, e, l1: pierna, l2: ik ? {to: [tobillo[0] + 2, tobillo[1]]} : pierna, pf1: r, pf2: r};
  if (codos) { pose.a1 = [0, 90]; pose.a2 = [0, 90]; }
  else { pose.a1 = {to: [S[0] - 2, 150 - LON.mano]}; pose.a2 = {to: [S[0] - 6, 150 - LON.mano]}; }
  return pose;
}
const pie = (x, y = 144.5) => ({to: [x, y]});
const ciclo = (claves, ms) => claves.map(k => [k, ms]);

// Carrera: empuje, cruce, empuje contrario y cruce, con el tronco algo adelantado.
const correr = (t, y1, y2, [a, b, c, d]) => [
  {x: 118, y: y1, t, hd: -t + 2, l1: [-a, -a - 22], l2: [b, b - 70], a1: [40, 115], a2: [-38, 45]},
  {x: 118, y: y2, t, hd: -t + 2, l1: [d, d - 100], l2: [c, c - 22], a1: [4, 88], a2: [4, 88]},
  {x: 118, y: y1, t, hd: -t + 2, l1: [b, b - 70], l2: [-a, -a - 22], a1: [-38, 45], a2: [40, 115]},
  {x: 118, y: y2, t, hd: -t + 2, l1: [c, c - 22], l2: [d, d - 100], a1: [4, 88], a2: [4, 88]}
];

// Crol visto desde arriba (vista de frente girada 90°): cada brazo entra delante, tira bajo el cuerpo,
// empuja hasta la cadera y vuelve por fuera; el otro va medio ciclo detrás.
const nadar = (() => {
  // Brazo izquierdo (hombro en 105, 61.5): entrada, tracción, empuje junto a la cadera y recobro por fuera.
  const C = [[98, 44], [92, 48], [90, 61], [97, 82], [91, 77], [85, 62]];
  const M = [[93, 27], [91, 60], [97, 77], [99, 98], [86, 88], [80, 45]];
  const espejo = ([x, y]) => [240 - x, y];
  return [0, 1, 2, 3, 4, 5].map(i => [{x: 120, ys: 61.5, c1: C[i], m1: M[i], c2: espejo(C[(i + 3) % 6]), m2: espejo(M[(i + 3) % 6]),
    p1: [113, 140.5 + (i % 2 ? 3 : -3)], p2: [127, 140.5 + (i % 2 ? -3 : 3)], e: 0}, 340]);
})();

const DE_PIE = {x: 112, y: 96.6, t: 0, hd: 0, l1: pie(115), l2: pie(110), a1: [3, 12], a2: [-3, 8]};
const SUELO_PIE = {pf1: 0, pf2: 0};
const PLANCHA_BURPEE = cuerpoRecto({t: 72, hd: -16}, false, [62.5, 150], true);
// En el salto atrás las rodillas pasan bajo la cadera con los pies recogidos, sin tocar el suelo.
const ENCOGIDO = {x: 110, y: 117, t: 75, hd: -26, pf1: 70, pf2: 70, l1: [2, -146], l2: [-4, -150], a1: PLANCHA_BURPEE.a1, a2: PLANCHA_BURPEE.a2};
const DESPEGUE = {x: 110, y: 120, t: 70, hd: -28, pf1: 40, pf2: 40, l1: [52, -96], l2: [48, -100], a1: PLANCHA_BURPEE.a1, a2: PLANCHA_BURPEE.a2};
const AGACHADO = {x: 110, y: 126, t: 55, hd: -30, pf1: 0, pf2: 0, l1: pie(112), l2: pie(109), a1: PLANCHA_BURPEE.a1, a2: PLANCHA_BURPEE.a2};

export const EJERCICIOS = {
  flexiones: {atrezo: 'almohadilla', gen: p => cuerpoRecto(p), fases: [0, 1, 2, 3],
    f: [[{t: 71, hd: -12, e: 0}, 650], [{t: 77, hd: -18, e: .3}, 420], [{t: 83, hd: -22, e: 1}, 380], [{t: 77, hd: -16, e: 1}, 500]]},
  plancha: {atrezo: 'suelo', gen: p => cuerpoRecto(p, true), fases: [0, 1],
    f: [[{t: 82.7, hd: -14, e: 1}, 1500], [{t: 82.3, hd: -14, e: 1}, 1500]]},
  carrera: {atrezo: 'pista', fases: [0, 1, 2, 3], f: ciclo(correr(10, 93.5, 95.5, [24, 52, 8, 4]), 230)},
  sprint: {atrezo: 'conos', fases: [0, 1, 2, 3], f: ciclo(correr(16, 93, 95.6, [30, 64, 10, 8]), 160)},
  marcha: {atrezo: 'ruta', mochila: true, fases: [0, 1, 2, 3], f: ciclo([
    {x: 116, y: 97.6, t: 9, hd: -7, l1: [22, 20], l2: [-18, -30], a1: [-20, -6], a2: [22, 38]},
    {x: 116, y: 94.5, t: 9, hd: -7, l1: [3, 0], l2: [14, -50], a1: [0, 12], a2: [0, 12]},
    {x: 116, y: 97.6, t: 9, hd: -7, l1: [-18, -30], l2: [22, 20], a1: [22, 38], a2: [-20, -6]},
    {x: 116, y: 94.5, t: 9, hd: -7, l1: [14, -50], l2: [3, 0], a1: [0, 12], a2: [0, 12]}], 520)},
  natacion: {atrezo: 'piscina', vista: 'frente', nadador: true, giro: 90, fases: [0, 2, 3, 5], f: nadar},
  sentadilla: {atrezo: 'suelo', fases: [0, 1, 2], f: [
    [{...DE_PIE, ...SUELO_PIE, a1: [70, 80], a2: [70, 80]}, 750],
    [{x: 100, y: 110, t: 24, hd: -18, ...SUELO_PIE, l1: pie(115), l2: pie(110), a1: [82, 88], a2: [82, 88]}, 450],
    [{x: 88, y: 121, t: 40, hd: -30, ...SUELO_PIE, l1: pie(115), l2: pie(110), a1: [90, 92], a2: [90, 92]}, 750]]},
  salto: {atrezo: 'suelo', fases: [0, 1, 2, 3, 4], f: [
    [{...DE_PIE, ...SUELO_PIE}, 450],
    [{x: 98, y: 116, t: 34, hd: -26, ...SUELO_PIE, l1: pie(115), l2: pie(110), a1: [-55, -40], a2: [-55, -40]}, 260],
    [{x: 114, y: 80, t: 0, hd: -4, e: 1, pf1: 50, pf2: 50, l1: pie(117, 129), l2: pie(113, 129), a1: [112, 140], a2: [104, 130]}, 320],
    [{x: 112, y: 95.5, t: 4, hd: -4, ...SUELO_PIE, l1: pie(115), l2: pie(110), a1: [60, 75], a2: [55, 70]}, 300],
    [{x: 102, y: 110, t: 22, hd: -18, ...SUELO_PIE, l1: pie(115), l2: pie(110), a1: [40, 70], a2: [35, 65]}, 520]]},
  zancada: {atrezo: 'suelo', fases: [1, 2, 3], f: [
    [{...DE_PIE, ...SUELO_PIE, a1: {to: [116, 100]}, a2: {to: [112, 100]}}, 450],
    [{x: 118, y: 98, t: 0, hd: 0, pf1: 10, pf2: 0, l1: pie(138, 134), l2: pie(108), a1: {to: [122, 101]}, a2: {to: [118, 101]}}, 380],
    [{x: 123, y: 109, t: 0, hd: 0, pf1: 0, pf2: 40, l1: pie(150), l2: pie(94, 141), a1: {to: [127, 112]}, a2: {to: [123, 112]}}, 450],
    [{x: 124, y: 121, t: 0, hd: 0, e: 1, pf1: 0, pf2: 62, l1: pie(150), l2: pie(88, 139.5), a1: {to: [128, 124]}, a2: {to: [124, 124]}}, 700],
    [{x: 118, y: 98, t: 0, hd: 0, pf1: 10, pf2: 0, l1: pie(138, 134), l2: pie(108), a1: {to: [122, 101]}, a2: {to: [118, 101]}}, 380]]},
  dominadas: {atrezo: 'barra', vista: 'frente', fases: [0, 1, 2], f: [
    [{x: 120, ys: 71.5, m1: [94, 36], m2: [146, 36], p1: [114, 126], p2: [126, 126], e: 0}, 700],
    [{x: 120, ys: 55, m1: [94, 36], m2: [146, 36], p1: [114, 109.5], p2: [126, 109.5], e: 1}, 420],
    [{x: 120, ys: 39, m1: [94, 36], m2: [146, 36], p1: [114, 93.5], p2: [126, 93.5], e: 1}, 600]]},
  burpee: {atrezo: 'suelo', fases: [0, 1, 4, 7, 8], f: [
    [{...DE_PIE, ...SUELO_PIE, l1: pie(115), l2: pie(112), a1: {to: [115, 101]}, a2: {to: [111, 101]}}, 380],
    [AGACHADO, 200],
    [DESPEGUE, 110],
    [ENCOGIDO, 150],
    [PLANCHA_BURPEE, 420],
    [ENCOGIDO, 150],
    [DESPEGUE, 110],
    [AGACHADO, 220],
    [{x: 112, y: 76, t: 0, hd: -4, e: 1, pf1: 50, pf2: 50, l1: pie(115, 125.9), l2: pie(112, 125.9), a1: {to: [143, 27]}, a2: {to: [139, 29]}}, 420]]}
};

// ---------- Tiempo ----------
const LIMBS = new Set(['a1', 'a2', 'l1', 'l2']);
function mezcla(a, b, k, clave) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (LIMBS.has(clave)) return a.map((v, i) => v + norm(b[i] - v) * k);
    return a.map((v, i) => mezcla(v, b[i], k));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {};
    for (const c in a) o[c] = c in b ? mezcla(a[c], b[c], k, c) : a[c];
    return o;
  }
  return k < .5 ? a : b;
}
const suave = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;

export function poseEn(ex, ms) {
  const fr = ex.f, total = fr.reduce((a, b) => a + b[1], 0) || 1;
  let t = ((ms % total) + total) % total;
  for (let i = 0; i < fr.length; i++) {
    const [a, d] = fr[i];
    if (t < d || i === fr.length - 1) {
      const [pa, pb] = igualaFormas(ex, completa(ex, a), completa(ex, fr[(i + 1) % fr.length][0]));
      return mezcla(pa, pb, d ? suave(Math.min(1, t / d)) : 0);
    }
    t -= d;
  }
  return completa(ex, fr[0][0]);
}
// Si un miembro va por ángulos en una clave y con apoyo en la siguiente, los dos pasan a ángulos
// para que el paso entre ambas sea un giro de las articulaciones y no un salto.
function igualaFormas(ex, a, b) {
  if (ex.vista === 'frente') return [a, b];
  let ea, eb;
  const angs = (e, c) => { const m = c[0] === 'a' ? e.brazos[c[1] - 1] : e.piernas[c[1] - 1]; return [m.sup, m.inf]; };
  for (const c of LIMBS) {
    if (Array.isArray(a[c]) === Array.isArray(b[c])) continue;
    ea ??= esqueleto(a); eb ??= esqueleto(b);
    if (!Array.isArray(a[c])) a = {...a, [c]: angs(ea, c)};
    if (!Array.isArray(b[c])) b = {...b, [c]: angs(eb, c)};
  }
  return [a, b];
}
// Los ejercicios con generador guardan solo parámetros; aquí se convierten en una pose completa.
function completa(ex, p) { return ex.gen ? ex.gen(p) : p; }
export const tiempoDeClave = (ex, i) => ex.f.slice(0, i).reduce((a, b) => a + b[1], 0);
export const esqueletoDe = (ex, pose) => ex.vista === 'frente' ? esqueletoFrente(pose) : esqueleto(pose);
export function dibujo(clave, ms) {
  const ex = EJERCICIOS[clave], e = esqueletoDe(ex, poseEn(ex, ms));
  if (e.vista !== 'frente') return perfil(e, ex);
  const svg = frente(e, ex.nadador, ex.atrezo === 'barra' ? BARRA : '');
  return ex.giro ? `<g transform="rotate(${ex.giro} 120 85)">${svg}</g>` : svg;
}

const caja = (clave, cls, attrs, dentro) =>
  `<svg class="f-anim ${cls} f-${clave}" viewBox="0 0 240 170" ${attrs}>${dentro}</svg>`;

// Fotograma fijo de una fase (para las fases explicadas y para quien prefiere menos movimiento).
export function fotograma(clave, i) {
  const ex = EJERCICIOS[clave], fases = ex.fases || ex.f.map((_, k) => k);
  const ms = tiempoDeClave(ex, fases[Math.min(i, fases.length - 1)]);
  const quieto = s => (s || '').replace(/f-desliza/g, 'f-quieto');
  return caja(clave, 'f-fijo', 'aria-hidden="true"', quieto(ATREZO[ex.atrezo]) + `<g class="f-pj">${dibujo(clave, ms)}</g>`);
}

const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const activas = new Set();
// Monta una animación en un contenedor. Devuelve una función para pararla.
export function animar(el, clave) {
  const ex = EJERCICIOS[clave]; if (!ex) return () => {};
  el.innerHTML = caja(clave, '', `role="img" aria-label="${el.dataset.alt || ''}"`, ATREZO[ex.atrezo] + '<g class="f-pj"></g>');
  const g = el.querySelector('.f-pj');
  const pinta = ms => { g.innerHTML = dibujo(clave, ms); };
  if (reducido()) { pinta(tiempoDeClave(ex, (ex.fases || [0, 1])[1] ?? 0)); return () => {}; }
  let id = 0, visible = true;
  const t0 = performance.now();
  const bucle = now => { if (visible) pinta(now - t0); id = requestAnimationFrame(bucle); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; }) : null;
  io?.observe(el);
  id = requestAnimationFrame(bucle);
  const parar = () => { cancelAnimationFrame(id); io?.disconnect(); activas.delete(parar); };
  activas.add(parar);
  return parar;
}
export const pararTodas = () => [...activas].forEach(f => f());
