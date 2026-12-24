// «Teo te pregunta»: tres preguntas seguidas, ya a la vista, sin botón para empezar.
import {BANCO, preparar, area} from '../banco.js';
import {personaje} from '../arte.js';
import {$, $$, esc, mates, transicion} from '../ui.js';
import {PREG} from './ita.js';

const al = a => a[Math.floor(Math.random() * a.length)];

export const retoHTML = `<section class="bloque reto" aria-labelledby="reto-t">
  <div class="reto-teo"><h2 id="reto-t">Teo te pregunta</h2><div class="reto-habla"><div class="reto-pj"></div><p class="reto-dice" aria-live="polite"></p></div><p class="ir reto-ir"><span>Más preguntas:</span><a href="#/entrenar">Ingenieros</a><a href="#/ita-entrenar">ITA</a><a href="#/test?op=a2">A2</a></p></div>
  <div class="reto-mazo"><div class="reto-carta"></div></div>
</section>`;

export function reto(v) {
  const s = $('.reto', v), carta = $('.reto-carta', s), pj = $('.reto-pj', s), dice = $('.reto-dice', s);
  let qs, i, marcas;
  const teo = (animo, frase) => { pj.innerHTML = personaje('teo', animo); dice.textContent = frase; };
  const nuevas = () => {
    const banco = a => { const q = preparar(al(BANCO.filter(x => area(x.t) === a))); return {m: a === 'mat' ? 'Matemáticas' : 'Física', q: q.q, o: q.perm.map(k => q.o[k]), a: q.perm.indexOf(0)}; };
    const q = al(PREG);
    qs = [banco('mat'), banco('fis'), {m: 'Informática', q: esc(q.q), o: q.o.map(esc), a: q.a}];
    i = 0; marcas = [];
  };
  const puntos = () => `<ol class="reto-puntos" aria-label="Pregunta ${Math.min(i + 1, 3)} de 3">${[0, 1, 2].map(j => `<li class="${marcas[j] === true ? 'bien' : marcas[j] === false ? 'mal' : j === i ? 'ahora' : ''}"></li>`).join('')}</ol>`;
  const pinta = () => {
    if (i >= qs.length) {
      const n = marcas.filter(Boolean).length;
      carta.innerHTML = `${puntos()}<p class="mini-fin">${n} de 3</p><p>${n === 3 ? 'Pleno. Pasa a los simulacros.' : 'Ya sabes por dónde empezar.'}</p><button type="button" class="btn btn-main" data-otras>Otras tres</button>`;
      teo('feliz', n === 3 ? '¡Impecable!' : 'Mañana, otra ronda.');
      return;
    }
    const q = qs[i];
    carta.innerHTML = `${puntos()}<p class="meta-q">${q.m}</p><div class="enunciado">${q.q}</div>
      <div class="opciones">${q.o.map((o, j) => `<button type="button" class="opcion" data-j="${j}"><span class="o-letra">${'ABCD'[j]}</span><span class="o-txt">${o}</span></button>`).join('')}</div>`;
    mates(carta);
    teo('feliz', ['¿Te la sabes?', 'Vamos con otra.', 'La última.'][i]);
  };
  s.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-otras')) { nuevas(); transicion(pinta); return; }
    if (b.hasAttribute('data-sig')) { i++; transicion(pinta); return; }
    if (b.dataset.j === undefined || marcas[i] !== undefined) return;
    const q = qs[i], j = +b.dataset.j;
    marcas[i] = j === q.a;
    $$('.opcion', carta).forEach(o => { const k = +o.dataset.j; o.dataset.estado = k === q.a ? 'ok' : k === j ? 'ko' : ''; o.setAttribute('aria-disabled', 'true'); });
    $('.reto-puntos', carta).outerHTML = puntos();
    carta.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-main" data-sig>${i === 2 ? 'Ver resultado' : 'Siguiente pregunta'}</button>`);
    teo(marcas[i] ? 'feliz' : 'firme', marcas[i] ? '¡Correcto!' : 'Casi. Mira la buena.');
  });
  nuevas();
  pinta();
}
