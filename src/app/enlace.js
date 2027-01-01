// Direcciones de la app. Por dentro GSI se guarda como «a2» (así no se pierde el progreso de nadie); en los enlaces se lee «gsi».
export const enl = x => String(x).replace(/^a2(?=$|-|p-)/, 'gsi');
export const interno = x => String(x).replace(/^gsi(?=$|-|p-)/, 'a2');
/** Reescribe un enlace antiguo con «a2» en su forma nueva. */
export const canonico = h => h.replace(/^#\/a2(?=$|\?)/, '#/gsi').replace(/^#\/ita-ilimitados(?=$|\?)/, '#/ita-generador').replace(/([?&](?:op|id|t|e)=)a2(?=$|&|-|p-)/g, '$1gsi');
const OPOS = ['a2', 'ita', 'ing'];
/** Parámetros de la dirección, ya comprobados: lo que no tiene la forma esperada se descarta. */
export function parametros(qs) {
  const p = Object.fromEntries(new URLSearchParams(qs || ''));
  for (const k of ['op', 'id', 't', 'e']) if (p[k] !== undefined) p[k] = interno(p[k]);
  if (!OPOS.includes(p.op)) delete p.op;
  // Todos los valores son claves cortas, salvo el texto de una búsqueda.
  for (const k in p) if (k !== 'q' && !/^[\p{L}\d_.,:/+ -]{0,80}$/u.test(p[k])) delete p[k];
  for (const k in p) if (p[k] in Object.prototype) delete p[k];
  return p;
}
