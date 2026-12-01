import {close} from '../verifiers/index.js';
import {task} from './common.js';
const multiply=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
export function complex(r,l,v){
  const a=r.int(-3,3),b=r.int(1,4),n=r.int(l+1,l+3),k=r.int(0,n-1);
  const radius=Math.hypot(a,b),angle=Math.atan2(b,a);
  if(v==='polar') return task('array',`z=(${a})+${b}i\\quad [|z|,\\arg z]=?\\quad 0<\\arg z<\\pi`,[radius,angle],['Calcula el módulo con Pitágoras.','Elige el argumento en el semiplano superior.'],()=>close(radius*Math.cos(angle),a)&&close(radius*Math.sin(angle),b));
  if(v==='roots'){
    const t=(angle+2*Math.PI*k)/n,root=radius**(1/n),result=[root*Math.cos(t),root*Math.sin(t)];
    return task('array',`z^{${n}}=(${a})+${b}i\\quad [\\Re z_${k},\\Im z_${k}]=?\\quad \\arg z_j=(\\arg((${a})+${b}i)+2\\pi j)/${n}`,result,['Convierte el término independiente a forma polar.','Extrae la raíz del módulo y divide el argumento desplazado por n.'],()=>{
      let power=[1,0];
      for(let i=0;i<n;i++) power=multiply(power,result);
      return close(power[0],a)&&close(power[1],b);
    });
  }
  let result=[1,0];
  for(let i=0;i<n;i++) result=multiply(result,[a,b]);
  return task('array',`z=((${a})+${b}i)^{${n}}\\quad [\\Re z,\\Im z]=?`,result,['Calcula módulo y argumento de la base.','Eleva el módulo y multiplica el argumento por el exponente.'],()=>close(radius**n*Math.cos(n*angle),result[0])&&close(radius**n*Math.sin(n*angle),result[1]));
}
