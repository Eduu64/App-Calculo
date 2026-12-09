// Contenido ampliado de cada tema del temario.
// Redactado con palabras propias. Donde se indica, sigue el orden y el enfoque de los temas
// de la Academia Guerrero que hay en la carpeta de Drive «ejercito» del alumno.
const R = String.raw;

export const FUENTES_TEMA = {
  ag: 'Estructura y enfoque basados en los temas de la Academia Guerrero (carpeta de Drive «ejercito»), redactados aquí con palabras propias.',
  ap: 'Basado en los apuntes del alumno sobre el temario de la Academia Guerrero (carpeta de Drive «ejercito»), completados con las fórmulas que faltaban.',
  pr: 'Elaboración propia a partir del análisis de los exámenes CIPET y del temario oficial.'
};

export const PLUS = {
  m9: {
    res: R`Una EDO relaciona una función con sus derivadas. En el examen casi todo se reduce a <b>reconocer el tipo</b> en menos de un minuto y aplicar su receta: variables separables, homogénea, exacta, lineal, Bernoulli o lineal de orden $n$ con coeficientes constantes.`,
    esq: 'edo',
    src: 'ag',
    sec: [
      {t: 'Clasificación rápida', p: R`El <b>orden</b> es el de la derivada más alta. Es <b>lineal</b> si $y$ y sus derivadas aparecen a la primera potencia y sin multiplicarse entre sí. Una solución general de orden $n$ lleva $n$ constantes; las condiciones iniciales las fijan (problema de Cauchy).`},
      {t: 'Variables separables y homogéneas', p: R`Si se puede escribir $y'=f(x)\,g(y)$, se separa e integra a cada lado: $\int \frac{dy}{g(y)}=\int f(x)\,dx$. Si $y'=F\!\left(\frac{y}{x}\right)$ (homogénea de grado cero), el cambio $y=ux$ la convierte en separable porque $y'=u+xu'$.`},
      {t: 'Exactas y factor integrante', p: R`$M\,dx+N\,dy=0$ es exacta si $M_y=N_x$. Entonces existe $F(x,y)$ con $F_x=M$, $F_y=N$ y la solución es $F(x,y)=C$. Si no es exacta, se busca un factor $\mu(x)$ cuando $\frac{M_y-N_x}{N}$ depende solo de $x$, o $\mu(y)$ cuando $\frac{N_x-M_y}{M}$ depende solo de $y$.`},
      {t: 'Lineal de primer orden, Bernoulli y Riccati', p: R`La lineal $y'+P(x)y=Q(x)$ se resuelve multiplicando por $e^{\int P}$, que convierte el lado izquierdo en la derivada de $y\,e^{\int P}$. Bernoulli, $y'+Py=Qy^n$, pasa a lineal con $z=y^{1-n}$. Riccati, $y'=P+Qy+Ry^2$, necesita una solución particular $y_1$: con $y=y_1+\frac1z$ queda lineal en $z$.`, f: [R`y=e^{-\int P\,dx}\left(\int Q\,e^{\int P\,dx}\,dx+C\right)`]},
      {t: 'Lineales de orden n con coeficientes constantes', p: R`Solución = homogénea + particular. Para la homogénea se resuelve la ecuación característica: raíces reales distintas dan $e^{rx}$; una raíz doble da $e^{rx}$ y $x\,e^{rx}$; raíces $\alpha\pm\beta i$ dan $e^{\alpha x}\cos\beta x$ y $e^{\alpha x}\sin\beta x$. La particular se tantea con la forma del segundo miembro (coeficientes indeterminados) o con variación de constantes.`, f: [R`ay''+by'+cy=0\ \to\ ar^2+br+c=0`, R`\text{Euler: } x^2y''+axy'+by=0\ \to\ y=x^r`]}
    ],
    met: ['Mira si se puede separar. Es lo más rápido y lo primero que hay que descartar.', 'Si aparece $y/x$ por todas partes, prueba $y=ux$.', 'Escribe la ecuación como $M\\,dx+N\\,dy=0$ y comprueba $M_y=N_x$.', 'Si es lineal en $y$, aplica el factor $e^{\\int P}$. Si tiene $y^n$, pasa por Bernoulli.', 'Para orden 2 o más con coeficientes constantes, ecuación característica y después la particular.', 'Aplica las condiciones iniciales al final, sobre la solución general.'],
    ej: {e: R`Resuelve $y'+\dfrac{y}{x}=x^2$ con $x>0$ e $y(1)=1$.`, pasos: [R`Es lineal con $P=\frac1x$ y $Q=x^2$. El factor integrante es $e^{\int dx/x}=x$.`, R`Multiplicando por $x$: $xy'+y=(xy)'=x^3$.`, R`Integrando: $xy=\dfrac{x^4}{4}+C$, así que $y=\dfrac{x^3}{4}+\dfrac{C}{x}$.`, R`Con $y(1)=1$: $\frac14+C=1$, de donde $C=\frac34$.`], sol: R`$y=\dfrac{x^3}{4}+\dfrac{3}{4x}$`}
  },
  m5: {
    res: R`Calcular primitivas con soltura es la base de medio examen: integrales definidas, áreas, volúmenes de revolución e impropias. La clave es elegir el método correcto a la primera.`,
    esq: 'integra',
    src: 'pr',
    sec: [
      {t: 'Inmediatas y cambio de variable', p: R`Antes de nada, busca si el integrando es <b>la derivada de algo por una función de ese algo</b>: $\int f(g(x))\,g'(x)\,dx=F(g(x))+C$. Muchos ejercicios de test son eso, disfrazado.`},
      {t: 'Por partes', p: R`$\int u\,dv=uv-\int v\,du$. Para elegir $u$ funciona la regla ALPES: Arcos, Logaritmos, Polinomios, Exponenciales, Senos y cosenos, en ese orden de preferencia. Si al aplicar partes dos veces vuelve a salir la integral inicial (por ejemplo $\int e^x\sin x$), despéjala.`, f: [R`\int u\,dv=uv-\int v\,du`]},
      {t: 'Racionales y trigonométricas', p: R`Racionales: si el grado del numerador es mayor o igual, divide primero; después descompón en fracciones simples según las raíces del denominador (reales simples, múltiples o complejas). Trigonométricas: potencias impares, guarda un factor y cambia al otro; potencias pares, baja grado con $\sin^2x=\frac{1-\cos2x}{2}$. El cambio universal $t=\tan\frac x2$ siempre funciona, aunque sea largo.`},
      {t: 'Áreas y volúmenes', p: R`El área entre dos curvas es $\int_a^b |f-g|\,dx$: localiza los cortes y resta siempre la de arriba menos la de abajo en cada tramo. Para volúmenes de revolución usa discos alrededor de $OX$ y capas cilíndricas alrededor de $OY$.`, f: [R`V_{OX}=\pi\int_a^b f(x)^2dx,\qquad V_{OY}=2\pi\int_a^b x\,f(x)\,dx`]},
      {t: 'Impropias, Gamma y Beta', p: R`Una integral es impropia si el intervalo es infinito o la función se dispara dentro. Se calcula como un límite y se compara con $\frac1{x^p}$. Las funciones Gamma y Beta resuelven en una línea integrales que por partes serían eternas.`, f: [R`\int_1^\infty \tfrac{dx}{x^p}\text{ converge}\iff p>1,\qquad \int_0^1\tfrac{dx}{x^p}\text{ converge}\iff p<1`, R`\Gamma(n+1)=n!,\quad \Gamma(\tfrac12)=\sqrt\pi,\quad B(p,q)=\tfrac{\Gamma(p)\Gamma(q)}{\Gamma(p+q)}`]}
    ],
    met: ['¿Es inmediata o casi inmediata (derivada de algo por función de ese algo)? Hazla así.', '¿Producto de funciones de familias distintas? Por partes con ALPES.', '¿Cociente de polinomios? Divide si hace falta y fracciones simples.', '¿Potencias de seno y coseno? Impar: guarda un factor. Par: baja grado.', '¿Raíces del tipo $\\sqrt{a^2-x^2}$? Cambio trigonométrico $x=a\\sin t$.', 'En áreas, dibuja un esquema y localiza los cortes antes de integrar.'],
    ej: {e: R`Calcula el área encerrada entre $y=x^2$ e $y=2x$.`, pasos: [R`Cortes: $x^2=2x\Rightarrow x(x-2)=0$, así que $x=0$ y $x=2$.`, R`Entre 0 y 2 la recta está por encima (en $x=1$: $2>1$).`, R`$A=\displaystyle\int_0^2 (2x-x^2)\,dx=\left[x^2-\tfrac{x^3}{3}\right]_0^2=4-\tfrac83$.`], sol: R`$A=\dfrac43$ unidades cuadradas`}
  },
  m3: {
    res: R`Límites, continuidad, derivadas, teoremas del valor medio, Taylor y el estudio completo de una función. Es el tema que pide los problemas más largos, pero también el más mecánico.`,
    esq: 'funcion',
    src: 'ap',
    sec: [
      {t: 'Límites e infinitésimos', p: R`Primero sustituye. Si sale una indeterminación, usa infinitésimos equivalentes (solo en productos y cocientes, nunca en sumas), L'Hôpital o Taylor. El tipo $1^\infty$ tiene fórmula propia.`, f: [R`\sin x\sim x,\ \ 1-\cos x\sim \tfrac{x^2}{2},\ \ e^x-1\sim x,\ \ \ln(1+x)\sim x`, R`\lim f^g=e^{\lim g\,(f-1)}\quad(\text{tipo }1^\infty)`]},
      {t: 'Continuidad y sus tipos', p: R`$f$ es continua en $a$ si existe $f(a)$, existe el límite y coinciden. Las discontinuidades pueden ser <b>evitables</b> (el límite existe pero no coincide), <b>de salto</b> finito (laterales distintos) o <b>esenciales</b> (algún lateral infinito o inexistente).`},
      {t: 'Teoremas que caen', p: R`<b>Bolzano</b>: continua en $[a,b]$ y cambia de signo, entonces tiene una raíz dentro. <b>Weierstrass</b>: continua en un cerrado alcanza máximo y mínimo absolutos. <b>Rolle</b>: si además $f(a)=f(b)$, hay un punto con $f'(c)=0$. <b>Lagrange</b>: existe $c$ con $f'(c)=\frac{f(b)-f(a)}{b-a}$. <b>Cauchy</b> generaliza Lagrange para dos funciones.`},
      {t: 'Taylor', p: R`Aproxima $f$ cerca de $a$ con un polinomio. El término de orden $n$ es $\frac{f^{(n)}(a)}{n!}(x-a)^n$. En test sirve para límites difíciles y para dar valores aproximados.`, f: [R`e^x=\sum \tfrac{x^n}{n!},\quad \sin x=x-\tfrac{x^3}{6}+\dots,\quad \cos x=1-\tfrac{x^2}{2}+\dots`]},
      {t: 'Estudio completo de una función', p: R`Dominio, cortes, simetría, asíntotas (verticales donde el denominador se anula; horizontales u oblicuas en el infinito), monotonía con $f'$, extremos, curvatura con $f''$ y puntos de inflexión. Al final, un boceto que encaje con todo lo anterior.`, f: [R`m=\lim_{x\to\infty} \tfrac{f(x)}{x},\qquad n=\lim_{x\to\infty} (f(x)-mx)`]}
    ],
    met: ['Sustituye. Si no hay indeterminación, has terminado.', 'Identifica el tipo: $0/0$, $\\infty/\\infty$, $1^\\infty$, $0\\cdot\\infty$, $\\infty-\\infty$.', 'Cambia factores por sus equivalentes y simplifica.', 'Si no basta, L\'Hôpital (comprueba que sigue siendo $0/0$ o $\\infty/\\infty$).', 'En $\\infty-\\infty$ con raíces, multiplica por el conjugado.'],
    ej: {e: R`Calcula $\displaystyle\lim_{x\to0}\frac{1-\cos x}{x\sin x}$.`, pasos: [R`Sustituyendo sale $\frac00$.`, R`Equivalencias: $1-\cos x\sim\frac{x^2}{2}$ y $\sin x\sim x$, ambos en un cociente, así que se pueden usar.`, R`$\displaystyle\lim_{x\to0}\frac{x^2/2}{x\cdot x}=\frac12$.`], sol: R`$\dfrac12$`}
  },
  m1: {
    res: R`Operar con matrices, calcular determinantes, rangos e inversas. En test se pregunta sobre todo por propiedades del determinante: con ellas se contesta sin hacer cuentas.`,
    src: 'pr',
    sec: [
      {t: 'Propiedades del determinante', p: R`Cambia de signo al intercambiar dos filas, se multiplica por $k$ al multiplicar una fila por $k$ y no cambia al sumar a una fila un múltiplo de otra. Es cero si hay dos filas proporcionales.`, f: [R`\det(kA)=k^n\det A,\quad \det(AB)=\det A\det B,\quad \det A^{-1}=\tfrac1{\det A},\quad \det A^t=\det A`]},
      {t: 'Rango', p: R`Es el número de filas (o columnas) linealmente independientes, y también el orden del mayor menor no nulo. Se calcula por Gauss o orlando menores.`},
      {t: 'Inversa', p: R`Existe si y solo si $\det A\neq0$. Se calcula por Gauss-Jordan o con la adjunta.`, f: [R`A^{-1}=\tfrac{1}{\det A}\,\mathrm{Adj}(A)^t,\qquad (AB)^{-1}=B^{-1}A^{-1}`]}
    ],
    met: ['Haz ceros con operaciones de fila antes de desarrollar.', 'Desarrolla por la fila o columna con más ceros.', 'Con parámetro, factoriza el determinante para ver dónde se anula.'],
    ej: {e: R`Estudia el rango de $A=\begin{pmatrix}1&1&1\\1&a&1\\1&1&a\end{pmatrix}$ según $a$.`, pasos: [R`Restando la primera fila a las otras: $\det A=\begin{vmatrix}1&1&1\\0&a-1&0\\0&0&a-1\end{vmatrix}=(a-1)^2$.`, R`Si $a\neq1$, $\det A\neq0$ y el rango es 3.`, R`Si $a=1$, las tres filas son iguales y el rango es 1.`], sol: R`Rango 3 si $a\neq1$; rango 1 si $a=1$.`}
  },
  m2: {
    res: R`Discutir un sistema según un parámetro con el teorema de Rouché-Frobenius y resolverlo cuando tiene solución. Es un problema clásico de la parte de desarrollo.`,
    esq: 'rouche',
    src: 'pr',
    sec: [
      {t: 'Rouché-Frobenius', p: R`Compara el rango de la matriz de coeficientes $A$ con el de la ampliada $A^*$ y con el número de incógnitas $n$. Si los rangos son distintos, el sistema es incompatible. Si son iguales y valen $n$, compatible determinado. Si son iguales y menores que $n$, compatible indeterminado con $n-\text{rango}$ parámetros.`},
      {t: 'Resolución', p: R`Gauss es casi siempre lo más rápido. Cramer solo compensa con sistemas $2\times2$ o $3\times3$ determinados.`, f: [R`x_i=\dfrac{\det A_i}{\det A}\quad\text{(Cramer)}`]},
      {t: 'Homogéneos', p: R`Siempre son compatibles (tienen la solución trivial). Tienen soluciones no triviales solo si $\det A=0$.`}
    ],
    met: ['Calcula $\\det A$ y halla los valores del parámetro que lo anulan.', 'Para los demás valores: compatible determinado.', 'Para cada valor crítico, calcula rango de $A$ y de $A^*$ por separado.', 'Resuelve cada caso compatible.'],
    ej: {e: R`Discute $\begin{cases}x+y+z=1\\x+ay+z=1\\x+y+az=1\end{cases}$`, pasos: [R`$\det A=(a-1)^2$ (es la matriz del tema anterior).`, R`Si $a\neq1$: compatible determinado. Restando la primera ecuación: $(a-1)y=0$ y $(a-1)z=0$, luego $y=z=0$ y $x=1$.`, R`Si $a=1$: las tres ecuaciones son $x+y+z=1$; rango $A$ = rango $A^*$ = 1 < 3, compatible indeterminado con 2 parámetros.`], sol: R`$a\neq1$: solución única $(1,0,0)$. $a=1$: infinitas soluciones $x=1-y-z$.`}
  },
  m4: {
    res: R`Números complejos en forma binómica, polar y exponencial; sucesiones y criterios de convergencia de series. Preguntas cortas que se resuelven con la forma adecuada.`,
    esq: 'complejo',
    src: 'ap',
    sec: [
      {t: 'Formas de un complejo', p: R`$z=a+bi=r_\theta=r e^{i\theta}$ con $r=\sqrt{a^2+b^2}$ y $\theta=\arctan\frac ba$ (cuidado con el cuadrante). Suma en binómica; producto, cociente y potencias en polar.`, f: [R`e^{i\theta}=\cos\theta+i\sin\theta,\qquad z^n=r^n e^{in\theta}`]},
      {t: 'Raíces n-ésimas', p: R`Un complejo no nulo tiene exactamente $n$ raíces $n$-ésimas, repartidas en un polígono regular.`, f: [R`\sqrt[n]{z}=\sqrt[n]{r}\;e^{i\frac{\theta+2k\pi}{n}},\quad k=0,\dots,n-1`]},
      {t: 'Series', p: R`Si el término general no tiende a cero, la serie diverge. Para términos positivos: comparación con $\sum\frac1{n^p}$, cociente ($\lim\frac{a_{n+1}}{a_n}$), raíz ($\lim\sqrt[n]{a_n}$) y criterio integral. Alternadas: Leibniz.`, f: [R`\sum_{n\ge0}ar^n=\dfrac{a}{1-r}\ (|r|<1),\qquad \sum\tfrac1{n^p}\text{ converge}\iff p>1`]}
    ],
    met: ['Pasa a polar para cualquier potencia o raíz.', 'En series, comprueba primero que $a_n\\to0$.', 'Factoriales o potencias $n$-ésimas: criterio del cociente. Todo elevado a $n$: criterio de la raíz.'],
    ej: {e: R`Calcula $(1+i)^8$.`, pasos: [R`$|1+i|=\sqrt2$ y su argumento es $\frac\pi4$.`, R`$(1+i)^8=(\sqrt2)^8\,e^{i\,8\pi/4}=16\,e^{2\pi i}$.`], sol: R`$16$`}
  },
  m11: {
    res: R`La transformada de Laplace convierte una EDO con condiciones iniciales en un problema algebraico. Las series de Fourier escriben una función periódica como suma de senos y cosenos.`,
    src: 'pr',
    sec: [
      {t: 'Tabla mínima', p: R`Con estas cinco transformadas y las dos propiedades siguientes se resuelve casi todo el test.`, f: [R`\mathcal L\{1\}=\tfrac1s,\ \ \mathcal L\{t^n\}=\tfrac{n!}{s^{n+1}},\ \ \mathcal L\{e^{at}\}=\tfrac1{s-a}`, R`\mathcal L\{\sin bt\}=\tfrac{b}{s^2+b^2},\ \ \mathcal L\{\cos bt\}=\tfrac{s}{s^2+b^2}`]},
      {t: 'Propiedades útiles', p: R`Desplazamiento: multiplicar por $e^{at}$ desplaza la transformada a $F(s-a)$. Derivada: la transformada de $y'$ incorpora la condición inicial.`, f: [R`\mathcal L\{y'\}=sY-y(0),\quad \mathcal L\{y''\}=s^2Y-sy(0)-y'(0)`]},
      {t: 'Series de Fourier', p: R`En $[-\pi,\pi]$, $f(x)\approx\frac{a_0}{2}+\sum(a_n\cos nx+b_n\sin nx)$. Si $f$ es par, solo hay cosenos; si es impar, solo senos. En un salto, la serie converge a la media de los límites laterales.`, f: [R`a_n=\tfrac1\pi\int_{-\pi}^{\pi}f\cos nx\,dx,\qquad b_n=\tfrac1\pi\int_{-\pi}^{\pi}f\sin nx\,dx`]}
    ],
    met: ['Transforma toda la ecuación usando las condiciones iniciales.', 'Despeja $Y(s)$.', 'Descompón en fracciones simples.', 'Antitransforma con la tabla.'],
    ej: {e: R`Resuelve $y'+y=1$ con $y(0)=0$ usando Laplace.`, pasos: [R`Transformando: $sY-0+Y=\frac1s$.`, R`$Y=\dfrac{1}{s(s+1)}=\dfrac1s-\dfrac1{s+1}$.`, R`Antitransformando cada término.`], sol: R`$y(t)=1-e^{-t}$`}
  },
  m7: {
    res: R`Integrales dobles y triples: áreas, volúmenes, masas y centros de gravedad. Lo difícil no es integrar, es poner bien los límites o elegir el cambio de coordenadas.`,
    src: 'ap',
    sec: [
      {t: 'Fubini y límites', p: R`En un recinto de tipo I ($a\le x\le b$, $g_1(x)\le y\le g_2(x)$) se integra primero en $y$. Si los límites salen complicados, prueba a cambiar el orden de integración dibujando el recinto.`},
      {t: 'Cambios de coordenadas', p: R`Polares para círculos y sectores, cilíndricas para cilindros y conos, esféricas para esferas. No olvides el jacobiano.`, f: [R`J_{polar}=r,\qquad J_{cil}=r,\qquad J_{esf}=\rho^2\sin\varphi`]},
      {t: 'Aplicaciones', p: R`Con integrando 1, la doble da el área y la triple el volumen. Con una densidad, dan la masa. El centro de masas es $\bar x=\frac1M\iint x\,\rho\,dA$.`, f: [R`\iint_D dA=\text{área},\qquad \iiint_V dV=\text{volumen}`]}
    ],
    met: ['Dibuja el recinto.', 'Si hay $x^2+y^2$ o un círculo, pasa a polares.', 'Escribe los límites de dentro hacia fuera: los interiores pueden depender de las variables exteriores, nunca al revés.', 'Multiplica por el jacobiano.'],
    ej: {e: R`Calcula $\iint_D (x^2+y^2)\,dA$ con $D$ el disco $x^2+y^2\le4$.`, pasos: [R`En polares $x^2+y^2=r^2$, $0\le r\le2$, $0\le\theta\le2\pi$, $dA=r\,dr\,d\theta$.`, R`$\displaystyle\int_0^{2\pi}\!\!\int_0^2 r^3\,dr\,d\theta=2\pi\cdot\frac{2^4}{4}$.`], sol: R`$8\pi$`}
  },
  m6: {
    res: R`Derivadas parciales, gradiente, plano tangente y extremos libres y condicionados.`,
    src: 'pr',
    sec: [
      {t: 'Derivadas parciales y gradiente', p: R`Se deriva respecto a una variable tratando las demás como constantes. El gradiente apunta hacia donde la función crece más deprisa y la derivada direccional es $D_{\vec u}f=\nabla f\cdot\vec u$ con $\vec u$ unitario.`},
      {t: 'Extremos libres', p: R`Puntos críticos: $\nabla f=0$. Se clasifican con la hessiana.`, f: [R`\det H>0,\ f_{xx}>0\Rightarrow\text{mín};\quad \det H>0,\ f_{xx}<0\Rightarrow\text{máx};\quad \det H<0\Rightarrow\text{silla}`]},
      {t: 'Extremos condicionados', p: R`Para optimizar $f$ con la ligadura $g=0$ se usan multiplicadores de Lagrange.`, f: [R`\nabla f=\lambda\nabla g,\qquad g(x,y)=0`]}
    ],
    met: ['Iguala las parciales a cero y resuelve.', 'Calcula la hessiana en cada punto.', 'Si $\\det H=0$, el criterio no decide: estudia la función cerca del punto.'],
    ej: {e: R`Halla y clasifica los extremos de $f(x,y)=x^2+y^2-2x+4y$.`, pasos: [R`$f_x=2x-2=0$, $f_y=2y+4=0$: punto $(1,-2)$.`, R`$H=\begin{pmatrix}2&0\\0&2\end{pmatrix}$, $\det H=4>0$ y $f_{xx}>0$.`, R`$f(1,-2)=1+4-2-8=-5$.`], sol: R`Mínimo en $(1,-2)$ con valor $-5$.`}
  },
  m8: {
    res: R`Gradiente, divergencia y rotacional, integrales de línea y de superficie, y los teoremas de Green, Stokes y Gauss que los relacionan.`,
    src: 'pr',
    sec: [
      {t: 'Operadores', p: R`$\nabla f$ es un vector; $\nabla\cdot\vec F$ (divergencia) es un escalar que mide cuánto «sale» el campo; $\nabla\times\vec F$ (rotacional) es un vector que mide cuánto «gira». Un campo es conservativo si su rotacional es nulo (en un dominio simplemente conexo).`},
      {t: 'Teoremas integrales', p: R`Green relaciona una integral de línea cerrada en el plano con una doble. Stokes, la circulación con el flujo del rotacional. Gauss (divergencia), el flujo saliente con la integral de la divergencia.`, f: [R`\oint_C P\,dx+Q\,dy=\iint_D (Q_x-P_y)\,dA`, R`\oiint_S \vec F\cdot d\vec S=\iiint_V \nabla\cdot\vec F\,dV`]}
    ],
    met: ['Si el campo es conservativo, la integral de línea es la diferencia de potencial entre los extremos.', 'Superficie cerrada: usa Gauss y calcula una triple.', 'Curva cerrada plana: usa Green.'],
    ej: {e: R`Calcula el flujo de $\vec F=(x^2,y^2,z^2)$ a través del cubo $[0,1]^3$.`, pasos: [R`Superficie cerrada: aplica Gauss. $\nabla\cdot\vec F=2x+2y+2z$.`, R`$\iiint 2x\,dV=1$ y lo mismo para $y$ y $z$.`], sol: R`Flujo $=3$`}
  },
  m10: {
    res: R`Sistemas de EDO lineales $X'=AX$ resueltos con valores y vectores propios, y sus aplicaciones (mezclas, circuitos, poblaciones).`,
    src: 'pr',
    sec: [
      {t: 'Método de los valores propios', p: R`Si $A$ tiene valores propios $\lambda_i$ con vectores propios $\vec v_i$, la solución general es combinación de $e^{\lambda_i t}\vec v_i$. Con valores complejos se toman la parte real y la imaginaria de una de las soluciones.`, f: [R`X(t)=C_1e^{\lambda_1t}\vec v_1+C_2e^{\lambda_2t}\vec v_2`, R`X(t)=e^{At}X_0`]},
      {t: 'Reducción a una ecuación', p: R`En un sistema $2\times2$ se puede despejar una variable de una ecuación, derivar y sustituir en la otra para obtener una EDO de segundo orden.`}
    ],
    met: ['Calcula $\\det(A-\\lambda I)=0$.', 'Halla un vector propio para cada valor propio.', 'Escribe la combinación y ajusta las constantes con $X(0)$.'],
    ej: {e: R`Resuelve $X'=\begin{pmatrix}0&1\\1&0\end{pmatrix}X$.`, pasos: [R`$\lambda^2-1=0$: $\lambda=\pm1$.`, R`Para $\lambda=1$: $\vec v=(1,1)$. Para $\lambda=-1$: $\vec v=(1,-1)$.`], sol: R`$X=C_1e^{t}\binom11+C_2e^{-t}\binom{1}{-1}$`}
  },
  m12: {
    res: R`Métodos para aproximar raíces, integrales y soluciones de EDO. Son cuatro fórmulas y se aplican de forma mecánica.`,
    src: 'pr',
    sec: [
      {t: 'Raíces de ecuaciones', p: R`Bisección: siempre converge, pero despacio (cada paso divide el error entre 2). Newton-Raphson: muy rápido cerca de la raíz, pero falla si $f'$ se anula.`, f: [R`x_{n+1}=x_n-\dfrac{f(x_n)}{f'(x_n)}`]},
      {t: 'Integración numérica', p: R`Trapecios une los puntos con rectas; Simpson con parábolas y necesita un número par de subintervalos.`, f: [R`\text{Trapecios: }\tfrac h2[f_0+2f_1+\dots+2f_{n-1}+f_n]`, R`\text{Simpson: }\tfrac{h}{3}[f_0+4f_1+2f_2+4f_3+\dots+f_n]`]},
      {t: 'EDO', p: R`Euler avanza con la pendiente del punto actual.`, f: [R`y_{n+1}=y_n+h\,f(x_n,y_n)`]}
    ],
    met: ['Escribe la fórmula antes de sustituir.', 'Organiza los valores en una tabla.', 'Redondea solo al final.'],
    ej: {e: R`Aplica dos pasos de Newton a $f(x)=x^2-2$ desde $x_0=1$.`, pasos: [R`$f'(x)=2x$. $x_1=1-\frac{-1}{2}=1{,}5$.`, R`$x_2=1{,}5-\frac{0{,}25}{3}\approx1{,}4167$.`], sol: R`$x_2\approx1{,}4167$ (la raíz es $\sqrt2\approx1{,}4142$)`}
  },
  m14: {
    res: R`Producto escalar, vectorial y mixto, y sus aplicaciones geométricas: ángulos, áreas, volúmenes, rectas y planos.`,
    src: 'pr',
    sec: [
      {t: 'Productos', p: R`Escalar: $\vec u\cdot\vec v=|\vec u||\vec v|\cos\theta$ (cero si son perpendiculares). Vectorial: perpendicular a ambos y con módulo igual al área del paralelogramo. Mixto: volumen del paralelepípedo.`, f: [R`|\vec u\times\vec v|=\text{área},\qquad [\vec u,\vec v,\vec w]=\det(\vec u,\vec v,\vec w)=\text{volumen}`]},
      {t: 'Rectas y planos', p: R`Un plano queda fijado por un punto y su vector normal: $ax+by+cz+d=0$. La distancia de un punto al plano es $\frac{|ax_0+by_0+cz_0+d|}{\sqrt{a^2+b^2+c^2}}$.`}
    ],
    met: ['Área de triángulo: la mitad del módulo del vectorial.', 'Volumen de tetraedro: un sexto del mixto.'],
    ej: {e: R`Área del triángulo de vértices $A(0,0,0)$, $B(1,0,0)$, $C(0,2,0)$.`, pasos: [R`$\vec{AB}\times\vec{AC}=(1,0,0)\times(0,2,0)=(0,0,2)$.`, R`Área $=\frac12|(0,0,2)|$.`], sol: R`$1$`}
  },
  m15: {
    res: R`Subespacios, bases, dimensión y aplicaciones lineales con su núcleo e imagen.`,
    src: 'pr',
    sec: [
      {t: 'Bases y dimensión', p: R`Una base es un conjunto de vectores linealmente independientes que genera el espacio. La dimensión es su número de vectores.`, f: [R`\dim(U+W)=\dim U+\dim W-\dim(U\cap W)`]},
      {t: 'Aplicaciones lineales', p: R`El núcleo son los vectores que van al cero; la imagen, los que se alcanzan. La dimensión de la imagen es el rango de la matriz asociada.`, f: [R`\dim\ker f+\dim\operatorname{Im}f=\dim V`]}
    ],
    met: ['Escribe la matriz asociada.', 'Su rango es la dimensión de la imagen.', 'El núcleo se obtiene resolviendo $AX=0$.'],
    ej: {e: R`Para $f(x,y,z)=(x+y,\ y+z)$, halla núcleo e imagen.`, pasos: [R`Matriz $\begin{pmatrix}1&1&0\\0&1&1\end{pmatrix}$, rango 2: la imagen es todo $\mathbb R^2$.`, R`$\dim\ker f=3-2=1$. Resolviendo $x+y=0$, $y+z=0$: $(1,-1,1)$.`], sol: R`$\ker f=\langle(1,-1,1)\rangle$, $\operatorname{Im}f=\mathbb R^2$`}
  },
  m13: {
    res: R`Clasificación de las EDP de segundo orden y las tres ecuaciones clásicas: calor, ondas y Laplace.`,
    src: 'pr',
    sec: [
      {t: 'Clasificación', p: R`Para $Au_{xx}+Bu_{xy}+Cu_{yy}+\dots=0$ se mira el discriminante $B^2-4AC$: positivo, hiperbólica (ondas); cero, parabólica (calor); negativo, elíptica (Laplace).`},
      {t: 'Las tres clásicas', p: R`Cada una tiene su tipo, y en test suele bastar con reconocerla.`, f: [R`u_t=k\,u_{xx}\ \text{(calor)},\quad u_{tt}=c^2u_{xx}\ \text{(ondas)},\quad u_{xx}+u_{yy}=0\ \text{(Laplace)}`]}
    ],
    met: ['Identifica $A$, $B$ y $C$ (ojo: $B$ es el coeficiente de $u_{xy}$ completo).', 'Calcula $B^2-4AC$ y clasifica.'],
    ej: {e: R`Clasifica $u_{xx}+4u_{xy}+3u_{yy}=0$.`, pasos: [R`$A=1$, $B=4$, $C=3$: $B^2-4AC=16-12=4$.`], sol: R`Hiperbólica`}
  },
  'f-mec': {
    res: R`Cinemática, dinámica, trabajo y energía, estática y movimiento relativo. Es el bloque con más preguntas de física y la base de todo lo demás.`,
    esq: 'tiro',
    src: 'ag',
    sec: [
      {t: 'Describir el movimiento', p: R`Posición $\vec r(t)$, velocidad $\vec v=\frac{d\vec r}{dt}$ y aceleración $\vec a=\frac{d\vec v}{dt}$. No confundas <b>trayectoria</b> (la curva), <b>espacio recorrido</b> (longitud sobre ella) y <b>desplazamiento</b> (vector entre posición inicial y final). En componentes intrínsecas, la aceleración tangencial cambia el módulo de la velocidad y la normal cambia su dirección.`, f: [R`a_t=\tfrac{dv}{dt},\qquad a_n=\tfrac{v^2}{\rho}`]},
      {t: 'Movimientos tipo', p: R`MRU: $v$ constante. MRUA: $a$ constante. Circular: $v=\omega R$, $a_t=\alpha R$, $a_n=\omega^2R$. El tiro parabólico se descompone en un MRU horizontal y un MRUA vertical con $-g$; el tiro horizontal es el caso con ángulo cero.`, f: [R`v^2=v_0^2+2a\Delta x,\qquad R=\tfrac{v_0^2\sin2\theta}{g},\qquad H=\tfrac{v_0^2\sin^2\theta}{2g}`]},
      {t: 'Movimiento relativo', p: R`La velocidad absoluta es la relativa más la de arrastre (la del sistema móvil). En sistemas que giran aparecen además las aceleraciones centrípeta de arrastre y de Coriolis, $-2\vec\omega\times\vec v_{rel}$.`, f: [R`\vec v_{abs}=\vec v_{rel}+\vec v_{arr}`]},
      {t: 'Dinámica', p: R`Segunda ley: $\sum\vec F=m\vec a$. Dibuja todas las fuerzas sobre cada cuerpo por separado. El rozamiento estático vale como mucho $\mu_sN$; el dinámico, $\mu_kN$. En un plano inclinado, la normal es $mg\cos\theta$.`, f: [R`a=g(\sin\theta-\mu\cos\theta)\quad\text{(bajando con rozamiento)}`]},
      {t: 'Trabajo, energía e impulso', p: R`El trabajo de todas las fuerzas es la variación de energía cinética. Si solo hay fuerzas conservativas, la energía mecánica se conserva; el rozamiento resta su trabajo. El impulso es la variación del momento lineal.`, f: [R`W=\int\vec F\cdot d\vec r=\Delta E_c,\qquad P=\vec F\cdot\vec v,\qquad E_{p,el}=\tfrac12kx^2`, R`\vec I=\int\vec F\,dt=\Delta\vec p`]},
      {t: 'Estática', p: R`Un sólido está en equilibrio si la suma de fuerzas y la suma de momentos son cero. Toma momentos respecto al punto donde haya más fuerzas desconocidas: desaparecen de la ecuación.`}
    ],
    met: ['Elige ejes y origen, y escribe los datos con signo.', 'Dibuja el diagrama de fuerzas de cada cuerpo.', 'Decide la herramienta: si te piden velocidades entre dos posiciones, energía; si te piden tiempos o aceleraciones, Newton y cinemática.', 'Plantea las ecuaciones por componentes.', 'Comprueba unidades y que el resultado tiene sentido físico.'],
    ej: {e: R`Se lanza un proyectil a $20$ m/s con $30^\circ$ sobre la horizontal ($g=10$ m/s²). Halla tiempo de vuelo, altura máxima y alcance.`, pasos: [R`$v_{0x}=20\cos30^\circ\approx17{,}3$ m/s y $v_{0y}=20\sin30^\circ=10$ m/s.`, R`Tiempo de vuelo: $t=\frac{2v_{0y}}{g}=2$ s.`, R`Altura máxima: $H=\frac{v_{0y}^2}{2g}=\frac{100}{20}=5$ m.`, R`Alcance: $R=\frac{v_0^2\sin60^\circ}{g}=40\cdot0{,}866\approx34{,}6$ m.`], sol: R`$t=2$ s, $H=5$ m, $R\approx34{,}6$ m`}
  },
  'f-sol': {
    res: R`Centro de masas, conservación del momento, choques, momento de inercia, dinámica de rotación y rodadura. Choques y rodadura caen casi todos los años.`,
    src: 'ag',
    sec: [
      {t: 'Sistemas de partículas', p: R`El centro de masas se mueve como una partícula con toda la masa sobre la que actúan solo las fuerzas externas. Si la fuerza externa neta es nula, el momento lineal total se conserva.`, f: [R`\vec r_{cm}=\tfrac{\sum m_i\vec r_i}{M},\qquad \sum\vec F_{ext}=M\vec a_{cm}`]},
      {t: 'Choques', p: R`En todo choque se conserva el momento lineal. En el elástico se conserva también la energía cinética. En el perfectamente inelástico los cuerpos salen juntos y se pierde la máxima energía posible. El coeficiente de restitución $e$ va de 0 (inelástico) a 1 (elástico).`, f: [R`e=-\tfrac{v_2'-v_1'}{v_2-v_1}`]},
      {t: 'Rotación', p: R`El momento de inercia es la «masa» de la rotación. La ecuación fundamental es $\sum M=I\alpha$ y el momento angular $L=I\omega$ se conserva si no hay momento externo (patinadora que encoge los brazos).`, f: [R`I_{aro}=MR^2,\ I_{disco}=\tfrac12MR^2,\ I_{esfera}=\tfrac25MR^2,\ I_{varilla,cm}=\tfrac1{12}ML^2`, R`I=I_{cm}+Md^2\ \text{(Steiner)}`]},
      {t: 'Rodadura', p: R`Rodar sin deslizar significa que el punto de contacto está quieto: $v_{cm}=\omega R$. La energía cinética tiene parte de traslación y parte de rotación; por eso, en una rampa, gana el cuerpo con menor $I/(MR^2)$.`, f: [R`E_c=\tfrac12mv^2+\tfrac12I\omega^2`]}
    ],
    met: ['Choque: escribe la conservación del momento en cada eje.', 'Si es elástico, añade la energía o $e=1$.', 'Rodadura: conservación de energía con las dos partes de $E_c$ y $v=\\omega R$.', 'Para un eje que no pasa por el centro, aplica Steiner.'],
    ej: {e: R`Una esfera maciza rueda sin deslizar desde una altura de $1{,}4$ m partiendo del reposo ($g=10$ m/s²). ¿Con qué velocidad llega abajo?`, pasos: [R`Energía: $mgh=\frac12mv^2+\frac12\cdot\frac25mR^2\cdot\frac{v^2}{R^2}=\frac{7}{10}mv^2$.`, R`$v=\sqrt{\frac{10gh}{7}}=\sqrt{\frac{10\cdot10\cdot1{,}4}{7}}=\sqrt{20}$.`], sol: R`$v\approx4{,}47$ m/s (sin rodar serían $5{,}29$ m/s)`}
  },
  'f-ele': {
    res: R`Ley de Coulomb, campo y potencial, teorema de Gauss, condensadores y circuitos de corriente continua. Es el tema rey de los problemas de física.`,
    esq: 'gauss',
    src: 'ag',
    sec: [
      {t: 'Coulomb, campo y superposición', p: R`La fuerza entre dos cargas es proporcional al producto de las cargas e inversa al cuadrado de la distancia. El campo es la fuerza por unidad de carga positiva. Con varias cargas, se suman los vectores de cada una (superposición). Es la misma estructura que la gravitación, con la diferencia de que hay cargas de dos signos.`, f: [R`F=K\tfrac{|q_1q_2|}{r^2},\qquad K=\tfrac{1}{4\pi\varepsilon_0}=9\cdot10^9\ \tfrac{\text{N m}^2}{\text{C}^2},\qquad \vec E=\tfrac{\vec F}{q}`]},
      {t: 'Potencial y energía', p: R`El potencial es la energía potencial por unidad de carga. El campo apunta hacia donde el potencial baja, y las superficies equipotenciales son perpendiculares a las líneas de campo. Mover una carga sobre una equipotencial no cuesta trabajo.`, f: [R`V=K\tfrac{q}{r},\qquad E_p=qV,\qquad W_{A\to B}=q(V_A-V_B),\qquad \vec E=-\nabla V`]},
      {t: 'Teorema de Gauss', p: R`El flujo del campo a través de una superficie cerrada es la carga encerrada entre $\varepsilon_0$. Sirve cuando hay simetría: se elige una superficie donde $E$ sea constante y perpendicular. Esfera para cargas puntuales y esferas, cilindro para hilos, caja para planos.`, f: [R`\oint\vec E\cdot d\vec S=\tfrac{Q_{int}}{\varepsilon_0}`, R`E_{esfera}=\tfrac{KQ}{r^2}\ (r>R),\qquad E_{hilo}=\tfrac{\lambda}{2\pi\varepsilon_0r},\qquad E_{plano}=\tfrac{\sigma}{2\varepsilon_0}`]},
      {t: 'Condensadores', p: R`Capacidad: $C=Q/V$. En paralelo las capacidades se suman; en serie se suman sus inversas. Un dieléctrico multiplica la capacidad por $\varepsilon_r$.`, f: [R`C_{plano}=\tfrac{\varepsilon A}{d},\quad C_{esf}=4\pi\varepsilon_0\tfrac{ab}{b-a},\quad C_{cil}=\tfrac{2\pi\varepsilon_0L}{\ln(b/a)}`, R`U=\tfrac12CV^2=\tfrac{Q^2}{2C}`]},
      {t: 'Circuitos de corriente continua', p: R`Ley de Ohm $V=IR$. Kirchhoff: en cada nudo la suma de corrientes es cero y en cada malla la suma de caídas de tensión es cero. En la carga de un condensador a través de una resistencia, la constante de tiempo es $\tau=RC$.`, f: [R`q(t)=Q\left(1-e^{-t/RC}\right),\qquad P=VI=I^2R`]}
    ],
    met: ['Busca la simetría: si la hay, Gauss; si no, superposición.', 'Elige la superficie gaussiana que pase por el punto donde te piden el campo.', 'Calcula la carga encerrada por esa superficie, no la total.', 'En condensadores, simplifica serie y paralelo paso a paso, como resistencias pero al revés.', 'En circuitos, marca el sentido de cada corriente antes de escribir Kirchhoff.'],
    ej: {e: R`Dos condensadores de $2\ \mu$F y $3\ \mu$F se conectan en serie a $10$ V. Halla la capacidad equivalente, la carga y la tensión de cada uno.`, pasos: [R`Serie: $\frac1C=\frac12+\frac13=\frac56$, así que $C=1{,}2\ \mu$F.`, R`La carga es la misma en los dos: $Q=CV=12\ \mu$C.`, R`$V_1=\frac{12}{2}=6$ V y $V_2=\frac{12}{3}=4$ V (suman 10 V).`], sol: R`$C=1{,}2\ \mu$F, $Q=12\ \mu$C, $V_1=6$ V, $V_2=4$ V`}
  },
  'f-ter': {
    res: R`Sistemas, procesos y ciclos termodinámicos con gases ideales; primer principio (la energía se conserva) y segundo principio (no todo el calor se puede convertir en trabajo).`,
    esq: 'carnot',
    src: 'ag',
    sec: [
      {t: 'Sistema, estado y proceso', p: R`Un sistema puede ser abierto, cerrado o aislado. Su estado lo fijan variables como $p$, $V$ y $T$, relacionadas por la ecuación de estado. Las funciones de estado (energía interna, entropía) solo dependen del estado inicial y final; el calor y el trabajo dependen del camino. Un ciclo es un proceso que vuelve al estado inicial: en él $\Delta U=0$.`, f: [R`pV=nRT`]},
      {t: 'Primer principio', p: R`La variación de energía interna es el calor recibido menos el trabajo realizado por el sistema. El convenio de signos importa: aquí el calor que entra es positivo y el trabajo que hace el gas al expandirse también. En un gas ideal, $U$ solo depende de $T$.`, f: [R`\Delta U=Q-W,\qquad W=\int p\,dV,\qquad \Delta U=nC_v\Delta T`, R`C_p-C_v=R,\qquad \gamma=\tfrac{C_p}{C_v}`]},
      {t: 'Los cuatro procesos', p: R`<b>Isocoro</b> ($V$ constante): $W=0$ y $Q=\Delta U$. <b>Isobaro</b> ($p$ constante): $W=p\Delta V$ y $Q=nC_p\Delta T$. <b>Isotermo</b> ($T$ constante): $\Delta U=0$ y $Q=W$. <b>Adiabático</b> ($Q=0$): $W=-\Delta U$ y se cumple $pV^\gamma$ constante.`, f: [R`W_{iso}=nRT\ln\tfrac{V_2}{V_1},\qquad pV^\gamma=\text{cte},\qquad W_{adiab}=\tfrac{p_1V_1-p_2V_2}{\gamma-1}`]},
      {t: 'Máquinas térmicas y Carnot', p: R`Una máquina toma calor $Q_c$ del foco caliente, hace un trabajo $W$ y cede $Q_f$ al frío. Su rendimiento es $W/Q_c$. Ninguna máquina entre dos focos supera al ciclo de Carnot (dos isotermas y dos adiabáticas). En un frigorífico se habla de eficiencia, que puede ser mayor que 1.`, f: [R`\eta=\tfrac{W}{Q_c}=1-\tfrac{Q_f}{Q_c},\qquad \eta_{Carnot}=1-\tfrac{T_f}{T_c}`]},
      {t: 'Segundo principio y entropía', p: R`No es posible una máquina que convierta íntegramente calor en trabajo (Kelvin-Planck) ni pasar calor de un foco frío a uno caliente sin aportar trabajo (Clausius). La entropía de un sistema aislado nunca disminuye.`, f: [R`\Delta S=\int\tfrac{dQ_{rev}}{T},\qquad \Delta S_{iso}=nR\ln\tfrac{V_2}{V_1}`]}
    ],
    met: ['Haz una tabla con $p$, $V$ y $T$ de cada estado del ciclo y complétala con $pV=nRT$.', 'Para cada tramo, identifica el proceso y calcula $W$, $Q$ y $\\Delta U$.', 'Comprueba que en el ciclo completo $\\sum\\Delta U=0$ y $W_{neto}=Q_{neto}$.', 'El rendimiento usa solo el calor que <b>entra</b>, no el neto.', 'Trabaja siempre con temperaturas en kelvin.'],
    ej: {e: R`Un mol de gas ideal se expande de forma isoterma a $300$ K hasta duplicar su volumen. Halla $W$, $Q$ y $\Delta U$ ($R=8{,}31$ J/mol·K).`, pasos: [R`Isotermo en gas ideal: $\Delta U=0$.`, R`$W=nRT\ln2=1\cdot8{,}31\cdot300\cdot0{,}693\approx1728$ J.`, R`Primer principio: $Q=\Delta U+W=W$.`], sol: R`$\Delta U=0$, $W=Q\approx1{,}73$ kJ`}
  },
  'f-mag': {
    res: R`Fuerza magnética sobre cargas y corrientes, campos creados por corrientes, inducción electromagnética y circuitos de corriente alterna.`,
    src: 'pr',
    sec: [
      {t: 'Fuerza de Lorentz', p: R`Sobre una carga en movimiento, $\vec F=q\vec v\times\vec B$: perpendicular a la velocidad, así que no hace trabajo y la carga describe una circunferencia. Sobre un hilo, $\vec F=I\vec L\times\vec B$.`, f: [R`R=\tfrac{mv}{qB},\qquad T=\tfrac{2\pi m}{qB}`]},
      {t: 'Campos creados por corrientes', p: R`Hilo infinito: líneas circulares (regla de la mano derecha). Solenoide: campo uniforme en el interior. Dos hilos paralelos con corrientes del mismo sentido se atraen.`, f: [R`B_{hilo}=\tfrac{\mu_0I}{2\pi r},\qquad B_{espira,centro}=\tfrac{\mu_0I}{2R},\qquad B_{sol}=\mu_0nI`]},
      {t: 'Inducción', p: R`Faraday: un flujo magnético variable induce una fuerza electromotriz. Lenz: la corriente inducida se opone a la variación que la produce.`, f: [R`\varepsilon=-\tfrac{d\Phi}{dt},\qquad \varepsilon=BLv,\qquad \varepsilon_{max}=NBA\omega`]},
      {t: 'Corriente alterna', p: R`La impedancia combina resistencia y reactancias. En resonancia $X_L=X_C$, la impedancia es mínima y la corriente máxima.`, f: [R`Z=\sqrt{R^2+(X_L-X_C)^2},\quad X_L=\omega L,\quad X_C=\tfrac1{\omega C},\quad \omega_0=\tfrac1{\sqrt{LC}}`]}
    ],
    met: ['Dibuja $\\vec v$ y $\\vec B$ y aplica la regla de la mano derecha para el sentido.', 'En inducción, escribe el flujo en función del tiempo y deriva.', 'En alterna, calcula $X_L$ y $X_C$ antes que nada.'],
    ej: {e: R`¿Qué campo crea un hilo con $10$ A a $5$ cm?`, pasos: [R`$B=\frac{\mu_0I}{2\pi r}=\frac{4\pi\cdot10^{-7}\cdot10}{2\pi\cdot0{,}05}$.`, R`$=\frac{2\cdot10^{-6}}{0{,}05}=4\cdot10^{-5}$ T.`], sol: R`$B=4\cdot10^{-5}$ T $=40\ \mu$T`}
  },
  'f-flu': {
    res: R`Hidrostática (presión, Pascal, Arquímedes) e hidrodinámica (continuidad, Bernoulli, Torricelli).`,
    src: 'pr',
    sec: [
      {t: 'Hidrostática', p: R`La presión aumenta con la profundidad: $p=p_0+\rho gh$. Pascal: una presión aplicada se transmite íntegra (prensa hidráulica). Arquímedes: el empuje es el peso del fluido desalojado.`, f: [R`E=\rho_{fl}V_{sum}g`]},
      {t: 'Hidrodinámica', p: R`Continuidad: el caudal $Q=Sv$ es constante, así que el fluido acelera en los estrechamientos. Bernoulli es la conservación de la energía por unidad de volumen.`, f: [R`S_1v_1=S_2v_2,\qquad p+\tfrac12\rho v^2+\rho gh=\text{cte}`, R`v=\sqrt{2gh}\ \text{(Torricelli)}`]}
    ],
    met: ['Elige dos puntos de la misma línea de corriente.', 'Escribe Bernoulli entre ellos y usa continuidad para relacionar velocidades.', 'Si un punto está abierto al aire, su presión es la atmosférica.'],
    ej: {e: R`Un depósito abierto tiene un orificio $5$ m por debajo de la superficie. ¿A qué velocidad sale el agua? ($g=10$ m/s²)`, pasos: [R`Torricelli: $v=\sqrt{2gh}=\sqrt{2\cdot10\cdot5}$.`], sol: R`$v=10$ m/s`}
  },
  'f-ond': {
    res: R`Movimiento armónico simple, péndulos, ondas mecánicas, sonido y efecto Doppler.`,
    esq: 'onda',
    src: 'pr',
    sec: [
      {t: 'MAS', p: R`$x=A\sin(\omega t+\varphi)$. La aceleración es $-\omega^2x$: máxima en los extremos y nula en el centro, justo al revés que la velocidad. La energía total, $\frac12kA^2$, no depende de la masa.`, f: [R`T=2\pi\sqrt{m/k},\qquad T=2\pi\sqrt{L/g},\qquad v_{max}=A\omega`]},
      {t: 'Ondas', p: R`$y=A\sin(kx-\omega t)$ con $k=\frac{2\pi}{\lambda}$ y $v=\lambda f$. La velocidad depende del medio, no de la fuente. En una cuerda, $v=\sqrt{T/\mu}$.`},
      {t: 'Sonido y Doppler', p: R`La intensidad cae con el cuadrado de la distancia. El nivel se mide en decibelios: multiplicar la intensidad por 10 suma 10 dB. Doppler: al acercarse fuente y observador, se oye más agudo.`, f: [R`\beta=10\log\tfrac{I}{I_0},\qquad f'=f\,\tfrac{v\pm v_O}{v\mp v_F}`]}
    ],
    met: ['Identifica amplitud, pulsación y fase a partir de la ecuación.', 'En Doppler, usa el signo de arriba cuando se acercan.'],
    ej: {e: R`Una ambulancia emite a $500$ Hz y se acerca a $20$ m/s a un observador quieto ($v_{sonido}=340$ m/s). ¿Qué frecuencia oye?`, pasos: [R`Fuente que se acerca: $f'=f\frac{v}{v-v_F}=500\cdot\frac{340}{320}$.`], sol: R`$f'\approx531$ Hz`}
  },
  'f-grav': {
    res: R`Ley de gravitación universal, campo y potencial gravitatorio, órbitas, velocidad de escape y leyes de Kepler.`,
    src: 'pr',
    sec: [
      {t: 'Ley de gravitación', p: R`Siempre atractiva y proporcional a las masas. Conviene escribir $GM=g_0R^2$ para no necesitar $G$ ni la masa de la Tierra.`, f: [R`F=\tfrac{GMm}{r^2},\qquad g(r)=\tfrac{GM}{r^2},\qquad g_0R^2=GM`]},
      {t: 'Órbitas', p: R`En una órbita circular, la gravedad hace de fuerza centrípeta. La energía de un satélite en órbita es negativa e igual a la mitad de su energía potencial.`, f: [R`v_{orb}=\sqrt{GM/r},\qquad E=-\tfrac{GMm}{2r},\qquad v_{esc}=\sqrt{2GM/R}`, R`T^2=\tfrac{4\pi^2}{GM}r^3\ \text{(Kepler)}`]}
    ],
    met: ['Iguala gravedad a $mv^2/r$ para órbitas circulares.', 'Para cambios de órbita o escape, usa conservación de la energía.', 'Recuerda que $r$ se mide desde el centro del planeta: $r=R+h$.'],
    ej: {e: R`Velocidad orbital de un satélite a una altura igual al radio terrestre ($g_0=9{,}8$ m/s², $R=6370$ km).`, pasos: [R`$r=2R$. $v=\sqrt{\frac{GM}{2R}}=\sqrt{\frac{g_0R}{2}}$.`, R`$v=\sqrt{\frac{9{,}8\cdot6{,}37\cdot10^6}{2}}\approx\sqrt{3{,}12\cdot10^7}$.`], sol: R`$v\approx5{,}6$ km/s`}
  },
  'f-cal': {
    res: R`Temperatura, calor específico y latente, equilibrio térmico, dilatación y los tres mecanismos de transmisión del calor.`,
    src: 'pr',
    sec: [
      {t: 'Calor y cambios de estado', p: R`Para calentar sin cambiar de estado, $Q=mc\Delta T$. Durante un cambio de estado la temperatura no varía y $Q=mL$. En una mezcla aislada, el calor cedido por los cuerpos calientes es el que ganan los fríos.`, f: [R`Q=mc\Delta T,\qquad Q=mL,\qquad \sum Q_i=0`]},
      {t: 'Transmisión', p: R`Conducción (contacto, ley de Fourier), convección (movimiento del fluido) y radiación (ondas electromagnéticas, ley de Stefan-Boltzmann).`, f: [R`\dot Q=\tfrac{kA\Delta T}{L},\qquad P=\sigma\varepsilon AT^4`]},
      {t: 'Dilatación', p: R`Lineal $\Delta L=\alpha L_0\Delta T$; volumétrica con $\beta\approx3\alpha$.`}
    ],
    met: ['Plantea $\\sum Q=0$ con cada $Q$ con su signo.', 'Si hay hielo o vapor, comprueba si llega a cambiar de estado completo.'],
    ej: {e: R`Se mezclan $200$ g de agua a $80$ °C con $300$ g a $20$ °C. ¿Temperatura final?`, pasos: [R`$200(T-80)+300(T-20)=0$ (el calor específico se simplifica).`, R`$500T=16000+6000$.`], sol: R`$T=44$ °C`}
  },
  'f-em': {
    res: R`Ondas electromagnéticas, espectro y óptica geométrica: reflexión, refracción, reflexión total, espejos y lentes.`,
    src: 'pr',
    sec: [
      {t: 'Ondas electromagnéticas', p: R`Son transversales, con $\vec E$ y $\vec B$ perpendiculares entre sí y a la dirección de propagación. En el vacío viajan a $c=3\cdot10^8$ m/s y $E=cB$.`},
      {t: 'Refracción', p: R`Al pasar a un medio más denso, la luz se acerca a la normal. Del denso al menos denso existe un ángulo límite a partir del cual hay reflexión total.`, f: [R`n=\tfrac cv,\qquad n_1\sin\theta_1=n_2\sin\theta_2,\qquad \sin\theta_L=\tfrac{n_2}{n_1}`]},
      {t: 'Lentes', p: R`Ecuación de las lentes delgadas con el convenio de signos habitual y potencia en dioptrías $P=1/f'$.`, f: [R`\tfrac1{s'}-\tfrac1s=\tfrac1{f'},\qquad \beta=\tfrac{s'}{s}`]}
    ],
    met: ['Dibuja la normal en el punto de incidencia.', 'Los ángulos se miden desde la normal, no desde la superficie.'],
    ej: {e: R`Un rayo pasa del aire al agua ($n=1{,}33$) con $30^\circ$ de incidencia. ¿Ángulo de refracción?`, pasos: [R`$\sin\theta_2=\frac{\sin30^\circ}{1{,}33}=\frac{0{,}5}{1{,}33}\approx0{,}376$.`], sol: R`$\theta_2\approx22{,}1^\circ$`}
  }
};
