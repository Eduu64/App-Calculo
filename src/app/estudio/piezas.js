// Piezas que comparten las pantallas de estudio: temas oficiales, situación de cada tema, iconos y barras.
import {enl} from '../enlace.js';
import {esc} from '../ui.js';
import {PROGRAMAS, ficha, idOficial} from './temas.js';
import {estado, situacion} from './datos.js';

export const min = s => s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
export const barra = (v, t) => `<span class="pb" role="img" aria-label="${t}: ${v} %"><i style="width:${v}%"></i></span>`;
/** Lista oficial de temas de una oposición, tengan o no contenido. */
export function oficiales(o) { return PROGRAMAS[o].map(b => ({...b, temas: b.temas.map(t => { const id = idOficial(o, b.id, t.n); return {...t, id, f: ficha(id)}; })})); }
export const corto = t => t.f?.titulo || t.t.split(/(?<=[a-záéíóú0-9)])\. /)[0].replace(/\.$/, '');

/** Las cinco situaciones, en orden de avance. La clave se usa como clase y como filtro. */
export const SITU = {
  pendiente: ['Pendiente', 'pendientes'], iniciado: ['Iniciado', 'iniciados'], repaso: ['Necesita repaso', 'por repasar'],
  dominado: ['Dominado', 'dominados'], sin: ['En preparación', 'en preparación']
};
export const situ = t => t.f ? situacion(t.f) : 'sin';
export const contar = temas => { const n = {pendiente: 0, iniciado: 0, repaso: 0, dominado: 0, sin: 0}; for (const t of temas) n[situ(t)]++; return n; };
/** «2 dominados, 1 por repasar y 7 pendientes», solo con lo que hay. */
export function resumen(n) {
  const l = ['dominado', 'repaso', 'iniciado', 'pendiente', 'sin'].filter(k => n[k]).map(k => `${n[k]} ${n[k] === 1 ? SITU[k][1].replace(/s$/, '') : SITU[k][1]}`);
  return l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0] || '';
}
export const sello = k => `<span class="sello s-${k}">${SITU[k][0]}</span>`;
/** Una casilla por tema, con su situación. Es un dibujo: los enlaces a cada tema están en la lista. */
export const tira = temas => `<span class="tira${temas.length > 20 ? ' tira-l' : ''}" role="img" aria-label="${resumen(contar(temas))}">${temas.map(t => `<i class="s-${situ(t)}" title="${t.n}. ${esc(corto(t))}: ${SITU[situ(t)][0].toLowerCase()}"></i>`).join('')}</span>`;
export const detalle = t => {
  const e = estado(t.f), l = [`${t.f.min} min`, `${t.f.nt} preguntas`];
  if (t.f.ne) l.push(`${t.f.ne} ejercicios`); if (t.f.ns) l.push(`${t.f.ns} supuesto${t.f.ns > 1 ? 's' : ''}`);
  return e.acierto === null ? l.join(', ') : `${e.vistas} de ${t.f.nt} preguntas vistas, ${Math.round(e.acierto * 100)} % de acierto reciente`;
};

const ico = p => `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">${p}</svg>`;
export const ICO = {
  I: ico('<path d="M3 13L16 5L29 13Z"/><path d="M7 13V25M13 13V25M19 13V25M25 13V25M4 26H28"/>'),
  II: ico('<rect x="9" y="9" width="14" height="14" rx="2"/><path d="M13 9V4M19 9V4M13 28V23M19 28V23M9 13H4M9 19H4M28 13H23M28 19H23M14 14H18V18H14Z"/>'),
  III: ico('<rect x="4" y="5" width="24" height="18" rx="2"/><path d="M12 10L8 14L12 18M20 10L24 14L20 18M17.5 9L14.5 19M11 28H21"/>'),
  IV: ico('<circle cx="16" cy="7" r="3"/><circle cx="6" cy="24" r="3"/><circle cx="16" cy="24" r="3"/><circle cx="26" cy="24" r="3"/><path d="M16 10V21M16 15H6V21M16 15H26V21"/>'),
  leer: ico('<path d="M16 8Q10 4 3 6V25Q10 23 16 27Q22 23 29 25V6Q22 4 16 8V27"/>'),
  test: ico('<path d="M5 8H7M5 16H7M5 24H7M12 8H27M12 16H27M12 24H21"/><path d="M22 23L25 26L30 20"/>'),
  tarjetas: ico('<rect x="4" y="10" width="19" height="16" rx="2"/><path d="M9 6H26Q28 6 28 8V21"/>'),
  supuesto: ico('<path d="M7 4H20L26 10V28H7Z"/><path d="M20 4V10H26M11 15H21M11 19H21M11 23H16"/>'),
  crono: ico('<circle cx="16" cy="18" r="10"/><path d="M16 12V18L20 20M12 4H20M16 4V8"/>'),
  avance: ico('<path d="M4 4V28H28M9 22L15 15L19 18L27 8"/>')
};
export const PASO_ICO = {repaso: 'tarjetas', leer: 'leer', clase: 'supuesto', test: 'test', refuerzo: 'test', simulacro: 'crono', supuestos: 'supuesto'};

/** Traduce un paso del plan a texto y enlace. */
export function paso(s, o) {
  const x = {clase: {t: `Clase de supuestos: «${s.titulo}»`, h: 'tema', id: s.id}, repaso: {t: 'Repasar con la mezcla del día', h: 'test', q: '&f=dia'}, simulacro: o === 'ing' ? {t: 'Hacer un examen completo', h: 'examenes'} : {t: 'Hacer un simulacro', h: 'simulacro-guiado'}, supuestos: {t: 'Hacer un examen de supuestos', h: 'supuestos'},
    leer: {t: `Estudiar «${s.titulo}»`, h: 'tema', id: s.id}, test: {t: `Hacer el test de «${s.titulo}»`, h: 'tema', id: s.id, q: '&v=test'}, refuerzo: {t: `Reforzar «${s.titulo}»`, h: 'tema', id: s.id, q: '&v=test'}}[s.tipo];
  return {...x, url: `#/${x.h}?${x.id ? `id=${enl(x.id)}` : `op=${enl(o)}`}${x.q || ''}`};
}
