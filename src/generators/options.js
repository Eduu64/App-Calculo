import {random} from '../core/rng.js';
import {evaluate,parse,latex} from '../core/expr.js';
import {grade,parseArray} from '../verifiers/index.js';

const labels={
  absoluta:'Convergencia absoluta',
  condicional:'Convergencia condicional',
  diverge:'Diverge aunque el término general tiende a cero',
  'no nulo':'Diverge porque el término general no tiende a cero'
};
const number=new Intl.NumberFormat('es-ES',{useGrouping:false,maximumSignificantDigits:9});
function decimal(value){
  if(!Number.isFinite(value)) throw new Error('Valor no finito');
  const power=Math.floor(Math.log10(Math.abs(value)));
  if((Math.abs(value)<0.0001 && value!==0) || power>=9) return number.format(value/10**power).replace(',','{,}')+'\\cdot 10^{'+power+'}';
  return number.format(value).replace(',','{,}');
}

function display(exercise,input){
  if(exercise.kind==='choice') return {text:(exercise.choices??labels)[input]};
  if(exercise.kind==='number') return {math:decimal(evaluate(parse(input,[])))};
  if(exercise.kind==='array'){
    const array=parseArray(input,tree=>decimal(evaluate(tree)));
    const matrix=Array.isArray(array[0])?array:array.map(value=>[value]);
    return {math:'\\begin{bmatrix}'+matrix.map(row=>row.join('&')).join('\\\\')+'\\end{bmatrix}'};
  }
  return {math:latex(parse(input,[...(exercise.variables??['x']),'C']))};
}

function alternatives(exercise,rng){
  const {solution,answer,kind}=exercise;
  if(kind==='choice') return Object.keys(exercise.choices??labels).filter(label=>label!==answer);
  if(kind==='number'){
    const step=Number.isInteger(answer)?Math.max(1,Math.ceil(Math.abs(answer)*0.12)):Math.max(12*(exercise.tolerance??1e-7),Math.abs(answer)*0.2);
    return [-answer,answer/2,2*answer,answer+step,answer-step,answer+3*step,answer-4*step,answer+8*step].map(String);
  }
  if(kind==='array'){
    const matrix=Array.isArray(answer[0]);
    const flat=answer.flat(), signed=flat.map((v,i)=>i%2?-v:v);
    const pack=values=>JSON.stringify(matrix?answer.map((row,i)=>values.slice(i*row.length,(i+1)*row.length)):values);
    const candidates=[flat.map(v=>-v),signed,flat.slice().reverse()];
    for(let i=0;i<7;i++){
      const index=rng.int(0,flat.length-1), values=flat.slice(), v=values[index];
      values[index]=v+(i%2===0?1:-1)*Math.max((i+1)*0.15*Math.abs(v),i+1);
      candidates.push(values);
    }
    return candidates.map(pack);
  }
  const bare=kind==='primitive'?solution.replace(/\+\s*C\s*$/,''):solution;
  const c=kind==='primitive'?'+C':'';
  const x=exercise.variables?.[0]??'x';
  return [`-(${bare})${c}`,`(${bare})/2${c}`,`2*(${bare})${c}`,`(${bare})+${x}${c}`,`(${bare})-${x}^2${c}`,`(${bare})+3*${x}${c}`];
}

export function quiz(exercise){
  const rng=random('opciones:'+exercise.code);
  const values=[...new Set(alternatives(exercise,rng))];
  const rendered=new Set();
  const options=[];
  function add(input,correct){
    try{
      const item=display(exercise,input);
      const key=item.math??item.text;
      if(key&&!rendered.has(key)&&grade(exercise,input,'opciones:'+exercise.code)===correct){
        rendered.add(key);
        options.push({...item,input,correct});
      }
    }catch{
      // A generated distractor may be outside the domain or input constraints.
    }
  }
  add(exercise.solution,true);
  if(!options.length)return null;
  for(const candidate of exercise.distractors??[]){
    if(options.length===4)break;
    add(candidate,false);
  }
  while(values.length&&options.length<4){
    const [input]=values.splice(rng.int(0,values.length-1),1);
    add(input,false);
  }
  if(options.length!==4)return null;
  for(let i=options.length-1;i>0;i--){
    const j=rng.int(0,i);
    [options[i],options[j]]=[options[j],options[i]];
  }
  return options;
}

