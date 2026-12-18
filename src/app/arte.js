import {dotacionSVG, SUELO, TIRO} from './academia/dotacion.js';
// Ilustraciones propias en SVG. Un único estilo: trazo de tinta de 3 px con
// remates redondos, rellenos planos de la paleta y cabezas grandes de caricatura.
const INK = 'var(--ink)';
const S = `stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;

// El marco exterior sigue midiendo 210 × 226. Los gestos se dibujan dentro del SVG.
function retrato(n,m='') {
const ada=n===2, skin=['','#ffce99','#d99263','#e8a577','#ac643f'][n],hair=ada?'#502c2a':'#352939', coat=['','#587054','#2f6685','#526648','#345774'][n]
const stars='<g fill="#f3b13a" stroke="none"><path class="spark" d="M25 51q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12"/><path class="spark" d="M177 81q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9"/></g>'
const eyes=[-1,1].map(s=>`<g transform="translate(${100+s*(n?20:25)} ${n?89:87})"><g class="eye">${!n?'<circle r="24" fill="#fffcf5" stroke="#573834"/>':''}<g class="look" stroke="none"><ellipse rx="${n?6:14}" ry="${n?9:16}" fill="#152339"/><circle cx="-2" cy="-4" r="${n?2.45:5}" fill="white"/>${n?'':'<circle cx="5" cy="5" r="2" fill="#ffda88"/>'}</g></g><ellipse cy="15" cx="${s*7}" rx="7" ry="3" fill="#ef886e" opacity=".54" stroke="none"/></g>`).join('')
const owl=`<path fill="#925235" d="M51 112C26 151 51 185 100 185S174 151 149 112Z"/><ellipse cx="100" cy="149" rx="39" ry="35" fill="#ffdc99"/><path d="M84 146q6 8 12 0m7 0q6 8 12 0m-21 12q6 8 12 0" fill="none" stroke="#d59755"/><path d="M62 120Q28 123 31 162Q60 163 66 138" fill="#704032"/><path class="wing" d="M140 123Q176 121 173 162Q141 161 136 136Z" fill="#794430"/><path d="M67 184q1-14 12-8 10-5 12 8ZM109 184q1-14 12-8 10-5 12 8Z" fill="#fcb13e"/>
<g class="head"><path d="M42 70Q35 53 42 39L73 50Q99 36 127 50L158 39Q165 53 158 70C184 155 16 155 42 70Z" fill="#985636"/><path d="M100 77C45 21 16 119 100 129C184 119 155 21 100 77Z" fill="#ffdd9e" stroke="none"/>${eyes}<path d="M89 104Q100 95 111 104L100 118Z" fill="#ffb535"/>
<path d="M60 32V53Q100 40 140 53V32Z" fill="#224769"/><path d="M25 28 100 5 175 28 100 49Z" fill="#1d395a"/><path d="M100 27 163 34" stroke="#ffca59"/><g class="tassel"><path d="M163 34V57" stroke="#e8a73c"/><path d="M158 66Q163 40 168 66Z" fill="#ffc154" stroke-width="2"/></g><ellipse cx="100" cy="27" rx="6" ry="3.5" fill="#ffd47a" stroke-width="2"/></g>`
const hand=`<g class="helloHand ${ada?'':'salute'}"><path fill="${skin}" d="${ada?'M161 128Q149 119 151 110Q153 106 159 114L158 95Q159 88 164 94L166 107V90Q170 85 173 91L174 106L177 93Q182 89 183 97L181 109L185 101Q191 98 190 107L185 120L178 129Z':'M157 111L146 102L134 76Q133 70 140 74L156 90L148 78Q149 73 154 78L170 96L176 111Z'}"/><path d="${ada?'M142 156Q154 151 156 124L182 127Q183 180 150 181':'M144 156Q156 148 154 108L180 106Q196 170 153 181'}" fill="${coat}"/></g>`
const human=`<path fill="${hair}" d="M44 76Q25 169 68 159H130Q180 167 154 70Z"/>
<path fill="${coat}" d="M38 182Q34 138 80 129H120Q166 138 162 182Z"/><path d="M60 181V166M140 181V166" fill="none"/><path fill="${skin}" d="M84 118H116V141L100 153 84 141Z"/>
<path fill="${ada?'#78aaca':'#90a67a'}" d="m80 129 20 24-19 6-14-23Zm40 0-20 24 19 6 14-23Z"/>
${ada?'<path d="M77 138 96 170H104L123 138" stroke="#ffc158" stroke-width="5" fill="none"/><rect x="83" y="162" width="34" height="22" rx="4" fill="white"/><path d="M90 170h6v6h-6zM102 171h8m-8 5h5" stroke="#5d8ca5"/>':'<path d="M76 137 93 171H107L124 137" fill="none" stroke-width="5"/><path d="M83 164h34l6 13H77Z" fill="#16293a"/><g fill="#456582"><circle cx="85" cy="175" r="11"/><circle cx="115" cy="175" r="11"/></g><path d="M81 173l3-3m27 3 3-3" stroke="#a3d8e6"/>'}
<g class="head"><g fill="${skin}"><circle cx="49" cy="95" r="11"/><circle cx="151" cy="95" r="11"/><path d="M50 79C50 12 150 12 150 79V94C150 150 50 150 50 94Z"/></g>
<path d="M49 89Q28 22 100 24Q172 22 151 89L141 75Q112 74 83 52Q74 73 56 77Z" fill="${hair}"/>
<path d="M69 76q9-6 18-3m26 0q9-3 18 3" fill="none" stroke="${hair}"/>${eyes}
<g fill="none" stroke-width="3.4">${ada?'<rect x="61" y="78" width="34" height="26" rx="10"/><rect x="105" y="78" width="34" height="26" rx="10"/>':'<circle cx="78" cy="91" r="17"/><circle cx="122" cy="91" r="17"/>'}<path d="M95 88Q100 85 105 88M60 87 49 83M140 87 151 83"/></g>
<path d="${m==='think'?'M92 116 Q100 119 108 114':m==='yes'?'M88 114 Q100 134 112 114Z':'M91 115Q100 124 109 115'}" fill="${m==='yes'?'white':'none'}"/>
${ada?'<path d="M44 59 Q46 10 100 10T156 59Z" fill="#f9fafc"/><path d="M85 11Q82 30 88 49H112Q118 30 115 11Z" fill="#f9b23c"/><path d="M61 44 66 30M139 44 134 30" stroke="#b6cadd" stroke-width="5"/><path d="M40 56Q100 41 160 56Q168 62 159 69Q100 59 41 69Q32 62 40 56Z" fill="#f9fafc"/>':'<path d="M42 57Q31 23 73 14Q105 6 158 31Q177 43 159 59L146 67Q117 48 46 65Z" fill="#425d47"/><path d="M45 59Q101 41 148 62L146 69Q101 50 46 67Z" fill="#233845"/><path d="m79 24 4 9 10 1-8 7 3 9-9-5-9 5 3-9-8-7 10-1Z" stroke-width="2" fill="#ffcd72"/>'}</g>`

const newton=n===3
const casco=`<path d="M43 69C42 5 158 5 157 69Z" fill="#43583f"/><path d="M53 56Q61 30 88 30" stroke="#799065" stroke-width="6" fill="none"/><rect x="37" y="59" width="126" height="14" rx="7" fill="#687f52"/>
<g class="manzana"><path d="M100 18Q101 8 111 6" fill="none"/><path d="M103 10Q116 1 124 10Q112 17 103 10Z" fill="#81b472"/><path fill="#ed604b" d="M100 18C74 5 84 46 99 40C115 46 127 5 100 18Z"/><path stroke="#ffd0b3" d="M93 22l-1 4"/></g>`
const gorra=`<path d="M45 68C32 0 170 0 155 68Z" fill="#214361"/><path d="M49 61Q101 36 167 57L174 64Q143 75 119 68Q78 59 49 73Z" fill="#477694"/><path fill="#ffcc72" d="M77 36l25 5-23 6-7-4-10-8 12 4 7-12 5 1Z"/>
<path d="M39 91C33 -10 167 -10 161 91" stroke-width="7" fill="none"/>
<g fill="#ffc056"><rect x="29" y="76" width="22" height="36" rx="9"/><rect x="149" y="76" width="22" height="36" rx="9"/></g><path d="M39 103Q35 127 77 121" stroke-width="5" fill="none"/><rect x="68" y="116" width="16" height="10" rx="5" fill="#394e67"/>
<g class="hi"><path d="M144 3H190Q199 3 199 12V34Q199 40 191 40H168L153 51V40H144Q137 40 137 32V11Q137 3 144 3" fill="#fffdf3"/><text x="168" y="31" text-anchor="middle" fill="#192d45" font-family="var(--display)" font-size="26" font-weight="800" stroke="none">Hi!</text></g>`
const boys=`<path d="M38 182Q34 138 80 129H120Q166 138 162 182Z" fill="${coat}"/><path d="M61 181V163M139 181V163M100 181V158" fill="none"/>
<path d="M80 129Q100 158 120 129L130 136 100 162 70 136Z" fill="#c8c89f"/>
<path d="M61 144 76 138M139 144 124 138" stroke="#ffd47a" stroke-width="6"/><path d="M114 160h18v9h-18Z" fill="#e1ae4f"/>
<g class="head"><g fill="${skin}"><circle cx="49" cy="93" r="11"/><circle cx="151" cy="93" r="11"/><path d="M50 79C50 12 150 12 150 79V94C150 150 50 150 50 94Z"/></g>
<path d="M49 89Q31 22 100 24Q172 22 151 89L141 75Q112 74 83 52Q74 73 56 77Z" fill="#452f2c"/><path d="M69 77q9-6 18-3m26 0q9-3 18 3" stroke-width="4" fill="none" stroke="#58332a"/>${eyes}
<path d="${m==='think'?'M91 117Q100 113 109 116':m==='yes'?'M87 114Q100 134 113 114Z':'M91 116Q100 122 109 116'}" fill="${m==='yes'?'white':'none'}"/>
${newton?'<path class="bigote" d="M100 106Q94 99 85 105L75 103Q79 117 100 111Q121 117 125 103L115 105Q106 99 100 106Z" fill="#65412d"/>'+casco:gorra}</g>
${newton?'<path d="M23 142V187H91Z" fill="#e6b458"/><path d="M33 160V178H59Z" fill="#fff6d0"/><path d="M71 181v6M61 181v6M51 181v6" stroke-width="2"/><circle cx="58" cy="157" r="9" fill="#e8a577"/>':'<g class="voz" fill="none" stroke="#eda43d" stroke-width="4"><path d="M151 128q8 6 0 14"/><path d="M159 123q13 10 0 24"/><path d="M167 118q17 15 0 34"/></g>'}`
const figure=n===0?owl:n>2?boys:human+(m==='yes'?hand:'')
return `<g class="retrato ${m} r${n}" transform="translate(5 19)" stroke="#17263a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><g class="live">${figure}${m==='yes'?stars:''}</g></g>`
}
// El teniente comparte gestos y equipación en la portada y en las fichas.
function teniente(mood) {
  const alegre=mood==='feliz', duda=mood==='triste';
  const ojo=x=>`<g transform="translate(${x} 94)"><g class="eye">
    <path d="M-12 0Q-3 -11 11 -3Q7 7 -8 6Z" fill="#fffae9" stroke-width="2.4"/>
    <ellipse cx="3" cy="-1" rx="5" ry="6" fill="#172430" stroke="none"/><circle cx="5" cy="-3" r="1.7" fill="white" stroke="none"/></g></g>`;
  return `<g class="retrato oficial" stroke="#142631" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path fill="#425e4e" d="M23 214L24 183Q26 160 60 150L79 143H136L166 155Q185 163 186 187V214Z"/>
    <path d="M65 149L102 208L147 148L127 137H84Z" fill="#b0b88b"/>
    <path d="M87 129V153L108 171L127 151V128Z" fill="#ba6c45"/>
    <path d="M58 149L79 141L107 173L80 164L75 174Z M146 147L133 141L107 173L130 165L135 175Z" fill="#7f9363"/>
    <path d="M38 160L64 149L68 158L41 170Z M147 150L172 160L168 170L143 159Z" fill="#233d3a"/>
    <path d="M49 159L51 164M56 156L58 161M154 156L152 161M161 159L159 164" stroke="#ffcc5e" stroke-width="3"/>
    <g class="cabeza-mando">
      <path d="M52 91Q26 76 35 108Q38 120 54 118M153 89Q177 79 169 105Q166 116 156 116" fill="#cf8051"/>
      <path d="M48 75Q45 33 104 33T158 85L156 114Q154 130 131 145L86 146L54 122Z" fill="#f3ac71"/>
      <path d="M49 78L68 65L74 96L69 114L96 138L73 130L51 110Z" fill="#d58653" stroke="none"/>
      <path d="M49 67L66 59L62 99L52 100ZM144 60L157 72L154 90L148 84Z" fill="#43352c"/>
      <path d="M52 96L62 96L69 113L87 120L99 112H127L139 118L150 107L156 96L154 122Q148 139 126 152L98 155Q77 153 59 130Z" fill="#49332b"/>
      <path d="M63 113Q83 144 114 148L94 148L75 137Z" stroke="none" fill="#714c37"/>
      ${ojo(88)}${ojo(134)}
      <path d="${duda?'M75 84L98 77M124 78L144 84':'M74 79L98 83M123 83L144 77'}" stroke="#382a26" stroke-width="7"/>
      <path d="M115 96L120 106L110 109" stroke="#ac5637" fill="none" stroke-width="3.3"/>
      <path d="${alegre?'M101 123Q117 125 130 120Q117 140 101 123Z':duda?'M106 129Q116 122 124 128':'M108 126L125 124'}" fill="#fff5da" stroke-width="3"/>
      <path d="M47 76L22 72Q7 61 24 42Q37 24 92 20Q148 8 159 43L160 65Q104 55 47 76Z" fill="#325648"/>
      <path d="M23 62Q45 29 99 27L63 37L43 59Z" fill="#527664" stroke="none"/>
      <path d="M45 68Q99 51 160 57L159 67Q106 61 47 78Z" fill="#24332f"/>
      <path d="M119 24L138 29V43L129 53L114 44V29Z" fill="#243739" stroke-width="2.5"/>
      <path d="M126 27L130 35L139 36L132 42L133 50L126 46L118 49L120 40L114 35L123 35Z" fill="#ffc359" stroke-width="1.6"/>
      <path d="M46 81L42 61" stroke-width="6"/><rect x="34" y="81" width="21" height="32" rx="8" fill="#354a48"/>
      <path d="M43 89V104" stroke="#789080"/><path d="M43 108Q41 133 81 130" fill="none"/><rect x="76" y="125" width="14" height="9" rx="4" fill="#1e3037"/>
    </g>
    <path class="mangas-borde" d="M42 195L45 200L60 188 M169 195L166 200L159 188" fill="none" stroke-width="26"/>
    <path class="mangas" d="M42 195L45 200L60 188 M169 195L166 200L159 188" fill="none" stroke-width="17" stroke="#587356"/>
    <g class="prismaticos">
      <path d="M72 176H146L149 191H68Z" fill="#334350"/>
      ${[86,133].map(x=>`<g transform="translate(${x} 191)"><path d="M-20 1L-14 -23H14L20 1Z" fill="#354d53"/><circle r="20" fill="#223941"/><circle r="14" fill="#447888" stroke="#91bfc1" stroke-width="2"/><path d="M-8 -3Q-6 -9 2 -9" fill="none" stroke="#d3faf9"/></g>`).join('')}
      <path d="M66 197Q47 192 55 177L65 173Q74 172 72 180Z M151 196Q170 191 164 178L154 172Q145 170 145 179Z" fill="#efab70" stroke-width="3"/>
    </g></g>`;
}

const PJ = Object.fromEntries(['teo','integral','ada','newton','speak'].map((name,i)=>[name, mood=>i===1?teniente(mood):retrato(i,({feliz:'yes',triste:'think',sorpresa:'surprise',firme:'firm'})[mood]||'firm')]))

export function personaje(nombre, mood = 'feliz', etiqueta = '') {
  const label = etiqueta ? `role="img" aria-label="${etiqueta}"` : 'aria-hidden="true"';
  return `<svg class="pj pj-${nombre}" viewBox="0 0 210 226" ${label}>${PJ[nombre](mood)}</svg>`;
}

// Escena del héroe: plano cartesiano, fórmula del tiro parabólico, el teniente y su dotación.
export function heroe() {
  const rejilla = [];
  for (let x = 40; x < 560; x += 80) rejilla.push(`<path d="M${x} 0 V460"/>`);
  for (let y = 40; y < 460; y += 80) rejilla.push(`<path d="M0 ${y} H560"/>`);
  const coords = 'ABCDEFG'.split('').map((c, i) => `<text x="${80 * i + 44}" y="16">${c}</text>`).join('')
    + [1, 2, 3, 4, 5, 6].map((n, i) => `<text x="6" y="${80 * i + 56}">${n}</text>`).join('');
  return `<svg class="hero-art" viewBox="0 0 560 460" role="img" aria-label="Plano cartesiano en el que dos artilleros cargan una pieza, se tapan los oídos y disparan hacia una bandera; el teniente Integral observa">
    <rect x="0" y="0" width="560" height="460" rx="18" fill="var(--map)"/>
    <g class="rejilla" stroke="var(--grid)" stroke-width="1">${rejilla.join('')}</g>
    <g class="coords" fill="var(--muted)" font-family="var(--display)" font-size="13">${coords}</g>
    <g class="ejes" stroke="var(--contour)" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M40 ${SUELO} H544 M40 ${SUELO} V30"/><path d="M536 ${SUELO - 6} L545 ${SUELO} L536 ${SUELO + 6} M34 39 L40 30 L46 39"/></g>
    <g fill="var(--contour)" font-family="var(--display)" font-size="16" font-weight="700"><text x="538" y="${SUELO + 24}">x</text><text x="50" y="34">y</text></g>
    <g opacity=".17" fill="var(--contour)">
    <path d="M2 380L87 312L132 328L220 262L264 292L320 274L384 310L450 242L520 263L559 241V398H2Z" opacity=".38"/>
    <path d="M0 389L95 364L152 331L217 352L298 327L368 361L462 297L508 312L560 289V398H0Z" opacity=".46"/></g>
    <g class="montana">
      <g class="curvas" fill="none" stroke="var(--contour)" stroke-width="2">${[[84, 56], [56, 38], [28, 19]].map(([rx, ry], i) => `<ellipse pathLength="1" style="--i:${i}" cx="466" cy="128" rx="${rx}" ry="${ry}"/>`).join('')}</g>
      <text x="466" y="176" text-anchor="middle" class="cota" font-family="var(--display)" font-size="14" fill="var(--contour)">cota 412</text>
    </g>
    <path d="${TIRO}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="3 7" opacity=".64"/>
    <g class="bandera"><path d="M466 128 V78" ${S}/><path d="M466 80 L500 90 L466 102 Z" fill="var(--alert)" ${S}/><circle cx="466" cy="128" r="5" fill="var(--signal)" ${S}/></g>
    <g class="pj-g" transform="translate(1 270) scale(.67)">${PJ.integral('feliz')}</g>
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
