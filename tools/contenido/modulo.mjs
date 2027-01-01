// Módulo virtual «contenido:indice»: índice ligero en el arranque y un fragmento por tema, que se descarga al abrirlo.
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {archivos, compilarTema, Problemas, ficha, textoBusqueda, md} from './compilar.mjs';
import {sumarBanco, sumarNumericas} from './banco.mjs';
import {SIMULACIONES} from './simulaciones.mjs';

export const EXTRAS = ['glosario', 'formulario', 'legislacion', 'descargas', 'practicos', 'problemas-ing', 'pruebas'];
/** Usa contenido/ si existe; si no, el ejemplo público. Con `tolerante` aparta los temas con problemas en vez de fallar. */
export function reunir({dir, tolerante = false, edicion} = {}) {
  dir ??= archivos('contenido').length ? 'contenido' : 'contenido-ejemplo';
  const temas = [], fallos = [], ids = new Set();
  for (const a of archivos(dir)) {
    const P = new Problemas(), t = compilarTema(readFileSync(a, 'utf8'), a, P, {sims: SIMULACIONES});
    if (t && ids.has(t.id)) P.add(a, `id repetido «${t.id}»`);
    if (P.l.length) fallos.push(...P.l); if (!t || P.l.length) continue;
    if (edicion && !edicion.temas.includes(t.id)) continue; // lista cerrada: lo que no está autorizado no entra
    ids.add(t.id); temas.push(t);
  }
  // El banco ampliado es privado: la edición pública no lo lleva.
  const B = new Problemas(), banco = edicion ? {n: 0, filas: 0, mal: []} : sumarBanco(temas, dir, (t, donde, l) => md(t, donde, B, l));
  if (!edicion) banco.num = sumarNumericas(temas, (t, l) => md(t, 'preguntas de cálculo', B, l)).n;
  fallos.push(...banco.mal, ...B.l);
  if (fallos.length && !tolerante) throw new Error(`El contenido tiene ${fallos.length} problemas:\n${fallos.slice(0, 40).join('\n')}`);
  const BL = ['C', 'E', 'M', 'F', 'I', 'II', 'III', 'IV', 'P'];
  temas.sort((a, b) => a.op.localeCompare(b.op) || BL.indexOf(a.bloque) - BL.indexOf(b.bloque) || a.n - b.n);
  const extras = {};
  for (const k of EXTRAS) { if (edicion && !edicion.extras.includes(k)) continue; const p = join(dir, 'extras', k + '.json'); if (existsSync(p)) extras[k] = JSON.parse(readFileSync(p, 'utf8')); }
  for (const o of new Set(temas.map(t => t.op))) extras['busqueda-' + o] = Object.fromEntries(temas.filter(t => t.op === o).map(t => [t.id, textoBusqueda(t)]));
  return {dir, temas, extras, fallos, banco};
}
export function complemento(datos, cifras = {}) {
  return {name: 'contenido', setup(api) {
    api.onResolve({filter: /^contenido:/}, a => ({path: a.path, namespace: 'contenido'}));
    api.onLoad({filter: /.*/, namespace: 'contenido'}, a => {
      const [, que, k] = a.path.split(':');
      if (que === 'tema') return {contents: JSON.stringify(datos.temas.find(t => t.id === k)), loader: 'json'};
      if (que === 'extra') return {contents: JSON.stringify(datos.extras[k]), loader: 'json'};
      const carga = (l, tipo) => l.map(x => `${JSON.stringify(x)}:()=>import("contenido:${tipo}:${x}")`).join(',');
      return {contents: `export const FICHAS=${JSON.stringify(datos.temas.map(t => ({...ficha(t), ap: undefined})))};export const CIFRAS=${JSON.stringify(cifras)};export const CARGA={${carga(datos.temas.map(t => t.id), 'tema')}};export const EXTRAS={${carga(Object.keys(datos.extras), 'extra')}};`, loader: 'js', resolveDir: '.'};
    });
  }};
}
