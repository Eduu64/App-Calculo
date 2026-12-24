import {derivative as differentiate,evaluate,latex,notation,parse} from '../core/expr.js';
import {simplify,finite} from '../core/compose.js';
import {close,quadrature,slope} from '../verifiers/index.js';
import {task} from './common.js';
const integrand=t=>Array.isArray(t)&&(t[0]==='+'||t[0]==='-')?'\\left('+latex(t)+'\\right)':latex(t);
import {quiz} from './options.js';
import {exacta,muestra} from './exacta.js';
import {random} from '../core/rng.js';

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
const corto=v=>String(+(+v).toFixed(4)).replace('.',',');
const clean=v=>Math.abs(v)<1e-10?0:+v.toPrecision(12);
const nice=v=>muestra(v);

// Opciones con el valor exacto cuando se reconoce y, si no, con 4 decimales como mucho.
function opciones(exercise,aproximado){
  const {answer,kind,errores=[]}=exercise;
  const recta=([m,n])=>{
    const x=Math.abs(m)<1e-9?'':m===1?'x':m===-1?'-x':muestra(m)+'x', b=Math.abs(n)<1e-9?'':muestra(n);
    return 'y='+(x&&b?x+(n>0?'+':'')+b:x||b||'0');
  };
  const escribir=v=>kind==='array'?recta(v):muestra(v,{aproximado});
  const usados=new Set([escribir(answer)]);
  const lista=[{math:escribir(answer),input:exercise.solution,correct:true}];
  const [m,n]=[answer].flat();
  const generales=kind==='array'
    ?[[[-m,n],'La pendiente tiene el signo cambiado.'],[[m,-n],'La ordenada tiene el signo cambiado.'],[[m,0],'La recta no pasa por el punto de tangencia.'],[[2*m,n],'La pendiente es el doble de la correcta.'],[[m,n+1],'La recta no pasa por el punto de tangencia.'],[[m+1,n],'La pendiente no es la derivada en el punto.'],[[m+1,n+1],'Ni la pendiente ni la ordenada son correctas.']]
    :[[-m,'Signo cambiado.'],[2*m,'Sobra un factor 2.'],[m/2,'Sobra un factor 1/2.'],[m+1,'Sobra una unidad.'],[m-1,'Falta una unidad.'],[m+2,'Sobran dos unidades.']];
  for(const [valor,motivo] of [...errores,...generales]){
    if(lista.length===4) break;
    if(![valor].flat().every(v=>finite(v,1e9))) continue;
    const math=escribir(valor);
    if(usados.has(math)) continue;
    usados.add(math);
    lista.push({math,input:JSON.stringify(valor),correct:false,motivo});
  }
  const rng=random('opciones:'+exercise.code);
  for(let i=lista.length-1;i>0;i--){const j=rng.int(0,i);[lista[i],lista[j]]=[lista[j],lista[i]];}
  return lista.length===4?lista:null;
}
// Mismo orden que las transformaciones de options.js.
const EXPRESIONES=['Signo cambiado.','Sobra un factor 1/2.','Sobra un factor 2.','Sobra un término en x.','Sobra un término en x².','Sobra un término en x.'];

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
      exercise=task('expr',`${F}\\qquad f'(x)=?`,d,['Aplica las reglas de derivación de dentro hacia fuera.',{t:'Derivada',x:`$f'(x)=${latex(d)}$.`}],
        ()=>[0.2,0.4,0.6,0.8].map(t=>domain[0]+t*(domain[1]-domain[0])).every(x=>close(slope(fx,x),evaluate(d,{x}),1e-4)),{domain});
      break;
    }
    case 'point': case 'tangent': case 'newton': {
      const d=derivative(f), fa=clean(fx(a)), m=clean(evaluate(d,{x:a}));
      if(!finite(fa,1e6)||!finite(m,1e6)) fail('f o f′ no están definidas en x = a.');
      const check=()=>close(slope(fx,a),m,1e-4);
      if(spec.kind==='point') exercise=task('number',`${F}\\qquad f'(${nice(a)})=?`,m,[{t:'Derivada',x:`$f'(x)=${latex(d)}$.`},`Sustituye x = ${corto(a)}.`],check,{errores:[[fa,'Ese es el valor de f, no el de su derivada.']]});
      else if(spec.kind==='tangent') exercise=task('array',`${F}.\\ \\text{Recta tangente en }x=${nice(a)}`,[m,clean(fa-m*a)],
        [`Pendiente: m = f′(${corto(a)}) = ${corto(m)}`,`Ordenada: n = f(a) − a·m = ${corto(fa-m*a)}`],check,{errores:[[[m,fa],'Falta restar a·m en la ordenada.']]});
      else {
        if(Math.abs(m)<1e-9) fail('f′(a) = 0: el método de Newton no puede avanzar desde ese punto.');
        exercise=task('number',`${F},\\ x_0=${nice(a)}.\\ \\text{Un paso de Newton: }x_1=?`,clean(a-fa/m),[`x₁ = x₀ − f(x₀)/f′(x₀), con x₀ = ${corto(a)}, f(x₀) = ${corto(fa)} y f′(x₀) = ${corto(m)}`],check,{errores:[[a+fa/m,'El cociente se resta.'],[a-fa,'Falta dividir por la derivada.'],[-fa/m,'Falta sumar el punto inicial.']]});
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
        [`El coeficiente es f⁽ⁿ⁾(a)/n! con n = ${n}.`,`Divide por ${n}! = ${factorial}.`],()=>n>1||close(n?slope(fx,a):fx(a),answer,1e-4),{tolerance:1e-6,errores:n>1?[[answer*factorial,`Falta dividir por ${n}!.`],[answer/factorial,`Has dividido dos veces por ${n}!.`]]:[]});
      break;
    }
    case 'limit': {
      const sides=[1,-1].map(s=>[1e-3,1e-4,1e-5,1e-6].map(h=>fx(a+s*h)));
      const values=sides.map(v=>v.at(-1));
      if(!values.every(v=>finite(v,1e6))) fail('El límite no parece finito.');
      if(!close(values[0],values[1],1e-4)) fail('Los límites laterales no coinciden: el límite no existe.');
      if(!sides.every(v=>close(v[2],v[3],1e-4))) fail('Las aproximaciones no se estabilizan; prueba otro punto.');
      // Con h = 1e-4 hay menos error de cancelación que con 1e-6, si la función es suave.
      const media=k=>(sides[0][k]+sides[1][k])/2, suave=Math.abs(media(0)-media(1))<1e-5*Math.max(1,Math.abs(media(1)));
      const answer=+media(suave?1:3).toPrecision(7);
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
      exercise=task('primitive',`\\int ${integrand(d)}\\,dx`,d,['Busca una función cuya derivada sea el integrando.',{t:'Primitiva',x:`Una primitiva es $${latex(f)}$.`},'Añade la constante de integración.'],
        ()=>true,{solution:notation(f)+' + C',domain});
      break;
    }
  }
  if(exercise.prompt.length>4600) fail('El enunciado resultante es demasiado largo.');
  if(!exercise.check()) fail('La comprobación numérica no coincide; revisa el dominio de f.');
  delete exercise.check;
  const full={...exercise,seed:id,level:0,index:-1,sub:spec.kind,code:'propio:'+id+':'+spec.kind,custom:true};
  const cerrado=full.kind==='number'||full.kind==='array', aproximado=spec.kind==='limit';
  const options=cerrado?opciones(full,aproximado):quiz(full);
  if(!options) fail('No se han podido generar cuatro opciones distintas para este ejercicio.');
  if(cerrado){
    const exactos=[full.answer].flat().every(v=>exacta(v,{aproximado})!==null);
    full.steps=[...full.steps,{t:'Resultado',x:`$${options.find(o=>o.correct).math}$${exactos?'.':', redondeado.'}`}];
  }else{
    const primitiva=full.kind==='primitive', base=primitiva?full.solution.replace(/\+\s*C\s*$/,''):full.solution, c=primitiva?'+C':'';
    const casos=[`-(${base})${c}`,`(${base})/2${c}`,`2*(${base})${c}`,`(${base})+x${c}`,`(${base})-x^2${c}`,`(${base})+3*x${c}`];
    for(const o of options) if(!o.correct){
      o.motivo=EXPRESIONES[casos.indexOf(o.input)]??'';
      const math=latex(simplify(parse(o.input,['x','C'])));
      if(!options.some(otra=>otra.math===math)) o.math=math;
    }
  }
  delete full.errores;
  return {...full,options};
}
