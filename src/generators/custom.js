import {derivative as differentiate,evaluate,latex,notation,parse} from '../core/expr.js';
import {simplify,finite} from '../core/compose.js';
import {close,quadrature,slope} from '../verifiers/index.js';
import {task} from './common.js';
const integrand=t=>Array.isArray(t)&&(t[0]==='+'||t[0]==='-')?'\\left('+latex(t)+'\\right)':latex(t);
import {quiz} from './options.js';

// Ejercicios propios: el usuario escribe una función y elige qué preguntar.
// La respuesta se calcula de forma simbólica cuando es posible y se contrasta
// con un método numérico independiente antes de construir el test.
export const customKinds={
  derivative:{label:'Derivada f′(x)',params:[]},
  point:{label:'Derivada en x = a',params:['a']},
  tangent:{label:'Recta tangente en x = a',params:['a']},
  taylor:{label:'Coeficiente de Taylor de orden n en x = a',params:['a','n']},
  limit:{label:'Límite cuando x → a',params:['a']},
  definite:{label:'Integral definida en [a, b]',params:['a','b']},
  primitive:{label:'Primitiva de f′ (reconocer f)',params:[]},
  newton:{label:'Paso de Newton desde x₀ = a',params:['a']}
};
const derivative=tree=>simplify(differentiate(tree));
const fail=message=>{throw new Error(message);};
function scalar(text,name){
  const source=String(text??'').trim();
  if(!source) fail(`Indica el valor de ${name}.`);
  const result=evaluate(parse(source,[]));
  if(!finite(result,1e6)) fail(`El valor de ${name} no es un número finito.`);
  return result;
}
const clean=v=>Math.abs(v)<1e-10?0:+v.toPrecision(12);
const nice=v=>latex(Number.isInteger(v)?v:+v.toPrecision(6));

export function validateSpec(spec){
  if(!spec||typeof spec!=='object') fail('Ejercicio propio inválido.');
  const {expr,kind}=spec;
  if(typeof expr!=='string'||!expr.trim()||expr.length>200) fail('Escribe f(x) con un máximo de 200 caracteres.');
  if(!Object.hasOwn(customKinds,kind)) fail('Tipo de ejercicio desconocido.');
  for(const key of ['a','b','n']) if(spec[key]!==undefined&&(typeof spec[key]!=='string'||spec[key].length>40)) fail('Parámetro demasiado largo.');
  return {expr:expr.trim(),kind,a:spec.a??'',b:spec.b??'',n:spec.n??''};
}

export function buildCustom(input,id='propio'){
  const spec=validateSpec(input);
  let f;
  try { f=simplify(parse(spec.expr,['x'])); } catch(error) { fail('No entiendo f(x): '+error.message); }
  const F=`f(x)=${latex(f)}`, fx=x=>evaluate(f,{x});
  const domain=[[-0.85,0.85],[0.15,1.85],[1.2,3]].find(([lo,hi])=>[0,0.25,0.5,0.75,1].every(t=>finite(fx(lo+t*(hi-lo)),1e8)));
  const a=customKinds[spec.kind].params.includes('a')?scalar(spec.a,'a'):0;
  let exercise;
  switch(spec.kind){
    case 'derivative': {
      const d=derivative(f);
      if(!domain) fail('No encuentro un intervalo donde f esté definida para comprobar la respuesta.');
      exercise=task('expr',`${F}\\qquad f'(x)=?`,d,['Aplica las reglas de derivación de dentro hacia fuera.',`f′(x) = ${notation(d)}`],
        ()=>[0.2,0.4,0.6,0.8].map(t=>domain[0]+t*(domain[1]-domain[0])).every(x=>close(slope(fx,x),evaluate(d,{x}),1e-4)),{domain});
      break;
    }
    case 'point': case 'tangent': case 'newton': {
      const d=derivative(f), fa=clean(fx(a)), m=clean(evaluate(d,{x:a}));
      if(!finite(fa,1e6)||!finite(m,1e6)) fail('f o f′ no están definidas en x = a.');
      const check=()=>close(slope(fx,a),m,1e-4);
      if(spec.kind==='point') exercise=task('number',`${F}\\qquad f'(${nice(a)})=?`,m,[`f′(x) = ${notation(d)}`,`Sustituye x = ${a}.`],check,{distractors:[String(fa)]});
      else if(spec.kind==='tangent') exercise=task('array',`${F}.\\ \\text{Tangente en }x=${nice(a)}\\text{ como }y=mx+n.\\quad[m,n]=?`,[m,clean(fa-m*a)],
        [`m = f′(${a}) = ${+m.toFixed(6)}`,`n = f(a) − a·m = ${+(fa-m*a).toFixed(6)}`],check,{distractors:[JSON.stringify([m,fa])]});
      else {
        if(Math.abs(m)<1e-9) fail('f′(a) = 0: el método de Newton no puede avanzar desde ese punto.');
        exercise=task('number',`${F},\\ x_0=${nice(a)}.\\ \\text{Un paso de Newton: }x_1=?`,clean(a-fa/m),[`x₁ = x₀ − f(x₀)/f′(x₀) = ${a} − ${+fa.toFixed(6)}/${+m.toFixed(6)}`],check,{distractors:[String(a+fa/m)]});
      }
      break;
    }
    case 'taylor': {
      const n=scalar(spec.n,'n');
      if(!Number.isInteger(n)||n<0||n>4) fail('El orden n debe ser un entero entre 0 y 4.');
      let dn=f, factorial=1;
      for(let i=1;i<=n;i++){dn=derivative(dn);factorial*=i;}
      const answer=clean(evaluate(dn,{x:a})/factorial);
      if(!finite(answer,1e6)) fail('La derivada de orden n no está definida en x = a.');
      exercise=task('number',`${F}.\\ \\text{Coeficiente de }${a?`(x-${nice(a)})`:'x'}^{${n}}\\text{ en el desarrollo de Taylor}`,answer,
        [`El coeficiente es f⁽ⁿ⁾(a)/n! con n = ${n}.`,`Divide por ${n}! = ${factorial}.`],()=>n>1||close(n?slope(fx,a):fx(a),answer,1e-4),{tolerance:1e-6,distractors:[String(answer*factorial)]});
      break;
    }
    case 'limit': {
      const sides=[1,-1].map(s=>[1e-3,1e-4,1e-5,1e-6].map(h=>fx(a+s*h)));
      const values=sides.map(v=>v.at(-1));
      if(!values.every(v=>finite(v,1e6))) fail('El límite no parece finito.');
      if(!close(values[0],values[1],1e-4)) fail('Los límites laterales no coinciden: el límite no existe.');
      if(!sides.every(v=>close(v[2],v[3],1e-4))) fail('Las aproximaciones no se estabilizan; prueba otro punto.');
      const answer=+((values[0]+values[1])/2).toPrecision(7);
      exercise=task('number',`${F}\\qquad\\lim_{x\\to ${nice(a)}}f(x)=?`,answer,
        ['Si sustituir da una indeterminación, simplifica, usa equivalencias o L’Hôpital.','Valor estimado numéricamente acercándose por ambos lados.'],()=>true,{tolerance:1e-4});
      break;
    }
    case 'definite': {
      const b=scalar(spec.b,'b');
      if(!(b>a)) fail('El extremo b debe ser mayor que a.');
      const coarse=quadrature(fx,a,b,1024), fine=quadrature(fx,a,b,2048);
      if(!finite(fine,1e8)||!close(coarse,fine,1e-6)) fail('La integral no converge numéricamente en [a, b] (¿singularidad?).');
      exercise=task('number',`\\int_{${nice(a)}}^{${nice(b)}}${integrand(f)}\\,dx=?`,fine,
        ['Busca una primitiva y aplica Barrow, o usa simetrías y cambios de variable.','Valor de referencia calculado con Simpson compuesto (2048 subintervalos).'],()=>true,{tolerance:1e-6});
      break;
    }
    case 'primitive': {
      const d=derivative(f);
      if(!domain) fail('No encuentro un intervalo donde f esté definida para comprobar la respuesta.');
      exercise=task('primitive',`\\int ${integrand(d)}\\,dx`,d,['Busca una función cuya derivada sea el integrando.',`Una primitiva es ${spec.expr}.`,'Añade la constante de integración.'],
        ()=>true,{solution:notation(f)+' + C',domain});
      break;
    }
  }
  if(exercise.prompt.length>4600) fail('El enunciado resultante es demasiado largo.');
  if(!exercise.check()) fail('La comprobación numérica no coincide; revisa el dominio de f.');
  delete exercise.check;
  const full={...exercise,seed:id,level:0,index:-1,sub:spec.kind,code:'propio:'+id+':'+spec.kind,custom:true};
  const options=quiz(full);
  if(!options) fail('No se han podido generar cuatro opciones distintas para este ejercicio.');
  return {...full,options};
}
