// Planning físico día a día: reparte las sesiones de los planes en el calendario del usuario. Cálculo puro, sin pantalla.
import {plan, NIVELES, PRUEBAS_FIS, fmtMarca} from './fisico.js';

const DIA = 864e5, SIG = {principiante: 'intermedio', intermedio: 'avanzado', avanzado: 'avanzado', academia: 'academia'};
const ms = f => Date.parse(f + 'T12:00:00Z');
export const sumar = (f, n) => new Date(ms(f) + n * DIA).toISOString().slice(0, 10);
export const entre = (a, b) => Math.round((ms(b) - ms(a)) / DIA);
/** Día de la semana, con el lunes en 0. */
export const semanal = f => (new Date(ms(f)).getUTCDay() + 6) % 7;
export const lunes = f => sumar(f, -semanal(f));
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

/** Ajusta los días elegidos a los que pide el nivel: añade los más separados o deja los mejor repartidos. */
export function diasPara(dias, n) {
  let l = [...new Set(dias)].filter(x => x >= 0 && x < 7).sort((a, b) => a - b);
  const hueco = (x, s) => Math.min(...s.map(y => { const z = Math.abs(x - y); return Math.min(z, 7 - z); }), 7);
  while (l.length < n) { const r = [0, 1, 2, 3, 4, 5, 6].filter(x => !l.includes(x)).sort((a, b) => hueco(b, l) - hueco(a, l) || a - b)[0]; l = [...l, r].sort((a, b) => a - b); }
  while (l.length > n) { const r = l.slice().sort((a, b) => hueco(a, l.filter(x => x !== a)) - hueco(b, l.filter(x => x !== b)) || b - a)[0]; l = l.filter(x => x !== r); }
  return l;
}
/** Semanas del plan para llenar `total` semanas: recorta si hay menos y encadena el nivel siguiente si hay más. */
export function semanasPara(nivel, total) {
  const out = []; let q = total, n = nivel;
  while (q > 0) {
    const p = plan(n), N = p.length, resto = q - N;
    const w = q < N ? [...p.slice(0, q - 1), p[N - 1]] : resto > 0 && resto < 3 ? [...p.slice(0, N - 1), ...Array(resto).fill(p[N - 2]), p[N - 1]] : p;
    for (const x of w) out.push({nivel: n, w: x.w, descarga: x.descarga, fase: x.fase, s: x.s});
    q -= w.length; n = SIG[n];
  }
  return out;
}
const reparte = (l, k) => k >= l.length ? l : k <= 1 ? l.slice(0, k) : Array.from({length: k}, (_, i) => l[Math.round(i * (l.length - 1) / (k - 1))]);

/** Calendario completo. Devuelve un día por fecha: {f, tipo, s?, sem, total, nivel, w, descarga}. */
/** Día real entre 2000 y 2099: una fecha imposible guardada no debe llegar al calendario. */
export const esFecha = f => typeof f === 'string' && /^20\d\d-\d\d-\d\d$/.test(f) && !Number.isNaN(Date.parse(f)) && new Date(Date.parse(f)).toISOString().slice(0, 10) === f;
export function calendario({nivel, dias, ini, examen = '', rep: guardado}) {
  const rep = Object.fromEntries(Object.entries(guardado || {}).filter(([, n]) => Number.isInteger(n) && n > 0).map(([k, n]) => [k, Math.min(n, 8)]));
  const con = examen && entre(ini, examen) >= 3, dur = con ? entre(ini, examen) + 1 : 0, reps = Object.entries(rep).filter(([, n]) => n > 0).reduce((a, [, n]) => a + n, 0);
  const total = con ? Math.min(60, Math.ceil(dur / 7)) : NIVELES.find(n => n.id === nivel).semanas + reps;
  let sem = semanasPara(nivel, Math.max(1, total - (con ? Math.min(reps, total - 1) : reps)));
  for (const [k, n] of Object.entries(rep)) { const i = sem.findIndex(x => `${x.nivel}-${x.w}` === k); if (i >= 0) sem.splice(i, 0, ...Array(n).fill(sem[i])); }
  sem = con ? sem.slice(0, total) : sem;
  const inicio = con ? sumar(examen, 1 - 7 * total) : ini, veces = {}, out = [];
  sem.forEach((x, i) => {
    const k = `${x.nivel}-${x.w}`, v = veces[k] = (veces[k] || 0) + 1, suf = v > 1 ? `~${v}` : '', fs = Array.from({length: 7}, (_, j) => sumar(inicio, i * 7 + j)).filter(f => f >= ini);
    if (!fs.length) return;
    const mios = diasPara(dias, NIVELES.find(n => n.id === x.nivel).dias), ses = x.s.filter(s => s.tipo !== 'test'), test = x.s.find(s => s.tipo === 'test'), ultima = i === sem.length - 1;
    let libres = fs.filter(f => mios.includes(semanal(f))), fin = con && ultima ? examen : test ? libres.at(-1) : null;
    if (fin) libres = libres.filter(f => entre(f, fin) >= 3); if (con) libres = libres.filter(f => entre(f, examen) >= 3);
    const en = new Map(reparte(libres, ses.length).map((f, j) => [f, ses[j]]));
    for (const f of fs) {
      const base = {f, sem: i + 1, total: sem.length, nivel: x.nivel, w: x.w, descarga: x.descarga, fase: x.fase, clave: k};
      if (con && f === examen) out.push({...base, tipo: 'examen'});
      else if (f === fin && test) out.push({...base, tipo: 'sesion', s: {...test, id: test.id + suf}});
      else if (en.has(f)) { const s = en.get(f); out.push({...base, tipo: 'sesion', s: {...s, id: s.id + suf}}); }
      else out.push({...base, tipo: fin && entre(f, fin) === 1 || con && entre(f, examen) === 1 ? 'descanso' : out.at(-1)?.tipo === 'sesion' ? 'movilidad' : 'descanso'});
    }
  });
  return out;
}

// Calentamiento y vuelta a la calma: [minutos, [[qué, cuánto]]].
const CAL = {
  fuerza: [8, [['Círculos de muñecas, hombros y cadera', '2 minutos'], ['Sentadillas sin peso', '10'], ['Flexiones fáciles, con las manos en alto', '5'], ['Plancha', '15 segundos'], ['Repite las tres últimas', '1 vez más']]],
  carrera: [10, [['Trote muy suave', '6 minutos'], ['Rodillas arriba y talones al glúteo', '20 metros de cada'], ['Balanceo de piernas', '10 por lado'], ['Progresivos', '3 de 60 metros']]],
  mixta: [10, [['Trote suave', '5 minutos'], ['Desplazamientos laterales', '4 de 10 metros'], ['Sentadillas sin peso', '10'], ['Salidas al 70 %', '2']]],
  marcha: [5, [['Ajusta la mochila, alta y pegada a la espalda', 'antes de salir'], ['Tobillos y caderas', '10 giros por lado'], ['Primer kilómetro despacio', 'sin mirar el reloj']]],
  test: [15, [['Trote suave', '8 minutos'], ['Hombros, cadera y tobillos', '3 minutos'], ['Flexiones', '3'], ['Salidas cortas', '2 de 10 metros']]]
};
const FIN = {
  fuerza: [5, [['Pecho en el marco de una puerta', '30 segundos por lado'], ['Postura del niño', '1 minuto'], ['Flexores de la cadera', '30 segundos por lado']]],
  carrera: [8, [['Anda', '4 minutos'], ['Gemelos contra la pared', '30 segundos por lado'], ['Cuádriceps de pie', '30 segundos por lado'], ['Parte de atrás del muslo', '30 segundos por lado']]],
  mixta: [6, [['Anda y suelta los hombros', '3 minutos'], ['Parte de atrás del muslo', '30 segundos por lado'], ['Aductores', '30 segundos por lado']]],
  marcha: [8, [['Descálzate y revisa los pies', '2 minutos'], ['Gemelos y planta del pie', '1 minuto por lado'], ['Espalda, tumbado con rodillas al pecho', '1 minuto']]],
  test: [10, [['Anda hasta recuperar', '5 minutos'], ['Apunta tus marcas', 'antes de irte']]]
};
const mmss = x => `${Math.floor(Math.round(x) / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`;
const cerca = s => s < 60 ? `${s} s` : s % 60 ? s < 120 ? `${s} s` : `${mmss(s)} min` : `${s / 60} min`;
/** Tu marca en una prueba y si es tuya; sin ella, la que piden. */
const marcaDe = (id, marcas, sexo) => { const u = marcas?.[id]?.at(-1)?.[1]; return [u ?? PRUEBAS_FIS.find(p => p.id === id).marca[sexo], u !== undefined]; };
/** Cifras de un ejercicio con tus marcas: {dosis, ritmo, pausa, seg} (seg: segundos de trabajo por serie). */
export function dosis(b, marcas = {}, sexo = 'H') {
  const lado = b.lado ? ' por lado' : '', ser = b.s > 1 ? `${b.s} × ` : '', pausa = b.d ? cerca(b.d) : '';
  const [car] = marcaDe('carrera', marcas, sexo), [agua] = marcaDe('natacion', marcas, sexo);
  if (b.prueba) { const p = PRUEBAS_FIS.find(x => x.id === b.prueba); return {dosis: '1 intento', ritmo: `${p.mejor === 'mas' ? 'Mínimo' : 'Máximo'} ${fmtMarca(p, p.marca[sexo])}`, pausa, seg: p.unidad === 'rep' ? 60 : p.marca[sexo]}; }
  if (b.pct) { const [m, mia] = marcaDe(b.de, marcas, sexo), n = Math.max(1, Math.round(m * b.pct / 100)); return {dosis: `${ser}${n}${b.de === 'plancha' ? ' s' : ''}`, ritmo: `El ${b.pct} % de ${mia ? 'tu marca' : 'la marca que piden'}`, pausa, seg: b.de === 'plancha' ? n : n * 3}; }
  if (b.km) return {dosis: `${b.km} km`, ritmo: `Con ${b.kg} kg`, pausa, seg: b.km * 660};
  const suave = `${mmss(car / 2 * 1.2)} a ${mmss(car / 2 * 1.35)} por km`;
  if (b.min) return {dosis: `${ser}${b.min} min`, ritmo: b.v === 'suave' ? suave : '', pausa, seg: b.min * 60};
  if (b.m) { const base = b.agua ? agua / 50 : car / 2000, f = typeof b.v === 'number' ? b.v : b.agua ? 1.4 : .75; return {dosis: `${ser}${b.m} m`, ritmo: typeof b.v === 'number' ? `Cada uno en ${mmss(b.m * base * b.v)}` : '', pausa, seg: b.m * base * f}; }
  if (b.t) return {dosis: `${ser}${b.t} s${lado}`, ritmo: typeof b.v === 'number' ? `A ${mmss(car / 2 * b.v)} por km` : '', pausa, seg: b.t * (b.lado ? 2 : 1)};
  return {dosis: `${ser}${b.r}${lado}`, ritmo: '', pausa, seg: b.r * 3 * (b.lado ? 2 : 1)};
}
/** La sesión en frases, para las listas, la impresión y el calendario del móvil. */
export const lineas = (s, marcas, sexo) => s.bl.map(b => { const x = dosis(b, marcas, sexo); return `${b.n}: ${[x.dosis, x.ritmo && x.ritmo.replace(/^./, c => c.toLowerCase()), x.pausa && `descanso ${x.pausa}`].filter(Boolean).join(', ')}.`; });
export function partes(s) {
  const a = CAL[s.tipo], c = FIN[s.tipo], seg = s.bl.reduce((t, b) => t + b.s * (dosis(b).seg + b.d) + 45, 0);
  return {antes: a, despues: c, min: Math.round((a[0] + seg / 60 + c[0]) / 5) * 5};
}
/** Qué sube o baja respecto a la semana anterior del mismo nivel. */
export function cambios(nivel, w) {
  const p = plan(nivel), a = p[w - 2], b = p[w - 1]; if (!a || !b) return [];
  const out = [];
  b.s.forEach((s, i) => s.bl.forEach(x => {
    const y = a.s[i]?.bl.find(z => z.n === x.n); if (s.tipo === 'test') return;
    if (!y) { if (a.s[i]) out.push(`Nuevo: ${x.n.toLowerCase()}`); return; }
    const v = z => dosis(z).dosis + (z.kg ? ` con ${z.kg} kg` : ''); if (v(x) !== v(y)) out.push(`${x.n}: de ${v(y)} a ${v(x)}`);
  }));
  return out;
}
/** Marca de referencia de cada prueba en la semana `i` de `total`: de la tuya a la que piden más un 10 % de margen, en línea recta. */
export function metas(marcas, sexo, i, total) {
  return PRUEBAS_FIS.map(p => {
    const [m, mia] = marcaDe(p.id, marcas, sexo), pide = p.marca[sexo], mas = p.mejor === 'mas', fin = mas ? Math.ceil(pide * 1.1) : pide * (p.id === 'natacion' ? .95 : .97);
    if (!mia) return {p, mia: null, meta: pide, fin};
    const llega = mas ? m >= fin : m <= fin, x = llega ? m : m + (fin - m) * Math.min(1, i / Math.max(1, total));
    return {p, mia: m, llega, meta: p.unidad === 'rep' ? Math.max(m, Math.round(x)) : p.dec ? Math.round(x * 10) / 10 : Math.round(x), fin};
  });
}
/** Qué hacer con la semana según el esfuerzo apuntado: {k: 'repetir' | 'subir'} o null. */
export function consejo(dias, clave, esf) {
  const l = dias.filter(x => x.clave === clave && x.s && x.s.tipo !== 'test').map(x => esf[x.s.id]).filter(Boolean);
  if (l.filter(x => x === 'duro').length >= 2) return {k: 'repetir', t: 'Dos sesiones duras esta semana. Repetirla te hará progresar más que forzar la siguiente.'};
  if (l.length >= 3 && l.every(x => x === 'facil')) return {k: 'subir', t: 'Todo te ha parecido fácil. Apunta marcas nuevas y mira si te toca el nivel siguiente.'};
  return null;
}
const limpio = t => String(t).replace(/[\\;,]/g, c => '\\' + c).replace(/\n/g, '\\n');
/** Pliega las líneas de más de 75 octetos, como pide la norma de iCalendar. */
const plegar = l => { const b = new TextEncoder(); let out = '', n = 0; for (const c of l) { const k = b.encode(c).length; if (n + k > 74) { out += '\r\n '; n = 1; } out += c; n += k; } return out; };
export function ics(dias, marcas = {}, sexo = 'H', sello = new Date().toISOString().replace(/[-:]|\.\d+/g, '')) {
  const ev = dias.filter(x => x.s || x.tipo === 'examen').flatMap(x => ['BEGIN:VEVENT', `UID:${x.s?.id || 'examen'}-${x.f}@academia-casilla`, `DTSTAMP:${sello}`, `DTSTART;VALUE=DATE:${x.f.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${sumar(x.f, 1).replace(/-/g, '')}`, `SUMMARY:${limpio(x.s ? `${x.s.t} (${partes(x.s).min} min)` : 'Pruebas físicas')}`, ...(x.s ? [`DESCRIPTION:${limpio(lineas(x.s, marcas, sexo).join('\n'))}`] : []), 'END:VEVENT']);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Academia Casilla//Planning fisico//ES', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].map(plegar).join('\r\n') + '\r\n';
}
