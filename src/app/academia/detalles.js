// Detalles de toda la web: barra de lectura, cabecera que se compacta, volver arriba,
// «Inicio» que sube con animación e índice lateral que se rellena al avanzar.
import {$, $$, reducido} from '../ui.js';

const suave = () => reducido() ? 'auto' : 'smooth';
export const arriba = () => scrollTo({top: 0, behavior: suave()});

export function detalles() {
  const barra = document.createElement('div');
  barra.className = 'lectura-barra'; barra.setAttribute('aria-hidden', 'true');
  const boton = document.createElement('button');
  boton.type = 'button'; boton.className = 'subir'; boton.setAttribute('aria-label', 'Volver arriba');
  boton.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="pista" cx="24" cy="24" r="21"/><circle class="avance" cx="24" cy="24" r="21" pathLength="1"/><path d="M15 27l9-9 9 9"/></svg>';
  document.body.append(barra, boton);
  boton.onclick = arriba;

  let pend = 0;
  const pinta = () => {
    pend = 0;
    document.documentElement.style.setProperty('--sb', `${innerWidth - document.documentElement.clientWidth}px`);
    const max = document.documentElement.scrollHeight - innerHeight;
    const k = max > 0 ? Math.min(1, scrollY / max) : 0;
    barra.style.transform = `scaleX(${k})`;
    boton.style.setProperty('--k', k);
    boton.classList.toggle('visible', scrollY > 500);
    document.body.classList.toggle('bajado', scrollY > 40);
    for (const idx of $$('.tema-indice')) {
      const cuerpo = idx.parentElement.querySelector('.tema-cuerpo');
      if (!cuerpo || !idx.offsetParent) continue;
      const r = cuerpo.getBoundingClientRect();
      idx.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * .4 - r.top) / Math.max(1, r.height - innerHeight * .5))));
    }
  };
  const pide = () => { pend ||= requestAnimationFrame(pinta); };
  addEventListener('scroll', pide, {passive: true});
  addEventListener('resize', pide);
  addEventListener('hashchange', pide);
  pide();

  // Pulsar «Inicio» (o la marca) estando ya en la portada sube hasta arriba.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#/"]');
    if (!a || !/^#?\/?(metodo|faq)?$/.test(location.hash)) return;
    e.preventDefault();
    history.replaceState(null, '', '#/');
    $$('#nav a').forEach(x => x.toggleAttribute('aria-current', x.getAttribute('href') === '#/'));
    $('#menu-btn').setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-abierto');
    arriba();
  });
}

// Índice lateral: desplaza sin cambiar la ruta y marca la sección que se está leyendo.
export function indiceLateral(raiz) {
  const enlaces = $$('[data-ir]', raiz);
  enlaces.forEach(a => a.onclick = e => { e.preventDefault(); $('#' + a.dataset.ir, raiz)?.scrollIntoView({behavior: suave(), block: 'start'}); });
  if (!('IntersectionObserver' in window)) return null;
  const espia = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) enlaces.forEach(a => a.toggleAttribute('aria-current', a.dataset.ir === e.target.id));
  }), {rootMargin: '-25% 0px -65% 0px'});
  enlaces.forEach(a => { const s = $('#' + a.dataset.ir, raiz); if (s) espia.observe(s); });
  dispatchEvent(new Event('resize'));
  return espia;
}
