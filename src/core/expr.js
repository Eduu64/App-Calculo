const functions = {sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,log:Math.log,sqrt:Math.sqrt,sinh:Math.sinh,cosh:Math.cosh,abs:Math.abs,atan:Math.atan};
const operators = {'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>a/b,'^':(a,b)=>a**b};
export const x = 'x';
export function op(name,a,b) {
  if (typeof a === 'number' && typeof b === 'number') {
    const value=operators[name](a,b);
    if (Number.isSafeInteger(value)) return value;
  }
  if ((name==='+' || name==='-') && b===0) return a;
  if (name==='+' && a===0) return b;
  if (name==='*' && (a===0 || b===0)) return 0;
  if (name==='*' && a===1) return b;
  if ((name==='*' || name==='/' || name==='^') && b===1) return a;
  if (name==='^' && b===0) return 1;
  return [name,a,b];
}
const add=(a,b)=>op('+',a,b), sub=(a,b)=>op('-',a,b), mul=(a,b)=>op('*',a,b), div=(a,b)=>op('/',a,b), pow=(a,b)=>op('^',a,b);
export function evaluate(tree,scope={}) {
  if (typeof tree==='number') return tree;
  if (typeof tree==='string') return tree==='pi'?Math.PI:tree==='e'?Math.E:(Object.hasOwn(scope,tree)?scope[tree]:NaN);
  const [name,a,b]=tree;
  return Object.hasOwn(operators,name)?operators[name](evaluate(a,scope),evaluate(b,scope)):functions[name](evaluate(a,scope));
}
export function derivative(tree,variable='x') {
  if (!Array.isArray(tree)) return Number(tree===variable);
  const [name,a,b]=tree, da=derivative(a,variable);
  switch(name) {
    case '+': return add(da,derivative(b,variable));
    case '-': return sub(da,derivative(b,variable));
    case '*': return add(mul(da,b),mul(a,derivative(b,variable)));
    case '/': return div(sub(mul(da,b),mul(a,derivative(b,variable))),pow(b,2));
    case '^': return typeof b==='number'?mul(mul(b,pow(a,b-1)),da):mul(tree,add(mul(derivative(b,variable),['log',a]),div(mul(b,da),a)));
    case 'sin': return mul(da,['cos',a]);
    case 'cos': return mul(mul(-1,da),['sin',a]);
    case 'tan': return div(da,pow(['cos',a],2));
    case 'exp': return mul(da,tree);
    case 'log': return div(da,a);
    case 'sqrt': return div(da,mul(2,tree));
    case 'sinh': return mul(da,['cosh',a]);
    case 'cosh': return mul(da,['sinh',a]);
    case 'abs': return div(mul(a,da),tree);
    case 'atan': return div(da,add(1,pow(a,2)));
    default: throw new Error('Operación desconocida');
  }
}
export function parse(input, variables=['x','C']) {
  if(input.length>1500) throw new Error('Expresión demasiado larga');
  const tokens=input.match(/\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|[A-Za-z]+|[^\s]/g)??[];
  let index=0;
  const precedence={'+':1,'-':1,'*':2,'/':2,'^':4};
  function read(minimum=0,depth=0) {
    if(depth>45) throw new Error('Demasiados niveles de agrupación');
    const token=tokens[index++];
    let result;
    if(token==='(' || Object.hasOwn(functions,token)) {
      if(token!=='(' && tokens[index++]!=='(') throw new Error('Faltan paréntesis');
      result=read(0,depth+1);
      if(tokens[index++]!==')') throw new Error('Falta un paréntesis de cierre');
      if(token!=='(') result=[token,result];
    } else if(token==='-' || token==='+') {
      const argument=read(3,depth+1);
      result=token==='-'?mul(-1,argument):argument;
    } else if(token && /^[\d.]/.test(token) && Number.isFinite(Number(token))) result=Number(token);
    else if(variables.includes(token) || token==='pi' || token==='e') result=token;
    else throw new Error('Símbolo desconocido o expresión incompleta');
    while(Object.hasOwn(precedence,tokens[index]) && precedence[tokens[index]]>=minimum) {
      const operator=tokens[index++];
      result=[operator,result,read(precedence[operator]+Number(operator!=='^'),depth+1)];
    }
    return result;
  }
  const result=read();
  if(index!==tokens.length) throw new Error('Usa * para multiplicar');
  return result;
}
export function notation(tree) {
  if (!Array.isArray(tree)) return String(tree);
  const [name,a,b]=tree;
  return Object.hasOwn(operators,name)?'('+notation(a)+name+notation(b)+')':name+'('+notation(a)+')';
}
const named={sin:'\\sin',cos:'\\cos',tan:'\\tan',log:'\\log',sinh:'\\sinh',cosh:'\\cosh',atan:'\\arctan'};
const wrap=s=>'\\left('+s+'\\right)';
const isSum=t=>Array.isArray(t)&&(t[0]==='+'||t[0]==='-');
// Notación legible: solo añade paréntesis cuando la precedencia lo exige.
export function latex(tree) {
  if (typeof tree==='number') return Number.isInteger(tree)?String(tree):String(tree).replace('.','{,}');
  if (!Array.isArray(tree)) return tree==='pi'?'\\pi':String(tree);
  const [name,a,b]=tree;
  switch(name){
    case '+': {
      const right=latex(b);
      return latex(a)+(right.startsWith('-')?'':'+')+right;
    }
    case '-': return latex(a)+'-'+term(b);
    case '*': {
      if(a===-1) return '-'+term(b);
      const left=isSum(a)?wrap(latex(a)):latex(a), right=term(b);
      const juxtapose=typeof a==='number'&&typeof b!=='number'&&!/^\d/.test(right);
      return left+(juxtapose?'':'\\cdot ')+right;
    }
    case '/': return '\\frac{'+latex(a)+'}{'+latex(b)+'}';
    case '^': return (!Array.isArray(a)&&!(typeof a==='number'&&a<0)?latex(a):wrap(latex(a)))+'^{'+latex(b)+'}';
    case 'sqrt': return '\\sqrt{'+latex(a)+'}';
    case 'exp': return 'e^{'+latex(a)+'}';
    case 'abs': return '\\left|'+latex(a)+'\\right|';
    default: return (named[name]??'\\operatorname{'+name+'}')+wrap(latex(a));
  }
}
function term(t){
  const text=latex(t);
  return isSum(t)||text.startsWith('-')?wrap(text):text;
}
export function expression(rng,level,depth=level,variable=x) {
  if(!depth) return rng.pick([variable,variable,rng.int(1,4)]);
  const a=expression(rng,level,depth-1,variable);
  const linear=add(mul(rng.int(1,3),variable),rng.int(-2,2));
  switch(rng.pick(['add','multiply','power','sin','cos',...(level>1?['divide','log','sqrt','exp']:[]),...(level>3?['atan','sinh','cosh']:[])])) {
    case 'add': return add(a,linear);
    case 'multiply': return mul(a,linear);
    case 'power': return pow(a,2);
    case 'divide': return div(a,add(1,pow(linear,2)));
    case 'log': return ['log',add(1,pow(a,2))];
    case 'sqrt': return ['sqrt',add(1,pow(a,2))];
    case 'exp': return ['exp',div(a,add(1,pow(a,2)))];
    default: {
      const name=rng.pick(level>3?['sin','cos','sinh','cosh','atan']:['sin','cos']);
      return [name,['sin',a]];
    }
  }
}

// Sintaxis de entrada con los paréntesis mínimos (inversa de parse).
const rank={'+':1,'-':1,'*':2,'/':2,'^':4};
export function plain(tree,parent=0){
  if(typeof tree==='number'){
    const text=Number.isInteger(tree)?String(tree):String(+tree.toPrecision(12));
    return tree<0&&parent>0?'('+text+')':text;
  }
  if(!Array.isArray(tree)) return String(tree);
  const [name,a,b]=tree;
  if(!Object.hasOwn(rank,name)) return name+'('+plain(a)+')';
  if(name==='*'&&a===-1) {
    const text='-'+plain(b,3);
    return parent>1?'('+text+')':text;
  }
  const p=rank[name];
  const left=plain(a,name==='^'?p+1:p), right=plain(b,name==='^'?p:p+0.5);
  const text=left+name+right;
  return p<parent?'('+text+')':text;
}
