// Animaciones en canvas: chispas, sonar, disparo y trayectoria. Todas respetan «reducir movimiento»
// y se detienen solas cuando su vista deja de estar en pantalla.
import {$, $$, reducido} from '../ui.js';

function lienzo(caja, pintar) {
  if (!caja || reducido()) return;
  let c = $(':scope > canvas.fx', caja);
  if (c) return;
  c = document.createElement('canvas');
  c.className = 'fx'; c.setAttribute('aria-hidden', 'true');
  caja.append(c);
  const g = c.getContext('2d');
  let visible = false, id = 0;
  const bucle = t => {
    id = 0;
    if (!c.isConnected || !visible) return;
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    pintar(g, w, h, t);
    id = requestAnimationFrame(bucle);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !id) id = requestAnimationFrame(bucle); }).observe(c);
  return c;
}

export function chispas(caja) {
  const p = Array.from({length: 70}, () => ({x: Math.random(), y: Math.random(), v: .00002 + Math.random() * .00006, r: .6 + Math.random() * 1.8, f: Math.random() * 6}));
  lienzo(caja, (g, w, h, t) => {
    for (const q of p) {
      const y = ((q.y - t * q.v) % 1 + 1) % 1;
      g.fillStyle = `rgba(242,179,61,${.25 + .45 * Math.abs(Math.sin(t / 900 + q.f))})`;
      g.beginPath(); g.arc(q.x * w + Math.sin(t / 1500 + q.f) * 12, y * h, q.r, 0, 7); g.fill();
    }
  });
}

export function sonar(caja) {
  lienzo(caja, (g, w, h, t) => {
    const x = w * .8, y = h * .45, R = Math.max(w, h) * .55;
    g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const k = (t / 4200 + i / 4) % 1;
      g.strokeStyle = `rgba(116,200,232,${.5 * (1 - k)})`;
      g.beginPath(); g.arc(x, y, k * R, 0, 7); g.stroke();
    }
    const a = t / 2200, grad = g.createLinearGradient(x, y, x + Math.cos(a) * R, y + Math.sin(a) * R);
    grad.addColorStop(0, 'rgba(116,200,232,.45)'); grad.addColorStop(1, 'rgba(116,200,232,0)');
    g.strokeStyle = grad; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke();
    for (let i = 0; i < 9; i++) {
      const nx = ((i / 9 + t / 60000 * (1 + i % 3)) % 1.2 - .1) * w;
      const n = g.createRadialGradient(nx, h, 0, nx, h, 110);
      n.addColorStop(0, 'rgba(220,235,245,.14)'); n.addColorStop(1, 'rgba(220,235,245,0)');
      g.fillStyle = n; g.fillRect(nx - 110, h - 110, 220, 110);
    }
  });
}

// Trayectoria de la portada: el proyectil avanza con el scroll y enciende las fases.
export function trayectoria(v) {
  const s = $('.trayecto', v);
  if (!s || s.dataset.listo) return;
  s.dataset.listo = 1;
  const camino = $('.arco', s), bala = $('.bala', s), fases = $$('.fases li', s), L = camino.getTotalLength();
  camino.style.strokeDasharray = L;
  const pinta = () => {
    if (!s.isConnected || !s.offsetParent) return;
    const r = s.getBoundingClientRect();
    const k = reducido() ? 1 : Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / Math.max(1, r.height * .9)));
    const p = camino.getPointAtLength(k * L);
    camino.style.strokeDashoffset = L * (1 - k);
    bala.setAttribute('transform', `translate(${p.x} ${p.y})`);
    // Cada paso se enciende cuando el proyectil pasa por encima de su punto.
    for (const el of [...fases, ...$$('.paso-p', s)]) el.classList.toggle('on', p.x >= +el.dataset.x - 4 || k >= .99);
    s.classList.toggle('impacto', k >= .99);
  };
  addEventListener('scroll', pinta, {passive: true});
  addEventListener('resize', pinta);
  requestAnimationFrame(pinta);
}

export function contadores(v) {
  const els = $$('[data-cuenta]', v);
  const o = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    o.unobserve(e.target);
    const fin = +e.target.dataset.cuenta, t0 = performance.now();
    if (reducido()) { e.target.textContent = fin; return; }
    const paso = t => { const k = Math.min(1, (t - t0) / 1200); e.target.textContent = Math.round(fin * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }));
  els.forEach(e => o.observe(e));
}
