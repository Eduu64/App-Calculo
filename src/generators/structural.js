import {pm, task} from './common.js';

const number = (prompt, answer, ...steps) => task('number', prompt, answer, steps, () => Number.isFinite(answer));
const array = (prompt, answer, ...steps) => task('array', prompt, answer, steps, () => answer.every(Number.isFinite));
const family = (label, generate) => ({label, generate});

export const structuralFamilies = [
  {
    rowoperations: family('Efecto de operaciones elementales', (r, l) => {
      const d = r.int(2, 2*l+5), k = r.int(2, l+3);
      return number(`\\det A=${d},\\quad R_1\\leftrightarrow R_2,\\quad R_2\\gets ${k}R_2,\\quad R_1\\gets R_1+2R_2.\\quad\\det B=?`, -k*d,
        'B se obtiene aplicando las tres operaciones en el orden indicado.', 'El intercambio cambia el signo, el escalado multiplica el determinante y sumar filas lo conserva.');
    }),
    orthogonal: family('Inversa de una matriz ortogonal', r => {
      const s = r.pick([-1, 1]);
      return array(`Q=${pm([[0,s,0],[-s,0,0],[0,0,1]])},\\quad (Q^{-1}_{12},Q^{-1}_{21},Q^{-1}_{33})=?`, [-s,s,1],
        'Las columnas son una base ortonormal.', 'Usa Q⁻¹ = Qᵀ y lee las tres entradas pedidas.');
    })
  },
  {
    compatibility: family('Compatibilidad de un sistema con parámetro', (r, l) => {
      const k = r.int(2, l+3), b = r.int(2, 2*l+4);
      return number(`\\begin{cases}x+2y=${b}\\\\ ${k}x+${2*k}y=t\\end{cases}\\qquad t_{\\mathrm{compatible}}=?`, k*b,
        'La segunda fila de coeficientes es un múltiplo de la primera.', 'Aplica ese mismo múltiplo al término independiente.');
    }),
    projection: family('Proyección por mínimos cuadrados', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+3);
      return number(`\\min_t\\left\\|${pm([a,b,1])}-t${pm([1,2,1])}\\right\\|_2^2\\qquad t_{\\min}=?`, (a+2*b+1)/6,
        'El residuo debe ser perpendicular al vector director.', 'Divide el producto escalar por el cuadrado de la norma del director.');
    })
  },
  {
    lateral: family('Límite lateral con valor absoluto', (r, l) => {
      const a = r.int(1, l+5), k = r.int(1, l+4), right = r.pick([true,false]);
      return number(`\\lim_{x\\to ${a}^{${right?'+':'-'}}}\\frac{${k}|x-${a}|}{x-${a}}=?`, right?k:-k,
        'Fija el signo de x−a en el lado de aproximación.', 'El cociente entre el valor absoluto y x−a vale 1 o −1.');
    }),
    indeterminate: family('Límite exponencial de tipo uno elevado a infinito', (r, l) => {
      const a = r.int(1, l+1), b = r.int(1, 2);
      return number(`\\lim_{n\\to\\infty}\\left(1+\\frac{${a}}{n}\\right)^{${b}n}=?`, Math.exp(a*b),
        'Toma logaritmos para transformar la potencia en producto.', 'Usa que log(1+u)/u tiende a 1 y vuelve a aplicar la exponencial.');
    })
  },
  {
    implicit: family('Derivación implícita de una elipse', (r, l) => {
      const a = r.int(1, l+3), b = r.int(2, l+5), k = r.int(2, l+3);
      return number(`x^2+${k}y^2=${a*a+k*b*b},\\quad P=(${a},${b}),\\quad y'(P)=?`, -a/(k*b),
        'Deriva ambos lados respecto de x tratando y como función de x.', 'Despeja y′ y sustituye las coordenadas del punto.');
    }),
    inversefunction: family('Derivada de una función inversa', (r, l) => {
      const a = r.int(1, l+2), k = r.int(1, l+4);
      return number(`f(x)=x^3+${k}x,\\quad (f^{-1})'(${a*a*a+k*a})=?`, 1/(3*a*a+k),
        'Encuentra la preimagen del argumento de la inversa.', 'Evalúa f′ en esa preimagen y toma su recíproco.');
    }),
    logarithmic: family('Derivación logarítmica con exponente variable', r => {
      const a = r.int(1, 3);
      return number(`f(x)=x^{x},\\quad f'(${a})=?`, a**a*(1+Math.log(a)),
        'Toma logaritmos y escribe log f = x log x.', 'Deriva y multiplica por la función original.');
    })
  },
  {
    parameterprimitive: family('Primitiva con condición inicial', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+3), c = r.int(2, l+5);
      return number(`F'(x)=${2*a}x,\\quad F(${b})=${c},\\quad F(0)=?`, c-a*b*b,
        'Integra para obtener F(x)=ax²+C.', 'Usa el dato inicial para determinar C.');
    })
  },
  {
    averagevalue: family('Valor medio integral', (r, l) => {
      const k = r.int(1, l+3), b = r.int(2, l+5);
      return number(`f(x)=${k}x^2,\\quad [0,${b}],\\quad \\overline{f}=?`, k*b*b/3,
        'Calcula la integral definida del perfil.', 'Divide el área con signo por la longitud del intervalo.');
    }),
    accumulation: family('Teorema fundamental con límites móviles', (r, l) => {
      const k = r.int(2, l+3), a = r.int(1, l+2);
      return number(`F(x)=\\int_x^{${k}x} t^2\\,dt,\\quad F'(${a})=?`, (k**3-1)*a*a,
        'Cada extremo aporta el integrando evaluado allí por la derivada del extremo.', 'Resta la contribución del límite inferior y evalúa.');
    })
  },
  {
    swaporder: family('Cambio de orden de integración', (r, l) => {
      const b = r.int(2, l+4), y = r.int(1, b*b-1);
      return array(`\\int_0^{${b}}\\int_0^{x^2} f(x,y)\\,dy\\,dx.\\quad y=${y}:\\ (x_{\\min},x_{\\max})=?`, [Math.sqrt(y),b],
        'La región exige y ≤ x² con x no negativo.', 'Para un y fijo despeja x y conserva la frontera derecha.');
    }),
    jacobian: family('Jacobiano de un cambio de variables', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+2), c = r.int(1, l+3);
      return number(`x=${a}u+${b}v,\\quad y=${c}u-v,\\quad |\\det D(x,y)|=?`, a+b*c,
        'Organiza las derivadas parciales en dos filas.', 'Toma el valor absoluto del determinante para transformar el elemento de área.');
    })
  },
  {
    linearization: family('Aproximación por la recta tangente', (r, l) => {
      const a = r.int(2, l+4), h = r.int(1, 4)/10;
      return number(`f(x)=x^3,\\quad L_{x=${a}}(${a+h})=?`, a**3+3*a*a*h,
        'Calcula el valor y la pendiente en el centro.', 'Evalúa la recta tangente con el incremento indicado.');
    }),
    hessian: family('Clasificación de un punto crítico', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+3), [x,y,label] = r.pick([[a,b,'minimo'],[-a,-b,'maximo'],[a,-b,'silla']]);
      return task('choice', `f(x,y)=${x}x^2${y>0?'+':''}${y}y^2,\\quad \\text{clasifica }(0,0)`, label,
        ['El gradiente se anula en el origen.', 'Clasifica el punto según los signos de los autovalores de la hessiana.'], () => true,
        {choices:{minimo:'Mínimo local estricto',maximo:'Máximo local estricto',silla:'Punto de silla',regular:'Punto no crítico'}});
    })
  },
  {
    radius: family('Radio de convergencia', (r, l) => {
      const a = r.int(2, l+5), b = r.int(1, l+2);
      return number(`\\sum_{n=1}^{\\infty}\\frac{${a}^n(x-${b})^n}{n^2},\\quad R=?`, 1/a,
        'Aplica el criterio de la raíz al valor absoluto del término.', 'La raíz de n² tiende a 1 y la condición restante da el radio.');
    }),
    recurrence: family('Límite de una recurrencia contractiva', (r, l) => {
      const a = r.int(1, l+5), b = r.int(2, l+5);
      return number(`u_0=0,\\quad u_{n+1}=\\frac{u_n}{${b}}+${a},\\quad \\lim u_n=?`, a*b/(b-1),
        'La aplicación tiene pendiente de módulo menor que uno y es contractiva.', 'Iguala el límite a su imagen y resuelve la ecuación lineal.');
    })
  },
  {
    modulus: family('Lugar geométrico del módulo complejo', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+3), k = r.int(2, l+6);
      return array(`|z-(${a}+${b}i)|=${k},\\quad (\\Re c,\\Im c,R)=?`, [a,b,k],
        'El módulo de una diferencia representa la distancia entre los dos puntos.', 'Identifica las coordenadas del centro c y el radio R.');
    }),
    quotient: family('Cociente usando el conjugado', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+4), d = 1+b*b;
      return array(`z=\\frac{${a}+i}{1+${b}i},\\quad (\\Re z,\\Im z)=?`, [(a+b)/d,(1-a*b)/d],
        'Multiplica numerador y denominador por el conjugado del denominador.', 'Agrupa las partes real e imaginaria.');
    })
  },
  {
    separable: family('Variables separables con dato inicial', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+4);
      return number(`y'=${2*a}xy^2,\\quad y(0)=-${b},\\quad y(1)=?`, -b/(1+a*b),
        'Divide por y² y separa las variables.', 'Integra, determina la constante con y(0) y evalúa en x=1.');
    }),
    equilibrium: family('Estabilidad de un equilibrio autónomo', (r, l) => {
      const k = r.int(1, l+5), sign = r.pick([1,-1]);
      return task('choice', `y'=${sign*k}(y-2),\\quad \\text{clasifica el equilibrio }y=2`, sign===1?'repulsor':'atractor',
        ['Escribe la ecuación para la perturbación y−2.', 'Una perturbación exponencial decrece para coeficiente negativo y crece para positivo.'], () => true,
        {choices:{atractor:'Asintóticamente estable',repulsor:'Inestable',neutro:'Estable sin atracción',ninguno:'No es un equilibrio'}});
    })
  },
  {
    triangular: family('Sistema triangular y variación de constantes', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+4);
      return number(`x'=${a}x+y,\\quad y'=${a}y,\\quad x(0)=0,\\ y(0)=${b},\\quad e^{-${a}}x(1)=?`, b,
        'Resuelve primero la ecuación independiente de y.', 'Multiplica la ecuación de x por el factor integrante e⁻ᵃᵗ e integra.');
    })
  },
  {
    wave: family('Modo estacionario de una cuerda', (r, l) => {
      const n = r.int(1, l+4), c = r.int(1, l+5);
      return number(`u_{tt}=${c*c}u_{xx},\\quad u(x,t)=\\sin(${n}x)\\cos(\\omega t),\\quad \\omega>0,\\quad \\omega=?`, c*n,
        'Deriva dos veces en espacio y tiempo.', 'Iguala los factores multiplicativos de la ecuación de ondas.');
    }),
    parseval: family('Energía mediante ortogonalidad de Fourier', (r, l) => {
      const a = r.int(1, l+5), b = r.int(1, l+4);
      return number(`\\frac1\\pi\\int_{-\\pi}^{\\pi}(\\,${a}\\cos x+${b}\\sin 2x\\,)^2\\,dx=?`, a*a+b*b,
        'Los modos son ortogonales, así que la integral del término cruzado se anula.', 'Cada modo tiene norma cuadrática π en ese intervalo.');
    })
  },
  {
    conservative: family('Campo conservativo y diferencia de potencial', (r, l) => {
      const a = r.int(1, l+4), b = r.int(1, l+5);
      return number(`\\phi(x,y)=${a}xy+y^2,\\quad \\int_{(0,0)}^{(2,${b})}\\nabla\\phi\\cdot d\\mathbf r=?`, 2*a*b+b*b,
        'El campo es el gradiente de un potencial.', 'Resta los valores del potencial en los extremos.');
    })
  },
  {
    distanceplane: family('Distancia de un punto a un plano', (r, l) => {
      const a = r.int(1, l+3), d = r.int(3, l+7);
      return number(`P=(${a},0,0),\\quad \\Pi:x+2y+2z+${d}=0,\\quad d(P,\\Pi)=?`, (a+d)/3,
        'Evalúa la ecuación del plano en el punto y toma el valor absoluto.', 'Divide por la norma del vector normal.');
    }),
    parallelogram: family('Área por producto vectorial', (r, l) => {
      const a = r.int(1, l+3), b = r.int(1, l+4);
      return number(`\\mathbf u=(${a},0,0),\\quad\\mathbf v=(1,${b},0),\\quad\\operatorname{area}(\\mathbf u,\\mathbf v)=?`, a*b,
        'Calcula el producto vectorial de los lados.', 'Su norma es el área del paralelogramo.');
    })
  },
  {
    bisection: family('Actualización del intervalo por bisección', (r, l) => {
      const a = r.int(1, l+5), k = r.pick([1,3]), m = a+2;
      return array(`f(x)=x^2-${(a+k)**2},\\quad [a,b]=[${a},${a+4}],\\quad [a_1,b_1]=?`, k===1?[a,m]:[m,a+4],
        'Evalúa la función en el punto medio.', 'Conserva el subintervalo en el que los extremos tienen signos opuestos.');
    }),
    truncation: family('Extrapolación de Richardson', (r, l) => {
      const exact = r.int(1, l+4), error = r.int(1, l+3);
      return number(`A_h=${exact+4*error},\\quad A_{h/2}=${exact+error},\\quad A_h=A+Ch^2.\\quad A=?`, exact,
        'Reducir el paso a la mitad divide el error cuadrático por cuatro.', 'Multiplica Aₕ/₂ por cuatro, resta Aₕ y divide por tres.');
    })
  }
];
