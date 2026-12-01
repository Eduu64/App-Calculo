import {close} from '../verifiers/index.js';
import {task} from './common.js';
export function numerical(r,l,v){
  const a=r.int(2,l+9),b=r.int(1,l+4),n=l+1;
  const rows=[];
  if(v==='newton'){
    let x=b;
    for(let i=1;i<=n;i++){x=(x+a/x)/2;rows.push(`x[${i}] = ${x}`);}
    return task('number',`x^{${n}}(\\text{Newton}),\\ f(x)=x^2-${a},\\ x_0=${b}`,x,['Usa x siguiente = x − f(x)/f′(x).',...rows],()=>{
      let y=b;
      for(let i=0;i<n;i++) y-=(y*y-a)/(2*y);
      return close(x,y);
    });
  }
  if(v==='seidel'){
    const d=2+b;
    let x=0,y=0;
    for(let i=1;i<=n;i++){x=(a-y)/d;y=(b-x)/d;rows.push(`Paso ${i}: (${x}, ${y})`);}
    return task('array',`\\left(\\begin{array}{cc}${d}&1\\\\1&${d}\\end{array}\\right)X=\\binom{${a}}{${b}},\\quad X_0=(0,0),\\quad X_{${n}}\\text{ por Gauss–Seidel}`,[x,y],['Despeja cada coordenada y usa siempre el valor recién calculado.',...rows],()=>close(d*y+x,b));
  }
  if(v==='simpson'){
    const p=n+2, h=b/(2*n);
    let sum=0;
    for(let i=0;i<=2*n;i++){
      const w=i===0||i===2*n?1:i%2?4:2;
      sum+=w*(a*(i*h)**p+1);
      rows.push(`Nodo ${i}: peso ${w}, suma ponderada ${sum}`);
    }
    return task('number',`\\int_0^{${b}}(${a}x^{${p}}+1)dx,\\quad \\text{Simpson con }${2*n}\\text{ subintervalos}`,sum*h/3,['Evalúa en nodos equidistantes y aplica pesos 1,4,2,…,4,1.',...rows,'Multiplica por h/3.'],()=>{
      let total=0;
      for(let i=0;i<2*n;i+=2) total+=a*((i*h)**p+4*((i+1)*h)**p+((i+2)*h)**p)+6;
      return close(total,sum);
    });
  }
  if(v==='interpolation'){
    const nodes=Array.from({length:n+1},(_,i)=>i*2), ys=nodes.map(x=>a*x*x+b*x+l), x=1;
    const answer=ys.reduce((s,y,i)=>s+y*nodes.reduce((p,t,j)=>i===j?p:p*(x-t)/(nodes[i]-t),1),0);
    return task('number',`P(1),\\quad P\\text{ interpola }(${nodes.join(',')})\\mapsto(${ys.join(',')})`,answer,['Construye los polinomios cardinales de Lagrange.','Evalúa cada base en 1, multiplica por la ordenada y suma.'],()=>close(answer,a+b+l));
  }
  const rk=v==='rk4',h=0.1, f=(x,y)=>a*x-y;
  let y=b;
  for(let i=0;i<n;i++){
    const x=i*h,k1=f(x,y);
    if(rk){
      const k2=f(x+h/2,y+h*k1/2), k3=f(x+h/2,y+h*k2/2), k4=f(x+h,y+h*k3);
      y+=h*(k1+2*k2+2*k3+k4)/6;
      rows.push(`Paso ${i+1}: k = [${[k1,k2,k3,k4].join(', ')}], y = ${y}`);
    }else{y+=h*k1;rows.push(`Paso ${i+1}: pendiente ${k1}, y = ${y}`);}
  }
  const factor=rk?1-h+h*h/2-h**3/6+h**4/24:1-h;
  return task('number',`y'=${a}x-y,\\ y(0)=${b},\\ h=${h},\\quad y_{${n}}\\text{ por }${rk?'RK4':'Euler'}`,y,[rk?'Combina las cuatro pendientes con pesos 1, 2, 2, 1.':'Actualiza y con h veces la pendiente inicial.',...rows],()=>close(y,a*(n*h-1)+(b+a)*factor**n));
}
