import {close,quadrature,slope} from '../verifiers/index.js';
import {task} from './common.js';
import {parse,evaluate} from '../core/expr.js';

function primitive(prompt, integrand, answer, steps, distractors){
  const f=parse(answer);
  const value=x=>evaluate(f,{x,C:0});
  const check=()=>[0.19,0.48,0.92,1.1].every(x=>close(slope(value,x),integrand(x),2e-6));
  return task('primitive',prompt,parse(integrand.source),steps,check,{solution:answer,distractors,domain:[0.15,1.15]});
}

export function primitives(r,l,v){
  const a=r.int(2,l+3),b=r.int(1,l+4),p=r.int(2,l+2);
  if(v==='substitution'){
    const c=r.int(1,4), d=c+1;
    const u=`(x^${p}+${a}*x+${b})`, du=`(${p}*x^${p-1}+${a})`;
    const amplitude=r.int(2,l+3);
    const integrand=Object.assign(x=>amplitude*(p*x**(p-1)+a)*(x**p+a*x+b)**c,{source:`${amplitude}*${du}*${u}^${c}`});
    const answer=`(${amplitude}/${d})*${u}^${d}+C`;
    const factor=l>=3?`${amplitude*a}+${amplitude*p}x^{${p-1}}`:`${a}+${p}x^{${p-1}}`;
    return primitive(`\\int ${l>=3?'':amplitude}(${factor})(${b}+${a}x+x^{${p}})^{${c}}\\,dx`,integrand,answer,[`Toma u=x^${p}+${a}x+${b}.`,`Entonces du=(${p}x^${p-1}+${a})dx.`,`Integra ${amplitude}u^${c} y sustituye u.`],[`${amplitude}*${u}^${d}+C`,`(${amplitude}/${d})*${u}^${c}+C`,`(1/${d})*${u}^${d}+C`]);
  }
  if(v==='parts'){
    const sign=r.pick([-1,1]), rate=sign*a, n=Math.min(p,5);
    let falling=1;
    const terms=[];
    for(let j=0;j<=n;j++){
      if(j>0) falling*=n-j+1;
      terms.push(`((${(-1)**j*falling})/(${rate})^${j+1})*x^${n-j}`);
    }
    const e=`exp((${rate})*x)`, polynomial=terms.join('+'), answer=`${e}*(${polynomial})+C`;
    const integrand=Object.assign(x=>x**n*Math.exp(rate*x),{source:`x^${n}*${e}`});
    return primitive(`\\int x^{${n}}e^{${rate}x}\\,dx`,integrand,answer,[`Elige u=x^${n} y dv=e^(${rate}x) dx.`,`Cada integración por partes baja en uno el grado y aporta un factor 1/(${rate}).`,`Repite hasta el término constante: ${polynomial}.`],[`${e}*x^${n}/(${rate})+C`,`${e}*(${terms.map((t,i)=>i%2?`(-1)*(${t})`:t).join('+')})+C`,`${e}*(${terms.slice(0,-1).join('+')})+C`]);
  }
  if(v==='identity'){
    const frequency=p, u=`(${frequency}*x+${b})`;
    const integrand=Object.assign(x=>a*Math.sin(frequency*x+b)**2,{source:`${a}*sin(${u})^2`});
    return primitive(`\\int ${a}\\sin^2(${frequency}x+${b})\\,dx`,integrand,`(${a}/2)*x-(${a}/${4*frequency})*sin(2*${u})+C`,['Usa sen²(u)=(1−cos(2u))/2.','Integra la constante y el coseno de frecuencia doble.'],[`(${a}/2)*x+(${a}/${4*frequency})*sin(2*${u})+C`,`${a}*x-(${a}/${4*frequency})*sin(2*${u})+C`,`(${a}/2)*x-(${a}/${2*frequency})*sin(2*${u})+C`]);
  }
  const shift=r.int(1,4), u=`(x+${shift})`;
  const integrand=Object.assign(x=>b/Math.sqrt(a*a-(x+shift)**2),{source:`${b}/sqrt(${a*a}-${u}^2)`});
  const x0=-shift, answer=`${b}*atan(${u}/sqrt(${a*a}-${u}^2))+C`;
  return task('primitive',`\\int \\frac{${b}}{\\sqrt{${a*a}-(x+${shift})^2}}\\,dx\\quad |x+${shift}|<${a}`,parse(integrand.source),[`Toma x+${shift}=${a} sen(t) con t entre −π/2 y π/2.`,'Cancela el coseno del radical con el que aporta dx.','Vuelve a x usando el triángulo rectángulo, o escribe el resultado con arco seno.'],()=>[-0.6,0,0.6].every(t=>close(slope(x=>evaluate(parse(answer),{x,C:0}),x0+t*a),integrand(x0+t*a))),{solution:answer,domain:[x0-a*0.8,x0+a*0.8],distractors:[`${b}*atan(${u}/${a})+C`,`${b}*atan(${u}/sqrt(${a*a}+${u}^2))+C`,`(${b}/${a})*atan(${u}/sqrt(${a*a}-${u}^2))+C`]});
}

export function definiteFamilies(r,l,v){
  const a=r.int(2,l+5), b=r.int(1,a-1), k=r.int(1,l+2);
  if(v==='weierstrass'){
    const value=2*k/Math.sqrt(a*a-b*b)*Math.atan(Math.sqrt((a-b)/(a+b)));
    return task('number',`\\int_0^{\\pi/2}\\frac{${k}}{${a}+${b}\\cos x}\\,dx`,value,['Toma t=tan(x/2); los nuevos límites son 0 y 1.',`Sustituye cos(x)=(1−t²)/(1+t²) y dx=2dt/(1+t²). Queda 2·${k}/(${a+b}+${a-b}t²).`,'Usa la primitiva con arcotangente y evalúa en ambos límites.'],()=>close(quadrature(x=>k/(a+b*Math.cos(x)),0,Math.PI/2),value),
      {solution:`(2*${k}/sqrt(${a*a-b*b}))*atan(sqrt((${a-b})/(${a+b})))`,distractors:[String(value/2),String(value*2),String(2*k/Math.sqrt(a*a-b*b)*Math.atan(Math.sqrt((a+b)/(a-b))))]});
  }
  if(v==='endpoint'){
    const q=r.int(2,l+4), value=k*q/(q-1);
    return task('number',`\\int_0^1 \\frac{${k}}{\\sqrt[${q}]{x}}\\,dx`,value,[`El exponente de x es −1/${q}, mayor que −1.`,`Evalúa la potencia x^(${q-1}/${q}) entre ε y 1 y toma ε→0.`],()=>close(quadrature(t=>k*q*t**(q-2),0,1),value),{solution:`${k*q}/${q-1}`,distractors:[String(k/(q-1)),String(k*q),String(-value)]});
  }
  if(v==='gamma'){
    const n=r.int(1,l+2);
    const factorial=Array.from({length:n},(_,i)=>i+1).reduce((p,f)=>p*f,1);
    const value=k*factorial/a**(n+1);
    return task('number',`\\int_0^\\infty ${k}x^{${n}}e^{-${a}x}\\,dx`,value,[`Integra por partes con u=x^${n} y el factor exponencial como dv.`,`Los términos de frontera se anulan. Repite hasta la integral de e^(−${a}x).`],()=>close(quadrature(x=>k*x**n*Math.exp(-a*x),0,35/a,2048),value,2e-6),{solution:`${k*factorial}/${a**(n+1)}`,distractors:[String(value*a),String(value/a),String(value*(n+1))]});
  }
  const degree=r.int(l+1,l+4), bound=r.int(1,3);
  const even=degree%2===0?2*k*bound**(degree+1)/(degree+1):0;
  const value=even+2*b*bound**3/3;
  const f=x=>k*x**degree+b*x*x+a*Math.sin(x);
  return task('number',`\\int_{-${bound}}^{${bound}} ( ${k}x^{${degree}}+${b}x^2+${a}\\sin x )\\,dx`,value,['Clasifica los sumandos por paridad. Las partes impares se cancelan.',`Integra los términos pares de 0 a ${bound} y multiplica por dos.`],()=>close(quadrature(f,-bound,bound,1024),value,2e-6));
}

export function spatial(r,l,v){
  const radius=r.int(1,l+3), height=r.int(1,l+3), n=r.int(1,l+2), k=r.int(1,l+2);
  if(v==='cylindrical'){
    const value=2*Math.PI*k*radius**(2*n+2)/(2*n+2)*height**2/2;
    return task('number',`\\iiint_{x^2+y^2\\le${radius**2},\\ 0\\le z\\le${height}}${k}z(x^2+y^2)^{${n}}\\,dV`,value,['En cilíndricas el integrando con jacobiano es k·z·r^(2n+1).','Separa las integrales de radio, altura y ángulo.'],()=>close(quadrature(t=>k*t**(2*n+1),0,radius,2048)*quadrature(z=>z,0,height)*2*Math.PI,value),{solution:`(${k}*${radius}^${2*n+2}*${height}^2*pi)/${2*n+2}`});
  }
  const value=2*Math.PI*k*radius**(2*n+3)/(2*n+3);
  return task('number',`\\iiint_{x^2+y^2+z^2\\le${radius**2},\\ z\\ge0}${k}(x^2+y^2+z^2)^{${n}}\\,dV`,value,['Pasa a esféricas. El ángulo polar va de 0 a π/2.','El jacobiano es ρ²sen(φ); integra el ángulo polar, el azimut y después el radio.'],()=>close(quadrature(t=>k*t**(2*n+2),0,radius,2048)*quadrature(Math.sin,0,Math.PI/2)*2*Math.PI,value),{solution:`(2*${k}*${radius}^${2*n+3}*pi)/${2*n+3}`});
}

export function geometricIntegral(r,l,v){
  const a=r.int(1,l+3), b=r.int(1,l+3), p=r.int(1,l+3);
  if(v==='arclength'){
    const length=Math.hypot(a,b), value=length*a**p/(p+1);
    return task('number',`\\int_C x^{${p}}\\,ds,\\quad C:\\,r(t)=(${a}t,${b}t),\\ 0\\le t\\le1`,value,[`Para la parametrización dada, |r′(t)|=√(${a*a+b*b}).`,`Sustituye x=${a}t y multiplica por la rapidez antes de integrar.`],()=>close(quadrature(t=>(a*t)**p*length,0,1),value),{solution:`sqrt(${a*a+b*b})*${a}^${p}/${p+1}`,distractors:[String(value/length),String(value*length),String(value*(p+1))]});
  }
  const end=Math.sqrt(1+4*a*a*b*b);
  const value=Math.PI*p*(end**3-1)/(6*a*a);
  return task('number',`\\iint_S ${p}\\,dS,\\quad S:\\ z=${a}(x^2+y^2),\\ x^2+y^2\\le${b*b}`,value,[`Para la gráfica z=f(x,y), dS=√(1+fₓ²+fᵧ²)dA.`,`En polares queda r√(1+4·${a*a}r²). Sustituye u=1+4·${a*a}r².`,`Integra para 0≤r≤${b} y multiplica por 2π y por ${p}.`],()=>close(2*Math.PI*p*quadrature(t=>t*Math.hypot(1,2*a*t),0,b,1024),value),{distractors:[String(Math.PI*b*b*p),String(value/2),String(value*2)]});
}
