// Planning físico día a día: reparte las sesiones de los planes en el calendario del usuario. Cálculo puro, sin pantalla.
import {plan, NIVELES, PRUEBAS_FIS} from './fisico.js';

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
    for (const x of w) out.push({nivel: n, w: x.w, descarga: x.descarga, s: x.s});
    q -= w.length; n = SIG[n];
  }
  return out;
}
const reparte = (l, k) => k >= l.length ? l : k <= 1 ? l.slice(0, k) : Array.from({length: k}, (_, i) => l[Math.round(i * (l.length - 1) / (k - 1))]);

/** Calendario completo. Devuelve un día por fecha: {f, tipo, s?, sem, total, nivel, w, descarga}. */
export function calendario({nivel, dias, ini, examen = '', rep = {}}) {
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
      const base = {f, sem: i + 1, total: sem.length, nivel: x.nivel, w: x.w, descarga: x.descarga, clave: k};
      if (con && f === examen) out.push({...base, tipo: 'examen'});
      else if (f === fin && test) out.push({...base, tipo: 'sesion', s: {...test, id: test.id + suf}});
      else if (en.has(f)) { const s = en.get(f); out.push({...base, tipo: 'sesion', s: {...s, id: s.id + suf}}); }
      else out.push({...base, tipo: fin && entre(f, fin) === 1 || con && entre(f, examen) === 1 ? 'descanso' : out.at(-1)?.tipo === 'sesion' ? 'movilidad' : 'descanso'});
    }
  });
  return out;
}

const CAL = {fuerza: [6, 'Mueve muñecas, hombros y cadera. Haz 10 sentadillas y 5 flexiones fáciles.'], carrera: [10, 'Trota muy suave y termina con 3 progresivos de 60 m.'], mixta: [10, 'Trota suave, sube rodillas y talones y haz 2 salidas al 70 %.'], marcha: [5, 'Ajusta la mochila, pegada a la espalda, y empieza despacio.'], test: [15, 'Trota 8 minutos, mueve hombros y cadera y haz 2 salidas cortas.']};
const FIN = {fuerza: [5, 'Estira pecho, abdomen y caderas, 30 segundos cada uno.'], carrera: [8, 'Anda 5 minutos y estira gemelos y cuádriceps.'], mixta: [6, 'Anda, suelta los hombros y estira la parte de atrás del muslo.'], marcha: [8, 'Descálzate, revisa los pies y estira gemelos.'], test: [10, 'Anda hasta recuperar y apunta tus marcas.']};
const num = (t, r) => Number(t.match(r)?.[1] || 0);
/** Minutos de la parte principal, a partir de lo que piden los ejercicios. */
function minutos(s) {
  const t = s.items.join(' ');
  if (s.tipo === 'marcha') return num(t, /(\d+) km/) * 11;
  if (s.tipo === 'test') return 60; if (s.tipo === 'fuerza') return 30;
  const suma = num(t, /(?:Corre|Rodaje de) (\d+) min/) + num(t, /^(\d+) min a ritmo constante/) + num(t, /andando, (\d+) veces/) * 3.5 + num(t, /(\d+) × 400/) * 4 + num(t, /(\d+) × 800/) * 6 + (/Piscina/.test(t) ? 20 : 0) + num(t, /(\d+) sprints/) * 2 + num(t, /haz (\d+) repeticiones/) * 2.5 + num(t, /(\d+) circuitos/) * 2.5 + (/burpees|saltos/.test(t) ? 8 : 0);
  return suma || 30;
}
export function partes(s) {
  const t = s.items.join(' '), a = /Calienta/.test(t) ? null : CAL[s.tipo], c = /Vuelta a la calma|Termina con 5 min/.test(t) ? null : FIN[s.tipo];
  return {antes: a, despues: c, min: Math.round(((a?.[0] ?? 10) + minutos(s) + (c?.[0] ?? 5)) / 5) * 5};
}
const mmss = x => `${Math.floor(Math.round(x) / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`;
/** Ritmos y repeticiones personales para una sesión. Sin marca propia usa la que piden en la prueba. */
export function numeros(s, marcas = {}, sexo = 'H') {
  const m = id => { const u = marcas[id]?.at(-1)?.[1]; return [u ?? PRUEBAS_FIS.find(p => p.id === id).marca[sexo], u !== undefined]; };
  const t = s.items.join(' '), out = [], [c, cp] = m('carrera'), [f, fp] = m('flex'), [n, np] = m('natacion'), de = p => p ? 'con tu marca' : 'con la marca que piden';
  if (/400 m a ritmo de prueba/.test(t)) out.push(`Cada 400 m en ${mmss(c / 5)}, ${de(cp)}.`);
  if (/800 m un 5 %/.test(t)) out.push(`Cada 800 m en ${mmss(c * .4 * .95)}, ${de(cp)}.`);
  if (/Rodaje|puedas hablar|ritmo constante/.test(t)) out.push(`Ritmo suave: entre ${mmss(c / 2 * 1.2)} y ${mmss(c / 2 * 1.35)} por kilómetro, ${de(cp)}.`);
  const pc = t.match(/series al (\d+) %/); if (pc) out.push(`El ${pc[1]} % son ${Math.max(1, Math.round(f * pc[1] / 100))} flexiones por serie, ${de(fp)}.`);
  if (/50 m a ritmo de prueba/.test(t)) out.push(`Cada 50 m en ${mmss(n)}, ${de(np)}.`);
  return out;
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
export function ics(dias, sello = new Date().toISOString().replace(/[-:]|\.\d+/g, '')) {
  const ev = dias.filter(x => x.s || x.tipo === 'examen').flatMap(x => ['BEGIN:VEVENT', `UID:${x.s?.id || 'examen'}-${x.f}@academia-casilla`, `DTSTAMP:${sello}`, `DTSTART;VALUE=DATE:${x.f.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${sumar(x.f, 1).replace(/-/g, '')}`, `SUMMARY:${limpio(x.s ? `${x.s.t} (${partes(x.s).min} min)` : 'Pruebas físicas')}`, ...(x.s ? [`DESCRIPTION:${limpio(x.s.items.join('\n'))}`] : []), 'END:VEVENT']);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Academia Casilla//Planning fisico//ES', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].map(plegar).join('\r\n') + '\r\n';
}
