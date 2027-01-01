// Monta el vídeo de una clase: node tools/video/montar.mjs itap-01 [--muestras]. Necesita Windows (voz) y Chrome.
// Sale a public/materiales/video/, que es privado y no va a Git.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {spawn, execFileSync} from 'node:child_process'; import {pathToFileURL} from 'node:url';
const id = process.argv[2], muestras = process.argv.includes('--muestras'), aqui = path.resolve(import.meta.dirname), raiz = path.join(aqui, '../..');
if (!/^[a-z0-9-]+$/.test(id || '')) throw new Error('Di qué guion montar, por ejemplo itap-01.');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casilla-video-')), sale = process.env.SALIDA || (muestras ? path.join(tmp, 'muestras') : path.join(raiz, 'public/materiales/video')); fs.mkdirSync(sale, {recursive: true}); fs.mkdirSync(path.join(tmp, 'voz'));
const {default: g} = await import(pathToFileURL(path.join(aqui, 'guiones', id + '.js')));
const lista = g.escenas.flatMap((e, i) => e.l.map((l, k) => ({f: `${i}-${k}.wav`, t: l.v || l.s}))); fs.writeFileSync(path.join(tmp, 'v.json'), JSON.stringify(lista));
execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(aqui, 'voz.ps1'), '-Lista', path.join(tmp, 'v.json'), '-Destino', path.join(tmp, 'voz')], {stdio: 'inherit'});
const T = {html: 'text/html; charset=utf-8', js: 'text/javascript', wav: 'audio/wav', woff2: 'font/woff2'};
const s = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (q.method === 'POST') { const l = []; q.on('data', d => l.push(d)); q.on('end', () => { r.end(); const f = path.basename(p), b = Buffer.concat(l); if (f === 'avance') console.log(String(b)); else if (f === 'fin') cerrar(0); else if (f === 'error') { console.error(String(b)); cerrar(1); } else { fs.writeFileSync(path.join(sale, f), b); if (!f.startsWith('m-')) console.log(f, b.length); } }); return; }
  if (p === '/') { r.writeHead(200, {'content-type': T.html}); return r.end('<!doctype html><canvas width="1280" height="720"></canvas><script type="module">import("./motor.js").catch(e=>fetch("/sale/error",{method:"POST",body:String(e.stack||e)}))</script>'); }
  const f = p.startsWith('/voz/') ? path.join(tmp, p) : p.startsWith('/fuentes/') ? path.join(raiz, 'node_modules/@fontsource', path.basename(p).split('-latin')[0], 'files', path.basename(p)) : path.join(aqui, p);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': T[f.split('.').pop()] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1', () => { ch = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--user-data-dir=${path.join(tmp, 'perfil')}`, '--no-first-run', '--disable-background-timer-throttling', `http://127.0.0.1:${s.address().port}/?g=${id}${muestras ? '&muestras' : ''}`], {stdio: 'ignore'}); });
let ch; const cerrar = n => { ch.on('exit', () => { try { fs.rmSync(path.join(tmp, 'perfil'), {recursive: true, force: true}); } catch {} console.log('Listo en', sale); process.exit(n); }); ch.kill(); };
