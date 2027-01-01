// Repaso antes de olvidar: lo que toca hoy, ordenado por riesgo de olvido, y lo que viene en dos semanas.
import {enl} from '../enlace.js';
import {$, $$, esc, fmt} from '../ui.js';
import {OPS, deOp, ficha, preguntasDe} from './temas.js';
import {d, opDe, pendientes, agenda, minutosDe, recuerdo, cuando} from './datos.js';
import {montarTest} from './practica.js';
import {banda} from './hoja.js';
import {peso} from './planning.js';
import {min as tiempo} from './piezas.js';

const pl = (n, uno, varios) => `${fmt(n)} ${n === 1 ? uno : varios}`, TANDAS = [10, 20, 40];
const op = p => { const u = opDe(d().ult.id || ''); return OPS[p.op] ? p.op : OPS[u] ? u : 'a2'; };
/** Ids que tocan hoy: primero lo que peor se recuerda y, a igualdad, lo que más cae en el examen. */
export function porRiesgo(o, ahora = Date.now()) {
  const x = d().q, P = new Map(deOp(o).map(f => [f.id, peso(o, f) ?? 1]));
  return pendientes('q', o + '-', ahora).map(id => [id, (1.05 - recuerdo(x[id], ahora)) * (.5 + (P.get(id.split('/')[0]) ?? .5))]).sort((a, b) => b[1] - a[1]).map(z => z[0]);
}
export async function repaso(v, p) {
  const o = op(p), pre = o + '-', x = d(), ids = porRiesgo(o), nf = pendientes('f', pre).length, mal = ids.filter(i => !x.q[i].u).length, bien = ids.length - mal;
  const ag = agenda(pre), mx = Math.max(1, ...ag.map(z => z.q + z.f)), sig = ag.slice(1).find(z => z.q + z.f), examen = x.cfg['ex-' + o], vistas = Object.keys(x.q).some(k => k.startsWith(pre));
  const porTema = {}; for (const i of ids) { const t = i.split('/')[0]; (porTema[t] ??= []).push(recuerdo(x.q[i])); }
  const corto = k => new Date(k + 'T12:00').toLocaleDateString('es-ES', {weekday: 'short', day: 'numeric'}).replace(',', '');
  const adelantadas = Object.entries(x.q).filter(([k, r]) => k.startsWith(pre) && cuando(k, r, examen) < r.p).length;
  v.innerHTML = `${banda(o, 'Repaso antes de olvidar', '<p>Cada pregunta y cada tarjeta vuelven cuando estás a punto de olvidarlas, también las que acertaste. Cuantas más veces la sabes, más tarda en volver.</p>')}
    <div class="xt-op"><div class="chips" role="group" aria-label="Oposición">${Object.values(OPS).map(z => `<a class="chip" href="#/repaso?op=${enl(z.id)}" aria-current="${z.id === o}">${z.n}</a>`).join('')}</div></div>
    <section class="bloque rp-h">${ids.length || nf ? `<h2>Hoy tocan unos ${tiempo(minutosDe({q: ids.length, f: nf}) * 60)}</h2>
      <ul class="rp-c">${[[mal, 'pregunta fallada', 'preguntas falladas'], [bien, 'pregunta que acertaste y empiezas a olvidar', 'preguntas que acertaste y empiezas a olvidar'], [nf, 'tarjeta', 'tarjetas']].filter(z => z[0]).map(([n, a, b]) => `<li><b>${fmt(n)}</b> ${n === 1 ? a : b}</li>`).join('')}</ul>
      <div class="cta">${ids.length ? [...TANDAS.filter(n => n < ids.length), ids.length].slice(0, 3).map((n, i) => `<button type="button" class="btn ${i ? 'btn-sec' : 'btn-main'}" data-n="${n}">${n === ids.length ? (n === 1 ? 'Repasar la pregunta' : `Repasar las ${n}`) : `Repasar ${n}`}</button>`).join('') : ''}${nf ? `<a class="btn ${ids.length ? 'btn-sec' : 'btn-main'}" href="#/flash?op=${enl(o)}">Ver ${nf === 1 ? 'la tarjeta' : `las ${nf} tarjetas`}</a>` : ''}</div>`
      : vistas ? `<h2>Hoy no toca repasar nada</h2><p>${sig ? `Lo siguiente vuelve el ${new Date(sig.k + 'T12:00').toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'})}: ${pl(sig.q + sig.f, 'repaso', 'repasos')}.` : 'En las próximas dos semanas tampoco vuelve nada.'} Mientras, puedes ver preguntas nuevas.</p><div class="cta"><a class="btn btn-main" href="#/test?op=${enl(o)}&f=dia">Hacer la mezcla del día</a></div>`
        : `<h2>Aún no hay nada que repasar</h2><p>Contesta unas preguntas o pasa unas tarjetas y aquí irán volviendo solas.</p><div class="cta"><a class="btn btn-main" href="#/test?op=${enl(o)}&f=dia">Hacer las diez primeras</a></div>`}</section>
    <div class="caja-test"></div>
    ${vistas || nf ? `<section class="bloque" data-resto><h2>Lo que vuelve en dos semanas</h2><div class="rp-g" role="img" aria-label="${ag.map(z => `${corto(z.k)}: ${z.q + z.f}`).join(', ')}">${ag.map((z, i) => `<span${i ? '' : ' class="hoy"'}><b>${z.q + z.f || ''}</b><i style="height:${z.q + z.f ? Math.max(4, (z.q + z.f) / mx * 100) : 0}%"></i><small>${i ? corto(z.k) : 'Hoy'}</small></span>`).join('')}</div>
      <p>${examen ? `Con el examen el ${new Date(examen + 'T12:00').toLocaleDateString('es-ES', {day: 'numeric', month: 'long'})}, ${adelantadas ? `${pl(adelantadas, 'pregunta se adelanta', 'preguntas se adelantan')} a los últimos diez días para que las veas una vez más.` : 'todo lo visto vuelve al menos una vez antes de esa fecha.'}` : `<a href="#/hoy?op=${enl(o)}">Pon la fecha de tu examen</a> y lo que tocaría después se adelantará a los últimos diez días.`}</p></section>` : ''}
    ${Object.keys(porTema).length > 1 ? `<section class="bloque" data-resto><h2>Dónde se te está olvidando más</h2><ol class="historial ref">${Object.entries(porTema).sort((a, b) => b[1].length - a[1].length).slice(0, 8).map(([t, l]) => `<li><span>${esc(ficha(t)?.titulo ?? 'Temas comunes')}</span><b>${l.length}</b>${ficha(t) ? `<button type="button" class="btn btn-sec" data-tema="${esc(t)}">Repasar<span class="sr"> ${esc(ficha(t).titulo)}</span></button>` : ''}</li>`).join('')}</ol></section>` : ''}
    <details class="lx-det" data-resto><summary>Cómo se decide cuándo vuelve cada una</summary><ul><li>Si la fallas, vuelve hoy mismo.</li><li>Si la aciertas, vuelve al cabo de 1, 3, 7, 16, 35 y 75 días, y cada acierto la lleva al siguiente plazo.</li><li>Si la has fallado tres veces o más, los plazos se acortan a algo más de la mitad.</li><li>Si dijiste que ibas a ciegas, vuelve mañana aunque acertaras.</li></ul></details>`;
  const caja = $('.caja-test', v);
  const empezar = async lista => {
    for (const z of $$('.rp-h, [data-resto]', v)) z.hidden = true;
    caja.innerHTML = '<p role="status">Preparando las preguntas…</p>'; const qs = await preguntasDe(lista.map(i => i.split('/')[0]), lista); if (!caja.isConnected) return;
    // Las que ya no existen en el temario no pueden quedarse esperando siempre.
    const hay = new Set(qs.map(q => q.id)); for (const i of lista) if (!hay.has(i)) delete d().q[i];
    montarTest(caja, qs, {titulo: 'Repaso', vacio: 'Estas preguntas ya no están en el temario.', alTerminar: () => { const quedan = porRiesgo(o).length; $('.cta', caja)?.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-sec" data-volver>${quedan ? `Ver lo que queda (${quedan})` : 'Terminar'}</button>`); const b = $('[data-volver]', caja); if (b) b.onclick = () => { repaso(v, {op: o}); scrollTo({top: 0}); }; }});
    scrollTo({top: 0});
  };
  $$('[data-n]', v).forEach(b => { b.onclick = () => empezar(ids.slice(0, +b.dataset.n)); });
  $$('[data-tema]', v).forEach(b => { b.onclick = () => empezar(ids.filter(i => i.startsWith(b.dataset.tema + '/'))); });
}
