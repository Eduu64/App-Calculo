import {evaluate,parse,derivative} from '../core/expr.js';
import {random} from '../core/rng.js';
export const close=(a,b,tolerance=1e-7)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tolerance*(1+Math.max(Math.abs(a),Math.abs(b)));
export const slope=(f,x)=>{
  const h=0.0001*(1+Math.abs(x));
  return (f(x-2*h)-8*f(x-h)+8*f(x+h)-f(x+2*h))/(12*h);
};
export function quadrature(f,a,b,n=512){
  const h=(b-a)/n;
  let sum=f(a)+f(b);
  for(let i=1;i<n;i++) sum+=(i%2?4:2)*f(a+i*h);
  return sum*h/3;
}
export function parseArray(input, transform=tree=>evaluate(tree)){
  if(input.length>1500) throw new Error('Matriz demasiado larga');
  const source=input.trim();
  let balance=0;
  for(const char of source){
    if(char==='['&&++balance>2) throw new Error('Se admite un vector o una matriz');
    if(char===']'&&--balance<0) throw new Error('Corchetes desequilibrados');
  }
  if(balance!==0||!source.startsWith('[')) throw new Error('Corchetes desequilibrados');
  return JSON.parse(source.replace(/[^\[\],]+/g,part=>part.trim()?JSON.stringify(transform(parse(part.trim(),[]))):part));
}
export function grade(exercise,input,seed='grade'){
  try {
    if(exercise.kind==='choice') return input.trim().toLowerCase()===exercise.answer;
    if(exercise.kind==='number') return close(evaluate(parse(input,[])),exercise.answer,exercise.tolerance);
    if(exercise.kind==='array') {
      const actual=parseArray(input);
      const equal=(a,b)=>Array.isArray(b)?Array.isArray(a)&&a.length===b.length&&b.every((v,i)=>equal(a[i],v)):close(a,b,exercise.tolerance);
      return equal(actual,exercise.answer);
    }
    const vars=exercise.variables??['x'];
    const original=parse(input,[...vars,...(exercise.kind==='primitive'?['C']:[])]);
    const tree=exercise.kind==='primitive'?derivative(original):original;
    const rng=random(seed);
    for(let i=0;i<24;i++){
      const scope=Object.fromEntries(vars.map(v=>[v,(exercise.domain?.[0]??-0.85)+rng.next()*((exercise.domain?.[1]??0.85)-(exercise.domain?.[0]??-0.85))]));
      scope.C=rng.next()*4-2;
      if(!Number.isFinite(evaluate(original,scope))||!close(evaluate(tree,scope),evaluate(exercise.answer,scope))) return false;
    }
    return true;
  } catch {
    return false;
  }
}
