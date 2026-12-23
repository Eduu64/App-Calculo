import {Q, lin, par, mat, vmat, Ma, Pt, Se, ej, mul, tr, det, adj, id, cerca, nz, sg, distintos, descarta, dot, mcd} from './base.js';

const M2 = (r, a = -4, b = 5) => [[nz(r, a, b), nz(r, a, b)], [nz(r, a, b), nz(r, a, b)]];
const por = (A, k, d = 1) => A.map(f => f.map(c => Q(c * k, d)));
const sarrus = A => [[0, 1, 2], [1, 2, 0], [2, 0, 1]].map(([a, b, c]) => A[0][a] * A[1][b] * A[2][c]);
const sarrusNeg = A => [[2, 1, 0], [0, 2, 1], [1, 0, 2]].map(([a, b, c]) => A[0][a] * A[1][b] * A[2][c]);
const suma = a => a.reduce((x, y) => x + y, 0);
const cuenta = a => lin(a.map(x => [x])) === '0' ? '0' : a.map((x, i) => i ? (x < 0 ? '-' : '+') + Math.abs(x) : x).join('');
// Producto de matrices elementales: enteros pequeños con determinante d.
function entera(r, n, d = 1) {
  for (let k = 0; k < 200; k++) {
    let A = id(n); A[n - 1][n - 1] = d;
    for (let j = 0; j < n + 1; j++) { const [i, h] = distintos(r, 2, 0, n - 1), c = sg(r); A = A.map((f, q) => q === i ? f.map((x, z) => x + c * A[h][z]) : f); }
    for (let j = 0; j < n - 1; j++) { const [i, h] = distintos(r, 2, 0, n - 1), c = sg(r); A = A.map(f => f.map((x, z) => z === i ? x + c * f[h] : x)); }
    if (A.flat().every(x => Math.abs(x) <= 4) && A.flat().filter(x => !x).length <= n && Math.abs(det(A)) === Math.abs(d)) return A;
  }
  descarta();
}

export function determinante(r, l) {
  if (l === 1) {
    const [[a, b], [c, d]] = M2(r, -4, 6), v = a * d - b * c;
    return ej({q: 'Calcula el valor del determinante.', p: vmat([[a, b], [c, d]]), ok: v,
      mal: [[a * d + b * c, 'Has sumado los dos productos: la segunda diagonal se resta.'], [-v, 'Has restado en orden contrario: va primero la diagonal principal.'], [a * b - c * d, 'Has multiplicado por filas en lugar de por diagonales.'], [a * c - b * d, 'Has multiplicado por columnas en lugar de por diagonales.']],
      s: [['Regla', 'En una matriz $2\\times2$ se multiplica en diagonal y se resta: $\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$.'], ['Productos', `Diagonal principal: $${par(a)}\\cdot${par(d)}=${a * d}$. Diagonal secundaria: $${par(b)}\\cdot${par(c)}=${b * c}$.`], ['Resta', `$${a * d}-${par(b * c)}=${v}$.`]],
      i: 'Una tabla de números entre barras verticales pide un determinante; si es $2\\times2$, basta una resta de productos.', m: 1, c: () => cerca(det([[a, b], [c, d]]), a * adj([[a, b], [c, d]])[0][0] - b * c)});
  }
  if (l === 2 || (l === 3 && r.int(0, 1))) {
    const A = Array.from({length: 3}, () => Array.from({length: 3}, () => r.int(-2, 3)));
    if (l === 2) { const [i, j] = [r.int(0, 2), r.int(0, 2)]; A[i][j] = 0; }
    const p = sarrus(A), n = sarrusNeg(A), v = suma(p) - suma(n);
    if (A.flat().filter(x => !x).length > (l === 2 ? 3 : 1) || !v || !suma(n)) descarta();
    const f = A[0], m = [0, 1, 2].map(j => det(A.slice(1).map(q => q.filter((_, k) => k !== j))));
    return ej({q: 'Calcula el valor del determinante.', p: vmat(A), ok: v,
      mal: [[suma(p) + suma(n), 'Has sumado los tres productos de las diagonales secundarias en vez de restarlos.'], [f[0] * m[0] + f[1] * m[1] + f[2] * m[2], 'Has olvidado el signo menos del adjunto central al desarrollar por la primera fila.'], [-v, 'Has cambiado el orden de la resta: van primero las diagonales principales.'], [suma(p), 'Has calculado solo las diagonales principales.'], [f[0] * m[0] - f[1] * m[1], 'Te falta el último término del desarrollo.']],
      s: [['Regla de Sarrus', 'Se suman los productos de las tres diagonales principales y se restan los de las tres secundarias.'], ['Diagonales principales', `$${cuenta(p)}=${suma(p)}$.`], ['Diagonales secundarias', `$${cuenta(n)}=${suma(n)}$.`], ['Resta', `$${suma(p)}-${par(suma(n))}=${v}$.`]],
      i: 'Un determinante $3\\times3$ con números pequeños se resuelve por Sarrus o desarrollando por la fila con más ceros.', m: l === 2 ? 1.5 : 2, c: () => cerca(det(tr(A)), v)});
  }
  if (l === 3) {
    const n = 3, d = nz(r, -5, 6), k = sg(r) * r.int(2, 3), kn = k ** n, t = r.int(0, 2);
    if (Math.abs(d) === 1) descarta();
    const op = [[`\\det(${k}A)`, Q(kn * d), `$\\det(${k}A)=${par(k)}^3\\det A=${kn}\\cdot${par(d)}$`], [`\\det(${k}A^{-1})`, Q(kn, d), `$\\det(${k}A^{-1})=${par(k)}^3\\cdot\\frac{1}{\\det A}=\\frac{${kn}}{${d}}$`], [`\\det(${k}A^{t}A)`, Q(kn * d * d), `$\\det(${k}A^{t}A)=${par(k)}^3\\det(A^{t})\\det(A)=${kn}\\cdot${par(d)}\\cdot${par(d)}$`]][t];
    const base = [Q(d), Q(1, d), Q(d * d)][t], A = [[d, 2, 1], [0, 1, 3], [0, 0, 1]];
    const E = [A.map(f => f.map(x => k * x)), adj(tr(A)).map(f => f.map(x => k * x / d)), mul(tr(A), A).map(f => f.map(x => k * x))][t];
    return ej({q: `Sea $A$ una matriz cuadrada de orden 3 con $\\det A=${d}$. Calcula:`, p: op[0], ok: op[1],
      mal: [[base.por(k), `Has sacado el factor ${k} una sola vez. Sale una vez por cada fila, y hay tres.`], [base.por(3 * k), 'Has multiplicado por el orden en lugar de elevar el factor al orden.'], [t === 1 ? Q(kn * d) : base.por(k * k), t === 1 ? 'El determinante de la inversa es el inverso del determinante, no el mismo.' : 'El exponente del factor es el orden de la matriz, que es 3 y no 2.'], [base, `Has olvidado el factor ${k}.`]],
      s: [['Propiedad del factor', 'Al multiplicar una matriz de orden $n$ por un número, ese número sale del determinante una vez por fila: $\\det(kA)=k^{n}\\det A$.'], ['Otras propiedades', '$\\det(AB)=\\det A\\cdot\\det B$, $\\det(A^{t})=\\det A$ y $\\det(A^{-1})=1/\\det A$.'], ['Sustitución', op[2] + '.']],
      i: 'Si no te dan la matriz, solo su determinante, se resuelve con propiedades.', m: 1, c: () => cerca(det(E), op[1].v)});
  }
  if (l === 4) {
    const a = nz(r, -4, 4), n = 3, v = x => (x - a) ** 2 * (x + 2 * a);
    const x = r.int(-3, 5); if (!v(x) || x === 0) descarta();
    const A = [0, 1, 2].map(i => [0, 1, 2].map(j => i === j ? 'x' : a)), N = A.map(f => f.map(c => c === 'x' ? x : c));
    if (r.int(0, 1)) return ej({q: '¿Para qué valores de $x$ se anula el determinante?', p: vmat(A), ok: conjunto([a, -2 * a]),
      mal: [[conjunto([a, 2 * a]), 'La suma de cada fila es $x$ más dos veces el otro número: al igualar a cero cambia el signo.'], [conjunto([-a, 2 * a]), 'Has cambiado el signo de las dos raíces.'], [conjunto([a, -a]), 'Hay dos elementos iguales por fila además de $x$, no uno.'], [conjunto([a]), 'Es la raíz doble, pero falta la que sale de la suma de las filas.']],
      s: [['Suma de columnas', `Todas las filas suman lo mismo: $${lin([[1, 'x'], [2 * a]])}$. Al sumar las tres columnas en la primera, ese factor sale fuera.`], ['Ceros', `Se resta la primera fila a las otras dos y queda una matriz triangular con $${lin([[1, 'x'], [-a]])}$ dos veces en la diagonal.`], ['Factorización', `El determinante es $(${lin([[1, 'x'], [2 * a]])})(${lin([[1, 'x'], [-a]])})^2$, y se anula cuando se anula algún factor.`]],
      i: 'Si todas las filas suman lo mismo, esa suma es un factor del determinante.', m: 2, c: () => [a, -2 * a].every(z => cerca(det(A.map(f => f.map(c => c === 'x' ? z : c))), 0)) && !cerca(det(N), 0)});
    return ej({q: 'Calcula el determinante sin desarrollar por Sarrus.', p: vmat(N), ok: v(x),
      mal: [[(x - a) ** 2 * (x + a), 'La suma de cada fila incluye dos veces el número repetido, no una.'], [(x - a) * (x + 2 * a), `El factor $${lin([[x], [-a]])}$ aparece dos veces en la diagonal.`], [-v(x), 'Restar una fila a otra no cambia el signo del determinante.'], [(x - a) ** 2, 'Has perdido el factor común que sale de la suma de las filas.'], [(x + a) ** 2 * (x - 2 * a), 'Has cambiado los signos de las diferencias.']],
      s: [['Suma de columnas', `Cada fila suma $${lin([[x], [0]])}+2\\cdot${par(a)}=${x + 2 * a}$. Se suman las tres columnas en la primera y se saca el factor $${x + 2 * a}$.`], ['Ceros', `Se resta la primera fila a las otras. Queda una matriz triangular con diagonal $1$, $${x - a}$ y $${x - a}$.`], ['Producto', `$${par(x + 2 * a)}\\cdot${par(x - a)}^2=${v(x)}$.`]],
      i: 'Si todas las filas suman lo mismo, esa suma es un factor del determinante.', m: 2, c: () => cerca(det(N), v(x))});
  }
  const caso = r.int(0, 1);
  if (caso) {
    const A = M2(r, -3, 4), B = M2(r, -3, 4), a = det(A), b = det(B), Z = () => r.int(-3, 4), C = [[Z(), Z()], [Z(), Z()]];
    if (!a || !b || Math.abs(a * b) > 80 || C.flat().filter(x => x).length < 3) descarta();
    const N = [[...A[0], ...C[0]], [...A[1], ...C[1]], [0, 0, ...B[0]], [0, 0, ...B[1]]];
    return ej({q: 'Calcula el valor del determinante.', p: vmat(N), ok: a * b,
      mal: [[a + b, 'Los determinantes de los bloques se multiplican, no se suman.'], [-a * b, 'La estructura por bloques triangular no introduce ningún cambio de signo.'], [a * b - det(C), 'El bloque superior derecho no interviene: debajo hay ceros.'], [N[0][0] * N[1][1] * B[0][0] * B[1][1], 'La matriz es triangular por bloques, pero los bloques no son triangulares.'], [a, 'Falta multiplicar por el determinante del segundo bloque.']],
      s: [['Estructura', 'El bloque inferior izquierdo $2\\times2$ es nulo: la matriz es triangular por bloques y su determinante es el producto de los determinantes de los bloques diagonales.'], ['Primer bloque', `$${vmat(A)}=${a}$.`], ['Segundo bloque', `$${vmat(B)}=${b}$.`], ['Producto', `$${par(a)}\\cdot${par(b)}=${a * b}$. El bloque superior derecho no influye.`]],
      i: 'En un determinante $4\\times4$ busca primero ceros agrupados en un bloque.', m: 2, c: () => cerca(det(tr(N)), a * b)});
  }
  const a = nz(r, -2, 3), x = r.int(-1, 5), v = (x - a) ** 3 * (x + 3 * a);
  if (!v || Math.abs(v) > 400 || !x) descarta();
  const N = id(4).map(f => f.map(c => c ? x : a));
  return ej({q: 'Calcula el valor del determinante.', p: vmat(N), ok: v,
    mal: [[(x - a) ** 4, 'Has perdido el factor que sale de sumar las columnas.'], [(x - a) ** 3 * (x + a), 'Cada fila contiene tres veces el número repetido, no una.'], [(x - a) ** 2 * (x + 3 * a), `La diferencia $${x - a}$ aparece tres veces en la diagonal.`], [-v, 'Restar filas no cambia el signo.'], [(x - a) ** 3 * (x + 2 * a), 'En orden 4 la suma de cada fila lleva tres veces el número repetido.']],
    s: [['Suma de columnas', `Todas las filas suman $${x}+3\\cdot${par(a)}=${x + 3 * a}$. Se suman las cuatro columnas en la primera y se saca ese factor.`], ['Ceros', `Se resta la primera fila a las demás. Queda una matriz triangular con un $1$ y tres veces $${x - a}$ en la diagonal.`], ['Producto', `$${par(x + 3 * a)}\\cdot${par(x - a)}^3=${v}$.`]],
    i: 'Un mismo número en la diagonal y otro mismo número fuera: suma las columnas.', m: 2.5, c: () => cerca(det(N), v)});
}
const conjunto = vs => Se(vs, 'x');

export function inversa(r, l) {
  if (l === 1) {
    const A = M2(r, -3, 5), d = det(A); if (!d || Math.abs(d) > 6) descarta();
    const J = adj(A), [[a, b], [c, e]] = A;
    return ej({q: 'Calcula la inversa de la matriz.', p: `A=${mat(A)}`, ok: Ma(por(tr(J), 1, d)),
      mal: [[Ma(tr(J)), 'Falta dividir por el determinante.'], [Ma(por(J, 1, d)), 'Falta trasponer: has usado la matriz de adjuntos sin intercambiar filas y columnas.'], [Ma(por([[e, b], [c, a]], 1, d)), 'No has cambiado el signo de los elementos de fuera de la diagonal.'], [Ma(por([[a, -b], [-c, e]], 1, d)), 'No has intercambiado los elementos de la diagonal principal.'], [Ma(por(tr(J), 1, -d)), 'El signo del determinante está cambiado.']],
      s: [['Fórmula', 'Para $2\\times2$: se intercambian los elementos de la diagonal, se cambia el signo de los otros dos y se divide por el determinante.'], ['Determinante', `$\\det A=${par(a)}\\cdot${par(e)}-${par(b)}\\cdot${par(c)}=${d}$.`], ['Cambio', `La matriz traspuesta de los adjuntos es $${mat(tr(J))}$. Se divide por $${d}$.`]],
      i: 'La inversa de una matriz $2\\times2$ sale de memoria con su determinante.', m: 1, c: () => cerca(mul(A, tr(J).map(f => f.map(x => x / d))), id(2))});
  }
  if (l === 2) {
    const s = r.int(0, 1), [a, b, c] = [nz(r, -3, 3), nz(r, -3, 3), nz(r, -3, 3)];
    let A = [[1, a, b], [0, 1, c], [0, 0, 1]], I = [[1, -a, a * c - b], [0, 1, -c], [0, 0, 1]], m1 = [[1, -a, -b], [0, 1, -c], [0, 0, 1]], m2 = [[1, -a, -a * c - b], [0, 1, -c], [0, 0, 1]];
    let m3 = [[1, a, b], [0, 1, c], [0, 0, 1]].map((f, i) => f.map((x, j) => i === j ? x : x && 1 / x));
    if (s) { [A, I, m1, m2, m3] = [A, I, m1, m2, m3].map(tr); }
    m3 = I.map(f => f.map((x, j) => x)); m3 = tr(I);
    return ej({q: 'Calcula la inversa de la matriz.', p: `A=${mat(A)}`, ok: Ma(I),
      mal: [[Ma(m1), 'Has cambiado el signo de cada elemento sin más. En la esquina aparece también el producto de los otros dos.'], [Ma(m2), 'El signo del producto en la esquina es positivo.'], [Ma(m3), 'Has dejado la matriz traspuesta: la inversa de una triangular es triangular del mismo lado.'], [Ma(A.map(f => f.map((x, j) => x))), 'Has copiado la matriz original.']],
      s: [['Tipo de matriz', 'Es triangular con unos en la diagonal: su determinante es $1$ y la inversa tiene la misma forma.'], ['Diagonal siguiente', `Los elementos pegados a la diagonal cambian de signo: $${-a}$ y $${-c}$.`], ['Esquina', `El elemento de la esquina es el producto de los otros dos menos él mismo: $${par(a)}\\cdot${par(c)}-${par(b)}=${a * c - b}$.`], ['Comprobación', 'Al multiplicar $A$ por el resultado se obtiene la identidad.']],
      i: 'Una matriz triangular con unos en la diagonal se invierte por sustitución, sin calcular nueve adjuntos.', m: 1.5, c: () => cerca(mul(A, I), id(3))});
  }
  if (l === 3) {
    const n = r.int(3, 12), k = nz(r, -3, 3), low = r.int(0, 1), g = x => low ? [[1, 0], [x, 1]] : [[1, x], [0, 1]];
    if (r.int(0, 2) === 0) return ej({q: `Sea la matriz $A=${mat(g(k))}$. Calcula la inversa de:`, p: `A^{${n}}`, ok: Ma(g(-n * k)),
      mal: [[Ma(g(n * k)), 'Esa es la potencia, no su inversa: falta cambiar el signo.'], [Ma(tr(g(-n * k))), 'Has traspuesto la matriz sin motivo.'], [Ma(g(-k)), `Esa es la inversa de $A$, no la de $A^{${n}}$.`], [Ma(por(g(-n * k), -1)), 'La diagonal no cambia de signo.']],
      s: [['Primeras potencias', `$A^2=${mat(g(2 * k))}$ y $A^3=${mat(g(3 * k))}$: solo cambia un elemento.`], ['Patrón', `Cada factor suma $${k}$ a ese elemento, así que $A^{${n}}=${mat(g(n * k))}$.`], ['Inversa', 'Su determinante es $1$ y la inversa se obtiene cambiando el signo del elemento de fuera de la diagonal.']],
      i: 'Un exponente alto en una matriz sencilla indica que hay un patrón: calcula $A^2$ y $A^3$.', m: 1.5, c: () => { let P = id(2); for (let i = 0; i < n; i++) P = mul(P, g(k)); return cerca(mul(P, g(-n * k)), id(2)); }});
    const A = entera(r, 3, r.pick([1, -1, 2, -2, 3])), d = det(A), J = adj(A), i = r.int(0, 2), j = r.int(0, 2), v = Q(J[j][i], d);
    if (!J[j][i] || !J[i][j]) descarta();
    const m = A.filter((_, k) => k !== j).map(f => f.filter((_, k) => k !== i));
    return ej({q: `Sea $B$ la inversa de la matriz $A$. Calcula el elemento $b_{${i + 1}${j + 1}}$ (fila ${i + 1}, columna ${j + 1}).`, p: `A=${mat(A)}`, ok: v,
      mal: [[Q(J[i][j], d), 'Falta trasponer: el elemento $b_{ij}$ usa el adjunto $A_{ji}$, con los índices cambiados.'], [v.neg(), 'Signo del adjunto o del determinante equivocado.'], [Q(J[j][i]), 'Falta dividir por el determinante.'], [Q(J[j][i] * d * 2), 'Se divide por el determinante, no se multiplica.'], [Q(J[i][j]), 'Falta trasponer y dividir por el determinante.'], [Q(J[j][i] + d, d), 'Error al calcular el menor.']],
      s: [['Fórmula', `$b_{ij}=\\dfrac{A_{ji}}{\\det A}$, donde $A_{ji}$ es el adjunto. Los índices van cambiados.`], ['Determinante', `$\\det A=${d}$.`], ['Adjunto', `$A_{${j + 1}${i + 1}}$ se obtiene quitando la fila ${j + 1} y la columna ${i + 1}: $${(i + j) % 2 ? '-' : ''}${vmat(m)}=${J[j][i]}$.`], ['División', `$b_{${i + 1}${j + 1}}=\\frac{${J[j][i]}}{${d}}$.`]],
      i: 'Si solo piden un elemento de la inversa, no hace falta calcularla entera.', m: 2, c: () => cerca(mul(A, tr(J).map(f => f.map(x => x / d))), id(3))});
  }
  if (l === 4) {
    if (r.int(0, 1)) {
      const a = nz(r, -5, 5), b = nz(r, -4, 4); if (Math.abs(b) === 1 && Math.abs(a) === 1) descarta();
      // A² + aA + bI = 0 → A⁻¹ = −(A+aI)/b
      const e = (s, k, d) => { // s(A + kI)/d
        const g = mcd(d, 1) * Math.sign(d) * s, D = Math.abs(d); const c = lin([[g, 'A'], [g * k, 'I']]);
        return {tex: D === 1 ? c : `\\frac{1}{${D}}\\left(${c}\\right)`, v: [s / d, s * k / d]};
      };
      const C = [[0, -b], [1, -a]];
      return ej({q: 'Una matriz cuadrada $A$ cumple la ecuación siguiente. Expresa $A^{-1}$ en función de $A$ y de $I$.', p: `A^2${lin([[1, 'z'], [a, 'A'], [b, 'I']]).slice(1)}=0`, ok: e(-1, a, b),
        mal: [[e(1, a, b), 'Al pasar el término en $I$ al otro miembro cambia el signo.'], [e(-1, a, 1), `Falta dividir por el coeficiente de $I$.`], [e(-1, -a, b), 'El signo del término en $I$ no se conserva.'], [e(1, -a, b), 'Has cambiado el signo de un solo término.']],
        s: [['Aislar la identidad', `$A^2${lin([[1, 'z'], [a, 'A']]).slice(1)}=${lin([[-b, 'I']])}$.`], ['Factor común', `$A\\left(A${lin([[1, 'z'], [a, 'I']]).slice(1)}\\right)=${lin([[-b, 'I']])}$.`], ['Leer la inversa', `Dividiendo por $${-b}$, lo que multiplica a $A$ para dar $I$ es la inversa.`]],
        i: 'Si la matriz cumple una ecuación polinómica con término en $I$, la inversa se despeja sacando $A$ factor común.', m: 1.5,
        c: () => cerca(mul(C, C.map((f, i) => f.map((x, j) => -(x + (i === j ? a : 0)) / b))), id(2))});
    }
    const A = entera(r, 3, r.pick([1, -1])), d = det(A), J = adj(A), I = tr(J).map(f => f.map(x => x * d));
    if (I.flat().some(x => Math.abs(x) > 6)) descarta();
    const sinSigno = tr(J.map((f, i) => f.map((x, j) => (i + j) % 2 ? -x : x))).map(f => f.map(x => x * d));
    return ej({q: 'Calcula la inversa de la matriz.', p: `A=${mat(A)}`, ok: Ma(I),
      mal: [[Ma(tr(I)), 'Falta trasponer la matriz de adjuntos.'], [Ma(sinSigno), 'Has usado los menores sin el signo alterno de los adjuntos.'], [Ma(por(I, -1)), 'El signo del determinante está cambiado.'], [Ma(tr(sinSigno)), 'Has usado los menores sin signo y sin trasponer.']],
      s: [['Determinante', `$\\det A=${d}$, así que la inversa tiene elementos enteros.`], ['Adjuntos', `La matriz de adjuntos, con sus signos alternos, es $${mat(J)}$.`], ['Traspuesta', `Se intercambian filas y columnas y se divide por $${d}$.`], ['Comprobación', 'El producto de $A$ por el resultado da la identidad; basta comprobar una fila para descartar opciones.']],
      i: 'En un test, multiplicar una fila de $A$ por las columnas de cada opción es más rápido que calcular la inversa.', m: 3, c: () => cerca(mul(A, I), id(3))});
  }
  const A = entera(r, 2, sg(r)), B = entera(r, 2, sg(r)), da = det(A), db = det(B), Ia = tr(adj(A)).map(f => f.map(x => x * da)), Ib = tr(adj(B)).map(f => f.map(x => x * db));
  const anti = r.int(0, 1), blo = (P, S) => anti ? [[0, 0, ...P[0]], [0, 0, ...P[1]], [...S[0], 0, 0], [...S[1], 0, 0]] : [[...P[0], 0, 0], [...P[1], 0, 0], [0, 0, ...S[0]], [0, 0, ...S[1]]];
  const N = blo(A, B), ok = anti ? blo(Ib, Ia) : blo(Ia, Ib);
  return ej({q: 'Calcula la inversa de la matriz.', p: mat(N), ok: Ma(ok),
    mal: [[Ma(anti ? blo(Ia, Ib) : blo(Ib, Ia)), anti ? 'Con los bloques fuera de la diagonal, sus inversas cambian de sitio.' : 'Con los bloques en la diagonal, cada inversa se queda en su sitio.'], [Ma(tr(ok)), 'Has traspuesto los bloques.'], [Ma(anti ? blo(adj(B), adj(A)) : blo(adj(A), adj(B))), 'Falta trasponer y dividir por el determinante en los bloques.'], [Ma(por(ok, -1)), 'El signo de los determinantes está cambiado.'], [Ma(N), 'Has copiado la matriz original.']],
    s: [['Estructura', `Hay dos bloques $2\\times2$ no nulos ${anti ? 'fuera de' : 'en'} la diagonal. Basta invertir cada bloque.`], ['Bloque 1', `$${mat(A)}^{-1}=${mat(Ia)}$.`], ['Bloque 2', `$${mat(B)}^{-1}=${mat(Ib)}$.`], ['Colocación', anti ? 'Al multiplicar por bloques, para que salga la identidad las inversas deben intercambiar su posición.' : 'Cada inversa ocupa el lugar de su bloque.']],
    i: 'Una matriz $4\\times4$ con dos bloques de ceros se invierte bloque a bloque.', m: 3, c: () => cerca(mul(N, ok), id(4))});
}

export function filas(r, l) {
  const d = nz(r, -6, 8), k = r.int(2, 4), c = nz(r, -3, 4), n = 3;
  if (Math.abs(d) < 2) descarta();
  // Cada operación con su matriz elemental y su efecto en el determinante.
  const ops = {
    cambia: [`F_1\\leftrightarrow F_2`, -1, [[0, 1, 0], [1, 0, 0], [0, 0, 1]], 'intercambiar dos filas cambia el signo'],
    escala: [`F_2\\to ${k}F_2`, k, [[1, 0, 0], [0, k, 0], [0, 0, 1]], `multiplicar una fila por $${k}$ multiplica el determinante por $${k}$`],
    suma: [`F_3\\to F_3${lin([[1, 'z'], [c, 'F_1']]).slice(1)}`, 1, [[1, 0, 0], [0, 1, 0], [c, 0, 1]], 'sumar a una fila un múltiplo de otra no lo cambia']
  };
  const D = [[d, 1, 2], [0, 1, -1], [0, 0, 1]];
  if (l <= 3) {
    const lista = l === 1 ? [r.pick(['cambia', 'escala'])] : l === 2 ? r.pick([['cambia', 'escala'], ['escala', 'suma']]) : ['cambia', 'escala', 'suma'];
    const f = lista.reduce((s, o) => s * ops[o][1], 1), v = d * f;
    let B = D; for (const o of lista) B = mul(ops[o][2], B);
    return ej({q: `Una matriz $A$ de orden 3 tiene $\\det A=${d}$. Se obtiene $B$ con ${lista.length === 1 ? 'esta operación' : 'estas operaciones'} por filas. ¿Cuánto vale $\\det B$?`, p: lista.map(o => ops[o][0]).join(',\\qquad '), ok: v,
      mal: [[-v, lista.includes('cambia') ? 'El intercambio de filas cambia el signo del determinante.' : 'No hay intercambio de filas: el signo no cambia.'], [d, 'El determinante sí cambia con estas operaciones.'], [d * k ** 3 * Math.sign(f), `El factor $${k}$ solo afecta a una fila, no a las tres.`], [v * c, `Sumar $${c}$ veces una fila a otra no multiplica el determinante.`], [d + k, 'Escalar una fila multiplica el determinante, no le suma nada.'], [Q(v, k * k), 'Has dividido en lugar de multiplicar.'], [Q(1, d), 'Eso sería el determinante de la inversa.']],
      s: [['Qué hace cada operación', 'Intercambiar dos filas cambia el signo; multiplicar una fila por un número multiplica el determinante; sumar a una fila un múltiplo de otra no lo altera.'], ['Aplicación', lista.map(o => ops[o][3]).join('; ').replace(/^./, x => x.toUpperCase()) + '.'], ['Cálculo', `$\\det B=${lista.filter(o => o !== 'suma').map(o => par(ops[o][1])).join('\\cdot ')}\\cdot${par(d)}=${v}$.`]],
      i: 'Las operaciones por filas tienen un efecto fijo en el determinante: no hace falta conocer la matriz.', m: 1, c: () => cerca(det(B), v)});
  }
  if (l === 4) {
    const q = r.int(2, 5), v = -k * q * d, P = tr(D), [c1, c2, c3] = P, N = tr([c2.map((x, i) => k * x + c * c3[i]), c1.map(x => q * x), c3]);
    return ej({q: `Sean $C_1,C_2,C_3$ las columnas de $A$, con $\\det A=${d}$. Calcula:`, p: `\\det\\left(${lin([[k, 'C_2'], [c, 'C_3']])}\\,,\\;${q}C_1\\,,\\;C_3\\right)`, ok: v,
      mal: [[-v, 'Las columnas 1 y 2 están intercambiadas: falta el cambio de signo.'], [(k + c) * q * -d, `El sumando $${lin([[c, 'C_3']])}$ no aporta nada, porque $C_3$ ya es otra columna.`], [-k * d, `Falta el factor $${q}$ de la segunda columna.`], [-(k * q) * c * d, 'Sumar un múltiplo de otra columna no multiplica el determinante.'], [-q * d, `Falta el factor $${k}$ de la primera columna.`]],
      s: [['Separar la suma', `La primera columna es una suma. El término con $C_3$ da un determinante con dos columnas proporcionales, que vale $0$.`], ['Sacar factores', `Queda $${k}\\cdot${q}\\cdot\\det(C_2,C_1,C_3)$.`], ['Ordenar columnas', `Para volver a $(C_1,C_2,C_3)$ hay que intercambiar dos columnas: cambia el signo. $-${k}\\cdot${q}\\cdot${par(d)}=${v}$.`]],
      i: 'Un determinante escrito con columnas se resuelve por linealidad: separa sumas y saca factores.', m: 1.5, c: () => cerca(det(N), v)});
  }
  const a = r.int(1, 3), s = r.pick([1, -1]), f = 1 + s * a ** 3, v = d * f; if (!f) descarta();
  const F = [[1, a * 1, 0], [0, 1, a], [s * a, 0, 1]];
  const t = lin([[1, 'F_1'], [a, 'F_2']]) + '\\,;\\;' + lin([[1, 'F_2'], [a, 'F_3']]) + '\\,;\\;' + lin([[1, 'F_3'], [s * a, 'F_1']]);
  return ej({q: `Una matriz $A$ de orden 3 tiene filas $F_1,F_2,F_3$ y $\\det A=${d}$. Las filas de $B$ son las siguientes. ¿Cuánto vale $\\det B$?`, p: t, ok: v,
    mal: [[d, 'Sumar filas conserva el determinante solo si se hace de una en una; aquí se cambian las tres a la vez.'], [d * (1 - s * a ** 3), 'El signo del término que cierra el ciclo es el del último coeficiente.'], [d * a ** 3, 'Falta el determinante que toma el primer sumando de cada fila.'], [d * (1 + a) ** 3, 'No se puede sacar factor común en cada fila: son filas distintas.'], [0, 'Las tres filas nuevas no son dependientes.'], [3 * d, 'El determinante no es la suma de tres copias.']],
    s: [['Escribir como producto', `$B=MA$ con $M=${mat(F)}$: cada fila de $M$ dice qué combinación se toma.`], ['Determinante de $M$', `$\\det M=1${s > 0 ? '+' : '-'}${a ** 3 === 1 ? 1 : a + '^3'}=${f}$.`], ['Producto', `$\\det B=\\det M\\cdot\\det A=${par(f)}\\cdot${par(d)}=${v}$.`]],
    i: 'Si se modifican todas las filas a la vez, escribe el cambio como un producto de matrices.', m: 2.5, c: () => cerca(det(mul(F, D)), v)});
}

export function ortogonal(r, l) {
  const [a, b, h] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17]]);
  if (l <= 2) {
    const g = sg(r), s = sg(r), p = g * a, q = s * b;
    if (l === 1) return ort([[p, -q], [q, p]], h);
    const k = r.int(0, 2), E = [[p, -q], [q, p]].map(f => { f = f.slice(); f.splice(k, 0, 0); return f; });
    E.splice(k, 0, [0, 1, 2].map(j => j === k ? h : 0));
    return ort(E, h);
  }
  function ort(E, z) {
    const n = E.length, T = tr(E);
    return ej({q: 'Las columnas de $Q$ son ortonormales. Calcula $Q^{-1}$.', p: `Q=${z > 1 ? `\\frac{1}{${z}}` : ''}${mat(E)}`, ok: Ma(por(T, 1, z)),
      mal: [[Ma(por(E, 1, z)), 'Has dejado la matriz igual: la inversa es la traspuesta.'], [Ma(por(E, -1, z)), 'Has cambiado el signo de todo en lugar de trasponer.'], [Ma(por(T, -1, z)), 'La traspuesta es correcta, pero sobra el cambio de signo.'], [Ma(z > 1 ? por(T, z) : T.map(f => f.map(Math.abs))), z > 1 ? `El factor $1/${z}$ no se invierte: ya está incluido en que las columnas midan 1.` : 'Al trasponer se conservan los signos.'], [Ma(por(E.map(f => f.slice().reverse()), 1, z)), 'Has intercambiado las columnas en lugar de trasponer.']],
      s: [['Matriz ortogonal', 'Si las columnas son perpendiculares entre sí y miden 1, entonces $Q^{t}Q=I$.'], ['Consecuencia', 'La inversa es la traspuesta: $Q^{-1}=Q^{t}$.'], ['Trasponer', 'Se escriben las filas de $Q$ como columnas, sin cambiar signos.']],
      i: 'Si las columnas son ortonormales, invertir es trasponer: no hay que calcular adjuntos.', m: 1, c: () => cerca(mul(E.map(f => f.map(x => x / z)), T.map(f => f.map(x => x / z))), id(n))});
  }
  if (l === 3) {
    const s = sg(r), ok = -s * b;
    return ej({q: 'Calcula el valor de $k$ para que la matriz sea ortogonal.', p: `Q=\\frac{1}{${h}}\\begin{pmatrix}${a}&k\\\\${s * b}&${a}\\end{pmatrix}`, ok,
      mal: [[-ok, 'Con ese signo las columnas no son perpendiculares: su producto escalar no es cero.'], [a, 'Las columnas deben ser perpendiculares, no iguales.'], [h, 'El número 5, 13 o 17 es la norma de las columnas, no el elemento que falta.'], [Q(ok, h), `El factor $1/${h}$ ya está fuera de la matriz.`], [0, 'Con cero, la segunda columna no tiene norma 1.']],
      s: [['Condición', 'En una matriz ortogonal las columnas son perpendiculares y tienen norma 1.'], ['Perpendicularidad', `$${a}\\cdot k+${par(s * b)}\\cdot${a}=0$, de donde se despeja $k$.`], ['Norma', `Se comprueba que $${a}^2+${b}^2=${h}^2$.`]],
      i: 'Un parámetro en una matriz ortogonal se halla con el producto escalar de dos columnas igual a cero.', m: 1, c: () => cerca(mul(tr([[a, ok], [s * b, a]]), [[a, ok], [s * b, a]]), [[h * h, 0], [0, h * h]])});
  }
  const N0 = [[1, 2, 2], [2, 1, -2], [2, -2, 1]], per = distintos(r, 3, 0, 2), sf = [sg(r), sg(r), sg(r)], N = per.map((i, k) => N0[i].map(x => x * sf[k])), T = tr(N);
  if (l === 4) {
    const x = [nz(r, -3, 3), nz(r, -3, 3), nz(r, -3, 3)], b9 = N.map(f => dot(f, x)), B = b9.map(y => 1 * y);
    // Qx = b/3·… con Q = N/3 y b = N x /3 → se escala x por 3 para tener enteros.
    const x3 = x.map(y => 3 * y), malT = N.map(f => dot(f, B)).map(y => Q(y, 3));
    return ej({q: 'La matriz $Q$ es ortogonal. Resuelve el sistema $QX=B$.', p: `Q=\\frac{1}{3}${mat(N)},\\qquad B=${mat(B.map(y => [y]))}`, ok: Pt(...x3),
      mal: [[Pt(...malT), 'Has multiplicado por $Q$ en vez de por su traspuesta.'], [Pt(...x.map(y => 9 * y)), 'Falta aplicar el factor $1/3$ de la traspuesta.'], [Pt(...x), 'Has dividido por 9 en lugar de por 3.'], [Pt(...x3.map(y => -y)), 'Signo cambiado: la inversa es la traspuesta, sin signo menos.']],
      s: [['Inversa inmediata', 'Como $Q$ es ortogonal, $Q^{-1}=Q^{t}$ y $X=Q^{t}B$.'], ['Traspuesta', `$Q^{t}=\\frac{1}{3}${mat(T)}$.`], ['Producto', `$X=\\frac{1}{3}${mat(T)}${mat(B.map(y => [y]))}=\\frac{1}{3}${mat(x3.map(y => [3 * y]))}$.`]],
      i: 'Si la matriz del sistema es ortogonal, se resuelve multiplicando por la traspuesta.', m: 2, c: () => cerca(N.map(f => dot(f, x3) / 3), B)});
  }
  const c = r.int(2, 6), t = r.int(0, 1), v = t ? c ** 6 : c ** 3 * det(N) / 27;
  const G = N.map(f => f.map(x => x * c / 3));
  return ej({q: `Las columnas de una matriz $A$ de orden 3 son perpendiculares entre sí y todas miden $${c}$. ¿Cuánto vale la expresión?`, p: t ? '\\det(A^{t}A)' : '\\left|\\det A\\right|', ok: Math.abs(v),
    mal: [[c * c, 'Has calculado el cuadrado de la norma de una columna, no el determinante.'], [t ? c ** 3 : c, t ? 'Ese es el valor absoluto de $\\det A$; falta elevar al cuadrado.' : 'El factor sale una vez por cada columna: hay tres.'], [1, 'Eso valdría si las columnas midieran 1.'], [t ? 3 * c * c : 3 * c, 'Has sumado las columnas en lugar de multiplicar.'], [t ? c ** 9 : c ** 6, 'Exponente equivocado: cuenta un factor por columna.']],
    s: [['Producto $A^{t}A$', `Sus elementos son los productos escalares de las columnas: $A^{t}A=${c ** 2}I$.`], ['Determinante', `$\\det(A^{t}A)=${c ** 2}^3$, porque la matriz es de orden 3.`], ['Relación con $A$', `$\\det(A^{t}A)=(\\det A)^2$, así que $|\\det A|=${c}^3$.`]],
    i: 'Columnas perpendiculares: piensa en $A^{t}A$, que es diagonal.', m: 2, c: () => cerca(t ? det(mul(tr(G), G)) : Math.abs(det(G)), Math.abs(v))});
}
