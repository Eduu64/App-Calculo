// Ruta del proceso: un personaje recorre los pasos solo y explica cada uno.
// Se detiene mientras se lee (ratón o foco encima) y cuando sale de la pantalla.
import {personaje} from '../arte.js';
import {$, $$, reducido} from '../ui.js';

export function rutaHTML({guia, quien, pasos, fuente, titulo = 'El proceso, paso a paso'}) {
  return `<section class="bloque guia" id="ruta">
    <h2>${titulo}</h2>
    <div class="ruta" style="--n:${pasos.length}">
      <div class="andante"><div class="bote">${personaje(guia)}</div></div>
      <ol>${pasos.map((p, i) => `<li><button type="button" data-paso="${i}" aria-label="Paso ${i + 1}: ${p.t}"><span class="hito">${i + 1}</span><span class="rot">${p.t}</span></button></li>`).join('')}</ol>
    </div>
    <div class="explica"><i class="tiempo" aria-hidden="true"></i><p class="quien">${quien} explica</p><h3 class="p-t"></h3><p class="p-d"></p>
      <p class="fuente">${fuente}</p></div>
  </section>`;
}

const DURA = 7000;

export function ruta(raiz, pasos) {
  const s = $('.guia', raiz);
  if (!s) return;
  const andante = $('.andante', s), texto = $('.p-d', s), barra = $('.tiempo', s);
  let i = 0, escribe = 0, pasado = 0, antes = 0, quieto = false, visible = false, id = 0;
  const ir = n => {
    i = (n + pasos.length) % pasos.length;
    pasado = 0;
    $('.ruta', s).style.setProperty('--i', i);
    $$('[data-paso]', s).forEach((b, j) => { b.setAttribute('aria-current', j === i ? 'step' : 'false'); b.classList.toggle('hecho', j < i); });
    andante.classList.remove('camina'); void andante.offsetWidth; andante.classList.add('camina');
    $('.p-t', s).textContent = pasos[i].t;
    clearInterval(escribe);
    const d = pasos[i].d;
    if (reducido()) { texto.textContent = d; return; }
    let k = 0;
    escribe = setInterval(() => { k += 3; texto.textContent = d.slice(0, k); if (k >= d.length) clearInterval(escribe); }, 16);
  };
  const reloj = t => {
    id = 0;
    if (!s.isConnected || !visible) return;
    if (!quieto) pasado += Math.max(0, Math.min(100, t - antes));
    antes = t;
    if (pasado >= DURA) ir(i + 1);
    barra.style.transform = `scaleX(${pasado / DURA})`;
    id = requestAnimationFrame(reloj);
  };
  s.addEventListener('click', e => { const b = e.target.closest('[data-paso]'); if (b) ir(+b.dataset.paso); });
  const zona = $('.explica', s);
  for (const [ev, v] of [['pointerenter', true], ['pointerleave', false]]) zona.addEventListener(ev, () => { quieto = v; });
  ir(0);
  if (reducido()) return;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !id) { antes = performance.now(); id = requestAnimationFrame(reloj); }
  }, {threshold: .2}).observe(s);
}
