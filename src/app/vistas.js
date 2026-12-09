import {heroe, personaje, ICONO} from './arte.js';
import {CIFRAS, CONVOCATORIAS, REQUISITOS, FASES, PRUEBAS, NO_VERIFICADO, FUENTES, ESTADO} from './data/oposicion.js';
import {DATA, TOP, PDF, FRECUENCIA, AREAS, area, debiles, BANCO} from './banco.js';
import {datos, racha, borrar, exportar, importar} from './store.js';
import {$, $$, esc, fmt, mates, prioridad} from './ui.js';

// La copia publicada como artefacto no lleva los PDF: lo indica una meta en su HTML.
const HAY_PDF = !document.querySelector('meta[name="cipet-sin-pdf"]');

const fuente = (k, s) => {
  const f = FUENTES[k], e = ESTADO[s];
  return `<span class="fuente"><span class="estado estado-${e.cls}" title="${e.txt}">${e.txt}</span> <a href="${f.url}" rel="noopener noreferrer" target="_blank">${esc(f.ref)}</a></span>`;
};

// Barras horizontales de una sola serie: el color no codifica nada más que la magnitud.
function barras(filas, total, etiqueta = v => `${fmt(v / total * 100)} %`) {
  const max = Math.max(...filas.map(f => f[1]));
  return `<ol class="barras">${filas.map(([t, v]) => {
    const nombre = TOP[t]?.[0] ?? t, p = TOP[t]?.[1] ?? 'C';
    return `<li title="${esc(nombre)}: ${v} preguntas (${etiqueta(v)})"><span class="b-nom">${esc(nombre)} <small class="b-p">${p}</small></span><span class="b-pista"><span class="b-fill" style="--w:${(v / max * 100).toFixed(1)}%"></span></span><span class="b-val">${etiqueta(v)}</span></li>`;
  }).join('')}</ol>`;
}
const agrupar = filas => { const m = {}; for (const [t, v] of filas) m[t] = (m[t] || 0) + v; return Object.entries(m).sort((a, b) => b[1] - a[1]); };

export function inicio(v) {
  const fm = agrupar(FRECUENCIA.mat), ff = agrupar(FRECUENCIA.fis);
  const nM = fm.reduce((a, b) => a + b[1], 0), nF = ff.reduce((a, b) => a + b[1], 0);
  const d = datos(), resp = Object.values(d.temas).reduce((a, r) => a + r.n, 0);
  v.innerHTML = `
  <section class="hero">
    <div class="hero-txt">
      <h1>Ensaya el CIPET hasta que el examen te resulte familiar</h1>
      <p class="lead">Matemáticas, Física e Inglés para la oposición al Cuerpo de Ingenieros Politécnicos del Ejército de Tierra. Temario ordenado por lo que más cae, tests corregidos al momento y simulacros con la penalización real.</p>
      <div class="cta"><a class="btn btn-main" href="#/entrenar">Empezar a entrenar</a><a class="btn btn-sec" href="#/oposicion">Cómo es la oposición</a></div>
      ${resp ? `<p class="hero-prog">Llevas <b>${resp}</b> preguntas contestadas${racha() ? ` y <b>${racha()}</b> días seguidos` : ''}. <a href="#/progreso">Ver tu progreso</a></p>` : ''}
    </div>
    <div class="hero-img">${heroe()}</div>
  </section>

  <section class="cifras" aria-label="Datos clave">
    ${CIFRAS.map(c => `<div class="cifra"><span class="c-n">${c.n}</span><span class="c-l">${c.l}</span>${fuente(c.f, c.s)}</div>`).join('')}
  </section>

  <section class="bloque">
    <h2>Tres pruebas, tres compañeros de estudio</h2>
    <p class="lead">Cada materia tiene sus reglas. Conocerlas cambia cómo contestas.</p>
    <div class="pruebas">
      ${PRUEBAS.map(p => `<article class="prueba prueba-${p.k}">
        ${personaje(p.pj, 'feliz')}
        <h3>${p.t}</h3>
        <p class="pj-nombre">${{integral: 'La teniente Integral', newton: 'El sargento Newton', speak: 'El cabo Speak'}[p.pj]}</p>
        <ul>${p.items.map(i => `<li>${i}</li>`).join('')}</ul>
        <a class="enlace" href="#/entrenar?f=${p.k}">Entrenar ${p.t}</a>
      </article>`).join('')}
    </div>
  </section>

  <section class="bloque dos">
    <div>
      <h2>Qué cae en Matemáticas</h2>
      <p class="nota-graf">Porcentaje de las ${nM} preguntas de test clasificadas en 7 exámenes oficiales. La letra indica la prioridad de estudio.</p>
      ${barras(fm.slice(0, 8), nM)}
    </div>
    <div>
      <h2>Qué cae en Física</h2>
      <p class="nota-graf">Porcentaje de las ${nF} preguntas de Física clasificadas, sin Química.</p>
      ${barras(ff.slice(0, 8), nF)}
    </div>
  </section>

  <section class="bloque">
    <h2>Cómo se entrena aquí</h2>
    <ol class="pasos">
      <li>${ICONO.estudia}<h3>Estudia el tema</h3><p>Ideas, fórmulas, trucos y trampas típicas de los ${DATA.T.length} temas, con ${HAY_PDF ? 'su PDF descargable' : 'sus fórmulas en KaTeX'}.</p><a href="#/temario">Abrir el temario</a></li>
      <li>${ICONO.entrena}<h3>Entrena por tema</h3><p>${BANCO.length} preguntas explicadas y otras generadas con números nuevos cada vez.</p><a href="#/entrenar">Entrenar</a></li>
      <li>${ICONO.simula}<h3>Haz un simulacro</h3><p>Con el reloj del examen, el reparto real de temas y la nota aciertos − fallos/3.</p><a href="#/simulacro">Hacer un simulacro</a></li>
      <li>${ICONO.corrige}<h3>Corrige tus puntos débiles</h3><p>La plataforma detecta los temas donde fallas y te los vuelve a proponer.</p><a href="#/progreso">Ver mis puntos débiles</a></li>
    </ol>
  </section>

  <section class="bloque estrategia">
    <div class="est-txt">
      <h2>¿Contestar o dejar en blanco?</h2>
      <p>En Matemáticas y Física cada fallo resta un tercio. Contestar al azar entre cuatro opciones vale de media $\\tfrac14-\\tfrac34\\cdot\\tfrac13=0$: no ganas nada.</p>
      <p>Si descartas una opción, la cuenta cambia: $\\tfrac13-\\tfrac23\\cdot\\tfrac13=+\\tfrac19$ por pregunta. Si descartas dos, $+\\tfrac13$. <b>En cuanto puedas tachar una opción, contesta.</b></p>
      <p>En Inglés los errores no restan: no dejes ninguna en blanco.</p>
    </div>
    ${personaje('newton', 'sorpresa')}
  </section>

  <section class="bloque final">
    <h2>Empieza por lo que más puntúa</h2>
    <p>EDO, integrales y funciones suman el 68 % del test de Matemáticas. En Física, mecánica, campo eléctrico y termodinámica.</p>
    <div class="cta"><a class="btn btn-main" href="#/entrenar?f=A">Entrenar los temas de prioridad A</a></div>
  </section>`;
  mates(v);
}

export function oposicion(v) {
  v.innerHTML = `
  <header class="cab">
    <h1>La oposición al Cuerpo de Ingenieros Politécnicos</h1>
    <p class="lead">Ingreso en las escalas de oficiales y técnicas del Cuerpo de Ingenieros Politécnicos del Ejército de Tierra por concurso-oposición. Cada dato indica su fuente y si lo hemos leído en el texto oficial.</p>
    <p class="aviso">Esta plataforma es un recurso de estudio independiente: no pertenece al Ministerio de Defensa. Antes de presentarte, comprueba siempre la convocatoria vigente en el BOE.</p>
  </header>

  <section class="bloque">
    <h2>Convocatorias recientes</h2>
    <div class="convs">${CONVOCATORIAS.map(c => `<article class="conv">
      <h3>Convocatoria ${c.anio}</h3><p class="conv-ref">${esc(FUENTES[c.ref].t)}</p>
      <dl><dt>Plazas</dt><dd>${c.plazas}</dd><dt>Plazo de solicitud</dt><dd>${c.plazo}</dd></dl>
      ${fuente(c.ref, c.s)}</article>`).join('')}</div>
    <p class="nota-graf">Las plazas se reparten entre los Cuerpos de Ingenieros de los tres ejércitos; el número concreto del Ejército de Tierra por especialidad figura en los anexos de cada resolución.</p>
  </section>

  <section class="bloque">
    <h2>Requisitos</h2>
    <ul class="reqs">${REQUISITOS.map(r => `<li><p>${r.t}</p>${fuente(r.f, r.s)}</li>`).join('')}</ul>
  </section>

  <section class="bloque">
    <h2>Fases del proceso, en orden</h2>
    <ol class="linea">${FASES.map(f => `<li><h3>${f.t}</h3><p>${f.d}</p>${fuente(f.f, f.s)}</li>`).join('')}</ol>
  </section>

  <section class="bloque">
    <h2>Las pruebas de conocimientos</h2>
    <div class="pruebas">${PRUEBAS.map(p => `<article class="prueba prueba-${p.k}">${personaje(p.pj, 'firme')}<h3>${p.t}</h3><ul>${p.items.map(i => `<li>${i}</li>`).join('')}</ul></article>`).join('')}</div>
    <p class="nota-graf">Formato de Matemáticas y Física: ${fuente('guia', 'v')}. Penalización de los fallos e Inglés: ${fuente('boe2025', 'p')}. Normas de las pruebas: ${fuente('orden420', 'p')}</p>
  </section>

  <section class="bloque">
    <h2>Lo que aún no hemos podido verificar</h2>
    <ul class="pendiente">${NO_VERIFICADO.map(t => `<li>${t}</li>`).join('')}</ul>
  </section>

  <section class="bloque">
    <h2>Fuentes</h2>
    <ul class="fuentes">${Object.values(FUENTES).map(f => `<li><a href="${f.url}" rel="noopener noreferrer" target="_blank">${esc(f.t)}</a></li>`).join('')}</ul>
  </section>`;
}

let filtroTemario = 'all';
export function temario(v) {
  const chips = [['all', 'Todo'], ['mat', 'Matemáticas'], ['fis', 'Física'], ['A', 'Prioridad A'], ['B', 'Prioridad B'], ['C', 'Prioridad C']];
  const items = DATA.T.filter(t => filtroTemario === 'all' || t.a === filtroTemario || t.p === filtroTemario);
  v.innerHTML = `
  <header class="cab"><h1>Temario con trucos</h1>
  <p class="lead">Ordenado por lo que más cae. En cada tema: lo esencial, las fórmulas de memoria, los trucos para ir rápido y las trampas típicas.</p>
  ${HAY_PDF ? '<p><a class="enlace" href="pdfs/00-Indice-y-orden-de-estudio.pdf" download>Descargar el índice y orden de estudio (PDF)</a></p>' : ''}</header>
  <div class="chips" role="group" aria-label="Filtrar temas">${chips.map(([k, l]) => `<button type="button" class="chip" aria-pressed="${filtroTemario === k}" data-f="${k}">${l}</button>`).join('')}</div>
  <div class="temas">${items.map(t => `<details class="tema" id="tema-${t.id}">
    <summary><span class="t-nom">${esc(t.n)}</span>${prioridad(t.p)}<span class="t-area">${t.a === 'mat' ? 'Matemáticas' : 'Física'}</span></summary>
    <div class="t-cuerpo">
      <p class="t-frec"><b>Frecuencia:</b> ${t.f}</p>
      <div class="caja"><h4>Lo esencial</h4><ul>${t.ideas.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="caja"><h4>Fórmulas clave</h4><div class="formulas">${t.form.map(x => `<div>$$${x}$$</div>`).join('')}</div></div>
      <div class="caja truco"><h4>Trucos</h4><ul>${t.tr.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="caja trampa"><h4>Trampas típicas</h4><ul>${t.tp.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="t-acc"><a class="btn btn-main" href="#/entrenar?f=tema:${t.id}">Entrenar este tema</a>${HAY_PDF && PDF[t.id] ? `<a class="btn btn-sec" href="pdfs/${PDF[t.id]}.pdf" download>Descargar PDF</a>` : ''}</div>
    </div></details>`).join('')}</div>`;
  $$('[data-f]', v).forEach(b => b.onclick = () => { filtroTemario = b.dataset.f; temario(v); });
  // KaTeX se aplica al abrir cada tema para no renderizar 25 temas de golpe.
  $$('details.tema', v).forEach(d => d.addEventListener('toggle', () => { if (d.open && !d.dataset.m) { d.dataset.m = 1; mates(d); } }));
  const ancla = location.hash.split('?t=')[1];
  const abrir = ancla ? $(`#tema-${CSS.escape(ancla)}`, v) : $('details.tema', v);
  if (abrir) abrir.open = true;
}

let filtroProb = 'all';
export function problemas(v) {
  const items = DATA.P.filter(p => filtroProb === 'all' || p.a === filtroProb);
  v.innerHTML = `
  <header class="cab"><h1>Problemas resueltos tipo examen</h1>
  <p class="lead">Los modelos que más se repiten en la parte de desarrollo. Intenta cada uno antes de mirar y descubre la solución paso a paso.</p></header>
  <div class="chips" role="group" aria-label="Filtrar problemas">${[['all', 'Todos'], ['mat', 'Matemáticas'], ['fis', 'Física']].map(([k, l]) => `<button type="button" class="chip" aria-pressed="${filtroProb === k}" data-f="${k}">${l}</button>`).join('')}</div>
  <div class="probs">${items.map((p, i) => `<article class="prob" data-i="${i}">
    <p class="p-tipo">${esc(p.tipo)}</p><h3>${esc(p.tit)}</h3><div class="p-enun">${p.e}</div>
    <ol class="p-pasos">${p.st.map(s => `<li hidden>${s}</li>`).join('')}</ol>
    <div class="p-res" hidden><p><b>Resultado:</b> ${p.sol}</p><div class="caja truco"><h4>Truco</h4>${p.tr}</div></div>
    <div class="p-acc"><button type="button" class="btn btn-main" data-paso>Ver el primer paso</button><button type="button" class="btn btn-sec" data-todo>Ver la solución completa</button></div>
  </article>`).join('')}</div>`;
  $$('[data-f]', v).forEach(b => b.onclick = () => { filtroProb = b.dataset.f; problemas(v); });
  $$('.prob', v).forEach(art => {
    const pasos = $$('.p-pasos li', art), res = $('.p-res', art), bp = $('[data-paso]', art), bt = $('[data-todo]', art);
    const fin = () => { res.hidden = false; bp.hidden = bt.hidden = true; };
    bp.onclick = () => {
      const sig = pasos.find(li => li.hidden);
      if (sig) { sig.hidden = false; sig.classList.add('aparece'); }
      const quedan = pasos.filter(li => li.hidden).length;
      if (!quedan) fin(); else bp.textContent = `Ver el siguiente paso (${quedan})`;
    };
    bt.onclick = () => { pasos.forEach(li => li.hidden = false); fin(); };
  });
  mates(v);
}

export function progreso(v) {
  const d = datos();
  const temas = Object.entries(d.temas).filter(([t]) => TOP[t]);
  const total = temas.reduce((a, [, r]) => a + r.n, 0), ok = temas.reduce((a, [, r]) => a + r.ok, 0);
  const deb = debiles();
  const sims = d.sims.slice(-12);
  const sinEmpezar = Object.keys(TOP).filter(t => TOP[t][1] === 'A' && area(t) !== 'ing' && !d.temas[t]);
  if (!total && !sims.length) {
    v.innerHTML = `<header class="cab"><h1>Tu progreso</h1></header>
    <div class="vacio">${personaje('integral', 'firme')}<div><h2>Aún no hay nada que medir</h2><p>Contesta tus primeras preguntas y aquí verás tu acierto por tema, tus puntos débiles y la evolución de tus simulacros.</p><a class="btn btn-main" href="#/entrenar">Contestar las primeras preguntas</a></div></div>`;
    return;
  }
  const filas = temas.map(([t, r]) => ({t, n: r.n, pc: r.ok / r.n})).sort((a, b) => a.pc - b.pc);
  const estado = pc => pc < .5 ? ['mal', 'Flojo'] : pc < .75 ? ['medio', 'Mejorable'] : ['bien', 'Dominado'];
  v.innerHTML = `
  <header class="cab"><h1>Tu progreso</h1><p class="lead">Se guarda solo en este navegador. Puedes exportarlo para llevarlo a otro dispositivo.</p></header>
  <section class="kpis">
    <div class="kpi"><span class="k-n">${total}</span><span class="k-l">preguntas contestadas</span></div>
    <div class="kpi"><span class="k-n">${total ? fmt(ok / total * 100, 0) : 0} %</span><span class="k-l">de acierto global</span></div>
    <div class="kpi"><span class="k-n">${sims.length}</span><span class="k-l">simulacros terminados</span></div>
    <div class="kpi"><span class="k-n">${racha()}</span><span class="k-l">días seguidos entrenando</span></div>
  </section>
  <section class="bloque dos">
    <div>
      <h2>Puntos débiles</h2>
      ${deb.length ? `<p class="nota-graf">Temas con menos del 75 % de acierto reciente, ordenados por riesgo: cuánto fallas por la prioridad del tema.</p>
      <ol class="debiles">${deb.slice(0, 6).map(x => `<li><span>${esc(TOP[x.t][0])} ${prioridad(TOP[x.t][1])}</span><span class="d-pc">${fmt(x.acierto * 100, 0)} %</span><a class="btn btn-sec" href="#/entrenar?f=${x.t}">Reforzar</a></li>`).join('')}</ol>
      <a class="btn btn-main" href="#/entrenar?modo=debiles">Entrenar mis puntos débiles</a>` : '<p>No hay temas por debajo del 75 % con al menos 3 respuestas. Sigue así.</p>'}
      ${sinEmpezar.length ? `<p class="nota-graf">Temas de prioridad A sin empezar: ${sinEmpezar.map(t => `<a href="#/entrenar?f=${t}">${esc(TOP[t][0])}</a>`).join(', ')}.</p>` : ''}
      ${Object.keys(d.fallos).length ? `<p><a class="enlace" href="#/entrenar?modo=fallos">Repasar las ${Object.keys(d.fallos).length} preguntas que fallaste</a></p>` : ''}
    </div>
    <div>
      <h2>Evolución de los simulacros</h2>
      ${sims.length >= 2 ? grafSims(sims) : '<p>Completa al menos dos simulacros para ver tu evolución.</p>'}
      ${sims.length ? `<ol class="sims">${sims.slice().reverse().slice(0, 5).map(s => `<li><span>${new Date(s.f).toLocaleDateString('es-ES')}</span><span>${AREAS[s.area]}</span><span>${s.area === 'ing' ? `${s.A}/${s.n} aciertos · ${s.apto ? 'Apto' : 'No apto'}` : `${fmt(s.nota)} / 100`}</span></li>`).join('')}</ol>` : ''}
    </div>
  </section>
  <section class="bloque">
    <h2>Acierto por tema</h2>
    <ol class="barras acierto">${filas.map(f => { const [c, l] = estado(f.pc); return `<li title="${esc(TOP[f.t][0])}: ${fmt(f.pc * 100, 0)} % en ${f.n} respuestas"><span class="b-nom">${esc(TOP[f.t][0])}</span><span class="b-pista"><span class="b-fill st-${c}" style="--w:${(f.pc * 100).toFixed(1)}%"></span></span><span class="b-val">${fmt(f.pc * 100, 0)} % <small>${l} · ${f.n}</small></span></li>`; }).join('')}</ol>
  </section>
  <section class="bloque acciones">
    <button type="button" class="btn btn-sec" id="exp">Exportar progreso</button>
    <label class="btn btn-sec">Importar progreso<input type="file" id="imp" accept="application/json,.json" hidden></label>
    <button type="button" class="btn btn-peligro" id="reset">Borrar todo mi progreso</button>
    <p id="prog-msg" role="status"></p>
  </section>`;
  $('#exp', v).onclick = () => {
    const url = URL.createObjectURL(new Blob([exportar()], {type: 'application/json'}));
    const a = Object.assign(document.createElement('a'), {href: url, download: 'progreso-cipet.json'}); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $('#imp', v).onchange = async e => {
    try { const f = e.target.files[0]; if (f.size > 500000) throw new Error('El archivo es demasiado grande.'); importar(await f.text()); progreso(v); }
    catch (err) { $('#prog-msg', v).textContent = err.message; }
  };
  const reset = $('#reset', v);
  reset.onclick = () => {
    if (reset.dataset.confirmar) { borrar(); progreso(v); return; }
    reset.dataset.confirmar = 1; reset.textContent = 'Pulsa otra vez para borrar';
    setTimeout(() => { delete reset.dataset.confirmar; reset.textContent = 'Borrar todo mi progreso'; }, 4000);
  };
}

// Línea de notas de simulacro (0-100). Inglés se pasa a porcentaje de aciertos.
function grafSims(sims) {
  const W = 520, H = 220, m = {l: 36, r: 12, t: 14, b: 28};
  const val = s => s.area === 'ing' ? s.A / s.n * 100 : s.nota;
  const x = i => m.l + i * (W - m.l - m.r) / Math.max(1, sims.length - 1);
  const y = n => m.t + (100 - n) * (H - m.t - m.b) / 100;
  const ejes = [0, 25, 50, 75, 100].map(n => `<g><path d="M${m.l} ${y(n)} H${W - m.r}" class="g-rej"/><text x="${m.l - 6}" y="${y(n) + 4}" text-anchor="end">${n}</text></g>`).join('');
  const pts = sims.map((s, i) => [x(i), y(val(s))]);
  return `<figure class="graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Notas de los últimos ${sims.length} simulacros sobre 100">${ejes}
    <path class="g-linea" d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')}"/>
    ${pts.map((p, i) => `<g class="g-pt"><circle cx="${p[0]}" cy="${p[1]}" r="14" class="g-hit"/><circle cx="${p[0]}" cy="${p[1]}" r="5"/><title>${new Date(sims[i].f).toLocaleDateString('es-ES')} · ${AREAS[sims[i].area]}: ${fmt(val(sims[i]))} / 100</title></g>`).join('')}
  </svg><figcaption>Nota sobre 100 de cada simulacro (Inglés: porcentaje de aciertos). Pasa el cursor por un punto para ver el detalle.</figcaption></figure>`;
}
