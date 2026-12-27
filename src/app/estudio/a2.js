// Landing de GSI: sus cuatro bloques, qué hacer ahora, cómo es el examen y la práctica con tus datos.
import {esc, fmt} from '../ui.js';
import {deOp} from './temas.js';
import {d, pendientes, fallos, planificar} from './datos.js';
import {REGLAS} from './practica.js';
import {paso, ICO, PASO_ICO} from './piezas.js';
import {landingA2, activar} from '../landing/landing.js';

const BOE = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24839';

function siguientes() {
  const fs = deOp('a2'), x = d(), hay = Object.keys(x.q).some(k => k.startsWith('a2-')) || Object.keys(x.t).some(k => k.startsWith('a2-'));
  const plan = planificar({fichas: fs, minutos: x.cfg.min || 60, examen: x.cfg['ex-a2']});
  if (!plan.length) return '<p>No hay nada pendiente ahora mismo.</p>';
  return `<ol class="sig">${plan.slice(0, 4).map(s => { const p = paso(s, 'a2'); return `<li><a href="${p.url}"><span class="sig-i">${ICO[PASO_ICO[s.tipo]]}</span><span><b>${esc(p.t)}</b><small>${esc(s.por[0].toUpperCase() + s.por.slice(1))}</small></span><span class="sig-m">${s.min} min</span></a></li>`; }).join('')}</ol>
    <p class="nota-graf">${hay ? 'Sale de tus tarjetas, tus fallos y lo que has dejado a medias.' : 'Aún no has respondido nada de GSI. En cuanto lo hagas, este orden cambiará según lo que falles y lo que toque repasar.'} <a href="#/hoy?op=a2">Cambiar el tiempo o la fecha del examen</a></p>`;
}

// Accesos a la práctica, con lo que tienes pendiente en cada uno.
function accesos() {
  const fs = deOp('a2'), fl = pendientes('f', 'a2-').length, fa = fallos('a2-').length, suma = k => fs.reduce((s, f) => s + (f[k] || 0), 0), u = d().sims.filter(s => s.op === 'a2').at(-1), R = REGLAS.a2, n = Math.min(R.n, suma('nt'));
  return [
    ['crono', '#/simulacro-guiado?op=a2', 'Simulacro', u ? `Sacaste un ${fmt(u.nota, 1)} de ${R.max} en el último.` : `${n} preguntas en ${Math.round(R.min * n / R.n)} minutos. Cada fallo resta un tercio.`],
    ['test', `#/test?op=a2${fa ? '&f=fallos' : ''}`, fa ? 'Repasar fallos' : 'Preguntas', fa ? `${fa} sin recuperar.` : `${suma('nt')} con cada opción explicada.`],
    ['tarjetas', '#/flash?op=a2', 'Tarjetas', fl ? `${fl} tocan hoy.` : `${suma('nf')} para plazos, artículos y siglas.`],
    ['hoja', '#/supuestos?op=a2', 'Supuestos', suma('ns') ? `${suma('ns')} para redactar y comparar.` : 'Todavía en preparación.']];
}

export function a2Inicio(v) {
  v.innerHTML = landingA2({ahora: siguientes(), tarjetas: accesos(), boe: BOE});
  activar(v);
}
