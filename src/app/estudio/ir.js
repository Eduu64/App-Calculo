// «Ir a un tema»: abre cualquiera de los temas escribiendo su número, su bloque y número, o parte del título.
import {enl} from '../enlace.js';
import {$, $$, esc} from '../ui.js';
import {OPS, FICHAS, ficha} from './temas.js';
import {d} from './datos.js';
import {oficiales, corto, situ, SITU} from './piezas.js';
import {epigrafe} from './hoja.js';
import {normal, encaja} from './codigo.js';

let lista;
const todos = () => lista ??= [...Object.keys(OPS).flatMap(o => oficiales(o).flatMap(b => b.temas.filter(t => t.f).map(t => ({id: t.id, op: o, bloque: b.id, n: t.n, f: t.f, titulo: corto(t), cod: `${OPS[o].n} ${o === 'ing' ? '' : b.id + ' '}${t.n}`, texto: normal(`${corto(t)} ${epigrafe(t)}`)})))),
  ...FICHAS.filter(f => !OPS[f.op]).map(f => ({id: f.id, op: f.op, bloque: '', n: f.n, f, titulo: f.titulo, cod: `Fundamentos ${f.n}`, texto: normal(f.titulo)}))];

export function irATema() {
  if ($('dialog.ir')) return;
  const dl = document.createElement('dialog'), curso = {ingenieros: 'ing', ita: 'ita', a2: 'a2'}[document.body.dataset.curso];
  dl.className = 'ir'; dl.setAttribute('aria-label', 'Ir a un tema');
  dl.innerHTML = `<div class="ir-c"><label><span class="sr">Número o título del tema</span><input type="search" placeholder="III 12, ita e 5, cifrado…" autocomplete="off" enterkeyhint="go"></label><button type="button" class="btn btn-sec" data-no>Cerrar</button></div><p class="ir-q" role="status"></p><ul></ul>`;
  document.body.append(dl);
  const campo = $('input', dl), ul = $('ul', dl);
  const pinta = () => {
    const q = campo.value.trim(); let l;
    if (q) l = todos().filter(t => encaja(q, t)).sort((a, b) => (b.op === curso) - (a.op === curso));
    else { const x = d(), u = new Set([x.ult.id, ...Object.values(x.ult)].filter(id => ficha(id))); l = [...todos().filter(t => u.has(t.id)), ...todos().filter(t => !u.has(t.id) && situ(t) === 'repaso')]; }
    $('.ir-q', dl).textContent = q ? l.length ? `${l.length} ${l.length === 1 ? 'tema' : 'temas'}. Intro abre el primero.` : `Ningún tema coincide con «${q}». Prueba con el número o con otra palabra.` : l.length ? 'Lo último que abriste y lo que toca repasar.' : 'Escribe el número o parte del título. Busca en los tres procesos.';
    ul.innerHTML = l.map(t => `<li><a href="#/tema?id=${enl(t.id)}"><span class="ir-n">${t.cod}</span><b>${esc(t.titulo)}</b><span class="sello s-${situ(t)}">${SITU[situ(t)][0]}</span></a></li>`).join('');
  };
  campo.oninput = pinta; pinta();
  dl.addEventListener('close', () => dl.remove());
  dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('[data-no],a')) dl.close(); });
  dl.addEventListener('keydown', e => {
    const as = $$('a', ul), i = as.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); dl.close(); } // el campo de búsqueda se quedaría la primera pulsación
    if (e.key === 'ArrowDown') { e.preventDefault(); as[Math.min(as.length - 1, i + 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); i > 0 ? as[i - 1].focus() : campo.focus(); }
    if (e.key === 'Enter' && e.target === campo) { e.preventDefault(); if (campo.value.trim()) as[0]?.click(); }
  });
  dl.showModal(); campo.focus();
}
export function atajoIr() {
  document.addEventListener('click', e => { if (e.target.closest('[data-ir-tema]')) irATema(); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); irATema(); } });
}
