// Movimiento ligado al scroll, sin librerías. Un único bucle mide lo que está en pantalla y deja el avance
// en variables CSS; la hoja de estilos decide qué se mueve, siempre con transform, opacity o clip-path.
//   data-p        --p: de 0 (asoma por abajo) a 1 (sale por arriba). --e: de 0 a 1 mientras entra.
//   data-palabras enciende las palabras del texto según avanza.
//   data-fijo     sección fijada: reparte su recorrido entre los pasos y marca el activo.
import {$$, reducido} from '../ui.js';

const lim = x => Math.max(0, Math.min(1, x));

/** Avance de una caja según su posición en la ventana. */
export function avance(top, alto, vh) {
  return {p: lim((vh - top) / (vh + alto)), e: lim((vh - top) / (vh * .75))};
}
/** Paso activo y avance dentro de él, en una sección fijada con `n` pasos. */
export function pasoActivo(top, alto, vh, n) {
  const k = lim(-top / Math.max(1, alto - vh)) * n, i = Math.min(n - 1, Math.floor(k));
  return {i, q: lim(k - i)};
}

function partir(el) {
  // El lector de pantalla recibe la frase entera; los trozos son solo para la vista.
  const txt = el.textContent.trim(), sr = document.createElement('span'), ver = document.createElement('span');
  sr.className = 'sr'; sr.textContent = txt; ver.setAttribute('aria-hidden', 'true');
  txt.split(/\s+/).forEach((p, i) => {
    if (i) ver.append(' ');
    ver.append(Object.assign(document.createElement('span'), {className: 'pal', textContent: p}));
  });
  el.replaceChildren(sr, ver);
}

export function movimiento(v) {
  if (v.dataset.movil) return;
  v.dataset.movil = 1;
  if (reducido()) return;
  v.classList.add('con-scroll');
  const textos = $$('[data-palabras]', v), cajas = $$('[data-p]', v), fijos = $$('[data-fijo]', v);
  textos.forEach(partir);
  let pend = 0;
  const pinta = () => {
    pend = 0;
    if (v.hidden) return;
    const vh = innerHeight, lejos = r => r.bottom < -80 || r.top > vh + 80;
    // Primero se mide todo y después se escribe, para no forzar varios cálculos de página por fotograma.
    const mc = cajas.map(c => c.getBoundingClientRect()), mt = textos.map(c => c.getBoundingClientRect()), mf = fijos.map(c => c.getBoundingClientRect());
    cajas.forEach((c, i) => {
      if (lejos(mc[i])) return;
      const a = avance(mc[i].top, mc[i].height, vh);
      c.style.setProperty('--p', a.p.toFixed(4)); c.style.setProperty('--e', a.e.toFixed(4));
    });
    textos.forEach((t, i) => {
      if (lejos(mt[i])) return;
      const ps = $$('.pal', t), n = lim((vh * .85 - mt[i].top) / (vh * .5)) * ps.length;
      ps.forEach((p, j) => p.classList.toggle('luz', j < n));
    });
    fijos.forEach((f, k) => {
      if (lejos(mf[k])) return;
      const n = +f.dataset.fijo, {i, q} = pasoActivo(mf[k].top, mf[k].height, vh, n);
      f.style.setProperty('--q', q.toFixed(4)); f.style.setProperty('--t', ((i + q) / n).toFixed(4));
      if (f.dataset.activo === String(i)) return;
      f.dataset.activo = i;
      $$('[data-paso]', f).forEach(x => x.classList.toggle('activo', +x.dataset.paso === i));
      $$('[data-ir-paso]', f).forEach(b => b.toggleAttribute('aria-current', +b.dataset.irPaso === i));
    });
  };
  const pide = () => { pend ||= requestAnimationFrame(pinta); };
  addEventListener('scroll', pide, {passive: true});
  addEventListener('resize', pide);
  addEventListener('hashchange', () => setTimeout(pide, 60));
  for (const f of fijos) f.addEventListener('click', e => {
    const b = e.target.closest('[data-ir-paso]');
    if (!b) return;
    const r = f.getBoundingClientRect(), n = +f.dataset.fijo;
    scrollTo({top: scrollY + r.top + (r.height - innerHeight) * ((+b.dataset.irPaso + .35) / n), behavior: 'smooth'});
  });
  pinta();
}
