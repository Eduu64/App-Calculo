// Progreso en el servidor de casa: se baja, se une con lo de este aparato y se vuelve a subir. Sin servidor, la app sigue igual que siempre.
import {alGuardar, exportarTodo, sanear, vacio, dia, d} from './datos.js';
import {unir} from './fundir.js';

const RUTA = 'progreso/casilla.json', BASE = 'casilla.sinc', KEY = 'academia.v3', TOPE = 9e5, LLENO = 2e7, ESPERA = 2e4, MIN = 6e4;
const COPIAS = /^(cipet\.v2|cipet\.fisico|ita\.v1|calculo-(intensivo|vistos|propios)-v1)$/;
const leer = () => { try { const j = JSON.parse(localStorage.getItem(BASE)); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
const poner = x => { try { localStorage.setItem(BASE, JSON.stringify(x)); return true; } catch { return false; } };
/** nada: no hay servidor. espera, bien, sesion, grande, error: lo que se enseña en «Mi avance». */
export const marcha = {est: 'espera', cuando: 0, falla: ''};
const oyentes = new Set(); export const alCambiar = f => { oyentes.add(f); return () => oyentes.delete(f); };
const dice = (est, falla = '') => { Object.assign(marcha, {est, falla}, est === 'bien' ? {cuando: Date.now()} : {}); for (const f of oyentes) f(marcha); };
export const posible = () => !__PUBLICA__ && /^https?:$/.test(location.protocol);
export const activo = () => posible() && !leer().no;

const mia = () => { const j = JSON.parse(exportarTodo()); return {academia: j.academia, otras: Object.fromEntries(Object.entries(j.otras).filter(([k]) => COPIAS.test(k)))}; };
/** Lo que llega del servidor se trata como una copia cualquiera: se comprueba antes de usarlo. */
function revisar(j) {
  if (!j || j.formato !== 'casilla-servidor' || j.academia?.v !== 3) throw new Error('formato');
  const otras = Object.fromEntries(Object.entries(j.otras || {}).filter(([k, v]) => COPIAS.test(k) && typeof v === 'string' && v.length < 4e6));
  const vez = Object.fromEntries(Object.entries(j.vez && typeof j.vez === 'object' ? j.vez : {}).filter(([k, v]) => /^[a-z0-9]{8,16}$/.test(k) && Number.isInteger(v)).slice(-20));
  return {academia: sanear(vacio(), j.academia), otras, vez, fecha: Number(j.fecha) || 0, copia: /^\d{4}-\d\d-\d\d$/.test(j.copia) ? j.copia : '', hay: Array.isArray(j.hay) ? [0, 1, 2, 3, 4, 5, 6].filter(i => j.hay.includes(i)) : []};
}
// Va comprimido en una sola cadena: ocupa la décima parte y el filtro del servidor no confunde unos apuntes con un ataque.
const flujo = async (x, t) => new Response(new Blob([x]).stream().pipeThrough(t));
async function cerrar(doc) {
  const t = JSON.stringify(doc); if (!globalThis.CompressionStream) return t;
  const b = new Uint8Array(await (await flujo(t, new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return JSON.stringify({formato: 'casilla-servidor-gz', z: btoa(s)});
}
async function abrir(t) {
  const j = JSON.parse(t); if (j?.formato !== 'casilla-servidor-gz') return j;
  const r = (await flujo(Uint8Array.from(atob(j.z), c => c.charCodeAt(0)), new DecompressionStream('gzip'))).body.getReader(), p = []; let n = 0;
  for (;;) { const {done, value} = await r.read(); if (done) break; if ((n += value.length) > LLENO) { r.cancel(); throw new Error('grande'); } p.push(value); }
  return JSON.parse(await new Blob(p).text());
}
/** Compara sin fijarse en el orden de las claves. */
const firma = x => JSON.stringify(x, (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
async function pedir(ruta, op = {}) {
  const r = await fetch(ruta, {cache: 'no-store', credentials: 'same-origin', redirect: 'manual', signal: AbortSignal.timeout(15000), ...op});
  if (r.type === 'opaqueredirect' || r.status === 401) throw Object.assign(new Error('sesion'), {sesion: true});
  return r;
}
async function bajar(ruta = RUTA) {
  const r = await pedir(ruta); if (r.status === 404) return null; if (!r.ok) throw new Error(`GET ${r.status}`);
  const t = await r.text(); if (!t) return null;
  // Un archivo estropeado no puede dejar al aparato sin guardar: se sustituye, y quedan las copias de la semana.
  try { return revisar(await abrir(t)); } catch { return null; }
}
async function subir(doc, ruta = RUTA) {
  const cuerpo = await cerrar(doc); if (new Blob([cuerpo]).size > TOPE) throw Object.assign(new Error('grande'), {grande: true});
  const r = await pedir(ruta, {method: 'PUT', body: cuerpo, headers: {'Content-Type': 'application/json', 'X-Casilla': '1'}});
  if (!r.ok) throw Object.assign(new Error(`PUT ${r.status}`), {sin: [403, 404, 405].includes(r.status)});
}
let turno = null, callado = false, ultimo = 0, reloj = 0, pendiente = false;
/** Escribe lo unido en el navegador y avisa a cada sección para que lo vuelva a leer. */
function aplicar(x) {
  const pon = (k, v) => { if (localStorage.getItem(k) === v) return; localStorage.setItem(k, v); dispatchEvent(new StorageEvent('storage', {key: k})); };
  callado = true;
  try { pon(KEY, JSON.stringify(x.academia)); for (const [k, v] of Object.entries(x.otras)) pon(k, v); for (const k of Object.keys(mia().otras)) if (!(k in x.otras)) { localStorage.removeItem(k); dispatchEvent(new StorageEvent('storage', {key: k})); } } finally { callado = false; }
}
async function vuelta() {
  const S = leer(); S.id ||= [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
  const rem = await bajar();
  // Lo local se lee después de la red: así no se pierde lo contestado mientras tanto.
  const yo = mia(), n = S.n || 0, valida = rem && S.base && n > 0 && rem.vez[S.id] === n;
  // Tras borrar todo o recuperar una copia manda lo de este aparato.
  const x = rem && !S.mandar ? unir(yo, rem, valida ? S.base : undefined) : yo; x.academia = sanear(vacio(), x.academia);
  const cambia = firma(x) !== firma(yo), nuevo = !rem || firma([x.academia, x.otras]) !== firma([rem.academia, rem.otras]);
  if (cambia) aplicar(x);
  // Solo ha llegado cosa de fuera: se recuerda como base, o al borrarse allí no se sabría que aquí también sobra.
  if (!nuevo && valida) { if (cambia) poner({...leer(), base: x}); return cambia; }
  const doc = {formato: 'casilla-servidor', fecha: Date.now(), vez: {...rem?.vez, [S.id]: n + 1}, copia: rem?.copia || '', hay: rem?.hay || [], academia: x.academia, otras: x.otras};
  // Antes del primer cambio del día se aparta cómo estaba. Hay siete sitios, uno por día de la semana.
  if (rem && nuevo && rem.copia !== dia() && Object.keys(rem.academia.q).length) { await subir({...rem, formato: 'casilla-servidor'}, `progreso/copia-${new Date().getDay()}.json`); doc.copia = dia(); doc.hay = [...new Set([...doc.hay, new Date().getDay()])]; }
  await subir(doc);
  // Si no cabe la base, la próxima unión se hace sin ella.
  const {no} = leer(), fijo = {id: S.id, ...(no ? {no} : {})}; if (!poner({...fijo, n: n + 1, base: x})) poner({...fijo, n: n + 1});
  return cambia;
}
/** Una sola vuelta a la vez; si se pide otra mientras tanto, se hace al acabar. Devuelve si ha llegado algo nuevo. */
export function sincronizar() {
  if (!activo()) return Promise.resolve(false);
  if (turno) { pendiente = true; return turno; }
  clearTimeout(reloj); reloj = 0;
  turno = (async () => {
    let c = false;
    try { const con = async () => { c = await vuelta(); }; await (navigator.locks ? navigator.locks.request('casilla-sinc', con) : con()); ultimo = Date.now(); dice('bien'); }
    catch (e) { if (e.sin) poner({...leer(), nada: dia()}); dice(e.sin ? 'nada' : e.sesion ? 'sesion' : e.grande ? 'grande' : 'error', e.message); }
    return c;
  })().finally(() => { turno = null; if (pendiente) { pendiente = false; pronto(); } });
  return turno;
}
const pronto = () => { if (callado || !activo() || ['nada', 'grande'].includes(marcha.est)) return; clearTimeout(reloj); reloj = setTimeout(sincronizar, Math.max(ESPERA, MIN - (Date.now() - ultimo))); };
/** Arranca con la app. Espera un momento a lo del servidor para pintar ya con ello; si tarda, sigue en segundo plano. */
export async function arrancar(alLlegar, paciencia = 300) {
  if (!posible()) return;
  alGuardar(pronto);
  addEventListener('visibilitychange', () => { if (!activo() || marcha.est === 'nada') return; if (document.hidden ? reloj : Date.now() - ultimo > MIN) sincronizar().then(c => c && alLlegar()); });
  addEventListener('online', () => sincronizar().then(c => c && alLlegar()));
  if (!activo() || leer().nada === dia()) { if (activo()) marcha.est = 'nada'; return; }
  let pintado = false; const p = sincronizar().then(c => { if (c && pintado) alLlegar(); });
  await Promise.race([p, new Promise(r => setTimeout(r, paciencia))]); pintado = true;
}
export function encender(si) { const S = leer(); delete S.nada; if (si) delete S.no; else S.no = 1; poner(S); if (si) { marcha.est = 'espera'; return sincronizar(); } clearTimeout(reloj); dice('espera'); return Promise.resolve(false); }
/** Las copias de los últimos días que tiene el servidor, de la más nueva a la más vieja. */
export async function copias() {
  const l = await Promise.all(((await bajar())?.hay || []).map(async i => { const ruta = `progreso/copia-${i}.json`, x = await bajar(ruta).catch(() => null); return x && {i, fecha: x.fecha, n: Object.values(x.academia.q).reduce((a, r) => a + (r?.n || 0), 0), x}; }));
  return l.filter(Boolean).sort((a, b) => b.fecha - a.fecha);
}
/** Vuelve a una copia: sustituye lo de aquí y, al subirlo, también lo de los demás aparatos. */
export async function volver(c) { aplicar({academia: c.x.academia, otras: c.x.otras}); mandar(); await turno; await sincronizar(); return marcha.est === 'bien'; }
/** La próxima vez manda lo de este aparato sobre lo del servidor. Se pide al borrar todo y al recuperar una copia. */
export function mandar() { if (activo() && marcha.est !== 'nada') poner({...leer(), mandar: 1}); }
