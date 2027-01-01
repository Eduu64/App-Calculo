import {build} from 'esbuild';
import {readFile,writeFile,rm,readdir,cp} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {basename} from 'node:path';
import {existsSync} from 'node:fs';
import {reunir,complemento} from './tools/contenido/modulo.mjs';
import {sumarReales,datosReales,sumarGsi,frecuenciaGsi,datosGsi} from './tools/contenido/reales.mjs';
import {frecuenciaIng} from './tools/contenido/frecuencia.mjs';
import {montarPruebas} from './tools/contenido/pruebas.mjs';

// Dos ediciones de la misma base. La privada (por defecto) lo lleva todo. La pública (EDICION=publica) solo lo que
// autoriza ediciones/publica.json, va a dist-publica/ y se comprueba al final que no arrastra nada más.
const PUBLICA=process.env.EDICION==='publica',DIST=PUBLICA?'dist-publica':'dist';
if(process.env.EDICION&&!['publica','privada'].includes(process.env.EDICION))throw new Error('EDICION debe ser «privada» o «publica».');
const edicion=PUBLICA?JSON.parse(await readFile('ediciones/publica.json','utf8')):undefined;
// El temario y las preguntas de ITA no se publican. Sin ellos se compila con un aviso en su lugar.
if(!existsSync('src/app/data/ita.json'))await writeFile('src/app/data/ita.json',JSON.stringify({
  temas:[{n:0,titulo:'Temario no incluido',teoria:'<p>Impórtalo con tools/importar-ita.py.</p>',chuleta:''}],
  preguntas:[{id:'x-1',e:'-',n:1,t:0,q:'El temario de ITA no está importado. ¿Con qué se importa?',o:['tools/importar-ita.py','build.mjs','nginx.conf','package.json'],a:0}]}));
// Los temas guiados se validan antes de tocar nada: si uno falla, no se compila.
const datos=reunir({tolerante:!!process.env.CONTENIDO_TOLERANTE,edicion});
if(datos.fallos.length)console.warn(`Aviso: ${datos.fallos.length} problemas; se han apartado los temas afectados.\n${datos.fallos.slice(0,15).join('\n')}`);
const ita=PUBLICA?{temas:[],preguntas:[]}:JSON.parse(await readFile('src/app/data/ita.json','utf8'));
const reales=datosReales(datos.dir),frec={},gsi=PUBLICA?{}:datosGsi(datos.dir);
if(!PUBLICA){sumarReales(datos.temas,ita.preguntas,reales);sumarGsi(datos.temas,gsi);const propias=datos.extras.pruebas||[];delete datos.extras.pruebas;Object.assign(datos.extras,montarPruebas(ita.preguntas,propias,reales,gsi));}
for(const q of ita.preguntas){const k=q.t?'E'+q.t:reales.clas[q.id]?'C'+reales.clas[q.id]:'';if(k)frec[k]=(frec[k]||0)+1;}
// En cuántos exámenes sale cada bloque: los comunes solo caen en acceso libre.
const conBloque=b=>new Set(ita.preguntas.filter(q=>(q.t?'E':'C')===b).map(q=>q.e)).size;
const reales2=PUBLICA?[]:(datos.extras.practicos?.examenes||[]).filter(e=>e.real),supuestos={};
for(const e of reales2)for(const k of new Set(e.l.map(s=>s.split('/')[0])))supuestos[k]=(supuestos[k]||0)+1;
const anios=ita.preguntas.map(q=>Number(String(q.e).slice(2))).filter(Boolean);
// Cuánto ha caído cada tema de Ingenieros. Hay apartados del recuento que abarcan dos temas del programa.
const ing=PUBLICA?null:frecuenciaIng(JSON.parse(await readFile('src/app/data/banco.json','utf8')).S);
const contenido=complemento(datos,{ing,a2:frecuenciaGsi(gsi),ita:{temas:ita.temas.length,preguntas:ita.preguntas.length,examenes:new Set(ita.preguntas.map(q=>q.e)).size,frec,comunes:PUBLICA?{}:reales.clas,porBloque:{C:conBloque('C'),E:conBloque('E')},supuestos,examenesSup:reales2.length,anios:anios.length?[Math.min(...anios),Math.max(...anios)]:null}});
await rm(DIST,{force:true,recursive:true});
const out=await build({
  entryPoints:{app:'src/app/main.js',style:'src/app/style.css'},
  outdir:DIST+'/assets',define:{__PUBLICA__:String(PUBLICA)},entryNames:'[name]-[hash]',assetNames:'[name]-[hash]',chunkNames:'t-[hash]',splitting:true,
  // Con utf8 las tildes salen tal cual. Escapadas como \xE1, el antivirus tomaba los temas por código ofuscado.
  bundle:true,minify:true,charset:'utf8',format:'esm',metafile:true,target:'es2022',loader:{'.woff2':'file','.woff':'file'},
  plugins:[contenido,{name:'local-katex-fonts',setup(api){
    api.onLoad({filter:/src[\\/]app[\\/]style\.css$/},async args=>{
      const dir=new URL('./node_modules/katex/dist/',import.meta.url);
      const css=(await readFile(new URL('katex.min.css',dir),'utf8'))
        .replace(/@font-face\{[^}]*font-family:"?KaTeX_(?:Caligraphic|Fraktur|SansSerif|Script|Typewriter)[^}]*\}/g,'')
        .replace(/,url\([^)]*\) format\("(?:woff|truetype)"\)/g,'')
        .replaceAll('url(fonts/','url(../../node_modules/katex/dist/fonts/');
      // Las fuentes van primero porque @import debe preceder a cualquier regla.
      const fuentes=['barlow-condensed/latin-600','atkinson-hyperlegible/latin-400','atkinson-hyperlegible/latin-700','atkinson-hyperlegible/latin-400-italic']
        .map(f=>`@import "@fontsource/${f}.css";`).join('\n');
      const lab=await readFile(new URL('./src/app/lab.css',import.meta.url),'utf8');
      const academia=await readFile(new URL('./src/app/academia/academia.css',import.meta.url),'utf8');
      const estudio=await readFile(new URL('./src/app/estudio/estudio.css',import.meta.url),'utf8');
      const movimiento=await readFile(new URL('./src/app/academia/movimiento.css',import.meta.url),'utf8');
      const casilla=await readFile(new URL('./src/app/casilla.css',import.meta.url),'utf8');
      const temario=await readFile(new URL('./src/app/estudio/temario.css',import.meta.url),'utf8');
      const landing=await readFile(new URL('./src/app/landing/landing.css',import.meta.url),'utf8');
      return {contents:fuentes+'\n'+css+'\n'+await readFile(args.path,'utf8')+'\n'+lab+'\n'+academia+'\n'+estudio+'\n'+movimiento+'\n'+casilla+'\n'+landing+'\n'+temario,loader:'css'};
    });
  }}]
});
const outputs=Object.entries(out.metafile.outputs);
const pathFor=entry=>'assets/'+basename(outputs.find(([,meta])=>meta.entryPoint===entry)[0]);
const html=(PUBLICA?podar(await readFile('index.html','utf8')):await readFile('index.html','utf8')).replace('APP_CSS',pathFor('src/app/style.css')).replace('APP_JS',pathFor('src/app/main.js'));
// Las fotos de la portada antigua siguen en public/, pero ya no se usan y no se copian.
const PUBLICOS=['favicon.svg','icono-180.png','icono-192.png','icono-512.png','app.webmanifest','robots.txt','tema.js',...PUBLICA?[]:['materiales','pdfs']];
for(const f of PUBLICOS)if(existsSync('public/'+f))await cp('public/'+f,DIST+'/'+f,{recursive:true});
await writeFile(DIST+'/index.html',html);
await writeFile(DIST+'/healthz','ok\n');
await writeFile(DIST+"/KATEX-LICENSE",await readFile("KATEX-LICENSE"));
await Promise.all(['index.html',...(await readdir(DIST+'/assets')).filter(name=>/\.(css|js)$/.test(name)).map(name=>'assets/'+name)].map(async path=>{
  const file=DIST+'/'+path, bytes=await readFile(file);
  await writeFile(file+'.gz',gzipSync(bytes,{level:9}));
}));

if(PUBLICA){
  // Red de seguridad: ningún fichero reservado puede haber entrado en el paquete.
  const entradas=[...new Set(outputs.flatMap(([,m])=>Object.keys(m.inputs)))],permitidos=new Set(edicion.temas);
  const malos=entradas.filter(f=>edicion.reservado.some(r=>f.includes(r))||/contenido:tema:/.test(f)&&!permitidos.has(f.split(':').pop()));
  if(malos.length){await rm(DIST,{force:true,recursive:true});throw new Error('La edición pública contiene material reservado:\n'+malos.join('\n'));}
}
if(!PUBLICA&&!process.env.SIN_COPIA_LOCAL){
// Copia para abrir con doble clic (dist/academia.html): todo dentro salvo fotos y PDF.
const local=await build({entryPoints:{app:'src/app/main.js'},plugins:[contenido],define:{__PUBLICA__:'false'},bundle:true,minify:true,charset:'utf8',format:'iife',target:'es2022',write:false});
let css=await readFile('dist/'+pathFor('src/app/style.css'),'utf8');
for(const [url,nombre] of [...css.matchAll(/url\("?\.\/([^)"]+)"?\)/g)].map(m=>[m[0],m[1]]))
  css=css.replace(url,`url(data:font/${nombre.split('.').pop()};base64,${(await readFile('dist/assets/'+nombre)).toString('base64')})`);
const tema=await readFile('public/tema.js','utf8');
await writeFile('dist/academia.html',html
  .replace(/<script src="tema\.js"><\/script>/,()=>`<script>${tema}</script>`)
  .replace(/<link rel="stylesheet" href="[^"]+">/,()=>`<style>${css}</style>`)
  .replace(/<script type="module" src="[^"]+"><\/script>/,'')
  .replace(/<\/html>\s*$/,()=>`<script>${local.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></html>`));
}
console.log(`Edición ${PUBLICA?'pública':'privada'}. Contenido: ${datos.dir}, ${datos.temas.length} temas guiados.`);

/** Quita del HTML lo marcado entre <!--privado--> y <!--/privado-->. */
function podar(h){return h.replace(/<!--privado-->[\s\S]*?<!--\/privado-->/g,'').replaceAll('href="#/ita"','href="#/estudio?op=ita"').replaceAll('href="#/ingenieros"','href="#/estudio?op=ing"');}
