// Selector «¿Cómo vas?» que se marca antes de contestar. Lo comparten el test guiado y los bancos de exámenes.
import {$$} from '../ui.js';
import {NIVELES} from './ritmo.js';
export const segurHTML = niv => `<div class="segur" role="group" aria-label="Cómo de seguro vas, opcional"><span>¿Cómo vas? <small>Opcional</small></span>${Object.entries(NIVELES).map(([k, n]) => `<button type="button" class="chip" data-niv="${k}" aria-pressed="${niv === k}">${n}</button>`).join('')}</div>`;
/** Marca y desmarca sin repintar la pregunta. `pon` recibe el nivel elegido o ''. */
export function atarSegur(caja, pon) {
  const bs = $$('[data-niv]', caja);
  for (const b of bs) b.onclick = () => { const v = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.niv; pon(v); for (const z of bs) z.setAttribute('aria-pressed', String(z.dataset.niv === v)); };
}
/** Aviso tras corregir. `guiado` es el test de los temas, que además reprograma la pregunta. */
export function trasSegur(niv, ok, guiado = true) {
  const t = niv === 's' && !ok ? `Ibas seguro y no era. ${guiado ? 'Queda apuntada en «Fallos en los que iba seguro».' : 'Es el tipo de fallo que más conviene repasar.'}` : niv === 'a' && ok ? `Acertada a ciegas: no la des por sabida.${guiado ? ' Volverá mañana.' : ''}` : '';
  return t ? `<p class="segur-r">${t}</p>` : '';
}
