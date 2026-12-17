import {dotacionSVG, SUELO, TIRO} from './academia/dotacion.js';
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
  return `<path d="M52 230 Q52 152 100 146 Q148 152 148 230 Z" fill="${color}" ${S}/>
  <path d="M89 130 H111 V152 Q100 158 89 152 Z" fill="var(--skin)" ${S}/>
  <path d="M82 149 Q91 156 100 168 Q109 156 118 149 L112 147 Q100 154 88 147 Z" fill="var(--khaki)" ${S}/>
  <path d="M100 168 L100 230" ${S}/><circle cx="100" cy="184" r="2.5" fill="${INK}"/><circle cx="100" cy="200" r="2.5" fill="${INK}"/>
  <rect x="64" y="182" width="20" height="14" rx="2" fill="none" ${S}/><rect x="116" y="182" width="20" height="14" rx="2" fill="none" ${S}/>`;
}
const cabeza = `<circle cx="58" cy="104" r="9" fill="var(--skin)" ${S}/><circle cx="142" cy="104" r="9" fill="var(--skin)" ${S}/><circle cx="100" cy="98" r="40" fill="var(--skin)" ${S}/>`;

const PJ = {
  // La ingeniera Ada: guía de ITA (Arsenales). Casco blanco y acreditación.
  ada: mood => `<path d="M54 78 Q38 124 52 160 Q66 176 92 160 L108 160 Q134 176 148 160 Q162 124 146 78 Z" fill="#5b3b25" ${S}/>
    ${cuerpo('var(--contour)')}
    ${cabeza}
    <path d="M62 86 Q72 76 96 82 M104 82 Q128 76 138 86" fill="none" stroke="#5b3b25" stroke-width="8" stroke-linecap="round"/>
    <path d="M84 156 L100 196 L116 156" fill="none" stroke="var(--signal)" stroke-width="5"/>
    <rect x="88" y="192" width="24" height="18" rx="3" fill="#f7f9f4" ${S}/>
    <path d="M56 80 Q58 38 100 38 Q142 38 144 80 Z" fill="#f7f9f4" ${S}/>
    <path d="M92 40 h16 v34 h-16 z" fill="var(--signal)" ${S}/>
    <rect x="48" y="76" width="104" height="12" rx="6" fill="#f7f9f4" ${S}/>
    ${cara(mood, true)}`,
  // El búho Teo: la mascota de la academia. No pertenece a ningún cuerpo: estudia contigo.
  teo: mood => `<path d="M52 92 Q48 40 72 46 L86 62 Q100 56 114 62 L128 46 Q152 40 148 92 Q166 130 152 178 Q140 214 100 214 Q60 214 48 178 Q34 130 52 92 Z" fill="#8a5a36" ${S}/>
    <ellipse cx="100" cy="170" rx="34" ry="38" fill="#e8cf9f" ${S}/>
    <path d="M80 160 q7 8 14 0 q7 8 14 0 q7 8 14 0 M88 180 q6 7 12 0 q6 7 12 0" fill="none" ${S} stroke-width="2"/>
    <path d="M50 124 Q24 160 50 190 Q66 168 60 132 Z M150 124 Q176 160 150 190 Q134 168 140 132 Z" fill="#6e4527" ${S}/>
    <circle cx="78" cy="100" r="24" fill="#fff" ${S}/><circle cx="122" cy="100" r="24" fill="#fff" ${S}/>
    ${mood === 'firme' ? `<path d="M56 84 L98 96 M144 84 L102 96" ${S} stroke-width="5"/>` : ''}
    <circle cx="81" cy="102" r="9" fill="${INK}"/><circle cx="119" cy="102" r="9" fill="${INK}"/><circle cx="84" cy="99" r="3" fill="#fff"/><circle cx="122" cy="99" r="3" fill="#fff"/>
    <path d="M91 118 L100 136 L109 118 Q100 113 91 118 Z" fill="var(--signal)" ${S}/>
    <path d="M72 52 V66 Q100 78 128 66 V52 Z" fill="#19314b" ${S}/><path d="M100 28 L152 46 L100 64 L48 46 Z" fill="#19314b" ${S}/><path d="M100 46 L146 48 V70" fill="none" stroke="var(--signal)" stroke-width="3" stroke-linecap="round"/><circle cx="146" cy="73" r="5" fill="var(--signal)" ${S}/>
    <path d="M84 214 l-6 10 M84 214 v10 M84 214 l6 10 M116 214 l-6 10 M116 214 v10 M116 214 l6 10" ${S}/>`,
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

// Escena del héroe: plano cartesiano, fórmula del tiro parabólico, la teniente y su dotación.
export function heroe() {
  const rejilla = [];
  for (let x = 40; x < 560; x += 80) rejilla.push(`<path d="M${x} 0 V460"/>`);
  for (let y = 40; y < 460; y += 80) rejilla.push(`<path d="M0 ${y} H560"/>`);
  const coords = 'ABCDEFG'.split('').map((c, i) => `<text x="${80 * i + 44}" y="16">${c}</text>`).join('')
    + [1, 2, 3, 4, 5, 6].map((n, i) => `<text x="6" y="${80 * i + 56}">${n}</text>`).join('');
  return `<svg class="hero-art" viewBox="0 0 560 460" role="img" aria-label="Plano cartesiano en el que tres artilleros cargan una pieza, se tapan los oídos y disparan hacia una bandera; la teniente Integral observa">
    <rect x="0" y="0" width="560" height="460" rx="18" fill="var(--map)"/>
    <g class="rejilla" stroke="var(--grid)" stroke-width="1">${rejilla.join('')}</g>
    <g class="coords" fill="var(--muted)" font-family="var(--display)" font-size="13">${coords}</g>
    <g class="ejes" stroke="var(--contour)" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M40 ${SUELO} H544 M40 ${SUELO} V30"/><path d="M536 ${SUELO - 6} L545 ${SUELO} L536 ${SUELO + 6} M34 39 L40 30 L46 39"/></g>
    <g fill="var(--contour)" font-family="var(--display)" font-size="16" font-weight="700"><text x="538" y="${SUELO + 24}">x</text><text x="50" y="34">y</text></g>
    <g class="montana">
      <g class="curvas" fill="none" stroke="var(--contour)" stroke-width="2">${[[84, 56], [56, 38], [28, 19]].map(([rx, ry], i) => `<ellipse pathLength="1" style="--i:${i}" cx="466" cy="128" rx="${rx}" ry="${ry}"/>`).join('')}</g>
      <path d="M466 118 L474 134 H458 Z" fill="var(--contour)"/>
      <text x="466" y="160" text-anchor="middle" class="cota" font-family="var(--display)" font-size="14" fill="var(--contour)">cota 412</text>
    </g>
    <path d="${TIRO}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 8"/>
    <g class="bandera"><path d="M510 ${SUELO} V292" ${S}/><path d="M510 294 L544 304 L510 316 Z" fill="var(--alert)" ${S}/><circle cx="510" cy="338" r="5" fill="var(--signal)" ${S}/></g>
    <g class="pj-g" transform="translate(6 300) scale(.62)">${PJ.integral('feliz')}</g>
    <g class="pj-g">${dotacionSVG()}</g>
  </svg>`;
}

// Iconos de línea para los pasos y las herramientas, en el mismo trazo.
export const ICONO = {
  estudia: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10 h14 a4 4 0 0 1 4 4 v26 a3 3 0 0 0 -3 -3 H6 Z M42 10 H28 a4 4 0 0 0 -4 4 v26 a3 3 0 0 1 3 -3 h15 Z" fill="none" ${S}/></svg>`,
  entrena: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" fill="none" ${S}/><circle cx="24" cy="24" r="9" fill="none" ${S}/><circle cx="24" cy="24" r="2.5" fill="${INK}"/><path d="M24 4 V12 M24 36 V44 M4 24 H12 M36 24 H44" ${S}/></svg>`,
  simula: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="27" r="16" fill="none" ${S}/><path d="M24 27 L24 17 M24 27 L31 31 M19 5 H29 M24 5 V11" ${S}/></svg>`,
  corrige: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 26 L18 36 L40 12" fill="none" ${S} stroke-width="4"/></svg>`
};
