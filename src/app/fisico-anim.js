// Animaciones propias de los ejercicios: un soldado caricaturizado dibujado en SVG.
// El esqueleto se calcula a partir de una pose (pelvis, inclinación del tronco, cabeza y cada miembro)
// y se viste encima: cabeza, tronco y botas se dibujan en coordenadas locales y se giran enteras,
// así el dibujo no se deforma. Los miembros con un punto de apoyo se resuelven con cinemática
// inversa eligiendo siempre la flexión anatómica (codo hacia atrás, rodilla hacia delante).
// Las comprobaciones de solapes y límites articulares están en tests/fisico-anim.test.js.

export const LON = {hombro: 31, cuello: 34, cabeza: 18, radio: 14, muslo: 25, pierna: 25, brazo: 19, antebrazo: 18, mano: 5};
const ANCHO = {muslo: 11, pierna: 10, brazo: 8.5, antebrazo: 8, borde: 3.2};
const C = {
  tinta: '#142d37', verde: '#39644c', verdeOsc: '#264d43', piel: '#ecaa74', pielOsc: '#bc7c55', bota: '#304757',
  suela: '#6d6156', casco: '#355748', cinto: '#2f3b22', hebilla: '#e5b93c', mochila: '#b9a46c', mochilaOsc: '#8f7d4c', moflete: '#ea8a72'
};
// La figura es de mujer o de hombre según lo elegido en la pantalla. El esqueleto y las posturas son los mismos.
let ELLA = false;
export const figura = sexo => { ELLA = sexo === 'M'; };
const PELO = '#6b3f2a', PELO_OSC = '#4a2a1c';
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
  const cuerpo = ELLA ? 'M-10.5 5C-11.5 0 -8.2 -9 -8.4 -14C-8.6 -21 -10.6 -27 -9.8 -32Q-7 -39.5 0.5 -39.5Q9.6 -39.5 10.6 -32C11.6 -25 12.4 -22 10.4 -15C9.4 -10 11.8 0 11.5 5Q10.5 8.5 6 8.5L-6 8.5Q-10.5 8.5 -10.5 5Z'
    : 'M-10.5 5C-13 -8 -13 -27 -11 -33Q-8 -40.5 0.5 -40.5Q11.5 -40.5 12.5 -32C14 -20 14 -6 11.5 5Q10.5 8.5 6 8.5L-6 8.5Q-10.5 8.5 -10.5 5Z';
  return (mochila ? `<rect x="-22" y="-37" width="14" height="32" rx="4.5" fill="${C.mochila}" stroke="${C.tinta}" stroke-width="2"/>` +
      `<path d="M-21 -26H-9M-22 -14H-8" stroke="${C.mochilaOsc}" stroke-width="2"/><rect x="-21" y="-42" width="12" height="7" rx="3.5" fill="${C.verdeOsc}" stroke="${C.tinta}" stroke-width="1.8"/>` : '') +
    `<path d="${cuerpo}" fill="${C.verde}" stroke="${C.tinta}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path d="${ELLA ? 'M-10 -3.5L10.9 -3.5L11.4 1.8L-10.6 1.8Z' : 'M-12.2 -3.5L13.4 -3.5L13 1.8L-11.8 1.8Z'}" fill="${C.cinto}"/>` +
    `<rect x="${ELLA ? 6 : 8}" y="-4.4" width="5" height="7" rx="1.2" fill="${C.hebilla}" stroke="${C.tinta}" stroke-width="1.2"/>` +
    `<path d="M2.5 -27H9V-21.5Q5.7 -19.7 2.5 -21.5Z" fill="none" stroke="${C.tinta}" stroke-width="1.2" opacity=".55"/>` +
    `<path d="M-2.5 -38.5L1.2 -33.5L4.8 -38.8" fill="none" stroke="${C.tinta}" stroke-width="1.3" opacity=".7"/>` +
    (mochila ? `<path d="M-8.5 -36Q-2 -30 -1 -6" fill="none" stroke="${C.mochilaOsc}" stroke-width="3" stroke-linecap="round"/>` : '');
}

// Equipación de entrenamiento. Se oscurece el lado lejano para distinguir el apoyo.
// Mujer: coleta que sale por detrás de la gorra, cara sin barba y pestañas. `vaiven` mece la coleta al moverse.
function cabezaElla(esf, vaiven) {
  return `<g stroke="#162b35" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
    <g transform="rotate(${n1(vaiven)} -13 -5)"><path d="M-12 -9Q-22 -9 -24 1Q-26 11 -20 18Q-19 12 -15 9Q-11 4 -11 -2Z" fill="${PELO}"/><path d="M-15 -5Q-21 -2 -21 9" fill="none" stroke="${PELO_OSC}" stroke-width="1.2"/><path d="M-15 -9L-12 -2" stroke="#d8452f" stroke-width="3.4"/></g>
    <path d="M-12 -3Q-7 -16 7 -10L12.5 -3L12.5 2L15 4.8L12.4 6Q12 13 5 13.6Q-7 13 -11 5Z" fill="#edaa75"/>
    <path d="M-12.5 4Q-17 -8 -7 -12Q6 -16 12 -7L8 -5Q2 -4 0 -2Q-2 2 -3 8Q-9 8 -12.5 4Z" fill="${PELO}"/>
    <path d="M-5 7Q-10 4.6 -7 1.4Q-4 -.6 -3 3" fill="#eaa272" stroke-width="1.3"/><circle cx="-5" cy="8.4" r="1.1" fill="#ffca59" stroke="none"/>
    <ellipse cx="4.6" cy="7.4" rx="2.5" ry="1.5" fill="${C.moflete}" stroke="none" opacity=".7"/>
    <path d="M8.4 9.8Q10 ${esf ? 9 : 10.9} 11.6 9.2" fill="none" stroke="#a8402f" stroke-width="1.7"/>
    <path d="M4.6 -1.6Q7 -3 9.6 -1.6" fill="none" stroke-width="1.4"/>
    ${esf ? '<path d="M5 4L7 2L9 4" fill="none"/>' : '<ellipse cx="8" cy="3" rx="1.8" ry="2.5" stroke="none" fill="#162435"/><circle cx="8.6" cy="2.3" r=".65" fill="white" stroke="none"/><path d="M6.4 1.2L4.6 0M7.6 .4L6.8 -1" fill="none" stroke-width="1.1"/>'}
    <path d="M-14.5 -1Q-15 -15 -3 -17Q11 -18 14 -6L-1 -4.6Z" fill="#355748"/>
    <path d="M-10 -9Q-6 -15 2 -14" stroke="#799174" fill="none"/>
    <path d="M1 -5L14 -7L21 -4L9 -3Z" fill="#486852"/>
    <path d="M7 -12L10 -9" stroke="#ffca59"/>
  </g>`;
}
function cabezaPerfil(esf, vaiven = 0) {
  if (ELLA) return cabezaElla(esf, vaiven);
  return `<g stroke="#162b35" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-12 -3Q-7 -16 7 -10L13 -3L13 2L16 5L13 6Q13 14 5 14Q-9 13 -12 4Z" fill="#edaa75"/>
    <path d="M-11 -3Q-7 -14 0 -12L-1 6L5 12Q-10 10 -11 -3" stroke="none" fill="#c47b58"/>
    <path d="M-12 5Q-19 -9 -7 -12Q6 -16 13 -7L9 -4L0 -3L-2 4H-7Z" fill="#433630"/>
    <path d="M-6 7Q-12 4 -8 1Q-5 -1 -4 3" fill="#eaa272" stroke-width="1.35"/>
    <path d="M-4 4L2 8L6 7L13 7L11 12Q9 15 3 14L-4 10Z" fill="#4a3730" stroke-width="1"/>
    <path d="M8 10L11 ${esf?10:9}" stroke="#ffe0ac" stroke-width="1.3"/>
    <path d="M4 -1L10 0" fill="none" stroke-width="2.1"/>
    ${esf?'<path d="M5 4L7 2L9 4" fill="none"/>':'<ellipse cx="8" cy="3.1" rx="1.7" ry="2.3" stroke="none" fill="#162435"/><circle cx="8.6" cy="2.5" r=".55" fill="white" stroke="none"/>'}
    <path d="M-15 0Q-16 -15 -3 -17Q11 -18 14 -6L-1 -4Z" fill="#355748"/>
    <path d="M-10 -9Q-6 -15 2 -14" stroke="#799174" fill="none"/>
    <path d="M1 -5L14 -7L21 -4L9 -3Z" fill="#486852"/>
    <path d="M7 -12L10 -9" stroke="#ffca59"/>
  </g>`;
}
const unir = (a,b,t) => a.map((q,i)=>q+(b[i]-q)*t);
function manga(b,lejos) {
  const tono=lejos?'#c88058':'#f0ab73';
  return trazo([b.r,b.j,b.f],8,tono,3) +
    trazo([b.r,unir(b.r,b.j,.46)],10,lejos?'#21453d':'#3e7054') +
    grupo(unir(b.r,b.j,.51),-angulo(b.r,b.j),'<path d="M-4.8 0H4.8" stroke="#efb24b" stroke-width="2.5"/>') +
    (lejos?'':trazo([unir(b.j,b.f,.68),unir(b.j,b.f,.78)],8,'#213d46')) + mano(b.f,lejos);
}
function atletaPierna(s,lejos,marcha) {
  const fin=unir(s.r,s.j,.52);
  return trazo([s.r,s.j,s.f],9.2,marcha?'#475d44':lejos?'#b96c46':'#e69b68',3)
    + trazo([s.r,fin],12,lejos?'#172e38':'#234555')
    + trazo([unir(s.j,s.f,.58),s.f],8.3,lejos?'#aabdb5':'#eaf3db',3)
    + grupo(s.f,s.pie,BOTA_SVG(lejos)+`<path d="M-5 3H12" stroke="${lejos?'#7b907b':'#f6ba43'}" stroke-width="2.3"/><path d="M2 -1L5 0" stroke="#d3ddce" stroke-width="1.5"/>`);
}
function perfil(e, ex, vaiven) {
  const [b1,b2]=e.brazos, [p1,p2]=e.piernas;
  return manga(b2,true)+atletaPierna(p2,true,ex.mochila)
    + trazo([mas(e.P,30,180-e.t),e.H],8,C.piel)
    + grupo(e.P,e.t,tronco(ex.mochila)+`<path d="M-10 -26L-4 -9L10 -6L-10 -6Z" fill="#244637"/><path d="M-10 -5H11" stroke="#eabc62" stroke-width="1.6"/>`)
    + atletaPierna(p1,false,ex.mochila)
    + grupo(e.H,e.giro,cabezaPerfil(e.e>.64,vaiven))
    + manga(b1,false);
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
    return trazo([c,rod,f],10,piel,3)+trazo([c,unir(c,rod,.56)],11,'#214454')+pie;
  }).join('');
  const forma = ELLA ? `M${x - 15} ${ys - 2}Q${x} ${ys - 9} ${x + 15} ${ys - 2}C${x + 15} ${ys + 8} ${x + 10.5} ${ys + 14} ${x + 11} ${ys + 19}Q${x + 11.5} ${ys + 26} ${x + 14} ${ys + 33}Q${x} ${ys + 37} ${x - 14} ${ys + 33}Q${x - 11.5} ${ys + 26} ${x - 11} ${ys + 19}C${x - 10.5} ${ys + 14} ${x - 15} ${ys + 8} ${x - 15} ${ys - 2}Z` : `M${x - 16} ${ys - 2}Q${x} ${ys - 9} ${x + 16} ${ys - 2}L${x + 13.5} ${ys + 33}Q${x} ${ys + 37} ${x - 13.5} ${ys + 33}Z`;
  const torso = `<path d="${forma}" fill="${nadador ? ELLA ? '#214454' : piel : C.verde}" stroke="${C.tinta}" stroke-width="2.2" stroke-linejoin="round"/>` +
    (nadador && ELLA
      // Bañador de una pieza, con la espalda cruzada.
      ? `<path d="M${x - 9} ${ys - 4.5}L${x} ${ys + 9}L${x + 9} ${ys - 4.5}Q${x} ${ys - 7.5} ${x - 9} ${ys - 4.5}Z" fill="${piel}" stroke="${C.tinta}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${x - 10.4} ${ys + 19}Q${x - 11} ${ys + 25} ${x - 13} ${ys + 31}M${x + 10.4} ${ys + 19}Q${x + 11} ${ys + 25} ${x + 13} ${ys + 31}" stroke="#f6ba43" stroke-width="2" fill="none"/>`
      : nadador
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
  if(!nadador&&ELLA)cabeza=`<path d="M${n1(hx - 11)} ${n1(hy - 2)}Q${n1(hx - 19)} ${n1(hy + 12)} ${n1(hx - 12)} ${n1(hy + 23)}Q${n1(hx)} ${n1(hy + 17)} ${n1(hx + 12)} ${n1(hy + 23)}Q${n1(hx + 19)} ${n1(hy + 12)} ${n1(hx + 11)} ${n1(hy - 2)}Z" fill="${PELO}" stroke="${C.tinta}" stroke-width="1.8" stroke-linejoin="round"/>`+cabeza+grupo(H,0,'<path d="M-7.4 1.2L-9.4 -.2M7.4 1.2L9.4 -.2" stroke="#142d37" stroke-width="1.3" stroke-linecap="round"/><path d="M-3 10Q0 12.4 3 10" fill="none" stroke="#a8402f" stroke-width="1.8" stroke-linecap="round"/><path d="M-3 -10H3V-6H-3Z" fill="#ffcd64"/>');
  else if(!nadador)cabeza+=grupo(H,0,'<path d="M-13 6L-7 9L0 7L7 9L13 6Q10 16 0 15Q-10 15 -13 6" fill="#503527"/><path d="M-3 10H3" stroke="#ffe0b6" stroke-width="1.5"/><path d="M-12 -1Q0 -6 12 -1L8 1H-8Z" fill="#152f2c"/><path d="M-3 -10H3V-6H-3Z" fill="#ffcd64"/>');
  // Lo que va «delante» (la barra de dominadas) se pinta sobre el cuerpo y bajo las manos, que la agarran.
  const brazos = e.brazos.map(b => nadador?trazo([b.r,b.j,b.f],ANCHO.brazo,piel,3):manga(b,false)).join('');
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
};
// Fondos de la pista, la ruta y el gimnasio. Las marcas se desplazan con la zancada.
const paisaje = `<path fill="#d9eae6" d="M0 0H240V170H0Z"/>
  <circle cx="197" cy="32" r="18" fill="#ffda88"/>
  <path d="M0 87L53 42L93 77L137 53L165 68L195 56L240 86V148H0Z" fill="#aacdc5"/>
  <path d="M0 113L47 76L92 99L170 73L210 90L240 79V149H0Z" fill="#78a594"/>
  <path d="M0 122L60 112L142 119L240 105V149H0Z" fill="#577c69"/>
  <path d="M16 28H43Q41 21 34 22Q27 11 22 22Q15 23 16 28M133 20H155Q145 6 133 20" fill="#fffdf3" opacity=".8"/>`;
const sala = `<path fill="#e1ebe4" d="M0 0H240V170H0Z"/>
  <path d="M0 28H240M0 65H240M0 103H240M34 0V142M72 0V142M110 0V142M148 0V142M186 0V142M224 0V142" stroke="#ccded5" stroke-width=".8"/>
  <path d="M0 114H240V121H0Z" fill="#a2c2b3"/>
  <path d="M0 121H240V170H0Z" fill="#bacfc3"/>
  <path d="M0 150H240V170H0Z" fill="#93b3a5"/>
  <path d="M0 149H240M4 165H236" stroke="#edf6e9" stroke-width="1.4"/>
  <path d="M12 14H29M12 14V27M228 14H211M228 14V27" fill="none" stroke="#7ea195" stroke-width="1.5"/>`;
const pista = paisaje+`<path d="M0 126H240V170H0Z" fill="#cf7556"/>
  <path d="M0 128H240M0 151H240M0 166H240" stroke="#fff1d2" stroke-width="2"/>
  <path d="M0 117H240M0 121H240" stroke="#c4dbb8" stroke-width="2"/>`;
const fondo = (clave,ms) => {
  const t=ms/1000;
  if(clave==='natacion')return `<rect width="240" height="170" fill="#5bb2c6"/>
    <path d="M0 85H240" stroke="#34809f" stroke-width="8"/>
    <path d="M0 19H240M0 151H240" stroke="#f8efdb" stroke-width="6"/>
    <path d="M0 19H240M0 151H240" stroke="#de6842" stroke-width="6" stroke-dasharray="14 14" stroke-dashoffset="${(60*t)%28}"/>
    <g transform="translate(${-(60*t)%76} 0)">${[0,76,152,228,304].map(x=>`<path transform="translate(${x} 0)" d="M0 43q12 -6 22 0M36 116q12 -6 30 0M8 125l15 -2" stroke="#abe8ef" stroke-width="2" fill="none"/>`).join('')}</g>`;
  if(['marcha','carrera','sprint'].includes(clave)){
    const marcha=clave==='marcha', sprint=clave==='sprint';
    const desplazamiento=t*(marcha?39:sprint?168:108)%90;
    return (marcha?paisaje+'<path d="M0 128H240V170H0Z" fill="#cfbb8f"/>':pista)+
      `<g transform="translate(${-desplazamiento} 0)">${[0,90,180,270,360].map(x=>`<g transform="translate(${x} 0)">${marcha?
      '<path d="M0 157H15M19 157H28M56 136H69M20 140H26" stroke="#9e8558" stroke-width="2"/>':
      '<path d="M0 165L5 152H10L6 165Z" fill="#fff0d3"/>'}${sprint?'<path d="M38 138L45 121L52 138Z" fill="#f69736" stroke="#344541" stroke-width="1.4"/><path d="M42 130H48" stroke="#fff" stroke-width="3"/><path d="M36 139H54" stroke="#213f38" stroke-width="3"/>':''}</g>`).join('')}</g>`;
  }
  return sala+(clave==='dominadas'?ATREZO.barra:clave==='flexiones'?ATREZO.almohadilla:'');
};
function sombra(e,clave) {
  if(clave==='natacion')return '';
  const elevacion=Math.max(0,144-Math.max(...(e.piernas?e.piernas.map(s=>s.f[1]):e.pies.map(f=>f[1]))));
  const largo=['flexiones','plancha'].includes(clave);
  return `<ellipse cx="${largo?97:e.P?.[0]??120}" cy="151" rx="${largo?70:39-elevacion*.27}" ry="3.5" fill="#14292a" opacity="${.22-elevacion*.003}"/>`;
}
function estelas(e){
  return e.brazos.map(b=>grupo(b.f,0,`<path d="M-9 2Q-8 -10 1 -10M-12 9L-13 18M9 10L10 25" fill="none" stroke="#e1fbff" stroke-width="1.9" stroke-linecap="round" opacity=".8"/>`)).join('')+
  e.pies.map(f=>grupo(f,0,`<path d="M-3 6L-4 24M2 9L3 36" stroke="#d8fbff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`)).join('');
}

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
  {x: 118, y: y1, t, hd: -t + 4, l1: [-a, -a - 22], l2: [b, b - 70], a1: [40, 115], a2: [-38, 45]},
  {x: 118, y: y2, t, hd: -t + 2, l1: [d, d - 100], l2: [c, c - 22], a1: [4, 88], a2: [4, 88]},
  {x: 118, y: y1, t, hd: -t + 4, l1: [b, b - 70], l2: [-a, -a - 22], a1: [-38, 45], a2: [40, 115]},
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
    p1: [113, 140.5 + (i % 2 ? 3 : -3)], p2: [127, 140.5 + (i % 2 ? -3 : 3)], e: 0}, 270]);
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
  carrera: {atrezo: 'pista', fases: [0, 1, 2, 3], f: ciclo(correr(10, 90, 95.5, [24, 52, 8, 4]), 190)},
  sprint: {atrezo: 'conos', fases: [0, 1, 2, 3], f: ciclo(correr(16, 88, 95.6, [30, 64, 10, 8]), 145)},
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

// Hermite monótono para no hacer una pausa artificial en cada fotograma clave.
function continuo(prev,a,b,next,u,d0,d,d1) {
  if(typeof a==='number' && typeof b==='number') {
    const m=(b-a)/d;
    const pendiente=(p,q)=>p*q>0?2*p*q/(p+q):0;
    const va=pendiente((a-prev)/d0,m), vb=pendiente(m,(next-b)/d1);
    return a+(b-a)*u*u*(3-2*u)+d*u*(1-u)*((1-u)*va-u*vb);
  }
  if(a && b && typeof a==='object' && typeof b==='object'){
    const out=Array.isArray(a)?[]:{};
    for (const key of Object.keys(a))out[key]=continuo(prev?.[key],a[key],b[key],next?.[key],u,d0,d,d1);
    return out;
  }
  return u<.5?a:b;
}
export function poseEn(ex, ms) {
  const fr=ex.f, n=fr.length,total=fr.reduce((acc,b)=>acc+b[1],0)||1;
  let t=((ms%total)+total)%total;
  for(let i=0;i<n;i++){
    const [a,d]=fr[i];
    if(t<d||i===n-1){
      const u=Math.min(1,t/d), [b,d1]=fr[(i+1)%n], [prev,d0]=fr[(i+n-1)%n];
      if(ex===EJERCICIOS.burpee) {
        const [pa,pb]=igualaFormas(ex,completa(ex,a),completa(ex,b));
        const k=i===0||i===8?suave(u):u*.62+.38*suave(u);
        return mezcla(pa,pb,k);
      }
      const p=continuo(prev,a,b,fr[(i+2)%n][0],u,d0,d,d1);
      if(ex===EJERCICIOS.plancha)p.hd+=1.2*Math.sin(2*Math.PI*ms/total);
      return completa(ex,p);
    }
    t-=d;
  }
  return completa(ex,fr[0][0]);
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
const MECE = ['carrera', 'sprint', 'salto', 'burpee'];
export function dibujo(clave, ms) {
  const ex=EJERCICIOS[clave],e=esqueletoDe(ex,poseEn(ex,ms));
  if(e.vista!=='frente')return sombra(e,clave)+perfil(e,ex,ELLA?Math.sin(ms/(MECE.includes(clave)?95:420))*(MECE.includes(clave)?13:2.5):0);
  const svg=frente(e,ex.nadador,ex.atrezo==='barra'?BARRA:'');
  return ex.giro?`<g transform="rotate(${ex.giro} 120 85)">${estelas(e)}${svg}</g>`:sombra(e,clave)+svg;
}
const caja = (clave, cls, attrs, dentro) =>
  `<svg class="f-anim ${cls} f-${clave}" viewBox="0 0 240 170" ${attrs}>${dentro}</svg>`;

export function fotograma(clave,i) {
  const ex=EJERCICIOS[clave],fases=ex.fases||ex.f.map((_,k)=>k);
  const ms=tiempoDeClave(ex,fases[Math.min(i,fases.length-1)]);
  return caja(clave,'f-fijo','aria-hidden="true"',fondo(clave,ms)+dibujo(clave,ms));
}

const activas=new Set();
export function animar(el,clave) {
  const ex=EJERCICIOS[clave];
  if(!ex)return ()=>{};
  el.innerHTML=caja(clave,'','role="img"','<g class="f-entorno"></g><g class="f-pj"></g>');
  el.firstElementChild.setAttribute('aria-label',el.dataset.alt||'');
  const g=el.querySelector('.f-pj'),escenario=el.querySelector('.f-entorno');
  const movil=['carrera','sprint','marcha','natacion'].includes(clave);
  const pinta=ms=>{
    if(movil||!escenario.firstChild)escenario.innerHTML=fondo(clave,ms);
    g.innerHTML=dibujo(clave,ms);
  };
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let id=0,inicio=null,tiempo=0,anterior=-100,visible=false;
  const bucle=ahora=>{
    inicio??=ahora-tiempo;
    tiempo=ahora-inicio;
    if(ahora-anterior>=1000/30-1){pinta(tiempo);anterior=ahora;}
    id=requestAnimationFrame(bucle);
  };
  function sincronizar(){
    cancelAnimationFrame(id);
    inicio=null;
    if(reduce.matches)pinta(tiempoDeClave(ex,ex.fases[1]??0));
    else if(visible)id=requestAnimationFrame(bucle);
  }
  pinta(0);
  const io=new IntersectionObserver(([en])=>{visible=en.isIntersecting;sincronizar();});
  io.observe(el);
  reduce.addEventListener('change',sincronizar);
  const parar=()=>{cancelAnimationFrame(id);io.disconnect();reduce.removeEventListener('change',sincronizar);activas.delete(parar);};
  activas.add(parar);
  return parar;
}
export const pararTodas=()=>[...activas].forEach(f=>f());
