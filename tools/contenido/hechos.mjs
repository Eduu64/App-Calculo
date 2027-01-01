// Saca de cada tema los datos con los que se generan preguntas: tablas «concepto | explicación», diferencias y definiciones.
// Cada grupo es {s: sección, a: ancla, c: cabecera del concepto, d: cabecera de la explicación, f: [[concepto, explicación]]}.
export const llano = h => h.replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const norma = t => llano(t).toLowerCase().replace(/[.;:,]+$/, '');
const celdas = (f, t) => [...f.matchAll(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'g'))].map(x => x[1].trim());
// Columnas que no describen el concepto de su fila: listas en paralelo, comparaciones por aspectos o plantillas.
const NO_C = /^(crear$|no volátil|aspecto|creacionales|del consejo|presidente|corresponde|servicios \(art|conviene|antes y|en el |eje$|rasgo|mal$|duda|se valora|quiero|necesito|necesidad|para…|debe motivarse|mecánica|dato|cuestión|pregunta|viabilidad|pestaña|regla|paso de|qué se revisa|dónde se|añadido|línea$|acción$|recurso$|uso$|según|síntoma|problema|criterio|meta$|gestión de|orientadas|parámetro|destinatario|magnitud|en general|fuente|momento|edad|disponibilidad|quién)/i, NO_D = /^(dato|detalle|nota$|pista|clave$|lectura|diferencia|motivo$|lo más|el otro|un extremo|lo que|imagen|producto|estado$|clase$|artículos|código|sale$|coste|quién la hace|en persona|m:n)/i;
const NO = /^(paso|n\.?º|nº|#|orden|fecha|año|minutos?|resultado|ejemplo|total|comprobación|error(es)?|dato|caso|valor|i|n|k|x)$/i, VAGO = /^(sí|no|depende|igual|—|-|–|ninguno|ninguna|nada|variable)\b.{0,12}$/i;
const vale = (t, min, max) => { const l = llano(t); return l.length >= min && l.length <= max && !/<svg|<img|<ul|<ol|<pre/.test(t); };

export function tablas(h) {
  return [...h.matchAll(/<table[\s\S]*?<\/table>/g)].map(m => { const filas = [...m[0].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(x => x[1]); return {cab: celdas(filas[0], 'th'), fil: filas.slice(1).map(f => celdas(f, 'td'))}; });
}
/** Grupo válido: sin conceptos ni explicaciones repetidos (dos respuestas buenas) y con cuatro filas como mínimo. */
export function grupo(s, a, c, d, f) {
  f = f.filter(([x, y]) => vale(x, 2, 60) && vale(y, 8, 170) && !VAGO.test(llano(y)));
  const n = (i, v) => f.filter(z => norma(z[i]) === norma(v)).length;
  f = f.filter(z => n(0, z[0]) === 1 && n(1, z[1]) === 1 && !norma(z[1]).includes(norma(z[0])));
  return f.length >= 4 ? {s, a, c, d, f} : null;
}
export function hechosDe(t) {
  const out = [];
  for (const x of t.desarrollo) for (const {cab, fil} of tablas(x.h)) {
    if (cab.length < 2 || !llano(cab[0]) || NO.test(llano(cab[0])) || NO_C.test(llano(cab[0]))) continue;
    for (let j = 1; j < cab.length; j++) {
      if (!llano(cab[j]) || NO.test(llano(cab[j])) || NO_D.test(llano(cab[j]))) continue;
      const g = grupo(llano(x.t), x.a, llano(cab[0]), llano(cab[j]), fil.map(f => [f[0] || '', f[j] || ''])); if (g) out.push(g);
    }
  }
  for (const {cab, fil} of tablas(t.confusiones || '')) if (cab.length === 3) { const g = grupo('Conceptos que se confunden', 'confusiones', 'dif', '', fil.filter(f => llano(f[2] || '').length >= 24).map(f => [`${f[0]} ${/^h?i(?!e)/i.test(llano(f[1] || '')) ? 'e' : 'y'} ${f[1]}`, f[2]])); if (g) out.push(g); }
  const def = t.tarjetas.map(c => [llano(c.p).match(/^¿Qué (?:es|son) ([^?]+)\?$/)?.[1], c.r.replace(/^<p>|<\/p>$/g, '')]).filter(x => x[0] && !x[1].includes('<p>'));
  const g = grupo('Definiciones', '', 'def', '', def); if (g) out.push(g);
  return out;
}
