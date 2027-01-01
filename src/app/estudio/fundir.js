// Une el progreso de dos aparatos. Cálculo puro. Con `base` (lo último que este aparato dejó en el servidor) se sabe quién cambió qué;
// sin ella se queda con lo más avanzado de los dos, que nunca pierde nada aunque pueda resucitar algo borrado.
const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x), igual = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
const SUMAN = new Set(['n', 'ok', 'seg', 'q', 'f', 'e']);
const prohibida = k => k === '__proto__' || k === 'constructor' || k === 'prototype';
/** Listas que solo crecen: lo del servidor más lo que se ha añadido aquí. Se cuentan repetidos porque una lista de aciertos los tiene. */
function listas(l, r, b) {
  const cuenta = new Map(); for (const x of b ?? r) { const k = JSON.stringify(x); cuenta.set(k, (cuenta.get(k) || 0) + 1); }
  const mias = l.filter(x => { const k = JSON.stringify(x), n = cuenta.get(k) || 0; if (!n) return true; cuenta.set(k, n - 1); return false; });
  if (!b) return [...r, ...mias];
  // Lo que había en la base y ya no está aquí se ha quitado aquí.
  const quitar = cuenta; return [...r.filter(x => { const k = JSON.stringify(x), n = quitar.get(k) || 0; if (!n) return true; quitar.set(k, n - 1); return false; }), ...mias];
}
/** Una pregunta o una tarjeta: manda la respuesta más reciente y se suman los intentos de los dos. */
function registro(l, r, b) {
  const g = (l.d || 0) >= (r.d || 0) ? l : r, o = {...g};
  for (const k of ['n', 'ok']) if (Number.isFinite(l[k]) && Number.isFinite(r[k])) o[k] = b ? Math.max(0, r[k] + l[k] - (b[k] || 0)) : Math.max(l[k], r[k]);
  if (o.ok > o.n) o.ok = o.n;
  return o;
}
export function fundir(l, r, b, ruta = []) {
  const es = ruta.length === 2 && ['q', 'f', 'e'].includes(ruta[0]), cuenta = typeof l === 'number' && SUMAN.has(ruta.at(-1)) && Number.isFinite(b) && ruta[0] !== 'cfg';
  // Dos contadores iguales pueden venir de sumar lo mismo en cada aparato: con base se suman los dos.
  if (igual(l, r) && !(b !== undefined && !igual(l, b) && (cuenta || obj(l) && !es))) return l;
  if (b !== undefined) { if (igual(l, b)) return r; if (igual(r, b)) return l; }
  if (l === undefined) return b === undefined ? r : r; // cambiado allí y borrado aquí: se conserva
  if (r === undefined) return l;
  if (Array.isArray(l) && Array.isArray(r)) {
    if (ruta[0] === 'conf') return l.map((x, i) => b ? Math.max(0, (r[i] || 0) + x - (b?.[i] || 0)) : Math.max(x, r[i] || 0));
    if (ruta[0] === 'fav' || ruta[0] === 'rep') return [...new Set(listas(l, r, Array.isArray(b) ? b : undefined))];
    return ruta[0] === 'deb' || ruta[0] === 'plan' || ruta[0] === 'cfg' ? l : listas(l, r, Array.isArray(b) ? b : undefined);
  }
  if (obj(l) && obj(r)) {
    const B = obj(b) ? b : undefined;
    if (es) return registro(l, r, B);
    // El examen a medias y el planning del día son de una pieza: no se mezclan.
    if (ruta[0] === 'enc') return l; if (ruta[0] === 'plan' && ruta.length === 2) return (l.dia || '') >= (r.dia || '') ? l : r;
    const o = {};
    for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) {
      if (prohibida(k)) continue;
      const x = l[k], y = r[k], z = B?.[k];
      // Borrado en un lado y sin tocar en el otro.
      if (x === undefined && z !== undefined && igual(y, z) || y === undefined && z !== undefined && igual(x, z)) continue;
      const v = fundir(x, y, z, [...ruta, k]); if (v !== undefined) o[k] = v;
    }
    return o;
  }
  if (typeof l === 'number' && typeof r === 'number') return SUMAN.has(ruta.at(-1)) && b !== undefined && Number.isFinite(b) ? Math.max(0, l + r - b) : Math.max(l, r);
  if (l === null || r === null) return l ?? r;
  return l;
}
const TOPES = {ses: 400, sims: 80, fa: 3000};
/** Junta dos copias completas: {academia, otras}. Los registros antiguos van como texto JSON y se abren para unirlos. */
export function unir(mia, suya, base) {
  const a = fundir(mia.academia, suya.academia, base?.academia);
  for (const k in TOPES) if (Array.isArray(a[k]) && a[k].length > TOPES[k]) a[k] = a[k].slice(-TOPES[k]);
  if (Array.isArray(a.fa)) a.fa.sort((x, y) => x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0);
  for (const t of Object.values(a.t || {})) if (Array.isArray(t?.h)) t.h = t.h.sort((x, y) => x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0).slice(-40);
  for (const l of Object.values(a.ex || {})) if (Array.isArray(l) && l.length > 10) l.splice(0, l.length - 10);
  const otras = {}, abre = s => { try { return JSON.parse(s); } catch { return undefined; } };
  for (const k of new Set([...Object.keys(suya.otras || {}), ...Object.keys(mia.otras || {})])) {
    if (prohibida(k)) continue;
    const l = mia.otras?.[k], r = suya.otras?.[k], b = base?.otras?.[k];
    if (l === undefined || r === undefined) { const x = l ?? r; if (!(b !== undefined && x === b)) otras[k] = x; continue; }
    if (l === r) { otras[k] = l; continue; }
    if (k === 'calculo-vistos-v1') { otras[k] = [...new Set([...r.split(','), ...l.split(',')])].slice(-5000).join(','); continue; }
    const L = abre(l), R = abre(r), B = b === undefined ? undefined : abre(b);
    if (!obj(L) || !obj(R)) { otras[k] = Array.isArray(L) && Array.isArray(R) ? JSON.stringify([...new Map([...R, ...L].map(x => [x?.id ?? JSON.stringify(x), x])).values()].slice(0, 40)) : b !== undefined && l === b ? r : l; continue; }
    const f = fundir(L, R, B, ['otras']); if (k === 'calculo-intensivo-v1' && Array.isArray(f.attempts)) f.attempts = f.attempts.slice(-2000);
    if (Array.isArray(f.sims)) f.sims = f.sims.slice(-60);
    otras[k] = JSON.stringify(f);
  }
  return {academia: a, otras};
}
