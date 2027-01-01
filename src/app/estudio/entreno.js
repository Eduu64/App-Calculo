// Entrenar en ITA y GSI: una pregunta escrita (de examen o del temario) y, después, una generada. Corrige al momento.
import {enl} from '../enlace.js';
import {$, $$, esc, mates} from '../ui.js';
import {responder, contarPregunta, anotarSeguridad} from './datos.js';
import {FICHAS, CIFRAS, ficha, cargar, mezclar} from './temas.js';
import {opciones, preparar} from './practica.js';
import {segurHTML, atarSegur, trasSegur} from './seguridad.js';
import {deTema} from './generar.js';
import {banda} from './hoja.js';
import {motivoHTML, atarMotivo} from './motivo.js';

const MODOS = {alterna: 'Alternar', escritas: 'Sin generadas', nuevas: 'Solo generadas'}, nuevo = () => ({f: 'todo', modo: 'alterna', q: null, resp: null, niv: '', n: 0, ok: 0, racha: 0, turno: 0, vistas: [], cola: [], clave: '', otra: []});
const E = {ita: nuevo(), a2: nuevo()};
let act = null, turno = 0;
const temasDe = (op, f) => FICHAS.filter(t => t.op === op && (f === 'todo' || t.id === f || t.bloque === f));
const uno = a => a[Math.floor(Math.random() * a.length)];
/** Reparte `b` entre las de `a`: una de cada cuatro mientras haya. */
export function intercalar(a, b) { const r = []; let j = 0; a.forEach((x, i) => { r.push(x); if (i % 3 === 2 && j < b.length) r.push(b[j++]); }); return a.length < 8 ? [...r, ...b.slice(j)] : r; }

/** `X` es lo que aporta cada oposición: preguntas de exámenes reales, cálculos con números nuevos y su registro de fallos. */
async function escrita(op, st, X) {
  const clave = op + st.f;
  if (st.clave !== clave) { st.clave = clave; st.cola = []; }
  if (!st.cola.length) {
    if (st.f === 'fallos') st.cola = mezclar(X.fallos?.() || []);
    else {
      const ts = mezclar(temasDe(op, st.f)).slice(0, 6), propias = (await Promise.all(ts.map(t => cargar(t.id)))).flatMap(t => t.test.map(q => ({...q, tema: t.id})));
      const reales = mezclar(X.reales ? X.reales(st.f) || [] : propias.filter(q => q.pr === 'oficial'));
      // Lo que ha caído manda; las del temario completan.
      st.cola = (reales.length ? intercalar(reales, mezclar(X.reales ? propias : propias.filter(q => q.pr !== 'oficial'))) : mezclar(propias)).reverse();
    }
  }
  return st.cola.pop() || null;
}
async function generada(op, st, X) {
  const ts = temasDe(op, st.f);
  for (let i = 0; i < 8 && ts.length; i++) {
    const t = uno(ts), c = Math.random() < .3 && X.calculo?.(t.id), q = c || deTema(await cargar(t.id), st.vistas);
    if (q) { st.vistas.push(q.id); if (st.vistas.length > 150) st.vistas.shift(); return {...q, gen: true}; }
  }
  return null;
}
async function siguiente(op, st, X) {
  const vuelve = st.otra[0]?.en <= st.n ? st.otra.shift().q : null; // una generada que se falló vuelve a salir
  const nueva = st.f !== 'fallos' && (st.modo === 'nuevas' || st.modo === 'alterna' && st.turno % 2 === 1);
  const q = vuelve ? {...vuelve, vuelve: true} : nueva ? await generada(op, st, X) || await escrita(op, st, X) : await escrita(op, st, X);
  if (!vuelve) st.turno++;
  st.q = q && preparar(q); st.resp = null; st.niv = ''; st.t0 = Date.now();
}
const sello = q => q.gen ? ['nueva', q.vuelve ? 'Generada. Vuelve porque la fallaste' : 'Generada ahora'] : q.pr === 'oficial' || q.pr === 'adaptada' ? ['real', `De examen${q.ref ? `. ${esc(q.ref)}` : ''}`] : ['tema', 'Escrita para este tema'];

export async function entreno(v, p, op, X = {}) {
  const st = E[op], mio = ++turno, f = p.t || p.f; act = {v, op, X, st};
  if (p.modo && Object.hasOwn(MODOS, p.modo) && p.modo !== st.modo) Object.assign(st, {modo: p.modo, q: null});
  if (f && f !== st.f && (f === 'todo' || f === 'fallos' && X.fallos || temasDe(op, f).length)) Object.assign(st, {f, q: null, turno: 0, otra: []});
  if (!st.q) { v.innerHTML = '<p role="status">Preparando la pregunta…</p>'; await siguiente(op, st, X); }
  if (mio === turno) pinta();
}
const NB = {ita: {C: 'Temas comunes', E: 'Informática'}, a2: {}};
function pinta() {
  const {v, op, X, st} = act, q = st.q, ver = st.resp !== null, bien = ver && q.perm[st.resp] === 0, ts = FICHAS.filter(t => t.op === op), bl = [...new Set(ts.map(t => t.bloque))];
  const nb = b => NB[op][b] || `Bloque ${b}`, [cl, tx] = q ? sello(q) : [], tm = q && ficha(q.tema);
  v.innerHTML = `${banda(op, 'Entrenar', `<p>${X.reales || CIFRAS[op]?.frec ? 'Una pregunta de examen real y, después, una generada con tu temario.' : 'Una pregunta escrita para el tema y, después, una generada con tu temario.'} Las generadas no se acaban y todas se corrigen al momento.</p>`)}
    <div class="en-aj"><label class="filtro">Qué practicar <select><option value="todo">Todos los temas</option>${X.fallos ? `<option value="fallos">Mis fallos de exámenes (${X.fallos().length})</option>` : ''}${bl.map(b => `<optgroup label="${nb(b)}"><option value="${b}">${nb(b)}, todo mezclado</option>${ts.filter(t => t.bloque === b).map(t => `<option value="${t.id}">${t.n}. ${esc(t.titulo)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      ${st.f === 'fallos' ? '' : `<div class="chips" role="group" aria-label="Qué preguntas salen">${Object.entries(MODOS).map(([k, n]) => `<button type="button" class="chip" data-modo="${k}" aria-pressed="${st.modo === k}">${n}</button>`).join('')}</div>`}</div>
    ${q ? `<article class="ficha-q en-q"><p class="en-s"><b class="en-${cl}">${tx}</b>${tm ? `<span>Tema ${tm.n}. ${esc(tm.titulo)}</span>` : ''}</p><div class="enunciado">${q.q}</div>${ver ? '' : segurHTML(st.niv)}
      <div class="opciones" role="group" aria-label="Opciones">${opciones(q, st.resp, ver)}</div>
      ${ver ? `${trasSegur(st.niv, bien, false)}<div class="sol-x" role="status"><p class="sol-tit">${bien ? 'Correcta' : 'No era esa'}</p>${q.s}${tm ? `<a class="enlace" href="#/tema?id=${enl(q.tema)}&v=completo${q.a ? '&a=' + q.a : ''}">Ver esto en el tema</a>` : ''}</div>${bien || q.gen ? '' : motivoHTML(idSerie(q))}` : ''}
      <div class="cta"><button type="button" class="btn btn-main" data-sig>${ver ? 'Siguiente' : 'Saltar'}</button></div></article>`
    : `<div class="ficha-q"><p>${st.f === 'fallos' ? 'No tienes fallos pendientes.' : 'Aún no hay preguntas para esta selección.'}</p></div>`}
    <p class="marcador" aria-live="polite">Esta sesión: ${st.ok} de ${st.n} bien${st.racha > 2 ? `. Llevas ${st.racha} seguidas` : ''}.</p>
    <p class="nota-graf">Las generadas salen de las tablas y definiciones de tu temario. No son preguntas oficiales.</p>`;
  mates(v);
  const sel = $('select', v); sel.value = st.f;
  const cambia = async (x, foco) => { Object.assign(st, x, {q: null, turno: 0, otra: []}); await entreno(v, {}, op, X); $(foco, v)?.focus({preventScroll: true}); };
  sel.onchange = () => cambia({f: sel.value}, 'select');
  $$('[data-modo]', v).forEach(b => { b.onclick = () => cambia({modo: b.dataset.modo}, `[data-modo=${b.dataset.modo}]`); });
  atarSegur(v, x => { st.niv = x; }); atarMotivo(v);
  $$('.opcion', v).forEach(b => { b.onclick = () => contesta(Number(b.dataset.pos)); });
  const s = $('[data-sig]', v); if (s) s.onclick = avanza;
}
/** Las del banco de ITA llevan en el progreso el mismo nombre que en su tema. */
const idSerie = q => q.banco ? `${q.tema}/r-${q.id}` : q.id;
function contesta(pos) {
  const {op, X, st} = act, q = st.q; if (!q || st.resp !== null) return;
  st.resp = pos; const ok = q.perm[pos] === 0; st.n++; if (ok) { st.ok++; st.racha++; } else st.racha = 0;
  if (q.gen) { contarPregunta(op, ok); if (st.niv) anotarSeguridad(op, st.niv, ok); if (!ok) st.otra.push({en: st.n + 5, q}); }
  else if (q.banco) X.anotar(q.banco, ok, {elegida: q.perm[pos], nivel: st.niv, seg: Math.min(600, (Date.now() - st.t0) / 1000)});
  else responder(q, ok, Math.min(600, (Date.now() - st.t0) / 1000), st.niv, q.perm[pos]);
  pinta(); $('[data-sig]', act.v)?.focus({preventScroll: true});
}
async function avanza() {
  const {op, X, st} = act, mio = ++turno; await siguiente(op, st, X);
  if (mio === turno) { pinta(); $('.en-q', act.v)?.scrollIntoView({block: 'nearest'}); }
}
globalThis.document?.addEventListener('keydown', e => {
  if (!act?.v.isConnected || act.v.closest('[hidden]') || !$('.en-q', act.v) || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input,select,textarea') || $('dialog[open]')) return;
  const k = e.key.toLowerCase(), pos = k.length === 1 ? Math.max('1234'.indexOf(k), 'abcd'.indexOf(k)) : -1;
  if (pos >= 0 && act.st.resp === null) { e.preventDefault(); contesta(pos); }
});
/** Entrenar de GSI: no necesita ningún banco aparte. */
export const entrenarGsi = (v, p) => entreno(v, p, 'a2');
