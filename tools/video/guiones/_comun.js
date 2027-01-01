// Piezas que comparten los guiones: portada, tabla, código, Gantt, fallos y resultado. Todas respetan el avance que se les pasa.
export const resultado = (g, s, y, a, x = 640, t = 46) => { g.c.font = `700 ${t}px Atkinson`; const w = g.c.measureText(s).width + 60; g.caja(x - w / 2, y - t * .87, w, t * 1.74, {rel: g.C.oro, a}); g.txt(s, x, y + 3, {t, a}); };
export const portada = (titulo, sub, chips) => g => {
  const {C} = g, n = chips.length, w = (1100 - (n - 1) * 30) / n; g.caja(0, 0, 1280, 720, {rel: C.tinta, r: 0});
  let t = 128; do { g.c.font = `600 ${t}px Barlow`; t -= 4; } while (g.c.measureText(titulo).width > 1100);
  g.txt(titulo, 90, 240, {t: t + 4, f: 'Barlow', w: 600, al: 'left', c: '#fff'}); g.txt(sub, 94, 340, {t: 34, w: 400, al: 'left', c: '#fff'});
  chips.forEach((s, i) => { const a = g.ap(1, .1 + i * .2); g.caja(90 + i * (w + 30), 450 + (1 - a) * 18, w, 92, {rel: C.oro, a}); g.txt(s, 90 + i * (w + 30) + w / 2, 498 + (1 - a) * 18, {t: Math.min(38, w / (s.length * .56)), a}); });
};
/** `anchos` en píxeles, `en(i)` el avance de la fila i, `col(i, j)` un color opcional y `rel(i, j)` un fondo. */
export function tabla(g, cab, filas, {x, y, anchos, alto = 60, z = 32, en = () => 1, col = () => 0, rel = () => 0, al = 'center'}) {
  const {C} = g, X = anchos.map((_, i) => x + anchos.slice(0, i).reduce((a, b) => a + b, 0)), W = anchos.reduce((a, b) => a + b, 0), px = (j, w) => al === 'left' ? X[j] + 18 : X[j] + w / 2;
  cab?.forEach((s, j) => g.txt(s, px(j, anchos[j]), y - 24, {t: 25, w: 400, c: C.gris, a: en(0), al}));
  filas.forEach((f, i) => { const a = en(i), Y = y + i * alto; g.caja(x, Y, W, alto - 6, {rel: C.alto, bor: C.linea, g: 2, a, r: 5}); f.forEach((s, j) => { const b = rel(i, j); if (b) g.caja(X[j] + 4, Y + 4, anchos[j] - 8, alto - 14, {rel: b === true ? C.oro : b, a, r: 4}); g.txt(s, px(j, anchos[j]), Y + alto / 2 - 1, {t: z, w: j ? 400 : 700, c: col(i, j) || C.negro, a, al}); }); });
}
/** Líneas de código. `marca(i)` devuelve el avance del resaltado de esa línea. */
export function codigo(g, l, {x = 90, y = 130, w = 1100, z = 30, alto = 46, en = () => 1, marca = () => 0, col = () => 0} = {}) {
  const {C} = g; g.caja(x, y, w, l.length * alto + 30, {rel: C.alto, bor: C.linea, g: 2, a: en(0)});
  l.forEach((s, i) => { const Y = y + 15 + (i + .5) * alto, m = marca(i); if (m > 0) g.caja(x + 8, Y - alto / 2 + 1, w - 16, alto - 2, {rel: C.oro, a: m, r: 4}); g.txt(s, x + 26, Y + 1, {t: z, w: 400, f: 'Consolas', al: 'left', a: en(i), c: col(i) || C.negro}); });
}
const TONOS = {A: '#cfe3f3', B: '#d3ecd9', C: '#ffe9a3', D: '#f3d3cf'};
/** Diagrama de Gantt: `S` es [[proceso, fin], …] desde el instante 0. */
export function gantt(g, S, {x = 140, y = 250, w = 1000, h = 92, en = () => 1} = {}) {
  const {C} = g, T = S.at(-1)[1]; let t = 0; g.txt('0', x, y + h + 28, {t: 28, w: 400, c: C.gris, a: en(0)});
  S.forEach(([p, f], i) => { const a = en(i), X = x + t / T * w, W = (f - t) / T * w; g.caja(X, y, W * a, h, {rel: TONOS[p] || C.banda, bor: C.tinta, a, r: 4}); g.txt(p, X + W / 2, y + h / 2 + 2, {t: 42, a}); g.txt(f, X + W, y + h + 28, {t: 28, w: 400, c: C.gris, a}); t = f; });
}
/** Tres fallos: [[qué, mal, bien], …]. */
export const fallos = (F, cierre) => g => {
  const {C} = g; g.txt('Mal', 745, 128, {t: 25, w: 400, c: C.gris, a: g.ap(0)}); g.txt('Bien', 1040, 128, {t: 25, w: 400, c: C.gris, a: g.ap(0)});
  F.forEach(([t, m, b], i) => { const a = g.ap(i), y = 200 + i * 118, z = s => { g.c.font = '700 38px Atkinson'; return Math.min(38, 38 * 262 / g.c.measureText(String(s)).width); }; g.caja(60, y - 50, 1160, 100, {rel: C.alto, bor: C.linea, g: 2, a}); g.txt(t, 88, y + 2, {t: 31, al: 'left', a}); g.txt(m, 745, y + 2, {t: z(m), c: C.mal, a}); g.txt(b, 1040, y + 2, {t: z(b), c: C.bien, a: g.ap(i, .5)}); });
  if (cierre) resultado(g, cierre, 590, g.ap(F.length, .2), 640, 38);
};
