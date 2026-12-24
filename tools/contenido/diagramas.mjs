// Diagramas a partir de texto. Todo sale como SVG con variables CSS, así que vale en claro y en oscuro.
import {parse, evaluate} from '../../src/core/expr.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const COLORES = {azul: 'var(--d-azul)', rojo: 'var(--d-rojo)', verde: 'var(--d-verde)', ambar: 'var(--d-ambar)', gris: 'var(--d-gris)', morado: 'var(--d-morado)'};
const color = c => COLORES[(c || '').trim()] || COLORES.azul;
const filas = t => t.split('\n').filter(l => l.trim());
const partes = l => l.split('|').map(x => x.trim());
const num = (s, q) => { const v = Number(String(s).trim()); if (!Number.isFinite(v)) throw new Error(`«${s}» no es un número en ${q}`); return v; };

/** Parte un texto en líneas de como mucho `n` caracteres. */
export function partir(t, n) {
  const out = []; let l = '';
  for (const p of String(t).split(/\s+/)) { if (l && (l + ' ' + p).length > n) { out.push(l); l = p; } else l = l ? l + ' ' + p : p; }
  if (l) out.push(l);
  return out;
}
const texto = (ls, x, y, cls = '', ancla = 'middle') => ls.map((l, i) => `<text x="${x}" y="${y + i * 17}" text-anchor="${ancla}" class="${cls}">${esc(l)}</text>`).join('');
const lienzo = (w, h, titulo, cuerpo, cls = '') => {
  if (![w, h].every(Number.isFinite)) throw new Error('medidas no válidas');
  return `<figure class="dg ${cls}"><div class="dg-marco"><svg viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" style="max-width:${Math.ceil(w)}px;--an:${Math.ceil(w)}px" role="img" aria-label="${esc(titulo)}">${cuerpo}</svg></div><figcaption>${esc(titulo)}</figcaption></figure>`;
};
const PUNTA = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
let serie = 0;

function caja(n) {
  const ls = partir(n.t, 20), w = Math.max(90, Math.max(...ls.map(l => l.length)) * 8.3 + 24), h = ls.length * 17 + 18;
  return {...n, ls, w, h};
}
const pintaCaja = (c, cls = 'dg-caja') => `<rect x="${c.x - c.w / 2}" y="${c.y}" width="${c.w}" height="${c.h}" rx="8" class="${cls}"/>${texto(c.ls, c.x, c.y + 22)}`;

// Organigrama o mapa: la sangría (2 espacios) marca la jerarquía. Se dibuja en horizontal si es ancho.
function arbol(t, titulo) {
  const raiz = {h: [], n: -1}, pila = [raiz];
  for (const l of filas(t)) {
    const n = Math.floor(l.match(/^ */)[0].length / 2), nodo = {t: l.trim().replace(/^- /, ''), h: [], n};
    while (pila.at(-1).n >= n) pila.pop();
    pila.at(-1).h.push(nodo); pila.push(nodo);
  }
  const raices = raiz.h; if (!raices.length) throw new Error('árbol vacío');
  let y = 10, maxX = 0; const out = [];
  const COL = 220;
  const pon = (nodo, prof) => {
    const ls = partir(nodo.t, 22), h = ls.length * 17 + 14;
    nodo.w = 195; nodo.alto = h; nodo.x = 10 + prof * COL; maxX = Math.max(maxX, nodo.x + nodo.w);
    if (!nodo.h.length) { nodo.y = y; y += h + 12; }
    else {
      const ini = y; nodo.h.forEach(c => pon(c, prof + 1));
      const a = nodo.h[0], b = nodo.h.at(-1), medio = (a.y + a.alto / 2 + b.y + b.alto / 2) / 2;
      nodo.y = Math.max(ini, medio - h / 2); y = Math.max(y, nodo.y + h + 12);
      for (const c of nodo.h) out.push(`<path class="dg-lin" d="M${nodo.x + nodo.w} ${nodo.y + h / 2}h12V${c.y + c.alto / 2}h${COL - nodo.w - 12}"/>`);
    }
    out.push(`<rect x="${nodo.x}" y="${nodo.y}" width="${nodo.w}" height="${h}" rx="8" class="dg-caja dg-n${Math.min(prof, 2)}"/>${texto(ls, nodo.x + nodo.w / 2, nodo.y + 21)}`);
  };
  raices.forEach(r => pon(r, 0));
  return lienzo(maxX + 10, y, titulo, out.join(''));
}

// Flujo: «id: Texto», «id? Pregunta» (decisión) y «a -> b: etiqueta». Las capas salen de las flechas.
function flujo(t, titulo) {
  const nodos = new Map(), aristas = [];
  for (const l of filas(t)) {
    const f = l.match(/^\s*([\w-]+)\s*->\s*([\w-]+)\s*(?::\s*(.*))?$/);
    if (f) { aristas.push({a: f[1], b: f[2], t: f[3] || ''}); continue; }
    const n = l.match(/^\s*([\w-]+)([:?])\s*(.+)$/);
    if (!n) throw new Error(`línea de flujo no válida: ${l}`);
    nodos.set(n[1], caja({id: n[1], t: n[3], dec: n[2] === '?'}));
  }
  for (const e of aristas) for (const k of [e.a, e.b]) if (!nodos.has(k)) throw new Error(`el flujo usa «${k}» sin definirlo`);
  const nivel = Object.fromEntries([...nodos.keys()].map(k => [k, 0])), orden = [...nodos.keys()];
  const avanza = aristas.filter(e => orden.indexOf(e.b) > orden.indexOf(e.a));
  for (const k of orden) for (const e of avanza) if (e.a === k) nivel[e.b] = Math.max(nivel[e.b], nivel[k] + 1);
  const capas = []; for (const k of orden) (capas[nivel[k]] ??= []).push(nodos.get(k));
  const anchos = capas.map(c => c.reduce((s, n) => s + n.w + 44, -44)), 
    // Los carriles laterales (saltos y vueltas atrás) dejan sitio a su etiqueta más larga.
    carril = s => Math.max(75, ...aristas.filter(e => e.a !== e.b && nivel[e.b] !== nivel[e.a] + 1 && (nivel[e.b] > nivel[e.a]) === (s > 0)).map(e => e.t.length * 8.6 + 44)),
    izq = carril(-1), dcha = carril(1), W = Math.max(...anchos) + izq + dcha;
  let y = 12;
  capas.forEach((c, i) => { let x = izq + (W - izq - dcha - anchos[i]) / 2; for (const n of c) { n.x = x + n.w / 2; n.y = y; x += n.w + 44; } y += Math.max(...c.map(n => n.h)) + 48; });
  let der = W; const cabe = (t, x) => { der = Math.max(der, x + t.length * 8.6 + 10); return x; };
  const id = `p${++serie}`;
  const lineas = aristas.map(e => {
    const a = nodos.get(e.a), b = nodos.get(e.b);
    if (e.a === e.b) return '';
    if (nivel[e.b] === nivel[e.a] + 1) {
      const y1 = a.y + a.h, m = b.y - 26, sola = aristas.filter(z => z.b === e.b).length === 1;
      return `<path class="dg-lin" marker-end="url(#${id})" d="M${a.x} ${y1}V${m}H${b.x}V${b.y - 2}"/>${e.t ? (sola || a.x === b.x ? texto([e.t], cabe(e.t, b.x + 8), b.y - 11, 'dg-eti', 'start') : aristas.filter(z => z.a === e.a).length === 1 ? texto([e.t], cabe(e.t, a.x + 8), y1 + 15, 'dg-eti', 'start') : texto([e.t], (a.x + b.x) / 2, m - 5, 'dg-eti', 'middle')) : ''}`;
    }
    const lado = nivel[e.b] > nivel[e.a] ? 1 : -1, xl = lado > 0 ? W - 22 : 22;
    return `<path class="dg-lin" marker-end="url(#${id})" d="M${a.x + lado * a.w / 2} ${a.y + a.h / 2}H${xl}V${b.y + b.h / 2}H${b.x + lado * (b.w / 2 + 2)}"/>${e.t ? texto([e.t], xl - lado * 6, a.y + a.h / 2 - 7, 'dg-eti', lado > 0 ? 'end' : 'start') : ''}`;
  }).join('');
  return lienzo(der, y - 34, titulo, PUNTA(id) + lineas + [...nodos.values()].map(n => pintaCaja(n, n.dec ? 'dg-caja dg-dec' : 'dg-caja')).join(''));
}

const dosColumnas = t => { if (!filas(t).some(l => l.includes('|'))) throw new Error('faltan las dos columnas: separa con «|»'); return t; };
function capas(t, titulo) {
  let y = 8; const out = filas(t).map((l, i) => {
    const [a, b = ''] = partes(l), la = partir(a, 24), lb = partir(b, 50), h = Math.max(la.length, lb.length) * 17 + 16;
    const s = `<rect x="8" y="${y}" width="200" height="${h}" rx="6" class="dg-caja dg-n${i % 3}"/>${texto(la, 108, y + 22)}<rect x="212" y="${y}" width="420" height="${h}" rx="6" class="dg-hueco"/>${texto(lb, 224, y + 22, '', 'start')}`;
    y += h + 5; return s;
  });
  return lienzo(640, y + 4, titulo, out.join(''));
}

function linea(t, titulo) {
  // La columna de fechas se ensancha hasta donde pida la más larga.
  const fs = filas(t), cx = Math.max(120, Math.min(260, Math.max(...fs.map(l => Math.min(26, partes(l)[0].length))) * 8.6 + 28));
  let y = 14; const out = fs.map(l => {
    const [a, b = ''] = partes(l), la = partir(a, 26), lb = partir(b, Math.floor((612 - cx) / 8.2)), h = Math.max(la.length, lb.length) * 17 + 16;
    const s = `<circle cx="${cx}" cy="${y + 10}" r="6" class="dg-hito"/>${texto(la, cx - 16, y + 15, 'dg-fuerte', 'end')}${texto(lb, cx + 18, y + 15, '', 'start')}`;
    y += h; return s;
  });
  return lienzo(640, y, titulo, `<path class="dg-lin" d="M${cx} 14V${y - 14}"/>` + out.join(''));
}

function secuencia(t, titulo) {
  const ms = filas(t).map(l => { const m = l.match(/^\s*(.+?)\s*(-->|->)\s*(.+?)\s*:\s*(.*)$/); if (!m) throw new Error(`mensaje no válido: ${l}`); return {a: m[1], r: m[2] === '-->', b: m[3], t: m[4]}; });
  const act = [...new Set(ms.flatMap(m => [m.a, m.b]))], paso = Math.max(190, 640 / act.length), x = a => 95 + act.indexOf(a) * paso;
  let y = 74, der = 0; const id = `p${++serie}`, out = [];
  for (const m of ms) {
    const x1 = x(m.a), x2 = x(m.b);
    if (m.a === m.b) { const ls = partir(m.t, 22); der = Math.max(der, x1 + 42 + Math.max(...ls.map(l => l.length)) * 8.6); out.push(`<path class="dg-lin" marker-end="url(#${id})" d="M${x1} ${y}h26v16h-24"/>${texto(ls, x1 + 32, y + 6, 'dg-eti', 'start')}`); y += 40 + (ls.length - 1) * 17; continue; }
    const ls = partir(m.t, Math.max(20, Math.floor(Math.abs(x2 - x1) / 7.2)));
    y += (ls.length - 1) * 17;
    out.push(`${texto(ls, (x1 + x2) / 2, y - 7 - (ls.length - 1) * 17, 'dg-eti')}<path class="dg-lin${m.r ? ' dg-disc' : ''}" marker-end="url(#${id})" d="M${x1} ${y}H${x2 - Math.sign(x2 - x1) * 3}"/>`); y += 36;
  }
  const cab = act.map(a => `<path class="dg-vida" d="M${x(a)} 44V${y}"/><rect x="${x(a) - 82}" y="10" width="164" height="34" rx="8" class="dg-caja"/>${texto([a], x(a), 32)}`).join('');
  return lienzo(Math.max(der, 95 + (act.length - 1) * paso + 95), y + 6, titulo, PUNTA(id) + cab + out.join(''));
}

// Plano con ejes para gráficas y escenas de vectores. Lista de elementos «clave: datos | color | etiqueta».
function plano(t, titulo, {ejes = true} = {}) {
  const els = filas(t).map(l => { const m = l.match(/^\s*([a-zñ]+)\s*:\s*(.*)$/); if (!m) throw new Error(`línea no válida: ${l}`); return [m[1], partes(m[2])]; });
  const nums = (s, n, q) => { const v = s.split(/\s+/).map(z => num(z, q)); if (v.length !== n) throw new Error(`«${q}» necesita ${n} números y tiene ${v.length}`); return v; };
  const rango = k => { const e = els.find(z => z[0] === k); if (!e) throw new Error(`falta el rango «${k}: mín máx»`); const r = nums(e[1][0], 2, k); if (r[1] <= r[0]) throw new Error(`rango ${k} vacío`); return r; };
  const [x0, x1] = rango('x'), [y0, y1] = rango('y'), W = 560;
  const igual = !ejes || els.some(e => e[0] === 'escala');
  const H = igual ? Math.min(560, Math.max(160, W * (y1 - y0) / (x1 - x0))) : 340;
  const X = x => 40 + (x - x0) / (x1 - x0) * W, Y = y => 16 + (y1 - y) / (y1 - y0) * H, f1 = v => Number(v.toFixed(1)), id = `p${++serie}`;
  const out = [];
  if (ejes) {
    const salto = r => { const b = 10 ** Math.floor(Math.log10(r / 5)); return [1, 2, 5, 10].map(k => k * b).find(s => r / s <= 9); };
    const sx = salto(x1 - x0), sy = salto(y1 - y0), ex = Y(Math.min(y1, Math.max(y0, 0))), ey = X(Math.min(x1, Math.max(x0, 0)));
    const lim = v => Number(v.toFixed(6)).toLocaleString('es-ES');
    for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) out.push(`<path class="dg-rej" d="M${f1(X(v))} 16V${f1(16 + H)}"/>${Math.abs(v) > 1e-9 ? `<text x="${f1(X(v))}" y="${f1(Math.min(ex + 15, 30 + H))}" text-anchor="middle" class="dg-num">${lim(v)}</text>` : ''}`);
    for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) out.push(`<path class="dg-rej" d="M40 ${f1(Y(v))}H${40 + W}"/>${Math.abs(v) > 1e-9 ? `<text x="${f1(Math.max(ey - 5, 36))}" y="${f1(Y(v) + 4)}" text-anchor="end" class="dg-num">${lim(v)}</text>` : ''}`);
    out.push(`<path class="dg-eje" d="M40 ${f1(ex)}H${40 + W}M${f1(ey)} 16V${f1(16 + H)}"/>`);
  }
  const muestra = (ex, a, b) => { const ast = parse(ex), pts = []; for (let i = 0; i <= 240; i++) { const x = a + (b - a) * i / 240; let v; try { v = evaluate(ast, {x}); } catch { v = NaN; } pts.push([x, v]); } return pts; };
  const trazo = pts => { let d = '', on = false; for (const [x, v] of pts) { if (!Number.isFinite(v) || v > y1 + (y1 - y0) || v < y0 - (y1 - y0)) { on = false; continue; } d += `${on ? 'L' : 'M'}${f1(X(x))} ${f1(Y(v))}`; on = true; } return d; };
  // Si la etiqueta no cabe hasta el borde derecho, se apoya en él en vez de cortarse.
  const eti = (t, x, y, c = '') => t ? `<text ${x + t.length * 7.8 > W + 66 ? `x="${W + 66}" y="${f1(y - 12)}" text-anchor="end"` : `x="${f1(x)}" y="${f1(y)}"`} class="dg-fuerte" ${c ? `style="fill:${c}"` : ''}>${esc(t)}</text>` : '';
  let leyenda = 0;
  for (const [k, p] of els) {
    if (k === 'x' || k === 'y' || k === 'escala') continue;
    if (k === 'f') {
      const m = p[0].match(/^(.*?)\s+en\s+(\S+)\s+(\S+)$/), pts = m ? muestra(m[1], num(m[2], 'f'), num(m[3], 'f')) : muestra(p[0], x0, x1), d = trazo(pts);
      if (!d) throw new Error(`la función ${p[0]} no se ve en el rango`);
      out.push(`<path class="dg-cur" style="stroke:${color(p[1])}" d="${d}"/>`);
      if (p[2]) out.push(eti(p[2], 50, 34 + 18 * leyenda++, color(p[1])));
    } else if (k === 'area') {
      const [a, b] = nums(p[1], 2, 'area'), pts = muestra(p[0], a, b).filter(q => Number.isFinite(q[1]));
      out.push(`<path class="dg-area" d="M${f1(X(a))} ${f1(Y(0))}${pts.map(q => `L${f1(X(q[0]))} ${f1(Y(Math.max(y0, Math.min(y1, q[1]))))}`).join('')}L${f1(X(b))} ${f1(Y(0))}z"/>`);
    } else if (k === 'punto') { const [a, b] = nums(p[0], 2, k); out.push(`<circle cx="${f1(X(a))}" cy="${f1(Y(b))}" r="5" fill="${color(p[2] || 'rojo')}"/>${eti(p[1], X(a) + 9, Y(b) - 8)}`); }
    else if (k === 'v') { const [a, b, c, d] = nums(p[0], 4, k), co = color(p[1] || 'rojo'), L = Math.hypot(X(a + c) - X(a), Y(b + d) - Y(b)) || 1; out.push(`<path class="dg-vec" style="stroke:${co}" marker-end="url(#${id})" d="M${f1(X(a))} ${f1(Y(b))}L${f1(X(a + c))} ${f1(Y(b + d))}"/>${eti(p[2], X(a + c) + 8 * (X(a + c) - X(a)) / L + 4, Y(b + d) + 12 * (Y(b + d) - Y(b)) / L + 4, co)}`); }
    else if (k === 'linea' || k === 'disc') { const v = p[0].split(/\s+/).map(z => num(z, k)); if (v.length < 4 || v.length % 2) throw new Error(`«${k}» necesita pares x y`); let d = ''; for (let i = 0; i < v.length; i += 2) d += `${i ? 'L' : 'M'}${f1(X(v[i]))} ${f1(Y(v[i + 1]))}`; out.push(`<path class="dg-lin2${k === 'disc' ? ' dg-disc' : ''}" style="stroke:${color(p[1] || 'gris')}" d="${d}"/>`); if (p[2]) out.push(eti(p[2], (X(v[0]) + X(v[2])) / 2 + 6, (Y(v[1]) + Y(v[3])) / 2 - 6)); }
    else if (k === 'poligono') { const v = p[0].split(/\s+/).map(z => num(z, k)); if (v.length < 6 || v.length % 2) throw new Error('«poligono» necesita al menos 3 pares'); let d = ''; for (let i = 0; i < v.length; i += 2) d += `${i ? 'L' : 'M'}${f1(X(v[i]))} ${f1(Y(v[i + 1]))}`; out.push(`<path class="dg-forma" d="${d}z"/>`); }
    else if (k === 'circulo') { const [a, b, r] = nums(p[0], 3, k); out.push(`<ellipse class="dg-forma" cx="${f1(X(a))}" cy="${f1(Y(b))}" rx="${f1(X(a + r) - X(a))}" ry="${f1(Y(b) - Y(b + r))}"/>${eti(p[1], X(a) - 6, Y(b) + 5)}`); }
    else if (k === 'arco') { const [a, b, r, g0, g1] = nums(p[0], 5, k), P = g => `${f1(X(a + r * Math.cos(g * Math.PI / 180)))} ${f1(Y(b + r * Math.sin(g * Math.PI / 180)))}`, m = (g0 + g1) / 2 * Math.PI / 180; let d = `M${P(g0)}`; for (let i = 1; i <= 24; i++) d += `L${P(g0 + (g1 - g0) * i / 24)}`; out.push(`<path class="dg-lin2" style="stroke:${color('ambar')}" d="${d}"/>${eti(p[1], X(a + r * 1.25 * Math.cos(m)) - 4, Y(b + r * 1.25 * Math.sin(m)) + 5)}`); }
    else if (k === 'texto') { const [a, b] = nums(p[0], 2, k); out.push(eti(p[1], X(a), Y(b))); }
    else throw new Error(`elemento desconocido «${k}»`);
  }
  // Un número del eje que caería debajo de una etiqueta no se lee y la ensucia: se quita.
  const cajaDe = s => { const m = s.match(/<text x="([-\d.]+)" y="([-\d.]+)"(?: text-anchor="(\w+)")? class="dg-(\w+)"[^>]*>([^<]*)</); if (!m) return null; const w = m[5].length * (m[4] === 'num' ? 7 : 7.8), x = +m[1] - (m[3] === 'end' ? w : m[3] === 'middle' ? w / 2 : 0); return {n: m[4] === 'num', x, y: +m[2] - 15, w, h: 20}; };
  const etis = out.flatMap(s => [...s.matchAll(/<text [^>]*dg-fuerte[^>]*>[^<]*</g)].map(m => cajaDe(m[0]))).filter(Boolean);
  const limpio = out.map(s => { const c = cajaDe(s); return c?.n && etis.some(e => c.x < e.x + e.w && e.x < c.x + c.w && c.y < e.y + e.h && e.y < c.y + c.h) ? s.replace(/<text[\s\S]*$/, '') : s; });
  return lienzo(W + 70, H + 36, titulo, PUNTA(id) + limpio.join(''));
}

function svgLibre(t, titulo) {
  if (!/^\s*<svg[\s>][\s\S]*<\/svg>\s*$/.test(t) || /<script|\son\w+=|href=|<foreignObject|<style/i.test(t)) throw new Error('SVG no admitido');
  if (!/viewBox=/.test(t)) throw new Error('el SVG necesita viewBox');
  return `<figure class="dg"><div class="dg-marco">${t.trim().replace('<svg', `<svg role="img" aria-label="${esc(titulo)}"`)}</div><figcaption>${esc(titulo)}</figcaption></figure>`;
}

export const DIAGRAMAS = {arbol, flujo, capas: (t, n) => capas(dosColumnas(t), n), linea: (t, n) => linea(dosColumnas(t), n), secuencia, grafica: plano, escena: (t, n) => plano(t, n, {ejes: false}), svg: svgLibre};
