// Sirve dist/ en local con las mismas cabeceras de seguridad que Nginx: node tools/servir.mjs [puerto]
import {createServer} from 'node:http';
import {readFileSync, existsSync, statSync} from 'node:fs';
import {join, normalize, extname} from 'node:path';
const csp = readFileSync('nginx.conf', 'utf8').match(/Content-Security-Policy\s+"([^"]+)"/)?.[1], T = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json'};
const puerto = Number(process.argv[2] || 4173);
createServer((q, r) => {
  const p = join('dist', normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\]|\.\.)+/, '')), f = existsSync(p) && statSync(p).isDirectory() ? join(p, 'index.html') : p;
  if (!existsSync(f)) { r.writeHead(404); return r.end('No existe'); }
  r.writeHead(200, {'content-type': T[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store', ...(csp ? {'content-security-policy': csp} : {})}); r.end(readFileSync(f));
}).listen(puerto, '127.0.0.1', () => console.log(`http://localhost:${puerto}/  CSP: ${csp ? 'como en Nginx' : 'no encontrada'}`));
