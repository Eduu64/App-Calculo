import renderMathInElement from 'katex/contrib/auto-render';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
export const fmt = (x, d = 1) => Number(x.toFixed(d)).toLocaleString('es-ES');
export const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function mates(el) {
  renderMathInElement(el, {
    delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}, {left: '\\(', right: '\\)', display: false}],
    throwOnError: false, trust: false, strict: 'ignore', maxExpand: 1000
  });
}
export function prioridad(p) { return `<span class="prio prio-${p}" title="Prioridad ${p}">Prioridad ${p}</span>`; }
export const reloj = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// Revela con una transición cuando el navegador la ofrece.
export function transicion(fn) {
  if (document.startViewTransition && !reducido()) document.startViewTransition(fn); else fn();
}
