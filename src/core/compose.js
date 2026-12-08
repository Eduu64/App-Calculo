import {op,evaluate} from './expr.js';

// Generador composicional: construye funciones nuevas combinando bloques al azar.
// No parte de plantillas fijas, así que la estructura, los coeficientes y las
// funciones elementales cambian en cada ejercicio.
const nonzero=(r,m)=>{
  const v=r.int(1,m);
  return r.next()<0.5?-v:v;
};
const linear=(r,v,m=3)=>op('+',op('*',nonzero(r,m),v),r.int(-2,2));

function leaf(r,level,v){
  switch(r.int(0,level>2?3:2)){
    case 0: return op('*',nonzero(r,3),v);
    case 1: return op('*',nonzero(r,2),op('^',v,r.int(2,3)));
    case 2: return linear(r,v);
    default: return op('+',op('^',v,2),op('*',nonzero(r,3),v));
  }
}

export function randomFunction(r,level,depth=1+Math.floor(level/2),v='x'){
  if(depth<=0) return leaf(r,level,v);
  const u=randomFunction(r,level,depth-1,v);
  const kinds=['sin','cos','mul','add','pow','atan',...(level>1?['log','sqrt','div','exp']:[]),...(level>3?['sinh','cosh','compose']:[])];
  switch(r.pick(kinds)){
    case 'sin': case 'cos': case 'atan': {
      const name=r.pick(['sin','cos','atan']);
      return op('*',nonzero(r,3),[name,u]);
    }
    case 'mul': return op('*',u,leaf(r,level,v));
    case 'add': return op('+',u,op('*',nonzero(r,3),[r.pick(['sin','cos']),leaf(r,level,v)]));
    case 'pow': return op('^',u,r.int(2,3));
    case 'log': return ['log',op('+',r.int(1,3),op('^',u,2))];
    case 'sqrt': return ['sqrt',op('+',r.int(1,4),op('^',u,2))];
    case 'div': return op('/',u,op('+',r.int(1,3),op('^',leaf(r,level,v),2)));
    case 'exp': return ['exp',op('/',u,op('+',1,op('^',u,2)))];
    case 'compose': return [r.pick(['sinh','cosh','sin']),['sin',u]];
    default: return op('*',nonzero(r,2),[r.pick(['sinh','cosh']),op('/',u,op('+',2,op('^',u,2)))]);
  }
}

// Sustituye una variable por un número y simplifica las operaciones enteras.
export function substitute(tree,variable,value){
  if(tree===variable) return value;
  if(!Array.isArray(tree)) return tree;
  const [name,a,b]=tree;
  return b===undefined?[name,substitute(a,variable,value)]:op(name,substitute(a,variable,value),substitute(b,variable,value));
}

export const finite=(value,limit=1e4)=>Number.isFinite(value)&&Math.abs(value)<limit;

// Comprueba que la función es finita y razonable en un intervalo de muestra.
export function tame(tree,scopeFor,points=[-1.2,-0.7,-0.3,0.2,0.6,1.1]){
  return points.every(p=>finite(evaluate(tree,scopeFor(p)),1e5));
}

const odd=new Set(['sin','tan','atan','sinh']), even=new Set(['cos','cosh']);
const coefficientOf=t=>Array.isArray(t)&&t[0]==='*'&&typeof t[1]==='number'?[t[1],t[2]]:typeof t==='number'?[t,1]:[1,t];
function scale(k,t){
  if(k===1) return t;
  const [c,rest]=coefficientOf(t), product=k*c;
  return Number.isSafeInteger(product)?op('*',product,rest):op('*',k,t);
}
// Simplificación algebraica conservadora: solo reescrituras exactas para que
// la notación se lea como en un libro (coeficientes agrupados, signos limpios).
export function simplify(tree){
  if(!Array.isArray(tree)) return tree;
  const [name,a0,b0]=tree;
  const a=simplify(a0), b=b0===undefined?undefined:simplify(b0);
  if(b===undefined){
    if(a===0&&['sin','tan','atan','sinh','sqrt','abs'].includes(name)) return 0;
    if(a===0&&['cos','cosh','exp'].includes(name)) return 1;
    const [c,rest]=coefficientOf(a);
    if(c<0&&rest!==1){
      const inner=scale(-1,a);
      if(odd.has(name)) return scale(-1,[name,inner]);
      if(even.has(name)) return [name,inner];
    }
    return [name,a];
  }
  switch(name){
    case '*': {
      const factors=[];
      const collect=t=>Array.isArray(t)&&t[0]==='*'?(collect(t[1]),collect(t[2])):factors.push(t);
      collect(a);collect(b);
      let k=1;
      const powers=new Map(), others=[];
      for(const f of factors){
        if(typeof f==='number'&&Number.isSafeInteger(k*f)) k*=f;
        else if(typeof f==='string'&&f.length===1) powers.set(f,(powers.get(f)??0)+1);
        else if(Array.isArray(f)&&f[0]==='^'&&typeof f[1]==='string'&&f[1].length===1&&Number.isInteger(f[2])) powers.set(f[1],(powers.get(f[1])??0)+f[2]);
        else others.push(f);
      }
      if(k===0) return 0;
      const denominators=[];
      for(let i=others.length-1;i>=0;i--) if(Array.isArray(others[i])&&others[i][0]==='/'&&others[i][1]===1) denominators.unshift(others.splice(i,1)[0][2]);
      if(denominators.length){
        const numerator=simplify(op('*',k,[...[...powers].map(([v,p])=>op('^',v,p)),...others].reduce((p,q)=>op('*',p,q),1)));
        return simplify(op('/',numerator,denominators.reduce((p,q)=>op('*',p,q))));
      }
      const parts=[...[...powers].sort(([x],[y])=>x<y?-1:1).map(([v,p])=>op('^',v,p)),...others];
      const rest=parts.length?parts.reduce((p,q)=>op('*',p,q)):1;
      return op('*',k,rest);
    }
    case '^': {
      if(Number.isInteger(b)&&b>0){
        const [c,rest]=coefficientOf(a);
        if(c!==1&&rest!==1&&Number.isSafeInteger(c**b)) return simplify(op('*',c**b,op('^',rest,b)));
        if(Array.isArray(a)&&a[0]==='^'&&Number.isInteger(a[2])) return op('^',a[1],a[2]*b);
      }
      return op('^',a,b);
    }
    case '-': {
      const [c,rest]=coefficientOf(b);
      if(c<0) return op('+',a,scale(-1,b));
      return op('-',a,b);
    }
    case '+': {
      const [c]=coefficientOf(b);
      if(c<0&&typeof b!=='number') return op('-',a,scale(-1,b));
      if(typeof b==='number'&&b<0) return op('-',a,-b);
      return op('+',a,b);
    }
    case '/': return JSON.stringify(a)===JSON.stringify(b)?1:op('/',a,b);
    default: return op(name,a,b);
  }
}
