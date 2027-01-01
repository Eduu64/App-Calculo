// Exámenes de tamaño fijo: completos, por bloque y por tema, con la última nota de cada uno.
import {enl, interno} from '../enlace.js';
import {$, esc, fmt} from '../ui.js';
import {OPS, deOp, preguntasDe, extra} from './temas.js';
import {d, opDe, dia, estado, guardar} from './datos.js';
import {semana, repartir, escoger} from './debil.js';
import {peso} from './planning.js';
import {PROGRAMAS, CIFRAS} from './temas.js';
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
  if (p.e === 'debil') return debil(v, op(p));
  const o = op(p), fs = deOp(o), cat = catalogo(o, fs), ex = p.e && buscar(cat, p.e);
  if (ex) return uno(v, o, fs, ex);
  // Test cerrados con preguntas propias: los oficiales de ITA, los simulacros nuestros, Matemáticas por tema e Inglés.
  const PR = ((await extra('pruebas')) || []).map(x => ({...x, clave: x.id})), pr = p.e && PR.find(x => x.id === p.e || interno(x.id) === p.e);
  if (pr) return prueba(v, o, pr);
  if (!location.hash.startsWith('#/examenes')) return;
  cat.completos = cat.completos.filter(c => c.l.length); cat.bloques = cat.bloques.filter(b => b.l.length);
  const P = PLAN[o], hechos = d().ex, enc = d().enc;
  const fila = (t, l) => {
    const h = l.filter(ultima).length, s = siguienteDe(l, hechos), u = l.map(ultima).filter(Boolean), media = u.length ? u.reduce((a, x) => a + x.nota / x.max * 10, 0) / u.length : 0;
    return `<li class="xt-f"><div><b>${t}</b><small>${l.length === 1 ? 'Un examen' : `${l.length} exámenes`}. ${h ? `${h === l.length ? (h === 1 ? 'Hecho' : 'Todos hechos') : `${h} ${h === 1 ? 'hecho' : 'hechos'}`}, nota media ${fmt(media, 1)}` : 'Sin empezar'}</small></div>
      <a class="btn btn-sec" href="${url(s)}">${h === l.length ? 'Repetir' : l.length > 1 ? `Hacer el ${s.i}` : 'Empezar'}<span class="sr">: ${t}</span></a></li>`;
  };
  const reales = PR.filter(x => x.g === 'real' && x.op === o).reduce((a, x) => a + x.n, 0);
  const todos = cat.completos.flatMap(c => c.l), listos = todos.filter(ultima).length;
  v.innerHTML = `${banda(o, `Exámenes de ${OPS[o].n}`, `<p>Siempre con el mismo número de preguntas y sin repetir ninguna dentro de cada grupo. Así puedes comparar tus notas.</p>${todos.length ? `<p>${reales ? `<b>${PR.filter(x => x.g === 'real' && x.op === o).length} oficiales</b>, ` : ''}${o === 'ita' ? `<b>${PR.filter(x => x.g === 'propio').length} simulacros propios</b>, ` : ''}<b>${todos.length} ${reales ? 'mezclados' : 'completos'}</b>${cat.bloques.length ? `, <b>${cat.bloques.reduce((a, b) => a + b.l.length, 0)} por bloque</b>` : ''} y <b>${cat.temas.reduce((a, b) => a + b.l.length, 0)} por tema</b>.${listos ? ` Llevas ${listos} ${reales ? (listos === 1 ? 'mezclado' : 'mezclados') : listos === 1 ? 'completo' : 'completos'}.` : ''}</p>` : ''}`)}
    <div class="xt-op"><div class="chips" role="group" aria-label="Oposición">${Object.values(OPS).map(x => `<a class="chip" href="#/examenes?op=${enl(x.id)}" aria-current="${x.id === o}">${x.n}</a>`).join('')}</div></div>
    ${enc ? `<p class="xt-enc"><span><b>Tienes un examen a medias.</b> El tiempo sigue corriendo.</span><a class="btn btn-main" href="${esc(enc.url)}">Seguir</a></p>` : ''}
    ${o === 'a2' && !reales || !PR.length ? '' : `<nav class="xt-ir" aria-label="Ir a">${[...(reales ? [['g-real', 'Oficiales']] : []), ['g-propio', 'Simulacros propios', 'ita'], ['g-completo', reales ? 'Mezclados' : 'Completos'], ['g-mate', 'Matemáticas cortos', 'ing'], ...(o === 'a2' ? [['g-bloque', 'Por bloque']] : [['g-ingles', 'Inglés']]), ['g-tema', 'Por tema']].filter(z => !z[2] || z[2] === o).map(([k, t]) => `<button type="button" data-ir="${k}">${t}</button>`).join('')}</nav>`}
    ${debilHTML(o)}
    ${grupo(o, PR, 'real', 'Exámenes oficiales de años anteriores', `Los que puso el tribunal, con sus preguntas en el mismo orden${reales ? ` (${reales} en total)` : ''}. ${o === 'a2' ? 'Son los que publica el INAP. Se corrigen con su plantilla definitiva y las de reserva ocupan el sitio de las anuladas.' : 'Se corrigen con la plantilla del tribunal.'}`)}
    ${o === 'ita' ? grupo(o, PR, 'propio', 'Simulacros propios', 'Preguntas nuevas al estilo del examen, con su explicación. No son oficiales.') : ''}
    ${cat.completos.map((c, i) => `<section class="bloque xt-c"${i ? '' : ' id="g-completo"'}><header><h2>${c.k ? `${c.t} completo` : reales ? 'Exámenes mezclados' : 'Examen completo'}</h2><p>${reales ? 'Mezclan preguntas oficiales de varios años con otras propias, repartidas entre todos los temas. ' : ''}${c.l[0].n} preguntas en ${c.l[0].min} minutos. Cada fallo resta ${TEXTO[o]}.</p></header>
      <ol class="xt-g">${c.l.map(x => { const u = ultima(x); return `<li><a href="${url(x)}"${u ? ' class="hecho"' : ''}><b>Examen ${x.i}</b><span>${marca(x)}</span>${u ? `<i class="pb" aria-hidden="true"><i style="width:${Math.max(2, u.nota / u.max * 100)}%"></i></i>` : ''}</a></li>`; }).join('')}</ol></section>`).join('')}
    ${cat.bloques.length ? `<section class="bloque" id="g-bloque"><h2>Por bloque, ${P.bloque} preguntas</h2><p>Unos ${cat.bloques[0].l[0].min} minutos cada uno, al mismo ritmo que el examen.</p><ul class="xt-l">${cat.bloques.map(b => fila(esc(bloque(o, b.b)), b.l)).join('')}</ul></section>` : ''}
    ${o === 'ing' ? grupo(o, PR, 'mate', 'Matemáticas, test cortos', 'De elaboración propia, uno por tema y con cada respuesta explicada.') : ''}
    ${o === 'a2' ? '' : grupo(o, PR, 'ingles', 'Inglés', 'Gramática, vocabulario y comprensión, de B2 a C1. Los tres de comprensión de textos parten del examen real de 2019; el resto son propios.')}
    ${!cat.temas.length ? '<div class="lx-vacio"><p>Aún no hay preguntas suficientes para montar exámenes.</p></div>' : `<section class="bloque" id="g-tema"><h2>Por tema, ${P.tema} preguntas</h2><p>Para comprobar un tema recién estudiado. Son ${cat.temas[0].l[0].min} minutos.</p>
      ${PROGRAMAS[o].map(b => `<details class="xt-b"><summary>${esc(bloque(o, b.id))}<small>${cat.temas.filter(x => x.f.bloque === b.id).length} temas</small></summary><ul class="xt-l">${cat.temas.filter(x => x.f.bloque === b.id).map(x => fila(`${x.f.n}. ${esc(x.f.titulo)}`, x.l)).join('')}</ul></details>`).join('')}</section>`}`;
  v.querySelectorAll('[data-ir]').forEach(b => { b.onclick = () => { const s = $('#' + b.dataset.ir, v); if (!s) return; s.scrollIntoView(); s.tabIndex = -1; s.focus({preventScroll: true}); }; });
}

/** Nota media y aprobados de los exámenes ya hechos de un grupo con corte. */
const balance = l => { const u = l.map(ultima).filter(x => x?.max === 35 || x?.max === 50); return u.length ? `, con ${fmt(u.reduce((a, x) => a + x.nota, 0) / u.length, 1)} de media y ${u.filter(x => x.nota >= x.max / 2).length} aprobados` : ''; };
function grupo(o, PR, g, titulo, texto) {
  const l = PR.filter(x => x.g === g && (x.op === o || g === 'ingles')); if (!l.length) return '';
  const h = l.filter(ultima).length;
  return `<section class="bloque xt-c" id="g-${g}"><header><h2>${titulo}</h2><p>${texto}${h ? ` Llevas ${h} de ${l.length}${balance(l)}.` : ''}</p></header>
    <ol class="xt-g xt-p">${l.map(x => { const u = ultima(x), f = x.tema && deOp(o).find(z => z.id === x.tema); return `<li><a href="#/examenes?op=${enl(o)}&e=${x.id}"${u ? ' class="hecho"' : ''}><b>${esc(f ? `${f.n}. ${f.titulo}` : x.t)}</b><span>${u ? marca(x) : `${x.n} preguntas`}</span>${u ? `<i class="pb" aria-hidden="true"><i style="width:${Math.max(2, u.nota / u.max * 100)}%"></i></i>` : ''}</a></li>`; }).join('')}</ol></section>`;
}
const PASO = {real: 90 / 70, propio: 90 / 70, mate: 1.2, ingles: 1};
async function prueba(v, o, x) {
  const f = x.tema && deOp(o).find(z => z.id === x.tema), t = f ? `Test corto: ${f.titulo}` : x.t, min = o === 'a2' ? x.n : Math.round(x.n * PASO[x.g]), como = x.g === 'real' || x.g === 'propio';
  v.innerHTML = `<nav class="migas" aria-label="Estás en"><a href="#/examenes?op=${enl(o)}">Exámenes de ${OPS[o].n}</a> / <span>${esc(t)}</span></nav><header class="cab"><h1>${esc(t)}</h1><p class="lead">${x.g === 'real' ? `Examen oficial de ${o === 'a2' ? 'GSI, corregido con la plantilla definitiva que publicó el INAP' : 'ITA Informática, corregido con la plantilla del tribunal'}.${x.anu ? ` ${x.anu === 1 ? 'La pregunta anulada se cambia por la primera' : `Las ${x.anu} anuladas se cambian por las primeras`} de reserva.` : ''}${x.esc ? ' El original es un documento escaneado: si ves alguna errata, es de la lectura.' : ''}` : x.real ? 'Parte de los textos del examen real de 2019, con preguntas añadidas.' : 'Test de elaboración propia. No es un examen oficial.'}</p></header><div class="caja-test"><p role="status">Preparando el examen…</p></div>`;
  const caja = $('.caja-test', v), lista = await extra(`prueba-${x.id}`);
  if (!caja.isConnected) return;
  const R = o === 'a2' ? {...REGLAS.a2, regla: 'Cien preguntas en cien minutos. Cada fallo resta un tercio y en blanco no resta. Son las reglas de la convocatoria actual.'} : {n: x.n, min, resta: RESTA[o], max: como ? 35 : 10, ...(como ? {corte: 17.5} : {}), regla: `${x.n} preguntas en ${min} minutos. Cada fallo resta ${TEXTO[o]} y en blanco no resta.`, aviso: como ? `Se supera con 17,5 puntos sobre 35.${x.n < 70 ? ' El tiempo está ajustado al ritmo del examen de 70 preguntas.' : ''}` : 'La nota va de 0 a 10 y sirve para compararte contigo.'};
  montarSimulacro(caja, o, lista, () => lista, {clave: x.id, R, url: `#/examenes?op=${enl(o)}&e=${x.id}`, oficial: como && x.n === (o === 'a2' ? 100 : 70)});
}

// ---------- Examen de debilidades: uno por semana, con lo que más cae y peor llevas ----------
const claveDebil = (o, k, s = semana(dia())) => `${o}-d${k}-${s}`;
const nDebil = c => c.partes.reduce((a, p) => a + p.n, 0);
const anteriores = (o, k) => Object.keys(d().ex).filter(c => c.startsWith(`${o}-d${k}-2`) && d().ex[c].length).sort();
function debilHTML(o) {
  const fs = deOp(o); if (!fs.length) return '';
  return `<a class="gu xt-d" href="#/examenes?op=${enl(o)}&e=debil"><span><b>Examen de debilidades</b><small>Del tamaño del real, pero solo con los temas que más caen y peor llevas. Cambia cada semana.</small></span><span class="enlace">${PLAN[o].completos.every(c => ultima({clave: claveDebil(o, c.k)})) ? 'Ver el de esta semana' : 'Hacer el de esta semana'}</span></a>`;
}
/** Prepara el de esta semana una sola vez: no cambia aunque contestes preguntas por otro lado. */
async function prepararDebil(o, c) {
  const clave = claveDebil(o, c.k), x = d(), fs = deOp(o), temas = fs.map(f => { const e = estado(f); return {id: f.id, bloque: f.bloque, peso: peso(o, f), n: e.n, acierto: e.acierto ?? 0, leido: e.leido || e.estudiado}; });
  const hecho = x.deb[clave]; if (hecho) { const qs = await preguntasDe(hecho.map(i => i.split('/')[0]), hecho); if (qs.length === nDebil(c)) { const m = new Map(qs.map(q => [q.id, q])); return hecho.map(i => m.get(i)); } }
  const pre = `${o}-d${c.k}-`, usadas = new Set(Object.entries(x.deb).filter(([k]) => k.startsWith(pre)).flatMap(z => z[1])), lista = [];
  for (const p of c.partes) {
    const de = temas.filter(t => p.b.includes(t.bloque)), nt = new Map(fs.map(f => [f.id, f.nt])), r = repartir(de, p.n, id => nt.get(id));
    const por = Map.groupBy(await preguntasDe(r.map(t => t.id)), q => q.tema);
    for (const t of r) { const s = new Set(escoger(por.get(t.id) || [], t.n, {reg: x.q, usadas, sal: clave})); lista.push(...por.get(t.id).filter(q => s.has(q.id))); }
  }
  x.deb[clave] = lista.map(q => q.id);
  for (const k of Object.keys(x.deb).filter(z => z.startsWith(pre)).sort().slice(0, -4)) delete x.deb[k];
  guardar(); return lista;
}
async function debil(v, o) {
  const cs = PLAN[o].completos, c = cs.find(z => d().enc?.k === claveDebil(o, z.k)) || cs.find(z => !ultima({clave: claveDebil(o, z.k)})) || cs[0];
  await unDebil(v, o, c);
}
async function unDebil(v, o, c) {
  const cs = PLAN[o].completos, clave = claveDebil(o, c.k), u = `#/examenes?op=${enl(o)}&e=debil`, n = nDebil(c), datos = deOp(o).some(f => estado(f).n >= 5);
  v.innerHTML = `<nav class="migas" aria-label="Estás en"><a href="#/examenes?op=${enl(o)}">Exámenes de ${OPS[o].n}</a> / <span>Examen de debilidades</span></nav><header class="cab"><h1>Examen de debilidades</h1><p class="lead">${n} preguntas${c.k ? ` de ${c.t}` : ''}, como el real, solo de los temas que más caen y peor llevas. El lunes habrá otro distinto.</p></header>
    ${cs.length > 1 ? `<div class="chips" role="group" aria-label="Examen">${cs.map(z => `<button type="button" class="chip" data-k="${z.k}" aria-pressed="${z === c}">${z.t}</button>`).join('')}</div>` : ''}
    <div class="caja-test"><p role="status">Eligiendo las preguntas…</p></div><section class="bloque" data-de hidden></section>`;
  v.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => unDebil(v, o, cs.find(z => z.k === b.dataset.k)); });
  const caja = $('.caja-test', v), lista = await prepararDebil(o, c); if (!caja.isConnected) return;
  if (lista.length < n) { caja.innerHTML = '<div class="lx-vacio"><p>Aún no hay preguntas suficientes para montarlo.</p></div>'; return; }
  const of = REGLAS[o], R = {...(of || {max: 10, aviso: 'La nota va de 0 a 10.'}), resta: RESTA[o], n, min: c.min, aviso: 'Es más difícil que uno normal porque evita lo que ya dominas. Compáralo solo con tus otros exámenes de debilidades.', regla: of?.regla || `${n} preguntas en ${c.min} minutos. Cada fallo resta ${TEXTO[o]} y en blanco no resta.`};
  const g = Map.groupBy(lista, q => q.tema), fs = new Map(deOp(o).map(f => [f.id, f])), ant = anteriores(o, c.k).filter(k => k !== clave).slice(-6), s = $('[data-de]', v);
  s.innerHTML = `<h2>De qué va el de esta semana</h2><p>${datos ? 'Manda lo que suele caer y tu acierto reciente. Los temas con menos de cinco respuestas cuentan como flojos.' : 'Todavía tengo pocas respuestas tuyas, así que este se guía por lo que más cae.'} Dentro de cada tema van antes las que fallaste y las que no has visto.</p><ol class="xt-de">${[...g].sort((a, b) => b[1].length - a[1].length).map(([id, l]) => { const f = fs.get(id), e = estado(f); return `<li><a href="#/tema?id=${enl(id)}">${f.n}. ${esc(f.titulo)}</a><span>${e.n >= 5 ? `${Math.round(e.acierto * 100)} % de acierto` : 'Sin datos'}</span><b>${l.length}</b></li>`; }).join('')}</ol>${ant.length ? `<h3>Semanas anteriores</h3><ul class="historial">${ant.map(k => { const z = d().ex[k].at(-1); return `<li><span>Semana ${Number(k.slice(-2))} de ${k.slice(-8, -4)}</span><b>${fmt(z.nota, 1)} de ${z.max}</b><span>${z.ac} aciertos y ${z.fa} fallos</span></li>`; }).join('')}</ul>` : ''}`;
  // Durante el examen no se enseña de qué tema es cada cosa.
  const ver = () => { if (caja.isConnected) s.hidden = !$('.sm-ini', caja); };
  new MutationObserver(ver).observe(caja, {childList: true});
  montarSimulacro(caja, o, lista, () => lista, {clave, R, url: u, oficial: false}); ver();
}

async function uno(v, o, fs, ex) {
  const f = ex.tema && fs.find(z => z.id === ex.tema), sub = ex.tipo === 'completo' ? (o === 'ing' ? `${ex.t}, examen completo` : o === 'ita' || CIFRAS[o]?.frec ? 'Examen mezclado: preguntas oficiales y propias de todos los temas' : 'Examen completo') : ex.tipo === 'bloque' ? esc(bloque(o, ex.b)) : `Tema ${f.n}. ${esc(f.titulo)}`;
  v.innerHTML = `<nav class="migas" aria-label="Estás en"><a href="#/examenes?op=${enl(o)}">Exámenes de ${OPS[o].n}</a> / <span>Examen ${ex.i}</span></nav><header class="cab"><h1>Examen ${ex.i}</h1><p class="lead">${sub}</p></header><div class="caja-test"><p role="status">Preparando el examen…</p></div>`;
  const caja = $('.caja-test', v), bs = ex.partes?.flatMap(p => p.b), ts = f ? [f] : fs.filter(z => bs.includes(z.bloque));
  const banco = await preguntasDe(ts.map(z => z.id)), por = {}; for (const q of banco) (por[q.tema] ??= []).push(q.id);
  const mapa = new Map(banco.map(q => [q.id, q])), lista = idsDeExamen(ex, fs, z => por[z.id] || []).map(i => mapa.get(i));
  if (!caja.isConnected) return;
  const oficial = ex.tipo === 'completo' && REGLAS[o];
  const R = {...(oficial || {max: 10, aviso: ex.tipo === 'completo' ? 'La nota va de 0 a 10. El corte lo fija cada convocatoria, así que aquí no lo damos.' : 'La nota va de 0 a 10 y sirve para compararte contigo.'}), resta: RESTA[o], n: ex.n, min: ex.min, regla: oficial?.regla || `${ex.n} preguntas en ${ex.min} minutos. Cada fallo resta ${TEXTO[o]} y en blanco no resta.`};
  montarSimulacro(caja, o, lista, () => lista, {clave: ex.clave, R, url: url(ex), oficial: !!oficial});
}
