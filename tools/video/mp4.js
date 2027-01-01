// Contenedor MP4 mínimo: una pista H.264 y otra AAC, con el índice delante para que empiece a verse sin descargarlo entero.
const u8 = (...a) => Uint8Array.from(a), txt = s => Uint8Array.from(s, c => c.charCodeAt(0));
const u16 = n => u8(n >> 8 & 255, n & 255), u32 = n => u8(n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255);
const une = l => { const o = new Uint8Array(l.reduce((a, x) => a + x.length, 0)); let p = 0; for (const x of l) { o.set(x, p); p += x.length; } return o; };
const caja = (t, ...l) => { const c = une(l); return une([u32(c.length + 8), txt(t), c]); };
const llena = (t, v, f, ...l) => caja(t, u32((v << 24 | f) >>> 0), ...l);
const MATRIZ = une([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);
const desc = (tag, c) => une([u8(tag, 0x80, 0x80, 0x80, c.length), c]);

function pista(p, id, desp) {
  const dur = p.m.reduce((a, x) => a + x.dur, 0), ms = Math.round(dur / p.esc * 1000), v = p.tipo === 'v';
  const stts = []; for (const x of p.m) { const u = stts.at(-1); if (u && u[1] === x.dur) u[0]++; else stts.push([1, x.dur]); }
  const ent = v ? caja('avc1', new Uint8Array(6), u16(1), new Uint8Array(16), u16(p.w), u16(p.h), u32(0x480000), u32(0x480000), u32(0), u16(1), new Uint8Array(32), u16(24), u16(0xffff), caja('avcC', p.cfg))
    : caja('mp4a', new Uint8Array(6), u16(1), new Uint8Array(8), u16(p.canales), u16(16), u32(0), u32(p.esc * 65536), llena('esds', 0, 0, desc(3, une([u16(id), u8(0), desc(4, une([u8(0x40, 0x15, 0, 0, 0), u32(128000), u32(128000), desc(5, p.cfg)])), desc(6, u8(2))]))));
  const stbl = caja('stbl', llena('stsd', 0, 0, u32(1), ent), llena('stts', 0, 0, u32(stts.length), ...stts.flatMap(([n, d]) => [u32(n), u32(d)])),
    ...v ? [(k => llena('stss', 0, 0, u32(k.length), ...k.map(u32)))(p.m.flatMap((x, i) => x.clave ? [i + 1] : []))] : [],
    llena('stsc', 0, 0, u32(1), u32(1), u32(1), u32(1)), llena('stsz', 0, 0, u32(0), u32(p.m.length), ...p.m.map(x => u32(x.d.length))), llena('stco', 0, 0, u32(p.m.length), ...p.m.map(x => u32(x.pos + desp))));
  return {ms, b: caja('trak', llena('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(ms), new Uint8Array(8), u16(0), u16(0), u16(v ? 0 : 0x100), u16(0), MATRIZ, u32((p.w || 0) * 65536), u32((p.h || 0) * 65536)),
    caja('mdia', llena('mdhd', 0, 0, u32(0), u32(0), u32(p.esc), u32(dur), u16(0x4CA1), u16(0)), llena('hdlr', 0, 0, u32(0), txt(v ? 'vide' : 'soun'), new Uint8Array(12), txt('Casilla\0')),
      caja('minf', v ? llena('vmhd', 0, 1, new Uint8Array(8)) : llena('smhd', 0, 0, u32(0)), caja('dinf', llena('dref', 0, 0, u32(1), llena('url ', 0, 1))), stbl)))};
}
/** `ps`: pistas {tipo, esc, cfg, m: [{d, dur, clave, t}]}. Las muestras se intercalan por tiempo. */
export function mp4(ps) {
  const todas = ps.flatMap(p => p.m.map(x => ({x, s: x.t}))).sort((a, b) => a.s - b.s); let pos = 0;
  for (const {x} of todas) { x.pos = pos; pos += x.d.length; }
  const ftyp = caja('ftyp', txt('isom'), u32(512), txt('isomiso2avc1mp41'));
  const moov = d => { const t = ps.map((p, i) => pista(p, i + 1, d)); return caja('moov', llena('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(Math.max(...t.map(x => x.ms))), u32(0x10000), u16(0x100), new Uint8Array(10), MATRIZ, new Uint8Array(24), u32(ps.length + 1)), ...t.map(x => x.b)); };
  const largo = moov(0).length; // el tamaño no depende del desplazamiento
  return une([ftyp, moov(ftyp.length + largo + 8), u32(pos + 8), txt('mdat'), ...todas.map(({x}) => x.d)]);
}
