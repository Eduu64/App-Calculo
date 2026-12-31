// Ejercicios con números nuevos de lo que cae en el segundo ejercicio de ITA. La respuesta se escribe, como en el examen.
// Cada familia devuelve {q: enunciado, tabla?: filas, r: respuesta, u: unidad, s: pasos}. `c` es la clase que lo explica.
let azar = Math.random;
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1)), una = a => a[Math.floor(azar() * a.length)];
const dec = x => String(Math.round(x * 100) / 100).replace('.', ',');
const BASE = {2: 'binario', 8: 'octal', 10: 'decimal', 16: 'hexadecimal'}, en = (n, b) => n.toString(b).toUpperCase();
const grupos = (t, k) => t.padStart(Math.ceil(t.length / k) * k, '0').match(new RegExp(`.{${k}}`, 'g')).join(' ');
const media = a => a.reduce((x, y) => x + y, 0) / a.length;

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
  return k.map((c, i) => [c, i]).sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]).map(([, i]) => [...txt].filter((_, j) => j % k.length === i).join('')).join('');
}
export function disco(cab, l, alg) {
  if (alg === 'FCFS') return [...l];
  if (alg === 'SCAN') return [...l.filter(x => x >= cab).sort((a, b) => a - b), ...l.filter(x => x < cab).sort((a, b) => b - a)];
  const quedan = [...l], r = []; let x = cab;
  while (quedan.length) { quedan.sort((a, b) => Math.abs(a - x) - Math.abs(b - x)); if (quedan.length > 1 && Math.abs(quedan[0] - x) === Math.abs(quedan[1] - x)) return null; r.push(x = quedan.shift()); }
  return r;
}
const FRASES = ['CONVOCATORIAARMADA', 'SEGUNDOEJERCICIO', 'ARSENALDEFERROL', 'INGENIEROTECNICO', 'SISTEMAOPERATIVO', 'BUQUEENPUERTO', 'MEMORIAPAGINADA', 'EXAMENDEINFORMATICA'], CLAVES = ['MAR', 'OLA', 'NAVE', 'TIMON', 'PUERTO', 'BARCO', 'ANCLE', 'PROA'];

export const PRACTICOS = [
  {c: 'itap-01', k: 'Cambio de base', cae: 6, f() {
    const [a, b] = una([[2, 10], [2, 8], [2, 16], [10, 8], [10, 2], [10, 16], [8, 2], [8, 16]]), n = a === 10 ? entre(200, 4000) : entre(130, 8000), bin = en(n, 2), k = {8: 3, 16: 4};
    const s = a === 10 ? [`Divide ${n} entre ${b} una y otra vez hasta llegar a 0.`, `Lee los restos del último al primero: ${en(n, b)}.`]
      : b === 10 ? [`Suma las potencias de 2 de cada 1: ${[...bin].map((x, i) => x === '1' ? 2 ** (bin.length - 1 - i) : 0).filter(Boolean).join(' + ')}.`, `Total: ${n}.`]
        : [...(a === 8 ? [`Cada cifra octal son 3 bits: ${[...en(n, 8)].map(x => (+x).toString(2).padStart(3, '0')).join(' ')}.`] : []), ...(b === 2 ? [`Quita los ceros de la izquierda: ${bin}.`] : [`Agrupa los bits de ${k[b]} en ${k[b]} desde la derecha: ${grupos(bin, k[b])}.`, `Pasa cada grupo a su cifra: ${en(n, b)}.`])];
    return {q: `Pasa el número ${BASE[a]} ${en(n, a)} a ${BASE[b]}.`, r: en(n, b), u: '', s};
  }},
  {c: 'itap-01', k: 'Bits, nibbles y bytes', cae: 1, f() {
    const n = una([2, 3, 4, 5, 6]), t = Array.from({length: n * 8}, () => entre(0, 1)).join(''), by = una([true, false]), b = una([2, 10]), v = by ? n : n * 2;
    return {q: `Dados los bits ${t}, indica en ${BASE[b]} cuántos ${by ? 'bytes' : 'nibbles'} hay.`, r: en(v, b), u: '', s: [`Hay ${n * 8} bits.`, by ? `Un byte son 8 bits: ${n * 8} ÷ 8 = ${n}.` : `Un nibble son 4 bits: ${n * 8} ÷ 4 = ${v}.`, ...(b === 2 ? [`En binario, ${v} es ${en(v, 2)}.`] : [])]};
  }},
  {c: 'itap-02', k: 'Bits de una dirección', cae: 4, f() {
    const p = entre(10, 60), w = 2 ** entre(9, 12), by = una([2, 4]), m = una([32, 64, 125, 128, 200, 256]), vir = una([true, false]), x = vir ? p : m, a = Math.ceil(Math.log2(x)), o = Math.log2(w * by);
    return {q: `Un sistema paginado tiene ${p} páginas virtuales de ${w} palabras (1 palabra = ${by} bytes) y ${m} marcos. Con el desplazamiento en bytes, ¿cuántos bits tiene una dirección ${vir ? 'virtual' : 'física'}?`, r: String(a + o), u: 'bits',
      s: [`Página: ${w} × ${by} = ${w * by} bytes = 2^${o}. El desplazamiento usa ${o} bits.`, `Para numerar ${x} ${vir ? 'páginas' : 'marcos'} hacen falta ${a} bits, porque 2^${a} = ${2 ** a}${2 ** a === x ? '' : ` y 2^${a - 1} = ${2 ** (a - 1)} se queda corto`}.`, `Total: ${a} + ${o} = ${a + o} bits.`]};
  }},
  {c: 'itap-02', k: 'Tamaños y marcos', cae: 2, f() {
    const n = una([20, 24, 32]), d = entre(8, 13), mb = una([1, 2, 4, 8, 16, 32, 64]), tam = una([true, false]), e = 20 + Math.log2(mb);
    return tam ? {q: `Las direcciones virtuales tienen ${n} bits y los ${d} menos significativos son el desplazamiento. ¿Cuántos bytes ocupa una página?`, r: String(2 ** d), u: 'bytes', s: [`El desplazamiento recorre todos los bytes de la página.`, `Con ${d} bits: 2^${d} = ${2 ** d} bytes.`]}
      : {q: `Las direcciones virtuales tienen ${n} bits y los ${d} menos significativos son el desplazamiento. Con ${mb} MB de memoria física, ¿cuántos marcos caben?`, r: String(2 ** (e - d)), u: 'marcos', s: [`Un marco mide lo mismo que una página: 2^${d} bytes.`, `${mb} MB son 2^${e} bytes.`, `Marcos: 2^${e} ÷ 2^${d} = 2^${e - d} = ${2 ** (e - d)}.`]};
  }},
  {c: 'itap-02', k: 'Carga de la tabla de páginas', cae: 1, f() {
    const k = entre(12, 14), t = una([10, 20, 50, 100]), ms = una([100, 200, 250, 400, 500]), e = 2 ** (32 - k), c = e * t / 1e6, p = 100 * c / ms;
    if (p > 60 || p < 1) return this.f();
    return {q: `Direcciones de 32 bits y páginas de ${2 ** (k - 10)} KB. Al iniciar un proceso se copia su tabla de páginas a registros, a ${t} ns por entrada. Cada proceso se ejecuta ${ms} ms, incluida esa carga. ¿Qué porcentaje del tiempo se va en cargar la tabla? Redondea a dos decimales.`, r: dec(p), u: '%',
      s: [`Página de 2^${k} bytes: quedan 32 − ${k} = ${32 - k} bits para el número de página.`, `Entradas: 2^${32 - k} = ${e}.`, `Carga: ${e} × ${t} ns = ${String(c).replace('.', ',')} ms.`, `Porcentaje: ${String(c).replace('.', ',')} ÷ ${ms} × 100 = ${dec(p)} %.`]};
  }},
  {c: 'itap-04', k: 'Planificación de procesos', cae: 4, f() {
    let t = 0; const ps = Array.from({length: 4}, (_, i) => [`P${i + 1}`, i ? t += entre(1, 3) : 0, entre(2, 9)]), alg = una(['FCFS', 'SJF', 'RR']), q = entre(2, 3), g = gantt(ps, alg, q), ret = una([true, false]);
    const v = ps.map(([p, a, b]) => { const f = g.filter(x => x[0] === p).at(-1)[2]; return ret ? f - a : f - a - b; });
    return {q: `Calcula el ${ret ? 'retorno medio' : 'tiempo medio de espera'} con ${alg === 'RR' ? `Round Robin y cuanto de ${q} ms. Si un proceso llega justo al acabar un turno, entra en la cola antes que el que sale` : alg === 'SJF' ? 'SJF no expropiativo' : 'FCFS'}.`, tabla: [['Proceso', 'Llegada', 'Ráfaga'], ...ps], r: dec(media(v)), u: 'ms',
      s: [`Gantt: ${g.map(([p, a, b]) => `${p} de ${a} a ${b}`).join(', ')}.`, `${ret ? 'Retorno = fin − llegada' : 'Espera = fin − llegada − ráfaga'}: ${ps.map((p, i) => `${p[0]} ${v[i]}`).join(', ')}.`, `Media: ${v.reduce((a, b) => a + b)} ÷ 4 = ${dec(media(v))} ms.`]};
  }},
  {c: 'itap-06', k: 'Cifrado por transposición', cae: 2, f() {
    const x = una(FRASES), k = una(CLAVES), o = [...k].map((c, i) => [c, i]).sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
    return {q: `Cifra ${x} por transposición columnar simple con la clave ${k}. No añadas letras de relleno.`, r: columnar(x, k), u: '',
      s: [`Escribe la frase en filas de ${k.length} letras debajo de ${k}: ${x.match(new RegExp(`.{1,${k.length}}`, 'g')).join(' / ')}.`, `Lee las columnas por orden alfabético de la clave: ${o.map(([c, i]) => `${c} da ${[...x].filter((_, j) => j % k.length === i).join('')}`).join(', ')}.`, `Resultado: ${columnar(x, k)}.`]};
  }},
  {c: 'itap-06', k: 'Cifrado por sustitución', cae: 1, f() {
    const x = una(FRASES).slice(0, 13), k = entre(2, 12), cif = c => String.fromCharCode((c.charCodeAt(0) - 65 + k) % 26 + 65), r = [...x].map(cif).join('');
    return {q: `Cifra ${x} cambiando cada letra por la que está ${k} posiciones después. Usa el alfabeto de 26 letras, sin Ñ, y al pasar de la Z vuelve a la A.`, r, u: '', s: [`La A pasa a ${cif('A')}, la B a ${cif('B')} y la Z a ${cif('Z')}.`, `Letra a letra: ${[...x].map(c => `${c}→${cif(c)}`).join(', ')}.`, `Resultado: ${r}.`]};
  }},
  {c: 'itap-07', k: 'Planificación de disco', cae: 2, f() {
    const alg = una(['FCFS', 'SSTF', 'SCAN']), cab = entre(40, 150), s = new Set(); while (s.size < 7) { const x = entre(1, 199); if (x !== cab) s.add(x); }
    const l = [...s], o = disco(cab, l, alg); if (!o) return this.f();
    const pasos = o.map((x, i) => Math.abs(x - (i ? o[i - 1] : cab))), T = pasos.reduce((a, b) => a + b);
    return {q: `La cabeza de un disco está en la pista ${cab} y las peticiones llegan en este orden: ${l.join(', ')}. ¿Cuántas pistas recorre en total con ${alg === 'SCAN' ? 'el algoritmo del ascensor, si primero sube hasta la última petición y luego baja' : alg}?`, r: String(T), u: 'pistas',
      s: [`Orden de atención: ${o.join(', ')}.`, `Saltos desde ${cab}: ${pasos.join(' + ')} = ${T} pistas.`]};
  }}
];

export function generarPractico(i, fuente) {
  azar = fuente || Math.random;
  const g = PRACTICOS[i ?? Math.floor(azar() * PRACTICOS.length)], r = {c: g.c, k: g.k, ...g.f()};
  azar = Math.random;
  return r;
}
/** Compara lo escrito con la respuesta sin tener en cuenta espacios, minúsculas, puntos de miles ni ceros a la izquierda. */
export function aciertaPractico(e, txt) {
  const y = String(txt).toUpperCase().replace(/\s+/g, ''), x = e.u ? y.replace(/(BITS|BYTES|MARCOS|PISTAS|MS|%)$/, '') : y;
  if (!x) return false;
  if (e.u === 'ms' || e.u === '%') return Math.abs(Number(x.replace(',', '.')) - Number(e.r.replace(',', '.'))) <= .011;
  const limpio = t => t.replace(/^0+(?=.)/, '');
  return limpio(e.u ? x.replace(/\./g, '') : x) === limpio(e.r);
}
