// Genera los PDF de estudio con el navegador instalado (Edge o Chrome), sin servicios externos.
// node tools/generar-pdf.mjs [filtro de id]   → public/materiales/** y contenido/extras/descargas.json
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, extname, join} from 'node:path';
import katex from 'katex';
import {reunir} from './contenido/modulo.mjs';
import {sumarReales, datosReales} from './contenido/reales.mjs';

const NAV = [process.env.NAVEGADOR, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => p && existsSync(p));
if (!NAV) throw new Error('No encuentro Edge ni Chrome. Indica la ruta en NAVEGADOR.');
const OP = {ing: 'Ingenieros Ejército de Tierra', ita: 'ITA Armada', a2: 'GSI (A2 AGE)', comun: 'Fundamentos'}, SAL = 'public/materiales', filtro = process.argv[2] || '';
const BL = {C: 'Temas comunes', E: 'Temas específicos', M: 'Matemáticas', F: 'Física', I: 'Bloque I', II: 'Bloque II', III: 'Bloque III', IV: 'Bloque IV'};
const PROC = {propia: 'Elaboración propia', oficial: 'Oficial', adaptada: 'Oficial adaptada', academia: 'Academia'};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]), des = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#36;/g, '\\$').replace(/&amp;/g, '&');
const mates = h => h.split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/).map((t, i) => i % 2 ? t : t.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, a, b) => katex.renderToString(des(a ?? b), {displayMode: a !== undefined, throwOnError: false, strict: 'ignore'}))).join('');
const S = (t, h) => h ? `<section class="lx-sec"><h2>${t}</h2>${h}</section>` : '';
const mezcla = (l, s) => { let x = [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); return l.map(v => [x = (x * 1664525 + 1013904223) >>> 0, v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); };

const PIEZAS = {
  tema: {n: 'Temas', t: 'Tema completo', h: t => S('Antes de empezar', t.antes) + S('La idea, explicada de forma sencilla', t.sencilla) + S('Mapa del tema', t.mapa) + t.desarrollo.map(d => S(d.t, d.h)).join('') + S('Confusiones frecuentes', t.confusiones) + S('Para memorizar', t.memorizar) + S('Trampas de examen', t.trampas) + S('Fuentes', t.fuentes)},
  resumen: {n: 'Resúmenes', t: 'Resumen y chuleta', h: t => S('La idea', t.sencilla) + S('Chuleta', t.chuleta) + S('Para memorizar', t.memorizar) + S('Trampas de examen', t.trampas) + S('Confusiones frecuentes', t.confusiones)},
  ejercicios: {n: 'Ejercicios resueltos', t: 'Ejercicios y soluciones', h: t => t.ejercicios.length && `<h2>Enunciados</h2>` + t.ejercicios.map((e, i) => `<article class="pej"><h3>${i + 1}. ${e.t}</h3><p class="lx-meta">Nivel ${e.nivel}. Unos ${e.min} minutos.</p>${e.enunciado}${e.dibujo || ''}</article>`).join('') + '<h2 class="salto">Soluciones paso a paso</h2>' + t.ejercicios.map((e, i) => `<article class="pej"><h3>${i + 1}. ${e.t}</h3>${C('Qué ocurre', e.fenomeno)}${C('Datos e incógnitas', e.datos)}${C('Cómo reconocerlo', e.tipo)}${C('Teoría', e.teoria)}${C('Método', e.metodo)}${e.inicio ? C('Partimos de', e.inicio) : ''}${e.pasos.map((p, j) => `<div class="paso"><h4>Paso ${j + 1}. ${p.t}</h4>${p.haz || ''}<div class="queda">${p.queda}</div>${C('Por qué', p.porque)}${C('Propiedad', p.regla)}${C('Más fácil', p.facil)}</div>`).join('')}<div class="pf-res"><h4>Resultado</h4>${e.resultado}</div>${C('Comprobación', e.comprobacion)}${C('Unidades', e.unidades)}${C('Qué significa', e.interpretacion)}${C('Errores frecuentes', e.errores)}${C('Método rápido', e.rapido)}</article>`).join('')},
  test: {n: 'Test', t: 'Test con soluciones', h: t => {
    const Q = t.test.map(q => ({...q, p: mezcla([0, 1, 2, 3], q.id)})), L = 'ABCD', ok = q => L[q.p.indexOf(0)];
    return `<h2>Preguntas</h2><p class="lx-meta">${Q.length} preguntas. Cada una indica su procedencia. Tapa las soluciones del final.</p><ol class="pt">${Q.map(q => `<li>${q.q}<ul>${q.p.map((o, j) => `<li><b>${L[j]}</b> ${q.o[o]}</li>`).join('')}</ul></li>`).join('')}</ol><h2 class="salto">Plantilla de respuestas</h2><div class="plantilla">${Q.map((q, i) => `<span><b>${i + 1}</b> ${ok(q)}</span>`).join('')}</div><h2>Soluciones explicadas</h2>${Q.map((q, i) => `<div class="so"><p><b>${i + 1}. Respuesta ${ok(q)}.</b> <span class="lx-meta">${PROC[q.pr]}${q.ref ? ': ' + esc(q.ref) : ''}</span></p>${q.s}${q.p.some(o => o && q.x[o]) ? `<ul>${q.p.map((o, j) => o && q.x[o] ? `<li><b>${L[j]}</b> ${q.x[o]}</li>` : '').join('')}</ul>` : ''}</div>`).join('')}`;
  }},
  tarjetas: {n: 'Tarjetas', t: 'Tarjetas para recortar', h: t => `<p class="lx-meta">Recorta cada fila y dóblala por la línea central: pregunta a la izquierda y respuesta a la derecha.</p><div class="tj">${t.tarjetas.map(c => `<div><div>${c.p}</div><div>${c.r}</div></div>`).join('')}</div>`},
  supuestos: {n: 'Supuestos prácticos', t: 'Supuestos prácticos resueltos', h: t => t.supuestos.length && t.supuestos.map((s, i) => `<article${i ? ' class="salto"' : ''}><h2>${s.t}</h2><p class="lx-meta">Tiempo: ${s.min} minutos</p>${s.p.map(p => `<h3>${p.t}</h3>${p.h}`).join('')}</article>`).join('')}
};
function C(t, h) { return h ? `<div class="cl"><b>${t}.</b> ${h}</div>` : ''; }
const CSS = `.katex svg{max-width:none}body{background:#fff!important;color:#111;font-size:10pt;line-height:1.5;counter-reset:none}main{max-width:none;width:auto;padding:0;margin:0}h1{font-size:25pt;margin:0 0 6pt}h2{font-size:16pt;margin:16pt 0 6pt}h3{font:700 12pt/1.3 var(--body);margin:11pt 0 4pt}h4{font:700 10.5pt/1.3 var(--body);margin:8pt 0 3pt}p{margin:0 0 6pt}ul,ol{margin:0 0 6pt;padding-left:18pt}
.cab{border-bottom:2pt solid #111;margin-bottom:10pt;padding-bottom:6pt}.cab p{margin:0;color:#444}.lx-txt{font-size:10pt;line-height:1.5}.lx-txt>.lx-sec{max-width:none;margin-bottom:8pt}.lx-txt h2{font-size:16pt}.lx-txt h3{font-size:12pt}.salto{break-before:page}
.paso{border-top:.5pt solid #999;padding-top:4pt;margin-top:8pt}.queda{background:#eef6ef;padding:3pt 8pt;margin:4pt 0;border-radius:3pt;break-inside:avoid}.cl{margin:3pt 0}.cl>p{display:inline}.pej{margin-bottom:14pt}.katex-display{margin:4pt 0;padding:0;overflow:visible}.katex{font-size:1.08em}
.pt>li{break-inside:avoid;margin-bottom:8pt}.pt ul{list-style:none;padding:0}.so{break-inside:avoid;border-bottom:.5pt solid #bbb;padding:4pt 0}.plantilla{display:grid;grid-template-columns:repeat(8,1fr);gap:4pt}.plantilla span{border:.5pt solid #999;padding:2pt 5pt}
.tj>div{display:grid;grid-template-columns:1fr 1fr;border:.7pt dashed #666;margin-bottom:-.7pt;break-inside:avoid;min-height:82pt}.tj>div>div{padding:8pt 10pt;align-self:center}.tj>div>div:first-child{font-weight:700;border-right:.5pt dotted #999}
.dg-marco{border:0;padding:0;overflow:visible}.dg svg{max-height:95mm}.tabla{overflow:visible}pre{white-space:pre-wrap}a{color:inherit}.sm{display:none}@page{size:A4;margin:15mm 14mm 16mm}`;

const {temas, dir} = reunir({tolerante: true}), banco = existsSync('src/app/data/ita.json') ? JSON.parse(readFileSync('src/app/data/ita.json', 'utf8')).preguntas : [];
sumarReales(temas, banco, datosReales(dir));
if (!existsSync('dist/assets')) throw new Error('Compila antes la aplicación: npm run build');
const hoja = readdirSync('dist/assets').find(f => /^style-.*\.css$/.test(f)), paginas = new Map(), T = {'.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8'};
const srv = createServer((q, r) => { const p = decodeURIComponent(q.url.slice(1)); if (paginas.has(p)) { r.writeHead(200, {'content-type': T['.html']}); return r.end(paginas.get(p)); } const f = join('dist', p); if (p.includes('..') || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': T[extname(f)] || 'application/octet-stream'}); r.end(readFileSync(f)); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${srv.address().port}/`;
const limpio = s => s.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
const CACHE = 'contenido/.pdf-cache.json', cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}, cola = [], grupos = {};
const estilo = createHash('sha1').update(CSS).digest('hex').slice(0, 8);
const fecha = t => `${{elaborado: 'Elaborado, sin segunda revisión,', revisado: 'Revisado', verificado: 'Verificado'}[t.estado] || 'Preparado'} el ${t.rev.split('-').reverse().join('/')}`;
function encola({clave, rutaWeb, linea, titulo, pie, h}) {
  if (filtro && !clave.includes(filtro)) return;
  const html = `<!doctype html><html lang="es" data-theme="light"><meta charset="utf-8"><title>${esc(titulo)}</title><link rel="stylesheet" href="/assets/${hoja}"><style>${CSS}</style><body><main><div class="cab"><p>Casilla. ${linea}</p><h1>${esc(titulo)}</h1><p>${pie} Uso personal.</p></div><div class="lx-txt">${mates(h)}</div></main></body></html>`;
  const marca = createHash('sha1').update(html.replace(hoja, '')).digest('hex') + estilo, sal = join(SAL, rutaWeb);
  if (cache[rutaWeb] === marca && existsSync(sal)) return;
  paginas.set(`p/${clave}.html`, html); cola.push({url: base + `p/${clave}.html`, sal, k: rutaWeb, marca});
}
for (const t of temas) for (const [k, P] of Object.entries(PIEZAS)) {
  const h = P.h(t); if (!h) continue;
  const nom = `Tema ${String(t.n).padStart(2, '0')} - ${limpio(t.titulo)}.pdf`, ruta = `${t.op}/${BL[t.bloque] ? limpio(BL[t.bloque]) + '/' : ''}${P.n}/${nom}`, rutaWeb = `${t.op}/${t.id}-${k}.pdf`;
  (grupos[`${OP[t.op]}${BL[t.bloque] ? '. ' + BL[t.bloque] : ''}`] ??= []).push({a: rutaWeb, n: `Tema ${t.n}. ${t.titulo}`, k: P.t, d: ruta});
  encola({clave: `${t.id}-${k}`, rutaWeb, linea: `${OP[t.op]}. ${BL[t.bloque] || t.bloque}. Tema ${t.n}`, titulo: t.titulo, pie: `${P.t}. ${fecha(t)}.`, h});
}
// Bibliotecas completas en un solo PDF.
const lee = n => existsSync(`contenido/extras/${n}.json`) ? JSON.parse(readFileSync(`contenido/extras/${n}.json`, 'utf8')) : null;
const porGrupo = l => l.reduce((g, x) => ((g[x.g] ??= []).push(x), g), {});
for (const [k, rutaWeb, titulo, f] of [
  ['formulario', 'ing/formulario.pdf', 'Formulario', l => Object.entries(porGrupo(l)).map(([g, xs]) => `<h2>${g}</h2>` + xs.map(x => `<article class="so"><h3>${x.n}</h3>$$${x.f}$$${C('Qué es cada símbolo', x.s)}${C('Cuándo se usa', x.c)}${C('Ejemplo', x.e)}</article>`).join('')).join('')],
  ['glosario', 'comun/glosario.pdf', 'Glosario informático', l => l.map(x => `<article class="so"><h3>${esc(x.n)}</h3>${x.a ? `<p class="lx-meta">${esc(x.a)}</p>` : ''}<p>${x.d}</p>${C('Ejemplo', x.e)}${C('No lo confundas', x.c)}</article>`).join('')]]) {
  const l = lee(k); if (!l) continue;
  (grupos.Bibliotecas ??= []).push({a: rutaWeb, n: titulo, k: `${l.length} entradas`, d: `${titulo}.pdf`});
  encola({clave: k, rutaWeb, linea: 'Biblioteca', titulo, pie: `${l.length} entradas.`, h: f(l)});
}
console.log(`${cola.length} PDF por generar`);
let hechos = 0; const mal = [];
async function obrero(n) {
  const perfil = mkdtempSync(join(tmpdir(), 'acad-pdf-'));
  for (let x; (x = cola.shift());) {
    mkdirSync(dirname(x.sal), {recursive: true}); rmSync(x.sal, {force: true});
    await new Promise(ok => { const p = spawn(NAV, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-pdf-header-footer', `--user-data-dir=${perfil}`, `--print-to-pdf=${join(process.cwd(), x.sal)}`, x.url], {stdio: 'ignore'}), z = setTimeout(() => p.kill(), 60000); p.on('exit', () => { clearTimeout(z); ok(); }); });
    if (existsSync(x.sal) && statSync(x.sal).size > 5000) { cache[x.k] = x.marca; hechos++; } else mal.push(x.k);
    if (hechos % 25 === 0) writeFileSync(CACHE, JSON.stringify(cache));
  }
  try { rmSync(perfil, {recursive: true, force: true}); } catch { /* el navegador puede tardar en soltarlo */ }
}
await Promise.all(Array.from({length: Number(process.env.OBREROS) || 2}, (_, i) => obrero(i)));
writeFileSync(CACHE, JSON.stringify(cache)); mkdirSync('contenido/extras', {recursive: true});
writeFileSync('contenido/extras/descargas.json', JSON.stringify(Object.entries(grupos).map(([g, l]) => ({g, l: l.filter(x => existsSync(join(SAL, x.a)))})).filter(x => x.l.length)));
srv.close(); console.log(`${hechos} generados, ${mal.length} con error${mal.length ? ': ' + mal.join(', ') : ''}`); process.exit(mal.length ? 1 : 0);
