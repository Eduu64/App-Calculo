#!/usr/bin/env node
// node tools/validar-contenido.mjs [archivo.md | carpeta]  → lista de problemas y resumen. Sale con 1 si hay alguno.
import {readFileSync, statSync} from 'node:fs';
import {compilarTodo, compilarTema, ficha, Problemas} from './contenido/compilar.mjs';
import {SIMULACIONES} from './contenido/simulaciones.mjs';
const ruta = process.argv[2] || 'contenido', sims = SIMULACIONES;
let temas, problemas;
if (statSync(ruta).isDirectory()) ({temas, problemas} = compilarTodo(ruta, {sims}));
else { const P = new Problemas(), t = compilarTema(readFileSync(ruta, 'utf8'), ruta, P, {sims}); temas = t ? [t] : []; problemas = P.l; }
for (const p of problemas) console.log('✗', p);
for (const t of temas) { const f = ficha(t); console.log(`${f.id}  ${f.ap.length} apartados, ${f.nd} diagramas, ${f.ne} ejercicios, ${f.nt} preguntas (${f.nof} oficiales), ${f.nf} tarjetas, ${f.ns} supuestos  [${f.estado}]`); }
console.log(`${temas.length} temas, ${problemas.length} problemas`);
process.exit(problemas.length ? 1 : 0);
