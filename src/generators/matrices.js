import {pm,task} from './common.js';
const eye=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>Number(i===j)));
const product=(a,b)=>a.map(row=>b[0].map((_,j)=>row.reduce((s,v,k)=>s+v*b[k][j],0)));
const clone=a=>a.map(row=>[...row]);
export function elimination(matrix){
  const n=matrix.length, a=clone(matrix), b=eye(n);
  let det=1;
  for(let k=0;k<n;k++){
    let pivot=k;
    for(let i=k+1;i<n;i++) if(Math.abs(a[i][k])>Math.abs(a[pivot][k])) pivot=i;
    if(Math.abs(a[pivot][k])<1e-10) return {det:0};
    if(pivot!==k){[a[k],a[pivot]]=[a[pivot],a[k]];[b[k],b[pivot]]=[b[pivot],b[k]];det=-det;}
    const p=a[k][k];
    det*=p;
    for(let j=0;j<n;j++){a[k][j]/=p;b[k][j]/=p;}
    for(let i=0;i<n;i++) if(i!==k){
      const factor=a[i][k];
      for(let j=0;j<n;j++){a[i][j]-=factor*a[k][j];b[i][j]-=factor*b[k][j];}
    }
  }
  return {det,inverse:b};
}
export function determinant(matrix) {
  const a = clone(matrix);
  const size = a.length;
  let det = 1;
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(a[row][column]) > Math.abs(a[pivot][column])) pivot = row;
    }
    if (Math.abs(a[pivot][column]) < 1e-10) return 0;
    if (pivot !== column) {
      [a[column], a[pivot]] = [a[pivot], a[column]];
      det = -det;
    }
    const divisor = a[column][column];
    det *= divisor;
    for (let index = column + 1; index < size; index++) a[column][index] /= divisor;
    for (let row = column + 1; row < size; row++) {
      const factor = a[row][column];
      for (let index = column + 1; index < size; index++) {
        a[row][index] -= factor * a[column][index];
      }
    }
  }
  return det;
}

export function matrices(rng,level,variant){
  const n=Math.min(6,level+1), d=eye(n), a=eye(n), inverse=eye(n), steps=[];
  const diagonal=d.map((row,i)=>row[i]=variant==='inverse'?1:rng.pick([-3,-2,-1,1,2,3]));
  for(let k=0;k<level*2+1;k++){
    const i=rng.int(0,n-1),j=(i+rng.int(1,n-1))%n,c=rng.pick([-2,-1,1,2]);
    for(let p=0;p<n;p++){a[i][p]+=c*a[j][p];inverse[p][j]-=c*inverse[p][i];}
    steps.unshift(`Deshaz la operación de fila ${i+1} ← fila ${i+1} + (${c}) fila ${j+1}.`);
  }
  const matrix=product(a,d), shown=pm(matrix);
  if(variant==='inverse'){
    return task('array',shown+'\\quad A^{-1}=?',inverse,[...steps,'Aplica las operaciones inversas al bloque identidad de la matriz aumentada.'],()=>product(matrix,inverse).every((row,i)=>row.every((v,j)=>v===Number(i===j))));
  }
  if(variant==='system'){
    const vector=Array.from({length:n},()=>[rng.int(-5,5)]), rhs=product(matrix,vector);
    return task('array',shown+'X='+pm(rhs)+'\\quad X=?',vector.flat(),[...steps,'Divide cada término independiente transformado por el pivote de su fila.'],()=>product(elimination(matrix).inverse,rhs).every((r,i)=>Math.abs(r[0]-vector[i][0])<1e-7));
  }
  if(variant==='spectrum'){
    const similar=product(matrix,inverse);
    const trace=similar.reduce((sum,row,i)=>sum+row[i],0);
    return task('number','A='+pm(similar)+'\\quad \\sum_i\\lambda_i=?',diagonal.reduce((s,v)=>s+v,0),['El coeficiente de grado n−1 del polinomio característico es el opuesto de la traza.','Suma los elementos diagonales.'],()=>trace===diagonal.reduce((s,v)=>s+v,0));
  }
  const det=diagonal.reduce((p,v)=>p*v,1);
  return task('number','\\det '+shown,det,[...steps,`Multiplica los pivotes ${diagonal.join(' × ')}.`],()=>Math.abs(determinant(matrix)-det)<1e-7);
}

export function structured(r,l,v){
  const n=Math.min(5,l+1), p=eye(n), q=eye(n), d=eye(n);
  const eigen=r.int(-l-2,l+2), parameter=r.int(-6,6);
  const offset=r.int(-l-3,2), spacing=r.int(1,2);
  for(let i=0;i<n;i++) d[i][i]=v==='jordan'?eigen:offset+spacing*i;
  if(v==='jordan') for(let i=0;i<n-1;i++) d[i][i+1]=1;
  for(let k=0;k<=l;k++){
    const i=r.int(0,n-1), j=(i+r.int(1,n-1))%n, c=r.pick([-2,-1,1,2]);
    for(let z=0;z<n;z++){p[i][z]+=c*p[j][z];q[z][j]-=c*q[z][i];}
  }
  const a=product(product(p,d),q);
  const validate=()=>product(product(q,a),p).every((row,i)=>row.every((x,j)=>x===d[i][j]));
  if(v==='rank'||v==='kernel'){
    for(let i=1;i<n;i++) d[i][i]=i+1;
    d[0][0]=0;
    const base=product(product(p,d),q);
    if(v==='kernel'){
      const basis=p.map(row=>row[0]);
      // Ask for the projection, which uniquely specifies this basis normalization.
      const projection=basis.map(x=>q[0].map(y=>x*y));
      return task('array',`A=${pm(base)},\\quad \\text{proyector sobre }\\ker A\\text{ paralelo a }\\operatorname{im}A=?`,projection,['Reduce A para obtener el núcleo y el espacio columna.','Resuelve la descomposición de cada vector canónico en núcleo más imagen.'],()=>product(base,projection).every(row=>row.every(x=>x===0))&&product(projection,projection).every((row,i)=>row.every((x,j)=>x===projection[i][j])));
    }
    const coefficients=p.map(row=>q[0].map(y=>row[0]*y));
    const split=base.map((row,i)=>row.map((x,j)=>coefficients[i][j]===0?String(x):`${x}+(${coefficients[i][j]})(t-(${parameter}))`));
    return task('number',`A(t)=${pm(split)},\\quad \\det A(t)=0\\Rightarrow t=?`,parameter,['Escribe la matriz como A₀ + (t−t₀)B.','El determinante es afín en t porque B tiene rango uno. Resuelve su único cero.'],()=>Math.abs(determinant(base))<1e-7&&Math.abs(determinant(base.map((row,i)=>row.map((x,j)=>x+coefficients[i][j]))))>0.9);
  }
  if(v==='jordan'){
    const shift=a.map((row,i)=>row.map((x,j)=>x-(i===j?eigen:0)));
    let power=eye(n);
    for(let i=0;i<n;i++) power=product(power,shift);
    return task('array',`A=${pm(a)},\\quad [\\lambda,\\text{tamaño del mayor bloque de Jordan}]=?`,[eigen,n],['Divide la traza por n para obtener el único autovalor.','Calcula potencias de A−λI hasta que se anule.'],()=>validate()&&power.every(row=>row.every(x=>x===0)));
  }
  if(v==='exp'){
    const t=r.int(1,l)/5;
    const result=product(product(p,d.map((row,i)=>row.map((x,j)=>i===j?Math.exp(t*x):0))),q);
    return task('array',`A=${pm(a)},\\quad e^{${t}A}=?`,result,['Diagonaliza A mediante una base de autovectores.','Exponencia la diagonal y vuelve a la base original.'],()=>validate()&&product(a,result).every((row,i)=>row.every((x,j)=>Math.abs(x-product(result,a)[i][j])<1e-5)));
  }
  const j=r.int(1,n), value=d[j-1][j-1], eig=p.map(row=>row[j-1]);
  return task('array',`A=${pm(a)},\\quad [\\lambda_1,\\dots,\\lambda_${n}]\\text{ en orden creciente}`,d.map((row,i)=>row[i]),['Calcula el polinomio característico det(λI−A).','Ordena sus raíces reales.'],()=>validate()&&product(a,eig.map(x=>[x])).every((row,i)=>row[0]===value*eig[i]));
}
