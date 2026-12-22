// Portada de A2 AGE. La pieza central es «el edificio»: cuatro columnas, una por bloque, y un sillar por tema.
// Se levanta con el progreso real, así que con el navegador vacío se ve la obra sin empezar.
import {esc, fmt} from '../ui.js';
import {deOp, ficha} from './temas.js';
import {d, estado, pendientes, fallos, planificar, opDe} from './datos.js';
import {REGLAS} from './practica.js';
import {oficiales, corto, contar, resumen, situ, sello, tira, detalle, barra, paso, SITU, ICO, PASO_ICO} from './piezas.js';

const BOE = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24839';

function edificio(bs) {
  const AN = 62, ALTO = 252, SUELO = 330, xs = [70, 178, 286, 394];
  const col = (b, i) => {
    const x = xs[i], paso = ALTO / b.temas.length;
    return `<a href="#/estudio?op=a2&b=${b.id}" aria-label="Bloque ${b.id}, ${esc(b.titulo)}: ${resumen(contar(b.temas))}"><rect class="ed-zona" x="${x - 14}" y="58" width="${AN + 28}" height="318"/>
      ${b.temas.map((t, k) => `<rect class="ed-s s-${situ(t)}" x="${x}" y="${(SUELO - (k + 1) * paso + 1).toFixed(1)}" width="${AN}" height="${(paso - 2.4).toFixed(1)}" rx="2"><title>${t.n}. ${esc(corto(t))}. ${SITU[situ(t)][0]}</title></rect>`).join('')}
      <rect class="ed-cap" x="${x - 7}" y="${SUELO - ALTO - 9}" width="${AN + 14}" height="8" rx="1"/>
      <text class="ed-rot" x="${x + AN / 2}" y="370" text-anchor="middle">${b.id}</text></a>`;
  };
  return `<svg class="edificio" viewBox="0 0 526 380" role="group" aria-label="Tu avance en los cuatro bloques"><path class="ed-techo" d="M40 60L263 6L486 60Z"/><path class="ed-base" d="M44 333H482M30 340H496"/>${bs.map(col).join('')}</svg>`;
}

// Qué enseña la cabecera: lo que dejaste a medias o el primer tema disponible.
function retomar(bs) {
  const x = d(), tit = f => `<b>${esc(f.titulo)}</b>`, blo = f => `Tema ${f.n} del bloque ${f.bloque}`;
  const con = bs.flatMap(b => b.temas).filter(t => t.f), ult = opDe(x.ult.id || '') === 'a2' ? ficha(x.ult.id) : null;
  if (ult && !estado(ult).dominado) {
    const p = x.t[ult.id]?.pos?.p, e = estado(ult), leyendo = !e.leido && p > 3;
    return `<p class="rt-que">Lo dejaste aquí</p><p class="rt-t">${tit(ult)}</p><p class="rt-d">${blo(ult)}. ${leyendo ? `Has leído el ${p} %.` : e.practicado ? `Llevas un ${Math.round(e.acierto * 100)} % de acierto reciente.` : e.leido ? 'Ya lo has leído. Falta comprobar qué ha quedado.' : 'Apenas lo has empezado.'}</p>
      ${leyendo ? barra(p, 'Lectura del tema') : ''}<div class="cta"><a class="btn btn-main" href="#/tema?id=${ult.id}${e.leido ? '&v=test' : ''}">${e.leido ? 'Hacer su test' : 'Seguir leyendo'}</a><a class="btn btn-claro" href="#/estudio?op=a2">Ver el temario</a></div>`;
  }
  const sig = con.find(t => situ(t) !== 'dominado')?.f;
  if (!sig) return '';
  return `<p class="rt-que">${con.some(t => situ(t) !== 'pendiente') ? 'Lo siguiente' : 'Empieza por aquí'}</p><p class="rt-t">${tit(sig)}</p><p class="rt-d">${blo(sig)}. Se lee en ${sig.min} minutos y tiene ${sig.nt} preguntas.</p>
    <div class="cta"><a class="btn btn-main" href="#/tema?id=${sig.id}">Empezar el tema</a><a class="btn btn-claro" href="#/estudio?op=a2">Ver el temario</a></div>`;
}

function siguientes() {
  const fs = deOp('a2'), x = d(), hay = Object.keys(x.q).some(k => k.startsWith('a2-')) || Object.keys(x.t).some(k => k.startsWith('a2-'));
  const plan = planificar({fichas: fs, minutos: x.cfg.min || 60, examen: x.cfg['ex-a2']});
  if (!plan.length) return '<p>No hay nada pendiente ahora mismo.</p>';
  return `<ol class="sig">${plan.slice(0, 4).map(s => { const p = paso(s, 'a2'); return `<li><a href="${p.url}"><span class="sig-i">${ICO[PASO_ICO[s.tipo]]}</span><span><b>${esc(p.t)}</b><small>${esc(s.por[0].toUpperCase() + s.por.slice(1))}</small></span><span class="sig-m">${s.min} min</span></a></li>`; }).join('')}</ol>
    <p class="nota-graf">${hay ? 'Sale de tus tarjetas, tus fallos y lo que has dejado a medias.' : 'Aún no has respondido nada de A2. En cuanto lo hagas, este orden cambiará según lo que falles y lo que toque repasar.'} <a href="#/hoy?op=a2">Cambiar el tiempo o la fecha del examen</a></p>`;
}

function accesos() {
  const fs = deOp('a2'), x = d(), fl = pendientes('f', 'a2-').length, fa = fallos('a2-').length, nq = fs.reduce((s, f) => s + f.nt, 0), nf = fs.reduce((s, f) => s + f.nf, 0), ns = fs.reduce((s, f) => s + (f.ns || 0), 0);
  const ss = x.sims.filter(s => s.op === 'a2'), u = ss.at(-1), R = REGLAS.a2, n = Math.min(R.n, nq), pts = ss.slice(-8);
  return `<div class="acc">
    <a class="acc-sim" href="#/simulacro-guiado?op=a2"><span class="acc-i">${ICO.crono}</span><b>Simulacro</b><span>${n} preguntas en ${Math.round(R.min * n / R.n)} minutos. Cada fallo resta un tercio.</span>
      ${u ? `<span class="acc-n"><strong>${fmt(u.nota, 1)}</strong> de ${R.max} en el último</span>${pts.length > 1 ? `<svg class="mini" viewBox="0 0 160 44" role="img" aria-label="Tus últimas notas: ${pts.map(s => fmt(s.nota, 1)).join(', ')}"><path class="mini-c" d="M0 22H160"/><path d="M${pts.map((s, i) => `${4 + i * 152 / (pts.length - 1)} ${41 - s.nota / R.max * 38}`).join('L')}"/></svg>` : ''}` : '<span class="acc-n">Aún no has hecho ninguno</span>'}</a>
    <a href="#/test?op=a2${fa ? '&f=fallos' : ''}"><span class="acc-i">${ICO.test}</span><b>${fa ? 'Repasar fallos' : 'Preguntas'}</b><span>${fa ? `${fa} sin recuperar` : `${nq} con cada opción explicada`}</span></a>
    <a href="#/flash?op=a2"><span class="acc-i">${ICO.tarjetas}</span><b>Tarjetas</b><span>${fl ? `${fl} tocan hoy` : `${nf} para memorizar`}</span></a>
    <a href="#/supuestos?op=a2"><span class="acc-i">${ICO.supuesto}</span><b>Supuestos</b><span>${ns ? `${ns} para redactar` : 'Todavía en preparación'}</span></a>
    <a href="#/avance?op=a2"><span class="acc-i">${ICO.avance}</span><b>Mi avance</b><span>Estado de cada tema</span></a></div>`;
}

// El bloque en el que estás ocupa más sitio y enseña sus temas; los otros tres se resumen.
function bloques(bs) {
  const x = d(), u = ficha(x.ult.id), act = opDe(x.ult.id || '') === 'a2' && u ? u.bloque : null;
  const gana = bs.find(b => b.id === act) || bs.find(b => b.temas.some(t => t.f && situ(t) !== 'dominado')) || bs[0];
  const orden = {repaso: 0, iniciado: 1, pendiente: 2, dominado: 3, sin: 4};
  const lista = [...gana.temas].filter(t => t.f).sort((a, b) => orden[situ(a)] - orden[situ(b)] || a.n - b.n).slice(0, 5);
  const cab = b => `<span class="bq-ico">${ICO[b.id]}</span><span class="bq-t"><b>Bloque ${b.id}</b><span>${esc(b.titulo)}</span></span>`;
  return `<div class="bqs"><article class="bq bq-g bq-${b(gana)}"><a class="bq-c" href="#/estudio?op=a2&b=${gana.id}">${cab(gana)}</a>${tira(gana.temas)}<p class="bq-r">${resumen(contar(gana.temas))}</p>
      <ul class="bq-l">${lista.map(t => `<li><a href="#/tema?id=${t.id}"><span class="op-n">${t.n}</span><span><b>${esc(corto(t))}</b><small>${detalle(t)}</small></span>${sello(situ(t))}</a></li>`).join('')}</ul><a class="enlace" href="#/estudio?op=a2&b=${gana.id}">Ver los ${gana.temas.length} temas del bloque</a></article>
    ${bs.filter(z => z !== gana).map(z => `<a class="bq bq-${b(z)}" href="#/estudio?op=a2&b=${z.id}"><span class="bq-c">${cab(z)}</span>${tira(z.temas)}<span class="bq-r">${resumen(contar(z.temas))}</span></a>`).join('')}</div>`;
  function b(z) { return z.id.toLowerCase(); }
}

const examen = () => { const R = REGLAS.a2; return `<div class="exa">
    <article><header><h3>Primer ejercicio</h3><p>Test de los cuatro bloques</p></header>
      <div class="exa-t" style="--w:${R.min / 180 * 100}%"><i></i><span>${R.min} minutos</span></div>
      <ul><li>Hasta 100 preguntas de cuatro opciones, más 5 de reserva.</li><li>Cada fallo resta un tercio. En blanco no resta.</li><li>Se aprueba con 25 de 50. El mínimo directo no puede bajar del 30 %.</li></ul></article>
    <article><header><h3>Segundo ejercicio</h3><p>Un supuesto práctico, a elegir entre dos</p></header>
      <div class="exa-t" style="--w:100%"><i></i><span>180 minutos</span></div>
      <div class="exa-p" role="img" aria-label="Reparto de los 50 puntos: conocimientos 30, análisis 10, sistemática 5 y expresión escrita 5"><i style="flex:30">30</i><i style="flex:10">10</i><i style="flex:5">5</i><i style="flex:5">5</i></div>
      <p class="exa-l">De izquierda a derecha: conocimientos, análisis, sistemática y expresión escrita.</p>
      <ul><li>Cinco cuestiones por escrito.</li><li>Se aprueba con 25 de 50. El mínimo directo no puede bajar del 35 %.</li></ul></article></div>
    <p class="nota-graf">Vale la ley vigente el día de cada ejercicio. Fuente: <a href="${BOE}" target="_blank" rel="noopener noreferrer">BOE-A-2026-24839</a>, comprobada el 22/12/2026.</p>`; };

export function a2Inicio(v, aviso) {
  const bs = oficiales('a2'), n = contar(bs.flatMap(b => b.temas));
  v.innerHTML = `<section class="a2-cab"><div class="a2-txt"><h1>Gestión de Sistemas e Informática</h1><p class="a2-lead">Cuerpo A2 de la Administración General del Estado</p><div class="rt">${retomar(bs)}</div></div>
      <figure class="a2-ed">${edificio(bs)}<figcaption><span class="ley s-dominado">Dominado</span><span class="ley s-repaso">Necesita repaso</span><span class="ley s-iniciado">Iniciado</span><span class="ley s-pendiente">Pendiente</span>${n.sin ? '<span class="ley s-sin">En preparación</span>' : ''}</figcaption></figure></section>
    ${aviso}
    <section class="bloque a2-hoy"><div><h2>Qué hacer ahora</h2>${siguientes()}</div><div><h2>Ir directo a</h2>${accesos()}</div></section>
    <section class="bloque"><h2>Los cuatro bloques</h2>${bloques(bs)}</section>
    <section class="bloque"><h2>Cómo es la oposición</h2>${examen()}</section>`;
}
