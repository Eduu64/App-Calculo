// Pantalla del generador de exámenes de supuestos de ITA: examen completo con reloj o un tipo suelto, con corrección.
import {enl} from '../enlace.js';
import {$, $$, esc, fmt, reloj} from '../ui.js';
import {d, guardar, guardarLuego, contarPregunta} from '../estudio/datos.js';
import {banda} from '../estudio/hoja.js';
import {FAMILIAS, modelo, suelto, acierta} from './ita-supuestos-gen.js';

const MIN = 90, TOTAL = 45, CORTE = 22.5, TOPE = 99999;
let tic = 0, ahora = null; // `ahora` es lo que hay en pantalla: {g, l, clave}
const azar = () => 1 + Math.floor(Math.random() * TOPE), pts = x => fmt(x, x % 1 ? (x * 2 % 1 ? 2 : 1) : 0);
/** Lo guardado: {n, k, t0, r: respuestas, v: valoración 0..1, fin, t}. Se comprueba al leerlo, porque puede venir de una copia. */
function leer() {
  const P = d().prac, g = P.gen, obj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!obj(g) || !Number.isInteger(g.n) || g.n < 1 || g.n > TOPE || !Number.isFinite(g.t0) || !obj(g.r) || !obj(g.v) || g.k && !FAMILIAS.some(f => f.id === g.k)) P.gen = null;
  if (!Array.isArray(P.gh)) P.gh = []; P.gh = P.gh.filter(h => obj(h) && Number.isInteger(h.n) && Number.isFinite(h.p) && Number.isFinite(h.t));
  return P;
}
const partes = l => l.flatMap((s, i) => s.p.map((p, j) => ({p, i, j, id: `${i}-${j}`})));
const nota = (l, g) => partes(l).reduce((a, x) => a + (Number(g.v[x.id]) || 0) * x.p.pts, 0), faltan = (l, g) => partes(l).filter(x => g.v[x.id] === undefined).length;
const abrir = (n, k = '') => { leer().gen = {n, k, t0: Date.now(), r: {}, v: {}, fin: 0}; guardar(); };

export function itaGenerador(v, p = {}) {
  clearInterval(tic); const P = leer(), pide = /^\d{1,5}$/.test(p.m || '') ? Number(p.m) : 0;
  if (pide && P.gen?.n !== pide && !(P.gen && !P.gen.fin && !P.gen.k)) { abrir(pide); }
  if (P.gen) return hoja(v, P);
  const h = P.gh.slice(-6).reverse();
  v.innerHTML = `${banda('ita', 'Generador de exámenes', '<p>Exámenes nuevos del segundo ejercicio, con los tipos de supuesto que han caído en los siete exámenes reales reunidos y con sus mismos puntos.</p>')}
    <section class="sm-ini gx-ini"><div class="sm-reg"><dl><div><dt>Supuestos</dt><dd>5</dd></div><div><dt>Minutos</dt><dd>${MIN}</dd></div><div><dt>Para aprobar</dt><dd>22,5<small> de ${TOTAL}</small></dd></div></dl>
      <p>Los cinco tipos se sortean: lo que más ha caído sale más. Los resultados se corrigen solos; las consultas, los programas y las fórmulas los comparas con la solución.</p>
      <button type="button" class="btn btn-main" data-ex>Generar un examen</button></div>
      <div><h2>Tus exámenes generados</h2>${h.length ? `<ol class="sm-hist">${h.map(x => `<li><span>${esc(x.f)}</span><span class="sm-b" role="img" aria-label="${fmt(x.p, 2)} de ${TOTAL}. El aprobado está en 22,5"><i class="${x.p >= CORTE ? 'si' : ''}" style="width:${Math.min(100, x.p / TOTAL * 100)}%"></i><u style="left:50%"></u></span><b>${fmt(x.p, 2)}</b><small>Modelo ${x.n}, en ${reloj(x.t * 1000)}. <button type="button" class="enlace-btn" data-rep="${x.n}">Repetirlo</button></small></li>`).join('')}</ol><p class="nota-graf">La raya marca el aprobado.</p>` : '<p>Aquí verás la nota de cada uno. Cada examen lleva un número de modelo, por si quieres repetirlo.</p>'}</div></section>
    <section class="bloque"><h2>Practicar un tipo suelto</h2><p>Un supuesto nuevo, sin reloj y con la solución al momento.</p>
      <ul class="gx-tipos">${FAMILIAS.map(f => `<li><button type="button" data-tipo="${f.id}"><b>${f.t}</b><span>Ha caído en ${f.cae} de 7 exámenes</span><i aria-hidden="true"><i style="width:${f.cae / 7 * 100}%"></i></i></button></li>`).join('')}</ul></section>`;
  const ve = (n, k) => { abrir(n, k); itaGenerador(v); scrollTo({top: 0}); $('h1', v)?.focus?.({preventScroll: true}); };
  $('[data-ex]', v).onclick = () => ve(azar());
  $$('[data-rep]', v).forEach(b => { b.onclick = () => ve(Number(b.dataset.rep)); });
  $$('[data-tipo]', v).forEach(b => { b.onclick = () => ve(azar(), b.dataset.tipo); });
}
const VAL = [[1, 'Bien'], [.5, 'A medias'], [0, 'Mal']];
function parteHTML(x, g) {
  const {p, id} = x, ver = g.fin, txt = typeof g.r[id] === 'string' ? g.r[id] : '', val = g.v[id], largo = p.cod || p.r === undefined, L = 'abcdef'[x.j];
  const campo = largo ? `<label class="sr" for="g${id}">Respuesta del apartado ${L}</label><textarea id="g${id}" data-r="${id}" rows="${p.cod ? 6 : 4}" spellcheck="false" autocapitalize="off" placeholder="Escríbelo aquí o hazlo en papel"${ver ? ' readonly' : ''}></textarea>`
    : `<label class="sr" for="g${id}">Resultado del apartado ${L}</label><span class="gx-c"><input id="g${id}" data-r="${id}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Resultado"${ver ? ' readonly' : ''}><span>${p.u || ''}</span></span>`;
  return `<li class="gx-p"><div class="gx-e"><span><b>${L})</b> ${p.q}</span><small>${pts(p.pts)} ${p.pts === 1 ? 'punto' : 'puntos'}</small></div>${ver && !txt && largo ? '' : campo}
    ${ver ? `<div class="gx-s">${p.r === undefined ? '' : `<p class="gx-ok ${acierta(p, txt) ? 'si' : 'no'}">${acierta(p, txt) ? 'Correcto' : txt.trim() ? `No coincide. Era <b>${esc(p.r)}${p.u ? ` ${p.u}` : ''}</b>` : 'Sin contestar'}</p>`}<details${p.r === undefined || !acierta(p, txt) ? ' open' : ''}><summary>Solución</summary>${p.s}</details>
      <div class="chips gx-v" role="group" aria-label="Tu valoración del apartado ${L}">${VAL.map(([n, t]) => `<button type="button" class="chip" data-v="${id}|${n}" aria-pressed="${val === n}">${t}</button>`).join('')}</div></div>` : ''}</li>`;
}
function hoja(v, P) {
  const g = P.gen, clave = `${g.n}|${g.k}`; if (ahora?.clave !== clave) ahora = {clave, l: g.k ? [suelto(g.k, g.n)] : modelo(g.n)};
  const l = ahora.l, uno = Boolean(g.k), tit = uno ? l[0].t : `Examen generado, modelo ${g.n}`;
  v.innerHTML = `<button type="button" class="enlace-btn gx-v0" data-salir>Volver al generador</button><header class="cab"><h1 tabindex="-1">${tit}</h1>${uno ? '' : `<p class="lead">${l.map(s => s.t).join(', ')}.</p>`}</header>
    ${uno ? '' : `<div class="barra-sim">${g.fin ? '<b data-tot></b><span data-est></span><button type="button" class="btn btn-main" data-otro>Generar otro examen</button>' : '<b data-reloj role="timer"></b><span>Unos 18 minutos por supuesto</span><button type="button" class="btn btn-main" data-fin>Terminar y corregir</button>'}</div>`}
    <ol class="pr-e gx-h">${l.map((s, i) => `<li class="ficha-q"><h2>${uno ? 'Enunciado' : `${i + 1}. ${s.t}`}</h2>${s.e}<ol class="gx-ps">${partes(l).filter(x => x.i === i).map(x => parteHTML(x, g)).join('')}</ol>${g.fin ? `<p class="gx-cl"><b data-sup="${i}"></b> <a class="enlace" href="#/tema?id=${enl(s.c)}">Repasar la clase</a></p>` : ''}</li>`).join('')}</ol>
    ${uno ? `<div class="cta">${g.fin ? `<button type="button" class="btn btn-main" data-mas>Otro de este tipo</button>` : '<button type="button" class="btn btn-main" data-fin>Corregir</button>'}<button type="button" class="btn btn-sec" data-salir>Volver al generador</button></div>` : g.fin ? `<div class="cta"><button type="button" class="btn btn-main" data-otro>Generar otro examen</button><button type="button" class="btn btn-sec" data-imp>Imprimir o PDF</button></div>` : '<p class="nota-graf">Puedes cerrar la página: el reloj sigue y tus respuestas se guardan en este navegador.</p>'}`;
  $$('[data-r]', v).forEach(c => { c.value = typeof g.r[c.dataset.r] === 'string' ? g.r[c.dataset.r] : ''; c.oninput = () => { g.r[c.dataset.r] = c.value.slice(0, 4000).replace(/<(?=[a-z!/])/gi, '< '); guardarLuego(); }; });
  $$('[data-salir]', v).forEach(b => { b.onclick = () => { if (!uno && !g.fin && !b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = 'Pulsa otra vez para abandonar el examen'; return; } clearInterval(tic); P.gen = null; guardar(); itaGenerador(v); scrollTo({top: 0}); }; });
  const nuevo = k => { abrir(azar(), k); itaGenerador(v); scrollTo({top: 0}); };
  $$('[data-otro]', v).forEach(b => { b.onclick = () => nuevo(''); }); const mas = $('[data-mas]', v); if (mas) mas.onclick = () => nuevo(g.k);
  const imp = $('[data-imp]', v); if (imp) imp.onclick = () => print();
  const acabar = () => {
    if (g.fin) return; clearInterval(tic); g.fin = 1; g.t = Math.round(Math.min(Date.now() - g.t0, MIN * 6e4) / 1000);
    for (const x of partes(l)) { const txt = g.r[x.id] || ''; if (x.p.r !== undefined) { const ok = acierta(x.p, txt); g.v[x.id] = ok ? 1 : 0; if (txt.trim()) contarPregunta('ita', ok); } }
    if (!uno) { P.gh.push({n: g.n, f: new Date().toLocaleDateString('es-ES'), p: nota(l, g), t: g.t}); if (P.gh.length > 40) P.gh.shift(); }
    guardar(); if (v.isConnected && !v.hidden) { hoja(v, P); if (!uno) scrollTo({top: 0}); else $('.gx-s', v)?.scrollIntoView({block: 'nearest'}); }
  };
  const fin = $('[data-fin]', v); if (fin) fin.onclick = () => { const vacias = partes(l).filter(x => !(g.r[x.id] || '').trim()).length; if (!uno && vacias && !fin.dataset.seguro) { fin.dataset.seguro = 1; fin.textContent = `${vacias === 1 ? 'Queda 1 sin escribir' : `Quedan ${vacias} sin escribir`}. Corregir igualmente`; return; } acabar(); };
  if (!g.fin) { if (!uno) { const pon = () => { const r = $('[data-reloj]', v); if (!r || d().prac.gen !== g) { clearInterval(tic); return; } const q = MIN * 6e4 - (Date.now() - g.t0); r.textContent = reloj(q); if (q <= 0) acabar(); }; tic = setInterval(pon, 500); pon(); } return; }
  const pinta = () => {
    l.forEach((s, i) => { const m = partes(l).filter(x => x.i === i).reduce((a, x) => a + (Number(g.v[x.id]) || 0) * x.p.pts, 0), b = $(`[data-sup="${i}"]`, v); if (b) b.textContent = `${fmt(m, 2)} de 9 puntos.`; });
    const t = $('[data-tot]', v); if (!t) return; const n = nota(l, g), q = faltan(l, g); t.textContent = `${fmt(n, 2)} / ${TOTAL}`;
    $('[data-est]', v).textContent = `${q ? `Valora ${q === 1 ? 'el apartado que falta' : `los ${q} apartados que faltan`} al leer su solución` : n >= CORTE ? 'Aprobado' : `Te faltan ${fmt(CORTE - n, 2)} puntos para aprobar`}. Tardaste ${reloj(g.t * 1000)}`;
    const h = P.gh.at(-1); if (h?.n === g.n) h.p = n;
  };
  $$('[data-v]', v).forEach(b => { b.onclick = () => { const [id, n] = b.dataset.v.split('|'); g.v[id] = Number(n); $$('[data-v]', b.parentElement).forEach(z => z.setAttribute('aria-pressed', String(z === b))); pinta(); guardar(); }; });
  pinta();
}
