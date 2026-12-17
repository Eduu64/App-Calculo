// Ruta del proceso con un personaje que camina por los pasos, y calculadora de nota.
import {personaje} from '../arte.js';
import {$, $$, reducido, fmt} from '../ui.js';

export function rutaHTML({guia, quien, pasos, fuente, titulo = 'El proceso, paso a paso'}) {
  return `<section class="bloque guia" id="ruta">
    <h2>${titulo}</h2>
    <div class="ruta" style="--n:${pasos.length}">
      <div class="andante"><div class="bote">${personaje(guia)}</div></div>
      <ol>${pasos.map((p, i) => `<li><button type="button" data-paso="${i}" aria-label="Paso ${i + 1}: ${p.t}"><span class="hito">${i + 1}</span><span class="rot">${p.t}</span></button></li>`).join('')}</ol>
    </div>
    <div class="explica"><p class="quien">${quien} explica</p><h3 class="p-t"></h3><p class="p-d" aria-live="polite"></p>
      <div class="cta"><button type="button" class="btn btn-sec" data-mover="-1">Anterior</button><button type="button" class="btn btn-main" data-mover="1">Siguiente</button><button type="button" class="btn btn-sec" data-solo aria-pressed="false">Recorrer solo</button></div>
      <p class="fuente">${fuente}</p></div>
  </section>`;
}

export function ruta(raiz, pasos) {
  const s = $('.guia', raiz);
  if (!s) return;
  const andante = $('.andante', s), texto = $('.p-d', s), solo = $('[data-solo]', s);
  let i = 0, escribe = 0, auto = 0;
  const parar = () => { clearInterval(auto); auto = 0; solo.setAttribute('aria-pressed', 'false'); solo.textContent = 'Recorrer solo'; };
  const ir = n => {
    i = (n + pasos.length) % pasos.length;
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
  s.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.paso !== undefined) { parar(); ir(+b.dataset.paso); }
    else if (b.dataset.mover) { parar(); ir(i + +b.dataset.mover); }
    else if (b === solo) {
      if (auto) return parar();
      solo.setAttribute('aria-pressed', 'true'); solo.textContent = 'Parar';
      ir(i + 1);
      auto = setInterval(() => s.isConnected && s.offsetParent ? ir(i + 1) : parar(), 6500);
    }
  });
  ir(0);
}

export function notaHTML({total, max, texto}) {
  return `<section class="bloque calc">
    <h2>¿Qué nota sacarías?</h2>
    <p class="lead">${texto}</p>
    <div class="calc-grid">
      <div><label>Aciertos: <output data-o="ac"></output><input data-r="ac" type="range" min="0" max="${total}" value="${Math.round(total * .6)}"></label>
      <label>Fallos: <output data-o="fa"></output><input data-r="fa" type="range" min="0" max="${total}" value="${Math.round(total * .2)}"></label></div>
      <div class="resultado"><span></span><p aria-live="polite"></p></div>
    </div></section>`;
}

export function nota(raiz, {total, resta, max, corte}) {
  const s = $('.calc', raiz);
  if (!s) return;
  const ac = $('[data-r=ac]', s), fa = $('[data-r=fa]', s);
  const pinta = e => {
    if (+ac.value + +fa.value > total) { if (e?.target === fa) ac.value = total - fa.value; else fa.value = total - ac.value; }
    const n = Math.max(0, (+ac.value - +fa.value * resta) * max / total);
    $('[data-o=ac]', s).textContent = ac.value;
    $('[data-o=fa]', s).textContent = fa.value;
    $('.resultado span', s).textContent = `${fmt(n)} / ${max}`;
    $('.resultado p', s).textContent = corte ? (n >= corte ? 'Superas el corte del ejercicio.' : `Aún no llegas a ${fmt(corte)}.`) : `En blanco: ${total - +ac.value - +fa.value}.`;
  };
  s.addEventListener('input', pinta);
  pinta();
}
