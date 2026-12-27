// Apuntes de examen de ITA (resumen y chuleta de cada materia) para enseñarlos dentro de su tema del programa.
import ITA from '../data/ita.json';
import {normal} from '../estudio/codigo.js';
import {temaIta} from '../estudio/temas.js';

/** Apuntes de un tema. Los ocho comunes comparten uno; el de métricas acompaña al de administración de proyectos. */
export const apuntesDe = id => ITA.temas.filter(t => t.n ? temaIta(t.n) === id : id.startsWith('ita-c'));
/** Texto en el que busca el temario, por tema. */
export const textos = () => {
  const m = {};
  for (const t of ITA.temas) if (t.n) { const id = temaIta(t.n); m[id] = `${m[id] || ''} ${normal(`${t.titulo} ${t.teoria} ${t.chuleta}`.replace(/<[^>]+>/g, ' '))}`; }
  return m;
};
