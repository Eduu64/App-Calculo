import {build} from 'esbuild';
import {readFile,writeFile,rm,readdir,cp} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {basename} from 'node:path';

await rm('dist',{force:true,recursive:true});
const out=await build({
  entryPoints:{app:'src/app/main.js',style:'src/app/style.css'},
  outdir:'dist/assets',entryNames:'[name]-[hash]',assetNames:'[name]-[hash]',
  bundle:true,minify:true,format:'esm',metafile:true,target:'es2022',loader:{'.woff2':'file','.woff':'file'},
  plugins:[{name:'local-katex-fonts',setup(api){
    api.onLoad({filter:/src[\\/]app[\\/]style\.css$/},async args=>{
      const dir=new URL('./node_modules/katex/dist/',import.meta.url);
      const css=(await readFile(new URL('katex.min.css',dir),'utf8'))
        .replace(/@font-face\{[^}]*font-family:"?KaTeX_(?:Caligraphic|Fraktur|SansSerif|Script|Typewriter)[^}]*\}/g,'')
        .replace(/,url\([^)]*\) format\("(?:woff|truetype)"\)/g,'')
        .replaceAll('url(fonts/','url(../../node_modules/katex/dist/fonts/');
      // Las fuentes van primero porque @import debe preceder a cualquier regla.
      const fuentes=['saira-extra-condensed/latin-600','saira-extra-condensed/latin-800','atkinson-hyperlegible/latin-400','atkinson-hyperlegible/latin-700','atkinson-hyperlegible/latin-400-italic']
        .map(f=>`@import "@fontsource/${f}.css";`).join('\n');
      const lab=await readFile(new URL('./src/app/lab.css',import.meta.url),'utf8');
      return {contents:fuentes+'\n'+css+'\n'+await readFile(args.path,'utf8')+'\n'+lab,loader:'css'};
    });
  }}]
});
const outputs=Object.entries(out.metafile.outputs);
const pathFor=entry=>'assets/'+basename(outputs.find(([,meta])=>meta.entryPoint===entry)[0]);
const html=(await readFile('index.html','utf8')).replace('APP_CSS',pathFor('src/app/style.css')).replace('APP_JS',pathFor('src/app/main.js'));
await cp('public','dist',{recursive:true});
await writeFile('dist/index.html',html);
await writeFile('dist/healthz','ok\n');
await writeFile("dist/KATEX-LICENSE",await readFile("KATEX-LICENSE"));
await Promise.all(['index.html',...(await readdir('dist/assets')).filter(name=>/\.(css|js)$/.test(name)).map(name=>'assets/'+name)].map(async path=>{
  const file='dist/'+path, bytes=await readFile(file);
  await writeFile(file+'.gz',gzipSync(bytes,{level:9}));
}));
