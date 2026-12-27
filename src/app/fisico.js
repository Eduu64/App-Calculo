// Vista de preparación física: pruebas, marcas propias, planes por niveles y biblioteca animada.
import {PRUEBAS_FIS, NIVELES, BIBLIOTECA, FUENTES_FIS, ESTADO_FIS, nivelDe, fmtMarca, plan} from './data/fisico.js';
import {animar, fotograma, pararTodas, EJERCICIOS} from './fisico-anim.js';
import {$, $$, esc, fmt, carruselHTML, carruseles} from './ui.js';
import {hoy} from './store.js';
import {personaje} from './arte.js';

const KEY = 'cipet.fisico';
const vacio = () => ({sexo: 'H', marcas: {}, hechas: {}, nivel: null});
function leer() { try { return {...vacio(), ...JSON.parse(localStorage.getItem(KEY) || '{}')}; } catch { return vacio(); } }
function guardar(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* sin espacio o modo privado */ } }

const fuente = (k, s) => { const f = FUENTES_FIS[k], e = ESTADO_FIS[s]; return `<span class="fuente"><span class="estado estado-${e.cls}">${e.txt}</span> <a href="${f.url}" rel="noopener noreferrer" target="_blank">${esc(f.ref)}</a></span>`; };
const NOMBRE_NIVEL = Object.fromEntries(NIVELES.map(n => [n.id, n.n]));

// «11:38», «11.38», «698» → segundos. Para repeticiones y plancha, número.
function parsear(p, txt) {
  txt = String(txt).trim().replace(',', '.');
  if (!txt) return null;
  if (p.unidad === 'tiempo') {
    const m = txt.match(/^(\d{1,2})[:'.](\d{1,2})$/);
    const v = m ? +m[1] * 60 + +m[2] : +txt;
    return Number.isFinite(v) && v > 0 ? v : null;
  }
  const v = +txt; return Number.isFinite(v) && v > 0 ? v : null;
}

let nivelVista = null;

export function fisico(v) {
  pararTodas();
  const d = leer();
  const sexo = d.sexo;
  const ultima = id => d.marcas[id]?.at(-1)?.[1];
  const niveles = PRUEBAS_FIS.map(p => nivelDe(p, ultima(p.id), sexo)).filter(Boolean);
  const orden = ['principiante', 'intermedio', 'avanzado'];
  const recomendado = niveles.length ? orden[Math.min(...niveles.map(n => orden.indexOf(n.nivel)))] : null;
  nivelVista ??= d.nivel || recomendado || 'principiante';

  const tarjeta = p => {
    const u = ultima(p.id), n = nivelDe(p, u, sexo);
    return `<article class="fp">
      <div class="fp-anim" data-anim="${p.anim}" data-alt="Animación: ${esc(p.nombre)}"></div>
      <p class="fp-cual">${p.cualidad}</p>
      <h3>${p.nombre}</h3>
      <p class="fp-marca"><span class="fp-n">${fmtMarca(p, p.marca[sexo])}</span><span class="fp-l">${p.mejor === 'mas' ? 'como mínimo' : 'como máximo'}</span></p>
      ${n ? `<p class="fp-tuya">Tu última marca: <b>${fmtMarca(p, u)}</b> <span class="nivel nivel-${n.nivel}">${NOMBRE_NIVEL[n.nivel]}</span></p>` : ''}
      <details class="fp-det"><summary>Cómo se hace y qué la anula</summary>
        <h4>Ejecución</h4><ul>${p.como.map(x => `<li>${x}</li>`).join('')}</ul>
        <h4>Qué hace que no cuente</h4><ul class="fp-nulos">${p.nulos.map(x => `<li>${x}</li>`).join('')}</ul>
        <h4>Errores típicos</h4><ul class="fp-err">${p.errores.map(x => `<li>${x}</li>`).join('')}</ul>
        <p class="fp-int">${p.intentos}</p>
        <p class="fp-src">Ejecución y marca: ${fuente('def15', 'v')}</p>
      </details>
    </article>`;
  };

  const filaMarca = p => {
    const h = d.marcas[p.id] || [], u = h.at(-1)?.[1], n = nivelDe(p, u, sexo);
    const pc = n ? Math.min(100, n.r * 100) : 0;
    const max = Math.max(...h.map(x => p.mejor === 'mas' ? x[1] : 1 / x[1]), 1e-9);
    return `<li class="mm-fila">
      <div class="mm-nom"><b>${p.nombre}</b><span>Objetivo: ${fmtMarca(p, p.marca[sexo])}</span></div>
      <form class="mm-form" data-id="${p.id}"><label class="sr" for="mm-${p.id}">Nueva marca de ${esc(p.nombre)}</label>
        <input id="mm-${p.id}" name="v" inputmode="${p.unidad === 'tiempo' ? 'text' : 'decimal'}" placeholder="${p.unidad === 'tiempo' ? 'mm:ss' : p.unidad === 's' ? 'segundos' : 'repeticiones'}" autocomplete="off">
        <button class="btn btn-sec" type="submit">Guardar</button></form>
      <div class="mm-est">${n ? `<span class="mm-u">${fmtMarca(p, u)}</span><span class="nivel nivel-${n.nivel}">${NOMBRE_NIVEL[n.nivel]}</span>` : '<span class="mm-vacio">Sin marcas todavía</span>'}
        <span class="mm-barra" title="${fmt(pc, 0)} % del objetivo"><span style="--w:${pc.toFixed(0)}%"></span></span></div>
      ${h.length > 1 ? `<ol class="mm-hist" aria-label="Historial">${h.slice(-8).map(([f, x]) => `<li title="${f}: ${fmtMarca(p, x)}" style="--h:${((p.mejor === 'mas' ? x : 1 / x) / max * 100).toFixed(0)}%"></li>`).join('')}</ol>` : ''}
    </li>`;
  };

  const N = NIVELES.find(n => n.id === nivelVista), semanas = plan(nivelVista);
  const total = semanas.reduce((a, s) => a + s.s.length, 0), hechas = semanas.reduce((a, s) => a + s.s.filter(x => d.hechas[x.id]).length, 0);
  const sesion = x => `<li class="ses ses-${x.tipo}${d.hechas[x.id] ? ' hecha' : ''}">
      <label class="ses-check"><input type="checkbox" data-ses="${x.id}" ${d.hechas[x.id] ? 'checked' : ''}><span class="sr">Marcar como hecha</span></label>
      <div class="ses-txt"><h4>${x.t}</h4><ul>${x.items.map(i => `<li>${i}</li>`).join('')}</ul></div>
      <div class="ses-ej" aria-hidden="true">${x.ej.slice(0, 3).map(k => `<span class="ses-mini">${fotograma(k, 0)}</span>`).join('')}</div>
    </li>`;

  v.innerHTML = `
  <section class="fis-hero">
    <div>
      <h1>Preparación física</h1>
      <p class="lead">Las cinco pruebas de ingreso explicadas con animaciones, tus marcas guardadas en este navegador y planes por semanas para cada nivel, también para llegar en forma a la academia.</p>
      <div class="cta"><a class="btn btn-main" href="#/fisico" data-ir="fis-planes">Ver mi plan</a><a class="btn btn-sec" href="#/fisico" data-ir="fis-marcas">Apuntar mis marcas</a></div>
    </div>
    <div class="fis-hero-art"><div class="fp-anim fis-grande" data-anim="flexiones" data-alt="Soldado haciendo flexiones"></div><div class="fp-anim fis-grande" data-anim="carrera" data-alt="Soldado corriendo"></div></div>
  </section>

  <aside class="salud">${personaje('newton', 'firme')}<div><h2>Antes de empezar</h2>
    <p>Estos planes son orientativos y no sustituyen a un profesional. Si llevas tiempo sin entrenar, tienes alguna lesión o una enfermedad, pasa antes un reconocimiento médico. Para presentarte a las pruebas necesitarás además el certificado médico oficial que pida la convocatoria.</p>
    <p>Deja de entrenar y consulta si notas dolor en el pecho, mareo o un dolor en una articulación que no se va al parar.</p>
    <p class="fp-src">${fuente('def420', 'v')}</p></div></aside>

  <section class="bloque" id="fis-pruebas">
    <div class="fis-cab"><h2>Las cinco pruebas de ingreso</h2>
      <div class="chips" role="group" aria-label="Marcas para">${[['H', 'Hombres'], ['M', 'Mujeres']].map(([k, l]) => `<button type="button" class="chip" data-sexo="${k}" aria-pressed="${sexo === k}">${l}</button>`).join('')}</div></div>
    <p class="nota-graf">Desde 2026 las pruebas son las de la Orden DEF/15/2026: cuatro comunes y la de natación para oficiales y suboficiales. Se califican como «apto» o «no apto», y un «no apto» te elimina del proceso.</p>
    <div class="fps">${PRUEBAS_FIS.map(tarjeta).join('')}</div>
    <p class="aviso">Marcas de ingreso del anexo III, apartado cuarto, de la Orden DEF/15/2026. Comprueba en tu convocatoria que no han cambiado. ${fuente('def15', 'v')}</p>
  </section>

  <section class="bloque" id="fis-marcas">
    <h2>Mis marcas</h2>
    <p class="nota-graf">Apunta tus marcas cada dos o tres semanas. Con ellas calculamos tu nivel en cada prueba: por debajo del 70 % de la marca, principiante; hasta el 100 %, intermedio; por encima, avanzado.</p>
    ${recomendado ? `<p class="mm-reco">Tu nivel recomendado es <span class="nivel nivel-${recomendado}">${NOMBRE_NIVEL[recomendado]}</span>, el de tu prueba más floja.</p>` : ''}
    <ul class="mm">${PRUEBAS_FIS.map(filaMarca).join('')}</ul>
  </section>

  <section class="bloque" id="fis-planes">
    <h2>Planes por niveles</h2>
    <div class="niveles" role="tablist" aria-label="Nivel">${NIVELES.map(n => `<button type="button" role="tab" class="nivel-tab nivel-${n.id}" aria-selected="${n.id === nivelVista}" data-nivel="${n.id}"><span class="nt-n">${n.n}</span><span class="nt-r">${n.pj}</span></button>`).join('')}</div>
    <div class="plan-cab">
      <p>${N.d} ${N.semanas} semanas, ${N.dias} días por semana.${nivelVista === 'academia' ? ` Al terminar el año de formación te pedirán más: ${PRUEBAS_FIS.map(p => `${p.nombre.toLowerCase()}, ${fmtMarca(p, p.fin[sexo])}`).join('; ')}. En la escala de oficiales de Ingenieros de la Armada las marcas de formación son otras.` : ''}</p>
      <div class="plan-prog"><span class="k-n">${hechas} / ${total}</span><span class="k-l">sesiones hechas</span><span class="mm-barra"><span style="--w:${total ? (hechas / total * 100).toFixed(0) : 0}%"></span></span></div>
    </div>
    <ol class="semanas">${semanas.map(s => `<li class="semana${s.descarga ? ' descarga' : ''}">
      <details ${s.s.some(x => !d.hechas[x.id]) && !semanas.slice(0, s.w - 1).some(z => z.s.some(x => !d.hechas[x.id])) ? 'open' : ''}>
        <summary><span class="sem-n">Semana ${s.w}</span><span class="sem-r">${s.descarga ? 'Descarga y test' : `${s.s.length} sesiones`}</span><span class="sem-p">${s.s.filter(x => d.hechas[x.id]).length}/${s.s.length}</span></summary>
        <ul class="sesiones">${s.s.map(sesion).join('')}</ul></details></li>`).join('')}</ol>
    <p class="fp-src">Planes de elaboración propia: ${`<span class="estado estado-est">${ESTADO_FIS.e.txt}</span>`}</p>
  </section>

  ${carruselHTML('car-ejercicios', 'Biblioteca de ejercicios', BIBLIOTECA.filter(b => EJERCICIOS[b.k]).map(b => `<article class="ej">
      <div class="fp-anim" data-anim="${b.k}" data-alt="Animación: ${esc(b.n)}"></div>
      <p class="fp-cual">Para: ${b.para}</p><h3>${b.n}</h3>
      <ol class="ej-fases">${b.fases.map((f, i) => `<li><span class="ej-mini">${fotograma(b.k, i)}</span><span>${f}</span></li>`).join('')}</ol>
      <p><b>Técnica:</b> ${b.tec}</p>
      <p class="ej-prog"><span><b>Más fácil:</b> ${b.fac}</span><span><b>Más difícil:</b> ${b.dif}</span></p>
    </article>`), '<p class="car-sub">Cada ejercicio, animado y en fases. Desliza o usa las flechas.</p>')}

  <section class="bloque">
    <h2>Fuentes</h2>
    <ul class="fuentes">${Object.values(FUENTES_FIS).map(f => `<li><a href="${f.url}" rel="noopener noreferrer" target="_blank">${esc(f.t)}</a></li>`).join('')}</ul>
  </section>`;

  $$('.fp-anim', v).forEach(el => animar(el, el.dataset.anim));
  carruseles(v);

  const rehacer = () => { const y = scrollY; fisico(v); scrollTo({top: y}); };
  $$('[data-ir]', v).forEach(a => a.onclick = e => { e.preventDefault(); $('#' + a.dataset.ir, v)?.scrollIntoView({behavior: 'smooth'}); });
  $$('[data-sexo]', v).forEach(b => b.onclick = () => { d.sexo = b.dataset.sexo; guardar(d); rehacer(); });
  $$('[data-nivel]', v).forEach(b => b.onclick = () => { nivelVista = d.nivel = b.dataset.nivel; guardar(d); rehacer(); });
  $$('.mm-form', v).forEach(f => f.onsubmit = e => {
    e.preventDefault();
    const p = PRUEBAS_FIS.find(x => x.id === f.dataset.id), val = parsear(p, f.v.value);
    if (val == null) { f.v.setCustomValidity(p.unidad === 'tiempo' ? 'Escribe el tiempo como 11:38' : 'Escribe un número mayor que 0'); f.v.reportValidity(); f.v.oninput = () => f.v.setCustomValidity(''); return; }
    (d.marcas[p.id] ??= []).push([hoy(), val]);
    guardar(d); rehacer();
  });
  $$('[data-ses]', v).forEach(c => c.onchange = () => {
    if (c.checked) d.hechas[c.dataset.ses] = hoy(); else delete d.hechas[c.dataset.ses];
    guardar(d);
    c.closest('.ses').classList.toggle('hecha', c.checked);
    if (c.checked) c.closest('.ses').classList.add('pop');
    setTimeout(rehacer, 450);
  });
}
export {pararTodas};
