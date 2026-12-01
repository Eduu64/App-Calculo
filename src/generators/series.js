import {close} from '../verifiers/index.js';
import {task} from './common.js';
export function series(r,l,v){
  const a=r.int(1,8),b=r.int(2,l+3),k=r.int(1,l+2);
  if(v==='convergence'||v==='term'){
    const p=r.int(1,2), alternating=r.int(0,1);
    const extra=v==='term'&&r.int(0,1)===0, effective=extra?0:p;
    const answer=extra?'no nulo':p===2?'absoluta':alternating?'condicional':'diverge';
    const steps=extra?['La magnitud del término general tiende al cociente de los coeficientes principales.','Ese cociente es positivo, así que el término general no tiende a cero.']:['Compara el valor absoluto con una p-serie mediante el cociente límite.',alternating?'Comprueba que la magnitud decrece finalmente y tiende a cero.':'Aplica el criterio de comparación.'];
    return task('choice',`\\sum_{n=1}^\\infty ${alternating?'(-1)^n':''}\\frac{${a} n^{${k}}+1}{${b} n^{${k+effective}}+1}`,answer,steps,()=>close(((a*1e4**k+1)/(b*1e4**(k+effective)+1))*1e4**effective,a/b,1e-4));
  }
  if(v==='geometric'){
    const q=r.pick([-1,1])/b, result=a*q**k/(1-q);
    return task('number',`\\sum_{n=${k}}^\\infty ${a}(\\tfrac{${Math.sign(q)}}{${b}})^n`,result,['Identifica el primer término y la razón.','Divide el primer término por 1 menos la razón.'],()=>close(Array.from({length:64},(_,i)=>a*q**(i+k)).reduce((s,x)=>s+x,0),result));
  }
  const result=a/(k+b);
  return task('number',`\\sum_{n=${k}}^\\infty \\frac{${a}}{(n+${b})(n+${b+1})}`,result,['Descompón el sumando como diferencia de dos fracciones consecutivas.','Cancela términos en la suma parcial y toma el límite.'],()=>close(Array.from({length:1024},(_,i)=>a/((i+k+b)*(i+k+b+1))).reduce((s,x)=>s+x,0)+a/(k+b+1024),result));
}
