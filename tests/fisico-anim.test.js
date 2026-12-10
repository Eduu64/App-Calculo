// Comprueba las animaciones de preparación física: articulaciones dentro de su rango,
// nada por debajo del suelo y ninguna parte del cuerpo atravesando otra.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EJERCICIOS, poseEn, esqueletoDe, tiempoDeClave, flexion, norm, puntosBota, ojo, barbilla, LON, PAD} from '../src/app/fisico-anim.js';

const MUESTRAS = 160;
const SUELO = 150.8;
const MEDIO_BRAZO = (8.5 + 3.2) / 2, MEDIO_MUSLO = (11 + 3.2) / 2;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function distSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
  const k = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
  return dist(p, [a[0] + k * dx, a[1] + k * dy]);
}
const distMiembro = (p, m) => Math.min(distSeg(p, m.r, m.j), distSeg(p, m.j, m.f));

export function revisar(clave) {
  const ex = EJERCICIOS[clave], fallos = [], total = ex.f.reduce((a, b) => a + b[1], 0);
  const mal = (ms, txt) => fallos.push(`${clave} @${Math.round(ms)}ms: ${txt}`);
  let previo = null, minPad = Infinity;
  const claves = new Set(ex.f.map((_, i) => Math.round(tiempoDeClave(ex, i))));
  const tiempos = [...new Set([...Array.from({length: MUESTRAS + 1}, (_, i) => total * i / MUESTRAS), ...claves])].sort((a, b) => a - b);
  for (const ms of tiempos) {
    const e = esqueletoDe(ex, poseEn(ex, ms));
    // Los apoyos se exigen en los fotogramas clave; entre medias el brazo puede ir estirado hacia ellos.
    const clave_ = claves.has(Math.round(ms));
    if (clave_) for (const m of e.brazos) if (m.alcanza === false) mal(ms, 'una mano no llega a su apoyo');
    if (e.vista === 'frente') {
      e.brazos.forEach((b, k) => {
        const d = distMiembro(e.H, b);
        if (d < 13.5 + MEDIO_BRAZO - .5) mal(ms, `el brazo ${k + 1} toca la cabeza (${d.toFixed(1)})`);
        // El codo queda al lado de fuera de la línea hombro-mano.
        const dx = b.f[0] - b.r[0], dy = b.f[1] - b.r[1], l = dx * dx + dy * dy || 1;
        const u = ((b.j[0] - b.r[0]) * dx + (b.j[1] - b.r[1]) * dy) / l;
        const hacia = (b.j[0] - (b.r[0] + u * dx)) * (k === 0 ? -1 : 1);
        if (b.alcanza !== undefined && hacia < -1) mal(ms, `el codo ${k + 1} no apunta hacia fuera`);
      });
    } else {
      const t = e.t;
      e.piernas.forEach((s, k) => {
        if (clave_ && !s.alcanza) mal(ms, `el pie ${k + 1} no llega a su apoyo`);
        const fx = flexion('pierna', s.sup, s.inf);
        if (fx < -2 || fx > 160) mal(ms, `rodilla ${k + 1} fuera de rango (${fx.toFixed(0)}°)`);
        const cadera = norm(s.sup + t);
        if (cadera < -45 || cadera > 135) mal(ms, `cadera ${k + 1} fuera de rango (${cadera.toFixed(0)}°)`);
        const bota = puntosBota(s);
        const fondo = Math.max(...bota.map(q => q[1]));
        if (fondo > SUELO) mal(ms, `la bota ${k + 1} se mete en el suelo (${fondo.toFixed(1)})`);
        if (s.j[1] + MEDIO_MUSLO > SUELO) mal(ms, `la rodilla ${k + 1} se mete en el suelo`);
        const dCab = distMiembro(e.H, s);
        if (dCab < LON.radio + MEDIO_MUSLO) mal(ms, `la pierna ${k + 1} toca la cabeza`);
        const dTr = distSeg(s.j, e.P, e.N);
        if (dTr < 11.5) mal(ms, `la rodilla ${k + 1} atraviesa el tronco (${dTr.toFixed(1)})`);
      });
      e.brazos.forEach((b, k) => {
        const fx = flexion('brazo', b.sup, b.inf);
        if (fx < -2 || fx > 160) mal(ms, `codo ${k + 1} fuera de rango (${fx.toFixed(0)}°)`);
        const hombro = norm(b.sup + t);
        if (hombro < -75 || hombro > 178) mal(ms, `hombro ${k + 1} fuera de rango (${hombro.toFixed(0)}°)`);
        if (b.f[1] + LON.mano > SUELO || b.j[1] + MEDIO_BRAZO > SUELO) mal(ms, `el brazo ${k + 1} se mete en el suelo`);
      });
      const cerca = e.brazos[0];
      const dOjo = distMiembro(ojo(e), cerca);
      if (dOjo < MEDIO_BRAZO + 2.5) mal(ms, `el brazo tapa el ojo (${dOjo.toFixed(1)})`);
      const dCab = distMiembro(e.H, cerca);
      if (dCab < LON.radio + MEDIO_BRAZO - 3) mal(ms, `el brazo cruza la cabeza (${dCab.toFixed(1)})`);
      if (e.H[1] + LON.radio > SUELO) mal(ms, 'la cabeza se mete en el suelo');
      if (ex.atrezo === 'almohadilla') {
        const b = barbilla(e);
        // Distancia de la cabeza a la almohadilla: no debe meterse dentro.
        const cx = Math.max(PAD.x, Math.min(e.H[0], PAD.x + PAD.w)), cy = Math.max(PAD.y, Math.min(e.H[1], PAD.y + PAD.h));
        const dPad = dist(e.H, [cx, cy]) - LON.radio;
        if (dPad < -1.2) mal(ms, `la cabeza se mete en la almohadilla (${dPad.toFixed(1)})`);
        minPad = Math.min(minPad, dPad);
        for (const m of e.brazos) if (m.f[0] + LON.mano > PAD.x + .5) mal(ms, 'una mano pisa la almohadilla');
        void b;
      }
    }
    // Dentro del cuadro.
    const pts = [e.H, ...e.brazos.flatMap(m => [m.j, m.f])];
    if (e.vista !== 'frente') pts.push(...e.piernas.flatMap(m => [m.j, m.f]));
    if (!ex.giro) for (const q of pts) if (q[0] < 4 || q[0] > 236 || q[1] < 4) mal(ms, 'algo se sale del cuadro');
    if (!ex.giro && e.H[1] - 21 < 0) mal(ms, 'el casco se sale por arriba');
    // Sin saltos bruscos entre muestras.
    if (previo) {
      const salto = Math.max(dist(previo.H, e.H), ...e.brazos.map((m, k) => dist(m.f, previo.brazos[k].f)));
      if (salto > 18) mal(ms, `salto brusco de ${salto.toFixed(0)} px`);
    }
    previo = e;
  }
  if (ex.atrezo === 'almohadilla' && minPad > 1.5) fallos.push(`${clave}: la cabeza no llega a la almohadilla (${minPad.toFixed(1)} px)`);
  return fallos;
}

test('animaciones de preparación física: sin solapes ni articulaciones imposibles', () => {
  const fallos = Object.keys(EJERCICIOS).flatMap(revisar);
  assert.deepEqual(fallos, []);
});

test('cada ejercicio tiene un fotograma por fase explicada', () => {
  for (const [k, ex] of Object.entries(EJERCICIOS)) for (const i of ex.fases) assert.ok(ex.f[i], `${k}: fase ${i}`);
});
