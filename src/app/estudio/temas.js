// Acceso a los temas: el índice va en el arranque y cada tema se descarga al abrirlo.
import {FICHAS, CARGA, EXTRAS, CIFRAS} from 'contenido:indice';
import PROGRAMAS from '../data/programas.json';
export {FICHAS, PROGRAMAS, CIFRAS};
export const OPS = {
  ing: {id: 'ing', curso: 'ingenieros', ruta: 'ingenieros', n: 'Ingenieros', largo: 'Cuerpo de Ingenieros Politécnicos del Ejército de Tierra', que: 'Matemáticas, Física e Inglés', entrenar: '#/entrenar', temario: '#/estudio?op=ing'},
  ita: {id: 'ita', curso: 'ita', ruta: 'ita', n: 'ITA Armada', largo: 'Ingenieros Técnicos de Arsenales de la Armada', que: 'Temas comunes, Informática e Inglés', entrenar: '#/ita-entrenar', temario: '#/estudio?op=ita'},
  a2: {id: 'a2', curso: 'a2', ruta: 'a2', n: 'A2 AGE', largo: 'Gestión de Sistemas e Informática del Estado', que: '58 temas, test y supuesto práctico', entrenar: '#/test?op=a2', temario: '#/estudio?op=a2'}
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
export const idOficial = (op, bloque, n) => op === 'a2' ? `a2-${['I', 'II', 'III', 'IV'].indexOf(bloque) + 1}-${String(n).padStart(2, '0')}` : op === 'ita' ? (bloque === 'C' ? `ita-c${n}` : `ita-${String(n).padStart(2, '0')}`) : `ing-${String(n).padStart(2, '0')}`;
/** Junta preguntas de varios temas. `ids` limita a unas concretas. */
export async function preguntasDe(temas, ids) {
  const ts = await Promise.all([...new Set(temas)].filter(t => CARGA[t]).map(cargar)), s = ids && new Set(ids);
  return ts.flatMap(t => t.test.filter(q => !s || s.has(q.id)).map(q => ({...q, tema: t.id})));
}
export const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
