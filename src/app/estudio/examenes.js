// Exámenes de tamaño fijo: completos, por bloque y por tema, con la última nota de cada uno.
import {enl} from '../enlace.js';
import {$, esc, fmt} from '../ui.js';
import {OPS, deOp, preguntasDe} from './temas.js';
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
  cat.completos = cat.completos.filter(c => c.l.length); cat.bloques = cat.bloques.filter(b => b.l.length);
  const P = PLAN[o], hechos = d().ex, enc = d().enc;
  const fila = (t, l) => {
    const h = l.filter(ultima).length, s = siguienteDe(l, hechos), u = l.map(ultima).filter(Boolean), media = u.length ? u.reduce((a, x) => a + x.nota / x.max * 10, 0) / u.length : 0;
    return `<li class="xt-f"><div><b>${t}</b><small>${l.length === 1 ? 'Un examen' : `${l.length} exámenes`}. ${h ? `${h === l.length ? (h === 1 ? 'Hecho' : 'Todos hechos') : `${h} ${h === 1 ? 'hecho' : 'hechos'}`}, nota media ${fmt(media, 1)}` : 'Sin empezar'}</small></div>
      <a class="btn btn-sec" href="${url(s)}">${h === l.length ? 'Repetir' : l.length > 1 ? `Hacer el ${s.i}` : 'Empezar'}<span class="sr">: ${t}</span></a></li>`;
  };
  const todos = cat.completos.flatMap(c => c.l), listos = todos.filter(ultima).length;
  v.innerHTML = `${banda(o, `Exámenes de ${OPS[o].n}`, `<p>Siempre con el mismo número de preguntas y sin repetir ninguna dentro de cada grupo. Así puedes comparar tus notas.</p>${todos.length ? `<p><b>${todos.length} completos</b>${cat.bloques.length ? `, <b>${cat.bloques.reduce((a, b) => a + b.l.length, 0)} por bloque</b>` : ''} y <b>${cat.temas.reduce((a, b) => a + b.l.length, 0)} por tema</b>.${listos ? ` Llevas ${listos} ${listos === 1 ? 'completo' : 'completos'}.` : ''}</p>` : ''}`)}
    <div class="xt-op"><div class="chips" role="group" aria-label="Oposición">${Object.values(OPS).map(x => `<a class="chip" href="#/examenes?op=${enl(x.id)}" aria-current="${x.id === o}">${x.n}</a>`).join('')}</div></div>
    ${enc ? `<p class="xt-enc"><span><b>Tienes un examen a medias.</b> El tiempo sigue corriendo.</span><a class="btn btn-main" href="${esc(enc.url)}">Seguir</a></p>` : ''}
    ${cat.completos.map(c => `<section class="bloque xt-c"><header><h2>${c.k ? `${c.t} completo` : 'Examen completo'}</h2><p>${c.l[0].n} preguntas en ${c.l[0].min} minutos. Cada fallo resta ${TEXTO[o]}.</p></header>
      <ol class="xt-g">${c.l.map(x => { const u = ultima(x); return `<li><a href="${url(x)}"${u ? ' class="hecho"' : ''}><b>Examen ${x.i}</b><span>${marca(x)}</span>${u ? `<i class="pb" aria-hidden="true"><i style="width:${Math.max(2, u.nota / u.max * 100)}%"></i></i>` : ''}</a></li>`; }).join('')}</ol></section>`).join('')}
    ${cat.bloques.length ? `<section class="bloque"><h2>Por bloque, ${P.bloque} preguntas</h2><p>Unos ${cat.bloques[0].l[0].min} minutos cada uno, al mismo ritmo que el examen.</p><ul class="xt-l">${cat.bloques.map(b => fila(esc(bloque(o, b.b)), b.l)).join('')}</ul></section>` : ''}
    ${!cat.temas.length ? '<div class="lx-vacio"><p>Aún no hay preguntas suficientes para montar exámenes.</p></div>' : `<section class="bloque"><h2>Por tema, ${P.tema} preguntas</h2><p>Para comprobar un tema recién estudiado. Son ${cat.temas[0].l[0].min} minutos.</p>
      ${PROGRAMAS[o].map(b => `<details class="xt-b"><summary>${esc(bloque(o, b.id))}<small>${cat.temas.filter(x => x.f.bloque === b.id).length} temas</small></summary><ul class="xt-l">${cat.temas.filter(x => x.f.bloque === b.id).map(x => fila(`${x.f.n}. ${esc(x.f.titulo)}`, x.l)).join('')}</ul></details>`).join('')}</section>`}`;
}

async function uno(v, o, fs, ex) {
  const f = ex.tema && fs.find(z => z.id === ex.tema), sub = ex.tipo === 'completo' ? (o === 'ing' ? `${ex.t}, examen completo` : 'Examen completo') : ex.tipo === 'bloque' ? esc(bloque(o, ex.b)) : `Tema ${f.n}. ${esc(f.titulo)}`;
  v.innerHTML = `<nav class="migas" aria-label="Estás en"><a href="#/examenes?op=${enl(o)}">Exámenes de ${OPS[o].n}</a> / <span>Examen ${ex.i}</span></nav><header class="cab"><h1>Examen ${ex.i}</h1><p class="lead">${sub}</p></header><div class="caja-test"><p role="status">Preparando el examen…</p></div>`;
  const caja = $('.caja-test', v), bs = ex.partes?.flatMap(p => p.b), ts = f ? [f] : fs.filter(z => bs.includes(z.bloque));
  const banco = await preguntasDe(ts.map(z => z.id)), por = {}; for (const q of banco) (por[q.tema] ??= []).push(q.id);
  const mapa = new Map(banco.map(q => [q.id, q])), lista = idsDeExamen(ex, fs, z => por[z.id] || []).map(i => mapa.get(i));
  if (!caja.isConnected) return;
  const oficial = ex.tipo === 'completo' && REGLAS[o];
  const R = {...(oficial || {max: 10, aviso: ex.tipo === 'completo' ? 'La nota va de 0 a 10. El corte lo fija cada convocatoria, así que aquí no lo damos.' : 'La nota va de 0 a 10 y sirve para compararte contigo.'}), resta: RESTA[o], n: ex.n, min: ex.min, regla: oficial?.regla || `${ex.n} preguntas en ${ex.min} minutos. Cada fallo resta ${TEXTO[o]} y en blanco no resta.`};
  montarSimulacro(caja, o, lista, () => lista, {clave: ex.clave, R, url: url(ex), oficial: !!oficial});
}
