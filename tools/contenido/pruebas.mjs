// Test cerrados con sus propias preguntas: exámenes oficiales de ITA en su orden y test propios. Un índice ligero y un fragmento por test.
import {examen, ordenFijo, examenGsi, puntuables, solucionGsi} from './reales.mjs';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]).replace(/\$/g, '<span class="dolar">&#36;</span>');
const parr = s => esc(s).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
const primera = (o, a) => [o[a], ...o.filter((_, i) => i !== a)].map(esc);
/** Sitio de cada opción en el original, con la correcta guardada en primer lugar. */
export const original = (o, a) => o.map((_, i) => i === a ? 0 : i < a ? i + 1 : i);
/** Las tres últimas de cada examen oficial de ITA son de reserva y no puntúan. */
export const RESERVA = 3;
export function montarPruebas(preguntas, propias = [], {clas = {}, avisos = {}} = {}, gsi = {}) {
  const l = [];
  const porEx = Map.groupBy(preguntas.filter(q => /^(AL|PI)\d{4}$/.test(q.e)), q => q.e);
  for (const [e, qs] of [...porEx].sort((a, b) => b[0].slice(2) - a[0].slice(2) || a[0].localeCompare(b[0]))) {
    const orden = qs.slice().sort((a, b) => a.n - b.n).slice(0, -RESERVA);
    l.push({id: `ita-r${e.toLowerCase()}`, op: 'ita', g: 'real', t: `${e.slice(2)}, ${e.startsWith('PI') ? 'promoción interna' : 'acceso libre'}`, q: orden.map(q => {
      const tema = q.t ? `ita-e${String(q.t).padStart(2, '0')}` : clas[q.id] ? `ita-c${clas[q.id]}` : 'ita-comunes', a = avisos[q.id], nota = typeof a === 'string' ? a : a?.aviso || a?.nota || '';
      return {id: `${tema}/r-${q.id}`, tema, q: `<p>${esc(q.q)}</p>`, o: primera(q.o, q.a), ord: original(q.o, q.a), x: ['', '', '', ''], pr: 'oficial', ref: `${examen(q.e)}, pregunta ${q.n}`, s: `<p>La correcta es «${esc(q.o[q.a])}», según la plantilla del examen.</p>${q.nota || ''}${nota ? `<p><b>Ojo:</b> ${esc(nota)}</p>` : ''}`}; })});
  }
  for (const [e, qs] of [...Map.groupBy(gsi.preguntas || [], q => q.e)].sort((a, b) => b[0].slice(2) - a[0].slice(2) || a[0].localeCompare(b[0]))) {
    const cuentan = puntuables(qs), fuera = qs.filter(q => q.n <= 100 && !(q.a >= 0)).length;
    l.push({id: `gsi-r${e.toLowerCase()}`, op: 'a2', g: 'real', t: `${e.slice(2)}, ${e.startsWith('PI') ? 'promoción interna' : 'acceso libre'}`, ...(fuera ? {anu: fuera} : {}), ...(e.endsWith('2018') ? {esc: 1} : {}), q: cuentan.map(q => {
      const tema = gsi.clas[q.id];
      return {id: `${tema}/r-${q.id}`, tema, q: `<p>${esc(q.q)}</p>`, o: primera(q.o, q.a), ord: original(q.o, q.a), x: ['', '', '', ''], pr: 'oficial', ref: `${examenGsi(e)}, ${q.n > 100 ? `reserva ${q.n - 100}` : `pregunta ${q.n}`}`, s: solucionGsi(q, tema, gsi.avisos)}; })});
  }
  for (const p of propias) l.push({...p, q: p.q.map((q, i) => ({id: `${p.id}/${i + 1}`, tema: p.tema || p.id, q: parr(q.q), o: primera(q.o, q.a), ord: ordenFijo(q.o, q.a), x: ['', '', '', ''], pr: 'propia', s: parr(q.s)}))});
  return {pruebas: l.map(({q, ...x}) => ({...x, n: q.length})), ...Object.fromEntries(l.map(p => [`prueba-${p.id}`, p.q]))};
}
