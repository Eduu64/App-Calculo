// Bloques de «Mi avance» y «Qué estudio hoy»: ritmo hasta el examen, seguridad al contestar y constancia.
import {enl} from '../enlace.js';
import {fmt} from '../ui.js';
import {d, dia, estado, racha, confiados} from './datos.js';
import {OPS, deOp} from './temas.js';
import {REGLAS} from './practica.js';
import {PENAL, NIVELES, notaEstimada, umbral, consejo, ritmo, semanas, mejorRacha} from './ritmo.js';

const pl = (n, uno, varios) => `${fmt(n)} ${n === 1 ? uno : varios}`, pc = x => `${Math.round(x * 100)} %`;

export function ritmoHTML(o) {
  const ex = d().cfg['ex-' + o] || '', r = ritmo({est: deOp(o).map(f => d().t[f.id]?.est || null), examen: ex, hoy: dia()}), sem = x => fmt(x, x < 10 ? 1 : 0);
  if (!deOp(o).length) return '';
  const poner = `<a href="#/hoy?op=${enl(o)}">${ex ? 'Cambiar la fecha' : 'Poner la fecha de mi examen'}</a>`;
  let t, cifras = '';
  if (!r.faltan) t = 'Has marcado todos los temas como estudiados. Desde aquí, repaso y simulacros.';
  else if (!ex) t = `Te ${r.faltan === 1 ? 'queda 1 tema' : `quedan ${r.faltan} temas`} por estudiar. ${r.semanas ? `Al ritmo de las últimas semanas acabarías en unas ${pl(r.semanas, 'semana', 'semanas')}. ` : ''}Con la fecha del examen te diré cuántos necesitas por semana.`;
  else if (r.pasado) t = 'La fecha que pusiste ya ha pasado.';
  else if (r.necesita === null) t = 'El examen es ya: deja los temas nuevos y repasa.';
  else {
    cifras = `<dl class="rt-c"><div><dt>Necesitas</dt><dd>${sem(r.necesita)}<small> temas por semana</small></dd></div><div><dt>Llevas</dt><dd>${sem(r.lleva)}<small> temas por semana</small></dd></div></dl>`;
    t = `${r.llega ? 'Llegas a tiempo.' : r.lleva ? 'A este ritmo no llegas a todo el temario.' : 'Todavía no has marcado ningún tema como estudiado en las últimas semanas.'} Quedan ${pl(r.dias, 'día', 'días')} y ${pl(r.faltan, 'tema', 'temas')}${r.reserva ? `, con los últimos ${r.reserva} días reservados para repasar` : ''}.`;
  }
  return `<section class="bloque"><h2>Ritmo hasta el examen</h2>${cifras}<p>${t} ${poner}</p></section>`;
}

/** Nota aproximada del test con lo practicado hasta ahora. En Ingenieros se da sobre 100, como en sus pruebas. */
export function notaHTML(o) {
  const fs = deOp(o); if (!fs.length) return '';
  const R = REGLAS[o], max = R?.max || 100, r = notaEstimada(fs.map(estado), PENAL[o], max);
  const cab = '<section class="bloque"><h2>Si el examen fuera hoy</h2>';
  if (!r.con) return `${cab}<p>Cuando tengas cinco respuestas en algún tema, aquí verás la nota que sacarías con lo practicado.</p></section>`;
  return `${cab}<dl class="rt-c"><div><dt>Nota estimada</dt><dd>${fmt(r.nota)}<small> de ${max}</small></dd></div><div><dt>Solo con lo practicado</dt><dd>${fmt(r.sobre)}<small> de ${max}</small></dd></div></dl>
    <p>Tienes datos de ${r.con} de ${r.total} temas. Los demás cuentan como preguntas en blanco${R ? `. El simulacro pone el aprobado en ${fmt(R.corte)}` : ''}.</p><p class="nota-graf">Sale de tus últimas respuestas de cada tema, así que repetir preguntas la sube. ${R ? `Para medirte de verdad, haz un <a href="#/simulacro-guiado?op=${enl(o)}">simulacro</a>.` : 'Es una orientación, no una predicción.'}</p></section>`;
}

const QUE = {contesta: 'Te compensa contestar', blanco: 'Mejor en blanco', justo: 'Está muy justo: sigue anotando', pocas: 'Faltan respuestas para decirlo'};
export function seguridadHTML(o) {
  const c = d().conf[o] || {}, R = PENAL[o], mal = confiados(o + '-').length, hay = Object.keys(c).length;
  return `<section class="bloque"><h2>¿Contesto o la dejo en blanco?</h2><p>En ${OPS[o].n} cada fallo resta ${R === 1 / 4 ? 'un cuarto' : 'un tercio'}, así que contestar solo suma si aciertas más del ${pc(umbral(R))} de las veces.</p>
    ${hay ? `<div class="tabla"><table><thead><tr><th>Cómo ibas</th><th>Acierto</th><th>Puntos netos</th><th>Qué te conviene</th></tr></thead><tbody>${Object.entries(NIVELES).map(([k, n]) => { const x = consejo(c[k], R); return `<tr><th scope="row">${n}</th><td>${x.n ? `${pc(x.p)} de ${x.n}` : 'Sin datos'}</td><td>${x.n ? `${x.saldo > 0 ? '+' : ''}${fmt(x.saldo)}` : ''}</td><td>${x.que === 'pocas' ? `${QUE.pocas} (${x.n} de 10)` : QUE[x.que]}</td></tr>`; }).join('')}</tbody></table></div>`
      : `<p>Al hacer un test, di antes de contestar si vas seguro, con dudas o a ciegas. Con diez respuestas de cada tipo sabrás cuándo te compensa arriesgar.</p>`}
    <div class="cta">${mal ? `<a class="btn btn-main" href="#/test?op=${enl(o)}&f=confiados">Repasar ${mal === 1 ? 'el fallo' : `los ${mal} fallos`} en que ibas seguro</a>` : ''}${hay && mal ? '' : `<a class="btn btn-sec" href="#/test?op=${enl(o)}">Hacer un test</a>`}</div></section>`;
}

const carga = z => Object.values(z || {}).reduce((a, o) => a + (o.seg || 0) / 60 + (o.q || 0) + (o.f || 0), 0);
const grado = m => !m ? 0 : m < 10 ? 1 : m < 30 ? 2 : m < 60 ? 3 : 4;
export function constanciaHTML() {
  const x = d().dias, ss = semanas(26), dd = ss.flat().filter(k => k && carga(x[k])), ra = racha(), me = mejorRacha(x), corta = k => k.split('-').reverse().join('/');
  return `<section class="bloque"><h2>Constancia</h2><p><b>${pl(ra, 'día seguido', 'días seguidos')}</b> estudiando. Tu mejor racha es de ${pl(me, 'día', 'días')}. En los últimos seis meses has estudiado ${pl(dd.length, 'día', 'días')}.</p>
    <div class="mapa-d" role="img" aria-label="Días con estudio en los últimos seis meses: ${dd.length}">${ss.map(s => `<span>${s.map(k => k ? `<i class="g${grado(carga(x[k]))}" title="${corta(k)}: ${Math.round(carga(x[k]))}"></i>` : '<i class="gx"></i>').join('')}</span>`).join('')}</div>
    <p class="dias-e mapa-e"><span>${corta(ss[0][0])}</span><span class="mapa-l">Menos ${[0, 1, 2, 3, 4].map(g => `<i class="g${g}"></i>`).join('')} Más</span><span>Hoy</span></p>
    <p class="nota-graf">Suma las tres oposiciones: minutos con temas abiertos más uno por cada pregunta o tarjeta.</p></section>`;
}
/** Cuánto han sumado o restado las preguntas marcadas como dudosas en un simulacro. */
export function dudosasHTML({n, ok, con, sin}) {
  if (!n) return '';
  const dif = con - sin, q = n === 1 ? 'la pregunta dudosa' : `las ${n} dudosas`;
  return `<p class="sm-du"><b>Tus dudas:</b> contestaste ${q} y acertaste ${ok}. ${Math.abs(dif) < .005 ? 'Dejándolas en blanco habrías sacado lo mismo.' : dif > 0 ? `Arriesgar te ha sumado ${fmt(dif, 2)} puntos.` : `Dejándolas en blanco tendrías ${fmt(-dif, 2)} puntos más.`}</p>`;
}
