// Dibuja un guion fotograma a fotograma, lo sincroniza con la voz y lo codifica con el propio navegador.
import {mp4} from './mp4.js';
const W = 1280, H = 720, FPS = 30, Hz = 48000;
export const C = {papel: '#f4f5f7', alto: '#ffffff', tinta: '#0a5c91', banda: '#dcebf6', negro: '#1b1d20', gris: '#555b63', linea: '#c9ced5', oro: '#ffd43b', mal: '#b3261e', bien: '#22693a'};
const q = new URLSearchParams(location.search), {default: guion} = await import(`./guiones/${q.get('g')}.js`);
await Promise.all([['Barlow', 600, 'barlow-condensed-latin-600-normal'], ['Atkinson', 400, 'atkinson-hyperlegible-latin-400-normal'], ['Atkinson', 700, 'atkinson-hyperlegible-latin-700-normal']].map(async ([n, w, f]) => document.fonts.add(await new FontFace(n, `url(fuentes/${f}.woff2)`, {weight: String(w)}).load())));
const lienzo = document.querySelector('canvas'), c = lienzo.getContext('2d', {alpha: false});
const suave = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

// ---------- Tiempos: cada frase dura lo que su voz más una pausa ----------
const ac = new OfflineAudioContext(1, Hz, Hz), lineas = []; let T = 0;
for (const [e, es] of guion.escenas.entries()) for (const [i, l] of es.l.entries()) {
  const b = await ac.decodeAudioData(await (await fetch(`voz/${e}-${i}.wav`)).arrayBuffer());
  const pre = i ? .1 : .75, dur = pre + b.duration + (l.pausa ?? .45) + (i === es.l.length - 1 ? .5 : 0);
  lineas.push({e, i, t: T, pre, voz: b.duration, dur, b, s: l.s}); T += dur;
}
const total = T;

function pinta(t) {
  const li = lineas.findLast(l => l.t <= t) || lineas[0], es = guion.escenas[li.e], L = lineas.filter(l => l.e === li.e), t0 = L[0].t, fin = L.at(-1).t + L.at(-1).dur;
  c.globalAlpha = 1; c.fillStyle = C.papel; c.fillRect(0, 0, W, H);
  const g = {c, C, W, H, t: t - t0, n: li.i,
    /** Avance 0..1 de algo que aparece en la frase `i`, a la fracción `f` de su voz. */
    ap: (i, f = 0, d = .5) => { const l = L[i]; return l ? suave((t - l.t - l.pre - f * l.voz) / d) : 0; },
    txt(s, x, y, {t: z = 40, c: col = C.negro, a = 1, al = 'center', w = 700, f = 'Atkinson'} = {}) { if (a <= 0) return; c.globalAlpha = a; c.fillStyle = col; c.font = `${w} ${z}px ${f}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); c.globalAlpha = 1; },
    caja(x, y, w, h, {rel, bor, g: gr = 3, r = 8, a = 1} = {}) { if (a <= 0) return; c.globalAlpha = a; c.beginPath(); c.roundRect(x, y, w, h, r); if (rel) { c.fillStyle = rel; c.fill(); } if (bor) { c.strokeStyle = bor; c.lineWidth = gr; c.stroke(); } c.globalAlpha = 1; },
    /** Casilla con una cifra. */
    cel(s, x, y, {w = 74, h = 92, z = 58, rel = C.alto, bor = C.linea, col = C.negro, a = 1} = {}) { g.caja(x - w / 2, y - h / 2 + (1 - a) * 14, w, h, {rel, bor, a}); g.txt(s, x, y + 3 + (1 - a) * 14, {t: z, c: col, a}); },
    linea(x1, y1, x2, y2, {a = 1, col = C.tinta, g: gr = 4, punta = true} = {}) { if (a <= 0) return; const x = x1 + (x2 - x1) * a, y = y1 + (y2 - y1) * a, k = Math.atan2(y2 - y1, x2 - x1); c.strokeStyle = c.fillStyle = col; c.lineWidth = gr; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x, y); c.stroke(); if (punta) { c.beginPath(); c.moveTo(x + 8 * Math.cos(k), y + 8 * Math.sin(k)); for (const s of [2.5, -2.5]) c.lineTo(x + 14 * Math.cos(k + s), y + 14 * Math.sin(k + s)); c.fill(); } }
  };
  if (es.h) { g.caja(0, 0, W, 96, {rel: C.tinta, r: 0}); g.txt(es.h, 56, 51, {t: 48, f: 'Barlow', w: 600, al: 'left', c: '#fff'}); if (es.de) g.txt(es.de, W - 56, 51, {t: 26, w: 400, al: 'right', c: '#fff'}); }
  es.d(g);
  // Cambio de escena: fundido corto con el papel.
  const v = Math.max(1 - (t - t0) / .3, 1 - (fin - t) / .25); if (v > 0) { c.globalAlpha = Math.min(1, v); c.fillStyle = C.papel; c.fillRect(0, es.h ? 96 : 0, W, H); c.globalAlpha = 1; }
  // Avance por capítulos.
  c.fillStyle = C.linea; c.fillRect(0, H - 6, W, 6); c.fillStyle = C.oro; c.fillRect(0, H - 6, W * t / total, 6);
}
const manda = (f, d) => fetch(`/sale/${f}`, {method: 'POST', body: d});
const jpg = () => new Promise(r => lienzo.toBlob(r, 'image/jpeg', .85));
const hms = (t, ms) => { const m = Math.floor(t / 60), s = t - m * 60; return ms ? `00:${String(m).padStart(2, '0')}:${s.toFixed(3).padStart(6, '0')}` : `${m}:${String(Math.floor(s)).padStart(2, '0')}`; };

// Una muestra por frase, para revisar el dibujo sin codificar.
if (q.has('muestras')) { for (const l of lineas) { pinta(l.t + l.dur - .35); await manda(`m-${l.e}-${l.i}.jpg`, await jpg()); } }
else {
  const V = [], A = []; let cv, ca, fallo;
  const ev = new VideoEncoder({output: (k, m) => { cv ??= m?.decoderConfig?.description && new Uint8Array(m.decoderConfig.description.slice(0)); const d = new Uint8Array(k.byteLength); k.copyTo(d); V.push({d, dur: 1, clave: k.type === 'key', t: k.timestamp / 1e6}); }, error: e => { fallo = e; }});
  ev.configure({codec: 'avc1.640020', width: W, height: H, bitrate: 1_100_000, framerate: FPS, avc: {format: 'avc'}, latencyMode: 'quality'});
  const ea = new AudioEncoder({output: (k, m) => { ca ??= m?.decoderConfig?.description && new Uint8Array(m.decoderConfig.description.slice(0)); const d = new Uint8Array(k.byteLength); k.copyTo(d); A.push({d, dur: 1024, clave: true, t: k.timestamp / 1e6}); }, error: e => { fallo = e; }});
  ea.configure({codec: 'mp4a.40.2', sampleRate: Hz, numberOfChannels: 1, bitrate: 96000});
  const of = new OfflineAudioContext(1, Math.ceil(total * Hz), Hz);
  for (const l of lineas) { const s = of.createBufferSource(); s.buffer = l.b; s.connect(of.destination); s.start(l.t + l.pre); }
  const pcm = (await of.startRendering()).getChannelData(0); let pico = 0; for (const x of pcm) pico = Math.max(pico, Math.abs(x)); for (let i = 0; i < pcm.length; i++) pcm[i] *= .89 / pico;
  for (let i = 0; i < pcm.length; i += 4800) { const d = pcm.slice(i, i + 4800); const a = new AudioData({format: 'f32-planar', sampleRate: Hz, numberOfFrames: d.length, numberOfChannels: 1, timestamp: Math.round(i / Hz * 1e6), data: d}); ea.encode(a); a.close(); }
  await ea.flush();
  const N = Math.floor(total * FPS);
  for (let i = 0; i < N && !fallo; i++) {
    pinta(i / FPS); const f = new VideoFrame(lienzo, {timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS)}); ev.encode(f, {keyFrame: i % 60 === 0}); f.close();
    while (ev.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 2));
    if (i % 900 === 0) await manda('avance', `${i}/${N}`);
  }
  await ev.flush(); if (fallo) throw fallo;
  await manda(`${guion.id}.mp4`, mp4([{tipo: 'v', esc: FPS, w: W, h: H, cfg: cv, m: V}, {tipo: 'a', esc: Hz, canales: 1, cfg: ca, m: A}]));
  pinta(lineas[0].dur - .3); await manda(`${guion.id}.jpg`, await jpg());
  await manda(`${guion.id}.vtt`, 'WEBVTT\n\n' + lineas.map(l => `${hms(l.t + l.pre, 1)} --> ${hms(l.t + l.pre + l.voz + .2, 1)}\n${l.s}\n`).join('\n'));
  await manda(`${guion.id}.txt`, guion.escenas.map((e, i) => `${hms(lineas.find(l => l.e === i).t)} ${e.cap || e.h}`).join('\n') + `\nduracion ${hms(total)}\n`);
}
await manda('fin', 'ok');
