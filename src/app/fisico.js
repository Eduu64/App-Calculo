// Vista de preparación física: pruebas, marcas propias, planes por niveles y biblioteca animada.
import {PRUEBAS_FIS, NIVELES, BIBLIOTECA, FUENTES_FIS, ESTADO_FIS, nivelDe, fmtMarca, plan} from './data/fisico.js';
import {animar, figura, fotograma, pararTodas, EJERCICIOS} from './fisico-anim.js';
import {$, $$, esc, fmt, carruselHTML, carruseles} from './ui.js';
import {hoy} from './store.js';
import {sanear} from './estudio/datos.js';
import {esFecha, calendario, partes, dosis, lineas, cambios, metas, consejo, ics, sumar, lunes, entre, semanal, DIAS} from './data/fisico-diario.js';
import {personaje} from './arte.js';

const KEY = 'cipet.fisico';
const vacio = () => ({sexo: 'H', marcas: {}, hechas: {}, nivel: null});
const FECHA = {test: esFecha};
/** Lee el registro y descarta lo que no tenga la forma esperada. */
function leer() {
  let d; try { d = sanear(vacio(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return vacio(); }
  const nivel = x => NIVELES.some(n => n.id === x), p = d.diario;
  if (d.sexo !== 'M') d.sexo = 'H';
  if (!nivel(d.nivel)) d.nivel = null;
  for (const k in d.marcas) d.marcas[k] = Array.isArray(d.marcas[k]) ? d.marcas[k].filter(m => Array.isArray(m) && FECHA.test(m[0]) && Number.isFinite(m[1])) : [];
  if (d.esf && typeof d.esf !== 'object') delete d.esf;
  if (p && !(nivel(p.nivel) && Array.isArray(p.dias) && p.dias.length && p.dias.every(x => Number.isInteger(x) && x >= 0 && x < 7) && FECHA.test(p.ini) && (!p.examen || FECHA.test(p.examen)))) delete d.diario;
  return d;
}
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

const fechaLarga = f => new Date(f + 'T12:00').toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'}), Mayus = t => t.replace(/^./, c => c.toUpperCase());
const RESTO = {movilidad: ['Movilidad suave', 'Diez o quince minutos: cadera, hombros y gemelos, sin cansarte. Un paseo también vale.'], descanso: ['Descanso', 'Hoy no toca entrenar. El cuerpo mejora mientras descansa: duerme bien y come con normalidad.'], examen: ['Día de las pruebas', 'Desayuna lo de siempre, llega con tiempo y calienta 15 minutos. Lleva la documentación y el certificado médico.']};
const ESF = [['facil', 'Fácil'], ['bien', 'Bien'], ['duro', 'Dura']];
let diaVista = null, editar = false;

/** Formulario del planning: nivel, días, inicio y fecha de las pruebas. */
function montarHTML(d, nivel) {
  const c = d.diario || {nivel, dias: [0, 2, 4], ini: hoy(), examen: ''};
  return `<form class="fd-form" novalidate><div class="fd-dias" role="group" aria-label="Días en los que puedes entrenar"><p>¿Qué días puedes entrenar?</p><div class="chips">${DIAS.map((n, i) => `<button type="button" class="chip" data-dia="${i}" aria-pressed="${c.dias.includes(i)}">${Mayus(n)}</button>`).join('')}</div></div>
    <label>Nivel <select name="nivel">${NIVELES.map(n => `<option value="${n.id}"${n.id === c.nivel ? ' selected' : ''}>${n.n}, ${n.dias} días por semana</option>`).join('')}</select></label>
    <label>Empiezo el <input type="date" name="ini" value="${c.ini}" required></label>
    <label>Fecha de las pruebas <input type="date" name="examen" value="${c.examen}"></label>
    <p class="fd-av" role="status">Si aún no sabes la fecha de las pruebas, déjala vacía.</p>
    <div class="cta"><button class="btn btn-main">${d.diario ? 'Guardar los cambios' : 'Crear mi planning'}</button>${d.diario ? '<button type="button" class="btn btn-sec" data-cancela>Cancelar</button>' : ''}</div></form>`;
}
const pasos = l => `<ul class="fd-cal">${l.map(([q, c]) => `<li><span>${q}</span><span>${c}</span></li>`).join('')}</ul>`;
const bloque = (b, d) => { const c = dosis(b, d.marcas, d.sexo); return `<li><div class="fd-bn"><b>${b.n}</b>${b.q ? `<span>${b.q}</span>` : ''}</div><div class="fd-bd"><b>${c.dosis}</b>${c.ritmo ? `<span>${c.ritmo}</span>` : ''}</div><dl><div><dt>Descanso</dt><dd>${c.pausa || 'No hay'}</dd></div><div><dt>Esfuerzo</dt><dd>${b.e} de 10</dd></div></dl></li>`; };
/** Objetivo de la semana, qué cambia, marcas de referencia y el mapa del planning entero. */
function semanaHTML(d, x, cal) {
  const cam = cambios(x.nivel, x.w), ms = metas(d.marcas, d.sexo, x.sem, x.total), porSem = [];
  for (const z of cal) { const s = porSem[z.sem - 1] ??= {n: z.sem, f: z.f, fase: z.fase.n, min: 0, tot: 0, ok: 0}; if (z.s) { s.min += partes(z.s).min; s.tot++; if (d.hechas[z.s.id]) s.ok++; } }
  const max = Math.max(...porSem.map(s => s.min), 1);
  return `<div class="fd-obj"><div><h3>Semana ${x.sem}, fase de ${x.fase.n.toLowerCase()}</h3><p>${x.fase.o}</p>${cam.length ? `<h4>Qué cambia respecto a la anterior</h4><ul>${cam.slice(0, 5).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</div>
    <div><h3>Marcas de referencia</h3><table class="fd-me"><thead><tr><th scope="col">Prueba</th><th scope="col">Tu marca</th><th scope="col">Esta semana</th><th scope="col">Piden</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${m.p.nombre}</th><td>${m.mia === null ? 'Sin apuntar' : fmtMarca(m.p, m.mia)}</td><td>${m.mia === null ? '' : m.llega ? 'Mantenerla' : `<b>${fmtMarca(m.p, m.meta)}</b>`}</td><td>${fmtMarca(m.p, m.p.marca[d.sexo])}</td></tr>`).join('')}</tbody></table>
      <p class="fd-nt">Reparten por semanas lo que te falta hasta la marca que piden, con algo de margen. Son una guía: cada cuerpo mejora a su ritmo.</p></div></div>
    <details class="fd-map"><summary>Ver el planning entero, ${porSem.length} semanas</summary><ol>${porSem.map(s => `<li><button type="button" data-f="${s.f}"${s.n === x.sem ? ' aria-current="true"' : ''}><b>Semana ${s.n}</b><span>${s.fase}</span><i aria-hidden="true"><i style="width:${s.min / max * 100}%"></i></i><small>${s.tot ? `${s.min} min, ${s.ok} de ${s.tot} hechas` : 'Descanso'}</small></button></li>`).join('')}</ol></details>`;
}
/** Planning diario: la sesión del día elegido y la semana completa. */
function diarioHTML(d, nivel) {
  if (!d.diario || editar) return `<section class="fd" id="fis-hoy"><h2>${d.diario ? 'Cambiar mi planning' : 'Monta tu planning diario'}</h2><p>Dinos qué días puedes y te decimos qué hacer cada día, con calentamiento, minutos y tus ritmos.</p>${montarHTML(d, nivel)}</section>`;
  const cal = calendario(d.diario), H = hoy(), mapa = new Map(cal.map(x => [x.f, x])), ini = cal[0].f, fin = cal.at(-1).f;
  if (!diaVista || !mapa.has(diaVista)) diaVista = H < ini ? ini : H > fin ? fin : H;
  const x = mapa.get(diaVista), l0 = lunes(diaVista), sem = Array.from({length: 7}, (_, i) => sumar(l0, i)), hecha = x.s && d.hechas[x.s.id], esf = d.esf || {}, P = x.s && partes(x.s);
  const ses = cal.filter(z => z.s), hechas = ses.filter(z => d.hechas[z.s.id]).length, con = consejo(cal, x.clave, esf), sig = x.s ? null : cal.find(z => z.f > x.f && z.s);
  const cuando = diaVista === H ? 'Hoy' : diaVista === sumar(H, 1) ? 'Mañana' : diaVista === sumar(H, -1) ? 'Ayer' : '';
  const titulo = x.s ? x.s.t : RESTO[x.tipo][0];
  const ex = d.diario.examen, faltan = ex ? entre(H, ex) : -1;
  return `<section class="fd" id="fis-hoy">
    <div class="fd-cab"><p>${H > fin ? 'Has llegado al final del planning.' : `Semana ${x.sem} de ${x.total}, nivel ${NOMBRE_NIVEL[x.nivel].toLowerCase()}${x.descarga ? ', de descarga' : ''}.`}${faltan > 0 ? ` ${faltan === 1 ? 'Las pruebas son mañana.' : `Quedan ${faltan} días para las pruebas.`}` : ''}</p><p><b>${hechas}</b> de ${ses.length} sesiones hechas</p></div>
    <div class="fd-hoy${hecha ? ' hecha' : ''}"><div class="fd-tx"><p class="fd-f">${cuando ? `<b>${cuando}</b>, ${fechaLarga(diaVista)}` : `<b>${Mayus(fechaLarga(diaVista))}</b>`}</p><h2>${titulo}</h2>
      ${x.s ? `<p class="fd-min">Unos ${P.min} minutos</p><ol class="fd-p"><li><b>1. Calienta, ${P.antes[0]} minutos</b>${pasos(P.antes[1])}</li><li><b>2. Entrena</b><ol class="fd-bl">${x.s.bl.map(b => bloque(b, d)).join('')}</ol><p class="fd-nt">Esfuerzo de 1 a 10: en un 7 acabas la serie pudiendo hacer dos o tres repeticiones más; un 10 es no poder ni una.${/pct|prueba/.test(Object.keys(x.s.bl[0]).join()) || x.s.tipo === 'carrera' ? ` Las cifras salen de ${Object.values(d.marcas).some(m => m.length) ? 'tus marcas y, donde no las hay, de las que piden.' : 'las marcas que piden. Apunta las tuyas y se ajustan.'}` : ''}</p></li><li><b>3. Vuelve a la calma, ${P.despues[0]} minutos</b>${pasos(P.despues[1])}</li></ol>
      ${hecha ? `<div class="fd-e" role="group" aria-label="Cómo ha ido"><span>Sesión hecha. ¿Cómo ha sido?</span>${ESF.map(([k, n]) => `<button type="button" class="chip" data-esf="${k}" aria-pressed="${esf[x.s.id] === k}">${n}</button>`).join('')}<button type="button" class="enlace-btn" data-deshacer>Quitar la marca</button></div>` : `<div class="cta"><button type="button" class="btn btn-main" data-hecha>Marcar como hecha</button></div>`}`
      : `<p>${RESTO[x.tipo][1]}</p>${sig ? `<p class="fd-sig">Próxima sesión: <button type="button" class="enlace-btn" data-f="${sig.f}">${sig.s.t}, ${fechaLarga(sig.f)}</button></p>` : ''}`}</div>
      <div class="fd-an">${(x.s ? [...new Set(x.s.bl.map(b => b.k).filter(Boolean))].slice(0, 2) : []).map(k => `<div class="fp-anim" data-anim="${k}" data-alt="Animación del ejercicio"></div>`).join('')}</div></div>
    ${con ? `<div class="fd-con"><p>${con.t}</p>${con.k === 'repetir' ? `<button type="button" class="btn btn-sec" data-rep="${x.clave}">Repetir esta semana</button>` : '<a class="btn btn-sec" href="#/fisico" data-ir="fis-marcas">Apuntar mis marcas</a>'}</div>` : ''}
    <div class="fd-nav"><button type="button" class="btn btn-sec" data-f="${sumar(l0, -7) < ini ? ini : sumar(l0, -7)}" ${l0 <= ini ? 'disabled' : ''}>Semana anterior</button>${diaVista !== H && mapa.has(H) ? '<button type="button" class="btn btn-sec" data-f="' + H + '">Ir a hoy</button>' : ''}<button type="button" class="btn btn-sec" data-f="${sumar(l0, 7)}" ${sumar(l0, 7) > fin ? 'disabled' : ''}>Semana siguiente</button></div>
    <ol class="fd-sem" aria-label="Semana">${sem.map(f => { const z = mapa.get(f), ok = z?.s && d.hechas[z.s.id]; return `<li class="${z?.s ? `t-${z.s.tipo}` : z?.tipo === 'examen' ? 't-test' : ''}${ok ? ' ok' : ''}">${z ? `<button type="button" data-f="${f}" aria-pressed="${f === diaVista}"${f === H ? ' aria-current="date"' : ''}>` : '<div>'}<span class="fd-d">${DIAS[semanal(f)].slice(0, 3)} <b>${Number(f.slice(8))}</b></span><span class="fd-t">${z ? z.s ? z.s.t : RESTO[z.tipo][0] : 'Fuera del plan'}</span><small>${ok ? 'Hecha' : z?.s ? `${partes(z.s).min} min` : ''}</small>${z ? '</button>' : '</div>'}</li>`; }).join('')}</ol>
    ${semanaHTML(d, x, cal)}
    <div class="fd-ac"><button type="button" class="btn btn-sec" data-ics>Llevarlo a mi calendario</button><button type="button" class="btn btn-sec" data-imp>Imprimir la semana</button><button type="button" class="enlace-btn" data-edita>Cambiar días, nivel o fechas</button></div></section>`;
}
function atarDiario(v, d, rehacer) {
  const S = $('#fis-hoy', v), F = $('form', S);
  if (F) {
    const av = $('.fd-av', S);
    $$('[data-dia]', S).forEach(b => { b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
    $('[data-cancela]', S)?.addEventListener('click', () => { editar = false; rehacer(); });
    F.onsubmit = e => {
      e.preventDefault(); const dias = $$('[data-dia][aria-pressed=true]', S).map(b => Number(b.dataset.dia)), ini = F.ini.value, examen = F.examen.value;
      const mal = !dias.length ? 'Elige al menos un día.' : !ini ? 'Pon la fecha en la que empiezas.' : examen && entre(ini, examen) < 3 ? 'La fecha de las pruebas tiene que ser al menos tres días después del inicio.' : examen && entre(ini, examen) > 420 ? 'El planning llega como mucho a 60 semanas. Acerca la fecha o déjala vacía.' : '';
      if (mal) { av.textContent = mal; av.classList.add('mal'); return; }
      d.diario = {nivel: F.nivel.value, dias, ini, examen, rep: d.diario?.nivel === F.nivel.value ? d.diario.rep || {} : {}}; editar = false; diaVista = null; guardar(d); rehacer();
    };
    return;
  }
  const cal = calendario(d.diario), x = cal.find(z => z.f === diaVista);
  $$('[data-f]', S).forEach(b => { b.onclick = () => { diaVista = b.dataset.f; rehacer(); $(`#fis-hoy .fd-sem [data-f="${diaVista}"]`, v)?.focus({preventScroll: true}); }; });
  const clic = (s, fn) => $(s, S)?.addEventListener('click', fn);
  clic('[data-hecha]', () => { d.hechas[x.s.id] = hoy(); guardar(d); rehacer(); $('[data-esf]', v)?.focus({preventScroll: true}); });
  clic('[data-deshacer]', () => { delete d.hechas[x.s.id]; if (d.esf) delete d.esf[x.s.id]; guardar(d); rehacer(); });
  $$('[data-esf]', S).forEach(b => { b.onclick = () => { (d.esf ??= {})[x.s.id] = b.dataset.esf; guardar(d); rehacer(); }; });
  clic('[data-rep]', e => { const r = d.diario.rep ??= {}; r[e.currentTarget.dataset.rep] = 1; guardar(d); rehacer(); });
  clic('[data-edita]', () => { editar = true; rehacer(); $('#fis-hoy', v)?.scrollIntoView(); });
  clic('[data-imp]', () => { document.body.classList.add('imprime-plan'); print(); document.body.classList.remove('imprime-plan'); });
  clic('[data-ics]', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(cal, d.marcas, d.sexo)], {type: 'text/calendar'})); a.download = 'planning-fisico.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
}

let nivelVista = null;

export function fisico(v) {
  pararTodas();
  const d = leer();
  const sexo = d.sexo, ella = sexo === 'M'; figura(sexo);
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
      <div class="ses-txt"><h4>${x.t}</h4><ul>${lineas(x, d.marcas, sexo).map(i => `<li>${i}</li>`).join('')}</ul></div>
      <div class="ses-ej" aria-hidden="true">${[...new Set(x.bl.map(b => b.k).filter(Boolean))].slice(0, 3).map(k => `<span class="ses-mini">${fotograma(k, 0)}</span>`).join('')}</div>
    </li>`;

  v.innerHTML = `
  <section class="fis-hero">
    <div>
      <h1>Preparación física</h1>
      <div class="chips fis-sexo" role="group" aria-label="Marcas y figura de">${[['H', 'Hombres'], ['M', 'Mujeres']].map(([k, l]) => `<button type="button" class="chip" data-sexo="${k}" aria-pressed="${sexo === k}">${l}</button>`).join('')}</div>
      <p class="lead">Las cinco pruebas de ingreso explicadas con animaciones, tus marcas guardadas en este navegador y un planning que te dice qué hacer cada día hasta las pruebas.</p>
      <div class="cta"><a class="btn btn-main" href="#/fisico" data-ir="fis-hoy">${d.diario ? 'Ver qué toca hoy' : 'Montar mi planning'}</a><a class="btn btn-sec" href="#/fisico" data-ir="fis-marcas">Apuntar mis marcas</a></div>
    </div>
    <div class="fis-hero-art"><div class="fp-anim fis-grande" data-anim="flexiones" data-alt="${ella ? 'Una' : 'Un'} soldado haciendo flexiones"></div><div class="fp-anim fis-grande" data-anim="carrera" data-alt="${ella ? 'Una' : 'Un'} soldado corriendo"></div></div>
  </section>

  ${diarioHTML(d, recomendado || nivelVista)}

  <aside class="salud">${personaje('newton', 'firme')}<div><h2>Antes de empezar</h2>
    <p>Estos planes son orientativos y no sustituyen a un profesional. Si llevas tiempo sin entrenar, tienes alguna lesión o una enfermedad, pasa antes un reconocimiento médico. Para presentarte a las pruebas necesitarás además el certificado médico oficial que pida la convocatoria.</p>
    <p>Deja de entrenar y consulta si notas dolor en el pecho, mareo o un dolor en una articulación que no se va al parar.</p>
    ${ella ? '<p>La regla no obliga a parar: si un día te encuentras peor, cambia la sesión dura por una suave. Si se te retira varios meses al subir el entrenamiento, consulta con tu médico.</p>' : ''}<p class="fp-src">${fuente('def420', 'v')}</p></div></aside>

  <section class="bloque" id="fis-pruebas">
    <div class="fis-cab"><h2>Las cinco pruebas de ingreso, ${ella ? 'mujeres' : 'hombres'}</h2></div>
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
    <h2>Los planes completos, semana a semana</h2>
    <div class="niveles" role="tablist" aria-label="Nivel">${NIVELES.map(n => `<button type="button" role="tab" class="nivel-tab nivel-${n.id}" aria-selected="${n.id === nivelVista}" data-nivel="${n.id}"><span class="nt-n">${n.n}</span><span class="nt-r">${n.pj}</span></button>`).join('')}</div>
    <div class="plan-cab">
      <p>${N.d} ${N.semanas} semanas, ${N.dias} días por semana.${nivelVista === 'academia' ? ` Al terminar el año de formación te pedirán más: ${PRUEBAS_FIS.map(p => `${p.nombre.toLowerCase()}, ${fmtMarca(p, p.fin[sexo])}`).join('; ')}. En la escala de oficiales de Ingenieros de la Armada las marcas de formación son otras.` : ''}</p>
      <div class="plan-prog"><span class="k-n">${hechas} / ${total}</span><span class="k-l">sesiones hechas</span><span class="mm-barra"><span style="--w:${total ? (hechas / total * 100).toFixed(0) : 0}%"></span></span></div>
    </div>
    <ol class="semanas">${semanas.map(s => `<li class="semana${s.descarga ? ' descarga' : ''}">
      <details ${s.s.some(x => !d.hechas[x.id]) && !semanas.slice(0, s.w - 1).some(z => z.s.some(x => !d.hechas[x.id])) ? 'open' : ''}>
        <summary><span class="sem-n">Semana ${s.w}</span><span class="sem-r">${s.descarga ? 'Descarga y test' : `${s.fase.n}, ${s.s.length} sesiones`}</span><span class="sem-p">${s.s.filter(x => d.hechas[x.id]).length}/${s.s.length}</span></summary>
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
  atarDiario(v, d, rehacer);
  $$('[data-ir]', v).forEach(a => a.onclick = e => { e.preventDefault(); $('#' + a.dataset.ir, v)?.scrollIntoView({behavior: 'smooth'}); });
  $$('[data-sexo]', v).forEach(b => b.onclick = () => { d.sexo = b.dataset.sexo; guardar(d); rehacer(); $(`[data-sexo=${d.sexo}]`, v)?.focus({preventScroll: true}); });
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
