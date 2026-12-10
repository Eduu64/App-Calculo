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

// Aparición al hacer scroll: añade .visto a cada [data-revela] cuando entra en pantalla.
let vigia;
export function revelar(raiz = document) {
  const els = $$('[data-revela]:not(.visto)', raiz);
  if (reducido() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('visto')); return; }
  vigia ??= new IntersectionObserver(entradas => entradas.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); vigia.unobserve(e.target); }
  }), {rootMargin: '0px 0px -6% 0px', threshold: .06});
  els.forEach(e => vigia.observe(e));
}

// Carrusel con scroll-snap nativo: botones, puntos y flechas del teclado.
export function carruselHTML(id, titulo, items, extra = '') {
  return `<section class="carrusel" data-carrusel id="${id}" aria-roledescription="carrusel" aria-label="${esc(titulo)}" data-revela>
    <div class="car-cab"><h2>${titulo}</h2>${extra}<div class="car-nav">
      <button type="button" class="car-btn" data-car="prev" aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" class="car-btn" data-car="next" aria-label="Siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div></div>
    <div class="car-pista" tabindex="0">${items.map((h, i) => `<div class="car-item" role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${items.length}">${h}</div>`).join('')}</div>
    <div class="car-puntos" role="group" aria-label="Ir a la diapositiva">${items.map((_, i) => `<button type="button" aria-label="Ir a la ${i + 1}"></button>`).join('')}</div>
  </section>`;
}
export function carruseles(raiz = document) {
  for (const el of $$('[data-carrusel]', raiz)) {
    const pista = $('.car-pista', el), items = $$('.car-item', pista), puntos = $$('.car-puntos button', el);
    const prev = $('[data-car=prev]', el), next = $('[data-car=next]', el);
    const suave = () => reducido() ? 'auto' : 'smooth';
    const ir = i => { i = Math.max(0, Math.min(items.length - 1, i)); pista.scrollTo({left: items[i].offsetLeft - items[0].offsetLeft, behavior: suave()}); };
    const indice = () => { const x = pista.scrollLeft; let m = 0; items.forEach((it, i) => { if (Math.abs(it.offsetLeft - items[0].offsetLeft - x) < Math.abs(items[m].offsetLeft - items[0].offsetLeft - x)) m = i; }); return m; };
    const pinta = () => {
      const fin = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4, inicio = pista.scrollLeft <= 4;
      // Al llegar al final se marca el último punto aunque la primera tarjeta visible sea otra.
      const i = fin && !inicio ? items.length - 1 : indice();
      puntos.forEach((p, j) => p.setAttribute('aria-current', String(j === i)));
      prev.disabled = inicio; next.disabled = fin;
      pista.classList.toggle('hay-izq', !inicio); pista.classList.toggle('hay-der', !fin);
      el.classList.toggle('sin-scroll', pista.scrollWidth <= pista.clientWidth + 4);
    };
    prev.onclick = () => ir(indice() - 1);
    next.onclick = () => { const i = indice(); ir(i + 1 >= items.length ? i : i + 1); };
    puntos.forEach((p, j) => p.onclick = () => ir(j));
    pista.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    let pend = 0;
    pista.addEventListener('scroll', () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(pinta); }, {passive: true});
    addEventListener('resize', pinta, {passive: true});
    pinta();
  }
}

// Onda al pulsar botones, chips y opciones. La onda va en su propia capa para no recortar el contenido.
export function ondas() {
  document.addEventListener('pointerdown', e => {
    if (reducido() || e.button > 0) return;
    const b = e.target.closest('.btn, .chip, .opcion, .car-btn, .t-card, .mt-op, #nav a');
    if (!b || b.disabled || b.getAttribute('aria-disabled')) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const capa = document.createElement('span'), o = document.createElement('span');
    capa.className = 'onda-capa'; o.className = 'onda';
    o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    capa.append(o); b.append(capa);
    o.addEventListener('animationend', () => capa.remove(), {once: true});
    setTimeout(() => capa.remove(), 900);
  }, {passive: true});
}
