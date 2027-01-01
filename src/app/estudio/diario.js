// Diario de errores: por qué se falla cada mes y qué temas cuestan más puntos en el examen.
import {enl} from '../enlace.js';
import {$, esc, fmt, mates} from '../ui.js';
import {OPS, deOp, ficha, preguntasDe} from './temas.js';
import {d, opDe, dia, estado, fallos, MOTIVOS} from './datos.js';
import {motivoHTML, atarMotivo} from './motivo.js';
import {peso} from './planning.js';
import {PENAL} from './ritmo.js';
import {banda} from './hoja.js';

export const EXAMEN = {a2: {n: 100, max: 50}, ita: {n: 70, max: 35}, ing: {n: 100, max: 100}};
const QUE = {n: ['Te falta la teoría', 'Vuelve al tema antes de hacer más preguntas.'], c: ['Dos conceptos se te parecen', 'Compara lo que marcaste con la correcta y escribe en una línea en qué se diferencian.'], l: ['Lo sabías', 'Lee dos veces las que llevan NO, INCORRECTA o FALSA y todas las opciones antes de marcar.']};
const pl = (n, uno, varios) => `${fmt(n)} ${n === 1 ? uno : varios}`;
const op = p => { const u = opDe(d().ult.id || ''); return OPS[p.op] ? p.op : OPS[u] ? u : 'a2'; };
export const mesAntes = (m, n = 1) => { const [a, b] = m.split('-').map(Number), t = a * 12 + b - 1 - n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
const nombreMes = m => new Date(m + '-15T12:00').toLocaleDateString('es-ES', {month: 'long', year: 'numeric'});

/** Resumen de un mes: respuestas, fallos, motivos y lo que costaría en un examen entero con esa tasa. */
export function resumenMes({fa, dias}, o, mes) {
  let q = 0, ok = 0; for (const [k, x] of Object.entries(dias)) if (k.startsWith(mes) && x[o]) { q += x[o].q || 0; ok += x[o].ok || 0; }
  const suyos = fa.filter(z => z[1].startsWith(mes) && opDe(z[0]) === o), m = {n: 0, c: 0, l: 0, '': 0}, temas = {};
  for (const [id, , k] of suyos) { m[k || '']++; const t = temas[id.split('/')[0]] ??= {n: 0, c: 0, l: 0, '': 0, tot: 0}; t[k || '']++; t.tot++; }
  const E = EXAMEN[o], tasa = q ? Math.max(0, q - ok) / q : 0, porFallo = E.max / E.n * (1 + PENAL[o]), dichos = m.n + m.c + m.l;
  return {q, mal: Math.max(0, q - ok), tasa, porFallo, pierde: tasa * E.n * porFallo, motivos: m, dichos, temas, total: suyos.length,
    puntos: k => dichos ? tasa * E.n * porFallo * m[k] / dichos : 0};
}
export async function diario(v, p) {
  const o = op(p), hoy = dia().slice(0, 7), mes = /^\d{4}-(0[1-9]|1[0-2])$/.test(p.t || '') && p.t <= hoy ? p.t : hoy, x = d(), R = resumenMes(x, o, mes), E = EXAMEN[o];
  const u = m => `#/diario?op=${enl(o)}&t=${m}`, seis = Array.from({length: 6}, (_, i) => mesAntes(mes, 5 - i)).map(m => ({m, ...resumenMes(x, o, m)})), ant = seis.at(-2), fs = deOp(o), tot = fs.reduce((a, f) => a + (peso(o, f) ?? 1), 0);
  // Puntos que se dejan en cada tema: lo que suele caer por lo que se falla y por lo que cuesta cada fallo.
  const caros = Object.entries(R.temas).map(([id, t]) => { const f = ficha(id), e = f && estado(f); return {id, f, t, pts: f && fs.includes(f) ? (peso(o, f) ?? 1) / tot * E.n * (e.acierto === null ? 1 : 1 - e.acierto) * R.porFallo : 0}; }).sort((a, b) => b.pts - a.pts || b.t.tot - a.t.tot).slice(0, 10);
  const mx = Math.max(.01, ...seis.map(z => z.tasa)), manda = ['n', 'c', 'l'].reduce((a, k) => R.motivos[k] > R.motivos[a] ? k : a, 'n'), pend = fallos(o + '-').length;
  v.innerHTML = `${banda(o, 'Diario de errores', '<p>Cada fallo se apunta solo. Al corregir, di si no lo sabías, lo confundiste o leíste mal, y aquí verás qué te quita más puntos.</p>')}
    <div class="xt-op"><div class="chips" role="group" aria-label="Oposición">${Object.values(OPS).map(z => `<a class="chip" href="#/diario?op=${enl(z.id)}${mes === hoy ? '' : `&t=${mes}`}" aria-current="${z.id === o}">${z.n}</a>`).join('')}</div></div>
    <nav class="dr-m" aria-label="Mes"><a class="btn btn-sec" href="${u(mesAntes(mes))}"><span class="sr">Mes anterior, </span>${nombreMes(mesAntes(mes)).split(' ')[0].replace(/^./, c => c.toUpperCase())}</a><h2>${nombreMes(mes).replace(/^./, c => c.toUpperCase())}</h2>${mes < hoy ? `<a class="btn btn-sec" href="${u(mesAntes(mes, -1))}"><span class="sr">Mes siguiente, </span>${nombreMes(mesAntes(mes, -1)).split(' ')[0].replace(/^./, c => c.toUpperCase())}</a>` : '<span></span>'}</nav>
    ${!R.q && !R.total ? `<div class="lx-vacio"><p>No hay respuestas de ${OPS[o].n} en este mes.</p>${mes === hoy ? `<p><a class="btn btn-main" href="#/test?op=${enl(o)}&f=dia">Hacer diez preguntas</a></p>` : ''}</div>` : `
    <section class="bloque"><dl class="rt-c"><div><dt>Fallos</dt><dd>${fmt(R.mal)}<small> de ${pl(R.q, 'respuesta', 'respuestas')}</small></dd></div><div><dt>Fallas</dt><dd>${Math.round(R.tasa * 100)} %${ant?.q ? `<small> ${Math.abs(R.tasa - ant.tasa) < .005 ? 'igual que el mes anterior' : `${R.tasa < ant.tasa ? 'baja' : 'sube'} ${fmt(Math.abs(R.tasa - ant.tasa) * 100, 0)} puntos`}</small>` : ''}</dd></div>${R.q >= 20 ? `<div><dt>En un examen te costaría</dt><dd>${fmt(R.pierde, 1)}<small> de ${E.max} puntos</small></dd></div>` : ''}</dl>
      <p class="nota-graf">Cada fallo cuesta ${fmt(R.porFallo, 2)} puntos: los ${fmt(E.max / E.n, 2)} de la pregunta y la penalización.${R.q >= 20 ? '' : ' Con veinte respuestas este mes calcularé lo que te costaría en un examen entero.'}</p></section>
    <section class="bloque"><h2>Por qué fallas</h2>${R.dichos ? `<p>${R.dichos >= 5 ? `<b>${QUE[manda][0]}.</b> ${QUE[manda][1]}` : 'Con cinco fallos apuntados empezaré a sacar conclusiones.'}</p>` : '<p>Todavía no has dicho el motivo de ningún fallo de este mes.</p>'}
      ${R.dichos ? `<ul class="dr-q">${['n', 'c', 'l'].map(k => `<li><div><b>${MOTIVOS[k]}</b><span>${pl(R.motivos[k], 'fallo', 'fallos')}${R.motivos[k] && R.q >= 20 ? `, unos ${fmt(R.puntos(k), 1)} puntos por examen` : ''}</span></div><i class="pb" aria-hidden="true"><i style="width:${R.motivos[k] / R.dichos * 100}%"></i></i>${R.motivos[k] && Object.entries(x.err).some(([id, t]) => t === MOTIVOS[k] && id.startsWith(o + '-')) ? `<a class="enlace" href="#/errores?op=${enl(o)}&t=${encodeURIComponent(MOTIVOS[k])}">Ver los que siguen sin recuperar</a>` : ''}</li>`).join('')}</ul>` : ''}</section>
    <section class="bloque dr-p" hidden><h2>Sin motivo apuntado</h2><p></p><ol></ol></section>
    ${caros.length ? `<section class="bloque"><h2>Temas que más puntos te cuestan</h2><p>Puntos que dejarías en un examen entero, con tu acierto reciente y lo que suele caer cada tema.</p><div class="tabla"><table><thead><tr><th>Tema</th><th>Fallos del mes</th><th>Sobre todo</th><th>Puntos por examen</th></tr></thead><tbody>${caros.map(({f, t, pts}) => { const k = ['n', 'c', 'l'].filter(z => t[z]).sort((a, b) => t[b] - t[a])[0]; return `<tr><td>${f ? `<a href="#/tema?id=${enl(f.id)}">${f.n}. ${esc(f.titulo)}</a>` : 'Otras pruebas'}</td><td>${t.tot}</td><td>${k ? MOTIVOS[k] : 'Sin apuntar'}</td><td>${pts ? fmt(pts, 1) : ''}</td></tr>`; }).join('')}</tbody></table></div></section>` : ''}
    <section class="bloque"><h2>Mes a mes</h2><div class="rp-g dr-e" role="img" aria-label="Porcentaje de fallos. ${seis.map(z => `${nombreMes(z.m)}: ${z.q ? `${Math.round(z.tasa * 100)} %` : 'sin datos'}`).join(', ')}">${seis.map(z => `<span${z.m === mes ? ' class="hoy"' : ''}><b>${z.q ? `${Math.round(z.tasa * 100)} %` : ''}</b><i style="height:${z.q ? Math.max(3, z.tasa / mx * 100) : 0}%"></i><small>${nombreMes(z.m).slice(0, 3)}</small></span>`).join('')}</div></section>`}
    <div class="cta">${pend ? `<a class="btn btn-main" href="#/errores?op=${enl(o)}">Abrir el cuaderno de fallos (${pend})</a>` : ''}<a class="btn btn-sec" href="#/examenes?op=${enl(o)}&e=debil">Examen de debilidades</a></div>`;
  // Los últimos sin motivo se pueden apuntar desde aquí.
  const sin = [...new Map(x.fa.filter(z => z[1].startsWith(mes) && !z[2] && opDe(z[0]) === o).map(z => [z[0], z])).keys()].reverse().slice(0, 8), s = $('.dr-p', v);
  if (!sin.length || !s) return;
  const qs = await preguntasDe(sin.map(i => i.split('/')[0]), sin); if (!s.isConnected || !qs.length) return;
  const m = new Map(qs.map(q => [q.id, q])), l = sin.map(i => m.get(i)).filter(Boolean);
  $('p', s).textContent = `Son ${R.motivos['']} en total. Apunta los últimos mientras te acuerdas.`;
  $('ol', s).innerHTML = l.map(q => `<li><div class="enunciado">${q.q}</div><p class="lx-meta">${x.q[q.id]?.e ? `Marcaste: ${q.o[x.q[q.id].e]}<br>` : ''}Correcta: ${q.o[0]}</p>${motivoHTML(q.id)}</li>`).join('');
  s.hidden = false; mates(s); atarMotivo(s);
}
