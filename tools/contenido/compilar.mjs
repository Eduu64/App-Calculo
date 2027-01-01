// Compila contenido/<oposición>/*.md a objetos listos para la interfaz y los valida.
// El formato está descrito en docs/FORMATO-CONTENIDO.md.
import {hechosDe} from './hechos.mjs';
import {readFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {Marked} from 'marked';
import katex from 'katex';
import {DIAGRAMAS} from './diagramas.mjs';

const CAJAS = {definicion: 'Definición', importante: 'Importante', formula: 'Fórmula', ejemplo: 'Ejemplo', aviso: 'Atención', error: 'Error habitual', trampa: 'Pregunta trampa', truco: 'Truco de memoria', ley: 'Texto legal', avanzado: 'Para profundizar', sencillo: 'En palabras sencillas', memoriza: 'Para memorizar', examen: 'Consejo de examen'};
const SECCIONES = ['antes', 'sencilla', 'mapa', 'desarrollo', 'confusiones', 'memorizar', 'trampas', 'chuleta', 'tarjetas', 'test', 'ejercicios', 'supuestos', 'fuentes'];
const ESTADOS = ['elaborado', 'revisado', 'verificado'];
export const PROCEDENCIAS = {propia: 'Elaboración propia', oficial: 'Oficial', adaptada: 'Oficial adaptada', academia: 'Academia'};
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

export class Problemas { constructor() { this.l = []; } add(donde, que) { this.l.push(`${donde}: ${que}`); } }

/** Comprueba que toda fórmula compila en KaTeX; devuelve el texto con las fórmulas protegidas de Markdown. */
function proteger(t, donde, P, bolsa) {
  const guarda = s => `\u0001${bolsa.push(s) - 1}\u0002`;
  // El código va primero: un $ dentro de `código` no es una fórmula.
  t = t.replace(/```[\s\S]*?```/g, guarda).replace(/`[^`\n]+`/g, guarda);
  const mate = (tex, display) => {
    try { katex.renderToString(tex, {displayMode: display, throwOnError: true, strict: 'ignore'}); } catch (e) { P.add(donde, `fórmula no válida «${tex.slice(0, 70)}»: ${e.message.slice(0, 90)}`); }
    return guarda({tex: esc(display ? `$$${tex}$$` : `$${tex}$`)});
  };
  t = t.replace(/\$\$([\s\S]+?)\$\$/g, (_, x) => mate(x, true)).replace(/\\\$/g, () => guarda({tex: '<span class="dolar">&#36;</span>'})).replace(/\$([^$\n]+?)\$/g, (_, x) => mate(x, false));
  if (/\$/.test(t)) P.add(donde, `queda un $ suelto (usa \\$ para el símbolo): «${t.slice(Math.max(0, t.indexOf('$') - 30), t.indexOf('$') + 20).replace(/\n/g, ' ')}»`);
  return t;
}
const marked = new Marked({gfm: true, breaks: false, renderer: {
  html({text}) { return esc(text); }, // sin HTML libre: el contenido no puede inyectar marcado
  link({href, tokens}) {
    const dentro = this.parser.parseInline(tokens);
    if (/^#\//.test(href)) return `<a href="${esc(href)}">${dentro}</a>`;
    return /^https:\/\//.test(href) ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${dentro}</a>` : dentro;
  },
  image() { return ''; }
}});

export function md(t, donde, P, linea = false) {
  const bolsa = [];
  let s = proteger(String(t).trim(), donde, P, bolsa);
  // Primero se restituye el código (lo necesita Markdown) y al final las fórmulas ya escapadas.
  s = s.replace(/\u0001(\d+)\u0002/g, (m, i) => typeof bolsa[i] === 'string' ? bolsa[i] : m);
  const h = linea ? marked.parseInline(s) : marked.parse(s);
  return h.replace(/\u0001(\d+)\u0002/g, (_, i) => bolsa[i].tex).replace(/<pre>/g, '<pre tabindex="0">').replace(/<table>/g, '<div class="tabla"><table>').replace(/<\/table>/g, '</table></div>').trim();
}

/** Reproductor con subtítulos y capítulos. Los archivos salen de tools/video/montar.mjs y viven en public/materiales/video. */
function video(t, titulo, donde, P) {
  const id = t.trim(), base = `materiales/video/${id}`;
  if (!/^[a-z0-9-]+$/.test(id) || !['mp4', 'vtt', 'jpg', 'txt'].every(e => existsSync(`public/${base}.${e}`))) { P.add(donde, `falta el vídeo «${id}» (node tools/video/montar.mjs ${id})`); return ''; }
  const l = readFileSync(`public/${base}.txt`, 'utf8').trim().split(/\r?\n/), dur = l.pop().split(' ')[1], v = statSync(`public/${base}.mp4`).mtimeMs.toString(36).slice(-6), seg = s => s.split(':').reduce((a, x) => a * 60 + Number(x), 0);
  return `<figure class="vd" data-video="${id}"><video controls preload="none" playsinline poster="${base}.jpg?${v}" src="${base}.mp4?${v}" aria-label="${esc(titulo)}"><track kind="captions" srclang="es" label="Español" src="${base}.vtt?${v}"></video><figcaption>${esc(titulo)}. Dura ${dur} y tiene subtítulos.</figcaption><ol class="vd-c" aria-label="Capítulos">${l.map(x => { const [h, ...r] = x.split(' '); return `<li><button type="button" data-seg="${seg(h)}"><b>${h}</b> ${esc(r.join(' '))}</button></li>`; }).join('')}</ol></figure>`;
}

/** Texto con bloques :::tipo Título … ::: (cajas, diagramas y simulaciones). */
export function rico(t, donde, P, sims) {
  const out = []; let buf = [];
  const L = t.split('\n'), suelta = () => { const s = buf.join('\n'); if (s.trim()) out.push(md(s, donde, P)); buf = []; };
  for (let i = 0; i < L.length; i++) {
    const m = L[i].match(/^:::(\w+)\s*(.*)$/);
    if (!m) { if (/^:::\s*$/.test(L[i])) P.add(donde, 'hay un ::: de cierre sin abrir'); else buf.push(L[i]); continue; }
    suelta();
    const cuerpo = []; let prof = 1;
    while (++i < L.length) { if (/^:::\w/.test(L[i])) prof++; else if (/^:::\s*$/.test(L[i]) && !--prof) break; cuerpo.push(L[i]); }
    if (prof) P.add(donde, `bloque :::${m[1]} sin cerrar`);
    const [, tipo, titulo] = m, txt = cuerpo.join('\n');
    if (DIAGRAMAS[tipo]) { if (!titulo) P.add(donde, `el diagrama ${tipo} necesita título`); try { out.push(DIAGRAMAS[tipo](txt, titulo)); } catch (e) { P.add(donde, `diagrama ${tipo} «${titulo}»: ${e.message}`); } }
    else if (tipo === 'simulacion') { const id = titulo.trim(); if (sims && !sims.includes(id)) P.add(donde, `simulación desconocida «${id}»`); out.push(`<div class="simu" data-simu="${esc(id)}"></div>`); }
    else if (tipo === 'video') out.push(video(txt, titulo, donde, P));
    else if (tipo === 'resuelto') {
      const [t1, org] = titulo.split(' | ');
      if (!/^(Propio$|Examen · .|Adaptado · .)/.test(org || '')) P.add(donde, `el ejercicio resuelto «${t1}» no dice de dónde sale`);
      if (!/\*\*Fórmula clave\.\*\*[\s\S]*\*\*Resultado\.\*\*/.test(txt)) P.add(donde, `el ejercicio resuelto «${t1}» está incompleto`);
      const [clase, ...de] = (org || '').split(' · ');
      out.push(`<aside class="cj cj-resuelto"><p class="cj-t"><span>Ejercicio resuelto</span> ${md(t1, donde, P, true)}</p><p class="cj-org"><b>${esc(clase)}</b>${de.length ? ` ${esc(de.join(' · '))}` : ''}</p>${rico(txt, donde, P, sims)}</aside>`);
    }
    else if (CAJAS[tipo]) out.push(`<aside class="cj cj-${tipo}"><p class="cj-t"><span>${CAJAS[tipo]}</span>${titulo ? ` ${md(titulo, donde, P, true)}` : ''}</p>${rico(txt, donde, P, sims)}</aside>`);
    else P.add(donde, `bloque desconocido :::${tipo}`);
  }
  suelta();
  return out.join('\n');
}

const plano = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ').replace(/\s+/g, ' ').trim();

function tarjetas(t, id, P) {
  return t.split(/\n(?=P:)/).map(b => b.trim()).filter(Boolean).map((b, i) => {
    const m = b.match(/^P:\s*([\s\S]+?)\nR:\s*([\s\S]+?)(?:\nD:\s*([123]))?$/);
    if (!m) { P.add(`${id} tarjeta ${i + 1}`, 'formato P:/R: no válido'); return null; }
    return {id: `${id}/f${i + 1}`, p: md(m[1], `${id} tarjeta ${i + 1}`, P), r: md(m[2], `${id} tarjeta ${i + 1}`, P), d: Number(m[3] || 2)};
  }).filter(Boolean);
}

function preguntas(t, id, P, anclas) {
  const out = [], vistos = new Set();
  t.split(/\n(?=\?\s)/).map(b => b.trim()).filter(Boolean).forEach((b, i) => {
    const donde = `${id} pregunta ${i + 1}`, q = {o: [], x: []}; let campo = null, bien = 0;
    if (!b.startsWith('? ')) return P.add(donde, 'debe empezar por «? »');
    for (const l of b.split('\n')) {
      const m = l.match(/^([?+\-=@#!])\s+(.*)$/);
      if (m && !(campo === 's' && m[1] === '-')) {
        const [, k, v] = m;
        if (k === '?') { q.q = v; campo = 'q'; }
        else if (k === '+' || k === '-') {
          const j = v.lastIndexOf(' || ');
          if (k === '+') { bien++; q.o.unshift(j < 0 ? v : v.slice(0, j)); q.x.unshift(''); campo = 'o0'; }
          else { q.o.push(j < 0 ? v : v.slice(0, j)); q.x.push(j < 0 ? '' : v.slice(j + 4)); if (j < 0) P.add(donde, `la opción «${v.slice(0, 40)}» no explica por qué es incorrecta (usa « || motivo»)`); campo = null; }
        } else if (k === '=') { q.s = v; campo = 's'; }
        else if (k === '@') q.a = v.trim();
        else if (k === '#') q.d = Number(v);
        else if (k === '!') { const [pr, ...ref] = v.split('|'); q.pr = pr.trim(); if (ref.length) q.ref = ref.join('|').trim(); }
      } else if (campo === 'q' || campo === 's') q[campo] += '\n' + l;
      else if (l.trim()) P.add(donde, `línea suelta «${l.slice(0, 50)}»`);
    }
    if (bien !== 1) P.add(donde, `tiene ${bien} opciones correctas`);
    if (q.o.length !== 4) P.add(donde, `tiene ${q.o.length} opciones y deben ser 4`);
    if (new Set(q.o.map(o => o.trim().toLowerCase())).size !== q.o.length) P.add(donde, 'opciones repetidas');
    if (!q.s) P.add(donde, 'falta la explicación (=)');
    if (q.a && !anclas.has(slug(q.a))) P.add(donde, `el apartado «${q.a}» no existe en el desarrollo`);
    if (q.pr && !PROCEDENCIAS[q.pr]) P.add(donde, `procedencia desconocida «${q.pr}»`);
    if (['oficial', 'adaptada'].includes(q.pr) && !q.ref) P.add(donde, 'una pregunta oficial necesita su examen: «! oficial | examen, número»');
    const clave = String(q.q).toLowerCase().replace(/\s+/g, ' ');
    if (vistos.has(clave)) P.add(donde, 'enunciado repetido en el tema'); vistos.add(clave);
    out.push({id: `${id}/q${i + 1}`, q: md(q.q || '', donde, P), o: q.o.map(o => md(o, donde, P, true)), x: q.x.map(o => o && md(o, donde, P, true)), s: md(q.s || '', donde, P), a: q.a ? slug(q.a) : '', d: q.d || 2, pr: q.pr || 'propia', ...(q.ref ? {ref: q.ref} : {})});
  });
  return out;
}

const CAMPOS = ['enunciado', 'datos', 'tipo', 'teoria', 'metodo', 'inicio', 'resultado', 'comprobacion', 'interpretacion', 'errores', 'rapido', 'pistas', 'respuesta', 'fenomeno', 'dibujo', 'unidades', 'fuente', 'sencillo'];
const CAMPOS_PASO = ['haz', 'queda', 'porque', 'regla', 'facil'];
/** Lee «campo: valor» con valores de varias líneas. */
function campos(L, validos, donde, P) {
  const r = {}; let k = null;
  for (const l of L) {
    const m = l.match(/^([a-z]+):(?:\s+(.*)|\s*)$/);
    if (m && validos.includes(m[1])) { k = m[1]; if (r[k] !== undefined) P.add(donde, `campo «${k}» repetido`); r[k] = m[2] || ''; }
    else if (k) r[k] += '\n' + l; else if (l.trim()) P.add(donde, `línea suelta «${l.slice(0, 50)}»`);
  }
  return r;
}
function ejercicios(t, id, P, sims) {
  return t.split(/^## /m).slice(1).map((b, i) => {
    const [cab, ...resto] = b.split('\n'), eid = `${id}/e${i + 1}`, donde = `${id} ejercicio ${i + 1}`;
    const m = cab.match(/^(.*?)\s*(?:\{(.*)\})?\s*$/), at = Object.fromEntries((m[2] || '').split(',').filter(x => x.includes('=')).map(x => x.split('=').map(y => y.trim())));
    const trozos = resto.join('\n').split(/^### /m), c = campos(trozos[0].split('\n'), CAMPOS, donde, P), H = (k, l) => c[k] ? rico(c[k], `${donde} ${k}`, P, sims) : '';
    for (const k of ['enunciado', 'datos', 'tipo', 'teoria', 'metodo', 'resultado', 'comprobacion', 'errores', 'rapido', 'pistas']) if (!c[k]?.trim()) P.add(donde, `falta «${k}»`);
    if (trozos.length < 3) P.add(donde, 'necesita al menos 2 pasos «### »');
    const nivel = Number(at.nivel || 3); if (!(nivel >= 1 && nivel <= 5)) P.add(donde, 'nivel entre 1 y 5');
    const pasos = trozos.slice(1).map((p, j) => {
      const [tit, ...r] = p.split('\n'), dp = `${donde} paso ${j + 1}`, x = campos(r, CAMPOS_PASO, dp, P);
      for (const k of ['queda', 'porque', 'facil']) if (!x[k]?.trim()) P.add(dp, `falta «${k}»`);
      return {t: md(tit, dp, P, true), ...Object.fromEntries(CAMPOS_PASO.filter(k => x[k]).map(k => [k, rico(x[k], dp, P, sims)]))};
    });
    const pistas = (c.pistas || '').split(/\n(?=- )/).map(x => x.trim().replace(/^- /, '')).filter(Boolean);
    let resp = null;
    if (c.respuesta) { const r = c.respuesta.trim().match(/^(-?[\d.]+(?:e-?\d+)?)\s*(?:±\s*([\d.e-]+))?\s*(.*)$/); if (r) resp = {v: Number(r[1]), tol: r[2] ? Number(r[2]) : null, u: r[3] ? md(r[3], donde, P, true) : ''}; else P.add(donde, 'respuesta: debe ser «número ± tolerancia unidad»'); }
    return {id: eid, t: md(m[1], donde, P, true), nivel, min: Number(at.min || 8), ...(at.familia ? {familia: at.familia} : {}), ...Object.fromEntries(CAMPOS.filter(k => !['pistas', 'respuesta'].includes(k) && c[k]).map(k => [k, H(k)])), pistas: pistas.map(x => rico(x, donde, P, sims)), pasos, resp};
  });
}
function supuestos(t, id, P, sims) {
  return t.split(/^## /m).slice(1).map((b, i) => {
    const [cab, ...resto] = b.split('\n'), donde = `${id} supuesto ${i + 1}`, m = cab.match(/^(.*?)\s*(?:\{min=(\d+)\})?\s*$/);
    const ps = resto.join('\n').split(/^### /m).slice(1).map(p => { const [tt, ...r] = p.split('\n'); return {t: esc(tt.trim()), h: rico(r.join('\n'), donde, P, sims)}; });
    for (const k of ['Enunciado', 'Estrategia', 'Solución', 'Errores']) if (!ps.some(p => p.t.startsWith(k))) P.add(donde, `falta el apartado «${k}»`);
    return {id: `${id}/s${i + 1}`, t: md(m[1], donde, P, true), min: Number(m[2] || 180), p: ps};
  });
}

/** Compila un archivo. `sims` es la lista de simulaciones conocidas. */
export function compilarTema(src, archivo, P, {sims, minimo = true} = {}) {
  src = src.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  const f = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!f) { P.add(archivo, 'falta la cabecera ---'); return null; }
  const meta = Object.fromEntries(f[1].split('\n').filter(l => l.includes(':')).map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  const id = meta.id || archivo, sec = {};
  for (const k of ['id', 'oposicion', 'bloque', 'n', 'titulo', 'minutos', 'dificultad', 'estado', 'revisado']) if (!meta[k]) P.add(id, `falta «${k}» en la cabecera`);
  if (!/^[a-z0-9-]+$/.test(id)) P.add(id, 'id no válido');
  if (meta.estado && !ESTADOS.includes(meta.estado)) P.add(id, `estado «${meta.estado}» no admitido`);
  let k = null, enCodigo = false;
  for (const l of src.slice(f[0].length).split('\n')) {
    if (/^```/.test(l)) enCodigo = !enCodigo;
    const m = !enCodigo && l.match(/^# (?!\d\s*$)(\S.*)$/);
    if (m) { k = slug(m[1]); if (!SECCIONES.includes(k)) P.add(id, `sección desconocida «${m[1]}»`); if (sec[k]) P.add(id, `sección «${k}» repetida`); sec[k] = ''; }
    else if (k) sec[k] += l + '\n'; else if (l.trim()) P.add(id, 'hay texto antes de la primera sección');
  }
  const anclas = new Set(), R = s => sec[s] ? rico(sec[s], `${id} ${s}`, P, sims) : '';
  const desarrollo = (sec.desarrollo || '').split(/^## /m).slice(1).map(b => {
    const [t, ...r] = b.split('\n'), a = slug(t); if (anclas.has(a)) P.add(id, `apartado repetido «${t}»`); anclas.add(a);
    return {a, t: md(t, id, P, true), h: rico(r.join('\n'), `${id} «${t}»`, P, sims)};
  });
  const x = {id, op: meta.oposicion, bloque: meta.bloque, n: Number(meta.n), titulo: meta.titulo, min: Number(meta.minutos), dif: Number(meta.dificultad), estado: meta.estado, rev: meta.revisado, objetivos: (meta.objetivos || '').split(';').map(s => s.trim()).filter(Boolean), rel: (meta.relacionados || '').split(',').map(s => s.trim()).filter(Boolean), oficial: meta.oficial || '',
    antes: R('antes'), sencilla: R('sencilla'), mapa: R('mapa'), desarrollo, confusiones: R('confusiones'), memorizar: R('memorizar'), trampas: R('trampas'), chuleta: R('chuleta'), fuentes: R('fuentes'),
    tarjetas: tarjetas(sec.tarjetas || '', id, P), test: preguntas(sec.test || '', id, P, anclas), ejercicios: ejercicios(sec.ejercicios || '', id, P, sims), supuestos: supuestos(sec.supuestos || '', id, P, sims)};
  if (['a2', 'ita'].includes(x.op)) x.hechos = hechosDe(x);
  if (minimo && !['comun', 'itap', 'a2p'].includes(meta.oposicion)) {
    for (const s of ['antes', 'sencilla', 'mapa', 'memorizar', 'trampas', 'chuleta', 'fuentes', 'confusiones']) if (!x[s]) P.add(id, `falta la sección «${s}»`);
    if (desarrollo.length < 3) P.add(id, 'el desarrollo necesita al menos 3 apartados');
    if (x.tarjetas.length < 10) P.add(id, `solo ${x.tarjetas.length} tarjetas (mínimo 10)`);
    if (x.test.length < 15) P.add(id, `solo ${x.test.length} preguntas (mínimo 15)`);
    if (meta.oposicion === 'ing' && x.ejercicios.length < 3) P.add(id, `solo ${x.ejercicios.length} ejercicios (mínimo 3)`);
  }
  if (/\b(TODO|TBD|FIXME|Lorem ipsum)\b/.test(src)) P.add(id, 'quedan marcas de texto pendiente');
  return x;
}
/** Ficha ligera para listas y buscador: no arrastra el contenido. */
export const ficha = t => ({id: t.id, op: t.op, bloque: t.bloque, n: t.n, titulo: t.titulo, min: t.min, dif: t.dif, estado: t.estado, rev: t.rev, rel: t.rel, oficial: t.oficial, nt: t.test.length, nof: t.test.filter(q => q.pr === 'oficial').length, nf: t.tarjetas.length, ne: t.ejercicios.length, ns: t.supuestos.length, vd: [t.antes, t.sencilla, ...t.desarrollo.map(d => d.h)].some(h => h.includes('class="vd"')), nd: ['mapa', ...t.desarrollo].reduce((s, d) => s + ((d.h ?? t.mapa).match(/<figure class="dg/g) || []).length, 0), ap: t.desarrollo.map(d => [d.a, plano(d.t)])});
/** Texto para la búsqueda global, sin etiquetas. */
export const textoBusqueda = t => plano([t.titulo, t.sencilla, ...t.desarrollo.map(d => d.t + ' ' + d.h), t.memorizar].join(' ')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function archivos(dir) { return existsSync(dir) ? readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? archivos(p) : n.endsWith('.md') ? [p] : []; }) : []; }
export function compilarTodo(dir, opts = {}) {
  const P = new Problemas(), temas = [];
  for (const a of archivos(dir)) { const t = compilarTema(readFileSync(a, 'utf8'), a, P, opts); if (t) temas.push(t); }
  const ids = new Map(); for (const t of temas) { if (ids.has(t.id)) P.add(t.id, 'id de tema repetido'); ids.set(t.id, t); }
  for (const t of temas) for (const r of t.rel) if (!ids.has(r) && opts.relaciones) P.add(t.id, `relacionado desconocido «${r}»`);
  temas.sort((a, b) => a.op.localeCompare(b.op) || a.bloque.localeCompare(b.bloque) || a.n - b.n);
  return {temas, problemas: P.l};
}
