// Lleva los ejercicios del Laboratorio de cálculo al formato de Entrenar: opciones con la correcta delante y el motivo de cada fallo.
import {generate} from '../generators/index.js';
import {esc} from './ui.js';

// Etiquetas de Entrenar que cubre cada tema del laboratorio, por su índice. Algunos subapartados van a otra.
const TEMA = ['m1', 'm2', 'm3', 'm3', 'm5', 'm5', 'm7', 'm3', 'm4', 'm4', 'm9', 'm10', 'm11', 'm8', 'm14', 'm12', 'm3'], APARTE = {'7:lagrange': 'm6', '7:hessian': 'm6', '12:heat': 'm13', '12:wave': 'm13'};
export const etiqueta = (i, sub) => APARTE[`${i}:${sub}`] || TEMA[i];
export const cubre = t => TEMA.includes(t) || Object.values(APARTE).includes(t);
const pasos = l => `<ol>${l.map(s => `<li>${typeof s === 'string' ? esc(s) : `<b>${esc(s.t)}.</b> ${esc(s.x)}`}</li>`).join('')}</ol>`;
const op = o => o.math ? `$${esc(o.math)}$` : esc(o.text);
/** Ejercicio nuevo de una de las etiquetas pedidas, o null. */
export function deLaboratorio(tags, semilla = crypto.getRandomValues(new Uint32Array(2)).join('-'), nivel = 3) {
  const posibles = TEMA.flatMap((t, i) => tags.includes(t) ? [[i, null]] : []).concat(Object.entries(APARTE).filter(([, t]) => tags.includes(t)).map(([k]) => { const [i, s] = k.split(':'); return [Number(i), s]; }));
  for (let n = 0; n < 6 && posibles.length; n++) {
    const [i, s] = posibles[Math.floor(Math.random() * posibles.length)];
    let e; try { e = generate(`${semilla}-${n}`, nivel, i, s); } catch { continue; }
    const t = etiqueta(i, e.sub); if (!tags.includes(t)) continue;
    const l = [...e.options].sort((a, b) => b.correct - a.correct);
    return {t, gen: true, lab: true, q: `${e.texto ? `<p>${esc(e.texto)}</p>` : ''}<p>$$${esc(e.prompt)}$$</p>`, o: l.map(op), x: l.map(o => esc(o.motivo || '')), s: `${e.idea ? `<p><b>Cómo reconocerlo:</b> ${esc(e.idea)}</p>` : ''}${pasos(e.steps)}`};
  }
  return null;
}
