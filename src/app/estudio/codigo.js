// Lee lo que se escribe para llegar a un tema: «12», «III 12», «3.12», «gsi 2 5» o palabras del título.
export const normal = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const OPO = {gsi: 'a2', a2: 'a2', ita: 'ita', ing: 'ing', ingenieros: 'ing'};
const BLOQUE = {1: 'I', 2: 'II', 3: 'III', 4: 'IV', i: 'I', ii: 'II', iii: 'III', iv: 'IV', c: 'C', e: 'E', m: 'M', f: 'F'};
const FORMA = /^(?:(gsi|a2|ita|ingenieros|ing)\b[ .:-]*)?(?:bloque )?(?:([1-4])[ .:-]+|(iv|i{1,3}|[cemf])[ .:-]*)?(?:tema )?(\d{1,2})$/;
/** Devuelve {op, bloque, n} si es un código de tema; si no, null. */
export function leerCodigo(txt) {
  const m = FORMA.exec(normal(txt)); if (!m) return null;
  return {op: OPO[m[1]] || null, bloque: BLOQUE[m[2] || m[3]] || null, n: Number(m[4])};
}
/** ¿Encaja el tema {op, bloque, n, texto} con lo escrito? `texto` llega ya normalizado. */
export function encaja(txt, t) {
  const q = normal(txt); if (!q) return true;
  const c = leerCodigo(q);
  if (c) return c.n === t.n && (!c.bloque || c.bloque === t.bloque) && (!c.op || c.op === t.op);
  return q.split(' ').every(p => t.texto.includes(p));
}
