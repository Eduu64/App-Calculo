// Amplía el test de cada tema con contenido/banco/*.txt. Cada grupo es una tabla de conceptos que se excluyen entre sí:
//   @@ ita-e22,a2-2-08 | ¿Qué hace {t}? | ¿Qué protocolo {d}?
//   TCP = entrega los bytes en orden y sin pérdidas
// De cada fila salen la pregunta directa y la inversa, y de cada dos, una de «señala la incorrecta». Las opciones falsas son
// las otras filas, así que al fallar se explica qué era cada una. El resultado es siempre el mismo.
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {NUMERICAS, numerica} from '../../src/app/estudio/numericas.js';
import {GENERADORES, generar} from '../../src/app/academia/ita-gen.js';

const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+#./ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const huella = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const may = s => s[0].toUpperCase() + s.slice(1);
const otros = (l, i, sal, n = 3) => l.map((f, j) => [huella(sal + f.t), f, j]).filter(x => x[2] !== i).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);

export function leerBanco(txt, donde, mal = []) {
  const g = [];
  for (const l of txt.replace(/\r/g, '').split('\n')) {
    if (!l.trim() || l.startsWith('//')) continue;
    if (l.startsWith('@@ ')) {
      const [temas, dir, inv] = l.slice(3).split(' | ').map(x => x.trim());
      if (!dir?.includes('{t}') || !inv?.includes('{d}')) mal.push(`${donde}: cabecera incompleta «${l.slice(0, 70)}»`);
      g.push({temas: temas.split(','), dir, inv, filas: []}); continue;
    }
    const i = l.indexOf(' = '), x = g.at(-1);
    if (i < 1 || !x) { mal.push(`${donde}: línea sin « = »: «${l.slice(0, 70)}»`); continue; }
    x.filas.push({t: l.slice(0, i).trim(), d: l.slice(i + 3).trim().replace(/\.$/, '')});
  }
  for (const x of g) {
    const de = `${donde}, «${x.dir}» (${x.temas[0]})`;
    if (x.filas.length < 4) mal.push(`${de}: necesita cuatro filas`);
    for (const k of ['t', 'd']) if (new Set(x.filas.map(f => /[$`]/.test(f[k]) ? f[k] : f[k].toLowerCase())).size !== x.filas.length) mal.push(`${de}: filas repetidas`);
    for (const f of x.filas) if (!/[$`]/.test(f.t) && ` ${llano(f.d)} `.includes(` ${llano(f.t)} `)) mal.push(`${de}: la definición de «${f.t}» contiene su nombre`);
  }
  return g;
}
export function preguntasDe(g, md) {
  const out = [], L = g.filas; let hecho = '', vez = 0;
  const pon = (q, o, x, s, d) => out.push({q: md(q), o: o.map(z => md(z, true)), x: ['', ...x.map(z => md(z, true))], s: md(s), a: '', d, pr: 'propia', k: `${hecho}-${vez++}`});
  L.forEach((f, i) => {
    hecho = huella(g.dir + f.t).toString(36); vez = 0;
    const a = otros(L, i, 'd' + f.t), b = otros(L, i, 'i' + f.d), sol = `**${may(f.t)}**: ${f.d}.`;
    pon(g.dir.replace('{t}', f.t), [may(f.d), ...a.map(z => may(z.d))], a.map(z => `Eso corresponde a **${z.t}**.`), sol, 1);
    pon(g.inv.replace('{d}', f.d), [may(f.t), ...b.map(z => may(z.t))], b.map(z => `**${may(z.t)}**: ${z.d}.`), sol, 2);
    if (i % 2) return;
    const [m, ...v] = otros(L, i, 'f' + f.t, 4); if (v.length < 3) return;
    pon(`Para «${g.dir.replace(/\{t\}/g, '…')}», señala la pareja **incorrecta**.`, [`**${may(f.t)}**: ${m.d}`, ...v.map(z => `**${may(z.t)}**: ${z.d}`)], v.map(() => 'Es correcta.'), `Está cambiada. ${sol} Lo otro corresponde a **${m.t}**.`, 2);
  });
  return out;
}
/** Añade a cada tema las preguntas de sus grupos. Devuelve cuántas ha puesto y los fallos. */
export function sumarBanco(temas, dir, md) {
  const d = join(dir, 'banco'), mal = [], por = new Map(temas.map(t => [t.id, t])); let n = 0, filas = 0;
  if (!existsSync(d)) return {n, filas, mal};
  for (const f of readdirSync(d).filter(x => x.endsWith('.txt')).sort()) for (const g of leerBanco(readFileSync(join(d, f), 'utf8'), f, mal)) {
    filas += g.filas.length; const qs = preguntasDe(g, (t, l) => md(t, `banco/${f}`, l));
    for (const id of g.temas) {
      const t = por.get(id); if (!t) { mal.push(`${f}: no existe el tema ${id}`); continue; }
      const ya = new Set(t.test.map(q => q.id));
      for (const {k, ...q} of qs) { const i = `${id}/b${k}`; if (ya.has(i)) { mal.push(`${f}: pregunta repetida en ${id}: ${q.q}`); continue; } ya.add(i); t.test.push({id: i, ...q}); n++; }
    }
  }
  return {n, filas, mal};
}

// Preguntas de cálculo fijas: se sacan de los mismos generadores que usa la aplicación, siempre con las mismas semillas.
const EN_GSI = {8: 'a2-3-02', 9: 'a2-2-01', 13: 'a2-2-02', 14: 'a2-4-05', 17: 'a2-4-07', 21: 'a2-2-08', 22: 'a2-2-08', 36: 'a2-3-05', 42: 'a2-2-01', 47: 'a2-4-12', 6: 'a2-4-06'};
const DE_PRUEBAS = new Set(['Complejidad ciclomática']);
export function sumarNumericas(temas, md, cuantas = 14) {
  const por = new Map(temas.map(t => [t.id, t])), mal = []; let n = 0;
  const serie = (ids, nombre, una) => {
    const l = ids.map(i => por.get(i)).filter(Boolean); if (!l.length) return;
    const vistas = new Set(), sal = huella(nombre);
    for (let i = 0, j = 0; i < cuantas && j < 400; j++) {
      const e = una((sal + j * 7919) >>> 0), clave = e.q; if (vistas.has(clave)) continue; vistas.add(clave); i++;
      const q = {q: md(e.q), o: e.o.map(z => md(z, true)), x: ['', '', '', ''], s: md(e.s), a: '', d: 2, pr: 'propia'};
      for (const t of l) { t.test.push({id: `${t.id}/n${sal.toString(36)}-${i}`, ...q}); n++; }
    }
  };
  NUMERICAS.forEach(([t, k], i) => serie([t], `${t} ${k}`, s => numerica(i, s)));
  GENERADORES.forEach((g, i) => serie(DE_PRUEBAS.has(g.k) ? ['ita-e07', 'a2-3-07'] : [`ita-e${String(g.t).padStart(2, '0')}`, EN_GSI[g.t]], g.k, s => {
    let x = s >>> 0; return generar(i, () => { x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; });
  }));
  return {n, mal};
}
