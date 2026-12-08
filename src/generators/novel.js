import {derivative as differentiate,evaluate,latex,notation,op as raw2} from '../core/expr.js';
const op=(...args)=>simplify(raw2(...args));
import {randomFunction as raw,substitute as replace,simplify,finite,tame} from '../core/compose.js';
import {close,quadrature,slope} from '../verifiers/index.js';
import {task} from './common.js';
const integrand=t=>Array.isArray(t)&&(t[0]==='+'||t[0]==='-')?'\\left('+latex(t)+'\\right)':latex(t);

// Ejercicios inéditos: cada uno se construye a partir de funciones generadas
// por composición aleatoria y se verifica con un cálculo numérico independiente.
const randomFunction=(...args)=>simplify(raw(...args));
const substitute=(...args)=>simplify(replace(...args));
const derivative=(tree,v)=>simplify(differentiate(tree,v));
const value=(tree,x,extra={})=>evaluate(tree,{x,...extra});
const shown=n=>latex(n);
const short=text=>text.length>320?text.slice(0,317)+'…':text;
function point(r,level){
  const choices=level<3?[-1,0,1]:[-1,-0.5,0,0.5,1];
  return r.pick(choices);
}
// Los enunciados largos se descartan: el generador reintenta con otra semilla.
const readable=prompt=>prompt.length<=MAX_PROMPT;
const MAX_PROMPT=360;
const number=(prompt,answer,steps,check,distractors=[])=>task('number',prompt,answer,steps,()=>readable(prompt)&&finite(answer)&&Math.abs(answer)>1e-9&&check(),
  {distractors:distractors.filter(finite).map(String)});

function pointDerivative(r,l){
  const f=randomFunction(r,l), a=point(r,l), d=derivative(f);
  const answer=value(d,a);
  return number(`f(x)=${latex(f)}\\qquad f'(${shown(a)})=?`,answer,
    ['Identifica la operación exterior y aplica la regla de la cadena desde fuera hacia dentro.',short(`f′(x) = ${notation(d)}`),`Sustituye x = ${a} en la derivada.`],
    ()=>tame(f,x=>({x}))&&close(slope(x=>value(f,x),a),answer,1e-5),[value(f,a),-answer]);
}

function tangent(r,l){
  const f=randomFunction(r,l), a=point(r,l), d=derivative(f);
  const fa=value(f,a), m=value(d,a), n=fa-m*a;
  const check=()=>readable(`${latex(f)}`)&&tame(f,x=>({x}))&&[m,n].every(v=>finite(v))&&Math.abs(m)>1e-6&&close(slope(x=>value(f,x),a),m,1e-5);
  return task('array',`f(x)=${latex(f)}.\\ \\text{Recta tangente en }x=${shown(a)}\\text{ como }y=mx+n.\\quad [m,n]=?`,[m,n],
    ['La pendiente es f′(a) y la recta pasa por (a, f(a)).',`f(${a}) = ${+fa.toFixed(6)} y f′(${a}) = ${+m.toFixed(6)}.`,'Despeja n = f(a) − a·f′(a).'],check,
    {distractors:[JSON.stringify([m,fa]),JSON.stringify([fa,m]),JSON.stringify([m,fa+m*a])]});
}

function lhopital(r,l){
  const f=randomFunction(r,l), g=randomFunction(r,Math.max(1,l-1),1), a=r.pick([0,1,-1]);
  const num=op('-',f,substitute(f,'x',a)), den=op('-',g,substitute(g,'x',a));
  const fd=value(derivative(f),a), gd=value(derivative(g),a), answer=fd/gd;
  const check=()=>Math.abs(gd)>0.25&&Math.abs(fd)>1e-4&&tame(f,x=>({x}))&&tame(g,x=>({x}))&&
    close((value(num,a+1e-5)/value(den,a+1e-5)+value(num,a-1e-5)/value(den,a-1e-5))/2,answer,1e-4);
  return number(`\\lim_{x\\to ${a}}\\frac{${latex(num)}}{${latex(den)}}=?`,answer,
    ['Numerador y denominador se anulan en el punto: es una indeterminación 0/0.','Aplica L’Hôpital: deriva numerador y denominador por separado.',`El cociente de derivadas en x = ${a} es ${+fd.toFixed(6)} / ${+gd.toFixed(6)}.`],
    check,[fd,gd/fd]);
}

function maclaurin(r,l){
  const f=randomFunction(r,l,l>3?2:1+Math.floor(l/3)), k=r.int(1,l>2?3:2);
  let dk=f;
  for(let i=0;i<k;i++) dk=derivative(dk);
  const factorial=[1,1,2,6][k], answer=value(dk,0)/factorial;
  const fv=x=>value(f,x);
  const numeric=k===1?slope(fv,0):k===2?(fv(1e-3)-2*fv(0)+fv(-1e-3))/1e-6:(fv(0.02)-2*fv(0.01)+2*fv(-0.01)-fv(-0.02))/(2*1e-6);
  return number(`f(x)=${latex(f)}.\\ \\text{Coeficiente de }x^{${k}}\\text{ en el desarrollo de Maclaurin}`,answer,
    [`El coeficiente de xᵏ es f⁽ᵏ⁾(0)/k! con k = ${k}.`,'Deriva sucesivamente y evalúa en el origen.',`Divide por ${k}! = ${factorial}.`],
    ()=>tame(f,x=>({x}))&&close(numeric,answer,k===3?2e-3:1e-4),[answer*factorial,answer*(k+1)]);
}

function implicit(r,l){
  const A=randomFunction(r,1,0,'x'), B=randomFunction(r,1,0,'y'), C=randomFunction(r,l,Math.floor(l/3),'x'), D=randomFunction(r,l,Math.floor(l/3),'y');
  const G=op('+',op('+',op('*',A,B),C),D);
  const x0=r.int(-1,1), y0=r.pick([-1,1,2]);
  const at={x:x0,y:y0};
  const gx=evaluate(derivative(G,'x'),at), gy=evaluate(derivative(G,'y'),at), answer=-gx/gy;
  const rhs=substitute(substitute(G,'x',x0),'y',y0);
  const check=()=>Math.abs(gy)>0.25&&finite(evaluate(G,at))&&close(-slope(x=>evaluate(G,{x,y:y0}),x0)/slope(y=>evaluate(G,{x:x0,y}),y0),answer,1e-5);
  return number(`${latex(G)}=${latex(rhs)}\\qquad P=(${x0},${y0}),\\quad y'(${x0})=?`,answer,
    ['La curva pasa por P porque el segundo miembro es G(P).','Deriva respecto de x tratando y como función de x: G_x + G_y·y′ = 0.',`G_x(P) = ${+gx.toFixed(6)}, G_y(P) = ${+gy.toFixed(6)}. Despeja y′ = −G_x/G_y.`],
    check,[gx/gy,-gy/gx]);
}

function movingLimits(r,l){
  const h=randomFunction(r,Math.min(l,3),1,'t');
  const v=r.pick([op('^','x',2),op('*',r.int(2,3),'x'),['sin','x'],op('^','x',3)]);
  const u=r.pick([0,'x',op('*',-1,'x'),op('^','x',2)]);
  const x0=r.pick([0.5,1,-0.5]);
  const H=t=>evaluate(h,{t}), U=x=>value(u,x), V=x=>value(v,x);
  const du=typeof u==='number'?0:value(derivative(u),x0), dv=value(derivative(v),x0);
  const answer=H(V(x0))*dv-H(U(x0))*du;
  const check=()=>tame(h,t=>({t}))&&close(slope(x=>quadrature(H,U(x),V(x),256),x0),answer,1e-6);
  return number(`F(x)=\\int_{${latex(u)}}^{${latex(v)}}${integrand(h)}\\,dt\\qquad F'(${shown(x0)})=?`,answer,
    ['Teorema fundamental con límites variables: F′(x) = h(v(x))·v′(x) − h(u(x))·u′(x).',`v′(${x0}) = ${+dv.toFixed(6)} y u′(${x0}) = ${+du.toFixed(6)}.`,'Evalúa el integrando en cada extremo y combina.'],
    check,[H(V(x0))-H(U(x0)),H(V(x0))*dv]);
}

function newton(r,l){
  const f=randomFunction(r,l), x0=point(r,l)||1;
  const fv=value(f,x0), dv=value(derivative(f),x0), answer=x0-fv/dv;
  const check=()=>Math.abs(dv)>0.3&&Math.abs(fv)>1e-6&&tame(f,x=>({x}))&&close(x0-fv/slope(x=>value(f,x),x0),answer,1e-6);
  return number(`f(x)=${latex(f)},\\quad x_0=${shown(x0)}.\\ \\text{Un paso de Newton: }x_1=?`,answer,
    ['La iteración es x₁ = x₀ − f(x₀)/f′(x₀).',`f(${x0}) = ${+fv.toFixed(6)} y f′(${x0}) = ${+dv.toFixed(6)}.`],
    check,[x0+fv/dv,x0-dv/fv]);
}

function recognize(r,l){
  const F=randomFunction(r,l), d=derivative(F);
  const a=r.pick([-1,-0.5,0]), b=r.pick([0.5,1]);
  const answer=value(F,b)-value(F,a);
  const check=()=>tame(F,x=>({x}))&&latex(d).length<900&&close(quadrature(x=>value(d,x),a,b,2048),answer,1e-6);
  return number(`\\int_{${shown(a)}}^{${shown(b)}}${integrand(d)}\\,dx=?`,answer,
    ['Busca una función cuya derivada sea exactamente el integrando (regla de la cadena al revés).',short(`Una primitiva es F(x) = ${notation(F)}.`),'Aplica Barrow: F(b) − F(a).'],
    check,[value(F,b)+value(F,a),value(d,b)-value(d,a)]);
}

export const novelVariants={
  pointderivative:'Derivada en un punto de una función nueva',
  tangent:'Recta tangente a una función nueva',
  lhopital:'Límite 0/0 construido al azar',
  maclaurin:'Coeficiente de Maclaurin',
  implicit:'Derivación implícita de una curva nueva',
  moving:'Integral con límites variables',
  newton:'Paso de Newton sobre una función nueva',
  recognize:'Integral definida por reconocimiento'
};
const builders={pointderivative:pointDerivative,tangent,lhopital,maclaurin,implicit,moving:movingLimits,newton,recognize};
export function novel(r,l,v){
  return builders[v](r,l);
}
