// Generadores de ejercicios de Informática: números nuevos cada vez y la solución explicada.
// Cada uno devuelve {t: tema, k: nombre, q: enunciado, o: [correcta, ...3 distractores], s: solución}.
let azar = Math.random;
const entre = (a, b) => a + Math.floor(azar() * (b - a + 1));
const una = a => a[Math.floor(azar() * a.length)];
const dec = x => String(Math.round(x * 100) / 100).replace('.', ',');

// La correcta y tres distractores distintos; si los fallos típicos coinciden, se completa variando el valor.
function opciones(ok, fallos, variar) {
  const o = [ok];
  for (const f of fallos) if (o.length < 4 && !o.includes(f)) o.push(f);
  for (let i = 1; o.length < 4; i++) { const x = variar(i); if (!o.includes(x)) o.push(x); }
  return o;
}
const numero = (ok, fallos, unidad = '') => opciones(dec(ok) + unidad, fallos.filter(f => f >= 0).map(f => dec(f) + unidad), i => dec(ok * (1 + i / 4)) + unidad);
const entero = (ok, fallos, unidad = '') => opciones(dec(ok) + unidad, fallos.filter(f => f >= 0).map(f => dec(f) + unidad), i => dec(ok + i) + unidad);
const ip = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');

export function fallosDePagina(refs, marcos, alg) {
  const cola = [];
  let fallos = 0;
  for (const p of refs) {
    const i = cola.indexOf(p);
    if (i >= 0) { if (alg === 'LRU') cola.push(cola.splice(i, 1)[0]); continue; }
    fallos++;
    if (cola.length === marcos) cola.shift();
    cola.push(p);
  }
  return fallos;
}

export const GENERADORES = [
  {t: 42, k: 'Cambio de base', f() {
    const n = entre(40, 255), base = una([2, 16]), nombre = base === 2 ? 'binario' : 'hexadecimal';
    const rep = x => x.toString(base).toUpperCase();
    return {q: `¿Cómo se escribe el número decimal ${n} en ${nombre}?`, o: opciones(rep(n), [rep(n + base), rep(n - 1), rep(n ^ 4)], i => rep(n + i)),
      s: `Se divide ${n} entre ${base} repetidamente y se leen los restos de abajo arriba: ${rep(n)}.`};
  }},
  {t: 42, k: 'Complemento a dos', f() {
    const n = entre(3, 120), b = x => (x & 255).toString(2).padStart(8, '0');
    return {q: `¿Cuál es la representación de −${n} en complemento a dos con 8 bits?`, o: opciones(b(-n), [b(~n), b(n | 128), b(-n - 1)], i => b(-n + i + 1)),
      s: `+${n} es ${b(n)}. Se invierten los bits (${b(~n)}) y se suma 1: ${b(-n)}.`};
  }},
  {t: 21, k: 'Equipos por subred', f() {
    const p = entre(19, 29), h = 2 ** (32 - p) - 2;
    return {q: `¿Cuántas direcciones de equipo utilizables tiene una subred IPv4 /${p}?`, o: entero(h, [h + 2, h + 1, 2 ** (31 - p) - 2]),
      s: `Quedan ${32 - p} bits de equipo: 2^${32 - p} = ${h + 2}. Se restan la dirección de red y la de difusión: ${h}.`};
  }},
  {t: 21, k: 'Dirección de difusión', f() {
    const p = entre(25, 29), tam = 2 ** (32 - p), dir = (192 * 2 ** 24 + 168 * 2 ** 16 + entre(0, 254) * 256 + entre(1, 254)) >>> 0;
    const red = dir - (dir % tam), dif = red + tam - 1;
    return {q: `¿Cuál es la dirección de difusión de la red a la que pertenece ${ip(dir)}/${p}?`, o: opciones(ip(dif), [ip(red), ip(dif - 1), ip(dif + tam)], i => ip(dif + tam * (i + 1))),
      s: `Los bloques /${p} avanzan de ${tam} en ${tam}. La red es ${ip(red)} y la difusión, la última del bloque: ${ip(dif)}.`};
  }},
  {t: 17, k: 'Tiempo de transmisión', f() {
    const mb = entre(2, 90) * 5, vel = una([10, 20, 50, 100].filter(v => mb * 80 % v === 0)), s = mb * 8 / vel;
    return {q: `¿Cuánto se tarda en transmitir un fichero de ${mb} MB (1 MB = 10⁶ bytes) por un enlace de ${vel} Mbit/s, sin contar sobrecargas?`,
      o: numero(s, [mb / vel, s * 8, s / 2], ' s'), s: `${mb} MB son ${mb * 8} Mbit. ${mb * 8} / ${vel} = ${dec(s)} s.`};
  }},
  {t: 13, k: 'Fallos de página', f() {
    const alg = una(['FIFO', 'LRU']), refs = Array.from({length: 10}, () => entre(1, 5)), n = fallosDePagina(refs, 3, alg);
    return {q: `Con 3 marcos vacíos y reemplazo ${alg}, ¿cuántos fallos de página produce la secuencia ${refs.join(', ')}?`,
      o: entero(n, [fallosDePagina(refs, 3, alg === 'FIFO' ? 'LRU' : 'FIFO'), n - 1, n + 1]),
      s: `Cuentan los tres primeros cargados en vacío. ${alg === 'FIFO' ? 'FIFO expulsa la página que lleva más tiempo cargada' : 'LRU expulsa la que lleva más tiempo sin usarse'}: ${n} fallos.`};
  }},
  {t: 13, k: 'Espera media', f() {
    const r = Array.from({length: 4}, () => entre(2, 12)), alg = una(['FCFS', 'SJF']);
    const media = a => a.reduce((s, x, i) => s + x * (a.length - 1 - i), 0) / a.length;
    const orden = alg === 'SJF' ? [...r].sort((a, b) => a - b) : r, m = media(orden);
    return {q: `Cuatro procesos llegan a la vez en el orden P1 a P4 con ráfagas de ${r.join(', ')} ms. ¿Cuál es el tiempo medio de espera con ${alg}${alg === 'SJF' ? ' sin expulsión' : ''}?`,
      o: numero(m, [media(alg === 'SJF' ? r : [...r].sort((a, b) => a - b)), m + r.reduce((a, b) => a + b) / 4, r.reduce((a, b) => a + b) / 4], ' ms'),
      s: `Orden de ejecución: ${orden.join(', ')}. Cada proceso espera la suma de las ráfagas anteriores; la media es ${dec(m)} ms.`};
  }},
  {t: 14, k: 'Capacidad en RAID', f() {
    const nivel = una([0, 5, 6, 10]), n = una([4, 6, 8]), tb = una([2, 4, 8, 12]);
    const util = {0: n * tb, 5: (n - 1) * tb, 6: (n - 2) * tb, 10: n * tb / 2};
    return {q: `¿Qué capacidad útil ofrece un RAID ${nivel} con ${n} discos de ${tb} TB?`, o: numero(util[nivel], [util[0], util[5], util[6], util[10], (n - 3) * tb, tb], ' TB'),
      s: `RAID 0 usa los ${n} discos, RAID 5 pierde uno, RAID 6 pierde dos y RAID 10 la mitad. Útil: ${util[nivel]} TB.`};
  }},
  {t: 6, k: 'Disponibilidad', f() {
    const mtbf = una([99, 199, 249, 499, 999]), mttr = 1000 % (mtbf + 1) === 0 ? 1 : entre(1, 5), d = 100 * mtbf / (mtbf + mttr);
    return {q: `Un sistema tiene un MTBF de ${mtbf} horas y un MTTR de ${mttr} ${mttr === 1 ? 'hora' : 'horas'}. ¿Cuál es su disponibilidad, redondeada a dos decimales?`, o: opciones(dec(d) + ' %', [100 - d, 100 * (mtbf - mttr) / mtbf, 100 * mttr / mtbf, 100 * mtbf / (mtbf + 2 * mttr)].map(x => dec(x) + ' %'), i => dec(d - i) + ' %'),
      s: `Disponibilidad = MTBF / (MTBF + MTTR) = ${mtbf} / ${mtbf + mttr} = ${dec(d)} %.`};
  }},
  {t: 9, k: 'Complejidad ciclomática', f() {
    const n = entre(6, 20), e = n + entre(1, 9), v = e - n + 2;
    return {q: `El grafo de flujo de un módulo tiene ${n} nodos y ${e} aristas, y es conexo. ¿Cuál es su complejidad ciclomática?`, o: entero(v, [e - n, e - n + 1, n - e + 2, e + n - 2]),
      s: `V(G) = A − N + 2 = ${e} − ${n} + 2 = ${v}.`};
  }},
  {t: 8, k: 'Estimación PERT', f() {
    const o = entre(2, 6), m = o + entre(1, 6), p = m + entre(2, 10), te = (o + 4 * m + p) / 6;
    if ((o + 4 * m + p) % 3) return this.f();
    return {q: `Una tarea tiene duración optimista ${o}, más probable ${m} y pesimista ${p} días. ¿Cuál es su duración esperada según PERT?`,
      o: numero(te, [(o + m + p) / 3, m, (o + p) / 2], ' días'), s: `TE = (O + 4M + P) / 6 = (${o} + ${4 * m} + ${p}) / 6 = ${dec(te)} días.`};
  }},
  {t: 36, k: 'Búsqueda binaria', f() {
    const n = una([100, 500, 1000, 5000, 20000, 100000, 1000000]), c = Math.floor(Math.log2(n)) + 1;
    return {q: `En un vector ordenado de ${n.toLocaleString('es-ES')} elementos, ¿cuántas comparaciones hace como máximo una búsqueda binaria?`, o: entero(c, [c - 1, Math.round(n / 2), n]),
      s: `En cada paso se descarta la mitad: ⌊log₂ ${n}⌋ + 1 = ${c}.`};
  }},
  {t: 47, k: 'Espacio de claves', f() {
    const k = una([8, 16, 40, 56, 64, 128]), extra = entre(3, 8);
    return {q: `Una clave de ${k} bits pasa a tener ${k + extra} bits. ¿Por cuánto se multiplica el número de claves posibles?`, o: numero(2 ** extra, [extra, 2 * extra, 2 ** (extra - 1), extra ** 2]),
      s: `Cada bit añadido duplica las claves: 2^${extra} = ${2 ** extra}.`};
  }}
];

export function generar(indice, fuente) {
  azar = fuente || Math.random;
  const g = GENERADORES[indice ?? Math.floor(azar() * GENERADORES.length)];
  const r = {t: g.t, k: g.k, ...g.f()};
  azar = Math.random;
  return r;
}
