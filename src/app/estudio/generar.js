// Preguntas de test nuevas a partir de los datos de cada tema (ver tools/contenido/hechos.mjs). Cálculo puro, sin pantalla.
// Cada grupo es {s, a, c, d, f}: sección, ancla, nombre del concepto, qué se dice de él y filas [concepto, explicación].
const plano = t => t.replace(/<[^>]+>/g, ' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palabras = t => new Set(plano(t).match(/[a-z0-9$\\]{4,}/g) || []);
/** Dos explicaciones que comparten casi todas las palabras podrían valer las dos: no se ofrecen juntas. */
export function parecidas(a, b) {
  const x = palabras(a), y = palabras(b); if (!x.size || !y.size) return false;
  const n = [...x].filter(p => y.has(p)).length; return n / Math.min(x.size, y.size) > .6;
}
const minus = t => /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
const FORMAS = [
  [/^(qué es|significa|significado|definición|término formal|qué significa|qué quiere decir|en qué consiste|consiste en|cómo es|qué son|en una frase|en palabras)/i, x => `¿Cómo se define ${x}?`],
  [/^(qué hace|función|hace$|papel|qué consigue|qué aporta|aporta|devuelve|calcula|efecto)/i, x => `¿Qué hace o qué aporta ${x}?`],
  [/^(para qué|uso|sirve|buena para|va bien|ideal|encaja|útil|úsal|funciona bien)/i, x => `¿Para qué o en qué caso se usa ${x}?`],
  [/^(cuándo|se da cuando)/i, x => `¿Cuándo corresponde ${x}?`],
  [/^(ejemplos?|modelos|tipos|clases)\b/i, x => `¿Qué ejemplos corresponden a ${x}?`],
  [/^(en contra|inconveniente|pega|límite|limitación|punto débil|riesgo|peligro|mala para|desventaja)/i, x => `¿Qué inconveniente o límite tiene ${x}?`],
  [/^(a favor|ventaja|punto fuerte|fuerte en)/i, x => `¿Qué ventaja tiene ${x}?`],
  [/^(plazo|duración|máximo)/i, x => `¿Qué plazo o duración corresponde a ${x}?`],
  [/^(norma|estándar)/i, x => `¿Qué norma corresponde a ${x}?`]
];
const directa = (g, x) => g.c === 'def' ? `¿Qué es <b>${x}</b>?` : g.c === 'dif' ? `¿Qué diferencia hay entre <b>${x}</b>?` : (FORMAS.find(f => f[0].test(g.d))?.[1] || (y => `¿Qué corresponde a ${y} en «${g.d.replace(/[¿?]/g, '')}»?`))(`<b>${x}</b>`);
const nombre = g => g.c === 'def' ? 'concepto' : g.c === 'dif' ? 'pareja de conceptos' : minus(g.c);

/** Una pregunta nueva de un grupo. `r` es la fuente de azar. La correcta va siempre la primera; quien la pinta baraja. */
export function deGrupo(g, r = Math.random) {
  const al = n => Math.floor(r() * n), mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = al(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const [x, y] = g.f[al(g.f.length)], otros = [];
  for (const z of mezcla(g.f.filter(z => z[0] !== x))) if (otros.length < 3 && ![[x, y], ...otros].some(w => parecidas(w[1], z[1]))) otros.push(z);
  if (otros.length < 3) return null;
  const forma = g.c === 'dif' ? 0 : [0, 0, 1, 1, 2, 3][al(6)], donde = g.s, s = `<p><b>${x}</b>: ${y}</p>`;
  if (forma === 0) return {k: `d|${x}`, donde, q: `<p>${directa(g, x)}</p>`, o: [y, ...otros.map(z => z[1])], x: ['', ...otros.map(z => `Eso corresponde a ${z[0]}.`)], s};
  if (forma === 1) return {k: `i|${x}`, donde, q: `<p>«${y}». ¿A qué ${nombre(g)} se refiere${g.d ? ` (${minus(g.d.replace(/[¿?]/g, ''))})` : ''}?</p>`, o: [x, ...otros.map(z => z[0])], x: ['', ...otros.map(z => `De ${z[0]} se dice: ${z[1]}`)], s};
  const par = (a, b) => `<b>${a}</b>: ${b}`;
  // Parejas: en una solo la correcta está bien emparejada; en la otra, solo la correcta está mal.
  if (forma === 2) { const l = [otros[1], otros[2], otros[0]]; return {k: `p|${x}`, donde, q: `<p>¿Qué pareja es <b>correcta</b>?${g.d ? ` <small>${g.c}: ${minus(g.d.replace(/[¿?]/g, ''))}</small>` : ''}</p>`, o: [par(x, y), ...otros.map((z, i) => par(z[0], l[i][1]))], x: ['', ...otros.map(z => `Lo correcto es ${z[0]}: ${z[1]}`)], s}; }
  // La explicación cambiada sale de otra fila que no está a la vista: si se repitiera, delataría la respuesta.
  const fuera = mezcla(g.f.filter(z => z[0] !== x && !otros.includes(z) && !parecidas(z[1], y)))[0]; if (!fuera) return null;
  return {k: `n|${x}`, donde, q: `<p>¿Qué pareja es <b>incorrecta</b>?${g.d ? ` <small>${g.c}: ${minus(g.d.replace(/[¿?]/g, ''))}</small>` : ''}</p>`, o: [par(x, fuera[1]), par(otros[0][0], otros[0][1]), par(otros[1][0], otros[1][1]), par(otros[2][0], otros[2][1])], x: ['', '', '', ''], s: `<p>Lo correcto es <b>${x}</b>: ${y}</p>`};
}
/** Pregunta nueva de un tema ya cargado. `vistas` evita repetir las últimas. */
export function deTema(t, vistas = [], r = Math.random) {
  const gs = t.hechos || [], peso = gs.map(g => g.f.length), tot = peso.reduce((a, b) => a + b, 0); if (!tot) return null;
  for (let i = 0; i < 40; i++) {
    let n = r() * tot, j = 0; while ((n -= peso[j]) > 0 && j < gs.length - 1) j++;
    const g = gs[j], q = deGrupo(g, r); if (!q) continue;
    const id = `${t.id}|${j}|${q.k}`; if (vistas.includes(id) && i < 30) continue;
    return {...q, id, a: g.a, tema: t.id, pr: 'generada', ref: '', d: 1};
  }
  return null;
}
/** Preguntas distintas que puede dar un tema, sin contar los cambios de distractores. */
export const cuantas = t => (t.hechos || []).reduce((a, g) => a + g.f.length * (g.c === 'dif' ? 1 : 4), 0);
