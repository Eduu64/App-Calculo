// Ilustración de portada, landings y temario: formas planas, sin contornos ni personajes, con una paleta corta.
// Regla: el contenido cabe siempre entero en el viewBox ("meet") y el fondo se pinta mucho más allá de sus bordes (FX),
// así que cambiar la forma de la ventana enseña más fondo y nunca corta nada.
const N = '#17263a', FX = 2400, ORO = '#f0c24b', MAR = '#2f6079', MONTE = '#8daaa0', LEJOS = '#b7c9c6', PRADO = '#6f9183', PIEDRA = '#e6d8b9', ROJO = '#b8322f';
const r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${q ? ` rx="${q}"` : ''}/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const l = (d, c = N, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const o = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const g = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${c}</g>`;
const svg = (w, h, t, c, x = 'preserveAspectRatio="xMidYMax meet"') => `<svg viewBox="0 0 ${w} ${h}" ${t ? `role="img" aria-label="${t}"` : 'aria-hidden="true"'} ${x}>${c}</svg>`;
const suelo = (y, f) => r(-FX, y, 2 * FX + 1440, 1200, f);
const fila = (x, y, n, paso, w, h, f) => Array.from({length: n}, (_, i) => r(x + i * paso, y, w, h, f)).join('');
const bandera = (x, y, s = 1) => g(x, y, s, r(0, 0, 36, 24, ROJO) + r(0, 6, 36, 12, ORO));

const fragata = p('M0 150H452L418 206H40Z', '#3d566b') + p('M8 164H444L440 172H14Z', '#c9d3d8') + p('M96 150V118H196V150Z', '#7f94a3') + p('M196 150L206 74H292L308 150Z', '#93a6b3') + p('M222 74L230 40H268L276 74Z', '#7f94a3') + r(212, 92, 84, 9, '#22384c') + l('M249 40V-14M236 6H262M241 -4H257', '#3d566b', 4)
  + p('M120 118L126 90H168L174 118Z', '#5d7588') + p('M340 150V134H366V150Z', '#7f94a3') + l('M364 140L402 133', '#3d566b', 5) + p('M36 150V140H84V150Z', '#7f94a3') + l('M18 150V110', '#3d566b', 3) + bandera(20, 110, .72);
const estela = l('M-8 208H470', '#1f465c', 5);
const edificio = r(0, 96, 560, 154, '#d9c9a8') + r(0, 88, 560, 12, '#c3b08a') + fila(22, 118, 4, 38, 16, 34, '#5e6b74') + fila(22, 178, 4, 38, 16, 40, '#5e6b74') + fila(408, 118, 4, 38, 16, 34, '#5e6b74') + fila(408, 178, 4, 38, 16, 40, '#5e6b74')
  + r(176, 70, 208, 182, PIEDRA) + p('M164 72L280 22L396 72Z', '#cdbb95') + p('M196 66L280 32L364 66Z', PIEDRA) + r(186, 92, 188, 146, '#8d8168') + fila(192, 92, 5, 40.5, 14, 146, '#f0e6cd') + r(262, 150, 36, 88, '#4a4f52') + r(168, 72, 224, 20, '#d9c9a8') + r(0, 238, 560, 14, '#b39f78') + r(160, 238, 240, 14, '#c3b08a') + l('M280 24V-26') + bandera(281, -26);
const antena = p('M50 170L62 92H78L90 170Z', '#6f8380') + l('M56 146L82 118M84 146L58 118', '#c8d3cf') + r(40, 166, 60, 8, '#56706c') + `<g transform="translate(55 90) rotate(35)">${p('M-58 -30Q0 34 58 -30Z', '#f2f4f2')}<ellipse cy="-30" rx="58" ry="13" fill="#b9c6c3"/>${l('M0 -30V-78', '#4b5f5c', 4)}${o(0, -80, 6, '#4b5f5c')}</g>`;
const caseta = r(0, 20, 170, 66, '#4f6b5e') + r(0, 14, 170, 8, '#3f584d') + r(18, 36, 40, 50, '#3f584d') + r(76, 38, 72, 22, '#22384c') + r(-6, 86, 182, 7, '#3f584d') + l('M150 14V-46M138 -30H162', '#3f584d', 4);
const arbol = r(-4, -26, 8, 26, '#6b5a3e') + p('M0 -120Q-24 -70 -20 -38Q-16 -20 0 -20T20 -38Q24 -70 0 -120Z', '#6f8a6a');
const grua = l('M0 0V-250M34 0V-250M0 0L34 -50L0 -100L34 -150L0 -200L34 -250', '#a9763a', 5) + r(-6, -272, 46, 26, '#c08a45') + l('M40 -262H240M17 -272V-312L240 -262M17 -312L-54 -262H-6', '#a9763a', 5) + r(-70, -268, 28, 26, '#5d7588') + l('M196 -262V-212', '#5d7588') + r(168, -212, 56, 32, ROJO);
const sierra = (y, f, d = 0) => p(`M${-FX} ${y}Q${-900 + d} ${y - 70} ${-160 + d} ${y - 6}Q${300 + d} ${y - 90} ${760 + d} ${y - 20}Q${1400 + d} ${y - 80} ${FX + 1440} ${y}V1600H${-FX}Z`, f);

const ROT = 'Una fragata, una antena y la fachada de un ministerio al amanecer';
export const portada = svg(1440, 540, ROT, o(600, 250, 86, '#f6cf74') + p('M-2400 300Q300 220 640 262Q980 190 1300 236Q1800 190 3840 250V700H-2400Z', LEJOS) + p('M560 350Q800 250 1010 276Q1300 262 3840 300V700H560Z', MONTE) + suelo(338, MAR) + p('M620 338H3840V900H790Q660 420 620 338Z', PRADO) + l('M-2400 372H40M330 414H560M-2400 440H420', '#5b8aa0')
  + g(70, 176, 1.02, fragata + estela) + g(712, 144, 1.12, antena) + p('M740 420H3840V900H800Z', '#56766a') + g(850, 170, 1, edificio) + suelo(480, N), 'class="ancha" preserveAspectRatio="xMidYMax meet"')
  + svg(700, 560, ROT, o(330, 210, 66, '#f6cf74') + p('M-2000 250Q200 190 420 214Q620 160 2700 210V900H-2000Z', LEJOS) + suelo(290, MAR) + p('M330 290H2700V900H470Q360 380 330 290Z', PRADO) + l('M-2000 340H10M60 392H350', '#5b8aa0') + g(16, 174, .66, fragata + estela) + g(312, 172, .72, antena) + p('M372 322H2700V900H470Z', '#56766a') + g(392, 191, .52, edificio) + suelo(460, N), 'class="alta" preserveAspectRatio="xMidYMax meet"');

const CIELO = {a2: '#ece4d3', ita: '#dfe8ea', ing: '#e1e8e0'};
const tarjeta = (o, t, c) => svg(420, 250, t, r(-900, -900, 2220, 2100, CIELO[o]) + c);
export const escenas = {
  a2: tarjeta('a2', 'Fachada de un ministerio', sierra(170, '#d8ccb2', -200) + suelo(204, '#b7a988') + g(42, 54, .6, edificio) + g(20, 206, .62, arbol) + g(400, 206, .62, arbol)),
  ita: tarjeta('ita', 'Una fragata navegando', o(330, 118, 34, '#f6cf74') + sierra(150, LEJOS) + suelo(160, MAR) + l('M-900 196H60M280 214H1200', '#5b8aa0') + g(34, 54, .78, fragata + estela)),
  ing: tarjeta('ing', 'Una antena de comunicaciones junto a su caseta', sierra(176, LEJOS) + sierra(214, MONTE, -260) + suelo(206, PRADO) + g(76, 44, .95, antena) + g(210, 122, .9, caseta))
};
export const heroes = {
  a2: svg(680, 500, 'Fachada de un ministerio entre árboles', p(`M${-FX} 390Q-700 330 -200 372Q240 300 700 350Q1300 290 ${FX} 370V1500H${-FX}Z`, '#d8ccb2') + suelo(396, '#b7a988') + g(52, 124, 1.08, edificio) + g(20, 398, 1.1, arbol) + g(664, 398, .8, arbol) + suelo(440, '#9c8d6c')),
  ita: svg(680, 500, 'Una fragata atracada en el muelle, con una grúa detrás', o(560, 150, 52, '#f6cf74') + p(`M${-FX} 316Q-600 280 -100 306Q300 250 700 290Q1300 250 ${FX} 300V1500H${-FX}Z`, LEJOS) + suelo(320, MAR) + l(`M${-FX} 362H-60M-40 402H90M560 402H${FX}`, '#5b8aa0') + g(176, 326, .85, grua) + g(108, 126, 1.24, fragata + estela) + suelo(440, '#c9bfa6') + suelo(452, '#b0a58a') + fila(40, 424, 4, 190, 18, 18, N)),
  ing: svg(680, 500, 'Una antena de comunicaciones militares en el campo', p(`M${-FX} 350Q-700 300 -160 340Q260 230 560 300Q1100 230 ${FX} 330V1500H${-FX}Z`, LEJOS) + p(`M${-FX} 400Q-500 350 60 376Q500 316 ${FX} 380V1500H${-FX}Z`, MONTE) + suelo(420, PRADO) + g(96, 66, 2.12, antena) + g(392, 270, 1.55, caseta) + suelo(462, '#56766a'))
};
// Cabecera del temario: el mismo motivo, suelto sobre el color de la página.
export const temario = {
  a2: svg(440, 190, 'Fachada de un ministerio', r(-10, 184, 460, 6, '#b39f78') + g(44, 26, .63, edificio) + g(20, 186, .7, arbol) + g(420, 186, .7, arbol)),
  ita: svg(440, 190, 'Una fragata navegando', g(16, 18, .86, fragata) + r(-10, 178, 460, 12, MAR)),
  ing: svg(440, 190, 'Una antena de comunicaciones junto a su caseta', r(-10, 180, 460, 10, PRADO) + g(70, 16, .95, antena) + g(212, 92, .95, caseta))
};
const lamina = (t, f, c) => svg(420, 220, t, r(-200, -200, 820, 620, f) + c, 'preserveAspectRatio="xMidYMid slice"');
export const pruebas = {
  mat: lamina('El área bajo una curva', CIELO.ing, l('M60 150H360M60 90H360M150 30V190M240 30V190M330 30V190', '#c3d0c4', 2) + p('M130 180V118Q190 38 250 92Q286 124 315 113V180Z', PRADO) + l('M76 172Q120 128 130 118Q190 38 250 92T350 78', '#2c6136', 6) + l('M60 24V180H366', N, 4)),
  fis: lamina('Las líneas de campo entre dos cargas', CIELO.a2, [-1, 1].map(s => [26, 56, 88].map(k => l(`M130 110Q210 ${110 + s * k * 1.7} 290 110`, '#a08a57', 3)).join('')).join('') + l('M130 110H290M130 110H40M290 110H380', '#a08a57', 3) + o(130, 110, 26, ROJO) + o(290, 110, 26, MAR) + l('M119 110H141M130 99V121M279 110H301', '#fff', 5)),
  ing: lamina('Un texto en inglés con frases subrayadas', CIELO.ita, r(86, 34, 248, 200, '#fff', 4) + r(110, 58, 92, 12, N) + r(128, 100, 128, 16, '#f6dc97') + [88, 106, 124, 142, 160, 178].map((y, i) => r(110, y, [196, 146, 200, 180, 196, 120][i], 5, '#9fb0ba')).join(''))
};
const viñeta = (t, f, c) => svg(320, 200, t, r(-200, -200, 720, 620, f) + c, 'preserveAspectRatio="xMidYMid slice"');
export const pasos = [
  viñeta('Una casa y su llave', CIELO.a2, suelo(168, '#b7a988') + r(56, 88, 108, 80, '#f6f0e1') + p('M42 92L110 40L178 92Z', '#a3563f') + r(76, 116, 28, 52, MAR) + r(120, 110, 26, 24, '#93a6b3') + o(232, 72, 24, ORO) + o(232, 66, 8, CIELO.a2) + r(226, 94, 12, 62, ORO) + r(238, 124, 14, 9, ORO) + r(238, 142, 18, 9, ORO)),
  viñeta('Una hoja de test con respuestas marcadas', CIELO.ita, r(92, 24, 136, 200, '#fff', 4) + r(112, 44, 62, 8, N) + [72, 100, 128, 156].map((y, i) => [0, 1, 2, 3].map(j => r(112 + j * 26, y, 18, 12, j === [1, 3, 0, 2][i] ? N : '#d5dde1', 3)).join('')).join('')),
  viñeta('Un calendario con los repasos cada vez más separados', CIELO.ing, r(70, 34, 180, 134, '#fff', 4) + r(70, 34, 180, 26, '#2c6136', 4) + [0, 1, 2, 3].flatMap(f => [0, 1, 2, 3, 4, 5, 6].map(c => r(82 + c * 23, 72 + f * 23, 16, 15, [0, 1, 3, 7, 16].includes(f * 7 + c) ? ORO : '#e3e9e4', 2))).join(''))];
export const fronton = svg(1240, 150, '', p('M0 150L620 6L1240 150Z', '#cdbb95') + p('M70 150L620 24L1170 150Z', PIEDRA), 'preserveAspectRatio="none"');
const ic = c => svg(48, 48, '', `<g fill="none" stroke="${N}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round">${c}</g>`, '');
const T = d => `<path d="${d}"/>`;
export const iconos = {
  test: ic(T('M10 6H38V42H10ZM16 15H20V19H16ZM16 28H20V32H16ZM26 17H32M26 30H32')),
  tarjetas: ic(T('M6 18H34V40H6ZM12 18V10H42V32H34M12 27H26M12 33H20')),
  crono: ic('<circle cx="24" cy="27" r="16"/>' + T('M20 5H28M24 5V11M24 27V17M24 27L31 31')),
  hoja: ic(T('M34 22V6H8V42H22M15 15H27M15 23H24M27 42L28 35L40 23L45 28L33 40Z')),
  libros: ic(T('M24 12Q16 6 5 8V38Q16 36 24 42Q32 36 43 38V8Q32 6 24 12V42')),
  infinito: ic(T('M24 24C18 14 7 15 7 24S18 34 24 24S41 15 41 24S30 34 24 24Z')),
  grafica: ic(T('M8 6V40H42M13 33Q20 8 27 22T41 13')),
  correr: ic('<circle cx="30" cy="8" r="4"/>' + T('M26 16L20 27L29 32L26 43M20 27L14 36L6 35M25 17L16 18L12 24M27 19L33 25L40 23'))
};
