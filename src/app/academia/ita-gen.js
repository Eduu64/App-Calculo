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
  }},
  {t: 9, k: 'Tiempo medio con caché', f() {
    const c = entre(1, 9), m = entre(5, 15) * 10, h = entre(80, 98), v = c + (100 - h) / 100 * m;
    return {q: `Una caché responde en ${c} ns y acierta el ${h} % de las veces. Si falla, hay que sumar ${m} ns de la memoria principal. ¿Cuál es el tiempo medio de acceso?`,
      o: numero(v, [(c + m) / 2, c + h / 100 * m, (100 - h) / 100 * m, h / 100 * c], ' ns'), s: `Tiempo de caché más la parte de fallos: ${c} + ${dec((100 - h) / 100)} · ${m} = ${dec(v)} ns.`};
  }},
  {t: 9, k: 'Aceleración de un cauce', f() {
    const e = entre(4, 8), n = entre(5, 40) * 10, a = n * e, b = e + n - 1;
    return {q: `Un procesador segmentado en ${e} etapas de un ciclo ejecuta ${n} instrucciones sin paradas. ¿Cuántos ciclos tarda?`, o: entero(b, [a, n, n + e, a / 2]),
      s: `La primera instrucción tarda ${e} ciclos y las demás acaban una por ciclo: ${e} + ${n} − 1 = ${b}. Sin segmentar serían ${a}.`};
  }},
  {t: 13, k: 'Bits de una dirección virtual', f() {
    const d = entre(9, 16), p = entre(8, 20), tam = d >= 10 ? 2 ** (d - 10) + ' KB' : 2 ** d + ' bytes';
    return {q: `Un sistema usa direcciones virtuales de ${d + p} bits y páginas de ${tam}. ¿Cuántas páginas puede tener un proceso?`, o: opciones(`2^${p}`, [`2^${d}`, `2^${d + p}`, `2^${p + 1}`, `2^${p - 1}`], i => `2^${p + 1 + i}`),
      s: `Una página de ${tam} necesita ${d} bits de desplazamiento. Quedan ${d + p} − ${d} = ${p} bits para el número de página.`};
  }},
  {t: 13, k: 'Traducción con TLB', f() {
    const t = entre(1, 9) * 2, m = entre(5, 12) * 10, h = entre(80, 98), v = t + m + (100 - h) / 100 * m;
    return {q: `La TLB tarda ${t} ns y acierta el ${h} % de las veces. La memoria tarda ${m} ns y la tabla de páginas tiene un solo nivel. ¿Cuál es el tiempo medio de acceso a un dato?`,
      o: numero(v, [t + m, t + 2 * m, m + (100 - h) / 100 * m, h / 100 * (t + m)], ' ns'), s: `Con acierto, ${t} + ${m}. Con fallo hay un acceso más a memoria: ${t} + ${m} + ${dec((100 - h) / 100)} · ${m} = ${dec(v)} ns.`};
  }},
  {t: 14, k: 'Acceso a disco', f() {
    const rpm = una([5400, 7200, 10000, 15000]), b = entre(3, 12), v = b + 30000 / rpm;
    return {q: `Un disco gira a ${rpm} rpm y su búsqueda media es de ${b} ms. Sin contar la transferencia, ¿cuál es el tiempo medio de acceso?`, o: numero(v, [b + 60000 / rpm, 30000 / rpm, b + 15000 / rpm, b], ' ms'),
      s: `Una vuelta dura 60 000 / ${rpm} = ${dec(60000 / rpm)} ms y de media se espera media vuelta: ${b} + ${dec(30000 / rpm)} = ${dec(v)} ms.`};
  }},
  {t: 17, k: 'Capacidad de Nyquist', f() {
    const w = entre(1, 20) * 500, n = una([2, 3, 4, 5, 6]), v = 2 * w * n / 1000;
    return {q: `¿Qué velocidad máxima admite un canal sin ruido de ${w} Hz con ${2 ** n} niveles de señal?`, o: numero(v, [v / 2, 2 * w * 2 ** n / 1000, 2 * w / 1000, w * n * n / 1000], ' kbit/s'),
      s: `Nyquist: 2 · B · log₂ M = 2 · ${w} · ${n} = ${dec(v * 1000)} bit/s, es decir, ${dec(v)} kbit/s.`};
  }},
  {t: 17, k: 'Capacidad de Shannon', f() {
    const w = entre(1, 20), [db, r, l] = una([[0, 1, 1], [4.77, 3, 2], [8.45, 7, 3], [11.76, 15, 4], [14.91, 31, 5]]), v = w * l;
    return {q: `¿Cuál es la capacidad máxima de un canal de ${w} MHz con una relación señal-ruido de ${r} en escala lineal?`, o: numero(v, [w * r, 2 * w * l, w * (r + 1), w * l / 2], ' Mbit/s'),
      s: `Shannon: B · log₂(1 + S/N) = ${w} · log₂ ${r + 1} = ${w} · ${l} = ${v} Mbit/s. En decibelios, la relación es ${dec(db)} dB.`};
  }},
  {t: 18, k: 'Bits de paridad de Hamming', f() {
    const m = entre(4, 120); let p = 1; while (2 ** p < m + p + 1) p++;
    return {q: `¿Cuántos bits de paridad necesita un código de Hamming para corregir un error en ${m} bits de datos?`, o: entero(p, [p - 1, p + 1, p + 2, Math.ceil(m / 8)]),
      s: `Tiene que cumplirse 2^p ≥ m + p + 1. Con p = ${p}: ${2 ** p} ≥ ${m + p + 1}. Con ${p - 1} no llega: ${2 ** (p - 1)} < ${m + p}.`};
  }},
  {t: 18, k: 'Uso de un enlace con parada y espera', f() {
    const l = una([1000, 2000, 5000, 10000]), v = una([1, 2, 10]), tp = entre(1, 50), tt = l / v / 1000, u = 100 * tt / (tt + 2 * tp);
    return {q: `Con parada y espera se envían tramas de ${l} bits a ${v} Mbit/s y la propagación en un sentido es de ${tp} ms. Sin contar el tamaño de la confirmación, ¿qué porcentaje del enlace se aprovecha?`,
      o: numero(u, [100 * tt / (tt + tp), 100 * tt / (2 * tp), 100 - u, u / 2], ' %'), s: `Transmitir tarda ${dec(tt)} ms y el ciclo entero ${dec(tt)} + 2 · ${tp} = ${dec(tt + 2 * tp)} ms: ${dec(u)} %.`};
  }},
  {t: 21, k: 'Número de subredes', f() {
    const p = una([8, 16, 24]), n = entre(2, Math.min(6, 30 - p)), v = 2 ** n;
    return {q: `Una red /${p} se divide en subredes /${p + n} iguales. ¿Cuántas salen?`, o: entero(v, [v - 2, 2 * n, 2 ** (32 - p - n), v / 2, 2 * v]), s: `Se toman ${p + n} − ${p} = ${n} bits: 2^${n} = ${v} subredes.`};
  }},
  {t: 21, k: 'Prefijo para un número de equipos', f() {
    const h = entre(3, 1000); let b = 2; while (2 ** b - 2 < h) b++;
    return {q: `¿Cuál es la subred IPv4 más pequeña en la que caben ${h} equipos?`, o: opciones(`/${32 - b}`, [`/${33 - b}`, `/${31 - b}`, `/${34 - b}`, `/${b}`], i => `/${32 - b - 1 - i}`),
      s: `Con ${b} bits de equipo caben 2^${b} − 2 = ${2 ** b - 2}; con ${b - 1}, solo ${2 ** (b - 1) - 2}. El prefijo es 32 − ${b} = ${32 - b}.`};
  }},
  {t: 21, k: 'Máscara en decimal', f() {
    const p = entre(9, 30), m = ip((0xffffffff << (32 - p)) >>> 0), q = x => ip((0xffffffff << (32 - x)) >>> 0);
    return {q: `¿Qué máscara corresponde al prefijo /${p}?`, o: opciones(m, [q(p - 1), q(p + 1), ip((~(0xffffffff << (32 - p))) >>> 0)], i => q(p - 1 - i)), s: `Los primeros ${p} bits a uno y los ${32 - p} restantes a cero: ${m}.`};
  }},
  {t: 22, k: 'Ventana y retardo', f() {
    const k = una([16, 32, 64, 128, 256]), ms = entre(1, 20) * 10, v = k * 1024 * 8 / ms / 1000;
    return {q: `Una conexión TCP tiene una ventana de ${k} KB (1 KB = 1024 bytes) y un tiempo de ida y vuelta de ${ms} ms. ¿Qué velocidad máxima alcanza?`, o: numero(v, [v / 8, 2 * v, v / 2, k * ms / 1000], ' Mbit/s'),
      s: `Como mucho una ventana por ida y vuelta: ${k} · 1024 · 8 bits / ${ms} ms = ${dec(v)} Mbit/s.`};
  }},
  {t: 8, k: 'Valor ganado', f() {
    const pv = entre(4, 20) * 10, ev = entre(4, 20) * 10, ac = entre(4, 20) * 10, c = una(['CPI', 'SPI']), v = c === 'CPI' ? ev / ac : ev / pv;
    if (pv === ev || ev === ac || pv === ac) return this.f();
    return {q: `En un proyecto el valor planificado es ${pv}, el valor ganado ${ev} y el coste real ${ac} (miles de euros). ¿Cuánto vale el ${c}?`, o: numero(v, [1 / v, c === 'CPI' ? ev / pv : ev / ac, pv / ac, ac / pv]),
      s: `${c === 'CPI' ? `CPI = EV / AC = ${ev} / ${ac}` : `SPI = EV / PV = ${ev} / ${pv}`} = ${dec(v)}. ${v > 1 ? 'Por encima de 1 es favorable' : 'Por debajo de 1 es desfavorable'}: ${c === 'CPI' ? (v > 1 ? 'se gasta menos de lo previsto' : 'se gasta más de lo previsto') : (v > 1 ? 'va adelantado' : 'va retrasado')}.`};
  }},
  {t: 39, k: 'Ley de Amdahl', f() {
    const s = una([5, 10, 20, 25, 40, 50]), n = una([2, 4, 8, 16, 32]), v = 1 / (s / 100 + (1 - s / 100) / n);
    return {q: `El ${s} % de un programa no se puede repartir. ¿Qué aceleración máxima se logra con ${n} procesadores?`, o: numero(v, [n, 100 / s, n * (1 - s / 100), (100 - s) / 100 * n + 1]),
      s: `Amdahl: 1 / (${dec(s / 100)} + ${dec(1 - s / 100)} / ${n}) = ${dec(v)}. Con infinitos procesadores el límite sería ${dec(100 / s)}.`};
  }},
  {t: 34, k: 'Potencias de dos', f() {
    const b = entre(4, 16), s = una([0, 1]), v = s ? 2 ** (b - 1) - 1 : 2 ** b - 1;
    return {q: `¿Cuál es el mayor entero que cabe en ${b} bits ${s ? 'en complemento a dos' : 'sin signo'}?`, o: entero(v, [v + 1, s ? 2 ** b - 1 : 2 ** (b - 1) - 1, 2 * b, s ? 2 ** (b - 2) - 1 : 2 ** (b + 1) - 1]),
      s: s ? `Un bit se dedica al signo: 2^${b - 1} − 1 = ${v}.` : `Todos los bits a uno: 2^${b} − 1 = ${v}.`};
  }},
  {t: 36, k: 'Aristas de un grafo completo', f() {
    const n = entre(4, 30), v = n * (n - 1) / 2;
    return {q: `¿Cuántos enlaces hacen falta para conectar ${n} nodos en una malla completa?`, o: entero(v, [n * (n - 1), n * n, n, n * (n + 1) / 2]), s: `Cada par se une una vez: ${n} · ${n - 1} / 2 = ${v}.`};
  }},
  {t: 36, k: 'Altura de un árbol binario', f() {
    const h = entre(3, 12), v = 2 ** h - 1;
    return {q: `¿Cuántos nodos tiene como máximo un árbol binario de ${h} niveles?`, o: entero(v, [2 ** h, 2 ** (h - 1), 2 * h, h * h, 2 ** (h + 1) - 1]), s: `1 + 2 + 4 + … + 2^${h - 1} = 2^${h} − 1 = ${v}.`};
  }}
];

export function generar(indice, fuente) {
  azar = fuente || Math.random;
  const g = GENERADORES[indice ?? Math.floor(azar() * GENERADORES.length)];
  const r = {t: g.t, k: g.k, ...g.f()};
  azar = Math.random;
  return r;
}
