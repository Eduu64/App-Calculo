// Progreso del entrenador CIPET, guardado solo en este navegador.
import {sanear, contarPregunta} from './estudio/datos.js';
const KEY = 'cipet.v2';
const vacio = () => ({temas: {}, fallos: {}, sims: [], dias: {}});
let mem = null;
globalThis.addEventListener?.('storage', e => { if (e.key === KEY || e.key === null) mem = null; });
export function datos() {
  if (mem) return mem;
  try { mem = sanear(vacio(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { mem = vacio(); }
  return mem;
}
function guardar() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* sin espacio o modo privado */ } }
export const hoy = () => new Date().toLocaleDateString('sv');
/** `cuenta` es falso si la pregunta ya se ha sumado a la actividad del día por otro lado. */
export function registrar(q, ok, cuenta = true) {
  const d = datos();
  const r = d.temas[q.t] ??= {n: 0, ok: 0, hist: []};
  r.n++; if (ok) r.ok++;
  r.hist.push(ok ? 1 : 0); if (r.hist.length > 20) r.hist.shift();
  if (q.id) { if (ok) delete d.fallos[q.id]; else d.fallos[q.id] = (d.fallos[q.id] || 0) + 1; }
  d.dias[hoy()] = (d.dias[hoy()] || 0) + 1;
  guardar(); if (cuenta) contarPregunta('ing', ok);
}
export function registrarSimulacro(s) { const d = datos(); d.sims.push(s); if (d.sims.length > 60) d.sims.shift(); guardar(); }
export function borrar() { mem = vacio(); guardar(); }
export function exportar() { return JSON.stringify({version: 2, ...datos()}); }
export function importar(txt) {
  const j = JSON.parse(txt);
  if (j.version !== 2 || !j.temas || typeof j.temas !== 'object') throw new Error('El archivo no es un progreso de la plataforma CIPET.');
  mem = sanear(vacio(), {temas: j.temas, fallos: j.fallos, sims: j.sims, dias: j.dias});
  guardar();
}
export function racha() {
  const d = datos(); let n = 0; const f = new Date();
  if (!d.dias[hoy()]) f.setDate(f.getDate() - 1);
  while (d.dias[f.toLocaleDateString('sv')]) { n++; f.setDate(f.getDate() - 1); }
  return n;
}
