// Ilustraciones propias en SVG. Un único estilo: trazo de tinta de 3 px con
// remates redondos, rellenos planos de la paleta y cabezas grandes de caricatura.
const INK = 'var(--ink)';
const S = `stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;

const bocas = {
  feliz: `<path d="M86 116 Q100 130 114 116" fill="none" ${S}/>`,
  firme: `<path d="M88 119 L112 119" fill="none" ${S}/>`,
  sorpresa: `<ellipse cx="100" cy="120" rx="6" ry="8" fill="var(--ink)"/>`,
  triste: `<path d="M87 124 Q100 112 113 124" fill="none" ${S}/>`
};

function cara(mood = 'feliz', gafas = false) {
  const ojos = mood === 'sorpresa'
    ? `<circle cx="84" cy="94" r="8" fill="#fff" ${S}/><circle cx="116" cy="94" r="8" fill="#fff" ${S}/><circle cx="84" cy="94" r="3" fill="${INK}"/><circle cx="116" cy="94" r="3" fill="${INK}"/>`
    : `<ellipse cx="84" cy="95" rx="5" ry="6.5" fill="${INK}"/><ellipse cx="116" cy="95" rx="5" ry="6.5" fill="${INK}"/><circle cx="86" cy="93" r="1.6" fill="#fff"/><circle cx="118" cy="93" r="1.6" fill="#fff"/>`;
  const cejas = mood === 'triste'
    ? `<path d="M76 82 L90 86 M124 82 L110 86" ${S}/>`
    : mood === 'firme' ? `<path d="M75 84 L91 82 M125 84 L109 82" ${S}/>` : `<path d="M76 83 Q84 78 92 82 M108 82 Q116 78 124 83" fill="none" ${S}/>`;
  const lentes = gafas ? `<g fill="none" ${S}><circle cx="84" cy="95" r="12"/><circle cx="116" cy="95" r="12"/><path d="M96 95 L104 95"/></g>` : '';
  return `${ojos}${lentes}${cejas}<path d="M100 100 Q96 108 102 109" fill="none" ${S}/><circle cx="74" cy="110" r="5" fill="#e98c74" opacity=".55"/><circle cx="126" cy="110" r="5" fill="#e98c74" opacity=".55"/>${bocas[mood] ?? bocas.feliz}`;
}

function cuerpo(color = 'var(--olive)') {
  return `<path d="M52 222 Q52 158 100 152 Q148 158 148 222 Z" fill="${color}" ${S}/>
  <path d="M84 154 L100 176 L116 154" fill="var(--khaki)" ${S}/>
  <path d="M100 176 L100 222" ${S}/><circle cx="100" cy="190" r="2.5" fill="${INK}"/><circle cx="100" cy="206" r="2.5" fill="${INK}"/>
  <rect x="64" y="186" width="20" height="14" rx="2" fill="none" ${S}/><rect x="116" y="186" width="20" height="14" rx="2" fill="none" ${S}/>`;
}
const cabeza = `<circle cx="58" cy="104" r="9" fill="var(--skin)" ${S}/><circle cx="142" cy="104" r="9" fill="var(--skin)" ${S}/><circle cx="100" cy="100" r="42" fill="var(--skin)" ${S}/>`;

const PJ = {
  // La teniente Integral: Matemáticas. Boina, gafas y unos prismáticos colgados al cuello.
  integral: mood => `${cuerpo()}${cabeza}
    <path d="M62 82 Q60 52 100 50 Q140 52 140 78 Q122 66 100 68 Q80 70 62 82 Z" fill="#2b2a24" ${S}/>
    <path d="M58 74 Q92 40 146 62 Q150 72 138 74 Q100 58 62 84 Z" fill="var(--olive-dark)" ${S}/>
    <circle cx="128" cy="62" r="5" fill="var(--signal)" ${S}/>
    ${cara(mood, true)}
    <path d="M84 156 Q80 170 84 182M116 156 Q120 170 116 182" fill="none" stroke="#2b2a24" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="74" y="178" width="22" height="32" rx="7" fill="#2b2a24" ${S}/><rect x="104" y="178" width="22" height="32" rx="7" fill="#2b2a24" ${S}/>
    <rect x="92" y="186" width="16" height="12" rx="3" fill="var(--olive-dark)" ${S}/><circle cx="100" cy="183" r="4" fill="var(--signal)" ${S}/>
    <rect x="76" y="198" width="18" height="10" rx="4" fill="var(--olive)" ${S}/><rect x="106" y="198" width="18" height="10" rx="4" fill="var(--olive)" ${S}/>
    <path d="M80 184 Q85 181 90 184M110 184 Q115 181 120 184" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>
    <circle cx="70" cy="204" r="10" fill="var(--skin)" ${S}/><circle cx="130" cy="204" r="10" fill="var(--skin)" ${S}/>`,
  // El sargento Newton: Física. Casco con manzana y bigote.
  newton: mood => `${cuerpo()}${cabeza}
    <path d="M54 92 Q54 46 100 44 Q146 46 146 92 Z" fill="var(--olive-dark)" ${S}/>
    <path d="M48 92 L152 92" ${S} stroke-width="5"/>
    <path d="M100 44 Q103 30 112 26" fill="none" ${S}/><path d="M104 32 Q114 22 122 30 Q112 36 104 32 Z" fill="var(--olive)" ${S}/>
    <circle cx="96" cy="34" r="12" fill="var(--alert)" ${S}/>
    ${cara(mood)}
    <path d="M82 108 Q92 102 100 108 Q108 102 118 108 Q110 116 100 111 Q90 116 82 108 Z" fill="#5b3b25" ${S} stroke-width="2"/>
    <path d="M28 214 L74 214 L28 184 Z" fill="var(--khaki)" ${S}/><rect x="36" y="186" width="14" height="14" rx="2" transform="rotate(33 43 193)" fill="var(--contour)" ${S}/>`,
  // El cabo Speak: Inglés. Gorra, cascos con micrófono y bocadillo.
  speak: mood => `${cuerpo('var(--contour)')}${cabeza}
    <path d="M60 84 Q60 52 100 52 Q140 52 140 84 Z" fill="var(--olive-dark)" ${S}/>
    <path d="M128 80 Q160 80 166 88 Q150 92 128 88 Z" fill="var(--olive-dark)" ${S}/>
    <path d="M56 104 Q56 46 100 46 Q144 46 144 104" fill="none" ${S} stroke-width="5"/>
    <rect x="46" y="94" width="16" height="24" rx="6" fill="var(--signal)" ${S}/><rect x="138" y="94" width="16" height="24" rx="6" fill="var(--signal)" ${S}/>
    <path d="M54 118 Q60 136 84 130" fill="none" ${S}/><circle cx="86" cy="130" r="4" fill="${INK}"/>
    ${cara(mood)}
    <path d="M150 20 h44 a8 8 0 0 1 8 8 v24 a8 8 0 0 1 -8 8 h-26 l-12 12 v-12 h-6 a8 8 0 0 1 -8 -8 v-24 a8 8 0 0 1 8 -8 z" fill="var(--paper-hi)" ${S}/>
    <text x="172" y="46" text-anchor="middle" font-family="var(--display)" font-weight="800" font-size="20" fill="${INK}">Hi!</text>`
};

export function personaje(nombre, mood = 'feliz', etiqueta = '') {
  const label = etiqueta ? `role="img" aria-label="${etiqueta}"` : 'aria-hidden="true"';
  return `<svg class="pj pj-${nombre}" viewBox="0 0 210 226" ${label}>${PJ[nombre](mood)}</svg>`;
}

// Escena del héroe: plano topográfico, trayectoria parabólica y objetivo en la cota.
export function heroe() {
  const curvas = [
    'M318 330 C300 260 352 214 420 220 C492 226 520 290 488 336 C456 380 340 392 318 330 Z',
    'M340 324 C328 274 368 244 420 248 C474 252 492 296 470 328 C448 360 352 364 340 324 Z',
    'M362 318 C356 288 384 270 418 274 C454 278 466 304 452 322 C436 342 368 344 362 318 Z',
    'M384 312 C382 296 400 288 418 290 C438 292 444 306 436 316 C426 326 388 328 384 312 Z',
    'M30 140 C90 100 160 130 210 110 C260 90 300 40 380 50',
    'M20 190 C100 150 170 180 230 160 C290 140 330 96 420 100',
    'M60 420 C140 380 220 410 280 400'
  ];
  const rejilla = [];
  for (let x = 40; x < 560; x += 80) rejilla.push(`<path d="M${x} 0 V460"/>`);
  for (let y = 40; y < 460; y += 80) rejilla.push(`<path d="M0 ${y} H560"/>`);
  const coords = 'ABCDEFG'.split('').map((c, i) => `<text x="${80 * i + 44}" y="16">${c}</text>`).join('')
    + [1, 2, 3, 4, 5, 6].map((n, i) => `<text x="6" y="${80 * i + 56}">${n}</text>`).join('');
  return `<svg class="hero-art" viewBox="0 0 560 460" role="img" aria-label="Plano topográfico con una pieza de artillería que dispara una trayectoria parabólica hasta una bandera sobre la cota más alta; la teniente Integral observa con prismáticos">
    <rect x="0" y="0" width="560" height="460" rx="18" fill="var(--map)"/>
    <g class="rejilla" stroke="var(--grid)" stroke-width="1">${rejilla.join('')}</g>
    <g class="coords" fill="var(--muted)" font-family="var(--display)" font-size="13">${coords}</g>
    <g class="curvas" fill="none" stroke="var(--contour)" stroke-width="2">${curvas.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</g>
    <text x="396" y="336" class="cota" font-family="var(--display)" font-size="14" fill="var(--contour)">cota 412</text>
    <g class="canon">
      <ellipse cx="232" cy="362" rx="44" ry="7" fill="var(--ink)" opacity=".14"/>
      <path d="M236 344 L196 364 M240 346 L214 368" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
      <path d="M236 344 L196 364 M240 346 L214 368" stroke="var(--olive-dark)" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(250 290) rotate(-72)">
        <rect x="-44" y="6" width="28" height="9" rx="3" fill="var(--olive)" ${S} stroke-width="2.4"/>
        <rect x="-56" y="-7" width="56" height="14" rx="4" fill="var(--olive-dark)" ${S} stroke-width="2.8"/>
        <rect x="-62" y="-11" width="16" height="22" rx="4" fill="var(--olive)" ${S} stroke-width="2.6"/>
        <rect x="-6" y="-10" width="12" height="20" rx="3" fill="var(--olive)" ${S} stroke-width="2.6"/>
        <path d="M-42 -3 H-12" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".3"/>
      </g>
      <circle cx="238" cy="342" r="18" fill="#2b2a24" ${S}/><circle cx="238" cy="342" r="12" fill="none" stroke="var(--olive)" stroke-width="2.5"/>
      <path d="M238 330 V354 M226 342 H250" stroke="var(--olive)" stroke-width="2.5"/><circle cx="238" cy="342" r="4.5" fill="var(--signal)" ${S} stroke-width="2"/>
      <g class="humo" fill="var(--paper-hi)" stroke="var(--muted)" stroke-width="1"><circle cx="258" cy="276" r="7"/><circle cx="268" cy="266" r="5"/><circle cx="246" cy="270" r="4.5"/></g>
    </g>
    <path class="tray" pathLength="1" d="M250 290 Q332 40 412 286" fill="none" stroke="var(--signal)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 0"/>
    <path class="tray-sombra" d="M250 290 Q332 40 412 286" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 8" opacity=".5"/>
    <g class="bandera"><path d="M412 288 V236" ${S}/><path d="M412 238 L446 248 L412 260 Z" fill="var(--alert)" ${S}/></g>
    <g class="formula" font-family="var(--display)" fill="var(--ink)">
      <rect x="220" y="64" width="210" height="44" rx="10" fill="var(--paper-hi)" ${S} stroke-width="2"/>
      <text x="325" y="93" text-anchor="middle" font-size="19" font-weight="700">y = x·tan θ − g·x² ⁄ (2v₀²cos²θ)</text>
    </g>
    <g class="pj-g" transform="translate(18 214) scale(1.05)">${PJ.integral('feliz')}</g>
  </svg>`;
}

// Iconos de línea para los pasos y las herramientas, en el mismo trazo.
export const ICONO = {
  estudia: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10 h14 a4 4 0 0 1 4 4 v26 a3 3 0 0 0 -3 -3 H6 Z M42 10 H28 a4 4 0 0 0 -4 4 v26 a3 3 0 0 1 3 -3 h15 Z" fill="none" ${S}/></svg>`,
  entrena: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" fill="none" ${S}/><circle cx="24" cy="24" r="9" fill="none" ${S}/><circle cx="24" cy="24" r="2.5" fill="${INK}"/><path d="M24 4 V12 M24 36 V44 M4 24 H12 M36 24 H44" ${S}/></svg>`,
  simula: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="27" r="16" fill="none" ${S}/><path d="M24 27 L24 17 M24 27 L31 31 M19 5 H29 M24 5 V11" ${S}/></svg>`,
  corrige: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 26 L18 36 L40 12" fill="none" ${S} stroke-width="4"/></svg>`
};
