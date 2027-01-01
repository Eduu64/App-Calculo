// Técnicas del temario de Ingenieros que faltaban en el laboratorio. Números nuevos en cada ejercicio y comprobación por otro camino.
import {Q, X, PI, RA, EX, LN, Tx, Pt, lin, poli, tx, par, ej, mat, vmat, det, mul, cerca, integral, rk, der, der2, descarta, nz, distintos, mcd, cruz, dot, dec, pot, ex} from './base.js';

const M2 = (r, l) => { const h = l < 3 ? 3 : 5; return [[nz(r, -h, h), nz(r, -h, h)], [nz(r, -h, h), nz(r, -h, h)]]; };

/** Determinante de una expresión con matrices. */
export function detExpresion(r, l) {
  const n = l < 3 ? 2 : r.pick([2, 3]), k = r.int(2, 3), a = nz(r, -5, 5), b = r.int(2, 5), ok = Q(k ** n * a * a, b);
  return ej({q: `$A$ y $B$ son matrices de orden ${n} con $\\det A=${a}$ y $\\det B=${b}$. Calcula el determinante.`, p: `\\det\\left(${k}\\,A^2B^{-1}\\right)`, ok,
    mal: [[Q(k * a * a, b), `El escalar sale una vez por fila: es $${k}^${n}$, no $${k}$.`], [Q(k ** n * a * a * b), 'La inversa divide entre $\\det B$.'], [Q(k ** n * 2 * a, b), 'El cuadrado de la matriz eleva al cuadrado el determinante, no lo duplica.'], [Q(k * n * a * a, b), 'Has multiplicado por el orden en lugar de elevar.'], [Q(-(k ** n) * a * a, b), 'Signo cambiado.']],
    s: [['Escalar', `Cada una de las ${n} filas aporta un factor: $${k}^${n}=${k ** n}$.`], ['Producto e inversa', `$\\det A^2=(${a})^2=${a * a}$ y $\\det B^{-1}=\\frac{1}{${b}}$.`]],
    i: 'Determinante de un producto: se multiplican los determinantes y el escalar sale elevado al orden.', m: 1, c: () => { const D = (d, i) => Array.from({length: n}, (_, x) => Array.from({length: n}, (_, y) => x === y ? (x === 0 ? d : 1) : x > y ? i + x : 0)); const A = D(a, 1); return cerca(k ** n * det(mul(A, A)) / det(D(b, 2)), ok.v); }});
}
/** Determinante de Vandermonde. */
export function vandermonde(r, l) {
  const [a, b, c] = distintos(r, 3, l < 3 ? 1 : -3, l < 3 ? 5 : 6, [0]), v = (b - a) * (c - a) * (c - b), A = [[1, 1, 1], [a, b, c], [a * a, b * b, c * c]];
  return ej({q: 'Calcula el determinante sin desarrollarlo.', p: vmat(A), ok: Q(v),
    mal: [[Q(-v), 'El orden de las restas es siempre el de la derecha menos el de la izquierda.'], [Q(a * b * c || 7), 'Has multiplicado los tres números.'], [Q((b - a) * (c - b)), 'Falta la resta entre el tercero y el primero.'], [Q((a + b) * (a + c) * (b + c) || 11), 'Son restas, no sumas.'], [Q(0), 'Solo es cero si dos números coinciden.']],
    s: [['Reconocer', 'Las filas son las potencias 0, 1 y 2 de tres números: es de Vandermonde.'], ['Fórmula', `$(b-a)(c-a)(c-b)=${par(b - a)}\\cdot${par(c - a)}\\cdot${par(c - b)}$.`]],
    i: 'Filas de unos, números y sus cuadrados: producto de diferencias.', m: 1, c: () => det(A) === v});
}
/** Teorema de Cayley-Hamilton en orden 2. */
export function cayley(r, l) {
  const A = M2(r, l), t = A[0][0] + A[1][1], d = det(A); if (!t || !d || t === -d) descarta(); const B = mul(A, A);
  return ej({q: 'Halla $(\\alpha,\\beta)$ para que se cumpla $A^2=\\alpha A+\\beta I$.', p: `A=${mat(A)}`, ok: Pt(t, -d),
    mal: [[Pt(t, d), 'El determinante pasa al otro lado con signo contrario.'], [Pt(-t, d), 'Son los coeficientes del polinomio, sin despejar $A^2$.'], [Pt(-d, t), 'Traza y determinante están cambiados.'], [Pt(-t, -d), 'Signo de la traza cambiado.']],
    s: [['Polinomio característico', `$\\lambda^2${t < 0 ? '+' : '-'}${Math.abs(t) === 1 ? '' : Math.abs(t)}\\lambda${d < 0 ? '-' : '+'}${Math.abs(d)}=0$.`], ['Cayley-Hamilton', 'La matriz cumple su propia ecuación: $A^2=\\operatorname{tr}(A)\\,A-\\det(A)\\,I$.']],
    i: 'Potencias de una matriz en función de ella misma: usa el polinomio característico.', m: 1.5, c: () => A.every((f, i) => f.every((x, j) => B[i][j] === t * x - (i === j ? d : 0)))});
}
/** Diferencia de raíces en el infinito. */
export function diferenciaRaices(r, l) {
  const c = r.int(1, l < 3 ? 1 : 3), a = nz(r, -6, 8), b = r.int(-6, 8); if (a === b) descarta(); const ok = Q(a - b, 2 * c), f = x => (a - b) * x / (Math.sqrt(c * c * x * x + a * x) + Math.sqrt(c * c * x * x + b * x));
  const P = k => lin([[c * c, 'x^2'], [k, 'x']]);
  return ej({q: 'Calcula el límite.', p: `\\lim_{x\\to+\\infty}\\left(\\sqrt{${P(a)}}-\\sqrt{${P(b)}}\\right)`, ok,
    mal: [[Q(0), 'Infinito menos infinito no es cero: hay que operar.'], [Q(a - b, c), 'En el denominador se suman dos raíces: falta un 2.'], [Q(b - a, 2 * c), 'Signo cambiado al multiplicar por el conjugado.'], [Q(a + b, 2 * c), 'Los términos en $x$ se restan.'], [Q(a - b, 2 * c * c + 1), 'La raíz de $c^2x^2$ es $cx$.']],
    s: [['Conjugado', `Numerador: $${lin([[a - b, 'x']])}$.`], ['Denominador', `La suma de raíces se comporta como $${2 * c}x$.`], ['Dividir', 'Se divide todo entre $x$ y se pasa al límite.']],
    i: 'Infinito menos infinito con raíces: multiplica y divide por el conjugado.', m: 1.5, c: () => cerca(f(1e9), ok.v)});
}
/** Parámetro que hace continua una función a trozos. */
export function continuidad(r, l) {
  const a = nz(r, 2, l < 3 ? 5 : 9), b = nz(r, 2, l < 3 ? 4 : 9), t = r.pick(['sin', 'cos', 'exp']), ok = t === 'sin' ? Q(a, b) : t === 'cos' ? Q(a * a, 2 * b) : Q(a, b);
  const N = {sin: `\\sin ${a}x`, cos: `1-\\cos ${a}x`, exp: `e^{${a}x}-1`}[t], D = t === 'cos' ? `${b}x^2` : `${b}x`, f = x => ({sin: Math.sin(a * x), cos: 2 * Math.sin(a * x / 2) ** 2, exp: Math.expm1(a * x)}[t]) / (b * (t === 'cos' ? x * x : x));
  return ej({q: 'Halla el valor de $k$ que hace continua la función en $x=0$.', p: `f(x)=\\begin{cases}\\dfrac{${N}}{${D}}&x\\neq0\\\\k&x=0\\end{cases}`, ok,
    mal: [[Q(0), 'El numerador y el denominador se anulan a la vez: el cociente no es cero.'], [Q(1), 'Ese es el límite sin contar los coeficientes.'], [Q(b, a), 'La fracción está invertida.'], t === 'cos' ? [Q(a * a, b), 'Falta el $\\frac12$ de $1-\\cos u\\sim\\frac{u^2}{2}$.'] : [Q(a * a, b), 'El coeficiente aparece una sola vez.'], t === 'cos' ? [Q(a, 2 * b), 'El coeficiente va al cuadrado.'] : [Q(a, 2 * b), 'Sobra un $\\frac12$.']],
    s: [['Condición', '$k$ tiene que ser igual al límite en cero.'], ['Equivalencia', {sin: `$\\sin ${a}x\\sim${a}x$.`, cos: `$1-\\cos ${a}x\\sim\\frac{${a * a}x^2}{2}$.`, exp: `$e^{${a}x}-1\\sim${a}x$.`}[t]]],
    i: 'Continuidad en un punto: el valor de la función es el límite.', m: 1, c: () => cerca(f(1e-5), ok.v, 1e-4)});
}
/** Derivada de una curva en paramétricas. */
export function parametrica(r, l) {
  const a = r.int(1, 3), b = nz(r, -4, 5), c = r.int(1, 4), t = l < 3 ? r.int(1, 2) : nz(r, -2, 3), dx = 2 * a * t + b, dy = 3 * c * t * t; if (!dx) descarta();
  return ej({q: `Calcula la pendiente $\\frac{dy}{dx}$ en el punto $t=${t}$.`, p: `x=${lin([[a, 't^2'], [b, 't']])},\\qquad y=${lin([[c, 't^3']])}`, ok: Q(dy, dx),
    mal: [[Q(dx, dy), 'Has dividido al revés: es $y\'(t)$ entre $x\'(t)$.'], [Q(dy), 'Falta dividir entre $x\'(t)$.'], [a * t * t + b * t ? Q(c * t ** 3, a * t * t + b * t) : Q(dy + 1), 'Has dividido las coordenadas y no las derivadas.'], [Q(dy * dx), 'Se dividen, no se multiplican.'], [Q(-dy, dx), 'Signo cambiado.']],
    s: [['Derivar', `$x'=${lin([[2 * a, 't'], [b]])}$, $y'=${lin([[3 * c, 't^2']])}$.`], ['Evaluar', `En $t=${t}$: $x'=${dx}$, $y'=${dy}$.`]],
    i: 'Curva en paramétricas: la pendiente es el cociente de las derivadas respecto a $t$.', m: 1.5, c: () => { const h = 1e-5, x = u => a * u * u + b * u, y = u => c * u ** 3; return cerca((y(t + h) - y(t - h)) / (x(t + h) - x(t - h)), dy / dx, 1e-5); }});
}
/** Optimización: caja o rectángulo inscrito. */
export function optimizar(r, l) {
  const a = 6 * r.int(1, l < 3 ? 3 : 6), ok = Q(2 * a ** 3, 27), f = x => x * (a - 2 * x) ** 2;
  return ej({q: `Con una cartulina cuadrada de lado ${a} se hace una caja sin tapa cortando un cuadrado de lado $x$ en cada esquina. Halla el volumen máximo.`, p: `V(x)=x\\,(${a}-2x)^2`, ok,
    mal: [[Q(a, 6), 'Ese es el valor de $x$, no el volumen.'], [Q(a ** 3, 16), `Has usado $x=\\frac{${a}}{4}$, que no es un punto crítico.`], [Q(a ** 3, 27), 'Falta un factor 2 al sustituir.'], [Q(0), `En $x=${a / 2}$ la derivada también se anula, pero la caja no tiene base.`], [Q(4 * a * a, 9), 'Ese es el área de la base.']],
    s: [['Derivar', `$V'=(${a}-2x)(${a}-6x)$.`], ['Punto crítico válido', `$x=\\frac{${a}}{6}=${a / 6}$; el otro, $x=${a / 2}$, deja la caja sin base.`], ['Sustituir', `$${a / 6}\\cdot${a - a / 3}^2$.`]],
    i: 'Máximo con una sola variable: deriva, descarta los valores sin sentido y sustituye.', m: 2.5, c: () => { let m = 0; for (let i = 1; i < 6000; i++) m = Math.max(m, f(a / 2 * i / 6000)); return cerca(m, ok.v, 1e-5); }});
}
/** Volumen al girar alrededor del eje OY, por tubos. */
export function tubos(r, l) {
  const n = r.int(1, l < 3 ? 3 : 5), k = r.int(1, l < 3 ? 1 : 3), ok = PI(k * n ** 4, 6);
  return ej({q: 'Halla el volumen que se genera al girar alrededor del eje $OY$ el recinto entre la curva y el eje $OX$.', p: `y=${lin([[k * n, 'x'], [-k, 'x^2']])}`, ok,
    mal: [[PI(k * n ** 4, 12), 'Falta el 2 de $2\\pi$.'], [PI(k * k * n ** 5, 30), 'Ese es el volumen al girar alrededor de $OX$.'], [Q(k * n ** 4, 6), 'Falta $\\pi$.'], [PI(k * n ** 3, 3), 'Has olvidado el radio $x$ dentro de la integral.'], [PI(k * n ** 4, 3), 'Revisa la resta $\\frac13-\\frac14=\\frac{1}{12}$.']],
    s: [['Tubos', `$V=2\\pi\\int_0^{${n}}x\\,y\\,dx$.`], ['Integral', `$\\int_0^{${n}}(${lin([[k * n, 'x^2'], [-k, 'x^3']])})\\,dx=${tx(Q(k * n ** 4, 12))}$.`]],
    i: 'Giro alrededor de $OY$ con $y$ en función de $x$: método de los tubos.', m: 2, c: () => cerca(2 * Math.PI * integral(x => x * k * x * (n - x), 0, n), ok.v)});
}
/** Longitud de un arco cuya raíz se simplifica. */
export function longitudArco(r, l) {
  const a = r.int(1, l < 3 ? 3 : 8), ok = Q(2 * ((a + 1) * 1) ** 1, 3).por(RA(a + 1)).menos(Q(2, 3));
  return ej({q: `Calcula la longitud de la curva entre $x=0$ y $x=${a}$.`, p: 'y=\\tfrac23\\,x^{3/2}', ok,
    mal: [[Q(2 * (a + 1), 3).por(RA(a + 1)), 'Falta restar el valor en $x=0$.'], [Q(a + 1).por(RA(a + 1)).menos(1), 'Falta el factor $\\frac23$ al integrar.'], [Q(2 * a, 3).por(RA(a)), 'Esa es la ordenada final, no la longitud.'], [RA(a + 1).menos(1), 'Has evaluado la raíz sin integrarla.'], [Q(2 * (a + 1), 3).por(RA(a + 1)).mas(Q(2, 3)), 'Barrow resta, no suma.']],
    s: [['Derivada', "$y'=\\sqrt{x}$, así que $1+y'^2=1+x$."], ['Integral', `$\\int_0^{${a}}\\sqrt{1+x}\\,dx=\\frac23\\left[(1+x)^{3/2}\\right]_0^{${a}}$.`]],
    i: "Longitud de arco: $\\int\\sqrt{1+y'^2}\\,dx$.", m: 2, c: () => cerca(integral(x => Math.sqrt(1 + x), 0, a), ok.v)});
}
/** Volumen entre dos paraboloides. */
export function paraboloides(r, l) {
  const c = r.int(1, l < 3 ? 1 : 2), e = r.int(1, l < 3 ? 1 : 2), k = r.int(1, 4), h = k * (c + e), ok = PI(k * k * (c + e), 2), S = '(x^2+y^2)', z = (q, s = '') => q === 1 ? (s ? '-x^2-y^2' : 'x^2+y^2') : `${s}${q}${S}`;
  return ej({q: 'Calcula el volumen del sólido limitado por las dos superficies.', p: `z=${z(c)},\\qquad z=${h}${z(e, '-')}`, ok,
    mal: [[PI(k * k * (c + e)), 'Falta el $\\frac12$: revisa la integral de $r^3$.'], [PI(k * k * (c + e), 4), 'Sobra un $\\frac12$: el ángulo recorre $2\\pi$.'], [Q(k * k * (c + e), 2), 'Falta $\\pi$.'], [PI(h * k), 'Has multiplicado la base por la altura máxima.'], [PI(k * k * c, 2), 'Solo has contado la superficie inferior.']],
    s: [['Intersección', `$${c + e === 2 ? '2' : c + e}r^2=${h}$, es decir, $r^2=${k}$.`], ['Cilíndricas', `$V=2\\pi\\int_0^{\\sqrt{${k}}}(${h}-${c + e}r^2)\\,r\\,dr$.`], ['Integrar', `$2\\pi\\left(${tx(Q(h * k, 2))}-${tx(Q((c + e) * k * k, 4))}\\right)$.`]],
    i: 'Sólido de revolución entre superficies: cilíndricas y altura de techo menos suelo.', m: 2.5, c: () => cerca(2 * Math.PI * integral(x => (h - (c + e) * x * x) * x, 0, Math.sqrt(k)), ok.v)});
}
/** Mínima distancia con un multiplicador. */
export function minimoPlano(r, l) {
  const n = l < 3 ? r.pick([[1, 2, 2], [2, 1, 2], [2, 2, 1]]) : distintos(r, 3, -3, 4, [0]), d = r.int(2, 9), s = dot(n, n), ok = Q(d * d, s);
  return ej({q: 'Halla el mínimo de la función sobre el plano.', p: `f=x^2+y^2+z^2,\\qquad ${lin(n.map((c, i) => [c, 'xyz'[i]]))}=${d}`, ok,
    mal: [[Q(d, s), 'Ese es el factor de proporcionalidad: falta sustituirlo en $f$.'], [RA(s, d, s), 'Esa es la distancia; la función es su cuadrado.'], [Q(d * d), 'Falta dividir entre $|n|^2$.'], [Q(0), 'El origen no está en el plano.'], [Q(d * d, s * 2), 'Sobra un factor 2 del multiplicador.']],
    s: [['Multiplicador', `$(x,y,z)=t\\,(${n.join(',')})$: el punto está en la dirección normal.`], ['Condición', `$${s}t=${d}$, $t=${tx(Q(d, s))}$.`], ['Valor', `$f=t^2\\cdot${s}$.`]],
    i: 'Mínimo de una suma de cuadrados sobre un plano: es la distancia al origen al cuadrado.', m: 2, c: () => { const p = n.map(c => c * d / s), w = cruz(n, [1, 2, 4]); return cerca(dot(n, p), d) && cerca(dot(p, p), ok.v) && [.1, -.1].every(t => dot(p.map((x, i) => x + t * w[i]), p.map((x, i) => x + t * w[i])) > ok.v - 1e-12); }});
}
/** Suma de una serie aritmético-geométrica. */
export function seriePeso(r, l) {
  const d = r.int(2, l < 3 ? 7 : 9), n = l < 3 ? 1 : r.int(1, d - 1); if (mcd(n, d) > 1) descarta(); const ok = Q(n * d, (d - n) ** 2), x = n / d;
  return ej({q: 'Calcula la suma de la serie.', p: `\\sum_{n=1}^{\\infty}n\\left(\\frac{${n}}{${d}}\\right)^n`, ok,
    mal: [[Q(n, d - n), 'Esa es la suma sin el factor $n$.'], [Q(d * d, (d - n) ** 2), 'Falta multiplicar por la razón.'], [Q(n * d, d - n), 'El denominador va al cuadrado.'], [Q(d, d - n), 'Esa es la serie geométrica desde cero.'], [Q(n * n, (d - n) ** 2), 'Sobra una razón.']],
    s: [['Derivar la geométrica', '$\\sum_{n\\ge0}x^n=\\frac{1}{1-x}$ da $\\sum n\\,x^{n-1}=\\frac{1}{(1-x)^2}$.'], ['Multiplicar por $x$', `$\\frac{x}{(1-x)^2}$ con $x=\\frac{${n}}{${d}}$.`]],
    i: 'Serie geométrica con un factor $n$: derivada de la geométrica.', m: 2, c: () => { let s = 0; for (let i = 1; i < 900; i++) s += i * x ** i; return cerca(s, ok.v); }});
}
/** Serie exponencial reconocida. */
export function serieExponencial(r, l) {
  const a = nz(r, l < 3 ? 1 : -4, 5), k = r.int(0, 1), ok = k ? EX(a, a) : EX(a).menos(1);
  return ej({q: 'Calcula la suma de la serie.', p: `\\sum_{n=1}^{\\infty}\\frac{${k ? 'n\\,' : ''}${a < 0 ? `(${a})` : a === 1 ? '' : a}${a === 1 ? (k ? '' : '1') : '^n'}}{n!}`, ok,
    mal: [[EX(a), k ? 'Falta el factor que sale de simplificar $n$ con $n!$.' : 'La suma empieza en 1: falta restar el término de $n=0$.'], [k ? EX(a, a).menos(1) : EX(a, a), k ? 'El término de $n=0$ ya es cero: no se resta nada.' : 'No hay factor $n$ en el numerador.'], [EX(a).mas(1), 'El término inicial no se suma.'], [Q(a), 'Solo has contado el primer término.'], [EX(a + 1 || 2), 'El exponente es el número que va elevado a $n$.']],
    s: [['Reconocer', '$e^x=\\sum_{n\\ge0}\\frac{x^n}{n!}$.'], k ? ['Simplificar', `$\\frac{n}{n!}=\\frac{1}{(n-1)!}$: sale un factor $${a}$.`] : ['Ajustar el inicio', 'Se resta el término de $n=0$, que vale 1.']],
    i: 'Un factorial en el denominador: serie de la exponencial.', m: 1.5, c: () => { let s = 0, t = 1; for (let n = 1; n < 80; n++) { t *= a / n; s += (k ? n : 1) * t; } return cerca(s, ok.v); }});
}
/** Argumento de un producto o de una potencia. */
export function argumento(r, l) {
  const A = {'1+i': [1, 4], '1-i': [-1, 4], '-1+i': [3, 4], '\\sqrt3+i': [1, 6], '1+\\sqrt3\\,i': [1, 3], '\\sqrt3-i': [-1, 6]}, k = Object.keys(A), a = r.pick(k), n = r.int(2, l < 3 ? 3 : 7), [p, q] = A[a]; let N = p * n, D = q; while (N / D > 1) N -= 2 * D; while (N / D <= -1) N += 2 * D; if (!N) descarta();
  const T = {'1+i': [1, 1], '1-i': [1, -1], '-1+i': [-1, 1], '\\sqrt3+i': [3 ** .5, 1], '1+\\sqrt3\\,i': [1, 3 ** .5], '\\sqrt3-i': [3 ** .5, -1]}[a];
  return ej({q: 'Halla el argumento principal, en $(-\\pi,\\pi]$.', p: `z=\\left(${a}\\right)^{${n}}`, ok: PI(N, D),
    mal: [[PI(p, q), 'Ese es el argumento de la base: falta multiplicarlo por el exponente.'], [PI(-N, D), 'Signo cambiado.'], [PI(p * n, q), 'Está fuera del intervalo: resta vueltas completas.'], [N < 0 ? PI(N + D, D) : PI(N - D, D), 'Has sumado o restado media vuelta, no una entera.'], [PI(p, q * n), 'El exponente multiplica, no divide.'], [Q(0), 'El resultado no es un número real positivo.']],
    s: [['Argumento de la base', `$${tx(PI(p, q))}$.`], ['De Moivre', `Se multiplica por ${n}: $${tx(PI(p * n, q))}$.`], ['Reducir', 'Se suman o restan múltiplos de $2\\pi$ hasta entrar en el intervalo.']],
    i: 'Potencia de un complejo: el argumento se multiplica por el exponente.', m: 1, c: () => { let x = 1, y = 0; for (let i = 0; i < n; i++) [x, y] = [x * T[0] - y * T[1], x * T[1] + y * T[0]]; const w = Math.atan2(y, x); return cerca(w, N * Math.PI / D) || cerca(w + 2 * Math.PI, N * Math.PI / D); }});
}
/** Ecuación homogénea de primer orden. */
export function homogenea(r, l) {
  const k = nz(r, l < 3 ? 1 : -4, 5), c = l < 3 ? r.int(0, 2) : r.int(-3, 4), E = r.pick([1, 2]), ok = EX(E, c + k * E);
  if (c + k * E === 0) descarta();
  return ej({q: `Resuelve con $y(1)=${c}$ y calcula $y(${E === 1 ? 'e' : 'e^2'})$.`, p: `y'=\\frac{y}{x}${k < 0 ? '-' : '+'}${Math.abs(k)}`, ok,
    mal: [[Q(c + k * E), 'Falta multiplicar por $x$: la solución es $y=x\\,u$.'], [EX(E, k * E || 3), 'Falta la constante que da la condición inicial.'], [EX(E, c - k * E || 4), 'Signo cambiado al integrar $u$.'], [EX(E, c + k), 'Has sustituido mal el logaritmo.'], [EX(E, 2 * (c + k * E)), 'Sobra un factor 2.'], [EX(E, c || 5), 'Has olvidado el término con logaritmo.']],
    s: [['Cambio', "$y=ux$, $y'=u+xu'$."], ['Separar', `$xu'=${k}$, luego $u=${lin([[k, '\\ln x'], [c]])}$.`], ['Deshacer', `$y=x\\,(${lin([[k, '\\ln x'], [c]])})$.`]],
    i: "La derivada depende solo de $y/x$: cambio $y=ux$.", m: 2, c: () => { const x = Math.exp(E); return cerca(rk((t, y) => y / t + k, 1, c, x, 600), ok.v); }});
}
/** Ecuación exacta. */
export function exacta(r, l) {
  const a = r.int(1, 4), b = nz(r, l < 3 ? 1 : -4, 4), x = r.int(1, 2), y = r.int(1, l < 3 ? 2 : 3), ok = Q(a * x * x + b * x * y + y * y);
  if (!ok.t.length) descarta();
  return ej({q: `La solución que pasa por $(${x},${y})$ tiene la forma $U(x,y)=C$ con $U(0,0)=0$ y $U_y=${lin([[b, 'x'], [2, 'y']])}$. Halla $C$.`, p: `(${lin([[2 * a, 'x'], [b, 'y']])})\\,dx+(${lin([[b, 'x'], [2, 'y']])})\\,dy=0`, ok,
    mal: [[Q(a * x * x + 2 * b * x * y + y * y), 'El término cruzado aparece en las dos integrales, pero se cuenta una vez.'], [Q(a * x * x + y * y), 'Falta el término cruzado.'], [Q(2 * a * x + b * y + b * x + 2 * y), 'Has evaluado los coeficientes y no el potencial.'], [Q(0), 'La curva no pasa por el origen.'], [Q(2 * a * x * x + b * x * y + 2 * y * y), 'Falta dividir al integrar.']],
    s: [['Comprobar', `$M_y=N_x=${b}$: es exacta.`], ['Potencial', `$U=${lin([[a, 'x^2'], [b, 'xy'], [1, 'y^2']])}$.`], ['Condición', `Se sustituye $(${x},${y})$.`]],
    i: '$M_y=N_x$: busca un potencial.', m: 2, c: () => cerca(integral(t => (2 * a * x * t + b * y * t) * x + (b * x * t + 2 * y * t) * y, 0, 1), ok.v)});
}
/** Estabilidad de un sistema plano. */
export function estabilidad(r, l) {
  const A = M2(r, l), t = A[0][0] + A[1][1], d = det(A), D = t * t - 4 * d; if (!d || !D || (!t && d > 0 && l < 2)) descarta();
  const N = {silla: 'Punto de silla, inestable', ne: 'Nodo estable', ni: 'Nodo inestable', fe: 'Foco estable', fi: 'Foco inestable', c: 'Centro'}, k = d < 0 ? 'silla' : D > 0 ? (t < 0 ? 'ne' : 'ni') : t === 0 ? 'c' : t < 0 ? 'fe' : 'fi';
  const por = {silla: 'Haría falta un determinante negativo.', ne: 'Haría falta traza negativa y autovalores reales.', ni: 'Haría falta traza positiva y autovalores reales.', fe: 'Haría falta traza negativa y autovalores complejos.', fi: 'Haría falta traza positiva y autovalores complejos.', c: 'Haría falta traza nula y determinante positivo.'};
  return ej({q: 'Clasifica el origen del sistema.', p: `X'=${mat(A)}X`, ok: Tx(N[k]), mal: r.pick([['silla', 'ne', 'fi', 'fe', 'ni'], ['fe', 'ni', 'silla', 'c'], ['ni', 'fi', 'ne', 'silla']]).concat('c', 'fe', 'ne').filter((x, i, a) => x !== k && a.indexOf(x) === i).map(x => [Tx(N[x]), por[x]]),
    s: [['Traza y determinante', `$T=${t}$, $D=${d}$.`], ['Discriminante', `$T^2-4D=${D}$: autovalores ${D > 0 ? 'reales' : 'complejos'}.`], ['Signos', d < 0 ? 'Determinante negativo: un autovalor de cada signo.' : t < 0 ? 'Traza negativa: las soluciones se acercan.' : t > 0 ? 'Traza positiva: las soluciones se alejan.' : 'Traza nula: órbitas cerradas.']],
    i: 'Tipo de punto crítico: basta la traza y el determinante.', m: 1.5, c: () => { const f = Math.sqrt(Math.abs(D)) / 2; return k === 'silla' ? (t / 2 + f) * (t / 2 - f) < 0 : D > 0 ? Math.sign(t / 2 + f) === Math.sign(t / 2 - f) && Math.sign(t) === (k === 'ne' ? -1 : 1) : true; }});
}
/** Suma numérica a partir de Parseval o de un punto. */
export function sumaFourier(r, l) {
  const k = r.int(1, l < 3 ? 3 : 8), t = r.pick(['todo', 'impar', 'alterna']), ok = PI(k, {todo: 6, impar: 8, alterna: 12}[t], 2);
  const P = {todo: `\\sum_{n=1}^{\\infty}\\frac{${k}}{n^2}`, impar: `\\sum_{n=0}^{\\infty}\\frac{${k}}{(2n+1)^2}`, alterna: `\\sum_{n=1}^{\\infty}\\frac{(-1)^{n+1}\\,${k}}{n^2}`}[t];
  return ej({q: 'Calcula la suma a partir de la serie de Fourier de $x^2$ en $(-\\pi,\\pi)$.', p: P, ok,
    mal: [[PI(k, 6, 2), 'Esa es la suma de todos los términos con signo positivo.'], [PI(k, 8, 2), 'Esa es la suma de los impares.'], [PI(k, 12, 2), 'Esa es la suma con signos alternos.'], [PI(k, 24, 2), 'Esa es la suma de los pares.'], [PI(k, 3, 2), 'Falta un $\\frac12$.']],
    s: [['Serie', '$x^2=\\frac{\\pi^2}{3}+4\\sum\\frac{(-1)^n}{n^2}\\cos nx$.'], {todo: ['Evaluar', 'En $x=\\pi$: $\\pi^2-\\frac{\\pi^2}{3}=4\\sum\\frac{1}{n^2}$.'], impar: ['Evaluar y restar', 'De $\\frac{\\pi^2}{6}$ se quitan los pares, que son la cuarta parte.'], alterna: ['Evaluar', 'En $x=0$: $\\frac{\\pi^2}{3}=4\\sum\\frac{(-1)^{n+1}}{n^2}$.']}[t]],
    i: 'Suma de inversos de cuadrados: evalúa una serie de Fourier conocida.', m: 2, c: () => { let s = 0; const N = 2e4; for (let n = N; n > 0; n--) s += t === 'todo' ? 1 / n / n : t === 'impar' ? 1 / (2 * n - 1) ** 2 : (n % 2 ? 1 : -1) / n / n; if (t === 'todo') s += 1 / N; if (t === 'impar') s += 1 / 4 / N; return cerca(k * s, ok.v, 1e-5); }});
}
/** Teorema de Green. */
export function green(r, l) {
  const a = nz(r, -4, 5), b = nz(r, -4, 5), A = r.int(1, l < 3 ? 3 : 5), B = r.int(1, l < 3 ? 3 : 5), d = b - a; if (!d || a === -b) descarta(); const e = l > 2 && r.int(0, 1), ok = e ? PI(d * A * B) : Q(d * A * B);
  const F = `\\oint_C\\,${lin([[a, 'y\\,dx'], [b, 'x\\,dy']])}`, W = e ? PI : Q;
  return ej({q: e ? `$C$ es la elipse de semiejes ${A} y ${B} recorrida en sentido antihorario. Calcula la circulación.` : `$C$ es el borde del rectángulo de lados ${A} y ${B}, en sentido antihorario. Calcula la circulación.`, p: F, ok,
    mal: [[W((a + b) * A * B), 'Green resta las derivadas: $Q_x-P_y$.'], [W(-d * A * B), 'Signo cambiado: has hecho $P_y-Q_x$.'], [W(2 * d * A * B), 'Revisa el área del recinto.'], [Q(0), 'El campo no es conservativo.'], [e ? Q(d * A * B) : Q(d * (A + B)), e ? 'El área de la elipse lleva $\\pi$.' : 'Hay que usar el área, no la suma de lados.'], [Q(d), 'Falta multiplicar por el área.']],
    s: [['Green', `$Q_x-P_y=${b}-${par(a)}=${d}$.`], ['Área', e ? `$\\pi\\cdot${A}\\cdot${B}$.` : `$${A}\\cdot${B}=${A * B}$.`]],
    i: 'Circulación por una curva plana cerrada: integral doble de $Q_x-P_y$.', m: 1.5, c: () => e ? cerca(integral(t => -a * B * Math.sin(t) * A * Math.sin(t) + b * A * Math.cos(t) * B * Math.cos(t), 0, 2 * Math.PI), ok.v) : cerca(b * A * B - a * B * A, ok.v)});
}
/** Distancia entre dos rectas que se cruzan. */
export function rectasCruzan(r, l) {
  const h = l < 3 ? 2 : 3, u = [r.int(0, h), nz(r, -h, h), nz(r, -h, h)], w = [nz(r, -h, h), r.int(-h, h), r.int(0, h)], P = [r.int(-h, h), nz(r, -h, h), nz(r, -4, 4)], n = cruz(u, w), s = dot(n, n), m = Math.abs(dot(P, n)); if (!s || !m || s > 200) descarta();
  const ok = RA(s, m, s), V = a => `(${a.join(',')})`;
  return ej({q: 'Una recta pasa por el origen con dirección $u$ y otra pasa por $P$ con dirección $v$. Halla la distancia entre ellas.', p: `u=${V(u)},\\quad P=${V(P)},\\quad v=${V(w)}`, ok,
    mal: [[Q(m), 'Falta dividir entre $|u\\times v|$.'], [Q(m, s), 'Se divide entre el módulo, no entre su cuadrado.'], [RA(dot(P, P)), 'Esa es la distancia entre los dos puntos dados.'], [Q(0), 'Las rectas no se cortan: el producto mixto no es cero.'], [RA(s), 'Ese es el módulo de $u\\times v$.'], [RA(s, m, 2 * s), 'Sobra un $\\frac12$.']],
    s: [['Perpendicular común', `$u\\times v=${V(n)}$, de módulo $${tx(RA(s))}$.`], ['Producto mixto', `$|P\\cdot(u\\times v)|=${m}$.`], ['Dividir', 'La distancia es la proyección de $P$ sobre la perpendicular común.']],
    i: 'Rectas que se cruzan: producto mixto partido por el módulo del vectorial.', m: 2.5, c: () => { const a = dot(u, u), b = dot(u, w), c = dot(w, w), d = dot(u, P), e = dot(w, P), D = a * c - b * b, t = (c * d - b * e) / D, q = (b * d - a * e) / D, v = P.map((x, i) => x + q * w[i] - t * u[i]); return cerca(Math.hypot(...v), ok.v); }});
}
/** Volumen de un tetraedro. */
export function tetraedro(r, l) {
  const h = l < 3 ? 3 : 4, A = [0, 1, 2].map(() => [r.int(-h, h), r.int(-h, h), r.int(-h, h)]), v = Math.abs(det(A)); if (!v) descarta(); const V = a => `(${a.join(',')})`;
  return ej({q: 'Calcula el volumen del tetraedro con vértices en el origen y en los tres puntos.', p: A.map((a, i) => `${'ABC'[i]}=${V(a)}`).join(',\\quad '), ok: Q(v, 6),
    mal: [[Q(v), 'Ese es el volumen del paralelepípedo.'], [Q(v, 3), 'Es la sexta parte, no la tercera.'], [Q(v, 2), 'El $\\frac12$ es para el área del triángulo.'], [Q(v, 4), 'El tetraedro es la sexta parte del paralelepípedo.']],
    s: [['Producto mixto', `$\\det=${det(A)}$.`], ['Sexta parte', `$V=\\frac{${v}}{6}$.`]],
    i: 'Tetraedro con un vértice en el origen: un sexto del producto mixto.', m: 1.5, c: () => cerca(Math.abs(dot(A[0], cruz(A[1], A[2]))) / 6, v / 6)});
}
/** Regla de los trapecios. */
export function trapecios(r, l) {
  const c = [r.int(1, 2), r.int(-2, 3), r.int(0, 4)], n = l < 3 ? 2 : r.pick([2, 4]), b = n * r.int(1, 2), h = b / n, f = x => c[0] * x * x + c[1] * x + c[2], y = Array.from({length: n + 1}, (_, i) => f(i * h)), S = y.reduce((a, x) => a + x, 0), I = Q(c[0] * b ** 3, 3).mas(Q(c[1] * b * b, 2)).mas(c[2] * b), ok = Q(h * (2 * S - y[0] - y[n]), 2);
  return ej({q: `Aproxima la integral con la regla de los trapecios y ${n} subintervalos.`, p: `\\int_0^{${b}}\\left(${poli(c)}\\right)dx`, ok,
    mal: [[I, 'Ese es el valor exacto: la regla de los trapecios se pasa en funciones convexas.'], [Q(h * S), 'Los extremos llevan peso $\\frac12$.'], [Q(h * (2 * S - y[0] - y[n])), 'Falta el $\\frac12$.'], [Q(h * (S - y[0])), 'Has sumado rectángulos por la derecha.'], [Q(h * (S - y[n])), 'Has sumado rectángulos por la izquierda.']],
    s: [['Nodos', `$h=${h}$, valores ${y.map(x => `$${x}$`).join(', ')}.`], ['Regla', '$\\frac h2\\left(y_0+2y_1+\\dots+y_n\\right)$.']],
    i: 'Trapecios: extremos con peso 1 e interiores con peso 2, todo por $\\frac h2$.', m: 1.5, c: () => cerca(y.slice(1).reduce((s, v, i) => s + h * (v + y[i]) / 2, 0), ok.v)});
}
/** Un paso del método de la secante. */
export function secante(r, l) {
  const a = r.int(1, l < 3 ? 3 : 5), b = a + r.int(1, 2), N = r.int(2, 30), f = x => x * x - N; if (f(a) * f(b) === 0 || a * b === -N) descarta(); const ok = Q(a * b + N, a + b);
  return ej({q: `Aplica un paso del método de la secante con $x_0=${a}$ y $x_1=${b}$.`, p: `x^2=${N}`, ok,
    mal: [[Q(b * b + N, 2 * b), 'Ese es un paso de Newton desde $x_1$.'], [Q(a + b, 2), 'Ese es el punto medio: bisección.'], [Q(a * b - N, a + b), 'Signo cambiado en la corrección.'], [Q(a * a + N, 2 * a), 'Ese es un paso de Newton desde $x_0$.'], [RA(N), 'Esa es la raíz exacta, no la aproximación pedida.']],
    s: [['Valores', `$f(${a})=${f(a)}$, $f(${b})=${f(b)}$.`], ['Pendiente de la cuerda', `$\\frac{${f(b)}-${par(f(a))}}{${b}-${a}}=${a + b}$.`], ['Paso', `$x_2=${b}-\\frac{${f(b)}}{${a + b}}$.`]],
    i: 'Secante: Newton con la pendiente de la cuerda.', m: 1.5, c: () => cerca(b - f(b) * (b - a) / (f(b) - f(a)), ok.v)});
}
