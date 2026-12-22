// Modo profesor: cinco maneras de trabajar el mismo ejercicio. Todo el contenido está guardado; no hay servicios externos.
import {$, $$, esc, mates, reloj} from '../ui.js';
import {d, ejercicio as anotar, alternar, guardar} from './datos.js';
import {montarSimulaciones} from './simulaciones.js';
import {FAMILIAS, crear} from './familias.js';

const MODOS = [['cero', 'Aprender desde cero'], ['paso', 'Paso a paso'], ['practicar', 'Practicar'], ['examen', 'Examen'], ['rapido', 'Repaso rápido']];
const NIVEL = ['', 'Fundamentos', 'Básico', 'Intermedio', 'Nivel oposición', 'Avanzado'];
export const ERRORES = ['Concepto', 'Fórmula', 'Cálculo', 'Signos', 'Unidades', 'Interpretación', 'Memoria', 'Confusión entre conceptos', 'Falta de tiempo'];
const porId = new Map();

export const ejercicioHTML = e => `<article class="pf" data-ej="${esc(e.id)}"><header><h3>${e.t}</h3><p class="lx-meta">Nivel ${e.nivel}: ${NIVEL[e.nivel]}. Unos ${e.min} minutos.</p></header>
  <div class="pf-modos chips" role="group" aria-label="Modo de trabajo">${MODOS.map(([k, n], i) => `<button type="button" class="chip" data-modo="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
  <div class="pf-enun">${e.enunciado}${e.dibujo ? e.dibujo : ''}</div><div class="pf-cuerpo"></div></article>`;

const bloque = (t, h, abierto = true) => h ? `<details class="pf-b" ${abierto ? 'open' : ''}><summary>${t}</summary><div>${h}</div></details>` : '';
const previo = (e, i) => i ? e.pasos[i - 1].queda : e.inicio || '';
const paso = (e, i, {abierto} = {}) => {
  const p = e.pasos[i], ant = previo(e, i);
  return `<section class="pf-paso" data-paso="${i}"><p class="pf-n">Paso ${i + 1} de ${e.pasos.length}</p><h4>${p.t}</h4>
    ${ant ? `<div class="pf-exp pf-antes"><span>Teníamos</span>${ant}</div>` : ''}${p.haz ? `<div class="pf-exp pf-haz"><span>Hacemos</span>${p.haz}</div>` : ''}<div class="pf-exp pf-queda"><span>Queda</span>${p.queda}</div>
    ${bloque('¿Por qué hacemos esto?', p.porque, abierto)}${bloque('Ver la propiedad utilizada', p.regla, abierto)}${bloque('No entiendo este paso: explícamelo más fácil', p.facil, false)}</section>`;
};
const cierre = e => `<section class="pf-res"><h4>Resultado</h4>${e.resultado}</section>${bloque('Comprobamos el resultado', e.comprobacion)}${bloque('Unidades', e.unidades)}${bloque('Qué significa el resultado', e.interpretacion)}${bloque('Errores frecuentes', e.errores)}${bloque('Método rápido de examen', e.rapido, false)}`;
const inicio = (e, abierto = true) => `${bloque('Qué ocurre físicamente', e.fenomeno, abierto)}${bloque('Datos e incógnitas', e.datos, abierto)}${bloque('Cómo reconocer este tipo de problema', e.tipo, abierto)}${bloque('Recordar la teoría', e.teoria, abierto)}${bloque('Por qué elegimos este método', e.metodo, abierto)}`;

function herramientas(e) {
  const fav = d().fav.includes(e.id), rep = d().rep.includes(e.id);
  return `<div class="pf-herr">${e.sencillo ? '<button type="button" data-h="sencillo">Ver un ejemplo más sencillo</button>' : ''}${e.familia && FAMILIAS[e.familia] ? '<button type="button" data-h="parecido">Generar un ejercicio parecido</button>' : ''}<button type="button" data-h="fav" aria-pressed="${fav}">${fav ? 'En favoritos' : 'Guardar en favoritos'}</button><button type="button" data-h="rep" aria-pressed="${rep}">${rep ? 'Marcado para repasar' : 'Marcar para repasar'}</button></div><div class="pf-extra" aria-live="polite"></div>`;
}
function campoRespuesta(e) {
  return e.resp ? `<form class="pf-resp"><label>Tu resultado${e.resp.u ? ` (en ${e.resp.u})` : ''} <input inputmode="text" autocomplete="off" placeholder="Por ejemplo: 3,5 o 7/2"></label><button class="btn btn-main">Comprobar</button><p role="status"></p></form>`
    : `<div class="pf-resp"><p>Resuélvelo en papel. Cuando termines, compara tu desarrollo con la solución.</p><button type="button" class="btn btn-main" data-ver>Ver el resultado</button><p role="status"></p></div>`;
}
/** Lee «3,5», «7/2», «2.5e-3» o «3·10^4». */
export function leerNumero(s) {
  s = s.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/(\d)\.(\d{3})(?=\D|$)(?=.*,)/g, '$1$2').replace(',', '.').replace(/[·x*]10\^?\(?(-?\d+)\)?$/i, 'e$1');
  const m = s.match(/^(-?[\d.]+(?:e-?\d+)?)(?:\/([\d.]+(?:e-?\d+)?))?$/i); if (!m) return NaN;
  return Number(m[1]) / (m[2] === undefined ? 1 : Number(m[2]));
}
export const acierta = (r, x) => Number.isFinite(x) && Math.abs(x - r.v) <= (r.tol ?? Math.max(1e-9, Math.abs(r.v) * .01));

export function montarProfesor(raiz, lista) {
  for (const e of lista) porId.set(e.id, e);
  $$('.pf', raiz).forEach(a => { if (!a.dataset.listo) { a.dataset.listo = 1; vivo(a, porId.get(a.dataset.ej)); } });
}
function vivo(a, e) {
  const c = $('.pf-cuerpo', a); let reloj1 = 0;
  const pinta = h => { clearInterval(reloj1); c.innerHTML = h + herramientas(e); mates(c); montarSimulaciones(c); };
  const pistas = () => { let n = 0; const b = $('[data-pista]', c), ol = $('.pf-pistas', c); if (!b) return; if (!e.pistas.length) { b.remove(); return; } b.onclick = () => { ol.insertAdjacentHTML('beforeend', `<li>${e.pistas[n++]}</li>`); mates(ol.lastElementChild); if (n >= e.pistas.length) { b.disabled = true; b.textContent = 'No quedan más pistas'; } else b.textContent = `Otra pista (quedan ${e.pistas.length - n})`; }; };
  const corregir = (modo, fin) => {
    const f = $('.pf-resp', c), st = $('[role=status]', f); let hecho = false;
    const juzga = ok => { if (!hecho) { hecho = true; anotar(e.id, modo, ok); } if (!ok) clasifica(f); };
    if (e.resp) f.onsubmit = ev => {
      ev.preventDefault(); const x = leerNumero($('input', f).value);
      if (Number.isNaN(x)) { st.textContent = 'Escribe un número. Vale con coma, como fracción o con potencia de diez.'; return; }
      const ok = acierta(e.resp, x); st.className = ok ? 'bien' : 'mal';
      st.textContent = ok ? 'Correcto.' : Math.abs(x + e.resp.v) <= Math.abs(e.resp.v) * .01 ? 'Casi: el valor es correcto, pero el signo no. Revisa el sentido positivo que has elegido.' : 'No coincide. Revisa los datos y las unidades, o pide una pista.';
      if (ok || modo === 'examen') { juzga(ok); fin?.(); }
    };
    else $('[data-ver]', f).onclick = ev => { ev.target.remove(); f.insertAdjacentHTML('beforeend', `${e.resultado}<div class="cta"><button type="button" class="btn btn-sec" data-ok="1">Lo tenía bien</button><button type="button" class="btn btn-sec" data-ok="0">Me he equivocado</button></div>`); mates(f); $$('[data-ok]', f).forEach(b => { b.onclick = () => { const ok = b.dataset.ok === '1'; $('.cta', f).remove(); st.className = ok ? 'bien' : 'mal'; st.textContent = ok ? 'Apuntado como acierto.' : 'Apuntado para repasar.'; juzga(ok); fin?.(); }; }); };
  };
  const clasifica = f => { if ($('.pf-error', f.parentElement)) return; f.insertAdjacentHTML('afterend', `<label class="pf-error">¿Qué ha fallado? <select><option value="">Elige el tipo de error</option>${ERRORES.map(x => `<option>${x}</option>`).join('')}</select></label>`); const s = $('select', f.nextElementSibling); s.value = d().err[e.id] || ''; s.onchange = () => { if (s.value) d().err[e.id] = s.value; else delete d().err[e.id]; guardar(); }; };
  const M = {
    cero: () => pinta(inicio(e) + e.pasos.map((_, i) => paso(e, i, {abierto: true})).join('') + cierre(e)),
    paso: (i = -1) => {
      const n = e.pasos.length, fin = i >= n;
      pinta(`<div class="pf-nav"><button type="button" class="btn btn-sec" data-ir="-1" ${i < 0 ? 'disabled' : ''}>Anterior</button><progress max="${n + 1}" value="${i + 1}" aria-label="Avance"></progress><button type="button" class="btn btn-main" data-ir="1" ${fin ? 'disabled' : ''}>${i < 0 ? 'Empezar' : i === n - 1 ? 'Ver el resultado' : 'Siguiente paso'}</button></div>${i < 0 ? inicio(e) : fin ? cierre(e) : paso(e, i, {abierto: false})}<div class="cta"><button type="button" class="btn btn-sec" data-todo>Ver desarrollo completo</button></div>`);
      $$('[data-ir]', c).forEach(b => { b.onclick = () => { const k = Number(b.dataset.ir); M.paso(i + k); $(`[data-ir="${k}"]`, c)?.focus(); if (i + k >= n) anotar(e.id, 'paso', true); }; });
      $('[data-todo]', c).onclick = () => elegir('cero');
    },
    practicar: () => { pinta(`${campoRespuesta(e)}<div class="cta"><button type="button" class="btn btn-sec" data-pista>Mostrar una pista</button><button type="button" class="btn btn-sec" data-sol>Ver el desarrollo</button></div><ol class="pf-pistas"></ol>`); pistas(); corregir('practicar'); $('[data-sol]', c).onclick = () => elegir('paso'); },
    examen: () => {
      pinta(`<p>Sin pistas ni teoría. Tienes ${e.min} minutos desde que empieces.</p><button type="button" class="btn btn-main" data-emp>Empezar</button>`);
      $('[data-emp]', c).onclick = () => {
        const t0 = Date.now(); pinta(`<p class="pf-reloj" role="timer"></p>${campoRespuesta(e)}`);
        const pon = () => { const q = e.min * 6e4 - (Date.now() - t0), r = $('.pf-reloj', c); if (!r || !c.isConnected) return clearInterval(reloj1); r.textContent = q > 0 ? `Quedan ${reloj(q)}` : `Tiempo agotado. Llevas ${reloj(-q)} de más.`; r.classList.toggle('mal', q <= 0); };
        pon(); reloj1 = setInterval(pon, 500);
        corregir('examen', () => { clearInterval(reloj1); $('.pf-reloj', c).textContent = `Has tardado ${reloj(Date.now() - t0)}. El tiempo previsto era de ${e.min} minutos.`; if (!$('[data-sol]', c)) { c.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-sec" data-sol>Repasar el desarrollo</button>'); $('[data-sol]', c).onclick = () => elegir('paso'); } });
      };
    },
    rapido: () => pinta(`${bloque('Cómo reconocerlo', e.tipo)}${bloque('Fórmulas', e.teoria)}${bloque('Método rápido', e.rapido)}<ol class="pf-esq">${e.pasos.map(p => `<li>${p.t}</li>`).join('')}</ol><section class="pf-res"><h4>Resultado</h4>${e.resultado}</section>`)
  };
  function elegir(m) { $$('[data-modo]', a).forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m)); M[m](); }
  $$('[data-modo]', a).forEach(b => { b.onclick = () => elegir(b.dataset.modo); });
  c.addEventListener('click', ev => {
    const b = ev.target.closest('[data-h]'); if (!b) return; const x = $('.pf-extra', c), k = b.dataset.h;
    if (k === 'fav' || k === 'rep') { const on = alternar(k, e.id); b.setAttribute('aria-pressed', on); b.textContent = k === 'fav' ? (on ? 'En favoritos' : 'Guardar en favoritos') : on ? 'Marcado para repasar' : 'Marcar para repasar'; }
    if (k === 'sencillo') { x.innerHTML = `<aside class="cj cj-ejemplo"><p class="cj-t"><span>Ejemplo más sencillo</span></p>${e.sencillo}</aside>`; mates(x); }
    if (k === 'parecido') { const g = crear(e.familia, {nivel: e.nivel}); x.innerHTML = ejercicioHTML(g); mates(x); montarProfesor(x, [g]); }
  });
  elegir('cero');
}
