import katex from 'katex';
import {clave,generate,topics,trackFamily} from '../generators/index.js';
import {buildCustom,customKinds} from '../generators/custom.js';
import {randomFunction,simplify} from '../core/compose.js';
import {plain} from '../core/expr.js';
import {random} from '../core/rng.js';
import {day,load,save,streak,review,validate,fingerprint,loadSeen,remember,saveSeen,loadOwn,saveOwn,OWN_LIMIT} from './progress.js';
import {mates} from '../app/ui.js';

const $=id=>document.getElementById(id);
const option=(text,value)=>new Option(text,value);
const el=(tag,props={},...children)=>{const node=Object.assign(document.createElement(tag),props);node.append(...children);return node;};
let dailyIndex=0;
let records=load(), current, started, finished=false, hints=0, adaptive=3, exam=null;
let own=loadOwn();
// Otra pestaña ha guardado: se relee para no escribir encima.
addEventListener('storage',e=>{
  if(e.key==='calculo-intensivo-v1'||e.key===null){records=load();stats();}
  if(e.key==='calculo-propios-v1'||e.key===null){own=loadOwn();renderOwn();}
});
const recent=new Set(), seen=new Map(), mixedSeen=new Map();
const memory=loadSeen();
// Excluye tanto los enunciados recientes como cualquier huella vista en sesiones anteriores.
const excluded={has:prompt=>recent.has(prompt)||memory.has(fingerprint(prompt))};
const feedback=(text, state='')=>{
  $('feedback').textContent=text;
  $('feedback').dataset.state=state;
};
function syncControls(){
  const pending=$('mode').value==='exam'&&!exam;
  const answering=Boolean(current)&&!pending&&!finished;
  for(const id of ['topic','variant','level','mode']) $(id).disabled=Boolean(exam);
  if(!$('topic').value) $('variant').disabled=true;
  for(const id of ['count','minutes','start-exam','c-practice','sheet-make']) $(id).disabled=Boolean(exam);
  $('hint').disabled=Boolean(exam)||!answering||hints===3;
  $('check').disabled=!answering;
  $('choices').disabled=!answering;
  $('next').disabled=pending;
  $('next').textContent=exam&&!finished?'Saltar ejercicio':'Siguiente ejercicio';
  $('replay').disabled=Boolean(exam)||pending;
}
// Zonas propias del enunciado nuevo: frase, tiempo previsto e idea para reconocer el tipo.
const zona=(tag,className,hermano)=>{const node=el(tag,{className,hidden:true});hermano.before(node);return node;};
const statement=zona('p','lab-texto',$('prompt')), expected=zona('p','lab-previsto',$('choices')), idea=zona('p','lab-idea',$('steps'));
function fill(node,text){
  node.hidden=!text;
  node.textContent=text??'';
  if(text) mates(node);
}
const minutes=m=>m<1?`${Math.round(m*60)} s`:Number.isInteger(m)?`${m} min`:`${Math.floor(m)} min ${Math.round(m%1*60)} s`;
// Un paso antiguo es un texto; uno nuevo tiene título y explicación con fórmulas.
function stepItem(step){
  if(typeof step==='string') return el('li',{textContent:step});
  const text=el('p',{className:'paso-texto',textContent:step.x}), item=el('li',{className:'paso'},el('strong',{className:'paso-titulo',textContent:step.t}),text);
  mates(text);
  return item;
}
const render=(target,math,displayMode=false)=>katex.render(math,target,{displayMode,throwOnError:false,trust:false,maxSize:16,maxExpand:1000,strict:'ignore'});
topics.forEach((topic,i)=>$('topic').add(option(`${i+1}. ${topic.name}`,i)));
$('topic').onchange=()=>{
  $('variant').replaceChildren(option('Todos',''));
  const t=topics[$('topic').value];
  if(t) for(const [key,label] of Object.entries(t.variants)) $('variant').add(option(label,key));
  syncControls();
};
function stored(){
  try {save(records);} catch {feedback('El navegador no ha guardado los cambios. Puedes exportarlos.');}
}
function stats(){
  $('streak').textContent=`Racha diaria: ${streak(records)}`;
  // Una sola pasada sobre los intentos en lugar de filtrar una vez por tema.
  const byTopic=topics.map(()=>({hits:0,total:0,seconds:0,last:[]}));
  for(const r of records){
    const row=byTopic[r.topic];
    if(!row) continue;
    row.total++;row.seconds+=r.seconds;if(r.ok) row.hits++;
    row.last.push(r.ok);if(row.last.length>10) row.last.shift();
  }
  $('stats').replaceChildren(...topics.map((t,i)=>{
    const {hits,total,seconds,last}=byTopic[i], tr=document.createElement('tr');
    for(const value of [t.name,`${hits}/${total}`,total?Math.round(seconds/total)+' s':'—',last.length?Math.round(100*last.filter(Boolean).length/last.length)+' %':'—']){
      tr.append(el('td',{textContent:value}));
    }
    return tr;
  }));
  $('seen-count').textContent=`Ejercicios distintos recordados para no repetirlos: ${memory.size}.`;
}
function stopExam(){
  feedback(`Examen terminado. ${exam.hits} aciertos de ${exam.total} ejercicios.`);
  exam=null; finished=true;
  $('clock').textContent='';
  $('choices').disabled=true;
  $('hint').disabled=true;
  syncControls();
}
function badge(text){
  $('novelty').hidden=!text;
  $('novelty').textContent=text;
}
function present(label,note){
  finished=false;hints=0;started=performance.now();
  showOptions();
  syncControls();
  $('steps').replaceChildren();
  $('code').value=current.custom?'':current.code;
  $('topic-label').textContent=label;
  fill(statement,current.texto);
  fill(expected,current.minutos&&`Tiempo previsto: ${minutes(current.minutos)}`);
  fill(idea,null);
  render($('prompt'),current.prompt,true);
  badge(note);
  feedback('');
  if(document.activeElement!==document.body) $('options').querySelector('input')?.focus({preventScroll:true});
}
function next(code=null){
  if(exam&&(exam.done>=exam.total||Date.now()>=exam.until)){stopExam();return;}
  try{
    const saved=code??($('mode').value==='review'?review(records)?.code:null);
    let note;
    if(saved){
      const [seed,l,i,sub,attempt]=saved.trim().split(':');
      if(!/^[a-z0-9-]{1,32}$/i.test(seed)||!/^\d+$/.test(attempt)||+attempt>=60) throw new Error('Código de ejercicio inválido');
      current=generate(seed,+l,+i,sub,new Set(),+attempt);
      note='Repetición';
    }else{
      const seed=$('mode').value==='daily'?day()+'-'+dailyIndex++:crypto.getRandomValues(new Uint32Array(2)).join('-');
      const index=$('topic').value===''?null:Number($('topic').value);
      const weak=topics.map((_,i)=>{
        const rows=records.filter(x=>x.topic===i).slice(-10);
        return rows.length?rows.filter(x=>!x.ok).length/rows.length:0;
      });
      const weakest=weak.indexOf(Math.max(...weak));
      const selectedTopic=index??($('mode').value==='review'&&weak[weakest]>0?weakest:null);
      const rotation=selectedTopic===null?mixedSeen:seen;
      current=generate(seed,Number($('level').value)||adaptive,selectedTopic,$('variant').value||null,excluded,null,rotation);
      if(!$('variant').value){
        trackFamily(rotation,current,selectedTopic===null);
      }
    }
    recent.add(clave(current));
    if(recent.size>30) recent.delete(recent.values().next().value);
    const fresh=remember(memory,clave(current));
    saveSeen(memory);
    present(topics[current.index].variants[current.sub]+', nivel '+current.level,note??(fresh?'Inédito para ti':'Ya visto'));
  }catch(error){feedback(error.message,'review');}
}
function optionLabel(value,index,name){
  const input=el('input',{type:'radio',name,value:String(index)});
  const content=el('span',{className:'option-content'});
  if(value.math) render(content,value.math);
  else content.textContent=value.text;
  return el('label',{className:'answer-option'},input,el('span',{className:'option-letter',textContent:'ABCD'[index]}),content);
}
function showOptions(){
  $('options').replaceChildren(...current.options.map((value,index)=>optionLabel(value,index,'option')));
}
function markOptions(selected){
  const correct=current.options.findIndex(item=>item.correct);
  for(const [index,label] of [...$('options').children].entries()){
    if(index===correct||index===selected){
      label.dataset.result=index===correct?'correct':'incorrect';
      label.append(el('span',{className:'option-mark',textContent:index===correct?'Correcta':'Tu elección'}));
    }
  }
  return 'ABCD'[correct];
}
function showSteps(count){
  $('steps').replaceChildren(...current.steps.slice(0,count).map(stepItem));
}
// Primera pista: cómo reconocer el tipo. Después, los primeros pasos, nunca el resultado.
function giveHint(){
  if(!current.idea){showSteps(Math.min(Math.max(1,current.steps.length-1),hints===3?Math.max(2,Math.ceil(current.steps.length/2)):hints));return;}
  fill(idea,`Cómo reconocerlo: ${current.idea}`);
  if(hints>1) showSteps(hints===2?1:Math.min(current.steps.length-1,Math.max(2,Math.ceil(current.steps.length/2))));
}
$('practice').onsubmit=e=>{
  e.preventDefault();
  if(!current||finished||$('check').disabled) return;
  const selected=$('options').querySelector('input:checked');
  if(!selected){feedback('Selecciona una respuesta.','review');$('options').querySelector('input')?.focus();return;}
  if(exam&&Date.now()>=exam.until){stopExam();return;}
  const index=Number(selected.value);
  const ok=current.options[index].correct, letter=markOptions(index);
  const seconds=Math.min(86400,Math.round((performance.now()-started)/1000));
  if(!current.custom){
    records.push({ok,seconds,day:day(),topic:current.index,code:current.code});
    if(records.length>2000) records.shift();
  }
  feedback(ok?'Correcto.':`La opción correcta es ${letter}.`,ok?'ok':'review');
  fill(idea,current.idea&&`Cómo reconocerlo: ${current.idea}`);
  showSteps(current.steps.length);
  if(!current.custom){stored();stats();}
  finished=true;
  syncControls();
  if(!$('next').disabled && (!exam||exam.done+1<exam.total)) $('next').focus({preventScroll:true});
  if(exam){
    exam.done++;
    if(ok) exam.hits++;
    if(exam.done===exam.total){const result=$('feedback').textContent;stopExam();feedback($('feedback').textContent+' '+result);}
  }
  const reason=current.options[index].motivo;
  if(!ok&&reason){
    const note=el('span',{className:'lab-motivo',textContent:`Tu opción: ${reason}`});
    $('feedback').append(el('br'),note);
    mates(note);
  }
  if(current.custom) return;
  const last=records.slice(-4);
  if(last.length===4&&last.every(x=>x.ok&&x.seconds<=90)) adaptive=Math.min(5,adaptive+1);
  if(last.filter(x=>!x.ok).length>=2) adaptive=Math.max(1,adaptive-1);
};
$('hint').onclick=()=>{if(current&&!exam&&!finished){hints=Math.min(3,hints+1);giveHint();syncControls();}};
$('next').onclick=()=>{if(exam&&!finished&&current) exam.done++;next();};
$('mode').onchange=()=>{
  const waiting=$('mode').value==='exam';
  $('exam-options').hidden=!waiting;
  if(waiting){
    current=null;
    $('prompt').textContent='Elige la duración y el número de ejercicios para comenzar.';
    for(const node of [statement,expected,idea]) fill(node,null);
    for(const id of ['options','steps','topic-label']) $(id).replaceChildren();
    $('code').value='';
    badge('');
    feedback('');
    syncControls();
  }else next();
};
$('start-exam').onclick=()=>{
  const total=+$('count').value,minutes=+$('minutes').value;
  if(!Number.isInteger(total)||total<1||total>100||!Number.isInteger(minutes)||minutes<1||minutes>180){feedback('Indica entre 1 y 100 ejercicios y entre 1 y 180 minutos.');return;}
  exam={done:0,hits:0,total,until:Date.now()+minutes*60000};
  $('mode').disabled=true;
  next();
};
setInterval(()=>{
  if(!exam)return;
  const left=Math.max(0,Math.ceil((exam.until-Date.now())/1000));
  if(left===0){stopExam();return;}
  $('clock').textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}, ejercicio ${Math.min(exam.done+1,exam.total)} de ${exam.total}`;
},1000);
$('replay').onclick=()=>{if(!exam) next($('code').value);};
// El botón de tema (Sistema → Claro → Oscuro) lo gestiona public/tema.js, cargado en <head>.
$('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,attempts:records})],{type:'application/json'}));
  const a=el('a',{href:url,download:'progreso-calculo.json'});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('import').onchange=async()=>{
  const file=$('import').files[0];
  if(!file)return;
  try {
    if(file.size>800000) throw new Error('Archivo demasiado grande');
    records=validate(JSON.parse(await file.text()));feedback('Progreso importado.');stored();stats();
  } catch(error){feedback(error.message);}
  $('import').value='';
};
$('forget').onclick=()=>{memory.clear();saveSeen(memory);stats();feedback('Se ha vaciado la memoria de ejercicios vistos.');};

// --- Ejercicios propios -----------------------------------------------------
for(const [key,{label}] of Object.entries(customKinds)) $('c-kind').add(option(label,key));
function spec(){
  return {expr:$('c-expr').value,kind:$('c-kind').value,a:$('c-a').value,b:$('c-b').value,n:$('c-n').value};
}
function syncParams(){
  const params=customKinds[$('c-kind').value].params;
  for(const label of document.querySelectorAll('#creator-form [data-param]')) label.hidden=!params.includes(label.dataset.param);
}
const creatorStatus=(text,state='')=>{$('c-status').textContent=text;$('c-status').dataset.state=state;};
let previewTimer;
function preview(){
  clearTimeout(previewTimer);
  previewTimer=setTimeout(()=>{
    const value=$('c-expr').value.trim();
    if(!value){$('c-preview').replaceChildren();return;}
    try {
      const built=buildCustom(spec(),'vista');
      render($('c-preview'),built.prompt,true);
      creatorStatus('');
    } catch(error) {
      $('c-preview').textContent=error.message;
    }
  },250);
}
function practiceOwn(item,id){
  if(exam) return;
  try {
    current=buildCustom(item,id);
    present('Ejercicio propio: '+customKinds[item.kind].label,'Propio');
    creatorStatus('');
    $('exercise').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  } catch(error) {creatorStatus(error.message,'review');}
}
function renderOwn(){
  $('own-count').textContent=`${own.length}/${OWN_LIMIT}`;
  $('own-list').replaceChildren(...own.map(item=>{
    const math=el('span',{className:'own-math'});
    try {render(math,buildCustom(item,item.id).prompt);} catch {math.textContent=item.expr;}
    const play=el('button',{type:'button',textContent:'Practicar'});
    play.onclick=()=>practiceOwn(item,item.id);
    const remove=el('button',{type:'button',textContent:'Borrar'});
    remove.setAttribute('aria-label','Borrar ejercicio '+item.expr);
    remove.onclick=()=>{own=own.filter(x=>x.id!==item.id);persistOwn();renderOwn();};
    return el('li',{},math,el('span',{className:'actions'},play,remove));
  }));
  if(!own.length) $('own-list').append(el('li',{className:'hint',textContent:'Aún no has guardado ninguno.'}));
}
function persistOwn(){
  try {saveOwn(own);} catch {creatorStatus('El navegador no ha guardado la lista.','review');}
}
$('c-kind').onchange=()=>{syncParams();preview();};
for(const id of ['c-expr','c-a','c-b','c-n']) $(id).oninput=preview;
$('creator-form').onsubmit=e=>{e.preventDefault();practiceOwn(spec(),'p'+Date.now().toString(36));};
$('c-save').onclick=()=>{
  try {
    const item=spec();
    buildCustom(item,'prueba');
    if(own.length>=OWN_LIMIT) throw new Error(`Puedes guardar hasta ${OWN_LIMIT} ejercicios. Borra alguno antes.`);
    const id=Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
    own=[{id,...item},...own];
    persistOwn();renderOwn();
    creatorStatus('Guardado en Mis ejercicios.','ok');
  } catch(error) {creatorStatus(error.message,'review');}
};
$('c-random').onclick=()=>{
  const rng=random(crypto.getRandomValues(new Uint32Array(2)).join('-'));
  $('c-expr').value=plain(simplify(randomFunction(rng,Number($('level').value)||adaptive)));
  preview();
};
syncParams();renderOwn();

// --- Hoja de ejercicios ----------------------------------------------------
$('sheet-make').onclick=()=>{
  const total=Math.min(12,Math.max(1,Math.round(+$('sheet-count').value||6)));
  const index=$('topic').value===''?null:Number($('topic').value);
  const level=Number($('level').value)||adaptive;
  const rotation=new Map(), items=[];
  for(let i=0;i<total;i++){
    try {
      const e=generate(crypto.getRandomValues(new Uint32Array(2)).join('-'),level,index,index===null?null:$('variant').value||null,excluded,null,rotation);
      if(!$('variant').value) trackFamily(rotation,e,index===null);
      remember(memory,clave(e));
      const text=el('p',{className:'lab-texto'});fill(text,e.texto);
      const prompt=el('div',{className:'sheet-prompt'});render(prompt,e.prompt,true);
      const options=el('ul',{className:'sheet-options'},...e.options.map((o,k)=>{const body=el('span');if(o.math) render(body,o.math);else body.textContent=o.text;return el('li',{},el('b',{textContent:'ABCD'[k]+') '}),body);}));
      const solution=el('details',{},el('summary',{textContent:'Ver solución'}),
        el('p',{textContent:'Respuesta correcta: '+'ABCD'[e.options.findIndex(o=>o.correct)]}),
        el('ol',{},...e.steps.map(stepItem)),
        el('p',{className:'hint',textContent:'Código: '+e.code}));
      items.push(el('li',{},el('p',{className:'sheet-label',textContent:topics[e.index].variants[e.sub]+', nivel '+e.level}),text,prompt,options,solution));
    } catch {}
  }
  saveSeen(memory);stats();
  $('sheet-list').replaceChildren(...items);
  $('sheet-print').disabled=!items.length;
};
$('sheet-print').onclick=()=>{
  for(const d of $('sheet-list').querySelectorAll('details')) d.open=false;
  document.body.classList.add('printing-sheet');
  print();
  document.body.classList.remove('printing-sheet');
};

// --- Atajos de teclado -------------------------------------------------------
document.addEventListener('keydown',e=>{
  // Los atajos solo actúan cuando el laboratorio está a la vista.
  if(document.querySelector('[data-view=laboratorio]')?.hidden!==false) return;
  if(e.altKey&&e.key.toLowerCase()==='n'){e.preventDefault();$('next').click();return;}
  if(e.altKey&&e.key.toLowerCase()==='p'){e.preventDefault();$('hint').click();return;}
  if(e.altKey||e.ctrlKey||e.metaKey||$('choices').disabled) return;
  if(e.target.closest?.('input:not([type=radio]),select,textarea,summary,button')) return;
  const position='1234'.indexOf(e.key)>=0?'1234'.indexOf(e.key):'abcd'.indexOf(e.key.toLowerCase());
  if(position<0||e.key.length!==1) return;
  const input=$('options').querySelectorAll('input')[position];
  if(input){e.preventDefault();input.checked=true;input.focus();}
});
stats();next();
