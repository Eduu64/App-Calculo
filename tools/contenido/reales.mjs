// Suma a cada tema guiado de ITA las preguntas de examen reales que ya estaban en el banco, con su procedencia.
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const clave = s => String(s).replace(/<[^>]+>/g, '').replace(/&\w+;|[^\p{L}\p{N}]+/gu, '').toLowerCase().slice(0, 90);
const json = p => existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
export const examen = e => `ITA ${e.slice(2)} ${e.startsWith('PI') ? 'promoción interna' : 'acceso libre'}`;
/** Opciones que solo se entienden en su sitio: «B y C», «Todas las anteriores», «Ninguna es correcta»… */
const POSICIONAL = /anterior|^(a )?(con )?(en )?(ningun[oa]s?|ambas)\b|^tod[ao]s\b|(^|\s|\()[a-d]\)?,? (y|e|o) (la )?[a-d]\)?($|\s|\))/i;
/** Orden original del examen si alguna opción depende de él; si no, nada y la app las baraja. La correcta va siempre la primera en `o`. */
export const ordenFijo = (o, a) => o.some(x => POSICIONAL.test(x.trim())) ? o.map((_, i) => i === a ? 0 : i < a ? i + 1 : i) : undefined;

export function sumarReales(temas, preguntas, {clas = {}, avisos = {}} = {}) {
  let n = 0;
  for (const t of temas.filter(x => x.op === 'ita')) {
    const ya = new Set(t.test.map(q => clave(q.q)));
    for (const q of preguntas) {
      const suyo = q.t ? t.bloque === 'E' && q.t === t.n : t.bloque === 'C' && clas[q.id] === t.n;
      if (!suyo || ya.has(clave(q.q)) || q.o.length !== 4) continue;
      const a = avisos[q.id], nota = typeof a === 'string' ? a : a?.aviso || a?.nota || '';
      t.test.push({id: `${t.id}/r-${q.id}`, q: `<p>${esc(q.q)}</p>`, o: [q.o[q.a], ...q.o.filter((_, i) => i !== q.a)].map(esc), ord: ordenFijo(q.o, q.a), x: ['', '', '', ''], a: '', d: 2, pr: 'oficial', ref: `${examen(q.e)}, pregunta ${q.n}`,
        s: `<p>La correcta es «${esc(q.o[q.a])}», según la plantilla del examen.</p>${q.nota || ''}${nota ? `<p><b>Ojo:</b> ${esc(nota)}</p>` : ''}`});
      n++;
    }
  }
  return n;
}
// ---------- GSI: cuestionarios y plantillas definitivas del INAP ----------
export const examenGsi = e => `GSI ${e.slice(2)} ${e.startsWith('PI') ? 'promoción interna' : 'acceso libre'}`;
const vale = q => q.a >= 0 && q.a < 4 && q.o?.length === 4;
/** Lo que hay que saber de una pregunta antigua: si la norma ha cambiado o si su texto viene de un documento escaneado. */
export const ojoGsi = (q, tema, avisos = {}) => avisos[q.id] || (tema.startsWith('a2-1-') && q.e.slice(2) < 2022 ? `Es una pregunta de ${q.e.slice(2)}. Comprueba que la norma no haya cambiado desde entonces.` : '');
export const solucionGsi = (q, tema, avisos) => { const o = ojoGsi(q, tema, avisos); return `<p>La correcta es «${esc(q.o[q.a]).replace(/\.$/, '')}», según la plantilla definitiva del tribunal.</p>${o ? `<p><b>Ojo:</b> ${esc(o)}</p>` : ''}`; };
/** Las que puntúan: cien. Las anuladas dejan su sitio a las de reserva, por su orden. */
export function puntuables(qs) { const l = qs.slice().sort((a, b) => a.n - b.n), b = l.filter(q => q.n <= 100 && vale(q)); return [...b, ...l.filter(q => q.n > 100 && vale(q)).slice(0, 100 - b.length)]; }
export function sumarGsi(temas, {preguntas = [], clas = {}, avisos = {}} = {}) {
  let n = 0;
  for (const t of temas.filter(x => x.op === 'a2')) {
    const ya = new Set(t.test.map(q => clave(q.q)));
    for (const q of preguntas) {
      // La misma pregunta cae a veces en libre y en promoción interna: en el tema solo entra una.
      if (clas[q.id] !== t.id || !vale(q) || ya.has(clave(q.q + q.o[q.a]))) continue;
      ya.add(clave(q.q + q.o[q.a]));
      t.test.push({id: `${t.id}/r-${q.id}`, q: `<p>${esc(q.q)}</p>`, o: [q.o[q.a], ...q.o.filter((_, i) => i !== q.a)].map(esc), ord: ordenFijo(q.o, q.a), x: ['', '', '', ''], a: '', d: 2, pr: 'oficial', ref: `${examenGsi(q.e)}, ${q.n > 100 ? `reserva ${q.n - 100}` : `pregunta ${q.n}`}`, s: solucionGsi(q, t.id, avisos)});
      n++;
    }
  }
  return n;
}
/** Cuántas veces ha caído cada tema: {I1: 8, II3: 12…}, sobre las preguntas que puntuaron. */
export function frecuenciaGsi({preguntas = [], clas = {}} = {}) {
  const f = {}, es = [...Map.groupBy(preguntas, q => q.e)]; if (!es.length) return null;
  let n = 0;
  for (const [, qs] of es) for (const q of puntuables(qs)) { const r = /^a2-(\d)-(\d\d)$/.exec(clas[q.id] || ''); if (!r) continue; const k = ['I', 'II', 'III', 'IV'][r[1] - 1] + Number(r[2]); f[k] = (f[k] || 0) + 1; n++; }
  const a = es.map(([e]) => Number(e.slice(2)));
  return {frec: f, preguntas: n, examenes: es.length, anios: [Math.min(...a), Math.max(...a)]};
}
const lista = p => existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : [];
export const datosGsi = dir => ({preguntas: lista(join(dir, 'a2-oficial', 'preguntas.json')), clas: json(join(dir, 'a2-oficial', 'clasificacion.json')), avisos: json(join(dir, 'a2-oficial', 'avisos.json'))});
export const datosReales = dir => ({clas: json(join(dir, 'ita', 'clasificacion-comunes.json')), avisos: json(join(dir, 'ita', 'avisos-oficiales.json'))});
