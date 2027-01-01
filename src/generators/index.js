import {quiz} from './options.js';
import {random} from '../core/rng.js';
import {matrices,structured} from './matrices.js';
import {calculus,limits,taylor} from './calculus.js';
import {integration,rational} from './integration.js';
import {primitives,definiteFamilies,spatial,geometricIntegral} from './integral-families.js';
import {series} from './series.js';
import {complex} from './complex.js';
import {differential,furtherODE} from './differential.js';
import {fourier} from './fourier.js';
import {vector,field} from './vector.js';
import {numerical} from './numerical.js';
import {structuralFamilies} from './structural.js';
import {novel,novelVariants} from './novel.js';
import {MARCA,NUEVAS,construir,esNuevo,familias} from './examen/index.js';
const topic=(name,generate,variants,weight=1)=>({name,generate,variants,weight});
// Rótulos de las familias actuales. Las claves no cambian: el progreso guardado depende de ellas.
const ROTULOS={
  0:{orthogonal:'Matriz ortogonal',rowoperations:'Operaciones por filas'},
  1:{eig:'Autovalores y autovectores',compatibility:'Compatibilidad con parámetro',parametervalue:'Parámetro con solución dada (examen)',invariantlines:'Rectas invariantes (examen)'},
  2:{lateral:'Límites laterales',indeterminate:'Indeterminación uno elevado a infinito'},
  3:{implicit:'Derivación implícita',logarithmic:'Derivación logarítmica'},
  4:{primitive:'Primitivas básicas',rational:'Fracciones simples',parts:'Integración por partes',radical:'Integrales con radicales',quadraticden:'Denominador sin raíces reales (examen)',arctansub:'Cambio con arcotangente (examen)'},
  5:{definite:'Regla de Barrow',improper:'Integral impropia',gamma:'Función gamma',averagevalue:'Valor medio',accumulation:'Teorema fundamental del cálculo',areatangents:'Área entre curva y tangentes (examen)',arealog:'Área con logaritmo (examen)',integralextrema:'Extremos de una función integral (examen)',revolution:'Volumen de revolución (examen)',hermite:'Cambio x = h·tan θ (examen)'},
  6:{double:'Integral doble',triple:'Integral triple',swaporder:'Cambio de orden',jacobian:'Cambio de variables y jacobiano',curvedregion:'Recinto entre rectas y parábolas (examen)'},
  7:{taylor:'Desarrollo de Taylor',hessian:'Puntos críticos'},
  8:{radius:'Radio e intervalo de convergencia',recurrence:'Límite de una recurrencia'},
  9:{modulus:'Módulo y lugares geométricos',quotient:'Cociente y ecuaciones'},
  10:{separable:'Variables separables',equilibrium:'Equilibrio y estabilidad',doubleroot:'Raíz doble con condiciones (examen)'},
  11:{system:'Sistema con autovalores complejos',triangular:'Sistema triangular'},
  12:{wave:'Ecuación de ondas',parseval:'Ortogonalidad y Parseval'},
  13:{conservative:'Campo conservativo y potencial'},
  14:{mixed:'Producto mixto y dependencia',distanceplane:'Distancias a planos',parallelogram:'Áreas con producto vectorial'},
  15:{interpolation:'Interpolación',bisection:'Bisección',truncation:'Extrapolación de Richardson'}
};
// Técnicas añadidas después: no existen en los códigos antiguos.
const AÑADIDAS={detexpression:'Determinante de un producto con potencias e inversas',vandermonde:'Determinante de Vandermonde',cayley:'Teorema de Cayley-Hamilton',rootdifference:'Diferencia de raíces en el infinito',continuity:'Parámetro para que sea continua',
  parametric:'Curva en paramétricas',optimize:'Optimización',shells:'Volumen al girar sobre OY',arclength:'Longitud de un arco',paraboloids:'Volumen entre paraboloides',planemin:'Mínimo sobre un plano',weighted:'Serie geométrica con factor n',exponential:'Serie de la exponencial',
  argument:'Argumento de una potencia',homogeneous:'Ecuación homogénea',exact:'Ecuación exacta',stability:'Clasificar el origen',fouriersum:'Sumas con series de Fourier',green:'Teorema de Green',skewlines:'Distancia entre rectas que se cruzan',tetrahedron:'Volumen de un tetraedro',trapezoid:'Regla de los trapecios',secant:'Método de la secante'};
export const topics=[
  topic('Matrices y determinantes',matrices,{det:'Determinante',inverse:'Inversa'},4),
  topic('Sistemas lineales y espectro',(r,l,v)=>v==='system'||v==='spectrum'?matrices(r,l,v):structured(r,l,v),{system:'Resolución de sistemas',rank:'Rango con parámetro',kernel:'Núcleo e imagen',eig:'Espectro real',jordan:'Forma de Jordan',exp:'Exponencial de matriz'},2),
  topic('Límites y asíntotas',limits,{limit:'Límite',asymptote:'Asíntota'}),
  topic('Derivadas',calculus,{derivative:'Reglas de derivación'}),
  topic('Integrales indefinidas',(r,l,v)=>v==='rational'?rational(r,l):v==='primitive'?calculus(r,l,v):primitives(r,l,v),{primitive:'Expresiones compuestas',rational:'Fracciones simples combinadas',substitution:'Cambio de variable',parts:'Integración por partes iterada',identity:'Identidades trigonométricas',radical:'Sustitución trigonométrica con radical'},4),
  topic('Integrales definidas e impropias', (r,l,v)=>v==='improper'?integration(r,l,v):v==='definite'?calculus(r,l,v):definiteFamilies(r,l,v),{definite:'Evaluación con primitiva',improper:'Impropia racional en el infinito',weierstrass:'Weierstrass',endpoint:'Singularidad en un extremo',gamma:'Cola exponencial',symmetry:'Simetría y paridad'},4),
  topic('Integrales dobles y triples',(r,l,v)=>v==='cylindrical'||v==='spherical'?spatial(r,l,v):integration(r,l,v),{double:'Región triangular',triple:'Región tetraédrica',polar:'Polares',cylindrical:'Cilíndricas',spherical:'Esféricas'},3),
  topic('Taylor, extremos y curvatura',taylor,{taylor:'Coeficiente de Taylor',lagrange:'Lagrange',curvature:'Curvatura'}),
  topic('Sucesiones y series',series,{convergence:'Convergencia',term:'Término general',geometric:'Geométrica',telescope:'Telescópica'}),
  topic('Números complejos',complex,{power:'Potencias',roots:'Raíces',polar:'Forma polar'}),
  topic('EDO escalares',(r,l,v)=>['bernoulli','second'].includes(v)?furtherODE(r,l,v):differential(r,l,v),{linear:'Lineal con dato inicial',euler:'Ecuación de Euler',bernoulli:'Bernoulli',second:'Lineal de segundo orden'}),
  topic('Sistemas de EDO',differential,{system:'Sistema con espectro complejo'}),
  topic('Fourier y EDP',fourier,{cosine:'Coeficiente coseno',sine:'Coeficiente seno',heat:'Ecuación del calor'}),
  topic('Cálculo vectorial',(r,l,v)=>v==='arclength'||v==='surface'?geometricIntegral(r,l,v):['gradient','curl','stokes'].includes(v)?field(r,l,v):vector(r,l,v),{divergence:'Divergencia',gradient:'Gradiente',curl:'Rotacional',line:'Circulación',arclength:'Integral escalar de línea',surface:'Integral escalar de superficie',flux:'Flujo',stokes:'Stokes'}),
  topic('Álgebra vectorial',vector,{mixed:'Producto mixto',moment:'Momento'}),
  topic('Métodos numéricos',numerical,{newton:'Newton',seidel:'Gauss–Seidel',interpolation:'Lagrange',simpson:'Simpson',euler:'Euler',rk4:'Runge–Kutta 4'}),
  topic('Ejercicios inéditos',novel,novelVariants,3)
].map((original, index) => {
  const rotulos = ROTULOS[index] ?? {};
  const families = structuralFamilies[index] ?? {};
  const variants = {...original.variants};
  for (const [key, {label}] of Object.entries(families)) variants[key] = label;
  Object.assign(variants, rotulos);
  for (const k of Object.keys(NUEVAS[index] ?? {})) variants[k] = AÑADIDAS[k];
  return {
    ...original,
    variants,
    generate: (rng, level, variant) => Object.hasOwn(families, variant)
      ? families[variant].generate(rng, level)
      : original.generate(rng, level, variant)
  };
});

export function trackFamily(seen, exercise, mixed) {
  if (mixed && topics.every((topic, index) => seen.get(index)?.size === Object.keys(topic.variants).length)) {
    seen.clear();
  }
  const {index, sub} = exercise;
  let used = seen.get(index);
  if (!used || used.size === Object.keys(topics[index].variants).length) {
    seen.set(index, used = new Set());
  }
  used.add(sub);
}

// Huella del enunciado completo: los nuevos separan la frase (`texto`) de la fórmula.
export const clave=e=>e.texto?e.texto+' '+e.prompt:e.prompt;

// Los ejercicios salen siempre de las familias tipo examen. Los generadores antiguos
// solo se usan para abrir códigos guardados sin la marca x2-.
export function generate(seed,level,topicIndex=null,variant=null,excluded=new Set(),replay=null,seen=null){
  const rng=random('v1:'+seed);
  const weighted=topics.flatMap((t,i)=>Array(t.weight).fill(i));
  const unfinished=weighted.filter(i=>seen?.get(i)?.size!==Object.keys(topics[i].variants).length);
  const index=topicIndex??rng.pick(unfinished.length?unfinished:weighted), topic=topics[index];
  if(!topic||!Number.isInteger(level)||level<1||level>5) throw new Error('Tema o nivel inválido');
  if(variant&&!Object.hasOwn(topic.variants,variant)) throw new Error('Subapartado inválido');
  const all=Object.keys(topic.variants);
  const used=seen?.get(index);
  const available=all.filter(key=>!used?.has(key));
  const nextCycle=used?.size===all.length&&all.length>1?all.filter(key=>key!==[...used].at(-1)):all;
  const sub=variant??rng.pick(available.length?available:nextCycle);
  let repeated=null;
  if(replay===null?Boolean(familias[index]?.[sub]):esNuevo(seed)){
    const marked=esNuevo(seed)?seed:MARCA+seed;
    for(let attempt=replay??0;attempt<(replay===null?60:replay+1);attempt++){
      const exercise=construir(marked,level,index,sub,attempt);
      if(!exercise) continue;
      if(replay!==null||!excluded.has(clave(exercise))) return exercise;
      repeated??=exercise;
    }
    if(repeated) return repeated;
    throw new Error('No se encontró un ejercicio válido con esta semilla');
  }
  for(let attempt=replay??0;attempt<(replay===null?60:replay+1);attempt++){
    const candidate=topic.generate(random(JSON.stringify(["v1",seed,level,index,sub,attempt])),level,sub);
    if(candidate.prompt.length>4600||candidate.solution.length>1500||!candidate.check()) continue;
    const alreadySeen=excluded.has(candidate.prompt);
    if(alreadySeen&&repeated) continue;
    delete candidate.check;
    const exercise={...candidate,seed,level,index,sub,code:[seed,level,index,sub,attempt].join(':')};
    const options=quiz(exercise);
    if(options){
      if(!alreadySeen)return {...exercise,options};
      repeated={...exercise,options};
    }
  }
  if(repeated&&replay===null)return repeated;
  throw new Error('No se encontró un ejercicio válido con esta semilla');
}

