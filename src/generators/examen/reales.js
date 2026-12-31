// Tipos que han caído en los ejercicios de problemas (2010, 2011 y 2019) y que faltaban en el laboratorio.
// Los números son nuevos en cada ejercicio; la estructura es la del examen.
import {Q, PI, EX, X, lin, tx, R, Pr, Fn, ej, cerca, integral, rk, mat, mul, sistema, derivaA, descarta, der} from './base.js';

const poto = (b, n) => `${b}^{${n}}`;

/** Sistema con parámetro que debe tener una solución con y dada (2010 y 2011). */
export function valorParametro(r, l) {
  const t = l < 3 ? r.pick([1, 2, 3]) : r.pick([-3, -2, -1, 1, 2, 3, 4]), q = r.int(l < 3 ? 0 : -3, 3), p = q + t, k = r.pick([-3, -2, 2, 3, 4]);
  const a = Q(-1).menos(Q(t, k)), v = a.v;
  if (Math.abs(v) === 1) descarta();
  return ej({q: `Halla el valor de $a$, distinto de 1, para el que el sistema tiene una solución con $y=${k}$.`,
    p: sistema([`x-ay=${p}`, `ax-y=${lin([[q, 'a'], [t]])}`]), ok: R(`a=${tx(a)}`, v),
    mal: [[R(`a=${tx(Q(1).menos(Q(t, k)))}`, 1 - t / k), 'Signo cambiado al despejar $a+1$.'], [R(`a=${tx(Q(-1).mas(Q(t, k)))}`, -1 + t / k), 'Has olvidado el signo menos de $y$.'], [R(`a=${tx(Q(-1).menos(Q(k, t)))}`, -1 - k / t), 'Has invertido la fracción.'], [R('a=-1', -1), 'Con $a=-1$ el sistema es incompatible.']],
    s: [['Determinante', '$\\Delta=a^2-1$: solución única si $a\\ne\\pm1$.'], ['Cramer', `$y=\\frac{(${lin([[q, 'a'], [t]])})-a\\cdot ${p < 0 ? `(${p})` : p}}{a^2-1}=\\frac{${-t}}{a+1}$ al simplificar $a-1$.`], ['Imponer el dato', `$\\frac{${-t}}{a+1}=${k}$, de donde $a+1=${tx(Q(-t, k))}$.`]],
    i: 'Sistema 2×2 con parámetro y una incógnita dada: resuelve por Cramer y despeja el parámetro.', m: 3,
    c: () => { const X0 = p + v * k; return cerca(v * X0 - k, q * v + t); }});
}

/** Racional con denominador sin raíces reales (2011, escala técnica). */
export function denominadorCuadratico(r, l) {
  const w = r.int(l < 3 ? 1 : 2, l < 3 ? 3 : 5), h = l < 2 ? 0 : r.pick([-3, -2, -1, 1, 2, 3]), a = r.int(-4, 5), n = a + h;
  if (!n || a === -h) descarta();
  const den = lin([[1, 'x^2'], [-2 * h, 'x'], [h * h + w * w]]), L = `\\ln\\left(${den}\\right)`, u = lin([[1, 'x'], [-h]]), at = `\\arctan ${w === 1 ? `\\left(${u}\\right)` : `\\frac{${u}}{${w}}`}`;
  const D = x => (x - h) ** 2 + w * w, G = (c1, c2) => Pr(lin([[c1, L], [c2, at]]), x => X.de(c1).v * Math.log(D(x)) + X.de(c2).v * Math.atan((x - h) / w)), ok = G(Q(1, 2), Q(n, w));
  return ej({q: 'Calcula la integral indefinida.', p: `\\int\\frac{${lin([[1, 'x'], [a]])}}{${den}}\\,dx`, ok,
    mal: [[G(Q(1), Q(n, w)), 'Falta el $1/2$ del logaritmo: la derivada del denominador es el doble.'], [G(Q(1, 2), Q(n)), 'Falta dividir entre la raíz de la constante.'], [G(Q(1, 2), Q(a, w)), 'No has sumado lo que sobra al completar la derivada.'], [G(Q(1, 2), Q(-n, w)), 'Signo del arcotangente cambiado.'], [G(Q(1, 2), Q(n, w * w)), 'Has dividido entre la constante y no entre su raíz.']],
    s: [['Completar el cuadrado', `$${den}=(${u})^2+${w * w}$. No tiene raíces reales.`], ['Separar el numerador', `$${lin([[1, 'x'], [a]])}=(${u})${n < 0 ? '' : '+'}${n}$.`], ['Integrar', 'El primer sumando da un logaritmo con $\\frac12$; el segundo, un arcotangente.']],
    i: 'Denominador de grado 2 sin raíces reales: logaritmo más arcotangente.', m: 3, c: () => derivaA(ok.f, x => (x + a) / D(x), [.2, 2]), d: [.2, 2]});
}

/** La derivada del arcotangente está a la vista (2010, escala técnica). */
export function cambioArcotangente(r, l) {
  const k = r.int(1, l < 3 ? 2 : 5), [n, d] = r.pick(l < 3 ? [[1, 2], [2, 1], [3, 1]] : [[1, 2], [3, 2], [2, 1], [3, 1], [-1, 2]]), b = l > 3 ? r.pick([1, 2, 3, 4]) : 0;
  const A = `\\arctan ${k === 1 ? 'x' : k + 'x'}`, e = Q(n + d, d), ex = d === 1 ? String(n + 1) : `${n + d}/${d}`, den = `1+${k === 1 ? '' : k * k}x^2`;
  const integrando = n === 1 && d === 2 ? `\\sqrt{${A}}` : n === -1 ? `\\frac{1}{\\sqrt{${A}}}` : d === 1 ? `\\left(${A}\\right)^{${n}}` : `\\left(${A}\\right)^{${n}/${d}}`;
  const F = (c, c0 = Q(b, 2 * k * k)) => Pr(lin([[c0, `\\ln\\left(${den}\\right)`], [c, poto(`\\left(${A}\\right)`, ex)]]), x => c0.v * Math.log(1 + k * k * x * x) + c.v * Math.atan(k * x) ** e.v), base = Q(d, n + d), ok = F(base.entre(k));
  return ej({q: 'Calcula la integral indefinida.', p: `\\int\\frac{${b ? lin([[b, 'x']]) + '+' : ''}${integrando}}{${den}}\\,dx`, ok,
    mal: [[F(base), `Falta dividir entre ${k}, la derivada de $${k}x$.`], [F(base.por(k)), `Has multiplicado por ${k} en lugar de dividir.`], [F(Q(1, k)), 'Falta dividir entre el nuevo exponente.'], [F(Q(n + d, d * k)), 'Has multiplicado por el exponente en lugar de dividir.'], [F(base.entre(k).neg()), 'Signo cambiado.'], [F(base.entre(2 * k)), 'Sobra un factor $\\frac12$.']],
    s: [['Cambio', `$t=${A}$, $dt=\\frac{${k}\\,dx}{${den}}$.`], ...(b ? [['Separar', `El término en $x$ da $${lin([[Q(b, 2 * k * k), `\\ln(${den})`]])}$.`]] : []), ['Potencia', `$${k === 1 ? '' : `\\frac1${k}`}\\int t^{${d === 1 ? n : `${n}/${d}`}}dt$.`]],
    i: 'Una función del arcotangente partida por $1+(kx)^2$: cambio $t=\\arctan kx$.', m: 2.5, c: () => derivaA(ok.f, x => (b * x + Math.atan(k * x) ** (n / d)) / (1 + k * k * x * x), [.2, 1.1])});
}

/** Área entre una parábola y sus tangentes en los cortes con OX (2010, oficiales). */
export function areaTangentes(r, l) {
  const n = r.int(2, l < 3 ? 6 : 9), a = l < 4 ? 1 : r.int(1, 3), ok = Q(a * n ** 3, 12), f = x => a * x * (n - x);
  return ej({q: 'Calcula el área del recinto limitado por la curva y sus dos tangentes en los puntos de corte con el eje $OX$.', p: `y=${lin([[a * n, 'x'], [-a, 'x^2']])}`, ok,
    mal: [[Q(a * n ** 3, 6), 'Es el área entre la curva y el eje.'], [Q(a * n ** 3, 4), 'Es el área del triángulo que forman las tangentes con el eje.'], [Q(5 * a * n ** 3, 12), 'Has sumado las dos áreas en vez de restarlas.'], [Q(a * n ** 3, 24), 'Has contado solo una mitad del recinto.']],
    s: [['Cortes y tangentes', `Corta en $x=0$ y $x=${n}$. Tangentes: $y=${lin([[a * n, 'x']])}$ e $y=${lin([[-a * n, 'x'], [a * n * n]])}$.`], ['Triángulo', `Se cortan en $x=${tx(Q(n, 2))}$ a altura $${tx(Q(a * n * n, 2))}$: área $${tx(Q(a * n ** 3, 4))}$.`], ['Restar la parábola', `$\\int_0^{${n}}y\\,dx=${tx(Q(a * n ** 3, 6))}$.`]],
    i: 'Área entre curva y tangentes: triángulo menos área bajo la parábola.', m: 4, c: () => cerca(integral(x => a * n * x - f(x), 0, n / 2) + integral(x => a * n * (n - x) - f(x), n / 2, n), ok.v)});
}

/** Área entre nx(ln x − 1), la diagonal y la vertical x = e (2019, escala técnica). */
export function areaLogaritmo(r, l) {
  const n = r.int(1, l < 3 ? 3 : 6), E = Q(2 * n + 2, n).t[0].c, ok = EX(E, n, 4).menos(EX(2, n + 2, 4)), h = x => n * x * (Math.log(x) - 1);
  return ej({q: 'Calcula el área encerrada entre la curva, la recta $y=x$ y la vertical $x=e$.', p: `y=${n === 1 ? '' : n}x\\,(\\ln x-1)`, ok,
    mal: [[EX(E, n, 4).mas(EX(2, n + 2, 4)), 'Barrow resta el valor en el límite inferior.'], [EX(E, n, 2).menos(EX(2, n + 2, 2)), 'Falta un $\\frac12$ de la integral de $x\\ln x$ por partes.'], [EX(E, n, 4).menos(EX(2, n, 4)), 'En $x=e$ falta contar la parte de la recta.'], [EX(E, n, 4).menos(EX(2, 1, 4)), 'Has perdido un término en $x=e$.']],
    s: [['Punto de corte', `$${n === 1 ? '' : n}x(\\ln x-1)=x$ da $\\ln x=${tx(Q(n + 1, n))}$.`], ['Plantear', `Entre $e$ y ese punto la recta va por encima: $\\int(x-${n === 1 ? '' : n}x\\ln x+${n === 1 ? '' : n}x)\\,dx$.`], ['Primitiva', `$${lin([[Q(3 * n + 2, 4), 'x^2'], [Q(-n, 2), 'x^2\\ln x']])}$.`]],
    i: 'Recinto con logaritmo: busca el corte y usa partes en $x\\ln x$.', m: 4, c: () => cerca(integral(x => x - h(x), Math.E, Math.exp((n + 1) / n)), ok.v)});
}

/** Extremos de una función definida por una integral con límite x² (2011, escala técnica). */
export function integralExtremos(r, l) {
  const k = r.int(l < 3 ? 1 : 2, l < 3 ? 2 : 4), c = k * k, a = r.pick([0, 1, 2]), m = l < 3 ? 1 : r.int(1, 3), P = u => Q(m * u * u, 2).menos(m * c * u), min = P(c).menos(P(a)), max = P(0).menos(P(a)), F = x => m * (x ** 4 / 2 - c * x * x) - P(a).v;
  const pide = r.pick(['mínimo', 'máximo']), ok = pide === 'mínimo' ? min : max;
  return ej({q: `Halla el valor de la función en su ${pide} relativo${pide === 'mínimo' ? ' (alcanza el mismo en dos puntos)' : ''}.`, p: `F(x)=\\int_{${a}}^{x^2}${m === 1 ? '' : m}(t-${c})\\,dt`, ok,
    mal: [[pide === 'mínimo' ? max : min, `Ese es el ${pide === 'mínimo' ? 'máximo' : 'mínimo'} relativo.`], [pide === 'mínimo' ? P(k).menos(P(a)) : P(1).menos(P(a)), 'Has sustituido $x$ en la primitiva, y el límite es $x^2$.'], [ok.mas(P(a)), 'Falta restar el límite inferior.'], [ok.neg(), 'Signo cambiado.'], [Q(m * c), 'Has dado un valor de la derivada.'], [ok.mas(m), 'Error de cuentas al evaluar la primitiva.']],
    s: [['Derivar', `$F'(x)=${m === 1 ? '' : m}(x^2-${c})\\cdot2x$ por el teorema fundamental y la cadena.`], ['Puntos críticos', `$x=0$ y $x=\\pm${k}$. Cambia de signo: máximo en 0 y mínimos en $\\pm${k}$.`], ['Evaluar', `Se integra entre $${a}$ y ${pide === 'mínimo' ? c : 0}.`]],
    i: 'Integral con límite variable: teorema fundamental con regla de la cadena.', m: 3, c: () => { const x0 = pide === 'mínimo' ? k : 0; return cerca(F(x0), ok.v) && Math.abs(der(F, x0)) < 1e-6 && cerca(F(1.3), m * (integral(t => t - c, 0, 1.69) - integral(t => t - c, 0, a || 1e-9)), 1e-5); }});
}

/** Volumen de revolución de una elipse (2010, escala técnica). */
export function elipsoide(r, l) {
  const a = r.int(3, l < 3 ? 5 : 8), b = r.int(2, a - 1), mayor = r.pick([true, false]), ok = PI(4 * (mayor ? a * b * b : a * a * b), 3), R0 = mayor ? a : b, h = mayor ? x => b * b * (1 - x * x / a / a) : y => a * a * (1 - y * y / b / b);
  return ej({q: `Halla el volumen del cuerpo que genera la elipse al girar alrededor de su eje ${mayor ? 'mayor' : 'menor'}.`, p: `${lin([[b * b, 'x^2'], [a * a, 'y^2']])}=${a * a * b * b}`, ok,
    mal: [[PI(4 * (mayor ? a * a * b : a * b * b), 3), 'Es el volumen al girar alrededor del otro eje.'], [PI(2 * (mayor ? a * b * b : a * a * b), 3), 'Has integrado solo medio eje.'], [PI(4 * a * b, 3), 'El radio de giro va al cuadrado.'], [PI(mayor ? a * b * b : a * a * b), 'Falta el factor $\\frac43$.']],
    s: [['Forma canónica', `$\\frac{x^2}{${a * a}}+\\frac{y^2}{${b * b}}=1$: semiejes ${a} y ${b}.`], ['Discos', mayor ? `$V=\\pi\\int_{-${a}}^{${a}}y^2\\,dx$.` : `$V=\\pi\\int_{-${b}}^{${b}}x^2\\,dy$.`], ['Integrar', `$V=\\frac43\\pi\\cdot${mayor ? `${a}\\cdot${b}^2` : `${b}\\cdot${a}^2`}$.`]],
    i: 'Sólido de revolución por discos: el radio es la otra variable.', m: 3, c: () => cerca(Math.PI * integral(h, -R0, R0), ok.v)});
}

/** Rectas que una transformación lineal deja invariantes (2019, escala técnica). */
export function rectasInvariantes(r, l) {
  const k = r.int(l < 3 ? 1 : 2, 4), t = r.pick(l < 3 ? [1, 2] : [-2, -1, 1, 2, 3]), b = r.int(-3, 4), M = [[b + k * t, t], [k * t, b + t]];
  if (!b || !(b + (k + 1) * t)) descarta();
  const y = m => m === 1 ? 'y=x' : m === -1 ? 'y=-x' : `y=${m}x`, par2 = (m, n) => R(`${y(m)}\\ \\text{e}\\ ${y(n)}`, [m, n]);
  return ej({q: '¿Qué rectas que pasan por el origen deja invariantes la transformación de matriz $M$?', p: `M=${mat(M)}`, ok: par2(1, -k),
    mal: [[par2(-1, k), 'Signos de las pendientes cambiados.'], [par2(1, k), 'La segunda pendiente es negativa.'], [par2(b + (k + 1) * t, b), 'Son los autovalores, no las pendientes.'], [par2(1, -k - 1), 'Error al resolver el segundo autovector.'], [par2(-1, -k), 'La primera pendiente tiene el signo cambiado.']],
    s: [['Autovalores', `Traza ${2 * b + (k + 1) * t} y determinante ${b * (b + (k + 1) * t)}: $\\lambda=${b + (k + 1) * t}$ y $\\lambda=${b}$.`], [`Para λ = ${b + (k + 1) * t}`, 'Queda $x=y$: vector $(1,1)$.'], [`Para λ = ${b}`, `Queda $${lin([[k, 'x'], [1, 'y']])}=0$: vector $(1,${-k})$.`]],
    i: 'Rectas invariantes son las direcciones de los autovectores.', m: 4, c: () => [[1, 1], [1, -k]].every(v => { const w = mul(M, v.map(x => [x])).flat(); return cerca(w[0] * v[1], w[1] * v[0]); })});
}

/** Lineal de segundo orden con raíz doble y tangente dada (2019, escala técnica). */
export function raizDoble(r, l) {
  const k = r.pick(l < 3 ? [-2, -1, 1, 2] : [-3, -2, -1, 1, 2, 3, 4]), A = r.pick([-2, -1, 1, 2, 3]), B = l < 3 ? 0 : r.int(-3, 3), C = B + k * A;
  if (!C) descarta();
  const e = `e^{${lin([[-k, 'x']])}}`, S = (p, q, s = -k) => Fn(q ? `y=e^{${lin([[s, 'x']])}}\\left(${lin([[p], [q, 'x']])}\\right)` : `y=${lin([[p, `e^{${lin([[s, 'x']])}}`]])}`, x => Math.exp(s * x) * (p + q * x)), ok = S(A, C);
  return ej({q: `Halla la solución que pasa por $(0,${A})$ con ${B ? `pendiente $${B}$` : 'tangente horizontal'} en ese punto.`, p: `y''${lin([[2 * k, "y'"], [k * k, 'y']]).replace(/^(?!-)/, '+')}=0`, ok,
    mal: [[S(A, C, k), 'Signo de la raíz cambiado.'], [S(A, B), 'Falta sumar la derivada de la exponencial al imponer la pendiente.'], [S(A, B - k * A), 'Signo cambiado al despejar la segunda constante.'], [S(A, 0), 'Con raíz doble falta el término con $x$.'], [S(C, A), 'Has intercambiado las constantes.']],
    s: [['Ecuación característica', `$(\\lambda${k < 0 ? '' : '+'}${k})^2=0$: raíz doble $\\lambda=${-k}$.`], ['Solución general', `$y=${e}(C_1+C_2x)$.`], ['Condiciones', `$C_1=${A}$ y $C_2${lin([[-k, 'C_1']]).replace(/^(?!-)/, '+')}=${B}$, luego $C_2=${C}$.`]],
    i: 'Ecuación característica con raíz doble: aparece el factor $x$.', m: 2.5, c: () => cerca(rk((x, [y, z]) => [z, -2 * k * z - k * k * y], 0, [A, B], .8)[0], ok.f(.8), 1e-5)});
}

/** Recinto entre dos rectas y dos parábolas con cambio de variable (2010, oficiales). */
export function recintoCurvo(r, l) {
  const q = r.int(2, l < 3 ? 4 : 5), p = r.int(2, l < 3 ? 3 : 5), ok = Q((q ** 3 - 1) * (p * p - 1), 6);
  // Comprobación: se integra en x el ancho de la banda, con los cortes ordenados.
  const area = () => { const f = x => Math.max(0, Math.min(q * x, x * x) - Math.max(x, x * x / p)), c = [...new Set([1, q, p, p * q])].sort((a, b) => a - b); return c.slice(1).reduce((s, b, i) => s + integral(f, c[i], b), 0); };
  return ej({q: `Calcula el área del recinto del primer cuadrante limitado por las cuatro curvas, con el cambio $u=\\frac{y}{x^2}$, $v=\\frac yx$.`, p: `y=x,\\quad y=${q}x,\\quad y=x^2,\\quad ${p}y=x^2`, ok,
    mal: [[Q((q ** 3 - 1) * (p - 1), 3 * p), 'El jacobiano es $v^2/u^3$: te falta una potencia de $u$.'], [Q((q - 1) * (p - 1), p), 'Has olvidado el jacobiano: esa es el área en el plano $uv$.'], [Q((q ** 3 - 1) * (p * p - 1), 3), 'Falta el $\\frac12$ al integrar $u^{-3}$.'], [Q((q * q - 1) * (p * p - 1), 4), 'El jacobiano lleva $v^2$, no $v$.']],
    s: [['Nuevo recinto', `$v$ va de 1 a ${q}; $u$, de $\\frac1${p}$ a 1: un rectángulo.`], ['Jacobiano', '$x=\\frac vu$, $y=\\frac{v^2}{u}$ y $|J|=\\frac{v^2}{u^3}$.'], ['Integrar', `$\\int_1^{${q}}v^2dv\\int_{1/${p}}^1u^{-3}du=${tx(Q(q ** 3 - 1, 3))}\\cdot${tx(Q(p * p - 1, 2))}$.`]],
    i: 'Cuatro curvas de dos familias: cada familia es una variable nueva.', m: 4, c: () => cerca(area(), ok.v, 1e-5)});
}

/** Integral de 1/(x²+h²)² con cambio trigonométrico (2019, escala técnica). */
export function hermite(r, l) {
  const h = r.int(1, l < 3 ? 2 : 4), c = r.int(1, l < 3 ? 2 : 6), H = h ** 3, ok = PI(c, 8 * H).mas(Q(c, 4 * H));
  return ej({q: 'Determina el valor exacto de la integral.', p: `\\int_0^{${h}}\\frac{${c === 1 ? '' : c + '\\,'}dx}{\\left(x^2+${h * h}\\right)^2}`, ok,
    mal: [[PI(c, 8 * H).menos(Q(c, 4 * H)), 'Signo del seno del ángulo doble cambiado.'], [PI(c, 4 * H).mas(Q(c, 4 * H)), 'Falta el $\\frac12$ de $\\cos^2\\theta$ en el primer término.'], [PI(c, 8 * H).mas(Q(c, 2 * H)), 'La primitiva de $\\cos2\\theta$ es $\\frac12\\operatorname{sen}2\\theta$.'], [PI(c, 8 * H), 'Falta la parte del seno.'], [PI(c, 4 * h), 'Has integrado con el denominador sin elevar al cuadrado.']],
    s: [['Cambio', `$x=${h === 1 ? '' : h}\\tan\\theta$; los límites pasan a 0 y $\\frac\\pi4$.`], ['Simplificar', `Queda $${tx(Q(c, H))}\\int_0^{\\pi/4}\\cos^2\\theta\\,d\\theta$.`], ['Ángulo doble', `$\\cos^2\\theta=\\frac{1+\\cos2\\theta}{2}$, y la integral vale $\\frac\\pi8+\\frac14$.`]],
    i: 'Denominador $(x^2+h^2)^2$: cambio $x=h\\tan\\theta$ o método de Hermite.', m: 4, c: () => cerca(integral(x => c / (x * x + h * h) ** 2, 0, h), ok.v)});
}
