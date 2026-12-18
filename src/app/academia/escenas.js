// Ilustraciones propias de la academia, en el mismo trazo que el plano de la portada de Ingenieros.
// Colores fijos: van sobre fondos oscuros y no cambian con el tema.
const K = '#17241c';
const S = `stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
const rejilla = (w, h) => {
  let d = '';
  for (let x = 40; x < w; x += 60) d += `M${x} 0V${h}`;
  for (let y = 40; y < h; y += 60) d += `M0 ${y}H${w}`;
  return `<path d="${d}" stroke="#17241c" stroke-opacity=".08"/>`;
};
const figura = (x, y, casco = '#36451f', ropa = '#4e6131') => `<g transform="translate(${x} ${y})">
  <path d="M-6 -20L-7 -2M6 -20L7 -2" stroke="${K}" stroke-width="9" stroke-linecap="round"/>
  <path d="M-13 -18Q-14 -45 0 -46Q14 -45 13 -18Z" fill="${ropa}" ${S}/>
  <circle cy="-58" r="13" fill="#f1c7a3" ${S}/><circle cx="-4" cy="-58" r="1.8" fill="${K}"/><circle cx="4" cy="-58" r="1.8" fill="${K}"/><path d="M-4 -51q4 3 8 0" fill="none" ${S} stroke-width="1.8"/>
  <path d="M-15 -60Q-15 -77 0 -77Q15 -77 15 -60Z" fill="${casco}" ${S}/></g>`;
const bandera = (x, y, c = '#c2412d') => `<path d="M${x} ${y}V${y - 46}" ${S}/><path d="M${x} ${y - 46}l32 9 -32 11Z" fill="${c}" ${S}/>`;

const puente = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0H190" ${S} stroke-width="8"/>
  <path d="M0 0L32 -40H158L190 0M32 -40L64 0L95 -40L126 0L158 -40" fill="none" ${S} stroke-width="4"/>
  <path d="M28 4V34M162 4V34" ${S} stroke-width="10"/></g>`;
const avion = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(-8)"><path d="M-62 2Q-20 -14 48 -8Q70 -4 48 6L-44 10Z" fill="#dfe7ee" ${S}/>
  <path d="M-4 -4L-34 -34H-18L22 -8Z" fill="#9fb3c4" ${S}/><path d="M-2 6L-26 30H-12L24 6Z" fill="#9fb3c4" ${S}/><path d="M-50 2L-68 -20H-56L-36 0Z" fill="#c2412d" ${S}/>
  <circle cx="34" cy="-3" r="4" fill="#2f6f86"/><circle cx="20" cy="-3" r="4" fill="#2f6f86"/></g>`;
const barco = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-130 -22H110L140 -34L122 8H-110Z" fill="#8fa3b5" ${S}/>
  <path d="M-84 -22V-48H-26V-22M-20 -22V-62H30L44 -22M54 -22V-40H86V-22" fill="#b9c8d5" ${S}/>
  <g class="luz-puente" fill="#204563"><path d="M-13 -56h10v7h-10zm15 0h10v7H2zm15 0h9v7h-9zM-78 -41h12v7h-12zm17 0h12v7h-12zm17 0h12v7h-12z"/><path d="M-102 -14h36m28 0h49m46 0h38" stroke="#f4f8fc" stroke-width="2.5" opacity=".7"/></g>
  <path d="M6 -62V-100M-8 -90H20" ${S}/><path class="radar" d="M-6 -104q12 -12 24 0z" fill="#f2b33d" ${S}/>
  <path d="M-108 -6H112" stroke="#c2412d" stroke-width="5"/><path d="M62 -40l26 -12" ${S} stroke-width="6"/></g>`;
const mar = (y, w, h) => `<path d="M0 ${y}H${w}V${h}H0Z" fill="#1d5f8a"/><path d="M0 ${y}H${w}" ${S}/>`;
const grua = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-22 0L-10 -170M22 0L10 -170M-19 -40H19L-15 -90H15L-12 -130H12" fill="none" ${S} stroke-width="4"/>
  <path d="M-46 -170H120M-10 -196L120 -170M-10 -196L-46 -170M-10 -196V-170" fill="none" ${S} stroke-width="4"/>
  <rect x="-52" y="-170" width="30" height="18" fill="#f2b33d" ${S}/><path class="carga" d="M96 -170V-116" ${S}/><rect class="carga" x="82" y="-116" width="28" height="22" rx="3" fill="#f2b33d" ${S}/></g>`;

const svg = (clase, w, h, fondo, cuerpo, alt) => `<svg class="escena ${clase}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${alt}"><rect width="${w}" height="${h}" fill="${fondo}"/>${rejilla(w, h)}${cuerpo}</svg>`;

// Puerta de Ingenieros: los tres ejércitos en una sola lámina.
export const escenaIngenieros = () => svg('e-ing', 600, 480, '#dbe4d6', `
  ${avion(370, 62, 1.05)}
  <path d="M150 76Q210 46 288 62" fill="none" stroke="#2f6f86" stroke-width="3" stroke-dasharray="3 10"/>
  <g transform="translate(0 -84)"><path d="M0 300Q110 200 230 262T430 290V480H0Z" fill="#8a9a63" ${S}/>
  ${mar(304, 600, 480)}
  ${barco(422, 316, .72)}
  <path d="M0 322Q90 290 190 326L250 480H0Z" fill="#6d7f49" ${S}/>
  ${puente(132, 262)}
  <path d="M70 296V480H0V268Z" fill="#6d7f49" ${S}/>
  ${figura(128, 270)}${bandera(272, 222)}</g><path d="M0 390H600V480H0Z" fill="#14324f"/>`,
  'Ilustración: un puente de campaña, un avión y una fragata, con una ingeniera militar');

// Puerta de ITA: el arsenal, con el buque en dique y el equipo informático.
export const escenaArsenal = () => svg('e-ita', 600, 480, '#d3e0ea', `
  <g transform="translate(0 -80)">${grua(196, 300)}
  ${mar(300, 600, 480)}
  ${barco(384, 306, .8)}
  <path d="M0 300H286V480H0Z" fill="#8b929a" ${S}/><path d="M286 340H600" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="26 18"/>
  <g transform="translate(142 300)"><rect x="-34" y="-92" width="56" height="92" rx="6" fill="#19314b" ${S}/>${[0, 1, 2, 3].map(i => `<path d="M-24 ${-76 + i * 20}H0" stroke="#74c8e8" stroke-width="5" stroke-linecap="round"/><circle class="led" cx="11" cy="${-76 + i * 20}" r="3.5" fill="#8fd19e"/>`).join('')}</g>
  ${figura(248, 300, '#f7f9f4', '#2f6f86')}</g><path d="M0 390H600V480H0Z" fill="#14324f"/>`,
  'Ilustración: un buque en el arsenal, una grúa, un armario de servidores y una ingeniera');

// Cabecera de ITA: el buque amarrado junto a una grúa pórtico, con el radar girando en su mástil.
// El radar del mástil está en (939 242): de ahí salen el haz y los anillos.
const gruaPortico = (x, y) => `<g transform="translate(${x} ${y})">
  <path d="M0 0H230" ${S} stroke-width="7"/>
  <path d="M14 0L34 -176M196 0L176 -176" fill="none" ${S} stroke-width="6"/>
  <path d="M20 -34H190M25 -78H185M30 -122H180M14 0L190 -78M196 0L20 -78M20 -78L180 -122M190 -78L30 -122" fill="none" ${S} stroke-width="3"/>
  <rect x="-34" y="-196" width="360" height="20" rx="3" fill="#f2b33d" ${S}/>
  <path d="M-34 -196L-4 -224H300L326 -196M40 -224V-196M260 -224V-196" fill="none" ${S} stroke-width="3"/>
  <rect x="40" y="-246" width="52" height="30" rx="4" fill="#dfe7ee" ${S}/><rect x="50" y="-238" width="14" height="12" fill="#2f6f86"/>
  <g class="carro"><rect x="244" y="-186" width="34" height="12" rx="3" fill="#c2412d" ${S}/><path d="M261 -174V-92" ${S} stroke-width="2.5"/>
  <path d="M261 -92V-84" ${S} stroke-width="5"/><rect x="238" y="-84" width="46" height="30" rx="2" fill="#c2412d" ${S}/><path d="M250 -84V-54M261 -84V-54M272 -84V-54" ${S} stroke-width="2"/></g></g>`;
const radarAnimado = (x, y) => `<g class="radar-giro" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y} L${x - 430} ${y - 70} L${x - 430} ${y + 30} Z" fill="#74c8e8" fill-opacity=".16"/></g>
  <g fill="none" stroke="#74c8e8" stroke-width="2.5">${[0, 1, 2].map(i => `<circle class="radar-anillo" style="--i:${i};transform-origin:${x}px ${y}px" cx="${x}" cy="${y}" r="22"/>`).join('')}</g>`;
export const escenaPanorama = () => svg('e-panorama', 1200, 520, '#12324f', `
  <circle cx="1040" cy="96" r="40" fill="#f2b33d" opacity=".9"/>
  <path d="M0 330Q240 280 470 326T900 300T1200 318V520H0Z" fill="#1b4a68"/>
  ${mar(388, 1200, 520)}
  <path d="M420 388H706V520H420Z" fill="#8b929a" ${S}/><path d="M420 404H706" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-dasharray="26 18"/>
  ${gruaPortico(440, 388)}
  ${barco(930, 396, 1.45)}
  ${radarAnimado(939, 242)}
  <path class="oleaje" d="M740 425h60m23 0h88m150 0h76M780 446h42m86 0h45m-174 35h66m106 0h115M40 440H340M180 476H470M900 462H1150" stroke="#9fd0ea" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>`,
  'Ilustración: un buque en el arsenal con el radar girando y una grúa pórtico en el muelle');
