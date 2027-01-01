// Acceso a los temas: el índice va en el arranque y cada tema se descarga al abrirlo.
import {FICHAS, CARGA, EXTRAS, CIFRAS} from 'contenido:indice';
import PROGRAMAS from '../data/programas.json';
export {FICHAS, PROGRAMAS, CIFRAS};
export const OPS = {
  ing: {id: 'ing', curso: 'ingenieros', ruta: 'ingenieros', n: 'Ingenieros', largo: 'Cuerpo de Ingenieros Politécnicos del Ejército de Tierra', que: 'Matemáticas, Física e Inglés', entrenar: __PUBLICA__ ? '#/test?op=ing' : '#/entrenar', temario: '#/estudio?op=ing'},
  ita: {id: 'ita', curso: 'ita', ruta: 'ita', n: 'ITA Armada', largo: 'Ingenieros Técnicos de Arsenales de la Armada', que: 'Temas comunes, Informática e Inglés', entrenar: __PUBLICA__ ? '#/test?op=ita' : '#/ita-entrenar', temario: '#/estudio?op=ita'},
  a2: {id: 'a2', curso: 'a2', ruta: 'gsi', n: 'GSI', largo: 'Cuerpo de Gestión de Sistemas e Informática de la AGE, A2', que: '58 temas, test y supuesto práctico', entrenar: '#/entreno?op=gsi', temario: '#/estudio?op=gsi'}
};
const mapa = new Map(FICHAS.map(f => [f.id, f])), cache = new Map();
export const ficha = id => mapa.get(id);
export const deOp = op => FICHAS.filter(f => f.op === op);
export async function cargar(id) {
  if (cache.has(id)) return cache.get(id);
  if (!CARGA[id]) throw new Error(`El tema ${id} no está disponible.`);
  const t = (await CARGA[id]()).default; cache.set(id, t); return t;
}
export const extra = async k => EXTRAS[k] ? (await EXTRAS[k]()).default : null;
export {idOficial} from './datos.js';
/** Junta preguntas de varios temas. `ids` limita a unas concretas. */
export async function preguntasDe(temas, ids) {
  const ts = await Promise.all([...new Set(temas)].filter(t => CARGA[t]).map(cargar)), s = ids && new Set(ids);
  const l = ts.flatMap(t => t.test.filter(q => !s || s.has(q.id)).map(q => ({...q, tema: t.id})));
  if (!s) return l;
  // Lo que no está en ningún tema viene de un examen cerrado: se busca en el suyo.
  l.forEach(q => s.delete(q.id));
  const de = new Set([...s].map(pruebaDe).filter(Boolean));
  for (const qs of await Promise.all([...de].map(extra))) l.push(...qs.filter(q => s.has(q.id)));
  return l;
}
/** Fragmento del examen cerrado al que pertenece una pregunta. */
export const pruebaDe = id => { const r = /\/r-((?:AL|PI)\d{4})-/.exec(id), k = `prueba-${r ? `${id.startsWith('a2-') ? 'gsi' : 'ita'}-r${r[1].toLowerCase()}` : id.split('/')[0]}`; return Object.hasOwn(EXTRAS, k) ? k : ''; };
export const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Tema del programa al que corresponde cada materia de los apuntes y del banco de ITA (0 son los comunes). */
export const temaIta = n => !n ? 'ita-c1' : `ita-e${String(n === 9 ? 8 : n).padStart(2, '0')}`;
