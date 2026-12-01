import {close,quadrature} from '../verifiers/index.js';
import {task} from './common.js';
export function integration(r,l,v){
  const a=r.int(1,l+3),b=r.int(1,l+4),p=r.int(1,l+2);
  if(v==='improper'){
    const result=b/(a*p);
    return task('number',`\\int_0^\\infty \\frac{${b}}{(1+${a}x)^{${p+1}}}\\,dx`,result,['Sustituye u = 1+ax.','Integra u elevado a la potencia negativa y toma el límite.'],()=>close(quadrature(t=>b*(1-t)**(p-1)/(1+(a-1)*t)**(p+1),0,1,2048),result));
  }
  if(v==='triple'){
    const result=b*a**(p+1)/((p+1)*(p+2)*(p+3));
    return task('number',`\\iiint_{x,y,z\\ge0,\\ x+y+z\\le${a}}${b}x^{${p}}\\,dV`,result,['Fija x. La sección en y,z es un triángulo de catetos a−x.','Integra b x^p (a−x)^2/2 en [0,a].'],()=>close(quadrature(x=>b*x**p*(a-x)**2/2,0,a,2048),result));
  }
  if(v==='polar'){
    const result=b*2*Math.PI*a**(2*p+2)/(2*p+2);
    return task('number',`\\iint_{x^2+y^2\\le${a*a}}${b}(x^2+y^2)^{${p}}\\,dA`,result,['Usa polares y multiplica por el jacobiano r.','Integra radialmente y multiplica por 2π.'],()=>close(quadrature(x=>b*x**(2*p+1),0,a,2048)*2*Math.PI,result));
  }
  const result=b*a**(p+2)/((p+1)*(p+2));
  return task('number',`\\iint_{x,y\\ge0,\\ x+y\\le${a}} ${b}x^{${p}}\\,dA`,result,['Escribe 0 ≤ y ≤ a−x y 0 ≤ x ≤ a.','Integra primero en y y después en x.'],()=>close(quadrature(x=>b*x**p*(a-x),0,a,2048),result));
}

export function rational(r,l){
  const poles=new Set();
  while(poles.size<Math.min(4,l+1)) poles.add(r.int(2,9));
  const shifts=[...poles].sort((a,b)=>a-b);
  const weights=shifts.map(()=>r.pick([-4,-3,-2,-1,1,2,3,4]));
  const multiply=(p,q)=>{
    const result=Array(p.length+q.length-1).fill(0);
    for(const [i,a] of p.entries()) for(const [j,b] of q.entries()) result[i+j]+=a*b;
    return result;
  };
  const polynomial=parts=>parts.reduce((p,k)=>multiply(p,[k,1]),[1]);
  const denominator=polynomial(shifts);
  const numerator=Array(shifts.length).fill(0);
  for(const [i,w] of weights.entries()) polynomial(shifts.filter((_,j)=>j!==i)).forEach((x,j)=>numerator[j]+=w*x);
  const polyTex=coeffs=>coeffs.map((x,i)=>x===0?'':(x>0?'+':'-')+Math.abs(x)+(i===0?'':'x'+(i>1?`^{${i}}`:''))).reverse().join('').replace(/^\+/,'')||'0';
  const horner=(coeffs,x)=>coeffs.reduceRight((sum,value)=>sum*x+value,0);
  const answer=shifts.map((k,i)=>['/',weights[i],['+','x',k]]).reduce((a,b)=>['+',a,b]);
  const primitive=x=>shifts.reduce((sum,k,i)=>sum+weights[i]*Math.log(x+k),0);
  const solution=shifts.map((k,i)=>`(${weights[i]}*log(x+${k}))`).join('+')+'+C';
  return task('primitive',`\\int \\frac{${polyTex(numerator)}}{${polyTex(denominator)}}\\,dx\\quad x>0`,answer,['Factoriza el denominador en factores lineales simples.','En cada raíz del denominador calcula el residuo de la fracción.','Integra las fracciones simples y añade la constante.'],()=>[0.2,0.6,1.3].every(x=>close((primitive(x+1e-4)-primitive(x-1e-4))/2e-4,horner(numerator,x)/horner(denominator,x))),{solution,domain:[0.1,1.8]});
}
