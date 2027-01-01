// Lo que enseña la portada: plazos abiertos y resumen del día. Va aparte para que entrar no descargue tests ni ejercicios.
import {enl} from '../enlace.js';
import {esc} from '../ui.js';
import {OPS, ficha} from './temas.js';
import {d, dia, racha, segundosHoy} from './datos.js';
import {siguienteTarea, hoyDe} from './planning.js';
import {barra, min, paso} from './piezas.js';

// ---------- Plazos de solicitud. Cálculo propio a partir del BOE; caducan solos. ----------
const PLAZOS = {
  ita: {hasta: '2026-12-24', t: 'El plazo de solicitud de ITA 2026 acaba en torno al 24 de diciembre', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24731'},
  a2: {hasta: '2026-12-28', t: 'El plazo de solicitud de GSI acaba en torno al 28 de diciembre', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24839'}
};
/** Plazos que siguen abiertos, para enseñarlos con su fecha en la portada. */
export const plazosAbiertos = (hoy = dia()) => Object.entries(PLAZOS).filter(([, p]) => hoy <= p.hasta).map(([op, p]) => ({op, ...p}));
export const avisoPlazo = (o, hoy = dia()) => (o ? [o] : Object.keys(PLAZOS)).filter(k => PLAZOS[k] && hoy <= PLAZOS[k].hasta).map(k => `<p class="aviso"><b>${PLAZOS[k].t}.</b> Son 20 días hábiles contados por nosotros desde la publicación. Confirma la fecha en la sede antes de fiarte. <a href="${PLAZOS[k].url}" target="_blank" rel="noopener noreferrer">Convocatoria en el BOE</a></p>`).join('');

// ---------- Resumen de la portada ----------
export function resumenInicio() {
  const h = new Date().getHours(), hoy = segundosHoy(), u = ficha(d().ult.id), r = racha(), o = u ? u.op : null, meta = (OPS[o] && hoyDe(o).min) || 60;
  const plan = o && OPS[o] ? siguienteTarea(o) : null, act = d().dias[dia()] || {}, q = Object.values(act).reduce((a, x) => a + (x.q || 0), 0);
  return `<section class="hoy" aria-label="Tu día"><div><h2>${h < 6 || h >= 21 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes'}</h2>
    ${u ? `<p>Lo último que abriste fue <b>${esc(u.titulo)}</b>, de ${OPS[u.op]?.n || 'Fundamentos'}.</p><div class="cta"><a class="btn btn-main" href="#/tema?id=${enl(u.id)}">Seguir estudiando</a><a class="btn btn-sec" href="#/hoy?op=${enl(o in OPS ? o : 'a2')}">Mi planning de hoy</a></div>` : `<p>Elige una oposición y abre su primer tema. A partir de ahí, aquí verás por dónde vas.</p><div class="cta"><a class="btn btn-sec" href="#/hoy">Crear mi planning</a></div>`}</div>
    <div class="hoy-dat"><p><b>${min(hoy)}</b> de ${meta} min de hoy</p>${barra(Math.min(100, Math.round(hoy / 60 / meta * 100)), 'Objetivo diario')}<p>${q ? `${q} preguntas contestadas hoy. ` : ''}${r > 1 ? `Llevas ${r} días seguidos.` : ''}${plan ? ` Siguiente paso: ${paso({...plan, titulo: plan.id && ficha(plan.id).titulo}, o).t.replace(/^./, c => c.toLowerCase())}.` : ''}</p></div></section>`;
}
