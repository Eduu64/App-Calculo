// Generador de supuestos y de exámenes del segundo ejercicio de ITA. Cada familia copia el formato y los puntos de los exámenes reales.
// Un modelo sale siempre igual de su número (la semilla), así que basta guardar el número para volver a él. Cálculo puro, sin pantalla.
// Supuesto: {k, c, t, e: enunciado, p: [{q, pts, s: solución, r?: resultado, m?: 'num'|'texto'|'lista', u?: unidad, cod?}]}. Sin `r`, lo puntúa quien estudia.
let azar = Math.random;
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1)), una = a => a[Math.floor(azar() * a.length)];
const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = entre(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const dec = x => String(Math.round(x * 100) / 100).replace('.', ',');
const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), en = (n, b) => n.toString(b).toUpperCase(), pot = (n, e) => `${n}<sup>${e}</sup>`;
const BASE = {2: 'binario', 8: 'octal', 10: 'decimal', 16: 'hexadecimal'}, seguro = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cod = t => `<pre tabindex="0"><code>${seguro(t)}</code></pre>`, tabla = f => `<div class="tabla"><table><thead><tr>${f[0].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${f.slice(1).map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const P = l => l.map(x => `<p>${x}</p>`).join('');
/** Azar repetible a partir de un número. */
export function sembrar(n) { let s = (n % 2147483646) + 1; for (let i = 0; i < 3; i++) s = s * 48271 % 2147483647; return () => (s = s * 48271 % 2147483647) / 2147483647; }

/** Tramos [proceso, inicio, fin] del diagrama de Gantt. `ps` son [nombre, llegada, ráfaga] por orden de llegada. */
export function gantt(ps, alg, q = 1) {
  const falta = ps.map(p => p[2]), cola = [], g = []; let t = 0, i = 0;
  const llegan = () => { while (i < ps.length && ps[i][1] <= t) cola.push(i++); };
  while (falta.some(x => x > 0)) {
    llegan();
    if (!cola.length) { t = ps[i][1]; continue; }
    if (alg === 'SJF') cola.sort((a, b) => ps[a][2] - ps[b][2] || a - b);
    const p = cola.shift(), d = alg === 'RR' ? Math.min(q, falta[p]) : falta[p];
    g.push([ps[p][0], t, t + d]); t += d; falta[p] -= d;
    llegan(); // Los que llegan durante el turno entran antes que el que vuelve.
    if (falta[p]) cola.push(p);
  }
  return g;
}
export function columnar(txt, clave) {
  const k = [...clave];
  return k.map((c, i) => [c, i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])).map(([, i]) => [...txt].filter((_, j) => j % k.length === i).join('')).join('');
}
/** Orden en que se atienden las peticiones. SSTF devuelve null si hay un empate, porque valdrían dos respuestas. */
export function disco(cab, l, alg) {
  if (alg === 'FIFO') return [...l];
  if (alg === 'LIFO') return [...l].reverse();
  const suben = l.filter(x => x >= cab).sort((a, b) => a - b), bajan = l.filter(x => x < cab);
  if (alg === 'SCAN') return [...suben, ...bajan.sort((a, b) => b - a)];
  if (alg === 'C-SCAN') return [...suben, ...bajan.sort((a, b) => a - b)];
  const quedan = [...l], r = []; let x = cab;
  while (quedan.length) { quedan.sort((a, b) => Math.abs(a - x) - Math.abs(b - x)); if (quedan.length > 1 && Math.abs(quedan[0] - x) === Math.abs(quedan[1] - x)) return null; r.push(x = quedan.shift()); }
  return r;
}
/** Estado de la lista después de cada pasada de la burbuja, hasta la que no hace cambios. */
export function pasadas(l) {
  const a = [...l], r = [];
  for (let i = 1; i < a.length; i++) { let c = false; for (let j = 0; j < a.length - i; j++) if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; c = true; } r.push([...a]); if (!c) break; }
  return r;
}
/** Partición de quicksort con el último elemento como pivote. */
export function particion(l) { const a = [...l], n = a.length - 1; let i = -1; for (let j = 0; j < n; j++) if (a[j] <= a[n]) { i++; [a[i], a[j]] = [a[j], a[i]]; } [a[i + 1], a[n]] = [a[n], a[i + 1]]; return a; }
export function binaria(l, x) { const v = []; let a = 1, b = l.length; while (a <= b) { const m = Math.floor((a + b) / 2); v.push(m); if (l[m - 1] === x) break; if (l[m - 1] < x) a = m + 1; else b = m - 1; } return v; }

// ---------- Cambio de base ----------
const grupos = (t, k) => t.padStart(Math.ceil(t.length / k) * k, '0').match(new RegExp(`.{${k}}`, 'g'));
function convierte(n, a, b, pts) {
  const bin = en(n, 2), k = {8: 3, 16: 4}, porBits = () => { const g = grupos(bin, k[b]); return `Agrupa los bits de ${k[b]} en ${k[b]} desde la derecha: ${g.map(x => `${x} = ${en(parseInt(x, 2), b)}`).join(', ')}.`; };
  const aBits = () => `Cada cifra ${a === 8 ? 'octal son 3' : 'hexadecimal son 4'} bits: ${[...en(n, a)].map(x => `${x} = ${parseInt(x, a).toString(2).padStart(k[a], '0')}`).join(', ')}.`;
  let s;
  if (a === 10) { const l = []; for (let x = n; x > 0; x = Math.floor(x / b)) l.push(`${x} ÷ ${b} = ${Math.floor(x / b)}, resto ${en(x % b, b)}`); s = [`Divide entre ${b} hasta llegar a 0: ${l.join('; ')}.`, 'Lee los restos del último al primero.']; }
  else if (b === 10) s = [`Suma cada cifra por su potencia: ${[...en(n, a)].map((x, i, z) => [parseInt(x, a), z.length - 1 - i]).filter(x => x[0]).map(([x, e]) => `${x} × ${pot(a, e)}`).join(' + ')}.`];
  else if (b === 2) s = [aBits(), 'Quita los ceros de la izquierda.'];
  else s = [...(a === 2 ? [] : [aBits()]), porBits()];
  return {q: `Pásalo a ${BASE[b]}.`, pts, r: en(n, b), m: 'texto', s: P([...s, `<b>Resultado: ${en(n, b)}</b>`])};
}
function bases() {
  const v = entre(0, 3);
  if (v === 0) { const n = entre(1500, 190000); return {e: `<p>Convierte el número decimal <b>${n}</b> a otras tres bases.</p>`, p: mezcla([16, 8, 2]).map(b => convierte(n, 10, b, 3))}; }
  if (v === 1) { const n = entre(80, 45000); return {e: `<p>Transforma el número octal <b>${en(n, 8)}</b>.</p>`, p: [2, 16].map(b => convierte(n, 8, b, 4.5))}; }
  if (v === 2) { const n = entre(4096, 65535); return {e: `<p>Convierte el hexadecimal <b>${en(n, 16)}</b> a otras tres bases.</p>`, p: [2, 8, 10].map(b => convierte(n, 16, b, 3))}; }
  const a = entre(130, 255), b = entre(4100, 8190), c = entre(200, 900), con = (n, x, y, pts) => { const r = convierte(n, x, y, pts); return {...r, q: `Pasa el ${BASE[x]} <b>${en(n, x)}</b> a ${BASE[y]}.`}; };
  return {e: '<p>Haz estas cuatro conversiones.</p>', p: [con(a, 2, 10, 3), con(b, 2, 8, 1.5), con(b, 2, 16, 1.5), con(c, 10, 8, 3)]};
}
// ---------- Memoria paginada ----------
const bitsDe = x => Math.ceil(Math.log2(x)), justo = (x, que) => { const a = bitsDe(x); return `Para numerar ${x} ${que} hacen falta ${a} bits: ${pot(2, a)} = ${2 ** a}${2 ** a === x ? '' : `, porque ${pot(2, a - 1)} = ${2 ** (a - 1)} no llega`}.`; };
function memoria() {
  const v = entre(0, 4);
  if (v === 0) {
    const p = entre(10, 60), w = 2 ** entre(9, 12), by = una([2, 4]), m = una([32, 64, 125, 128, 200, 256]), o = Math.log2(w * by), a = bitsDe(p), b = bitsDe(m), kb = m * w * by / 1024, pide = `La página mide ${w} × ${by} = ${w * by} bytes = ${pot(2, o)}: el desplazamiento usa ${o} bits.`;
    return {e: `<p>Un sistema con memoria paginada tiene un espacio virtual de <b>${p} páginas</b> de <b>${w} palabras</b> (1 palabra = ${by} bytes). La memoria física tiene <b>${m} marcos</b>. Las direcciones van en bytes.</p>`, p: [
      {q: '¿Cuántos bits tiene una dirección virtual?', pts: 3, r: String(a + o), m: 'num', u: 'bits', s: P([pide, justo(p, 'páginas'), `<b>Total: ${a} + ${o} = ${a + o} bits</b>`])},
      {q: '¿Cuántos bits tiene una dirección física?', pts: 3, r: String(b + o), m: 'num', u: 'bits', s: P(['El desplazamiento es el mismo que en la virtual.', justo(m, 'marcos'), `<b>Total: ${b} + ${o} = ${b + o} bits</b>`])},
      {q: '¿Cuántos KB mide la memoria física?', pts: 3, r: String(kb), m: 'num', u: 'KB', s: P([`${m} marcos × ${w * by} bytes = ${miles(m * w * by)} bytes.`, `<b>Entre 1.024: ${miles(kb)} KB</b>`])}]};
  }
  if (v === 1) {
    const d = entre(9, 13), n = una([24, 28, 32]), f = entre(24, 30), mb = 2 ** (f - 20);
    return {e: `<p>Las direcciones virtuales tienen <b>${n} bits</b>: los <b>${d}</b> menos significativos son el desplazamiento y el resto, el número de página. Hay <b>${mb} MB</b> de memoria física.</p>`, p: [
      {q: '¿Cuántos bytes mide una página?', pts: 3, r: String(2 ** d), m: 'num', u: 'bytes', s: P(['El desplazamiento recorre todos los bytes de la página.', `<b>${pot(2, d)} = ${miles(2 ** d)} bytes</b>`])},
      {q: '¿Cuántas páginas virtuales puede haber?', pts: 3, r: String(2 ** (n - d)), m: 'num', u: 'páginas', s: P([`Quedan ${n} − ${d} = ${n - d} bits para el número de página.`, `<b>${pot(2, n - d)} = ${miles(2 ** (n - d))} páginas</b>`])},
      {q: '¿Cuántos marcos caben en la memoria física?', pts: 3, r: String(2 ** (f - d)), m: 'num', u: 'marcos', s: P([`Un marco mide lo mismo que una página. ${mb} MB = ${pot(2, f)} bytes.`, `<b>${pot(2, f)} ÷ ${pot(2, d)} = ${pot(2, f - d)} = ${miles(2 ** (f - d))} marcos</b>`])}]};
  }
  if (v === 2) {
    const k = entre(12, 14), t = una([10, 20, 50]), E = 2 ** (32 - k), c = E * t / 1e6, ms = una([100, 200, 250, 400, 500].filter(x => c < x * .6));
    return {e: `<p>Un sistema usa direcciones de <b>32 bits</b> y páginas de <b>${2 ** (k - 10)} KB</b>. La tabla de páginas está en registros, con una palabra de 32 bits por entrada. Al iniciar un proceso se copia desde memoria, a una palabra cada <b>${t} ns</b>. Cada proceso se ejecuta <b>${ms} ms</b>, incluida esa carga. Redondea a dos decimales.</p>`, p: [
      {q: '¿Cuántos ms se van en cargar la tabla?', pts: 4.5, r: dec(c), m: 'num', u: 'ms', s: P([`El desplazamiento usa ${k} bits, porque la página mide ${pot(2, k)} bytes. Quedan ${32 - k} para el número de página.`, `Entradas: ${pot(2, 32 - k)} = ${miles(E)}.`, `<b>${miles(E)} × ${t} ns = ${dec(c)} ms</b>`])},
      {q: '¿Cuántos ms se ejecuta realmente?', pts: 4.5, r: dec(ms - c), m: 'num', u: 'ms', s: P([`<b>${ms} − ${dec(c)} = ${dec(ms - c)} ms</b>`, `La carga se lleva el ${dec(100 * c / ms)} % del tiempo.`])}]};
  }
  if (v === 3) {
    const a = entre(20, 30), b = entre(24, 32), k = una([1, 2, 4, 8]), sz = n => n >= 30 ? [2 ** (n - 30), 'GB', 30] : [2 ** (n - 20), 'MB', 20], x = sz(a), y = sz(b), g = Math.log2(k) + 10;
    return {e: `<p>Un sistema paginado usa direcciones virtuales de <b>${a} bits</b>, físicas de <b>${b} bits</b> y páginas de <b>${k} KB</b>.</p>`, p: [
      {q: `¿Cuántos ${x[1]} mide el espacio virtual?`, pts: 3, r: String(x[0]), m: 'num', u: x[1], s: P([`${pot(2, a)} bytes = ${pot(2, a - x[2])} × ${pot(2, x[2])}.`, `<b>${x[0]} ${x[1]}</b>`])},
      {q: `¿Cuántos ${y[1]} mide, como mucho, la memoria física?`, pts: 3, r: String(y[0]), m: 'num', u: y[1], s: P([`${pot(2, b)} bytes = ${pot(2, b - y[2])} × ${pot(2, y[2])}.`, `<b>${y[0]} ${y[1]}</b>`])},
      {q: '¿Cuántas páginas tiene el espacio virtual?', pts: 3, r: String(2 ** (a - g)), m: 'num', u: 'páginas', s: P([`La página mide ${pot(2, g)} bytes.`, `<b>${pot(2, a)} ÷ ${pot(2, g)} = ${pot(2, a - g)} = ${miles(2 ** (a - g))} páginas</b>`])}]};
  }
  const kb = una([1, 2, 4]), T = kb * 1024, marcos = mezcla(Array.from({length: 12}, (_, i) => i)).slice(0, 5), dirs = mezcla([0, 1, 2, 3, 4]).slice(0, 3).map(p => [p, entre(1, T - 1)]);
  return {e: `<p>Un sistema tiene páginas de <b>${kb} KB</b> y esta tabla de páginas. Traduce las direcciones virtuales a físicas.</p>${tabla([['Página', 'Marco'], ...marcos.map((m, i) => [i, m])])}`, p: dirs.map(([p, d]) => ({q: `Dirección virtual <b>${p * T + d}</b>`, pts: 3, r: String(marcos[p] * T + d), m: 'num', u: '', s: P([`${p * T + d} ÷ ${T}: página ${p} y desplazamiento ${d}.`, `La página ${p} está en el marco ${marcos[p]}.`, `<b>${marcos[p]} × ${T} + ${d} = ${marcos[p] * T + d}</b>`])}))};
}
// ---------- SQL ----------
const ESQ = [
  {p: 'Buque', a: 'tipo', h: 'Reparacion', fk: 'buque_id', n: 'coste', lp: 'buques', cp: 'cada buque', la: 'cada tipo de buque', lh: 'reparaciones', nin: 'ninguna reparación', sum: 'coste total', val: ['Fragata', 'Submarino', 'Patrullero']},
  {p: 'Departamento', a: 'sede', h: 'Empleado', fk: 'dpto_id', n: 'salario', lp: 'departamentos', cp: 'cada departamento', la: 'cada sede', lh: 'empleados', nin: 'ningún empleado', sum: 'salario total', val: ['Ferrol', 'Cartagena', 'Cádiz']},
  {p: 'Proveedor', a: 'provincia', h: 'Pedido', fk: 'proveedor_id', n: 'importe', lp: 'proveedores', cp: 'cada proveedor', la: 'cada provincia', lh: 'pedidos', nin: 'ningún pedido', sum: 'importe total', val: ['Murcia', 'Madrid', 'Pontevedra']},
  {p: 'Producto', a: 'categoria', h: 'Venta', fk: 'producto_id', n: 'cantidad', lp: 'productos', cp: 'cada producto', la: 'cada categoría', lh: 'ventas', nin: 'ninguna venta', sum: 'cantidad total', val: ['Repuestos', 'Pinturas', 'Herramientas']},
  {p: 'Taller', a: 'arsenal', h: 'Orden', fk: 'taller_id', n: 'horas', lp: 'talleres', cp: 'cada taller', la: 'cada arsenal', lh: 'órdenes de trabajo', nin: 'ninguna orden de trabajo', sum: 'número total de horas', val: ['Ferrol', 'Cartagena', 'La Carraca']}
];
function sql() {
  const E = una(ESQ), p = E.p[0].toLowerCase(), h = E.h[0].toLowerCase() === p ? 'x' : E.h[0].toLowerCase(), k = entre(2, 5), v = una(E.val), let2 = una(['an', 'er', 'ar', 'el', 'on']);
  const L = [
    [`${E.sum[0].toUpperCase() + E.sum.slice(1)} de ${E.cp}, de mayor a menor, incluidos los que no tienen ${E.nin}.`, `SELECT   ${p}.nombre, COALESCE(SUM(${h}.${E.n}), 0) AS total\nFROM     ${E.p} ${p}\nLEFT JOIN ${E.h} ${h} ON ${h}.${E.fk} = ${p}.id\nGROUP BY ${p}.id, ${p}.nombre\nORDER BY total DESC;`, '«Incluidos los que no tienen» pide <code>LEFT JOIN</code>. <code>COALESCE</code> cambia el nulo por 0. Agrupa también por <code>id</code>: dos podrían llamarse igual.'],
    [`Nombre de los ${E.lp} con más de ${k} ${E.lh} y cuántas filas tiene cada uno.`, `SELECT   ${p}.nombre, COUNT(*) AS cuantos\nFROM     ${E.p} ${p}\nJOIN     ${E.h} ${h} ON ${h}.${E.fk} = ${p}.id\nGROUP BY ${p}.id, ${p}.nombre\nHAVING   COUNT(*) > ${k};`, 'La condición es sobre el grupo: va en <code>HAVING</code>, no en <code>WHERE</code>.'],
    [`Nombre de los ${E.lp} que no tienen ${E.nin}.`, `SELECT ${p}.nombre\nFROM   ${E.p} ${p}\nLEFT JOIN ${E.h} ${h} ON ${h}.${E.fk} = ${p}.id\nWHERE  ${h}.id IS NULL;`, 'También vale <code>NOT EXISTS</code>. Cuidado con <code>NOT IN</code>: si la subconsulta trae un nulo, no devuelve nada.'],
    [`${E.sum[0].toUpperCase() + E.sum.slice(1)} por ${E.la.replace('cada ', '')}.`, `SELECT   ${p}.${E.a}, SUM(${h}.${E.n}) AS total\nFROM     ${E.p} ${p}\nJOIN     ${E.h} ${h} ON ${h}.${E.fk} = ${p}.id\nGROUP BY ${p}.${E.a};`, `«Por ${E.la.replace('cada ', '')}» es el <code>GROUP BY</code>. Lo que sale en el <code>SELECT</code> sin función de grupo tiene que estar agrupado.`],
    [`Todas las filas de ${E.h} cuyo valor de ${E.n} supera la media de la tabla.`, `SELECT *\nFROM   ${E.h}\nWHERE  ${E.n} > (SELECT AVG(${E.n}) FROM ${E.h});`, 'Una función de grupo no puede ir suelta en el <code>WHERE</code>: necesita la subconsulta.'],
    [`Nombre de los ${E.lp} cuyo valor de ${E.a} sea «${v}» y cuyo nombre contenga «${let2}», en orden alfabético.`, `SELECT nombre\nFROM   ${E.p}\nWHERE  ${E.a} = '${v}'\nAND    nombre LIKE '%${let2}%'\nORDER BY nombre;`, 'Con <code>LIKE</code> y <code>%</code> a los dos lados se busca en cualquier parte del nombre.'],
    [`De ${E.cp}, su valor máximo de ${E.n}.`, `SELECT   ${p}.nombre, MAX(${h}.${E.n}) AS maximo\nFROM     ${E.p} ${p}\nJOIN     ${E.h} ${h} ON ${h}.${E.fk} = ${p}.id\nGROUP BY ${p}.id, ${p}.nombre;`, 'Con <code>JOIN</code> solo salen los que tienen alguna fila. Para verlos todos, <code>LEFT JOIN</code>.']
  ], n = una([2, 3, 3]);
  return {e: `<p>Tablas <b>${E.p}</b>(id, nombre, ${E.a}) y <b>${E.h}</b>(id, ${E.fk}, fecha, ${E.n}). ${E.fk} apunta a ${E.p}. Escribe estas consultas.</p>`, p: mezcla(L).slice(0, n).map(([q, c, s]) => ({q, pts: 9 / n, cod: true, s: cod(c) + P([s])}))};
}
// ---------- Algoritmos ----------
const BURBUJA = `algoritmo burbuja(A[1..n])
    para i = 1 hasta n - 1 hacer
        cambio = falso
        para j = 1 hasta n - i hacer
            si A[j] > A[j + 1] entonces
                aux = A[j]
                A[j] = A[j + 1]
                A[j + 1] = aux
                cambio = verdadero
            fin si
        fin para
        si no cambio entonces terminar
    fin para
fin algoritmo`, QUICK = `algoritmo quicksort(A, ini, fin)
    si ini < fin entonces
        p = particion(A, ini, fin)
        quicksort(A, ini, p - 1)
        quicksort(A, p + 1, fin)
    fin si
fin algoritmo

funcion particion(A, ini, fin)
    pivote = A[fin]
    i = ini - 1
    para j = ini hasta fin - 1 hacer
        si A[j] <= pivote entonces
            i = i + 1
            intercambiar(A[i], A[j])
        fin si
    fin para
    intercambiar(A[i + 1], A[fin])
    devolver i + 1
fin funcion`, BINARIA = `funcion binaria(A[1..n], x)
    ini = 1
    fin = n
    mientras ini <= fin hacer
        med = (ini + fin) div 2
        si A[med] = x entonces devolver med
        si A[med] < x entonces ini = med + 1
        sino fin = med - 1
    fin mientras
    devolver -1
fin funcion`;
const distintos = (n, a, b) => { const s = new Set(); while (s.size < n) s.add(entre(a, b)); return [...s]; };
function algoritmos() {
  const v = una([0, 0, 1, 2, 3]);
  if (v === 0) {
    const k = entre(1, 5), b = entre(1, 3), F = una([
      [`N - f(N - 1) + ${k}`, `i - r + ${k}`, (i, r) => i - r + k], [`N + f(N - 1)`, 'i + r', (i, r) => i + r], [`2 * f(N - 1) + ${k}`, `2 * r + ${k}`, (i, r) => 2 * r + k],
      [`N * f(N - 1)`, 'i * r', (i, r) => i * r], [`N * N + f(N - 1)`, 'i * i + r', (i, r) => i * i + r], [`${k + 1} * N - f(N - 1)`, `${k + 1} * i - r`, (i, r) => (k + 1) * i - r]]);
    const N = entre(4, 6), t = [[1, b]]; for (let i = 2; i <= N; i++) t.push([i, F[2](i, t.at(-1)[1])]);
    return {e: `<p>Dada esta función recursiva, con N entero:</p>${cod(`funcion f(N)\n    si N <= 1 devolver ${b}\n    sino\n        devolver ${F[0]}\n    fin si\nfin funcion`)}`, p: [
      {q: `¿Cuánto vale f(${N})?`, pts: 2.5, r: String(t.at(-1)[1]), m: 'num', u: '', s: tabla([['N', 'f(N)'], ...t])},
      {q: 'Escríbela como función iterativa.', pts: 4.5, cod: true, s: cod(`funcion f_iterativa(N)\n    r = ${b}\n    para i = 2 hasta N hacer\n        r = ${F[1]}\n    fin para\n    devolver r\nfin funcion`) + P(['El valor inicial es el del caso base. Se sube desde 2 hasta N, porque cada paso necesita el resultado del anterior.'])},
      {q: '¿Cuántas vueltas da el bucle con N = 100?', pts: 2, r: '99', m: 'num', u: 'vueltas', s: P(['De 2 a N hay N − 1 vueltas: <b>99</b>. El coste es O(n).'])}]};
  }
  if (v === 1) {
    let l; do l = distintos(entre(5, 6), 1, 30); while (pasadas(l).length < 3); const ps = pasadas(l), n = una([10, 20, 50, 100]);
    return {e: `<p>Ordena de menor a mayor por el método de la burbuja. Lista de ejemplo: <b>${l.join(', ')}</b>.</p>`, p: [
      {q: 'Escribe el algoritmo en pseudocódigo para una lista de n elementos.', pts: 4.5, cod: true, s: cod(BURBUJA) + P(['El indicador <code>cambio</code> permite parar si la lista ya está ordenada.'])},
      {q: '¿Cómo queda la lista de ejemplo después de la primera pasada?', pts: 2.5, r: ps[0].join(', '), m: 'lista', s: tabla([['Pasada', 'Lista'], ...ps.map((x, i) => [i + 1, x.join(', ')])])},
      {q: `¿Cuántas comparaciones hace como máximo con ${n} elementos?`, pts: 2, r: String(n * (n - 1) / 2), m: 'num', u: 'comparaciones', s: P([`(n − 1) + (n − 2) + … + 1 = n(n − 1) ÷ 2.`, `<b>${n} × ${n - 1} ÷ 2 = ${miles(n * (n - 1) / 2)}</b>. El coste es O(n²).`])}]};
  }
  if (v === 2) {
    let l; do l = distintos(7, 1, 60); while ([0, 6].includes([...l].sort((a, b) => a - b).indexOf(l[6]))); const r = particion(l);
    return {e: `<p>Ordenación por quicksort. Lista de ejemplo: <b>${l.join(', ')}</b>. Toma como pivote el último elemento.</p>`, p: [
      {q: 'Escribe el algoritmo en pseudocódigo, con la partición.', pts: 4.5, cod: true, s: cod(QUICK)},
      {q: '¿En qué posición queda el pivote tras la primera partición? Cuenta desde 1.', pts: 1.5, r: String(r.indexOf(l[6]) + 1), m: 'num', u: '', s: P([`El pivote es ${l[6]}. Hay ${r.indexOf(l[6])} menores que él, así que queda en la posición <b>${r.indexOf(l[6]) + 1}</b>.`, `Con esta partición, la lista queda: ${r.join(', ')}.`])},
      {q: 'Calcula el coste en el caso peor y en el medio.', pts: 3, s: P(['<b>Peor:</b> el pivote es siempre un extremo. T(n) = T(n − 1) + n = n(n + 1) ÷ 2, que es O(n²).', '<b>Medio:</b> la partición reparte bien. T(n) = 2T(n/2) + n, que es O(n log n).'])}]};
  }
  const n = entre(11, 15), l = distintos(n, 1, 99).sort((a, b) => a - b), x = una(l), o = binaria(l, x), g = una([1000, 5000, 20000, 100000]), c = Math.floor(Math.log2(g)) + 1;
  return {e: `<p>Búsqueda binaria en una lista ordenada. Ejemplo: <b>${l.join(', ')}</b>. Las posiciones empiezan en 1.</p>`, p: [
    {q: 'Escribe el algoritmo en pseudocódigo.', pts: 4.5, cod: true, s: cod(BINARIA)},
    {q: `¿Qué posiciones mira, en orden, al buscar el ${x}?`, pts: 2.5, r: o.join(', '), m: 'lista', s: P([`Cada vez mira la del medio: ${o.map(i => `posición ${i} (vale ${l[i - 1]})`).join(', ')}.`, 'Con división entera, la del medio es (ini + fin) div 2.'])},
    {q: `¿Cuántos elementos mira como máximo en una lista de ${miles(g)}?`, pts: 2, r: String(c), m: 'num', u: '', s: P([`${pot(2, c - 1)} = ${miles(2 ** (c - 1))} ≤ ${miles(g)} < ${pot(2, c)} = ${miles(2 ** c)}.`, `<b>${c}</b>. El coste es O(log n).`])}]};
}
// ---------- Planificación de procesos ----------
const barra = g => `<div class="gx-g" role="img" aria-label="Gantt: ${g.map(([p, a, b]) => `${p} de ${a} a ${b}`).join(', ')}">${g.map(([p, a, b]) => `<span style="flex:${b - a}"><b>${p}</b><i>${b}</i></span>`).join('')}</div>`;
function procesos() {
  let t = 0; const n = una([4, 4, 5]), ps = Array.from({length: n}, (_, i) => [`P${i + 1}`, i ? t += entre(0, 2) : 0, entre(1, 9)]), q = entre(1, 4), sin = azar() < .25; if (sin) ps.forEach(p => { p[1] = 0; });
  const media = a => a.reduce((x, y) => x + y, 0) / a.length, total = a => a.reduce((x, y) => x + y, 0);
  const alg = [['FCFS', 'FCFS'], ['SJF', 'SJF no expropiativo'], ['RR', `Round Robin con cuanto de ${q} ms`]].flatMap(([a, nom]) => {
    const g = gantt(ps, a, q), fin = ps.map(([p]) => g.filter(x => x[0] === p).at(-1)[2]), ret = ps.map((p, i) => fin[i] - p[1]), esp = ps.map((p, i) => ret[i] - p[2]);
    return [{q: `${nom}: retorno medio`, pts: 1.5, r: dec(media(ret)), m: 'num', u: 'ms', s: barra(g) + P([`Retorno = fin − llegada: ${ps.map((p, i) => `${p[0]} ${ret[i]}`).join(', ')}.`, `<b>${total(ret)} ÷ ${n} = ${dec(media(ret))} ms</b>`])},
      {q: `${nom}: espera media`, pts: 1.5, r: dec(media(esp)), m: 'num', u: 'ms', s: P([`Espera = retorno − ejecución: ${ps.map((p, i) => `${p[0]} ${esp[i]}`).join(', ')}.`, `<b>${total(esp)} ÷ ${n} = ${dec(media(esp))} ms</b>`])}];
  });
  return {e: `<p>${n === 5 ? 'Cinco' : 'Cuatro'} procesos, con los tiempos en ms. Dibuja el diagrama de Gantt con cada algoritmo y calcula las medias, con dos decimales. ${sin ? 'Llegan a la vez, en el orden de la tabla.' : 'Si dos llegan a la vez, va antes el de número menor.'} En Round Robin, el que llega justo al acabar un turno entra en la cola antes que el que sale.</p>${tabla([['Proceso', 'Llegada', 'Ejecución'], ...ps])}`, p: alg};
}
// ---------- Cifrado ----------
const FRASES = ['CONVOCATORIAARMADA', 'SEGUNDOEJERCICIO', 'ARSENALDEFERROL', 'INGENIEROTECNICO', 'SISTEMAOPERATIVO', 'BUQUEENPUERTO', 'MEMORIAPAGINADA', 'EXAMENDEINFORMATICA', 'BASEDEDATOS', 'REDDECOMUNICACIONES', 'ARSENALDECARTAGENA', 'PRUEBASDEACCESO'], CLAVES = ['MAR', 'OLA', 'NAVE', 'TIMON', 'PUERTO', 'BARCO', 'ANCLE', 'PROA', 'REMO', 'FARO'], ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const alfabeto = clave => [...new Set(clave + ABC)].join('');
function cifrado() {
  const [x, y, z] = mezcla(FRASES), k = una(CLAVES), o = [...k].map((c, i) => [c, i]).sort((a, b) => (a[0] < b[0] ? -1 : 1)), k2 = una(CLAVES.filter(c => c !== k)), al = alfabeto(k2), n = entre(2, 12), ces = c => ABC[(ABC.indexOf(c) + n) % 26], W = z.slice(0, 9), Y = y.slice(0, 11);
  const sus = {q: `Cifra <b>${Y}</b> con la tabla de sustitución.`, pts: 3, r: [...Y].map(c => al[ABC.indexOf(c)]).join(''), m: 'texto', s: P([`Letra a letra: ${[...Y].map(c => `${c}→${al[ABC.indexOf(c)]}`).join(', ')}.`, `<b>${[...Y].map(c => al[ABC.indexOf(c)]).join('')}</b>`])};
  const C = [...W].map(ces).join('');
  return {e: `<p>Alfabeto de 26 letras, sin Ñ. No añadas letras de relleno.</p><p>Tabla de sustitución:</p>${tabla([['Claro', ...ABC.slice(0, 13)], ['Cifrado', ...al.slice(0, 13)]])}${tabla([['Claro', ...ABC.slice(13)], ['Cifrado', ...al.slice(13)]])}`, p: [
    {q: `Cifra <b>${x}</b> por transposición columnar simple con la clave <b>${k}</b>.`, pts: 3, r: columnar(x, k), m: 'texto', s: P([`Escribe la frase en filas de ${k.length} letras debajo de ${k}: ${x.match(new RegExp(`.{1,${k.length}}`, 'g')).join(' / ')}.`, `Lee las columnas en el orden alfabético de la clave: ${o.map(([c, i]) => `${c} da ${[...x].filter((_, j) => j % k.length === i).join('')}`).join(', ')}.`, `<b>${columnar(x, k)}</b>`])},
    sus, {q: `Descifra <b>${C}</b>, cifrado con César y desplazamiento ${n}.`, pts: 3, r: W, m: 'texto', s: P([`Retrocede ${n} letras en cada una: ${[...C].slice(0, 4).map((c, i) => `${c}→${W[i]}`).join(', ')}…`, `<b>${W}</b>`])}]};
}
// ---------- Disco ----------
function discos() {
  const N = una([100, 150, 200]), cab = entre(Math.round(N * .3), Math.round(N * .7)), l = distintos(entre(7, 9), 1, N - 1).filter(x => x !== cab), al = ['SCAN', ...mezcla(['FIFO', 'SSTF', 'C-SCAN', 'LIFO']).slice(0, 2)], os = al.map(a => disco(cab, l, a));
  if (os.some(x => !x) || !l.some(x => x > cab) || !l.some(x => x < cab)) return discos();
  return {e: `<p>Un disco tiene <b>${N} pistas</b> y la cabeza está en la <b>${cab}</b>, en sentido creciente. Las peticiones llegan en este orden: <b>${l.join(', ')}</b>. En SCAN y C-SCAN gira en la última petición de cada sentido. Calcula las medias con dos decimales.</p>`, p: al.flatMap((a, i) => {
    const pasos = os[i].map((x, j) => Math.abs(x - (j ? os[i][j - 1] : cab))), T = pasos.reduce((x, y) => x + y, 0);
    return [{q: `${a}: pistas atravesadas en total`, pts: 2, r: String(T), m: 'num', u: 'pistas', s: P([`Orden: ${os[i].join(', ')}.`, `<b>${pasos.join(' + ')} = ${T}</b>`])}, {q: `${a}: longitud media de búsqueda`, pts: 1, r: dec(T / l.length), m: 'num', u: 'pistas', s: P([`<b>${T} ÷ ${l.length} peticiones = ${dec(T / l.length)}</b>`])}];
  })};
}
// ---------- Excel ----------
function excel() {
  if (azar() < .6) {
    const T = una([['Producto', 'Cantidad', 'Precio', 'Ingreso', 'producto', 'más vendido'], ['Buque', 'Horas', 'Coste por hora', 'Coste total', 'buque', 'con más horas'], ['Material', 'Unidades', 'Precio unidad', 'Importe', 'material', 'con más unidades'], ['Curso', 'Alumnos', 'Cuota', 'Recaudado', 'curso', 'con más alumnos']]), n = entre(4, 7), u = distintos(n, 10, 120), pr = Array.from({length: n}, () => entre(4, 60)), f = n + 1, tot = u.reduce((a, x, i) => a + x * pr[i], 0), mx = u.indexOf(Math.max(...u));
    return {e: `<p>Tienes esta tabla de Excel:</p>${tabla([['', 'A', 'B', 'C', 'D'], [1, ...T.slice(0, 4)], ...u.map((x, i) => [i + 2, `${T[0]} ${i + 1}`, x, pr[i], '']), [f + 1, '', '', 'Total', '']])}`, p: [
      {q: `Fórmula de D2, que se pueda copiar hasta D${f}.`, pts: 2, cod: true, s: cod('=B2*C2') + P(['Referencias relativas: al copiarla a D3 será <code>=B3*C3</code>.'])},
      {q: `¿Cuánto da el total de la celda D${f + 1}?`, pts: 2.5, r: String(tot), m: 'num', u: '', s: cod(`=SUMA(D2:D${f})`) + P([`${u.map((x, i) => `${x} × ${pr[i]}`).join(' + ')} = <b>${miles(tot)}</b>`])},
      {q: `Fórmula que devuelva el nombre del ${T[4]} ${T[5]}.`, pts: 4.5, cod: true, s: cod(`=INDICE(A2:A${f};COINCIDIR(MAX(B2:B${f});B2:B${f};0))`) + P([`<code>MAX</code> da ${u[mx]}, <code>COINCIDIR</code> dice que está en la posición ${mx + 1} e <code>INDICE</code> devuelve <b>${T[0]} ${mx + 1}</b>. <code>BUSCARV</code> no sirve: el nombre está a la izquierda.`])}]};
  }
  const [A, B, C, ej, n] = una([['Localidad', 'Provincia', 'Autonomia', '02050', 2], ['Buque', 'Clase', 'Flotilla', 'F0101', 3], ['Empleado', 'Unidad', 'Arsenal', '15A03', 2]]);
  return {e: `<p>Un libro tiene cuatro hojas:</p><ul><li><b>${A}</b>: A, código; B, nombre.</li><li><b>${B}</b>: A, código; B, nombre; C, código de ${C}.</li><li><b>${C}</b>: A, código; B, nombre.</li><li><b>Ejercicio</b>: A, código de ${A} (por ejemplo, ${ej}). El resto está vacío.</li></ul><p>Los ${n} primeros caracteres del código de ${A} son el código de ${B}. Escribe las fórmulas de la fila 2 de Ejercicio.</p>`, p: [
    {q: `B2: nombre de ${A}`, pts: 1, cod: true, s: cod(`=BUSCARV(A2;${A}!$A:$B;2;FALSO)`)}, {q: `C2: código de ${B}`, pts: 2, cod: true, s: cod(`=IZQUIERDA(A2;${n})`) + P(['Devuelve texto, y así coincide con los códigos de la otra hoja.'])},
    {q: `D2: nombre de ${B}`, pts: 2, cod: true, s: cod(`=BUSCARV(C2;${B}!$A:$C;2;FALSO)`)}, {q: `E2: código de ${C}`, pts: 2, cod: true, s: cod(`=BUSCARV(C2;${B}!$A:$C;3;FALSO)`)}, {q: `F2: nombre de ${C}`, pts: 2, cod: true, s: cod(`=BUSCARV(E2;${C}!$A:$B;2;FALSO)`) + P(['Busca con E2, no con C2: esta hoja va por el código de ' + C + '.'])}]};
}
// ---------- NATURAL ----------
function natural() {
  const [a, b, op, k] = una([['SALARIO', 'IMPUESTO', '*', '0.2'], ['PRECIO', 'TOTAL', '*', '1.21'], ['HORAS', 'COSTE', '*', '18'], ['PESO', 'CARGA', '+', '250'], ['UNIDADES', 'PEDIDO', '+', '10']]), ancho = l => l.padEnd(9);
  // [línea correcta, línea con error, qué falla, cómo se corrige]
  const L = [
    ['DEFINE DATA LOCAL', una(['DEFINE LOCAL', 'DEFINE-DATA LOCAL']), 'El bloque de datos está mal abierto', 'DEFINE DATA LOCAL'],
    [`1 ${ancho(a)}(N7.2)`, una([`1 ${ancho(a)}INTEGER`, `1 ${ancho(a)}N7.2`]), 'El formato va entre paréntesis y con letra de Natural', `1 ${a} (N7.2)`],
    [`1 ${ancho(b)}(N9.2)`, una([`1 ${ancho(b)}FLOAT`, `${ancho(b)}(N9.2)`]), `La declaración de ${b} no lleva su nivel y su formato`, `1 ${b} (N9.2)`],
    ['END-DEFINE', una(['END', 'END DEFINE']), 'El bloque de datos no se cierra bien', 'END-DEFINE'],
    [`INPUT '=' ${a}`, una([`INPUT '=', ${a}`, `INPUT = ${a}`]), 'La sentencia de entrada está mal escrita', `INPUT '=' ${a}`],
    [`${b} := ${a} ${op} ${k}`, una([`${b} = ${a} ${op} ${k};`, `${b} = ${a} ${op} ${k}`]), 'Se asigna con «:=» y sin punto y coma', `${b} := ${a} ${op} ${k}`],
    [`WRITE '${a}:' ${a} / '${b}:' ${b}`, una([`WRITELN '${a}:' ${a} / '${b}:' ${b}`, `WRITE '${a}:, ${a}' / '${b}:' ${b}`]), 'La escritura usa una sentencia que no existe o deja la variable dentro del texto', `WRITE '${a}:' ${a} / '${b}:' ${b}`],
    ['END', una(['END.', 'END PROGRAM']), 'El final del programa es solo END', 'END']
  ], n = entre(5, 7), mal = new Set(mezcla([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, n));
  return {e: `<p>Este programa en NATURAL lee ${a} y escribe ${a} ${/^I/.test(b) ? 'e' : 'y'} ${b}. Tiene <b>${n} líneas con errores</b>. Indícalos y corrígelo.</p>${cod(L.map((l, i) => l[mal.has(i) ? 1 : 0]).join('\n'))}`, p: [
    {q: 'Lista de errores, con su corrección.', pts: 6, cod: true, s: tabla([['Línea', 'Error', 'Corrección'], ...L.map((l, i) => [i + 1, l]).filter(([i]) => mal.has(i - 1)).map(([i, l]) => [`${i}: <code>${seguro(l[1].replace(/ +/g, ' '))}</code>`, l[2], `<code>${seguro(l[3])}</code>`])])},
    {q: 'Programa completo corregido.', pts: 3, cod: true, s: cod(L.map(l => l[0]).join('\n'))}]};
}

/** Familias con la clase que las explica y en cuántos de los siete exámenes reunidos han caído. */
export const FAMILIAS = [
  {id: 'bases', t: 'Cambio de base', c: 'itap-01', cae: 6, f: bases}, {id: 'memoria', t: 'Memoria paginada', c: 'itap-02', cae: 6, f: memoria}, {id: 'sql', t: 'Consultas SQL', c: 'itap-03', cae: 5, f: sql},
  {id: 'algoritmos', t: 'Algoritmos en pseudocódigo', c: 'itap-05', cae: 5, f: algoritmos}, {id: 'procesos', t: 'Planificación de procesos', c: 'itap-04', cae: 4, f: procesos}, {id: 'cifrado', t: 'Cifrado clásico', c: 'itap-06', cae: 3, f: cifrado},
  {id: 'disco', t: 'Planificación de disco', c: 'itap-07', cae: 2, f: discos}, {id: 'excel', t: 'Fórmulas de Excel', c: 'itap-08', cae: 2, f: excel}, {id: 'natural', t: 'Corregir un programa en NATURAL', c: 'itap-09', cae: 2, f: natural}
];
export const MAX = 9;
/** Cinco tipos distintos, sorteados según lo que ha caído cada uno. */
export function sortear(r, n = 5) {
  const l = FAMILIAS.slice(), out = [];
  while (out.length < n) { let x = r() * l.reduce((a, f) => a + f.cae, 0), i = 0; while ((x -= l[i].cae) > 0 && i < l.length - 1) i++; out.push(l.splice(i, 1)[0].id); }
  return out;
}
const hacer = (id, r) => { const f = FAMILIAS.find(x => x.id === id); azar = r; try { return {k: f.id, t: f.t, c: f.c, cae: f.cae, ...f.f()}; } finally { azar = Math.random; } };
/** Examen completo de un número de modelo. */
export function modelo(n) { const r = sembrar(n); return sortear(r).map(id => hacer(id, r)); }
/** Un supuesto suelto del tipo pedido. */
export const suelto = (id, n) => hacer(id, sembrar(n));

const numero = t => { const x = t.replace(/\s/g, ''); return Number(x.includes(',') ? x.replace(/\./g, '').replace(',', '.') : x); };
/** Corrige lo escrito. No tiene en cuenta mayúsculas, espacios, unidades, puntos de miles ni ceros a la izquierda. */
export function acierta(p, txt) {
  const x = String(txt).trim().replace(/−/g, '-'); if (!x) return false;
  if (p.m === 'lista') return (x.match(/\d+/g) || []).join() === p.r.match(/\d+/g).join();
  if (p.m === 'num') { const y = x.replace(/[^\d.,\-\s].*$/, '').trim(), v = numero(p.r); if (!y) return false; return Math.abs(numero(y) - v) <= .011 || /^-?\d{1,3}(\.\d{3})+$/.test(y) && Number(y.replace(/\./g, '')) === v; }
  const limpio = t => t.toUpperCase().replace(/[\s.]/g, '').replace(/^0+(?=.)/, ''); return limpio(x) === limpio(p.r);
}
