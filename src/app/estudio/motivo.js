// «¿Qué ha pasado?»: el motivo de un fallo, con tres botones. Alimenta el diario de errores.
import {$$, esc} from '../ui.js';
import {d, MOTIVOS, ponerMotivo} from './datos.js';

const marcado = id => d().fa.findLast(z => z[0] === id)?.[2];
export const motivoHTML = id => `<div class="mo" role="group" aria-label="Por qué has fallado"><span>¿Qué ha pasado?</span>${Object.entries(MOTIVOS).map(([k, t]) => `<button type="button" class="chip" data-mo="${k}" data-de="${esc(id)}" aria-pressed="${marcado(id) === k}">${t}</button>`).join('')}</div>`;
/** Volver a pulsar el mismo lo quita. */
export function atarMotivo(raiz, alPoner) {
  $$('[data-mo]', raiz).forEach(b => { b.onclick = () => {
    const quita = b.getAttribute('aria-pressed') === 'true'; ponerMotivo(b.dataset.de, quita ? '' : b.dataset.mo);
    for (const z of $$('[data-mo]', b.parentElement)) z.setAttribute('aria-pressed', String(!quita && z === b));
    alPoner?.(b, quita);
  }; });
}
