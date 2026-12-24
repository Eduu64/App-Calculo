// Generadores de preguntas con números nuevos (portados del temario CIPET).
// Cada uno devuelve {q, o: [correcta, tres errores habituales], s}. Si un error coincide
// con la correcta o con otro, se sacan números nuevos: no se inventan opciones.
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const nz=(a,b)=>{let x;do x=R(a,b);while(!x);return x;};
const fmt=(x,d=2)=>{const r=Number(x.toFixed(d));return String(Object.is(r,-0)?0:r).replace('.','{,}');};
const mcd=(a,b)=>b?mcd(b,a%b):Math.abs(a);
const frac=(a,b)=>{const g=mcd(a,b)*(b<0?-1:1);a/=g;b/=g;return b===1?String(a):`${a<0?'-':''}\\frac{${Math.abs(a)}}{${b}}`;};
const par=x=>x<0?`(${x})`:String(x);
// Suma de términos [coeficiente, texto] sin 1x, +- ni sumandos nulos.
const suma=ts=>ts.filter(t=>t[0]).map(([c,x],i)=>(c<0?'-':i?'+':'')+(x?(Math.abs(c)===1?'':Math.abs(c))+x:Math.abs(c))).join('')||'0';
const por=(k,x)=>(k===1?'':k===-1?'-':k)+x;
// Correcta y errores en LaTeX; null si no quedan tres errores distintos.
function op(ok,errores,unidad=''){
 const o=[...new Set([ok,...errores.filter(x=>x!==null)].map(String))].slice(0,4).map(x=>`$${x}$${unidad?' '+unidad:''}`);
 return o.length===4?o:null;
}
const num=(ok,errores,d,unidad)=>Math.abs(ok)<10**-d?null:op(fmt(ok,d),errores.filter(x=>Number.isFinite(x)&&Math.abs(x-ok)>.02*Math.abs(ok)).map(x=>fmt(x,d)),unidad);
const rad=g=>g*Math.PI/180;
const exp=r=>r===0?'':`e^{${por(r,'x')}}`;
const conC=(c,r)=>`${c}${exp(r)}`;

const BASE=[
 ['m1',()=>{const [a,b,c,d]=[nz(-3,5),nz(-3,5),nz(-3,5),nz(-3,5)],D=a*d-b*c;
  return {q:`Calcula $\\det\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}$`,o:op(D,[a*d+b*c,-D,a*c-b*d,a*b-c*d]),s:`$ad-bc=${a}\\cdot${par(d)}-${par(b)}\\cdot${par(c)}=${D}$`};}],
 ['m1',()=>{const n=pick([2,3,4]),k=R(2,3),d=nz(-4,5),c=k**n*d;
  return {q:`Si $A$ es de orden $${n}$ y $\\det A=${d}$, entonces $\\det(${k}A)$ vale:`,o:op(c,[k*d,k*n*d,n**k*d,k**(n-1)*d,d]),s:`Cada fila aporta un factor $${k}$: $\\det(kA)=k^n\\det A=${k}^${n}\\cdot${par(d)}=${c}$.`};}],
 ['m9',()=>{const r1=R(-4,4),r2=R(-4,4);if(r1===r2)return {o:null};const b=-(r1+r2),c=r1*r2,g=(x,y)=>`y=${conC('C_1',x)}+${conC('C_2',y)}`;
  return {q:`La solución general de $${suma([[1,"y''"],[b,"y'"],[c,'y']])}=0$ es:`,
   o:r1+r2===0?op(g(r1,r2),[`y=C_1\\cos ${por(Math.abs(r1),'x')}+C_2\\sin ${por(Math.abs(r1),'x')}`,`y=(C_1+C_2x)${exp(r1)}`,`y=C_1+${conC('C_2',r1)}`]):op(g(r1,r2),[g(-r1,-r2),`y=(C_1+C_2x)${exp(r1||r2)}`,r1&&r2?g(r1+r2,r1*r2):`y=C_1x+${conC('C_2',r1||r2)}`]),
   s:`Característica: $${suma([[1,'r^2'],[b,'r'],[c]])}=0$, con raíces $r=${r1}$ y $r=${r2}$. Son reales y distintas: a cada una le corresponde $e^{rx}$.`};}],
 ['m9',()=>{const a=R(1,4),b=R(1,5),ax=por(a,'x'),bx=por(b,'x');
  return {q:`La solución general de $y''+${2*a}y'+${a*a+b*b}y=0$ es:`,o:a===b?null:op(`e^{-${ax}}(C_1\\cos ${bx}+C_2\\sin ${bx})`,[`e^{${ax}}(C_1\\cos ${bx}+C_2\\sin ${bx})`,`e^{-${bx}}(C_1\\cos ${ax}+C_2\\sin ${ax})`,`C_1e^{-${ax}}+C_2e^{-${bx}}`]),
   s:`$r=\\frac{-${2*a}\\pm\\sqrt{${4*a*a}-${4*(a*a+b*b)}}}{2}=-${a}\\pm ${por(b,'i')}$. La parte real va a la exponencial y la imaginaria, al seno y al coseno.`};}],
 ['m5',()=>{const n=R(2,6),m=n+1,p=`\\frac{x^{${m}}}{${m}}\\ln x`;
  return {q:`$\\displaystyle\\int x^{${n}}\\ln x\\,dx=$`,o:op(`${p}-\\frac{x^{${m}}}{${m*m}}+C`,[`${p}+\\frac{x^{${m}}}{${m*m}}+C`,`${p}-\\frac{x^{${m}}}{${m}}+C`,`${p}-\\frac{x^{${n}}}{${n}}+C`]),
   s:`Por partes con $u=\\ln x$, $dv=x^{${n}}dx$. Queda $${p}-\\frac{1}{${m}}\\int x^{${n}}dx$.`};}],
 ['m5',()=>{const a=R(1,4),b=a+R(1,4),N=b**3-a**3;
  return {q:`$\\displaystyle\\int_{${a}}^{${b}}x^2\\,dx=$`,o:op(frac(N,3),[N,frac(N,2),b*b-a*a,frac(b**3+a**3,3)]),s:`$\\left[\\frac{x^3}{3}\\right]_{${a}}^{${b}}=\\frac{${b**3}-${a**3}}{3}=${frac(N,3)}$`};}],
 ['m4',()=>{const n=pick([4,6,8,10,12]),m=2**(n/2),k=(n/2)%4,v=j=>[`${m}`,`${m}i`,`-${m}`,`-${m}i`][j%4];
  return {q:`$(1+i)^{${n}}=$`,o:op(v(k),[v(k+2),v(k+1),k%2?`1+i`:'2',v(k+3)]),
   s:`$(1+i)^2=2i$, luego $(1+i)^{${n}}=(2i)^{${n/2}}=${m}\\,i^{${n/2}}=${v(k)}$.`};}],
 ['m11',()=>{const k=R(2,6),f=pick(['sin','cos','exp','pot']),L=x=>`$\\mathcal L\\{${x}\\}=$`,q2=k*k;
  if(f==='sin')return {q:L(`\\sin ${k}t`),o:op(`\\frac{${k}}{s^2+${q2}}`,[`\\frac{s}{s^2+${q2}}`,`\\frac{${k}}{s^2-${q2}}`,`\\frac{1}{s^2+${q2}}`]),s:`$\\mathcal L\\{\\sin bt\\}=\\frac{b}{s^2+b^2}$ con $b=${k}$.`};
  if(f==='cos')return {q:L(`\\cos ${k}t`),o:op(`\\frac{s}{s^2+${q2}}`,[`\\frac{${k}}{s^2+${q2}}`,`\\frac{s}{s^2-${q2}}`,`\\frac{s}{s^2+${k}}`]),s:`$\\mathcal L\\{\\cos bt\\}=\\frac{s}{s^2+b^2}$ con $b=${k}$.`};
  if(f==='exp')return {q:L(`e^{-${k}t}`),o:op(`\\frac{1}{s+${k}}`,[`\\frac{1}{s-${k}}`,`\\frac{${k}}{s+${k}}`,`\\frac{1}{s^2+${q2}}`]),s:`$\\mathcal L\\{e^{at}\\}=\\frac{1}{s-a}$ con $a=-${k}$.`};
  const n=R(2,5),F=[1,1,2,6,24,120][n];return {q:L(`t^{${n}}`),o:op(`\\frac{${F}}{s^{${n+1}}}`,[`\\frac{${F}}{s^{${n}}}`,`\\frac{1}{s^{${n+1}}}`,`\\frac{${F*(n+1)}}{s^{${n+1}}}`]),s:`$\\mathcal L\\{t^n\\}=\\frac{n!}{s^{n+1}}$ con $${n}!=${F}$.`};}],
 ['m12',()=>{const n=R(2,4),h=R(1,3),b=2*h,S=4*h**n+b**n;
  return {q:`La regla de Simpson con dos subintervalos para $\\int_0^{${b}}x^${n}\\,dx$ da:`,o:op(frac(h*S,3),[frac(h*(2*h**n+b**n),2),frac(h*S,6),frac(h*S,2),h*S]),
   s:`$h=${h}$: $\\frac{h}{3}\\left[f(0)+4f(${h})+f(${b})\\right]=\\frac{${h}}{3}\\left(0+${4*h**n}+${b**n}\\right)=${frac(h*S,3)}$. ${n<4?'Es el valor exacto, porque el grado no pasa de 3.':'No es exacto: el grado es mayor que 3.'}`};}],
 ['f-cin',()=>{const v=pick([10,15,20,25,30,40]),th=pick([15,30,45,60,75]),k=v*v/9.8;
  return {q:`Un proyectil sale con $v_0=${v}$ m/s y $\\theta=${th}^\\circ$ ($g=9{,}8$ m/s²). ¿Cuál es su alcance horizontal? Redondea a un decimal.`,o:num(k*Math.sin(rad(2*th)),[k*Math.sin(rad(2*th))/2,k*Math.sin(rad(th)),k*Math.sin(rad(th))**2/2,k*Math.sin(rad(2*th))*2],1,'m'),s:`$R=\\frac{v_0^2\\sin2\\theta}{g}=\\frac{${v*v}\\cdot\\sin${2*th}^\\circ}{9{,}8}=${fmt(k*Math.sin(rad(2*th)),1)}$ m.`};}],
 ['f-din',()=>{const th=pick([20,30,37,45]),mu=pick([.1,.2,.25,.3]),s=Math.sin(rad(th)),c=Math.cos(rad(th)),a=9.8*(s-mu*c);
  return {q:`Un bloque baja por un plano inclinado $${th}^\\circ$ con $\\mu=${fmt(mu)}$ ($g=9{,}8$ m/s²). ¿Cuál es su aceleración? Redondea a dos decimales.`,o:num(a,[9.8*s,9.8*(s+mu*c),9.8*(c-mu*s),9.8*(s-mu)],2,'m/s²'),s:`$a=g(\\sin\\theta-\\mu\\cos\\theta)=9{,}8\\,(\\sin${th}^\\circ-${fmt(mu)}\\cos${th}^\\circ)=${fmt(a)}$ m/s².`};}],
 ['f-te',()=>{const h=R(2,20),v=Math.sqrt(19.6*h);
  return {q:`Un cuerpo cae desde $${h}$ m sin rozamiento ($g=9{,}8$ m/s²). ¿Con qué velocidad llega al suelo? Redondea a un decimal.`,o:num(v,[Math.sqrt(9.8*h),19.6*h,2*v,9.8*h],1,'m/s'),s:`$v=\\sqrt{2gh}=\\sqrt{${fmt(19.6*h,1)}}=${fmt(v,1)}$ m/s.`};}],
 ['f-ond',()=>{const [m,k,t,u]=pick([[1,100,1,5],[2,50,2,5],[2,200,1,5],[.5,50,1,5],[1,25,2,5],[4,100,2,5],[.2,20,1,5],[.5,200,1,10],[1,4,1,1],[2,18,2,3]]),P=(a,b)=>{const g=mcd(a,b);return b/g===1?por(a/g,'\\pi'):`\\frac{${por(a/g,'\\pi')}}{${b/g}}`;};
  return {q:`¿Cuál es el periodo de una masa de $${fmt(m)}$ kg unida a un muelle de $k=${k}$ N/m?`,o:op(P(t,u),[P(4*u,t),frac(t,2*u),P(t,2*u),P(2*t,u)],'s'),s:`$T=2\\pi\\sqrt{\\frac{m}{k}}=2\\pi\\cdot${frac(t,2*u)}=${P(t,u)}$ s.`};}],
 ['f-ter',()=>{const Tc=pick([400,500,600,800,1000]),Tf=pick([200,250,300,350]),e=100*(1-Tf/Tc);
  return {q:`¿Cuál es el rendimiento de una máquina de Carnot entre $${Tc}$ K y $${Tf}$ K?`,o:num(e,[100*Tf/Tc,100*(Tc-Tf)/(Tc+Tf),100*(Tc/Tf-1),e/2].filter(x=>x<100),1,'%'),s:`$\\eta=1-\\frac{T_f}{T_c}=1-\\frac{${Tf}}{${Tc}}$, es decir, el $${fmt(e,1)}$ %.`};}],
 ['f-ele',()=>{const c=[R(1,6),R(1,6),R(1,6)],[x,y,z]=c,par_=x+y+z,N=x*y*z,D=x*y+y*z+x*z,ser=Math.random()<.5;
  return {q:`Tres condensadores de $${x}$, $${y}$ y $${z}\\,\\mu$F están en ${ser?'serie':'paralelo'}. ¿Cuál es la capacidad equivalente?`,o:ser?op(frac(N,D),[par_,frac(D,N),frac(par_,3)],'μF'):op(par_,[frac(N,D),frac(par_,3),frac(D,N)],'μF'),s:ser?`En serie se suman los inversos: $\\frac{1}{C}=\\frac{1}{${x}}+\\frac{1}{${y}}+\\frac{1}{${z}}=${frac(D,N)}$, luego $C=${frac(N,D)}\\,\\mu$F.`:`En paralelo se suman: $C=${x}+${y}+${z}=${par_}\\,\\mu$F.`};}],
 ['f-mag',()=>{const [a,b,h]=pick([[3,4,5],[4,3,5],[6,8,10],[8,6,10],[5,12,13],[8,15,17]]),R_=10*a,XC=10*R(1,12),XL=XC+10*b,Z=10*h;
  return {q:`Un circuito RLC en serie tiene $R=${R_}\\,\\Omega$, $X_L=${XL}\\,\\Omega$ y $X_C=${XC}\\,\\Omega$. ¿Cuál es su impedancia?`,o:num(Z,[R_+XL-XC,R_+XL+XC,XL-XC,Math.hypot(R_,XL+XC)],1,'Ω'),s:`$Z=\\sqrt{R^2+(X_L-X_C)^2}=\\sqrt{${R_**2}+${(XL-XC)**2}}=${Z}\\,\\Omega$.`};}],
 ['f-flu',()=>{const rs=pick([600,650,700,750,800,850,900]),rf=pick([1000,1025]),f=100*rs/rf;
  return {q:`Un cuerpo de $${rs}$ kg/m³ flota en un líquido de $${rf}$ kg/m³. ¿Qué porcentaje de su volumen está sumergido?${rf===1000?'':' Redondea a un decimal.'}`,o:num(f,[100-f,100*rs/(rs+rf),100*(rf-rs)/rs],1,'%'),s:`Fracción sumergida: $\\frac{\\rho_c}{\\rho_f}=\\frac{${rs}}{${rf}}$, es decir, el $${fmt(f,1)}$ %.`};}]
];
// Repite con otros números hasta tener cuatro opciones distintas.
const GEN=BASE.map(([tema,f])=>[tema,()=>{for(;;){const r=f();if(r.o)return r;}}]);
export {GEN,pick};
