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
export const datosReales = dir => ({clas: json(join(dir, 'ita', 'clasificacion-comunes.json')), avisos: json(join(dir, 'ita', 'avisos-oficiales.json'))});
