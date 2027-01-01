// Exámenes de tamaño fijo: completos, por bloque y por tema, con la última nota de cada uno.
import {enl} from '../enlace.js';
import {$, esc, fmt} from '../ui.js';
import {OPS, deOp, preguntasDe, extra} from './temas.js';
import {d, opDe} from './datos.js';
import {PROGRAMAS} from './temas.js';
import {montarSimulacro, REGLAS} from './practica.js';
import {banda} from './hoja.js';
import {PLAN, catalogo, buscar, idsDeExamen, siguienteDe} from './series.js';

const op = p => { const u = opDe(d().ult.id || ''); return OPS[p.op] ? p.op : OPS[u] ? u : 'a2'; };
const RESTA = {a2: 1 / 3, ita: 1 / 4, ing: 1 / 3}, TEXTO = {a2: 'un tercio', ita: 'un cuarto', ing: 'un tercio'};
const bloque = (o, b) => { const x = PROGRAMAS[o].find(z => z.id === b); return `${o === 'a2' ? `Bloque ${b}. ` : ''}${x.titulo}`; };
const url = x => `#/examenes?op=${enl(x.op)}&e=${enl(x.clave)}`;
const ultima = x => d().ex[x.clave]?.at(-1);
const marca = x => { const u = ultima(x); return u ? `${fmt(u.nota, u.max === 10 ? 1 : 2)} de ${u.max}` : 'Sin hacer'; };

export async function examenes(v, p) {
  const o = op(p), fs = deOp(o), cat = catalogo(o, fs), ex = p.e && buscar(cat, p.e);
  if (ex) return uno(v, o, fs, ex);
  // Test cerrados con preguntas propias: los oficiales de ITA, los simulacros nuestros, Matemáticas por tema e Inglés.
  const PR = ((await extra('pruebas')) || []).map(x => ({...x, clave: x.id})), pr = p.e && PR.find(x => x.id === p.e);
  if (pr) return prueba(v, o, pr);
  if (!location.hash.startsWith('#/examenes')) return;
  cat.completos = cat.completos.filter(c => c.l.length); cat.bloques = cat.bloques.filter(b => b.l.length);
  const P = PLAN[o], hechos = d().ex, enc = d().enc;
  const fila = (t, l) => {
    const h = l.filter(ultima).length, s = siguienteDe(l, hechos), u = l.map(ultima).filter(Boolean), media = u.length ? u.reduce((a, x) => a + x.nota / x.max * 10, 0) / u.length : 0;
    return `<li class="xt-f"><div><b>${t}</b><small>${l.length === 1 ? 'Un examen' : `${l.length} exámenes`}. ${h ? `${h === l.length ? (h === 1 ? 'Hecho' : 'Todos hechos') : `${h} ${h === 1 ? 'hecho' : 'hechos'}`}, nota media ${fmt(media, 1)}` : 'Sin empezar'}</small></div>
      <a class="btn btn-sec" href="${url(s)}">${h === l.length ? 'Repetir' : l.length > 1 ? `Hacer el ${s.i}` : 'Empezar'}<span class="sr">: ${t}</span></a></li>`;
  };
  const reales = PR.filter(x => x.g === 'real' && o === 'ita').reduce((a, x) => a + x.n, 0);
  const todos = cat.completos.flatMap(c => c.l), listos = todos.filter(ultima).length;
  v.innerHTML = `${banda(o, `Exámenes de ${OPS[o].n}`, `<p>Siempre con el mismo número de preguntas y sin repetir ninguna dentro de cada grupo. Así puedes comparar tus notas.</p>${todos.length ? `<p>${PR.length && o === 'ita' ? `<b>${PR.filter(x => x.g === 'real').length} oficiales</b>, <b>${PR.filter(x => x.g === 'propio').length} simulacros propios</b>, ` : ''}<b>${todos.length} ${o === 'ita' ? 'mezclados' : 'completos'}</b>${cat.bloques.length ? `, <b>${cat.bloques.reduce((a, b) => a + b.l.length, 0)} por bloque</b>` : ''} y <b>${cat.temas.reduce((a, b) => a + b.l.length, 0)} por tema</b>.${listos ? ` Llevas ${listos} ${o === 'ita' ? (listos === 1 ? 'mezclado' : 'mezclados') : listos === 1 ? 'completo' : 'completos'}.` : ''}</p>` : ''}`)}
    <div class="xt-op"><div class="chips" role="group" aria-label="Oposición">${Object.values(OPS).map(x => `<a class="chip" href="#/examenes?op=${enl(x.id)}" aria-current="${x.id === o}">${x.n}</a>`).join('')}</div></div>
    ${enc ? `<p class="xt-enc"><span><b>Tienes un examen a medias.</b> El tiempo sigue corriendo.</span><a class="btn btn-main" href="${esc(enc.url)}">Seguir</a></p>` : ''}
    ${o === 'a2' || !PR.length ? '' : `<nav class="xt-ir" aria-label="Ir a">${[['g-real', 'Oficiales', 'ita'], ['g-propio', 'Simulacros propios', 'ita'], ['g-completo', o === 'ita' ? 'Mezclados' : 'Completos'], ['g-mate', 'Matemáticas cortos', 'ing'], ['g-ingles', 'Inglés'], ['g-tema', 'Por tema']].filter(z => !z[2] || z[2] === o).map(([k, t]) => `<button type="button" data-ir="${k}">${t}</button>`).join('')}</nav>`}
    ${o === 'a2' ? '' : grupo(o, PR, 'real', 'Exámenes oficiales de años anteriores', `Los que puso el tribunal, con sus preguntas en el mismo orden${reales ? ` (${reales} en total)` : ''}. Se corrigen con la plantilla del tribunal.`)}
    ${o === 'ita' ? grupo(o, PR, 'propio', 'Simulacros propios', 'Preguntas nuevas al estilo del examen, con su explicación. No son oficiales.') : ''}
    ${cat.completos.map((c, i) => `<section class="bloque xt-c"${i ? '' : ' id="g-completo"'}><header><h2>${c.k ? `${c.t} completo` : o === 'ita' ? 'Exámenes mezclados' : 'Examen completo'}</h2><p>${o === 'ita' ? 'Mezclan preguntas oficiales de varios años con otras propias, repartidas entre todos los temas. ' : ''}${c.l[0].n} preguntas en ${c.l[0].min} minutos. Cada fallo resta ${TEXTO[o]}.</p></header>
      <ol class="xt-g">${c.l.map(x => { const u = ultima(x); return `<li><a href="${url(x)}"${u ? ' class="hecho"' : ''}><b>Examen ${x.i}</b><span>${marca(x)}</span>${u ? `<i class="pb" aria-hidden="true"><i style="width:${Math.max(2, u.nota / u.max * 100)}%"></i></i>` : ''}</a></li>`; }).join('')}</ol></section>`).join('')}
    ${cat.bloques.length ? `<section class="bloque"><h2>Por bloque, ${P.bloque} preguntas</h2><p>Unos ${cat.bloques[0].l[0].min} minutos cada uno, al mismo ritmo que el examen.</p><ul class="xt-l">${cat.bloques.map(b => fila(esc(bloque(o, b.b)), b.l)).join('')}</ul></section>` : ''}
    ${o === 'ing' ? grupo(o, PR, 'mate', 'Matemáticas, test cortos', 'De elaboración propia, uno por tema y con cada respuesta explicada.') : ''}
    ${o === 'a2' ? '' : grupo(o, PR, 'ingles', 'Inglés', 'Gramática, vocabulario y comprensión, de B2 a C1. Los tres de comprensión de textos parten del examen real de 2019; el resto son propios.')}
    ${!cat.temas.length ? '<div class="lx-vacio"><p>Aún no hay preguntas suficientes para montar exámenes.</p></div>' : `<section class="bloque" id="g-tema"><h2>Por tema, ${P.tema} preguntas</h2><p>Para comprobar un tema recién estudiado. Son ${cat.temas[0].l[0].min} minutos.</p>
      ${PROGRAMAS[o].map(b => `<details class="xt-b"><summary>${esc(bloque(o, b.id))}<small>${cat.temas.filter(x => x.f.bloque === b.id).length} temas</small></summary><ul class="xt-l">${cat.temas.filter(x => x.f.bloque === b.id).map(x => fila(`${x.f.n}. ${esc(x.f.titulo)}`, x.l)).join('')}</ul></details>`).join('')}</section>`}`;
  v.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => { const s = $('#' + b.dataset.ir, v); if (!s) return; s.scrollIntoView(); s.tabIndex = -1; s.focus({preventScroll: true}); }; });
}

/** Nota media y aprobados de los exámenes ya hechos de un grupo con corte. */
const balance = l => { const u = l.map(ultima).filter(x => x?.max === 35); return u.length ? `, con ${fmt(u.reduce((a, x) => a + x.nota, 0) / u.length, 1)} de media y ${u.filter(x => x.nota >= 17.5).length} aprobados` : ''; };
function grupo(o, PR, g, titulo, texto) {
  const l = PR.filter(x => x.g === g && (x.op === o || g === 'ingles')); if (!l.length) return '';
  const h = l.filter(ultima).length;
  return `<section class="bloque xt-c" id="g-${g}"><header><h2>${titulo}</h2><p>${texto}${h ? ` Llevas ${h} de ${l.length}${balance(l)}.` : ''}</p></header>
    <ol class="xt-g xt-p">${l.map(x => { const u = ultima(x), f = x.tema && deOp(o).find(z => z.id === x.tema); return `<li><a href="#/examenes?op=${enl(o)}&e=${x.id}"${u ? ' class="hecho"' : ''}><b>${esc(f ? `${f.n}. ${f.titulo}` : x.t)}</b><span>${u ? marca(x) : `${x.n} preguntas`}</span>${u ? `<i class="pb" aria-hidden="true"><i style="width:${Math.max(2, u.nota / u.max * 100)}%"></i></i>` : ''}</a></li>`; }).join('')}</ol></section>`;
}
const PASO = {real: 90 / 70, propio: 90 / 70, mate: 1.2, ingles: 1};
async function prueba(v, o, x) {
  const f = x.tema && deOp(o).find(z => z.id === x.tema), t = f ? `Test corto: ${f.titulo}` : x.t, min = Math.round(x.n * PASO[x.g]), como = x.g === 'real' || x.g === 'propio';
  v.innerHTML = `<nav class="migas" aria-label="Estás en"><a href="#/examenes?op=${enl(o)}">Exámenes de ${OPS[o].n}</a> / <span>${esc(t)}</span></nav><header class="cab"><h1>${esc(t)}</h1><p class="lead">${x.g === 'real' ? 'Examen oficial de ITA Informática, corregido con la plantilla del tribunal.' : x.real ? 'Parte de los textos del examen real de 2019, con preguntas añadidas.' : 'Test de elaboración propia. No es un examen oficial.'}</p></header><div class="caja-test"><p role="status">Preparando el examen…</p></div>`;
  const caja = $('.caja-test', v), lista = await extra(`prueba-${x.id}`);
  if (!caja.isConnected) return;
  const R = {n: x.n, min, resta: RESTA[o], max: como ? 35 : 10, ...(como ? {corte: 17.5} : {}), regla: `${x.n} preguntas en ${min} minutos. Cada fallo resta ${TEXTO[o]} y en blanco no resta.`, aviso: como ? `Se supera con 17,5 puntos sobre 35.${x.n < 70 ? ' El tiempo está ajustado al ritmo del examen de 70 preguntas.' : ''}` : 'La nota va de 0 a 10 y sirve para compararte contigo.'};
  montarSimulacro(caja, o, lista, () => lista, {clave: x.id, R, url: `#/examenes?op=${enl(o)}&e=${x.id}`, oficial: como && x.n === 70});
}

async function uno(v, o, fs, ex) {
  const f = ex.tema && fs.find(z => z.id === ex.tema), sub = ex.tipo === 'completo' ? (o === 'ing' ? `${ex.t}, examen completo` : o === 'ita' ? 'Examen mezclado: preguntas oficiales y propias de todos los temas' : 'Examen completo') : ex.tipo === 'bloque' ? esc(bloque(o, ex.b)) : `Tema ${f.n}. ${esc(f.titulo)}`;
  v.innerHTML = `<nav class="migas" aria-label="Estás en"><a href="#/examenes?op=${enl(o)}">Exámenes de ${OPS[o].n}</a> / <span>Examen ${ex.i}</span></nav><header class="cab"><h1>Examen ${ex.i}</h1><p class="lead">${sub}</p></header><div class="caja-test"><p role="status">Preparando el examen…</p></div>`;
  const caja = $('.caja-test', v), bs = ex.partes?.flatMap(p => p.b), ts = f ? [f] : fs.filter(z => bs.includes(z.bloque));
  const banco = await preguntasDe(ts.map(z => z.id)), por = {}; for (const q of banco) (por[q.tema] ??= []).push(q.id);
  const mapa = new Map(banco.map(q => [q.id, q])), lista = idsDeExamen(ex, fs, z => por[z.id] || []).map(i => mapa.get(i));
  if (!caja.isConnected) return;
  const oficial = ex.tipo === 'completo' && REGLAS[o];
  const R = {...(oficial || {max: 10, aviso: ex.tipo === 'completo' ? 'La nota va de 0 a 10. El corte lo fija cada convocatoria, así que aquí no lo damos.' : 'La nota va de 0 a 10 y sirve para compararte contigo.'}), resta: RESTA[o], n: ex.n, min: ex.min, regla: oficial?.regla || `${ex.n} preguntas en ${ex.min} minutos. Cada fallo resta ${TEXTO[o]} y en blanco no resta.`};
  montarSimulacro(caja, o, lista, () => lista, {clave: ex.clave, R, url: url(ex), oficial: !!oficial});
}
