// Abre la app compilada solo en este equipo, con la misma CSP que Nginx: node tools/ver.mjs
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const raiz=path.resolve(process.argv[2]||'dist'),T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',png:'image/png',webmanifest:'application/manifest+json',pdf:'application/pdf',jpg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',vtt:'text/vtt'};
const csp=fs.readFileSync(path.join(raiz,'../nginx.conf'),'utf8').match(/Content-Security-Policy "([^"]+)"/)[1];
http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
 if(!f.startsWith(raiz)||!fs.existsSync(f)){r.writeHead(404);return r.end();}
 const c={'content-type':T[f.split('.').pop()]||'application/octet-stream','content-security-policy':csp,'cache-control':'no-store','accept-ranges':'bytes'},z=fs.statSync(f).size,m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||'');
 if(m&&+m[1]<z){const a=+m[1],b=Math.min(z-1,m[2]?+m[2]:z-1);r.writeHead(206,{...c,'content-range':`bytes ${a}-${b}/${z}`,'content-length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(r);}
 r.writeHead(200,{...c,'content-length':z});fs.createReadStream(f).pipe(r);}).listen(8766,'127.0.0.1',()=>console.log('Abre http://127.0.0.1:8766 en el navegador. Para cerrarla, Ctrl+C.'));
