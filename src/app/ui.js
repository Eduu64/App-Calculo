// KaTeX pesa 270 KB: se descarga con la primera pantalla que lleva fórmulas, antes de pintarla.
let renderMathInElement;
export const prepararMates = async () => { renderMathInElement ??= (await import('katex/contrib/auto-render')).default; };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const fmt = (x, d = 1) => Number(x.toFixed(d)).toLocaleString('es-ES');
export const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function mates(el) {
  if (!renderMathInElement) { prepararMates().then(() => el.isConnected && mates(el), () => {}); return; }
  renderMathInElement(el, {
    delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}, {left: '\\(', right: '\\)', display: false}],
    throwOnError: false, trust: false, strict: 'ignore', maxExpand: 1000
  });
  ajustarFormulas(el);
}
// Las fórmulas largas se adaptan a su caja: primero se reducen (hasta un 72 %) y, si no basta, se desplazan ellas solas.
const TAM = 1.08, MINIMO = .72;
export function ajustarFormulas(raiz = document) {
  const ks = $$('.katex', raiz).filter(k => k.offsetParent);
  for (const k of ks) if (k.dataset.aj) { k.style.fontSize = ''; k.classList.remove('kx-ancha'); delete k.dataset.aj; }
  const medidas = ks.map(k => {
    let caja = k.parentElement; while (caja && getComputedStyle(caja).display.startsWith('inline')) caja = caja.parentElement;
    if (!caja) return 1;
    const c = getComputedStyle(caja), sitio = caja.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    const ancho = Math.max(0, ...[...k.querySelectorAll('.katex-html>.base')].map(b => b.getBoundingClientRect().width));
    return sitio > 0 && ancho > sitio + 1 ? sitio / ancho : 1;
  });
  ks.forEach((k, i) => { if (medidas[i] === 1) return; k.dataset.aj = 1; k.style.fontSize = `${(TAM * Math.max(MINIMO, medidas[i] * .985)).toFixed(3)}em`; if (medidas[i] < MINIMO && !k.closest('.katex-display')) k.classList.add('kx-ancha'); });
  desplazables(raiz);
}
/** Lo que se desplaza en horizontal dentro de su caja tiene que poder alcanzarse con el teclado. */
export function desplazables(raiz = document) {
  for (const x of $$('.katex-display,.tabla,.dg-marco', raiz)) {
    const ancho = x.clientWidth > 0 && x.scrollWidth > x.clientWidth + 1;
    if (ancho || x.matches('.lx-txt .dg-marco')) x.tabIndex = 0; else x.removeAttribute('tabindex');
  }
}
export function vigilarFormulas() {
  let ancho = innerWidth, t = 0;
  addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; clearTimeout(t); t = setTimeout(() => ajustarFormulas(), 120); });
  document.addEventListener('toggle', e => { if (e.target.open) ajustarFormulas(e.target); }, true);
  document.fonts?.ready.then(() => ajustarFormulas());
  // Cada tamaño de paréntesis o integral trae su tipo de letra y puede llegar después de pintar.
  document.fonts?.addEventListener('loadingdone', () => ajustarFormulas());
}
export function prioridad(p) { return `<span class="prio prio-${p}" title="Prioridad ${p}">Prioridad ${p}</span>`; }
export const reloj = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// Revela con una transición cuando el navegador la ofrece.
export function transicion(fn) {
  if (document.startViewTransition && !reducido()) { const t = document.startViewTransition(fn), nada = () => {}; t.ready.catch(nada); t.finished.catch(nada); } else fn();
}

// Carrusel con scroll-snap nativo: botones, puntos y flechas del teclado.
export function carruselHTML(id, titulo, items, extra = '') {
  return `<section class="carrusel" data-carrusel id="${id}" aria-roledescription="carrusel" aria-label="${esc(titulo)}">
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
    const pista = $('.car-pista', el), items = $$('.car-item', pista), cajaPuntos = $('.car-puntos', el);
    const prev = $('[data-car=prev]', el), next = $('[data-car=next]', el);
    const suave = () => reducido() ? 'instant' : 'smooth';
    // Paradas reales del scroll: si caben varias tarjetas, las últimas comparten la posición
    // final. Hay un punto por parada, no por tarjeta, y se recalculan al redimensionar.
    const paradas = () => {
      const max = Math.max(0, pista.scrollWidth - pista.clientWidth), out = [];
      for (const it of items) {
        const x = Math.min(max, it.offsetLeft - items[0].offsetLeft);
        if (!out.length || x - out.at(-1) > 4) out.push(x);
      }
      if (max - out.at(-1) > 4) out.push(max);
      return out;
    };
    const ir = i => { const p = paradas(); pista.scrollTo({left: p[Math.max(0, Math.min(p.length - 1, i))], behavior: suave()}); };
    const indice = () => { const p = paradas(), x = pista.scrollLeft; return p.reduce((m, v, i) => Math.abs(v - x) < Math.abs(p[m] - x) ? i : m, 0); };
    const pinta = () => {
      const p = paradas(), fin = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4, inicio = pista.scrollLeft <= 4;
      if (cajaPuntos.children.length !== p.length) {
        cajaPuntos.innerHTML = p.map((_, j) => `<button type="button" aria-label="Ir a la posición ${j + 1} de ${p.length}"></button>`).join('');
      }
      const i = indice();
      $$('button', cajaPuntos).forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
      prev.disabled = inicio; next.disabled = fin;
      pista.classList.toggle('hay-izq', !inicio); pista.classList.toggle('hay-der', !fin);
      el.classList.toggle('sin-scroll', pista.scrollWidth <= pista.clientWidth + 4);
    };
    // Delegado: la plantilla ya puede traer botones con el mismo número de paradas.
    cajaPuntos.onclick = e => { const b = e.target.closest('button'); if (b) ir($$('button', cajaPuntos).indexOf(b)); };
    prev.onclick = () => ir(indice() - 1);
    next.onclick = () => ir(indice() + 1);
    pista.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    let pend = 0;
    pista.addEventListener('scroll', () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(pinta); }, {passive: true});
    new ResizeObserver(() => pinta()).observe(pista);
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
