// Reconoce el valor exacto de un número (fracción, radical, π, e, ln) para mostrarlo sin decimales.
const mcd=(a,b)=>b?mcd(b,a%b):Math.abs(a);
const escribe=(p,q,s)=>{
  const n=Math.abs(p), arriba=s?(n===1?'':n)+s:String(n), signo=p<0?'-':'';
  return signo+(q===1?arriba:`\\frac{${arriba}}{${q}}`);
};
const unidades=[
  ...[2,3,5,6,7,10,11,13,14,15].map(r=>[Math.sqrt(r),`\\sqrt{${r}}`]),
  [Math.PI,'\\pi'],[Math.PI**2,'\\pi^2'],[Math.sqrt(Math.PI),'\\sqrt{\\pi}'],
  ...[1,2,3,4,-1,-2,-3,-4].map(k=>[Math.exp(k),k===1?'e':`e^{${k}}`]),
  ...[2,3,5,6,7,10].map(m=>[Math.log(m),`\\ln ${m}`])
];
function fraccion(v,maxQ,tol,maxP=5000){
  for(let q=1;q<=maxQ;q++){
    const p=Math.round(v*q);
    if(p&&Math.abs(p)<=maxP&&Math.abs(v*q-p)<=tol*Math.max(1,Math.abs(v*q))) return [p,q];
  }
  return null;
}
export const decimales=v=>{
  if(v&&Math.abs(v)<1e-3||Math.abs(v)>=1e9){
    const [m,e]=v.toExponential(3).split('e');
    return String(+m).replace('.','{,}')+`\\cdot 10^{${+e}}`;
  }
  return String(+v.toFixed(4)).replace('.','{,}');
};
// LaTeX exacto si se reconoce el número; si no, null.
export function exacta(v,{aproximado=false}={}){
  const tol=aproximado?1e-6:1e-10;
  if(Math.abs(v)<(aproximado?1e-6:1e-11)) return '0';
  const f=fraccion(v,aproximado?12:60,tol);
  if(f) return escribe(...f);
  for(const [u,s] of unidades){
    const g=fraccion(v/u,aproximado?6:24,tol,500);
    if(g&&mcd(...g)===1) return escribe(...g,s);
  }
  return null;
}
export const muestra=(v,opciones)=>exacta(v,opciones)??decimales(v);
