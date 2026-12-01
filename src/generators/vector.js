import {close,quadrature,slope} from '../verifiers/index.js';
import {task,pm} from './common.js';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
export function vector(r,l,v){
  const a=r.int(1,l+3),b=r.int(1,l+3),c=r.int(1,l+2);
  if(v==='divergence') {
    const p=l+1, answer=a*p*2**(p-1)+2*b*c+c;
    return task('number',`\\nabla\\cdot F(2,1,${c}),\\ F=(${a}x^{${p}},${b}y^2z,${c}xz/2)`,answer,['Deriva cada componente respecto de su propia coordenada.','Suma las tres derivadas en el punto.'],()=>close(slope(x=>a*x**p,2)+slope(y=>b*y*y*c,1)+slope(z=>c*z,c),answer));
  }
  if(v==='line'){
    const answer=2*a*Math.PI*b*b;
    return task('number',`\\oint_{x^2+y^2=${b*b}} (-${a}y\\,dx+${a}x\\,dy)\\quad\\text{antihorario}`,answer,['Parametriza la circunferencia con ángulo creciente.','El producto escalar F · r′ es constante.'],()=>close(quadrature(t=>a*b*b*(Math.sin(t)**2+Math.cos(t)**2),0,2*Math.PI),answer));
  }
  if(v==='flux'){
    const answer=(a+b+c)*4*Math.PI*c**3/3;
    return task('number',`\\iint_{x^2+y^2+z^2=${c*c}} (${a}x,${b}y,${c}z)\\cdot n\\,dS\\quad\\text{normal exterior}`,answer,['La divergencia es a+b+c.','Aplica Gauss y multiplica por el volumen de la bola.'],()=>close(quadrature(t=>Math.PI*(c*c-t*t)*(a+b+c),-c,c),answer));
  }
  const vectors=Array.from({length:3},()=>Array.from({length:3},()=>r.int(-l-2,l+2)));
  const [x,y,z]=vectors;
  if(v==='moment') return task('array',`r=${pm(x)},\\ F=${pm(y)},\\quad r\\times F=?`,cross(x,y),['Expande el determinante por la primera fila.','Respeta el signo negativo de la componente central.'],()=>dot(cross(x,y),x)===0&&dot(cross(x,y),y)===0);
  const answer=dot(x,cross(y,z));
  return task('number',`\\det ${pm(vectors)}`,answer,['Calcula el producto vectorial de la segunda y tercera filas.','Proyecta con el producto escalar de la primera fila.'],()=>answer===dot(cross(x,y),z));
}

export function field(r,l,v){
  const a=r.int(1,l+3),b=r.int(1,l+4),c=r.int(1,l+2),p=l+1;
  const point=[r.int(1,3),r.int(1,3),r.int(1,3)], [x,y,z]=point;
  if(v==='gradient'){
    const f=(x,y,z)=>a*x**p*y+b*y*z*z+c*x*z;
    const answer=[a*p*x**(p-1)*y+c*z,a*x**p+b*z*z,2*b*y*z+c*x];
    return task('array',`\\nabla f(${point.join(',')}),\\quad f=${a}x^{${p}}y+${b}yz^2+${c}xz`,answer,['Deriva cada coordenada manteniendo fijas las otras dos.',`Sustituye el punto (${point.join(',')}) en las tres derivadas.`],()=>answer.every((value,i)=>close(value,slope(t=>f(...point.map((v,j)=>i===j?t:v)),point[i]))));
  }
  if(v==='curl'){
    const answer=[c*p*y**(p-1),a*p*z**(p-1),b*p*x**(p-1)];
    return task('array',`(\\nabla\\times F)(${point.join(',')}),\\quad F=(${a}z^{${p}},${b}x^{${p}},${c}y^{${p}})`,answer,['Desarrolla el determinante del rotacional en el orden x, y, z.','Evalúa cada derivada parcial en el punto.'],()=>answer.every((value,i)=>close(value,slope(t=>[c,a,b][i]*t**p,[y,z,x][i]))));
  }
  const answer=(a+b)*x*y/2;
  return task('number',`\\oint_C (-${a}y\\,dx+${b}x\\,dy),\\ C=\\partial\\operatorname{conv}\\{(0,0),(${x},0),(0,${y})\\}\\quad\\text{antihorario}`,answer,['El componente vertical del rotacional vale a+b.','Por Stokes, multiplica por el área del triángulo con normal ascendente.'],()=>close(quadrature(t=>a*x*y*t+b*x*y*(1-t),0,1),answer));
}
