// Borrar el progreso de toda la academia. Se abre desde cualquier botón con data-borrar-todo.
import {borrarTodo, exportarTodo, dia} from '../estudio/datos.js';
import {$} from '../ui.js';

const AVISO = 'academia-borrado';

const descargar = () => {
  const u = URL.createObjectURL(new Blob([exportarTodo()], {type: 'application/json'}));
  Object.assign(document.createElement('a'), {href: u, download: `academia-progreso-${dia()}.json`}).click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
};

function abrir() {
  const dl = document.createElement('dialog');
  dl.className = 'borrado'; dl.setAttribute('aria-labelledby', 'borrado-t');
  dl.innerHTML = `<h2 id="borrado-t">¿Borrar todo tu progreso?</h2>
    <p>Se pondrán a cero Ingenieros, ITA Armada, A2 AGE, el laboratorio y tus marcas físicas, solo en este navegador. No se puede deshacer.</p>
    <label class="borrado-op"><input type="checkbox"> <span>Borrar también mis notas, subrayados, favoritos y ejercicios propios</span></label>
    <p class="borrado-copia">Si dudas, guarda antes una copia. Se recupera desde «Mi avance». <button type="button" class="enlace-copia" data-copia>Descargar copia</button></p>
    <p role="status" class="sr"></p>
    <div class="cta"><button type="button" class="btn btn-sec" data-no autofocus>Cancelar</button><button type="button" class="btn btn-borrar" data-si>Borrar progreso</button></div>`;
  document.body.append(dl);
  dl.addEventListener('close', () => dl.remove());
  dl.addEventListener('click', e => {
    if (e.target === dl || e.target.closest('[data-no]')) return dl.close();
    if (e.target.closest('[data-copia]')) { descargar(); $('[role=status]', dl).textContent = 'Copia descargada.'; return; }
    if (!e.target.closest('[data-si]')) return;
    // Recargar vacía también lo que cada sección tiene en memoria; si no, volvería a guardarse.
    document.body.dataset.borrando = 1;
    borrarTodo($('input', dl).checked);
    try { sessionStorage.setItem(AVISO, 1); } catch { /* modo privado */ }
    location.reload();
  });
  dl.showModal();
}

export function borrado() {
  document.addEventListener('click', e => { if (e.target.closest('[data-borrar-todo]')) abrir(); });
  let hecho = null;
  try { hecho = sessionStorage.getItem(AVISO); sessionStorage.removeItem(AVISO); } catch { /* modo privado */ }
  if (!hecho) return;
  const p = Object.assign(document.createElement('p'), {className: 'borrado-hecho'});
  p.setAttribute('role', 'status');
  document.body.append(p);
  setTimeout(() => { p.textContent = 'Progreso borrado. Empiezas de cero.'; }, 100);
  setTimeout(() => p.remove(), 6000);
}
