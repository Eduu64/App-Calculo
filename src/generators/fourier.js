import {close,quadrature} from '../verifiers/index.js';
import {task} from './common.js';
export function fourier(r,l,v){
  const n=r.int(1,l+3),a=r.int(1,6),b=a+r.int(1,5), m=r.int(2,8),c=Math.PI/m;
  if(v==='heat'){
    const k=r.int(1,4), t=r.int(1,4)/20;
    const rate=k*n*n, result=a*Math.exp(-rate*t);
    return task('number',`u_t=${k}u_{xx},\\ 0<x<\\pi,\\ u(0,t)=u(\\pi,t)=0,\\ u(x,0)=${a}\\sin(${n}x),\\quad u(\\pi/${2*n},${t})=?`,result,['Separa variables y elige el seno que satisface los extremos.','Multiplica por el factor temporal exp(−kn²t) y evalúa.'],()=>close(quadrature(x=>a*Math.sin(n*x)**2,0,Math.PI)*2/Math.PI,a)&&close(result,a*Math.exp(-rate*t)));
  }
  const sine=v==='sine';
  const answer=sine?(a-b)*((-1)**n-Math.cos(n*c))/(n*Math.PI):(a-b)*Math.sin(n*c)/(n*Math.PI);
  // The first segment is [−π,c], the second [c,π].
  return task('number',`f(x)=\\begin{cases}${a}&-\\pi<x<\\pi/${m}\\\\${b}&\\pi/${m}<x<\\pi\\end{cases}\\quad ${sine?'b':'a'}_{${n}}=?`,answer,['Divide la integral de Fourier en los dos intervalos de constancia.','Integra el seno o coseno, suma y divide por π.'],()=>{
    const f=sine?Math.sin:Math.cos, g=x=>f(n*x);
    return close((a*quadrature(g,-Math.PI,c)+b*quadrature(g,c,Math.PI))/Math.PI,answer);
  });
}
