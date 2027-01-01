// Abre la app compilada solo en este equipo, con la misma CSP que Nginx: node tools/ver.mjs
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
const raiz=path.resolve(process.argv[2]||'dist'),T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',png:'image/png',webmanifest:'application/manifest+json',pdf:'application/pdf',jpg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',vtt:'text/vtt'};
const csp=fs.readFileSync(path.join(raiz,'../nginx.conf'),'utf8').match(/Content-Security-Policy "([^"]+)"/)[1];
// El progreso se guarda como en Nginx, en una carpeta temporal: node tools/ver.mjs dist [carpeta]
const datos=path.resolve(process.argv[3]||path.join(os.tmpdir(),'casilla-progreso'));
const progreso=(q,r,n)=>{const f=path.join(datos,n),c={'content-type':'application/json','cache-control':'no-store','content-security-policy':csp};
 if(q.method==='GET'){if(!fs.existsSync(f)){r.writeHead(404,c);return r.end();}r.writeHead(200,c);return fs.createReadStream(f).pipe(r);}
 if(q.method!=='PUT'||q.headers['x-casilla']!=='1'){r.writeHead(403,c);return r.end();}
 const p=[];let t=0;q.on('data',x=>{t+=x.length;if(t<=1048576)p.push(x);});q.on('end',()=>{if(t>1048576){r.writeHead(413,c);return r.end();}fs.mkdirSync(datos,{recursive:true});fs.writeFileSync(f,Buffer.concat(p));r.writeHead(204,c);r.end();});};
http.createServer((q,r)=>{const pr=/^\/progreso\/((?:casilla|copia-[0-6])\.json)$/.exec(new URL(q.url,'http://x').pathname);if(pr)return progreso(q,r,pr[1]);
 const f=path.join(raiz,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
 if(!f.startsWith(raiz)||!fs.existsSync(f)){r.writeHead(404);return r.end();}
 const c={'content-type':T[f.split('.').pop()]||'application/octet-stream','content-security-policy':csp,'cache-control':'no-store','accept-ranges':'bytes'},z=fs.statSync(f).size,m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||'');
 if(m&&+m[1]<z){const a=+m[1],b=Math.min(z-1,m[2]?+m[2]:z-1);r.writeHead(206,{...c,'content-range':`bytes ${a}-${b}/${z}`,'content-length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(r);}
 r.writeHead(200,{...c,'content-length':z});fs.createReadStream(f).pipe(r);}).listen(8766,'127.0.0.1',()=>console.log('Abre http://127.0.0.1:8766 en el navegador. Para cerrarla, Ctrl+C.'));
