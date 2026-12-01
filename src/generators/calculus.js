import {derivative,evaluate,expression,op,notation} from '../core/expr.js';
import {close,quadrature,slope} from '../verifiers/index.js';
import {tex,task} from './common.js';

function derivativeSteps(tree){
  const rules={'+':'Deriva cada sumando.', '-':'Deriva los dos términos y conserva la resta.', '*':'Aplica (uv)′=u′v+uv′.', '/':'Aplica (u/v)′=(u′v−uv′)/v².', '^':'Aplica la regla de la potencia y deriva la base.', sin:'Usa (sen u)′=cos(u)u′.',cos:'Usa (cos u)′=−sen(u)u′.',log:'Usa (log u)′=u′/u.',sqrt:'Usa (√u)′=u′/(2√u).',exp:'Usa (exp u)′=exp(u)u′.'};
  const steps=[], visited=new Set();
  function visit(node){
    if(!Array.isArray(node)||steps.length>=9)return;
    const [name,...branches]=node, form=notation(node);
    if(visited.has(form))return;
    visited.add(form);
    steps.push(form+'. '+(rules[name]??'Aplica la regla de la cadena.'));
    for(const branch of branches)visit(branch);
  }
  visit(tree);
  return steps;
}

export function calculus(rng,l,variant){
  const f=expression(rng,l), d=derivative(f), fval=x=>evaluate(f,{x}), dval=x=>evaluate(d,{x});
  const a=rng.int(-5,-1)/5,b=rng.int(1,5)/5;
  const check=()=>Array.from({length:10},()=>rng.next()*1.6-0.8).every(x=>close(slope(fval,x),dval(x),2e-5))&&Math.abs(fval(a)-fval(b))>1e-5;
  if(variant==='derivative') return task('expr','\\frac{d}{dx}'+tex(f),d,derivativeSteps(f),check);
  if(variant==='primitive') return task('primitive','\\int '+tex(d)+'\\,dx',d,['Busca factores que puedan ser derivadas de subexpresiones.','Una primitiva candidata es '+notation(f)+'.',...derivativeSteps(f),'Añade una constante arbitraria.'],check,{solution:notation(f)+' + C'});
  const answer=fval(b)-fval(a);
  return task('number','\\int_{'+a+'}^{'+b+'}'+tex(d)+'\\,dx',answer,[`Una primitiva es ${notation(f)}.`,`Evalúa F(${b}) y resta F(${a}).`],()=>check()&&close(quadrature(dval,a,b,2048),answer,2e-6));
}

export function limits(rng,l,variant){
  const p=rng.int(l,l+2), a=rng.int(1,5), b=rng.int(-4,4);
  const equivalent=x=>Math.sin(a*x**p)/x**p+b*x;
  if(variant==='asymptote') {
    const c=rng.int(1,7);
    return task('expr',`\\text{Asíntota oblicua de }f(x)=${a}x+(${b})+\\frac{${c}}{x^{${p}}+1}`,op('+',op('*',a,'x'),b),['Separa el término lineal y el resto.','El resto tiende a cero cuando x tiende a +∞.'],()=>Math.abs(c/(1e5**p+1))<0.001);
  }
  if(l>=4){
    const value=Math.exp(a);
    return task('number',`\\lim_{x\\to0}(1+${a}x^{${p}})^{1/x^{${p}}}`,value,['Toma el logaritmo y usa log(1+t)/t → 1.',`El límite del logaritmo es ${a}. Aplica la exponencial.`],()=>close(Math.exp(Math.log1p(a*1e-10)/1e-10),value));
  }
  return task('number',`\\lim_{x\\to0}\\left(\\frac{\\sin(${a}x^{${p}})}{x^{${p}}}+(${b})x\\right)`,a,['Introduce u = ax^p en el cociente.','Usa sin(u)/u → 1 y el término lineal → 0.'],()=>close(equivalent(1e-9),a));
}

export function taylor(rng,l,variant){
  const a=rng.int(-3,3),b=rng.int(1,5),c=rng.int(1,5),p=l+2;
  if(variant==='lagrange') {
    const k=rng.int(2,l+3), h=rng.int(1,5);
    const y=h/(1+k*k);
    return task('array',`\\min (x-${a})^2+(y-${b})^2\\quad y-${b}=${k}(x-${a})+(${h})\\quad [x,y]=?`,[a-k*y,b+y],['Iguala el gradiente a un múltiplo del vector normal de la recta.','Sustituye en la restricción y resuelve el multiplicador.'],()=>close((b+y)-b-k*((a-k*y)-a),h));
  }
  if(variant==='curvature'){
    const value=2*c/Math.hypot(1,b)**3;
    return task('number',`\\kappa(${a}),\\quad f(x)=${b}(x-(${a}))+${c}(x-(${a}))^2`,value,['Calcula f′ y f″ en el punto.','Sustituye en |f″|/(1+f′²)^(3/2).'],()=>close(slope(x=>b+2*c*(x-a),a)/Math.hypot(1,b)**3,value));
  }
  let factorial=1;
  for(let i=2;i<=p;i++) factorial*=i;
  return task('number',`[(x-(${a}))^{${p}}]\\,\\exp(${b}(x-(${a})))`,b**p/factorial,[`La derivada de orden ${p} aporta el factor ${b}^${p}.`,`Evalúa en x = ${a} y divide por ${p}!.`],()=>close(quadrature(x=>x**(p-1),0,1),1/p,1e-5));
}
