// Copia a la carpeta indicada solo los temas que superan la validación: node tools/preparar-lote.mjs destino
import {copyFileSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';
import {archivos, compilarTema, Problemas} from './contenido/compilar.mjs';
import {SIMULACIONES} from './contenido/simulaciones.mjs';
const destino = process.argv[2]; if (!destino) { console.error('Falta la carpeta de destino'); process.exit(1); }
let n = 0;
for (const a of archivos('contenido')) {
  const P = new Problemas(), t = compilarTema(readFileSync(a, 'utf8'), a, P, {sims: SIMULACIONES});
  if (!t || P.l.length) { console.log(`Apartado: ${a} (${P.l.length} problemas)`); continue; }
  const d = join(destino, relative('contenido', a)); mkdirSync(dirname(d), {recursive: true}); copyFileSync(a, d); n++;
}
console.log(`${n} temas listos`);
