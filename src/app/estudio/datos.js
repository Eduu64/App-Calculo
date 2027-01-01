// Progreso de los temas guiados, común a las tres oposiciones. Convive con cipet.v2, ita.v1 y el laboratorio, que no se tocan.
const KEY = 'academia.v3', DIA = 864e5;
export const vacio = () => ({v: 3, t: {}, q: {}, f: {}, e: {}, fav: [], rep: [], notas: {}, sub: {}, err: {}, ses: [], sims: [], dias: {}, ult: {}, cfg: {}, conf: {}, cs: {}, ex: {}, enc: null, prac: {}, plan: {}, fa: [], deb: {}});
/** Por qué se falla una pregunta. Se guarda la letra en el diario y el texto en `err`, que es lo que filtra el cuaderno. */
export const MOTIVOS = {n: 'No lo sabía', c: 'Lo confundí', l: 'Leí mal'};
const TOPE_FA = 3000;
let mem = null, almacen = globalThis.localStorage, pend = 0;
export const usarAlmacen = a => { almacen = a; mem = null; }; // para las pruebas
const MARCA = /<[a-z!/]/i, conNota = x => x && typeof x === 'object' && Number.isFinite(x.nota);
/** Quita de un dato guardado todo texto o clave con etiquetas: una copia manipulada no puede pintar nada en la página. */
function limpio(x) {
  if (typeof x === 'string') return MARCA.test(x) ? '' : x;
  if (Array.isArray(x)) return x.map(limpio);
  if (!x || typeof x !== 'object') return x;
  return Object.fromEntries(Object.entries(x).filter(([k]) => !MARCA.test(k) && !(k in Object.prototype)).map(([k, v]) => [k, limpio(v)]));
}
/** Completa un registro leído del navegador y descarta los campos con un tipo que no toca. */
export function sanear(base, j) {
  const clase = x => Array.isArray(x) ? 'lista' : x === null ? 'nulo' : typeof x, r = {...base, ...(clase(j) === 'object' ? j : {})};
  for (const k in base) if (base[k] !== null && clase(r[k]) !== clase(base[k])) r[k] = base[k];
  // Las notas y los subrayados son texto libre y se escapan al pintarlos. En lo demás no cabe HTML.
  for (const k in r) if (k !== 'notas' && k !== 'sub') r[k] = limpio(r[k]);
  if (Array.isArray(r.sims)) r.sims = r.sims.filter(conNota);
  if (r.enc && !/^#\//.test(r.enc.url)) r.enc = null; // solo puede llevar a una pantalla de la app
  if (Array.isArray(r.prac?.h)) r.prac.h = r.prac.h.filter(h => Array.isArray(h?.p) && h.p.every(Number.isFinite));
  const txt = s => typeof s === 'string' && s.length < 80;
  if (Array.isArray(r.fa)) r.fa = r.fa.filter(z => Array.isArray(z) && txt(z[0]) && /^\d{4}-\d\d-\d\d$/.test(z[1]) && (!z[2] || Object.hasOwn(MOTIVOS, z[2]))).slice(-TOPE_FA);
  for (const k in r.deb || {}) if (!Array.isArray(r.deb[k]) || !r.deb[k].every(txt)) delete r.deb[k];
  for (const k in r.ex) r.ex[k] = Array.isArray(r.ex[k]) ? r.ex[k].filter(conNota) : [];
  return r;
}
// Si otra pestaña guarda, lo que hay en memoria ya es antiguo: se vuelve a leer antes de escribir encima.
globalThis.addEventListener?.('storage', e => { if (e.key === KEY || e.key === null) { clearTimeout(pend); pend = 0; mem = null; } });
globalThis.addEventListener?.('pagehide', () => { if (pend) guardar(); });
export function d() {
  if (mem) return mem;
  try { mem = sanear(vacio(), JSON.parse(almacen.getItem(KEY) || '{}')); } catch { mem = vacio(); }
  traerHechosIta();
  return mem;
}
// Los apuntes de ITA tenían su propia marca de «estudiado». Se pasa una sola vez al tema; ita.v1 no se toca.
function traerHechosIta() {
  if (mem.cfg.ita1) return;
  let l; try { l = JSON.parse(almacen.getItem('ita.v1'))?.hechos; } catch { /* sin registro anterior */ }
  if (!l?.length) return;
  for (const n of l) if (n && n !== 9) (mem.t[`ita-e${String(n).padStart(2, '0')}`] ??= {seg: 0}).est ??= dia();
  mem.cfg.ita1 = 1;
}
/** Quien quiera enterarse de que hay algo nuevo guardado (la copia del servidor). */
export const alGuardar = f => { avisar = f; }; let avisar = null;
export function guardar() { clearTimeout(pend); pend = 0; try { almacen.setItem(KEY, JSON.stringify(d())); avisar?.(); return true; } catch { return false; } }
export const guardarLuego = () => { clearTimeout(pend); pend = setTimeout(guardar, 400); };
export const dia = (ms = Date.now()) => new Date(ms).toLocaleDateString('sv');
/** Fecha de hace `n` días de calendario. Restar 24 horas falla los días en que cambia la hora. */
export const diaAtras = (n, ms = Date.now()) => { const f = new Date(ms); f.setHours(12, 0, 0, 0); f.setDate(f.getDate() - n); return dia(f); };
export const tema = id => d().t[id] ??= {seg: 0};
/** Las clases de supuestos de ITA llevan su propio prefijo, pero cuentan como ITA. */
export const opDe = id => { const o = id.split('-')[0]; return o === 'itap' ? 'ita' : o === 'a2p' ? 'a2' : o; };
const temaDe = id => id.split('/')[0];

function actividad(op, k, n = 1) { const x = d().dias[dia()] ??= {}; const o = x[op] ??= {q: 0, ok: 0, f: 0, e: 0, seg: 0}; o[k] = (o[k] || 0) + n; }
export function sumarTiempo(id, seg) { tema(id).seg += seg; actividad(opDe(id), 'seg', seg); guardar(); }

// Repetición espaciada (cajas de Leitner). Acertar sube una caja; fallar vuelve a la primera.
export const ESPERA = [0, 1, 3, 7, 16, 35, 75];
export function repasar(reg, ok, ahora = Date.now()) {
  const r = reg ?? {c: 0, n: 0, ok: 0};
  r.n++; if (ok) r.ok++;
  r.c = ok ? Math.min(r.c + 1, ESPERA.length - 1) : 0;
  // Lo que ya se ha olvidado tres veces vuelve antes.
  r.p = ok ? ahora + Math.max(1, Math.round(ESPERA[r.c] * (r.n - r.ok >= 3 ? .6 : 1))) * DIA : ahora; r.u = ok ? 1 : 0; r.d = ahora;
  return r;
}
const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ h >>> 15) >>> 0; };
/** Cuándo vuelve una pregunta o una tarjeta. Si su fecha cae después del examen, se adelanta a los últimos diez días, repartidas: así todo se ve una vez más antes de presentarse. */
export function cuando(id, r, examen, ahora = Date.now()) {
  const e = examen ? Date.parse(examen + 'T12:00') : NaN, hay = Math.floor((e - ahora) / DIA);
  if (!(hay >= 1) || r.p <= e - DIA) return r.p;
  // Lo visto hace nada no se repite solo porque el examen esté cerca.
  return Math.max((r.d || ahora) + DIA, e - DIA * (1 + huella(id) % Math.min(10, Math.max(1, Math.round((e - (r.d || ahora)) / DIA) - 1))));
}
const examenDe = id => d().cfg['ex-' + opDe(id)];
/** Probabilidad aproximada de recordarlo ahora: 90 % el día en que toca y bajando después. Lo fallado cuenta como olvidado. */
export function recuerdo(r, ahora = Date.now()) { return r.u ? .9 ** (Math.max(0, ahora - (r.d || ahora)) / Math.max(DIA / 2, r.p - (r.d || ahora))) : 0; }
/** Cuántas tocan cada uno de los próximos días. Lo atrasado cuenta hoy. */
export function agenda(prefijo, dias = 14, ahora = Date.now()) {
  const l = Array.from({length: dias}, (_, i) => ({k: diaAtras(-i, ahora), q: 0, f: 0})), sitio = new Map(l.map((z, i) => [z.k, i]));
  for (const t of ['q', 'f']) for (const [id, r] of Object.entries(d()[t])) { if (!id.startsWith(prefijo)) continue; const p = cuando(id, r, examenDe(id), ahora), i = p <= ahora ? 0 : sitio.get(dia(p)); if (i !== undefined) l[i][t]++; }
  return l;
}
/** Minutos que pide un repaso: unos 40 segundos por pregunta y 15 por tarjeta. */
export const minutosDe = ({q, f}) => Math.ceil(q * .7 + f * .25);

/** Apunta un fallo en el diario. El motivo se elige después, al ver la corrección. */
export function apuntarFallo(id, guarda = true) { const l = d().fa; l.push([id, dia(), '']); if (l.length > TOPE_FA) l.splice(0, l.length - TOPE_FA); if (guarda) guardar(); }
export function ponerMotivo(id, m) {
  const x = d(), z = x.fa.findLast(k => k[0] === id); if (z) z[2] = m;
  // El cuaderno solo filtra lo que está en el registro de preguntas.
  if (m && x.q[id]) x.err[id] = MOTIVOS[m]; else delete x.err[id]; guardar();
}
/** Preguntas de otros bancos (Ingenieros e ITA): cuentan para la racha y el mapa de constancia. */
export function contarPregunta(op, ok) { actividad(op, 'q'); if (ok) actividad(op, 'ok'); guardar(); }
/** Seguridad con que se contesta: s, d o a. Guarda [respuestas, aciertos] por oposición. */
export function anotarSeguridad(op, nivel, ok) { const r = (d().conf[op] ??= {})[nivel] ??= [0, 0]; r[0]++; if (ok) r[1]++; }
export const confiados = prefijo => Object.keys(d().cs).filter(k => k.startsWith(prefijo));
export function responder(q, ok, seg = 0, nivel = '', elegida) {
  const x = d(); x.q[q.id] = repasar(x.q[q.id], ok); if (seg) x.q[q.id].s = Math.round(((x.q[q.id].s || seg) + seg) / 2);
  const t = tema(temaDe(q.id)); (t.h ??= []).push([ok ? 1 : 0, dia()]); if (t.h.length > 40) t.h.shift();
  if (ok) delete x.err[q.id];
  // La opción equivocada se guarda para el cuaderno de fallos.
  if (ok) delete x.q[q.id].e; else if (elegida !== undefined) x.q[q.id].e = elegida;
  if (!ok) apuntarFallo(q.id, false);
  const op = opDe(q.id);
  if (nivel) anotarSeguridad(op, nivel, ok);
  if (ok) delete x.cs[q.id]; else if (nivel === 's') x.cs[q.id] = 1;
  // Acertar a ciegas no demuestra nada: la pregunta vuelve mañana.
  if (ok && nivel === 'a') { x.q[q.id].c = 1; x.q[q.id].p = Date.now() + DIA; }
  actividad(op, 'q'); if (ok) actividad(op, 'ok'); guardar();
}
export function tarjeta(id, ok) { const x = d(); x.f[id] = repasar(x.f[id], ok); actividad(opDe(id), 'f'); guardar(); }
export function ejercicio(id, modo, ok) { const x = d(), r = x.e[id] ??= {n: 0, ok: 0}; r.n++; if (ok) r.ok++; r.m = modo; r.d = Date.now(); actividad(opDe(id), 'e'); guardar(); }

/** Estado de un tema con criterios públicos. `ficha` aporta cuántas preguntas tiene. */
export const CRITERIOS = {
  leido: 'Has llegado al final de la lectura.', estudiado: 'Lo has marcado tú como estudiado.',
  practicado: 'Has contestado al menos 10 preguntas distintas del tema (o todas, si tiene menos).',
  dominado: 'Al menos un 80 % de acierto en tus últimas 20 respuestas, con 15 o más, repartidas en dos días distintos.'
};
export function estado(f) {
  const x = d(), t = x.t[f.id] || {}, vistas = Object.keys(x.q).filter(k => k.startsWith(f.id + '/')).length;
  const u = (t.h || []).slice(-20), ok = u.reduce((a, b) => a + b[0], 0);
  const r = {leido: !!t.leido, estudiado: !!t.est, practicado: vistas > 0 && vistas >= Math.min(10, f.nt || 10), vistas, n: u.length, acierto: u.length ? ok / u.length : null};
  r.dominado = r.practicado && u.length >= 15 && r.acierto >= .8 && new Set(u.map(z => z[1])).size >= 2;
  r.pct = (r.leido ? 20 : 0) + (r.estudiado ? 25 : 0) + (r.practicado ? 25 : 0) + (r.dominado ? 30 : 0);
  return r;
}
/** Situación que ve el usuario: pendiente, iniciado, repaso o dominado. El repaso manda sobre lo demás. */
export function situacion(f, ahora = Date.now()) {
  const x = d(), e = estado(f), t = x.t[f.id] || {}, pre = f.id + '/';
  const tocan = ['q', 'f'].reduce((n, k) => n + Object.entries(x[k]).filter(([id, r]) => id.startsWith(pre) && cuando(id, r, examenDe(id), ahora) <= ahora).length, 0);
  if ((e.n >= 5 && e.acierto < .7) || tocan >= 5) return 'repaso';
  if (e.dominado) return 'dominado';
  return e.leido || e.estudiado || e.vistas || t.pos || t.seg >= 60 ? 'iniciado' : 'pendiente';
}
export const progreso = fichas => fichas.length ? Math.round(fichas.reduce((a, f) => a + estado(f).pct, 0) / fichas.length) : 0;
export const pendientes = (tipo, prefijo, ahora = Date.now()) => Object.entries(d()[tipo]).filter(([k, r]) => k.startsWith(prefijo) && cuando(k, r, examenDe(k), ahora) <= ahora).sort((a, b) => a[1].p - b[1].p).map(x => x[0]);
export const fallos = prefijo => Object.entries(d().q).filter(([k, r]) => k.startsWith(prefijo) && !r.u).map(x => x[0]);
export function alternar(lista, id) { const l = d()[lista], i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); guardar(); return i < 0; }
export function racha() { const x = d().dias; const ini = x[dia()] ? 0 : 1; let n = 0; while (x[diaAtras(ini + n)]) n++; return n; }
export const segundosHoy = () => Object.values(d().dias[dia()] || {}).reduce((a, o) => a + (o.seg || 0), 0);

// Copia completa: incluye también el progreso de las secciones anteriores.
const ANTIGUAS = ['cipet.v2', 'ita.v1'];
export function exportarTodo() {
  const otras = {};
  for (let i = 0; i < almacen.length; i++) { const k = almacen.key(i); if (k !== KEY && k !== 'casilla.sinc' && !/token|clave|sesion/i.test(k)) otras[k] = almacen.getItem(k); }
  return JSON.stringify({formato: 'academia-oposiciones', version: 3, fecha: new Date().toISOString(), academia: d(), otras});
}
export function importarTodo(txt) {
  const j = JSON.parse(txt);
  if (j.version === 2 && j.temas) { almacen.setItem('cipet.v2', JSON.stringify({temas: j.temas, fallos: j.fallos || {}, sims: j.sims || [], dias: j.dias || {}})); return 'Progreso antiguo de Ingenieros recuperado.'; }
  if (j.formato !== 'academia-oposiciones' || j.academia?.v !== 3) throw new Error('El archivo no es una copia de progreso de esta aplicación.');
  // Solo se recuperan los registros de esta aplicación, y solo si se pueden leer.
  for (const [k, v] of Object.entries(j.otras || {})) if (typeof v === 'string' && /^(cipet\.|ita\.v1$|calculo-|tema$|academia\.)/.test(k) && v.length < 4e6) almacen.setItem(k, v);
  mem = sanear(vacio(), j.academia); traerHechosIta(); guardar();
  return `Copia del ${new Date(j.fecha).toLocaleDateString('es-ES')} recuperada (${ANTIGUAS.filter(k => j.otras?.[k]).length + 1} registros de progreso).`;
}

/** Pone a cero el progreso de toda la academia. Lo que ha escrito el usuario y sus ajustes se conservan salvo que pida lo contrario. */
const REGISTROS = ['cipet.v2', 'ita.v1', 'cipet.fisico', 'calculo-intensivo-v1', 'calculo-vistos-v1'], PROPIOS = 'calculo-propios-v1';
export function borrarTodo(tambienNotas = false) {
  clearTimeout(pend);
  const {notas, sub, fav, rep, cfg} = d();
  for (const k of REGISTROS) almacen.removeItem(k);
  if (tambienNotas) almacen.removeItem(PROPIOS);
  mem = {...vacio(), cfg, ...(tambienNotas ? {} : {notas, sub, fav, rep})};
  return guardar();
}

// Identificador del tema guiado que corresponde a cada tema del programa oficial.
export const idOficial = (op, bloque, n) => op === 'a2' ? `a2-${['I', 'II', 'III', 'IV'].indexOf(bloque) + 1}-${String(n).padStart(2, '0')}` : op === 'ita' ? (bloque === 'C' ? `ita-c${n}` : `ita-e${String(n).padStart(2, '0')}`) : `ing-${String(n).padStart(2, '0')}`;
