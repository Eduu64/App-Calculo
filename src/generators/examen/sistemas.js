import {X, Q, RA, lin, par, tx, ex, fun, mat, sistema, Ma, Pt, Se, Tx, Fn, ej, mul, tr, det, adj, id, rango, cerca, nz, sg, distintos, descarta, dot, mcd} from './base.js';

const V3 = ['x', 'y', 'z'], fila = (f, b, v = V3) => `${lin(f.map((c, i) => [c, v[i]]))}=${typeof b === 'string' ? b : tx(b)}`;
const llena = (r, n, a = -2, b = 3) => Array.from({length: n}, () => Array.from({length: n}, () => r.int(a, b)));
// P con determinante 1 e inversa entera.
function cambio(r, n) {
  let P = id(n);
  for (let j = 0; j < n + 1; j++) { const [i, h] = distintos(r, 2, 0, n - 1), c = sg(r); P = P.map((f, q) => q === i ? f.map((x, z) => x + c * P[h][z]) : f); }
  return [P, tr(adj(P))];
}
const semejante = (r, D) => { for (let k = 0; k < 80; k++) { const [P, I] = cambio(r, D.length), A = mul(mul(P, D), I); if (A.flat().every(x => Math.abs(x) <= 7) && A.flat().filter(x => !x).length <= D.length) return [A, P, I]; } descarta(); };

export function sistemaLineal(r, l) {
  if (l === 4) {
    const a = nz(r, -4, 5), A = t => [[t, 1, 1], [1, t, 1], [1, 1, t]], caso = r.int(0, 2), c = sg(r) * r.int(2, 4);
    // Matriz con k en la diagonal y c fuera: se anula en k=c y k=-2c.
    const B = t => [[t, c, c], [c, t, c], [c, c, t]], M = caso ? B : A, e = caso ? c : 1, b = r.int(1, 5);
    return ej({q: '¿Para qué valores de $k$ el sistema es compatible determinado?', p: sistema([0, 1, 2].map(i => fila([0, 1, 2].map(j => 0), 0)).map((_, i) => `${[0, 1, 2].map(j => i === j ? `k${V3[j]}` : lin([[e, V3[j]]])).join('+').replace(/\+-/g, '-')}=${b}`)),
      ok: {tex: `k\\ne ${e}\\ \\text{y}\\ k\\ne ${-2 * e}`, v: [e, -2 * e]},
      mal: [[{tex: `k\\ne ${e}`, v: [e]}, 'Falta el otro valor que anula el determinante.'], [{tex: `k\\ne ${-e}\\ \\text{y}\\ k\\ne ${2 * e}`, v: [-e, 2 * e]}, 'Has cambiado el signo de las raíces del determinante.'], [{tex: `k=${e}\\ \\text{o}\\ k=${-2 * e}`, v: [e, -2 * e, 1, 1]}, 'Para esos valores el determinante es cero: justo ahí no es determinado.'], [{tex: `k\\ne ${-2 * e}`, v: [-2 * e]}, 'Falta el otro valor que anula el determinante.']],
      s: [['Condición', 'Un sistema con tantas ecuaciones como incógnitas es compatible determinado cuando el determinante de los coeficientes no es cero.'], ['Determinante', `Cada fila suma $${lin([[1, 'k'], [2 * e]])}$. Sacando ese factor y restando filas: $\\det A=(${lin([[1, 'k'], [2 * e]])})(${lin([[1, 'k'], [-e]])})^2$.`], ['Ceros', `Se anula en $k=${e}$ y en $k=${-2 * e}$. Hay que excluir los dos.`]],
      i: 'Un parámetro en un sistema cuadrado se estudia con los ceros del determinante.', m: 2, c: () => cerca(det(M(e)), 0) && cerca(det(M(-2 * e)), 0) && Math.abs(det(M(e + 1))) > 1e-9});
  }
  const n = l === 1 ? 2 : l === 5 ? 4 : 3, x = Array.from({length: n}, () => nz(r, -4, 5));
  if (new Set(x).size < n) descarta();
  let A;
  if (l === 1) A = [[nz(r, -3, 4), nz(r, -3, 4)], [nz(r, -3, 4), nz(r, -3, 4)]];
  else if (l === 2) A = [[1, nz(r, -3, 3), nz(r, -3, 3)], [0, 1, nz(r, -3, 3)], [0, 0, r.int(2, 4)]];
  else if (l === 3) { A = llena(r, 3); if (A.flat().filter(c => !c).length > 1) descarta(); }
  else { const P = llena(r, 2, -2, 3), S = llena(r, 2, -2, 3), Z = [nz(r, -2, 2), 0]; A = [[...P[0], ...Z], [...P[1], 0, nz(r, -2, 2)], [0, 0, ...S[0]], [0, 0, ...S[1]]]; if (!det(P) || !det(S) || [...P, ...S].flat().filter(c => !c).length > 1) descarta(); }
  const D = det(A), b = A.map(f => dot(f, x)), vs = n === 2 ? ['x', 'y'] : n === 3 ? V3 : ['x', 'y', 'z', 't'];
  if (!D || (l === 3 && Math.abs(D) > 12) || b.some(c => Math.abs(c) > 30)) descarta();
  const pr = `(${vs.join(',')})`, alt = (i, v) => Pt(...x.map((c, j) => j === i ? v : c));
  const pasos = l === 1 ? [['Método de Cramer', `El determinante de los coeficientes es $${par(A[0][0])}\\cdot${par(A[1][1])}-${par(A[0][1])}\\cdot${par(A[1][0])}=${D}\\ne0$: hay solución única.`], ['Primera incógnita', `Se cambia la columna de $x$ por los términos independientes: $x=\\frac{${b[0] * A[1][1] - A[0][1] * b[1]}}{${D}}=${x[0]}$.`], ['Segunda incógnita', `Sustituyendo en la primera ecuación: $${lin([[A[0][1], 'y']])}=${b[0]}-${par(A[0][0] * x[0])}$, luego $y=${x[1]}$.`]]
    : l === 2 ? [['De abajo arriba', 'El sistema es escalonado: la última ecuación tiene una sola incógnita.'], ['Última ecuación', `$${lin([[A[2][2], 'z']])}=${b[2]}$, así que $z=${x[2]}$.`], ['Segunda', `$y=${b[1]}-${par(A[1][2])}\\cdot${par(x[2])}=${x[1]}$.`], ['Primera', `$x=${b[0]}-${par(A[0][1])}\\cdot${par(x[1])}-${par(A[0][2])}\\cdot${par(x[2])}=${x[0]}$.`]]
    : l === 3 ? [['Determinante', `El determinante de los coeficientes vale $${D}\\ne0$: la solución es única y vale Cramer.`], ...[0, 1, 2].map(k => { const Dk = det(A.map((f, i) => f.map((c, j) => j === k ? b[i] : c))); return [`Incógnita ${V3[k]}`, `Se cambia su columna por los términos independientes: $${V3[k]}=\\frac{${Dk}}{${D}}=${x[k]}$.`]; })]
    : [['Estructura', 'Las dos últimas ecuaciones solo contienen $z$ y $t$. Se resuelven primero.'], ['Sistema pequeño', `De $${fila(A[2].slice(2), b[2], ['z', 't'])}$ y $${fila(A[3].slice(2), b[3], ['z', 't'])}$ sale $z=${x[2]}$, $t=${x[3]}$.`], ['Sustitución', `Las dos primeras quedan $${fila(A[0].slice(0, 2), b[0] - A[0][2] * x[2] - A[0][3] * x[3])}$ y $${fila(A[1].slice(0, 2), b[1] - A[1][2] * x[2] - A[1][3] * x[3])}$, con solución $x=${x[0]}$, $y=${x[1]}$.`]];
  const mal = [[Pt(...x.slice(0, -2), x[n - 1], x[n - 2]), 'Has intercambiado dos incógnitas al escribir la solución.'], [Pt(...x.map(c => -c)), 'Has cambiado el signo al despejar: comprueba en la primera ecuación.']];
  if (l === 2) mal.unshift([Pt(b[0] - A[0][1] * (b[1] + A[1][2] * x[2]) - A[0][2] * x[2], b[1] + A[1][2] * x[2], x[2]), `Error de signo al pasar el término en $z$ de la segunda ecuación.`]);
  else if (Math.abs(D) > 1) mal.push([Pt(...x.map(c => c * D)), 'Falta dividir por el determinante de los coeficientes.']);
  mal.push([alt(0, -x[0]), 'La primera incógnita tiene el signo cambiado: no cumple la primera ecuación.'], [alt(n - 1, -x[n - 1]), 'La última incógnita tiene el signo cambiado: sustituye y verás que no se cumple.']);
  return ej({q: `Resuelve el sistema. La solución $${pr}$ es:`, p: sistema(A.map((f, i) => fila(f, b[i], vs))), ok: Pt(...x), mal, s: [...pasos, ['Comprobación', 'Se sustituye en todas las ecuaciones.']],
    i: ['En un $2\\times2$, Cramer o reducción se hacen en un minuto.', 'Si cada ecuación tiene una incógnita menos, se despeja de abajo arriba.', 'En un test puedes sustituir cada opción en las ecuaciones: suele ser más rápido que resolver.', '', 'Busca ecuaciones que solo contengan parte de las incógnitas y resuélvelas primero.'][l - 1], m: [1, 1, 2, 2, 3][l - 1], c: () => cerca(mul(tr(adj(A)), b.map(c => [c])).map(f => f[0] / D), x)});
}

export function rangoParametro(r, l) {
  if (l === 1) {
    const dep = r.int(0, 1), a = [nz(r, -3, 4), nz(r, -3, 4), nz(r, -3, 4)], k = nz(r, -3, 3), f2 = a.map(c => c * k); if (Math.abs(k) === 1 && k === 1) descarta();
    if (!dep) f2[r.int(0, 2)] += nz(r, -2, 2);
    const A = [a, f2], g = rango(A);
    if (g !== 2 - dep) descarta();
    return ej({q: 'Calcula el rango de la matriz.', p: `A=${mat(A)}`, ok: g, mal: [[3 - g, dep ? 'Las filas son proporcionales: solo una es independiente.' : 'Las filas no son proporcionales: las dos cuentan.'], [3, 'El rango no puede superar el número de filas, que es 2.'], [0, 'El rango solo es 0 en la matriz nula.']],
      s: [['Qué mide el rango', 'Es el número de filas independientes. Con dos filas, basta ver si son proporcionales.'], ['Comparación', dep ? `La segunda fila es $${k}$ veces la primera.` : `Los cocientes entre los elementos de las filas no coinciden: $\\frac{${f2[0]}}{${a[0]}}$, $\\frac{${f2[1]}}{${a[1]}}$, $\\frac{${f2[2]}}{${a[2]}}$.`]],
      i: 'Con dos filas el rango es 1 si son proporcionales y 2 si no lo son.', m: .5, c: () => rango(tr(A)) === g});
  }
  if (l === 2) {
    const a = nz(r, -5, 5), b = nz(r, -4, 4), k = nz(r, -4, 4); if (Math.abs(b) === 1) descarta();
    const t = Q(a * k, b);
    return ej({q: '¿Para qué valor de $t$ el rango de la matriz es 1?', p: `A=\\begin{pmatrix}${b}&${a}\\\\${k}&t\\end{pmatrix}`, ok: t,
      mal: [[t.neg(), 'Error de signo: el determinante es una resta igualada a cero.'], [Q(b * k, a), 'Has despejado con los productos cruzados cambiados.'], [Q(a * b, k), 'Has multiplicado los elementos de la misma fila, no los de la diagonal.'], [0, 'Con cero las filas no son proporcionales.'], [a * k, `Falta dividir por $${b}$.`]],
      s: [['Condición', 'El rango es 1 si el determinante vale 0 y la matriz no es nula.'], ['Determinante', `$${lin([[b, 't']])}-${par(a)}\\cdot${par(k)}=0$.`], ['Despejar', `$t=\\frac{${a * k}}{${b}}=${t.tex}$.`]],
      i: 'Rango menor que el orden significa determinante cero.', m: 1, c: () => rango([[b, a], [k, t.v]]) === 1});
  }
  if (l === 3) {
    const A = llena(r, 3, -2, 3), i = r.int(0, 2), j = r.int(0, 2), J = adj(A)[i][j]; if (!J || A.flat().filter(c => !c).length > 1) descarta();
    A[i][j] = 0; const d0 = det(A), t = -d0 / J; if (!Number.isInteger(t) || Math.abs(t) > 8 || !d0) descarta();
    return ej({q: '¿Para qué valor de $t$ el rango de la matriz es menor que 3?', p: `A=${mat(A.map((f, p) => f.map((c, q) => p === i && q === j ? 't' : c)))}`, ok: t,
      mal: [[-t, 'Error de signo al despejar $t$.'], [d0, 'Falta dividir por el coeficiente de $t$.'], [Q(J, d0), 'Has invertido la fracción al despejar.'], [0, `Con $t=0$ el determinante vale $${d0}$, que no es cero.`], [t + 1, 'Error al calcular uno de los productos del determinante.'], [t - 1, 'Error al calcular uno de los productos del determinante.']],
      s: [['Condición', 'El rango de una matriz $3\\times3$ es menor que 3 cuando su determinante es cero.'], ['Determinante', `Desarrollando por la fila de $t$: $\\det A=${lin([[J, 't'], [d0]])}$.`], ['Ecuación', `$${lin([[J, 't'], [d0]])}=0$, luego $t=${t}$.`]],
      i: 'El parámetro aparece una sola vez, así que el determinante es una recta en $t$.', m: 2, c: () => { A[i][j] = t; const g = rango(A); A[i][j] = 0; return g < 3; }});
  }
  if (l === 4) {
    const [u, w] = distintos(r, 2, -4, 5), s = u + w, p = u * w; if (!p || !s) descarta();
    // | t 1 0 ; −p s+… | : bloque [[t,p'],[c,t−s]] con det t² − s t + p
    const c = r.pick([1, -1, 2].filter(q => p % q === 0)), e = nz(r, -3, 3), A = t => [[t, -p / c, 1], [c, t - s, e], [0, 0, 1]];
    const M = `\\begin{pmatrix}t&${-p / c}&1\\\\${c}&${lin([[1, 't'], [-s]])}&${e}\\\\0&0&1\\end{pmatrix}`;
    return ej({q: '¿Para qué valores de $t$ el rango de la matriz es 2?', p: `A=${M}`, ok: Se([u, w], 't'),
      mal: [[Se([-u, -w], 't'), 'Las raíces tienen el signo cambiado: al factorizar $t-a$, la raíz es $a$.'], [Se([0, s], 't'), `Has olvidado el producto de la segunda diagonal, $${p}$.`], [Se([u], 't'), 'La ecuación de segundo grado tiene otra raíz.'], [Se([u, -w], 't'), 'Una de las raíces tiene el signo cambiado.'], [Se([-u, w], 't'), 'Una de las raíces tiene el signo cambiado.']],
      s: [['Condición', 'El rango baja de 3 cuando el determinante es cero.'], ['Desarrollo por la tercera fila', `Solo tiene un elemento no nulo: $\\det A=t(${lin([[1, 't'], [-s]])})-${par(-p / c)}\\cdot${par(c)}=${lin([[1, 't^2'], [-s, 't'], [p]])}$.`], ['Ecuación', `$${lin([[1, 't^2'], [-s, 't'], [p]])}=(${lin([[1, 't'], [-u]])})(${lin([[1, 't'], [-w]])})=0$.`], ['Rango exacto', 'Las filas 2 y 3 son independientes, así que en esos valores el rango es 2.']],
      i: 'Desarrolla por la fila con más ceros y resuelve la ecuación en el parámetro.', m: 2, c: () => rango(A(u)) === 2 && rango(A(w)) === 2 && rango(A(u + w + 11)) === 3});
  }
  const a = nz(r, -4, 5), b = nz(r, -4, 5), c = nz(r, -3, 3); if (a === b || Math.abs(a) === 1) descarta();
  const A = t => [[1, 1, c, 2], [1, t - a + 1, c, t - a + 2], [2, 2, 2 * c + t - a, 4]], cual = r.int(0, 1), val = cual ? a : b, g = rango(A(val));
  // F2−F1 = (0,t−a,0,t−a), F3−2F1=(0,0,t−a,0)
  return ej({q: `Calcula el rango de la matriz cuando $t=${val}$.`, p: `A=\\begin{pmatrix}1&1&${c}&2\\\\1&${lin([[1, 't'], [1 - a]])}&${c}&${lin([[1, 't'], [2 - a]])}\\\\2&2&${lin([[1, 't'], [2 * c - a]])}&4\\end{pmatrix}`, ok: g,
    mal: [[g === 1 ? 2 : 1, g === 1 ? 'Para ese valor se anulan las dos filas a la vez, no solo una.' : 'Para ese valor las filas reducidas no son nulas.'], [g === 3 ? 2 : 3, g === 3 ? 'Las tres filas reducidas son independientes.' : 'Al restar la primera fila, las otras se anulan.'], [4, 'El rango no puede superar el número de filas, que es 3.'], [0, 'El rango solo es 0 en la matriz nula.']],
    s: [['Hacer ceros', '$F_2\\to F_2-F_1$ y $F_3\\to F_3-2F_1$.'], ['Matriz reducida', `$\\begin{pmatrix}1&1&${c}&2\\\\0&${lin([[1, 't'], [-a]])}&0&${lin([[1, 't'], [-a]])}\\\\0&0&${lin([[1, 't'], [-a]])}&0\\end{pmatrix}$.`], ['Valor pedido', `Con $t=${val}$ las expresiones $${lin([[1, 't'], [-a]])}$ valen $${val - a}$${val === a ? ': solo queda la primera fila' : ': quedan tres filas no nulas escalonadas'}.`]],
    i: 'En una matriz rectangular con parámetro, escalona por filas antes de sustituir.', m: 2, c: () => rango(tr(A(val))) === g});
}

const normal = v => { const g = v.reduce(mcd, 0) * Math.sign(v.find(c => c)); return v.map(c => c / g); };
export function nucleo(r, l) {
  const vec = v => ({tex: `(${v.join(',')})`, v: (() => { const n = Math.hypot(...v), s = Math.sign(v.find(c => c) || 1); return v.map(c => s * c / n); })()});
  if (l === 1 || l === 4) {
    const n = r.int(3, 6), m = r.int(2, 5), g = r.int(1, Math.min(n, m) - (l === 1 ? 0 : 1)), ok = n - g;
    if (l === 1) return ej({q: `Una matriz $A$ tiene ${m} filas y ${n} columnas, y su rango es ${g}. ¿Cuál es la dimensión de su núcleo?`, p: '\\dim\\ker A', ok,
      mal: [[g, 'Ese es el rango, que es la dimensión de la imagen.'], [Math.abs(m - g), 'Se resta del número de columnas, no del de filas.'], [n, 'Hay que restar el rango.'], [n + g, 'El rango se resta, no se suma.'], [m, 'El número de filas no interviene.']],
      s: [['Teorema de la dimensión', '$\\dim\\ker A+\\operatorname{rg}A=n$, donde $n$ es el número de columnas (las incógnitas de $AX=0$).'], ['Sustitución', `$\\dim\\ker A=${n}-${g}$.`]], i: 'Núcleo y rango se reparten el número de columnas.', m: .5, c: () => { const M = Array.from({length: m}, (_, i) => Array.from({length: n}, (_, j) => +(i === j && i < g))); return M[0].length - rango(M) === ok; }});
    const u = [nz(r, -2, 3), nz(r, -2, 3), nz(r, -2, 3), nz(r, -2, 3)], w = [1, 0, nz(r, -2, 2), nz(r, -2, 2)], k = nz(r, -2, 2), h = r.int(0, 1), A = [w, u, w.map((c, i) => k * c + h * u[i])], rg = rango(A); if (rg !== 2) descarta();
    const im = r.int(0, 1);
    return ej({q: `Calcula la dimensión ${im ? 'de la imagen' : 'del núcleo'} de la aplicación lineal $\\mathbb R^4\\to\\mathbb R^3$ de matriz $A$.`.replace('$\\mathbb', '$\\mathbb'), p: `A=${mat(A)}`, ok: 2,
      mal: [[1, im ? 'La segunda fila no es proporcional a la primera: hay dos filas independientes.' : 'Se resta el rango del número de columnas, 4, no del de filas.'], [3, im ? 'La tercera fila es combinación de las otras: no hay tres independientes.' : 'La segunda fila no es proporcional a la primera: el rango no es 1.'], [4, im ? 'La imagen está en $\\mathbb R^3$: no puede tener dimensión 4.' : 'Eso ocurriría solo con la matriz nula.'], [0, 'La matriz no es nula ni de rango máximo por columnas.']],
      s: [['Relación entre filas', `La tercera fila es $${lin([[k, 'F_1'], [h, 'F_2']])}$.`], ['Rango', 'Las dos primeras filas no son proporcionales, así que el rango es 2.'], ['Dimensiones', '$\\dim\\operatorname{im}A=\\operatorname{rg}A=2$ y $\\dim\\ker A=4-2=2$.']],
      i: 'Antes de escalonar, mira si una fila es combinación de las otras.', m: 1.5, c: () => rango(tr(A)) === 2});
  }
  if (l === 2) {
    const v = normal([nz(r, -4, 4), nz(r, -4, 4)]), k = nz(r, -3, 3), h = nz(r, -3, 3), A = [[v[1] * k, -v[0] * k], [v[1] * h, -v[0] * h]];
    if (Math.abs(v[0]) === Math.abs(v[1]) || k === h) descarta();
    return ej({q: '¿Qué vector genera el núcleo de la matriz?', p: `A=${mat(A)}`, ok: vec(v), mal: [[vec([v[0], -v[1]]), 'Error de signo al despejar una incógnita en función de la otra.'], [vec([v[1], v[0]]), 'Has intercambiado las dos componentes.'], [vec([v[1], -v[0]]), 'Ese vector es proporcional a las filas, y el núcleo es perpendicular a ellas.'], [vec(normal([k, h])), 'Ese vector genera la imagen, no el núcleo.']],
      s: [['Sistema homogéneo', 'El núcleo son las soluciones de $AX=0$.'], ['Una sola ecuación', `Las filas son proporcionales: queda $${fila([v[1], -v[0]], 0)}$.`], ['Solución', `Se cumple con $x=${v[0]}$, $y=${v[1]}$: $${par(v[1])}\\cdot${par(v[0])}+${par(-v[0])}\\cdot${par(v[1])}=0$.`]],
      i: 'El núcleo es el conjunto de soluciones del sistema homogéneo: comprueba qué opción da cero.', m: 1, c: () => cerca(mul(A, v.map(c => [c])).flat(), [0, 0])});
  }
  if (l === 3) {
    const a = [1, nz(r, -3, 3), nz(r, -3, 3)], b = [nz(r, -3, 3), nz(r, -3, 3), nz(r, -3, 3)], p = nz(r, -2, 2), q = nz(r, -2, 2), A = [a, b, a.map((c, i) => p * c + q * b[i])];
    const k = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; if (k.filter(c => c).length < 2 || A[2].every(c => !c)) descarta();
    const v = normal(k); if (v.some(c => Math.abs(c) > 7)) descarta();
    return ej({q: '¿Qué vector genera el núcleo de la matriz?', p: `A=${mat(A)}`, ok: vec(v), mal: [[vec([v[0], -v[1], v[2]]), 'Has olvidado el signo de la componente central.'], [vec([-v[0], v[1], v[2]]), 'Error de signo en la primera componente: no cumple la primera ecuación.'], [vec(a), 'Ese vector es una fila de la matriz; el núcleo es perpendicular a las filas.'], [vec([v[0], v[1], -v[2]]), 'Error de signo en la última componente.'], [vec([v[2], v[1], v[0]]), 'Has escrito las componentes en orden inverso.']],
      s: [['Reducir', `La tercera fila es $${lin([[p, 'F_1'], [q, 'F_2']])}$: sobra. El rango es 2 y el núcleo tiene dimensión $3-2=1$.`], ['Sistema', `$${fila(a, 0)}$, $\\;${fila(b, 0)}$.`], ['Solución', `Es perpendicular a las dos filas. El producto vectorial da $(${k.join(',')})$${Math.abs(k.find(c => c)) !== Math.abs(v.find(c => c)) || k[0] !== v[0] ? `, proporcional a $(${v.join(',')})$` : ''}.`]],
      i: 'En un test basta multiplicar la matriz por cada vector y ver cuál da cero.', m: 2, c: () => cerca(mul(A, v.map(c => [c])).flat(), [0, 0, 0])});
  }
  const n = r.pick([4, 5]), g = r.int(1, n - 2), t = r.int(0, 1);
  if (t) { // A² = A
    const w = r.int(0, 1);
    return ej({q: `La matriz $A$ de orden ${n} cumple $A^2=A$ y su traza es ${g}. Calcula:`, p: w ? '\\dim\\ker A' : '\\operatorname{rg}(I-A)', ok: n - g, mal: [[g, 'Ese es el rango de $A$.'], [n, 'La matriz no es nula, porque su traza no es cero.'], [0, 'Eso ocurriría solo si $A=I$.'], [1, 'Los autovalores 0 pueden repetirse: cuenta cuántos hay.'], [n + g, 'El rango se resta del orden.']],
      s: [['Autovalores', 'De $A^2=A$ se deduce que los autovalores solo pueden ser $0$ y $1$, y que $A$ es diagonalizable.'], ['Traza', `La traza suma los autovalores: hay ${g} iguales a 1. Por tanto, $\\operatorname{rg}A=${g}$.`], ['Conclusión', `$\\dim\\ker A=${n}-${g}=${n - g}$${w ? '' : ', y $I-A$ intercambia los ceros con los unos, así que ese es también su rango'}.`]],
      i: 'En una matriz idempotente, la traza es el rango.', m: 2, c: () => { const [P, I] = [id(n), 0], D = P.map((f, i) => f.map((c, j) => c && i < g ? 1 : 0)); return n - rango(D) === n - g && rango(P.map((f, i) => f.map((c, j) => c - D[i][j]))) === n - g; }});
  }
  const u = Array.from({length: 4}, () => nz(r, -2, 3)), a = r.int(1, 3), N = id(4).map((f, i) => f.map((_, j) => u[j] * [1, a, -1, 2][i]));
  return ej({q: '¿Cuál es la dimensión del núcleo de la matriz?', p: `A=${mat(N)}`, ok: 3, mal: [[1, 'Ese es el rango: todas las filas son proporcionales.'], [0, 'El determinante es cero, así que hay soluciones no nulas.'], [2, 'Solo hay una fila independiente, no dos.'], [4, 'La matriz no es nula.']],
    s: [['Observar las filas', `Todas son múltiplos de $(${u.join(',')})$.`], ['Rango', 'Hay una sola fila independiente: el rango es 1.'], ['Dimensión', '$\\dim\\ker A=4-1=3$.']], i: 'Si todas las filas son proporcionales, el rango es 1.', m: 1, c: () => 4 - rango(tr(N)) === 3});
}

export function espectro(r, l) {
  const S = v => { const o = v.slice().sort((a, b) => a - b); return {tex: o.length === 1 ? `\\{${o[0]}\\}` : `\\{${o.join(',')}\\}`, v: o}; };
  const pc = A => x => det(A.map((f, i) => f.map((c, j) => c - (i === j ? x : 0))));
  if (l === 1) {
    const [a, b] = distintos(r, 2, -5, 6), c = nz(r, -5, 5), A = r.int(0, 1) ? [[a, 0], [c, b]] : [[a, c], [0, b]];
    return ej({q: '¿Cuáles son los autovalores de la matriz?', p: `A=${mat(A)}`, ok: S([a, b]), mal: [[S([-a, -b]), 'Los autovalores son los elementos de la diagonal, sin cambiar el signo.'], [S([a + b, a * b]), 'Has calculado la traza y el determinante, no los autovalores.'], [S([a, c]), 'El elemento de fuera de la diagonal no es un autovalor.'], [S([0, a + b]), 'El determinante no es cero, así que 0 no es un autovalor.'], [S([b, c]), 'El elemento de fuera de la diagonal no es un autovalor.']],
      s: [['Matriz triangular', 'En una matriz triangular los autovalores se leen en la diagonal.'], ['Por qué', `$\\det(A-\\lambda I)=(${lin([[a], [-1, '\\lambda']])})(${lin([[b], [-1, '\\lambda']])})$.`]], i: 'Si hay ceros a un lado de la diagonal, no hace falta calcular nada.', m: .5, c: () => cerca([pc(A)(a), pc(A)(b)], [0, 0])});
  }
  if (l === 2) {
    const [a, b] = distintos(r, 2, -4, 6), [A] = semejante(r, [[a, 0], [0, b]]), t = a + b, d = a * b;
    if (!A[0][1] || !A[1][0]) descarta();
    return ej({q: '¿Cuáles son los autovalores de la matriz?', p: `A=${mat(A)}`, ok: S([a, b]), mal: [[S([A[0][0], A[1][1]]), 'Eso solo vale en matrices triangulares.'], [S([-a, -b]), 'El término en $\\lambda$ es menos la traza: las raíces tienen el signo cambiado.'], [S([t, d]), 'Has dado la traza y el determinante.'], [S([a, -b]), 'Su producto no coincide con el determinante.'], [S([a + 1, b - 1]), 'La suma coincide con la traza, pero el producto no es el determinante.']],
      s: [['Polinomio característico', 'En $2\\times2$ es $\\lambda^2-(\\text{traza})\\lambda+\\text{determinante}$.'], ['Datos', `Traza: $${t}$. Determinante: $${d}$.`], ['Ecuación', `$${lin([[1, '\\lambda^2'], [-t, '\\lambda'], [d]])}=(${lin([[1, '\\lambda'], [-a]])})(${lin([[1, '\\lambda'], [-b]])})=0$.`]], i: 'Busca dos números que sumen la traza y cuyo producto sea el determinante.', m: 1, c: () => cerca([pc(A)(a), pc(A)(b)], [0, 0])});
  }
  if (l === 3) {
    const [a, b, c] = distintos(r, 3, -4, 5), [B] = semejante(r, [[a, 0], [0, b]]), k = r.int(0, 2), e = [nz(r, -3, 3), nz(r, -3, 3)];
    if (!B[0][1] || !B[1][0]) descarta();
    const A = B.map((f, i) => { const g = f.slice(); g.splice(k, 0, e[i]); return g; }); A.splice(k, 0, [0, 1, 2].map(j => j === k ? c : 0));
    return ej({q: '¿Cuáles son los autovalores de la matriz?', p: `A=${mat(A)}`, ok: S([a, b, c]), mal: [[S(A.map((f, i) => f[i])), 'Has leído la diagonal, pero la matriz no es triangular.'], [S([-a, -b, -c]), 'Has cambiado el signo de las raíces.'], [S([-a, -b, c]), 'Las raíces de la ecuación de segundo grado tienen el signo cambiado.'], [S([a, b, -c]), `Del factor $${lin([[c], [-1, '\\lambda']])}$ sale $\\lambda=${c}$.`], [S([a + 1, b - 1, c]), 'La suma es la traza, pero el producto no es el determinante.']],
      s: [['Desarrollo', `La fila ${k + 1} tiene un solo elemento no nulo. Desarrollando $\\det(A-\\lambda I)$ por ella sale el factor $(${lin([[c], [-1, '\\lambda']])})$.`], ['Bloque $2\\times2$', `Queda $${mat(B)}$, con traza $${a + b}$ y determinante $${a * b}$: $${lin([[1, '\\lambda^2'], [-(a + b), '\\lambda'], [a * b]])}=0$.`], ['Raíces', `$\\lambda=${a}$ y $\\lambda=${b}$, además de $\\lambda=${c}$.`]], i: 'Comprueba siempre que los autovalores suman la traza: descarta opciones en segundos.', m: 2, c: () => cerca([a, b, c].map(pc(A)), [0, 0, 0])});
  }
  if (l === 4) {
    const [a, b] = distintos(r, 2, -4, 5, [0]), [A] = semejante(r, [[a, 0], [0, b]]), t = r.int(0, 2), k = nz(r, -3, 3); if (!A[0][1] || !A[1][0]) descarta();
    const [nom, f, por] = [[`A^2${lin([[1, 'z'], [k, 'I']]).slice(1)}`, x => Q(x * x + k), `$\\lambda^2${lin([[1, 'z'], [k]]).slice(1)}$`], [`A^{-1}`, x => Q(1, x), '$1/\\lambda$'], ['A^3', x => Q(x ** 3), '$\\lambda^3$']][t];
    const T = L => Se(L.map(f)); T.x = 0; if (f(a).v === f(b).v) descarta();
    const extra = t === 0 ? [[Se([a * a, b * b]), `Falta sumar $${k}$ a cada autovalor.`], [Se([a + k, b + k]), 'Falta elevar al cuadrado los autovalores.']] : t === 1 ? [[Se([-a, -b]), 'La inversa invierte los autovalores, no les cambia el signo.'], [Se([Q(1, a * b), Q(1, a + b || 1)]), 'Has usado el determinante y la traza en lugar de los autovalores.']] : [[Se([3 * a, 3 * b]), 'El cubo eleva los autovalores, no los multiplica por 3.'], [Se([a * a, b * b]), 'Has elevado al cuadrado, no al cubo.']];
    return ej({q: `Calcula los autovalores de $${nom}$.`, p: `A=${mat(A)}`, ok: Se([f(a), f(b)]), mal: [[Se([a, b]), 'Esos son los autovalores de $A$: falta aplicar la operación.'], ...extra, [Se([f(-a), f(-b)]), 'Los autovalores de $A$ tienen el signo cambiado.'], [Se([f(A[0][0] || 1), f(A[1][1] || 1)]), 'Has usado la diagonal, pero la matriz no es triangular.']],
      s: [['Propiedad', `Si $\\lambda$ es autovalor de $A$, entonces ${por} lo es de $${nom}$. No hace falta calcular la matriz.`], ['Autovalores de $A$', `Traza $${a + b}$ y determinante $${a * b}$: $\\lambda=${a}$ y $\\lambda=${b}$.`], ['Aplicación', `Se obtienen $${f(a).tex}$ y $${f(b).tex}$.`]], i: 'Las potencias y la inversa actúan directamente sobre los autovalores.', m: 1.5, c: () => { const B = t === 0 ? mul(A, A).map((q, i) => q.map((c, j) => c + (i === j ? k : 0))) : t === 1 ? tr(adj(A)).map(q => q.map(c => c / det(A))) : mul(A, mul(A, A)); return cerca([pc(B)(f(a).v), pc(B)(f(b).v)], [0, 0], 1e-6); }});
  }
  const [a, b, c, d] = distintos(r, 4, -4, 5), [P] = semejante(r, [[a, 0], [0, b]]), [T] = semejante(r, [[c, 0], [0, d]]); if (!P[0][1] || !P[1][0] || !T[0][1] || !T[1][0]) descarta();
  const A = [[...P[0], r.int(-2, 2), 1], [...P[1], r.int(-2, 2), r.int(-2, 2)], [0, 0, ...T[0]], [0, 0, ...T[1]]];
  return ej({q: '¿Cuáles son los autovalores de la matriz?', p: `A=${mat(A)}`, ok: S([a, b, c, d]), mal: [[S(A.map((f, i) => f[i])), 'Es triangular por bloques, pero los bloques no son triangulares: la diagonal no basta.'], [S([-a, -b, -c, -d]), 'Todas las raíces tienen el signo cambiado.'], [S([a, b, -c, -d]), 'Las raíces del segundo bloque tienen el signo cambiado.'], [S([a + b, a * b, c + d, c * d]), 'Has dado trazas y determinantes de los bloques.']],
    s: [['Estructura', 'Hay un bloque nulo abajo a la izquierda: los autovalores son los de los dos bloques diagonales.'], ['Primer bloque', `Traza $${a + b}$, determinante $${a * b}$: $\\lambda=${a},\\ ${b}$.`], ['Segundo bloque', `Traza $${c + d}$, determinante $${c * d}$: $\\lambda=${c},\\ ${d}$.`]], i: 'Un bloque de ceros parte el polinomio característico en dos ecuaciones de segundo grado.', m: 2.5, c: () => cerca([a, b, c, d].map(pc(A)), [0, 0, 0, 0], 1e-5)});
}

const AI = k => lin([[1, 'A'], [-k, 'I']]);
const J = (k, n) => Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => i === j ? k : j === i + 1 ? 1 : 0));
const bloques = B => { const n = B.reduce((s, b) => s + b.length, 0), M = Array.from({length: n}, () => Array(n).fill(0)); let o = 0; for (const b of B) { b.forEach((f, i) => f.forEach((c, j) => { M[o + i][o + j] = c; })); o += b.length; } return M; };
export function jordan(r, l) {
  const k = nz(r, -4, 5);
  if (l === 1) {
    const [A] = semejante(r, J(k, 2)); if (A.flat().some(c => !c)) descarta();
    return ej({q: 'La matriz tiene un autovalor doble. ¿Cuál es su forma de Jordan?', p: `A=${mat(A)}`, ok: Ma(J(k, 2)), mal: [[Ma([[k, 0], [0, k]]), 'Si fuera esa, $A$ sería ya un múltiplo de la identidad, y no lo es.'], [Ma(J(-k, 2)), 'El autovalor es la mitad de la traza, con su signo.'], [Ma([[A[0][0], 1], [0, A[1][1]]]), 'En la diagonal van los autovalores, no los elementos de $A$.'], [Ma(J(2 * k, 2)), 'Has puesto la traza; el autovalor es la mitad.']],
      s: [['Autovalor', `La traza es $${2 * k}$ y el determinante $${k * k}$: $(${lin([[1, '\\lambda'], [-k]])})^2=0$, $\\lambda=${k}$ doble.`], ['¿Diagonalizable?', `$${AI(k)}$ no es la matriz nula, así que solo hay un autovector independiente.`], ['Forma', 'Queda un único bloque de tamaño 2, con un 1 encima de la diagonal.']], i: 'Un autovalor doble en una matriz $2\\times2$ que no es múltiplo de la identidad da siempre un bloque de tamaño 2.', m: 1, c: () => { const N = A.map((f, i) => f.map((c, j) => c - (i === j ? k : 0))); return rango(N) === 1 && cerca(mul(N, N).flat(), [0, 0, 0, 0]); }});
  }
  if (l === 2) {
    let m = nz(r, -4, 5); if (m === k) m = k + 2 || 3; const a = nz(r, -3, 3), b = nz(r, -3, 3), modo = r.int(0, 1), ok = modo ? 0 : 0;
    // [[k,a·(t−s),b],[0,k,…],[0,0,m]] diagonalizable ⇔ t=s
    const s = nz(r, -4, 5), T = t => [[k, t - s, a], [0, k, b], [0, 0, m]];
    return ej({q: '¿Para qué valor de $t$ la matriz es diagonalizable?', p: `A=\\begin{pmatrix}${k}&${lin([[1, 't'], [-s]])}&${a}\\\\0&${k}&${b}\\\\0&0&${m}\\end{pmatrix}`, ok: s, mal: [[-s, 'Has cambiado el signo al igualar a cero.'], [k, 'El valor de $t$ no tiene que coincidir con el autovalor.'], [0, `Con $t=0$ el elemento de fuera de la diagonal vale $${-s}$, no cero.`], [m, 'El otro autovalor es simple y no pone condiciones.'], [s + 1, 'Con ese valor el elemento es 1: sale un bloque de Jordan de tamaño 2.']],
      s: [['Autovalores', `La matriz es triangular: $\\lambda=${k}$ doble y $\\lambda=${m}$ simple.`], ['Condición', `Para que sea diagonalizable, $${AI(k)}$ debe tener rango $3-2=1$.`], ['Rango', `$${AI(k)}=\\begin{pmatrix}0&${lin([[1, 't'], [-s]])}&${a}\\\\0&0&${b}\\\\0&0&${m - k}\\end{pmatrix}$ tiene rango 1 solo si $${lin([[1, 't'], [-s]])}=0$.`]], i: 'Solo dan problemas los autovalores repetidos: estudia el rango de $A-\\lambda I$.', m: 1.5, c: () => { const g = t => rango(T(t).map((f, i) => f.map((c, j) => c - (i === j ? k : 0)))); return g(s) === 1 && g(s + 1) === 2; }});
  }
  if (l === 3) {
    let m = nz(r, -4, 5); if (m === k) m = k > 0 ? -k : k + 1 || 2; const dg = r.int(0, 2) === 0, D = dg ? bloques([[[k]], [[k]], [[m]]]) : bloques([J(k, 2), [[m]]]), [A] = semejante(r, D);
    const F = Ma(D);
    return ej({q: `Los autovalores de $A$ son $${k}$ (doble) y $${m}$. ¿Cuál es su forma de Jordan?`, p: `A=${mat(A)}`, ok: F, mal: [[Ma(dg ? bloques([J(k, 2), [[m]]]) : bloques([[[k]], [[k]], [[m]]])), dg ? `$${AI(k)}$ tiene rango 1: hay dos autovectores independientes y no hace falta el 1.` : `$${AI(k)}$ tiene rango 2: solo hay un autovector para $\\lambda=${k}$.`], [Ma(bloques([[[k]], J(m, 2)])), 'El autovalor doble es el otro.'], [Ma([[k, 1, 0], [0, k, 1], [0, 0, m]]), 'El 1 no puede unir autovalores distintos.'], [Ma(bloques([[[k]], [[m]], [[m]]])), 'Has intercambiado las multiplicidades.']],
      s: [['Autovalor doble', `Se estudia $${AI(k)}=${mat(A.map((f, i) => f.map((c, j) => c - (i === j ? k : 0))))}$.`], ['Rango', `Su rango es ${dg ? 1 : 2}, así que hay $3-${dg ? 1 : 2}=${dg ? 2 : 1}$ autovector${dg ? 'es independientes' : ' independiente'}.`], ['Bloques', dg ? 'Hay tantos autovectores como indica la multiplicidad: la matriz es diagonalizable.' : 'Falta un autovector: el autovalor doble forma un bloque de tamaño 2.']], i: 'El número de bloques de un autovalor es $n-\\operatorname{rg}(A-\\lambda I)$.', m: 2.5, c: () => rango(A.map((f, i) => f.map((c, j) => c - (i === j ? k : 0)))) === (dg ? 1 : 2) && cerca(det(A), k * k * m)});
  }
  const casos = l === 4 ? [[2, 1], [3], [3, 1], [2, 2], [2, 1, 1]] : [[3, 1], [2, 2], [3, 2], [4, 1], [2, 2, 1], [3, 1, 1]], t = r.pick(casos), n = t.reduce((a, b) => a + b, 0), g1 = n - t.length, g2 = t.reduce((s, b) => s + Math.max(0, b - 2), 0), g3 = t.reduce((s, b) => s + Math.max(0, b - 3), 0);
  const N = bloques(t.map(b => J(0, b))), nom = a => a.slice().sort((x, y) => y - x).join(' + '), op = x => ({tex: nom(x), v: x}), otras = { 3: [[3], [2, 1], [1, 1, 1]], 4: [[4], [3, 1], [2, 2], [2, 1, 1], [1, 1, 1, 1]], 5: [[5], [4, 1], [3, 2], [3, 1, 1], [2, 2, 1], [2, 1, 1, 1]] }[n].filter(o => o.join() !== t.join());
  const mot = o => o.length !== t.length ? `Esa opción tiene ${o.length} bloque${o.length > 1 ? 's' : ''}, y el número de bloques es $${n}-${g1}=${t.length}$.` : `Tiene el número correcto de bloques, pero no el rango de $(${AI(k)})^2$.`;
  otras.sort((a, b) => Math.abs(a.length - t.length) - Math.abs(b.length - t.length));
  const mal = otras.map(o => [op(o), mot(o)]); if (mal.length < 3) mal.push([{tex: '4', v: [4]}, 'La suma de los tamaños debe ser el orden de la matriz.']);
  return ej({q: `Una matriz $A$ de orden ${n} tiene un único autovalor, $${k}$, y se conocen los rangos siguientes. ¿Qué tamaños tienen sus bloques de Jordan?`, p: `\\operatorname{rg}(${lin([[1, 'A'], [-k, 'I']])})=${g1},\\qquad \\operatorname{rg}(${lin([[1, 'A'], [-k, 'I']])})^2=${g2}`, ok: op(t), mal,
    s: [['Número de bloques', `Es $n-\\operatorname{rg}(A-\\lambda I)=${n}-${g1}=${t.length}$.`], ['Bloques de tamaño 2 o más', `Es la diferencia de rangos: $${g1}-${g2}=${g1 - g2}$.`], ['Reparto', `Los tamaños suman ${n}, hay ${t.length} bloque${t.length > 1 ? 's' : ''} y ${g1 - g2} de ellos ${g1 - g2 === 1 ? 'tiene' : 'tienen'} tamaño 2 o más: ${nom(t)}.`]], i: 'Los rangos de las potencias de $A-\\lambda I$ determinan los bloques sin conocer la matriz.', m: l === 4 ? 1.5 : 2, c: () => rango(N) === g1 && rango(mul(N, N)) === g2 && otras.every(o => { const M = bloques(o.map(b => J(0, b))); return rango(M) !== g1 || rango(mul(M, M)) !== g2; })});
}

// e^{At} por su serie de potencias, para comprobar.
const expm = (A, t) => { const n = A.length; let S = id(n), T = id(n); for (let k = 1; k < 60; k++) { T = mul(T, A).map(f => f.map(c => c * t / k)); S = S.map((f, i) => f.map((c, j) => c + T[i][j])); } return S; };
export function exponencial(r, l) {
  const Fm = (tex, f) => Fn(tex, t => f(t).flat()), dom = [.1, .8];
  const c = (A, f) => () => [.2, .5, .7].every(t => cerca(expm(A, t).flat(), f(t).flat(), 1e-6)), E = k => ex(k, 't');
  if (l === 1) {
    const [a, b] = distintos(r, 2, -4, 5, [0]), A = [[a, 0], [0, b]], f = (p, q, o = 0) => t => [[Math.exp(p * t), o], [o, Math.exp(q * t)]], M = (p, q, o = 0) => mat([[E(p), o], [o, E(q)]].map(g => g.map(String)));
    return ej({q: 'Calcula la exponencial de la matriz.', p: `e^{At},\\quad A=${mat(A)}`, ok: Fm(M(a, b), f(a, b)), d: dom, mal: [[Fm(M(a, b, 1), f(a, b, 1)), 'Fuera de la diagonal quedan ceros: $e^0=1$ solo se aplica en la diagonal.'], [Fm(M(-a, -b), f(-a, -b)), 'Los exponentes conservan su signo.'], [Fm(M(b, a), f(b, a)), 'Has cambiado el orden de la diagonal.'], [Fm(mat([[lin([[a, 'e^t']]), '0'], ['0', lin([[b, 'e^t']])]]), t => [[a * Math.exp(t), 0], [0, b * Math.exp(t)]]), 'El autovalor va en el exponente, no como factor.']],
      s: [['Matriz diagonal', 'La exponencial de una matriz diagonal se calcula elemento a elemento en la diagonal.'], ['Aplicación', `Cada elemento $a$ de la diagonal se convierte en $e^{at}$: $${E(a)}$ y $${E(b)}$.`], ['Fuera de la diagonal', 'Las potencias de $A$ tienen ceros ahí, así que la suma de la serie también.']], i: 'En una matriz diagonal, exponencial de cada elemento de la diagonal.', m: .5, c: c(A, f(a, b))});
  }
  if (l === 2) {
    const a = nz(r, -4, 4), k = nz(r, -4, 5), A = [[a, k], [0, a]], f = (p, q) => t => [[Math.exp(p * t), q(t) * Math.exp(p * t)], [0, Math.exp(p * t)]], e = E(a), M = s => `${e}\\begin{pmatrix}1&${s}\\\\0&1\\end{pmatrix}`;
    return ej({q: 'Calcula la exponencial de la matriz.', p: `e^{At},\\quad A=${mat(A)}`, ok: Fm(M(lin([[k, 't']])), f(a, t => k * t)), d: dom, mal: [[Fm(M(String(k)), f(a, () => k)), 'Falta el factor $t$: sale del término lineal de la serie.'], [Fm(mat([[e, E(k)], ['0', e]]), t => [[Math.exp(a * t), Math.exp(k * t)], [0, Math.exp(a * t)]]), 'La exponencial no se aplica elemento a elemento si la matriz no es diagonal.'], [Fm(M(lin([[Q(k * k, 2), 't^2']])), f(a, t => k * k / 2 * t * t)), 'La parte nilpotente cumple $N^2=0$: no hay término en $t^2$.'], [Fm(M('0'), f(a, () => 0)), 'Has olvidado la parte de fuera de la diagonal.'], [Fm(M(lin([[-k, 't']])), f(a, t => -k * t)), 'Signo cambiado en el término lineal.']],
      s: [['Descomposición', `$A=${lin([[a, 'I']])}+N$ con $N=${mat([[0, k], [0, 0]])}$, y las dos matrices conmutan.`], ['Parte nilpotente', '$N^2=0$, así que la serie se corta: $e^{Nt}=I+Nt$.'], ['Producto', `$e^{At}=${e}\\,(I+Nt)$.`]], i: 'Un número repetido en la diagonal y algo encima: separa $\\lambda I+N$.', m: 1.5, c: c(A, f(a, t => k * t))});
  }
  if (l === 3) {
    if (r.int(0, 1)) {
      const b = r.int(1, 5), a = r.int(0, 1) ? nz(r, -3, 3) : 0, s = sg(r), A = [[a, s * b], [-s * b, a]], C = fun('cos', b, 't'), S = fun('sin', b, 't'), pre = a ? E(a) : '', f = (u, h = 1, g = 0) => t => { const e = Math.exp(a * t), x = h ? Math.cos(b * t) : Math.cosh(b * t), y = h ? Math.sin(b * t) : Math.sinh(b * t); return [[e * x, u * e * y], [(g ? u : -u) * e * y, e * x]]; };
      const M = (u, g = 0) => `${pre}\\begin{pmatrix}${C}&${u > 0 ? '' : '-'}${S}\\\\${(g ? u : -u) > 0 ? '' : '-'}${S}&${C}\\end{pmatrix}`;
      return ej({q: 'Calcula la exponencial de la matriz.', p: `e^{At},\\quad A=${mat(A)}`, ok: Fm(M(s), f(s)), d: dom, mal: [[Fm(M(-s), f(-s)), 'El signo del seno sigue al de la matriz original: mira la derivada en $t=0$.'], [Fm(M(s, 1), f(s, 1, 1)), 'Los dos senos llevan signos opuestos, como en $A$.'], [Fm(`${pre}\\begin{pmatrix}\\cosh ${lin([[b, 't']])}&${s > 0 ? '' : '-'}\\sinh ${lin([[b, 't']])}\\\\${s > 0 ? '-' : ''}\\sinh ${lin([[b, 't']])}&\\cosh ${lin([[b, 't']])}\\end{pmatrix}`, f(s, 0)), 'Los autovalores son complejos: salen senos y cosenos, no funciones hiperbólicas.'], [Fm(`${pre}\\begin{pmatrix}${S}&${s > 0 ? '' : '-'}${C}\\\\${s > 0 ? '-' : ''}${C}&${S}\\end{pmatrix}`, t => { const [[x, y]] = f(s)(t); return [[s * y, s * x], [-s * x, s * y]]; }), 'En $t=0$ debe salir la identidad: el coseno va en la diagonal.']],
        s: [['Autovalores', `Traza $${2 * a}$ y determinante $${a * a + b * b}$: $\\lambda=${a ? a : ''}\\pm ${b === 1 ? '' : b}i$.`], ['Forma', `${a ? `La parte real da el factor $${E(a)}$ y la` : 'La'} parte imaginaria, un giro con $${C}$ y $${S}$.`], ['Signos', `En $t=0$ la derivada de $e^{At}$ es $A$. Como el elemento superior derecho es $${s * b}$, ahí va $${s > 0 ? '' : '-'}${S}$.`]], i: 'Diagonal igual y elementos opuestos fuera: es un giro, con senos y cosenos.', m: 2, c: c(A, f(s))});
    }
    const [a, b] = distintos(r, 2, -3, 4), k = nz(r, -4, 5), q = Q(k, a - b); if (q.t[0].c[1] > 1) descarta();
    const A = [[a, k], [0, b]], f = (o) => t => [[Math.exp(a * t), o(t)], [0, Math.exp(b * t)]], D = (u, w) => lin([[u, a ? E(a) : ''], [w, b ? E(b) : '']]), M = o => mat([[E(a), o], ['0', E(b)]]), ea = t => Math.exp(a * t), eb = t => Math.exp(b * t);
    return ej({q: 'Calcula la exponencial de la matriz.', p: `e^{At},\\quad A=${mat(A)}`, ok: Fm(M(D(q, q.neg())), f(t => q.v * (ea(t) - eb(t)))), d: dom, mal: [[Fm(M(D(q.neg(), q)), f(t => q.v * (eb(t) - ea(t)))), 'Signo cambiado: la derivada en $t=0$ debe dar el elemento de $A$.'], [Fm(M(E(k)), f(t => Math.exp(k * t))), 'La exponencial no se aplica elemento a elemento si la matriz no es diagonal.'], [Fm(M(D(q, q)), f(t => q.v * (ea(t) + eb(t)))), 'En $t=0$ debe salir la identidad, y esa suma no se anula.'], [Fm(M('0'), f(() => 0)), 'La matriz no es diagonal: ese elemento no puede ser cero.'], [Fm(M(D(k, -k)), f(t => k * (ea(t) - eb(t)))), `Falta dividir por la diferencia de autovalores, $${a - b}$.`]],
      s: [['Autovalores', `La matriz es triangular: $\\lambda=${a}$ y $\\lambda=${b}$. En la diagonal quedan $${E(a)}$ y $${E(b)}$.`], ['Elemento superior', `Es una combinación de las dos exponenciales que vale 0 en $t=0$: $c\\,(${lin([[1, E(a)], [-1, E(b)]])})$.`], ['Constante', `Su derivada en $t=0$ debe ser $${k}$: $c\\,(${a}-${par(b)})=${k}$, luego $c=${q.tex}$.`]], i: 'Comprueba dos cosas en cada opción: en $t=0$ da la identidad y su derivada en $t=0$ es $A$.', m: 2, c: c(A, f(t => q.v * (ea(t) - eb(t))))});
  }
  if (l === 4) {
    const [a, b] = r.pick([[1, -1], [3, 1], [3, -1], [2, 0], [4, 2], [5, 1], [1, -3], [4, 0], [0, -2], [5, -1]]), p = (a + b) / 2, q = (a - b) / 2, A = [[p, q], [q, p]], s = u => t => { const x = Math.exp(a * t), y = Math.exp(b * t); return u(x, y); };
    const S = (u, w) => lin([[u, a ? E(a) : ''], [w, b ? E(b) : '']]), M = (g, h, k = '\\frac{1}{2}') => k + mat([[g, h], [h, g]]);
    const ok = s((x, y) => [[(x + y) / 2, (x - y) / 2], [(x - y) / 2, (x + y) / 2]]);
    return ej({q: 'Calcula la exponencial de la matriz.', p: `e^{At},\\quad A=${mat(A)}`, ok: Fm(M(S(1, 1), S(1, -1)), ok), d: dom, mal: [[Fm(M(S(1, 1), S(1, -1), ''), t => ok(t).map(f => f.map(c => 2 * c))), 'Falta el factor $1/2$: en $t=0$ debe salir la identidad.'], [Fm(M(S(1, 1), S(-1, 1)), s((x, y) => [[(x + y) / 2, (y - x) / 2], [(y - x) / 2, (x + y) / 2]])), 'Signo cambiado fuera de la diagonal.'], [Fm(mat([[E(p), E(q)], [E(q), E(p)]]), t => [[Math.exp(p * t), Math.exp(q * t)], [Math.exp(q * t), Math.exp(p * t)]]), 'La exponencial no se aplica elemento a elemento.'], [Fm(mat([[E(a), '0'], ['0', E(b)]]), s((x, y) => [[x, 0], [0, y]])), 'Esa es la exponencial de la forma diagonal: falta deshacer el cambio de base.']],
      s: [['Autovalores', `$\\lambda=${p}\\pm${q}$: $${a}$ con autovector $(1,1)$ y $${b}$ con autovector $(1,-1)$.`], ['Diagonalizar', `$A=PDP^{-1}$ con $P=${mat([[1, 1], [1, -1]])}$ y $P^{-1}=\\frac{1}{2}${mat([[1, 1], [1, -1]])}$.`], ['Exponencial', `$e^{At}=P${mat([[E(a), '0'], ['0', E(b)]])}P^{-1}$.`]], i: 'Matriz simétrica con diagonal constante: los autovectores son $(1,1)$ y $(1,-1)$.', m: 2.5, c: c(A, ok)});
  }
  const a = r.int(-2, 2), p = nz(r, -3, 3), q = nz(r, -3, 3), h = nz(r, -3, 3), A = [[a, p, h], [0, a, q], [0, 0, a]], pre = a ? E(a) : '', g = Q(p * q, 2);
  const F = (u, w, z) => t => { const e = Math.exp(a * t); return [[e, e * p * t, e * (u * t + w * t * t)], [0, e, e * q * t], [0, 0, z ?? e]]; }, M = (u, w) => `${pre}\\begin{pmatrix}1&${lin([[p, 't']])}&${lin([[u, 't'], [w, 't^2']])}\\\\0&1&${lin([[q, 't']])}\\\\0&0&1\\end{pmatrix}`;
  return ej({q: 'Calcula la exponencial de la matriz.', p: `e^{At},\\quad A=${mat(A)}`, ok: Fm(M(h, g), F(h, g.v)), d: dom, mal: [[Fm(M(h, 0), F(h, 0)), 'Falta el término $N^2t^2/2$ de la serie: $N^2$ no es cero.'], [Fm(M(h, p * q), F(h, p * q)), 'Falta el $1/2$ del término cuadrático de la serie.'], [Fm(M(0, g), F(0, g.v)), 'Has perdido el elemento de la esquina en el término lineal.'], [Fm(M(h, g.neg()), F(h, -g.v)), 'El término cuadrático tiene el signo cambiado.']],
    s: [['Parte nilpotente', `${a ? `$A=${lin([[a, 'I']])}+N$. ` : ''}$N=${mat([[0, p, h], [0, 0, q], [0, 0, 0]])}$ tiene solo ceros en la diagonal.`], ['Potencias', `$N^2$ solo conserva la esquina, con $${par(p)}\\cdot${par(q)}=${p * q}$, y $N^3=0$.`], ['Serie', `$e^{Nt}=I+Nt+\\frac{t^2}{2}N^2$: la esquina es $${lin([[h, 't'], [g, 't^2']])}$${a ? `. Todo queda multiplicado por $${E(a)}$` : ''}.`]], i: 'Si $N$ es triangular con diagonal nula, la serie de la exponencial se corta sola.', m: 2.5, c: c(A, F(h, g.v))});
}

export function compatibilidad(r, l) {
  if (l === 1) {
    const [a, b] = [r.int(1, 4), nz(r, -4, 5)], k = nz(r, -4, 5), c = nz(r, -5, 7); if (Math.abs(k) < 2 || mcd(a, b) > 1) descarta();
    return ej({q: '¿Para qué valor de $t$ el sistema es compatible?', p: sistema([fila([a, b], c), `${lin([[a * k, 'x'], [b * k, 'y']])}=t`]), ok: k * c, mal: [[c, 'La segunda ecuación es un múltiplo de la primera: el término independiente también debe multiplicarse.'], [-k * c, 'Signo del factor de proporcionalidad cambiado.'], [c + k, 'El factor multiplica, no se suma.'], [Q(c, k), 'Has dividido en lugar de multiplicar.'], [0, 'Con cero las dos rectas son paralelas y no se cortan.']],
      s: [['Coeficientes', `La segunda fila de coeficientes es $${k}$ veces la primera: las rectas son paralelas o coinciden.`], ['Condición', 'Para que haya solución, el término independiente debe guardar la misma proporción.'], ['Cálculo', `$t=${par(k)}\\cdot${par(c)}=${k * c}$.`]], i: 'Coeficientes proporcionales: compara los términos independientes.', m: 1, c: () => rango([[a, b, c], [a * k, b * k, k * c]]) === 1});
  }
  if (l === 2) {
    const a = r.int(1, 6), b1 = nz(r, -4, 5), s = sg(r), b2 = s * b1 * 1 + 0, inc = -a, c1 = nz(r, 1, 5);
    // x·k + a y = p ; a x + k y = q : det k²−a². En k=a: compatible si p=q; en k=−a: si p=−q.
    const p = c1, q = s * c1, ok = s > 0 ? -a : a;
    return ej({q: '¿Para qué valor de $k$ el sistema es incompatible?', p: sistema([`${lin([[1, 'kx'], [a, 'y']])}=${p}`, `${lin([[a, 'x'], [1, 'ky']])}=${q}`]), ok: Se([ok], 'k'), mal: [[Se([-ok], 'k'), 'Para ese valor las dos ecuaciones son equivalentes: hay infinitas soluciones.'], [Se([a, -a], 'k'), 'Esos son los valores que anulan el determinante, pero en uno de ellos hay infinitas soluciones.'], [Tx('Para ningún valor'), 'Hay un valor en el que las rectas son paralelas y distintas.'], [Se([0], 'k'), 'Con $k=0$ el determinante no es cero: hay solución única.']],
      s: [['Determinante', `$${lin([[1, 'k^2'], [-a * a]])}=0$ cuando $k=\\pm${a}$. Fuera de esos valores hay solución única.`], [`Caso $k=${ok}$`, `Queda $${fila([ok, a], p)}$ y $${fila([a, ok], q)}$. Los coeficientes son opuestos o iguales, pero los términos independientes no lo cumplen: incompatible.`], [`Caso $k=${-ok}$`, 'Las dos ecuaciones dicen lo mismo: infinitas soluciones.']], i: 'Anula el determinante y mira cada valor por separado: uno puede dar infinitas soluciones.', m: 1.5, c: () => rango([[ok, a], [a, ok]]) === 1 && rango([[ok, a, p], [a, ok, q]]) === 2 && rango([[-ok, a, p], [a, -ok, q]]) === 1});
  }
  if (l === 3) {
    const f = [1, nz(r, -3, 3), nz(r, -3, 3)], g = [nz(r, -3, 3), nz(r, -3, 3), nz(r, -3, 3)], [u, v] = [nz(r, -2, 2), nz(r, -2, 2)], b = [nz(r, -4, 5), nz(r, -4, 5)], h = f.map((c, i) => u * c + v * g[i]), ok = u * b[0] + v * b[1];
    if (rango([f, g]) < 2 || h.filter(c => c).length < 2) descarta();
    return ej({q: '¿Para qué valor de $t$ el sistema es compatible?', p: sistema([fila(f, b[0]), fila(g, b[1]), fila(h, 't')]), ok, mal: [[u * b[0] - v * b[1], 'Has cambiado el signo de uno de los coeficientes de la combinación.'], [b[0] + b[1], `La tercera ecuación no es la suma de las otras: es $${lin([[u, 'E_1'], [v, 'E_2']])}$.`], [-ok, 'Signo cambiado al despejar.'], [0, 'El término independiente debe cumplir la misma combinación que las filas.'], [v * b[0] + u * b[1], 'Has intercambiado los coeficientes de la combinación.'], [ok + 1, 'Error de cálculo en la combinación de los términos independientes.']],
      s: [['Filas dependientes', `El determinante de los coeficientes es cero: la tercera fila es $${lin([[u, 'F_1'], [v, 'F_2']])}$.`], ['Rouché-Frobenius', 'Para que sea compatible, el rango de la ampliada debe seguir siendo 2: el término independiente cumple la misma relación.'], ['Cálculo', `$t=${lin([[u, 'b_1'], [v, 'b_2']])}=${lin([[u * b[0]], [v * b[1]]])}=${ok}$, con $b_1=${b[0]}$ y $b_2=${b[1]}$.`]], i: 'Tres ecuaciones con determinante cero: busca qué combinación relaciona las filas.', m: 2, c: () => rango([[...f, b[0]], [...g, b[1]], [...h, ok]]) === 2});
  }
  if (l === 4) {
    // Sistema 3 ecuaciones, 2 incógnitas: compatible si det ampliada = 0 → dos valores de a.
    const x = nz(r, -3, 4), y = nz(r, -3, 4), p = nz(r, 1, 3), q = nz(r, -3, 3), f = [p, q], g = [nz(r, -3, 4), nz(r, -3, 4)], b = [f[0] * x + f[1] * y, g[0] * x + g[1] * y]; if (f[0] * g[1] === f[1] * g[0]) descarta();
    // tercera: a x + y·m = a² + n con a raíces de a² − a x + (n − m y) = 0
    const w = nz(r, -4, 5), v = x - w, m = nz(r, -3, 3), n = m * y + w * v; if (w === v || !v) descarta();
    return ej({q: '¿Para qué valores de $a$ el sistema es compatible?', p: sistema([fila(f, b[0]), fila(g, b[1]), `${lin([[1, 'ax'], [m, 'y']])}=${lin([[1, 'a^2'], [n]])}`]), ok: Se([w, v], 'a'), mal: [[Se([-w, -v], 'a'), 'Las raíces de la ecuación tienen el signo cambiado.'], [Se([w], 'a'), 'La ecuación en $a$ es de segundo grado: falta la otra raíz.'], [Se([x, y], 'a'), 'Esa es la solución $(x,y)$ de las dos primeras ecuaciones, no los valores de $a$.'], [Se([0, x], 'a'), 'Has olvidado los términos independientes al sustituir.'], [Se([w, -v], 'a'), 'Una de las raíces tiene el signo cambiado.']],
      s: [['Dos primeras ecuaciones', `Tienen solución única: $x=${x}$, $y=${y}$.`], ['Tercera ecuación', `Debe cumplirla el mismo punto: $${lin([[x, 'a'], [m * y]])}=${lin([[1, 'a^2'], [n]])}$.`], ['Ecuación en $a$', `$${lin([[1, 'a^2'], [-x, 'a'], [w * v]])}=0$, es decir, $(${lin([[1, 'a'], [-w]])})(${lin([[1, 'a'], [-v]])})=0$.`]], i: 'Con más ecuaciones que incógnitas, resuelve dos y obliga a la tercera.', m: 2, c: () => [w, v].every(a => rango([[...f, b[0]], [...g, b[1]], [a, m, a * a + n]]) === 2)});
  }
  const a = nz(r, -4, 5), b = nz(r, -5, 6), c = nz(r, -3, 3), e = nz(r, -3, 4); // det nulo en k=a, compatible indeterminado si m=b
  const F = [[1, 1, c], [1, 2, c + 1], [2, 3, a + 0]], z = 2 * c + 1, B = [e, e + 1], K = z + a, M = B[0] + B[1] + b;
  // tercera fila: 2x+3y+(k + z − K')z = m ; con k=K → coeficiente = z
  const kk = nz(r, -4, 5), coefK = t => t + z - kk, mm = B[0] + B[1];
  const Op = (k, s, m) => ({tex: `k${s === '=' ? '=' : '\\ne '}${k}\\ \\text{y}\\ m=${m}`, v: [k, m, +(s === '=')]});
  return ej({q: '¿Qué condición hace que el sistema tenga infinitas soluciones?', p: sistema([fila(F[0], B[0]), fila(F[1], B[1]), `2x+3y${z === kk ? '+k' : `+(${lin([[1, 'k'], [z - kk]])})`}z=m`]), ok: Op(kk, '=', mm),
    mal: [[{tex: `k=${kk}\\ \\text{y}\\ m\\ne ${mm}`, v: [kk, mm, 9]}, 'Con $m$ distinto el rango de la ampliada sube a 3 y el sistema es incompatible.'], [Op(kk, 'ne', mm), 'Si $k$ no toma ese valor, el determinante no es cero y la solución es única.'], [Op(-kk, '=', mm), 'Signo cambiado al anular el determinante.'], [Op(kk, '=', -mm), 'El término independiente debe ser la suma de los otros dos, con su signo.']],
    s: [['Relación entre filas', `La suma de las dos primeras ecuaciones es $${fila([2, 3, z], mm)}$.`], ['Rango de los coeficientes', `Para que baje a 2, la tercera debe tener esos mismos coeficientes: $${lin([[1, 'k'], [z - kk]])}=${z}$, es decir, $k=${kk}$.`], ['Rango de la ampliada', `Para que también sea 2, $m=${mm}$. Entonces hay infinitas soluciones con un parámetro.`]], i: 'Infinitas soluciones exige dos cosas: determinante cero y término independiente compatible.', m: 2.5, c: () => { const T = (k, m) => [[...F[0], B[0]], [...F[1], B[1]], [2, 3, coefK(k), m]]; return rango(T(kk, mm)) === 2 && rango(T(kk, mm + 1)) === 3 && rango(T(kk + 1, mm).map(f => f.slice(0, 3))) === 3; }});
}

export function proyeccion(r, l) {
  const w = r.pick([[1, 2, 2], [2, 1, 2], [2, -1, 2], [1, 1, 1], [1, -1, 1], [1, 0, 1], [2, 1, 0], [1, 1, 0], [1, 2, -1]]), n2 = dot(w, w);
  if (l <= 2) {
    const t = l === 1 ? Q(nz(r, -4, 5)) : Q(nz(r, -5, 6), r.pick([1, 1, n2])), u = [nz(r, -5, 6), nz(r, -5, 6), nz(r, -5, 6)], d = dot(u, w), q = Q(d, n2);
    if (!d || (q.t[0].c[1] > (l === 1 ? 1 : 3)) || Math.abs(d) === n2) descarta();
    if (l === 1) return ej({q: 'Halla el valor de $t$ que hace mínima la distancia $\\lVert u-t\\,v\\rVert$.', p: `u=(${u.join(',')}),\\qquad v=(${w.join(',')})`, ok: q, mal: [[d, 'Falta dividir por $v\\cdot v$.'], [q.neg(), 'Signo cambiado en el producto escalar.'], [Q(d, dot(u, u)), 'Has dividido por $u\\cdot u$; se divide por el vector sobre el que se proyecta.'], [n2, 'Ese es el cuadrado de la norma de $v$.'], [RA(n2, d, n2), 'Has dividido por la norma en lugar de por su cuadrado.']],
      s: [['Condición de mínimo', 'La distancia es mínima cuando $u-tv$ es perpendicular a $v$: $(u-tv)\\cdot v=0$.'], ['Productos escalares', `$u\\cdot v=${d}$ y $v\\cdot v=${n2}$.`], ['Despejar', `$t=\\frac{u\\cdot v}{v\\cdot v}=\\frac{${d}}{${n2}}$.`]], i: 'Mínima distancia a una recta por el origen: proyección ortogonal.', m: 1, c: () => { const f = s => Math.hypot(...u.map((c, i) => c - s * w[i])); return f(q.v) < f(q.v + .01) && f(q.v) < f(q.v - .01); }});
    return ej({q: 'Calcula la proyección ortogonal de $u$ sobre la dirección de $v$.', p: `u=(${u.join(',')}),\\qquad v=(${w.join(',')})`, ok: Pt(...w.map(c => q.por(c))), mal: [[Pt(...w.map(c => c * d)), 'Falta dividir por el cuadrado de la norma de $v$.'], [Pt(...w.map(c => q.por(-c))), 'El producto escalar tiene el signo cambiado.'], [Pt(...u.map((c, i) => Q(c).menos(q.por(w[i])))), 'Esa es la parte perpendicular, $u$ menos la proyección.'], [Pt(...u.map(c => q.por(c))), 'Has multiplicado por $u$; la proyección va en la dirección de $v$.']],
      s: [['Fórmula', '$\\operatorname{proy}_v u=\\dfrac{u\\cdot v}{v\\cdot v}\\,v$.'], ['Productos escalares', `$u\\cdot v=${d}$ y $v\\cdot v=${n2}$. El factor es $${q.tex}$.`], ['Vector', `Se multiplica $v$ por $${q.tex}$.`]], i: 'La proyección es un múltiplo de $v$: descarta las opciones que no lo sean.', m: 1.5, c: () => cerca(dot(u.map((c, i) => c - q.v * w[i]), w), 0)});
  }
  if (l === 3) {
    const u = [r.int(-3, 5), r.int(-3, 5), r.int(-3, 5)], d = dot(u, w), uu = dot(u, u), D = Q(uu * n2 - d * d, n2), [n, m] = D.t[0]?.c ?? [0, 1], ok = RA(n * m, 1, m); // √(n/m)
    if (!d || !n || n * m > 120 || (ok.t[0].r > 30)) descarta();
    return ej({q: 'Calcula la distancia del punto $P$ a la recta que pasa por el origen con dirección $v$.', p: `P=(${u.join(',')}),\\qquad v=(${w.join(',')})`, ok, mal: [[D, 'Ese es el cuadrado de la distancia: falta la raíz.'], [RA(uu), 'Esa es la distancia de $P$ al origen.'], [RA(n2, Math.abs(d), n2), 'Esa es la longitud de la proyección, no la distancia.'], [RA(uu * n2 - d * d), 'Falta dividir por la norma de $v$.'], [RA(uu + n2), 'La distancia no se obtiene sumando los cuadrados de las normas.']],
      s: [['Triángulo rectángulo', 'La distancia $h$, la proyección y $\\overrightarrow{OP}$ forman un triángulo rectángulo: $h^2=\\lVert P\\rVert^2-\\frac{(P\\cdot v)^2}{v\\cdot v}$.'], ['Datos', `$\\lVert P\\rVert^2=${uu}$, $P\\cdot v=${d}$, $v\\cdot v=${n2}$.`], ['Cálculo', `$h^2=${uu}-\\frac{${d * d}}{${n2}}=${D.tex}$.`]], i: 'Distancia a una recta por el origen: Pitágoras con la proyección.', m: 2, c: () => cerca(Math.min(...Array.from({length: 1}, () => { const t = d / n2; return Math.hypot(...u.map((c, i) => c - t * w[i])); })), ok.v)});
  }
  if (l === 4) {
    const x = [-1, 0, 1], b = nz(r, -3, 4), a = r.int(-2, 4), e = nz(r, -2, 2), y = [a - b + e, a - 2 * e, a + b + e]; // recta y=a+bx exacta por mínimos cuadrados
    if (!a) descarta();
    const Y = (m, n) => ({tex: `y=${lin([[m, 'x'], [n]])}`, v: [X.de(m).v, X.de(n).v]});
    return ej({q: '¿Qué recta se ajusta mejor por mínimos cuadrados a los tres puntos?', p: x.map((c, i) => `(${c},${y[i]})`).join(',\\quad '), ok: Y(b, a), mal: [[Y(y[1] - y[0], y[1]), 'Esa recta pasa por los dos primeros puntos, pero no tiene en cuenta el tercero.'], [Y(-b, a), 'La pendiente tiene el signo cambiado.'], [Y(2 * b, a), 'Falta dividir por la suma de los cuadrados de $x$, que es 2.'], [Y(b, y[1]), 'La ordenada en el origen es la media de las $y$, no el valor en $x=0$.'], [Y(b, 3 * a), 'Falta dividir la suma de las $y$ entre 3.']],
      s: [['Simplificación', 'Las abscisas $-1,0,1$ suman cero, así que las dos ecuaciones normales se separan.'], ['Ordenada', `Es la media de las $y$: $\\frac{${y.map((c, i) => i && c >= 0 ? '+' + c : c).join('')}}{3}=${a}$.`], ['Pendiente', `$\\frac{\\sum xy}{\\sum x^2}=\\frac{${y[2]}-${par(y[0])}}{2}=${b}$.`]], i: 'Si las abscisas están centradas en cero, la recta de ajuste sale con dos medias.', m: 2, c: () => { const f = (m, n) => x.reduce((s, c, i) => s + (y[i] - m * c - n) ** 2, 0), z = f(b, a); return z < f(b + .01, a) && z < f(b - .01, a) && z < f(b, a + .01) && z < f(b, a - .01); }});
  }
  const n = r.pick([[1, 1, 1], [1, 2, 2], [2, -1, 2], [1, -1, 1], [2, 2, 1], [1, 1, -1]]), k = nz(r, -3, 3), nn = dot(n, n), p0 = distintos(r, 1, -3, 3).concat([r.int(-3, 3), r.int(-3, 3)]);
  let q0 = n[2] === 1 || n[2] === -1 ? [p0[0], p0[1], -n[2] * (n[0] * p0[0] + n[1] * p0[1])] : n[0] === 1 ? [-(n[1] * p0[1] + n[2] * p0[2]), p0[1], p0[2]] : [p0[0], -(n[0] * p0[0] + n[2] * p0[2]) * n[1], p0[2]];
  const u = q0.map((c, i) => c + k * n[i]), d = dot(u, n), sim = r.int(0, 1), ok = sim ? u.map((c, i) => c - 2 * k * n[i]) : q0; if (q0.some(c => Math.abs(c) > 9) || !q0.some(c => c)) descarta();
  return ej({q: sim ? 'Calcula el punto simétrico de $P$ respecto del plano.' : 'Calcula la proyección ortogonal de $P$ sobre el plano.', p: `P=(${u.join(',')}),\\qquad ${fila(n, 0)}`, ok: Pt(...ok), mal: [[Pt(...(sim ? q0 : u.map((c, i) => c - 2 * k * n[i]))), sim ? 'Esa es la proyección: para el simétrico hay que avanzar el doble.' : 'Ese es el simétrico: te has pasado al otro lado del plano.'], [Pt(...u.map((c, i) => c + k * n[i])), 'Te has alejado del plano: signo cambiado.'], [Pt(...n.map(c => k * c)), 'Esa es la componente perpendicular al plano.'], [Pt(...u.map((c, i) => Q(c).menos(d * n[i]))), 'Falta dividir por el cuadrado de la norma del vector normal.']],
    s: [['Recta perpendicular', `Desde $P$ se avanza en la dirección normal $n=(${n.join(',')})$: $P+s\\,n$.`], ['Corte con el plano', `$P\\cdot n=${d}$ y $n\\cdot n=${nn}$: $${d}+${nn}s=0$, luego $s=${-k}$.`], ['Punto', sim ? `La proyección está en $s=${-k}$; el simétrico, en $s=${-2 * k}$.` : `Se sustituye $s=${-k}$ en $P+s\\,n$.`]], i: sim ? 'El simétrico está al doble de distancia que la proyección, en la misma recta.' : 'Proyectar sobre un plano es quitar la componente en la dirección normal.', m: 2, c: () => { const z = ok.map((c, i) => sim ? (c + u[i]) / 2 : c); return cerca(dot(z, n), 0) && rango([u.map((c, i) => c - z[i]), n]) === 1; }});
}
