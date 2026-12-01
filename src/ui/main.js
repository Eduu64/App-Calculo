import katex from 'katex';
import {generate,topics} from '../generators/index.js';
import {day,load,save,streak,review,validate} from './progress.js';

const $=id=>document.getElementById(id);
const option=(text,value)=>new Option(text,value);
let dailyIndex=0;
let records=load(), current, started, finished=false, hints=0, adaptive=3, exam=null;
const recent=new Set(), seen=new Map();
const feedback=(text, state='')=>{
  $('feedback').textContent=text;
  $('feedback').dataset.state=state;
};
function syncControls(){
  const pending=$('mode').value==='exam'&&!exam;
  const answering=Boolean(current)&&!pending&&!finished;
  for(const id of ['topic','variant','level','mode']) $(id).disabled=Boolean(exam);
  if(!$('topic').value) $('variant').disabled=true;
  for(const id of ['count','minutes','start-exam']) $(id).disabled=Boolean(exam);
  $('hint').disabled=Boolean(exam)||!answering||hints===3;
  $('check').disabled=!answering;
  $('choices').disabled=!answering;
  $('next').disabled=pending;
  $('next').textContent=exam&&!finished?'Saltar ejercicio':'Siguiente ejercicio';
  $('replay').disabled=Boolean(exam)||pending;
}
const render=(target,math,displayMode=false)=>katex.render(math,target,{displayMode,throwOnError:false,trust:false,maxSize:16,maxExpand:1000});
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
  $('streak').textContent=`Racha diaria · ${streak(records)}`;
  $('stats').replaceChildren(...topics.map((t,i)=>{
    const rows=records.filter(x=>x.topic===i), tr=document.createElement('tr');
    const last=rows.slice(-10), hits=rows.filter(x=>x.ok).length;
    for(const value of [t.name,`${hits}/${rows.length}`,rows.length?Math.round(rows.reduce((s,r)=>s+r.seconds,0)/rows.length)+' s':'—',last.length?Math.round(100*last.filter(x=>x.ok).length/last.length)+' %':'—']){
      const cell=document.createElement('td');cell.textContent=value;tr.append(cell);
    }
    return tr;
  }));
}
function stopExam(){
  feedback(`Examen terminado. ${exam.hits} aciertos de ${exam.total} ejercicios.`);
  exam=null; finished=true;
  $('clock').textContent='';
  $('choices').disabled=true;
  $('hint').disabled=true;
  syncControls();
}
function next(code=null){
  if(exam&&(exam.done>=exam.total||Date.now()>=exam.until)){stopExam();return;}
  try{
    const saved=code??($('mode').value==='review'?review(records)?.code:null);
    if(saved){
      const [seed,l,i,sub,attempt]=saved.trim().split(':');
      if(!/^[a-z0-9-]{1,32}$/i.test(seed)||!/^\d+$/.test(attempt)||+attempt>=60) throw new Error('Código de ejercicio inválido');
      current=generate(seed,+l,+i,sub,new Set(),+attempt);
    }else{
      const seed=$('mode').value==='daily'?day()+'-'+dailyIndex++:crypto.getRandomValues(new Uint32Array(2)).join('-');
      const index=$('topic').value===''?null:Number($('topic').value);
      const weak=topics.map((_,i)=>{
        const rows=records.filter(x=>x.topic===i).slice(-10);
        return rows.length?rows.filter(x=>!x.ok).length/rows.length:0;
      });
      const weakest=weak.indexOf(Math.max(...weak));
      current=generate(seed,Number($('level').value)||adaptive,index??($('mode').value==='review'&&weak[weakest]>0?weakest:null),$('variant').value||null,recent,null,seen);
      if(!$('variant').value){
        let variants=seen.get(current.index);
        if(!variants||variants.size===Object.keys(topics[current.index].variants).length) seen.set(current.index,variants=new Set());
        variants.add(current.sub);
      }
    }
    recent.add(current.prompt);
    if(recent.size>30) recent.delete(recent.values().next().value);
    finished=false;hints=0;started=performance.now();
    showOptions();
    syncControls();
    $('steps').replaceChildren();
    $('code').value=current.code;
    $('topic-label').textContent=topics[current.index].name+' · Nivel '+current.level;
    render($('prompt'),current.prompt,true);
    feedback('');
    if(document.activeElement!==document.body) $('options').querySelector('input')?.focus({preventScroll:true});
  }catch(error){feedback(error.message);}
}
function showOptions(){
  $('options').replaceChildren(...current.options.map((value,index)=>{
    const label=document.createElement('label');
    label.className='answer-option';
    const input=document.createElement('input');
    input.type='radio';
    input.name='option';
    input.value=String(index);
    const letter=document.createElement('span');
    letter.className='option-letter';
    letter.textContent='ABCD'[index];
    const content=document.createElement('span');
    content.className='option-content';
    if(value.math) render(content,value.math);
    else content.textContent=value.text;
    label.append(input,letter,content);
    return label;
  }));
}
function markOptions(selected){
  const correct=current.options.findIndex(item=>item.correct);
  for(const [index,label] of [...$('options').children].entries()){
    if(index===correct||index===selected){
      const mark=document.createElement('span');
      mark.className='option-mark';
      mark.textContent=index===correct?'Correcta':'Tu elección';
      label.dataset.result=index===correct?'correct':'incorrect';
      label.append(mark);
    }
  }
  return 'ABCD'[correct];
}
function showSteps(count){
  const items=current.steps.slice(0,count).map(step=>{const li=document.createElement('li');li.textContent=step;return li;});
  $('steps').replaceChildren(...items);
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
  records.push({ok,seconds,day:day(),topic:current.index,code:current.code});
  if(records.length>2000) records.shift();
  feedback(ok?'Correcto.':`La opción correcta es ${letter}.`,ok?'ok':'review');
  showSteps(current.steps.length);
  stored();stats();
  finished=true;
  syncControls();
  if(!$('next').disabled && (!exam||exam.done+1<exam.total)) $('next').focus({preventScroll:true});
  if(exam){
    exam.done++;
    if(ok) exam.hits++;
    if(exam.done===exam.total){const result=$('feedback').textContent;stopExam();feedback($('feedback').textContent+' '+result);}
  }
  const last=records.slice(-4);
  if(last.length===4&&last.every(x=>x.ok&&x.seconds<=90)) adaptive=Math.min(5,adaptive+1);
  if(last.filter(x=>!x.ok).length>=2) adaptive=Math.max(1,adaptive-1);
};
$('hint').onclick=()=>{if(current&&!exam&&!finished){hints=Math.min(3,hints+1);showSteps(hints===3?Math.max(2,Math.ceil(current.steps.length/2)):hints);syncControls();}};
$('next').onclick=()=>{if(exam&&!finished&&current) exam.done++;next();};
$('mode').onchange=()=>{
  const waiting=$('mode').value==='exam';
  $('exam-options').hidden=!waiting;
  if(waiting){
    current=null;
    $('prompt').textContent='Elige la duración y el número de ejercicios para comenzar.';
    for(const id of ['options','steps','topic-label']) $(id).replaceChildren();
    $('code').value='';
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
  $('clock').textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} · ${exam.done}/${exam.total}`;
},1000);
$('replay').onclick=()=>{if(!exam) next($('code').value);};
$('theme').onclick=()=>{
  const value=(document.documentElement.dataset.theme??(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark'?'light':'dark';
  document.documentElement.dataset.theme=value;
  try{localStorage.setItem('calculo-tema',value);}catch{}
};
try{const value=localStorage.getItem('calculo-tema');if(value==='dark'||value==='light')document.documentElement.dataset.theme=value;}catch{}
$('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,attempts:records})],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='progreso-calculo.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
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
document.addEventListener('keydown',e=>{if(e.altKey&&e.key.toLowerCase()==='n'){e.preventDefault();$('next').click();}if(e.altKey&&e.key.toLowerCase()==='p'){e.preventDefault();$('hint').click();}});
stats();next();
