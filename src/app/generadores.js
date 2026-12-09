// Generadores de preguntas con números nuevos (portados del temario CIPET).
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=(x,d=2)=>{const r=Number(x.toFixed(d));return String(r).replace('.','{,}');};
const fmtT=(x,d=1)=>String(Number(x.toFixed(d))).replace('.',',');
function uniq(c,ds){const out=[c];for(const d of ds){if(!out.includes(d)&&out.length<4)out.push(d);}let k=2;while(out.length<4){const v=c.replace(/\$$/,"\\cdot"+k+"$");if(!out.includes(v))out.push(v);k++;}return out;}
function numOpts(c,d,unit=''){ // c correcta, d decimales
 const cands=[c*2,c/2,c*1.5,c*0.75,c+(c===0?1:Math.abs(c)*0.3),-c,c*4];
 const s=v=>'$'+fmt(v,d)+'$'+(unit?' '+unit:'');const cs=s(c);const out=[cs];
 for(const v of cands){const t=s(v);if(!out.includes(t)&&out.length<4)out.push(t);} return out;}
const GEN=[
 ['m1',()=>{const a=[R(-3,4),R(-3,4),R(-3,4),R(-3,4)];const d=a[0]*a[3]-a[1]*a[2];
  return {q:`Calcula $\\det\\begin{pmatrix}${a[0]}&${a[1]}\\\\${a[2]}&${a[3]}\\end{pmatrix}$`,o:uniq(`$${d}$`,[`$${a[0]*a[3]+a[1]*a[2]}$`,`$${-d}$`,`$${d+1}$`,`$${a[0]+a[3]}$`]),s:`$ad-bc=${a[0]}\\cdot${a[3]}-(${a[1]})\\cdot(${a[2]})=${d}$`}}],
 ['m1',()=>{const n=pick([2,3,4]),k=R(2,3),d=R(-4,5)||2;const c=Math.pow(k,n)*d;
  return {q:`Si $A$ es de orden $${n}$ y $\\det A=${d}$, entonces $\\det(${k}A)$ vale:`,o:uniq(`$${c}$`,[`$${k*d}$`,`$${k*n*d}$`,`$${Math.pow(n,k)*d}$`]),s:`$\\det(kA)=k^n\\det A=${k}^${n}\\cdot(${d})=${c}$.`}}],
 ['m9',()=>{let r1=R(-4,4),r2=R(-4,4);if(r1===r2)r2=r1+1;const b=-(r1+r2),c=r1*r2;const sg=v=>v===0?'':(v>0?'+'+v:''+v);
  const e=r=>r===0?'1':`e^{${r===1?'':r===-1?'-':r}x}`;
  return {q:`La solución general de $y''${sg(b)===''?'':sg(b)+"y'"}${sg(c)===''?'':sg(c)+'y'}=0$ es:`,
   o:uniq(`$y=C_1${e(r1)}+C_2${e(r2)}$`,[`$y=C_1${e(-r1)}+C_2${e(-r2)}$`,`$y=(C_1+C_2x)${e(r1)}$`,`$y=C_1\\cos ${Math.abs(r1)||1}x+C_2\\sin ${Math.abs(r2)||1}x$`]),
   s:`Característica: $r^2${sg(b)}r${sg(c)}=0\\Rightarrow r=${r1},\\ ${r2}$ (suma $${-b}$, producto $${c}$). Raíces reales distintas: $e^{rx}$.`}}],
 ['m9',()=>{const a=R(1,4),b=R(1,5);
  return {q:`La solución general de $y''+${2*a}y'+${a*a+b*b}y=0$ es:`,o:uniq(`$e^{-${a}x}(C_1\\cos ${b}x+C_2\\sin ${b}x)$`,[`$e^{${a}x}(C_1\\cos ${b}x+C_2\\sin ${b}x)$`,`$e^{-${b}x}(C_1\\cos ${a}x+C_2\\sin ${a}x)$`,`$C_1e^{-${a}x}+C_2e^{-${b}x}$`]),
   s:`$r=\\frac{-${2*a}\\pm\\sqrt{${4*a*a}-${4*(a*a+b*b)}}}{2}=-${a}\\pm ${b}i$. Parte real a la exponencial, imaginaria al seno/coseno.`}}],
 ['m5',()=>{const n=R(2,6);const c=`\\frac{x^{${n+1}}}{${n+1}}\\ln x-\\frac{x^{${n+1}}}{${(n+1)*(n+1)}}+C`;
  return {q:`$\\displaystyle\\int x^{${n}}\\ln x\\,dx=$`,o:uniq(`$${c}$`,[`$\\frac{x^{${n+1}}}{${n+1}}\\ln x+\\frac{x^{${n+1}}}{${(n+1)*(n+1)}}+C$`,`$${n}x^{${n-1}}\\ln x+C$`,`$\\frac{x^{${n+1}}}{${n+1}}\\ln x-\\frac{x^{${n}}}{${n}}+C$`]),
   s:`Partes (ALPES: el logaritmo es $u$): $u=\\ln x$, $dv=x^{${n}}dx$. Queda $\\frac{x^{${n+1}}}{${n+1}}\\ln x-\\frac1{${n+1}}\\int x^{${n}}dx$.`}}],
 ['m5',()=>{const a=R(1,4),b=a+R(1,4);const A=(b*b*b-a*a*a)/3;const num=b*b*b-a*a*a;
  return {q:`$\\displaystyle\\int_{${a}}^{${b}}x^2\\,dx=$`,o:uniq(`$\\frac{${num}}{3}$`,[`$${b*b-a*a}$`,`$\\frac{${num}}{2}$`,`$${num}$`]),s:`$\\left[\\frac{x^3}{3}\\right]_{${a}}^{${b}}=\\frac{${b*b*b}-${a*a*a}}{3}=\\frac{${num}}{3}$`}}],
 ['m4',()=>{const n=pick([4,6,8,10,12]);const m=Math.pow(2,n/2);const k=(n/2)%4;const val=[`${m}`,`${m}i`,`-${m}`,`-${m}i`][k];
  return {q:`$(1+i)^{${n}}=$`,o:uniq(`$${val}$`,[`$${[`${m}`,`${m}i`,`-${m}`,`-${m}i`][(k+1)%4]}$`,`$${[`${m}`,`${m}i`,`-${m}`,`-${m}i`][(k+2)%4]}$`,`$${2*m}$`]),
   s:`$(1+i)^2=2i\\Rightarrow(1+i)^{${n}}=(2i)^{${n/2}}=${m}\\,i^{${n/2}}=${val}$.`}}],
 ['m11',()=>{const k=R(1,6),f=pick(['sin','cos','exp','pot']);
  if(f==='sin')return {q:`$\\mathcal L\\{\\sin ${k}t\\}=$`,o:[`$\\frac{${k}}{s^2+${k*k}}$`,`$\\frac{s}{s^2+${k*k}}$`,`$\\frac{${k}}{s^2-${k*k}}$`,`$\\frac{1}{s-${k}}$`],s:'$\\mathcal L\\{\\sin bt\\}=\\frac{b}{s^2+b^2}$'};
  if(f==='cos')return {q:`$\\mathcal L\\{\\cos ${k}t\\}=$`,o:[`$\\frac{s}{s^2+${k*k}}$`,`$\\frac{${k}}{s^2+${k*k}}$`,`$\\frac{s}{s^2-${k*k}}$`,`$\\frac{1}{s+${k}}$`],s:'$\\mathcal L\\{\\cos bt\\}=\\frac{s}{s^2+b^2}$'};
  if(f==='exp')return {q:`$\\mathcal L\\{e^{-${k}t}\\}=$`,o:[`$\\frac{1}{s+${k}}$`,`$\\frac{1}{s-${k}}$`,`$\\frac{${k}}{s^2+${k*k}}$`,`$\\frac{1}{s}$`],s:'$\\mathcal L\\{e^{at}\\}=\\frac1{s-a}$ con $a=-'+k+'$'};
  const n=R(2,5);const fac=[1,1,2,6,24,120][n];return {q:`$\\mathcal L\\{t^{${n}}\\}=$`,o:[`$\\frac{${fac}}{s^{${n+1}}}$`,`$\\frac{${fac}}{s^{${n}}}$`,`$\\frac{1}{s^{${n+1}}}$`,`$\\frac{${n}}{s^{${n+1}}}$`],s:'$\\mathcal L\\{t^n\\}=\\frac{n!}{s^{n+1}}$'};}],
 ['m12',()=>{const f=pick([['x^2',x=>x*x],['x^3',x=>x*x*x],['\\sqrt{x}',Math.sqrt]]);const a=0,b=R(1,3)*2;const h=(b-a)/2;const S=h/3*(f[1](a)+4*f[1]((a+b)/2)+f[1](b));
  return {q:`Simpson con $n=2$ para $\\int_0^{${b}}${f[0]}\\,dx$ da:`,o:numOpts(S,3),s:`$h=${fmt(h)}$, $\\frac h3[f(0)+4f(${fmt((a+b)/2)})+f(${b})]=${fmt(S,3)}$. (Exacto para polinomios de grado ≤ 3.)`}}],
 ['f-cin',()=>{const v=pick([10,15,20,25,30,40]),th=pick([15,30,45,60,75]);const g=9.8;const Rr=v*v*Math.sin(2*th*Math.PI/180)/g;
  return {q:`Proyectil con $v_0=${v}$ m/s y $\\theta=${th}^\\circ$ ($g=9{,}8$). Alcance horizontal:`,o:numOpts(Rr,1,'m'),s:`$R=\\frac{v_0^2\\sin2\\theta}{g}=\\frac{${v*v}\\sin${2*th}^\\circ}{9{,}8}=${fmt(Rr,1)}$ m.`}}],
 ['f-din',()=>{const th=pick([20,30,37,45]),mu=pick([0.1,0.2,0.25,0.3]);const a=9.8*(Math.sin(th*Math.PI/180)-mu*Math.cos(th*Math.PI/180));
  return {q:`Un bloque baja por un plano de $${th}^\\circ$ con $\\mu=${fmt(mu)}$ ($g=9{,}8$). Aceleración:`,o:numOpts(a,2,'m/s²'),s:`$a=g(\\sin\\theta-\\mu\\cos\\theta)=${fmt(a,2)}$ m/s².`}}],
 ['f-te',()=>{const h=R(2,20);const v=Math.sqrt(2*9.8*h);return {q:`Un cuerpo cae sin rozamiento desde $${h}$ m ($g=9{,}8$). Velocidad al llegar:`,o:numOpts(v,2,'m/s'),s:`$v=\\sqrt{2gh}=\\sqrt{${fmt(19.6*h,1)}}=${fmt(v,2)}$ m/s.`}}],
 ['f-ond',()=>{const m=pick([0.1,0.2,0.5,1,2]),k=pick([20,50,80,100,200]);const T=2*Math.PI*Math.sqrt(m/k);
  return {q:`Periodo de una masa de $${fmt(m)}$ kg en un muelle de $k=${k}$ N/m:`,o:numOpts(T,3,'s'),s:`$T=2\\pi\\sqrt{m/k}=${fmt(T,3)}$ s.`}}],
 ['f-ter',()=>{const Tc=pick([400,500,600,800,1000]),Tf=pick([250,273,300,350]);const e=(1-Tf/Tc)*100;
  return {q:`Rendimiento de Carnot entre $${Tc}$ K y $${Tf}$ K:`,o:numOpts(e,1,'%'),s:`$\\eta=1-\\frac{T_f}{T_c}=1-\\frac{${Tf}}{${Tc}}=${fmt(e,1)}\\,\\%$.`}}],
 ['f-ele',()=>{const c=[R(1,6),R(1,6),R(1,6)];const ser=1/(1/c[0]+1/c[1]+1/c[2]);const par=c[0]+c[1]+c[2];const isS=Math.random()<.5;
  return {q:`Tres condensadores de $${c[0]}$, $${c[1]}$ y $${c[2]}\\,\\mu$F en ${isS?'serie':'paralelo'}. Capacidad equivalente:`,o:uniq(`$${fmt(isS?ser:par)}\\,\\mu$F`,[`$${fmt(isS?par:ser)}\\,\\mu$F`,`$${fmt((isS?ser:par)*1.5)}\\,\\mu$F`,`$${fmt(par/3)}\\,\\mu$F`]),s:isS?'En serie se suman los inversos: $\\frac1C=\\sum\\frac1{C_i}$.':'En paralelo se suman: $C=\\sum C_i$.'}}],
 ['f-mag',()=>{const Rr=pick([30,40,60,80,100]),XL=R(5,30)*10,XC=R(1,25)*10;const Z=Math.hypot(Rr,XL-XC);
  return {q:`RLC serie: $R=${Rr}\\,\\Omega$, $X_L=${XL}\\,\\Omega$, $X_C=${XC}\\,\\Omega$. Impedancia:`,o:numOpts(Z,1,'Ω'),s:`$Z=\\sqrt{R^2+(X_L-X_C)^2}=\\sqrt{${Rr*Rr}+${(XL-XC)*(XL-XC)}}=${fmt(Z,1)}\\,\\Omega$.`}}],
 ['f-flu',()=>{const rs=pick([600,700,800,900,917]),rf=pick([1000,1025]);const f=rs/rf*100;
  return {q:`Un cuerpo de densidad $${rs}$ kg/m³ flota en un líquido de $${rf}$ kg/m³. Porcentaje sumergido:`,o:numOpts(f,1,'%'),s:`Fracción sumergida $=\\rho_c/\\rho_f=${fmt(f,1)}\\,\\%$.`}}]
];
export {GEN,pick};
