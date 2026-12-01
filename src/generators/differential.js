import {op,evaluate} from '../core/expr.js';
import {close,slope} from '../verifiers/index.js';
import {task} from './common.js';
export function differential(r,l,v){
  const a=r.int(1,l+2),b=r.int(1,5),n=r.int(1,l+2);
  const e=['exp',op('*',-a,'x')];
  if(v==='euler'){
    const y=op('*',b,op('^','x',n)),f=x=>evaluate(y,{x});
    return task('expr',`xy'-${n}y=0,\\quad y(1)=${b},\\ x>0`,y,['Divide por xy y separa las variables.','Integra e impón y(1).'],()=>close(1.2*slope(f,1.2),n*f(1.2))&&f(1)===b,{domain:[0.2,1.7]});
  }
  if(v==='system'){
    const c=r.int(1,l+3),t=r.int(1,4)/5;
    const answer=[b*Math.exp(-a*t)*Math.cos(c*t),b*Math.exp(-a*t)*Math.sin(c*t)];
    return task('array',`X'=\\begin{bmatrix}-${a}&-${c}\\\\${c}&-${a}\\end{bmatrix}X,\\ X(0)=(${b},0),\\ X(${t})=?`,answer,['Combina las dos coordenadas como una variable compleja.','Resuelve por exponencial compleja y separa partes real e imaginaria.'],()=>close(slope(x=>b*Math.exp(-a*x)*Math.sin(c*x),t),c*answer[0]-a*answer[1]));
  }
  const y=op('+',b,op('*',n,e)),f=x=>evaluate(y,{x});
  return task('expr',`y'+${a}y=${a*b},\\quad y(0)=${b+n}`,y,['Multiplica por el factor integrante exp(ax).','Integra y fija la constante con y(0).'],()=>close(slope(f,0.3)+a*f(0.3),a*b)&&f(0)===b+n);
}

export function furtherODE(r,l,v){
  const a=r.int(1,l+2),b=r.int(1,l+2),c=r.int(1,5);
  if(v==='bernoulli'){
    const f=x=>1/(b+c*Math.exp(a*x));
    const answer=op('/',1,op('+',b,op('*',c,['exp',op('*',a,'x')])));
    return task('expr',`y'+${a}y=${a*b}y^2,\\quad y(0)=1/${b+c}`,answer,['Sustituye z=1/y, de modo que z′=−y′/y².','Resuelve z′−az=−ab y vuelve a y=1/z.'],()=>[0.1,0.3,0.8].every(x=>close(slope(f,x)+a*f(x),a*b*f(x)**2)));
  }
  const lambda=-a, mu=-a-b;
  const answer=op('+',op('*',b,['exp',op('*',lambda,'x')]),op('*',c,['exp',op('*',mu,'x')]));
  const f=x=>evaluate(answer,{x}), initial=b*lambda+c*mu;
  return task('expr',`y''+${-(lambda+mu)}y'+${lambda*mu}y=0,\\quad y(0)=${b+c},\\quad y'(0)=${initial}`,answer,['Resuelve el polinomio característico de segundo grado.','Determina los dos coeficientes con y(0) e y′(0).'],()=>close(slope(f,0),initial)&&close(slope(x=>slope(f,x),0.3)-(lambda+mu)*slope(f,0.3)+lambda*mu*f(0.3),0,2e-5));
}
