import {reducido} from '../ui.js';

export const SUELO = 398;
export const TIRO = 'M309 262 Q388 14 466 128';
const PERIODO = 6200;
const tramo = (k,a,b) => Math.min(1,Math.max(0,(k-a)/(b-a)));
const ease = t => t*t*(3-2*t);
const entre = (k,a,b) => ease(tramo(k,a,b));
const linea = (d,w,c) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const doble = (d,w,c) => linea(d,w+4,'#162a31')+linea(d,w,c);

function artillero(id) {
  const uno = id==='cargador', piel=uno?'#eeae70':'#b96b44', ropa=uno?'#65805c':'#526f68';
  const brazo = lado => `<g class="brazo-${lado}">
    <path stroke="#152932" stroke-width="13" fill="none"/><path stroke="${ropa}" stroke-width="8" fill="none"/>
    <rect x="-5" y="-5" width="10" height="10" rx="4" fill="#b8aa7b"/></g>`;
  return `<g class="${id}" stroke="#162b30" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
    <ellipse rx="25" ry="3" cy="0" fill="#193c37" opacity=".17" stroke="none"/>
    ${[-1,1].map((s,i)=>`<g class="pierna${i}" transform="translate(${s*8} -25)">
      ${doble('M0 0L'+(s*2)+' 18',9,ropa)}
      <path d="M-5 16H5L10 21V25H-6Z" fill="#2a3535"/>
      <path d="M-4 10H4" stroke="#85926a" stroke-width="3"/></g>`).join('')}
    <g class="torso">
      <path d="M-16 -23V-49L-8 -55H8L16 -49V-23Z" fill="${ropa}"/>
      <path d="M-10 -52L-8 -43H8L10 -52M-15 -28H15" fill="none" stroke-width="4"/>
      <path d="M-9 -41H9V-31H-9Z" fill="#40514a"/><path d="M-5 -37H5" stroke="#c8c887"/>
      <g transform="translate(${uno?2:-2} 0)">
        <path d="M-17 -74Q-16 -89 0 -89T17 -74V-64Q15 -52 3 -51H-4Q-16 -54 -17 -65Z" fill="${piel}"/>
        <path d="M-15 -67L-12 -59L-4 -52H5L13 -61L15 -67" fill="none" stroke="#493d2d" stroke-width="3"/>
        <g class="ojos-micro" fill="#12242d" stroke="none"><ellipse cx="-5" cy="-66" rx="2.2" ry="3"/><ellipse cx="7" cy="-66" rx="2.2" ry="3"/></g>
        <path d="${uno?'M-3 -59Q1 -56 5 -59':'M-5 -58L1 -61L6 -58'}" fill="none"/>
        <path d="M-20 -71Q-19 -92 0 -92Q19 -92 20 -71Z" fill="${ropa}"/>
        <path d="M-14 -80Q-8 -89 2 -88" stroke="#a8bb87" stroke-width="3" fill="none"/>
        <path d="M-21 -71Q0 -75 21 -71" fill="none" stroke-width="4"/>
        <rect x="-20" y="-74" width="8" height="14" rx="3" fill="#354d48"/><rect x="14" y="-74" width="7" height="14" rx="3" fill="#354d48"/>
        ${uno?'<path d="M-5 -80H6V-74H-5Z" fill="#d8ae59"/>':'<path d="M-15 -75L-13 -82H12L16 -75Z" fill="#74989b"/>'}
      </g>
      ${brazo(0)}${brazo(1)}
    </g></g>`;
}

const municion = `<g stroke="#172a33" stroke-linejoin="round" stroke-width="2">
  <path d="M-17 -6H4Q13 -6 22 0Q13 6 4 6H-17Z" fill="#45584f"/>
  <path d="M-16 1H18L7 5H-16Z" fill="#23363b" stroke="none"/>
  <path d="M5 -5.8Q15 -5 22 0Q14 5 5 5.8Z" fill="#dc6a32" stroke-width="1.3"/>
  <path d="M-13 -6H-8V6H-13ZM0 -6H3V6H0Z" fill="#f1bc53" stroke-width=".8"/>
  <path d="M-15 -3H9L14 -2" stroke="#fff4cc" stroke-width="1.2" fill="none"/>
</g>`;

export function dotacionSVG() {
  return `<g stroke="#172c34" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">
    <ellipse cx="267" cy="400" rx="109" ry="6" fill="#213b39" opacity=".13" stroke="none"/>
    <g class="caja-municion" transform="translate(149 397)">
      ${[-14,-3,8].map(x=>`<g transform="translate(${x} -25) rotate(-90) scale(.71)">${municion}</g>`).join('')}
      <path d="M-23 0V-25H18V0Z" fill="#908257"/><path d="M-22 -19H17M-14 -23V-2M9 -23V-2" stroke="#463f2e"/><path d="M-6 -12H2" stroke="#ecd29b"/>
    </g>
    <g class="pieza">
      ${doble('M276 364L211 395H199M280 369L242 396',10,'#4e674c')}
      <g transform="translate(268 365) rotate(-68.3)">
        <g class="tubo">
          <path d="M-14 -13H43L49 -9H110V9H49L43 13H-14Z" fill="#526c56"/>
          <path d="M0 4H108V8H0Z" fill="#293d38" stroke="none"/>
          <path d="M15 -8H40M50 -5H103" stroke="#acbb8c" stroke-width="2"/>
          <path d="M-18 -16H6V16H-18Z M37 -15H47V15H37Z M93 -12H110V12H93Z" fill="#738460"/>
          <path d="M99 -6V6M104 -6V6" stroke-width="3"/>
          <ellipse cx="110" rx="2.5" ry="11" fill="#12242a"/>
        </g>
        <rect x="0" y="12" width="61" height="9" rx="4" fill="#839179"/>
      </g>
      <path d="M242 370L256 335L283 327L299 347L292 375Z" fill="#728560"/>
      <path d="M266 336L283 333L292 346" stroke="#b8c899" fill="none"/>
      <g transform="translate(270 370)"><circle r="28" fill="#273338"/><circle r="20" fill="#6b7953"/>
        ${Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45})" d="M-2 -17H2L1 -10H-1Z" fill="#283831"/>`).join('')}
        <circle r="7" fill="#ca9b4e"/><path d="M-2 0H2"/></g>
    </g>
    <path class="cuerda" fill="none" stroke-width="1.8"/>
    ${artillero('cargador')}${artillero('tirador')}
    <g class="dice-oidos" transform="translate(358 278)">
      <path d="M-30 -16H30Q40 -16 40 -7V6Q40 15 30 15H4L-4 23L-6 15H-30Q-40 15 -40 6V-7Q-40 -16 -30 -16" fill="#fffdf3"/>
      <text y="6" text-anchor="middle" font-family="var(--display)" font-weight="800" font-size="17" stroke="none" fill="#192b32">¡Oídos!</text>
    </g>
    <path class="estela" fill="none" stroke="#c47f38" stroke-width="3" stroke-linecap="round" stroke-opacity=".8"/>
    <g class="humo" fill="none" stroke="#75918c" stroke-width="4">
      <path d="M0 0C-17 -26 15 -32 0 -61S18 -92 15 -109" opacity=".58"/>
      <path d="M4 -2Q25 -23 12 -46T24 -79" opacity=".45"/>
    </g>
    <g class="fogonazo" stroke="none">
      <path d="M0 -9L29 -23L19 -9L64 -13L40 -3L85 1L41 6L53 17L21 10L32 27L0 9Z" fill="#e46825"/>
      <path d="M0 -7L25 -12L17 -5L62 0L21 5L28 14L0 7Z" fill="#ffcb44"/>
      <path d="M0 -4L37 0L0 5Z" fill="#fffde1"/>
    </g>
    <g class="proyectil">${municion}</g>
    <g class="impacto" stroke="#d96925" stroke-width="3">
      ${Array.from({length:9},(_,i)=>`<path transform="rotate(${40*i})" d="M0 -11V-${i%2?26:37}"/>`).join('')}
      <path d="M0 -19L4 -6L17 -3L6 3L12 15L0 7L-12 15L-7 3L-17 -3L-5 -6Z" fill="#ffdb6a" stroke-width="1"/>
    </g>
  </g>`;
}

// Se obtiene la orientación a partir de la tangente de la parábola del dibujo.
const punto = t => [309+158*t-t*t,262-496*t+362*t*t];
const giro = t => Math.atan2(-496+724*t,158-2*t)*180/Math.PI;
const mover = (x,y,r=0) => `translate(${x} ${y}) rotate(${r})`;
function pose(el,k) {
  const prop = (s,n,v) => el(s).setAttribute(n,v);
  const mueve = (s,t) => prop(s,'transform',t);
  const alfa = (s,a) => prop(s,'opacity',a);
  const ida=entre(k,0,.2), vuelta=entre(k,.27,.39), entrega=entre(k,.2,.27);
  const x=185+34*(ida-vuelta), paso=Math.sin((ida+vuelta)*Math.PI*2);
  const cubre=entre(k,.39,.455)-entre(k,.81,.9), fuego=.48, fin=.78;
  const dt=tramo(k,fuego,fuego+.13), retro=entre(dt,0,.12)*(1-entre(dt,.12,1));
  const eleva=entre(k,.29,.45)-entre(k,.81,.97);
  mueve('.prismaticos',mover(0,-95*eleva));
  for (const selector of ['.mangas','.mangas-borde']) {
    const y=188-95*eleva;
    prop(selector,'d',`M42 195L45 ${y+12}L60 ${y} M169 195L166 ${y+12}L159 ${y}`);
  }
  mueve('.cargador',mover(x,SUELO-2*Math.abs(paso)));
  mueve('.tirador',mover(351,SUELO));
  for (const [i,s] of [[0,-1],[1,1]]) {
    mueve('.cargador .pierna'+i,`translate(${8*s} -25) rotate(${s*paso*23})`);
    for(const persona of ['.cargador','.tirador']){
      const carga=persona==='.cargador';
      const inicio=carga?1-entre(k,.23,.32)+entre(k,.94,1):0;
      const hx=carga ? s*20+(21+s*10-s*20)*inicio : (i?24:-36);
      const hy=carga ? -25-15*inicio : (i?-25:-38);
      const mx=hx+(s*17-hx)*cubre,my=hy+(-67-hy)*cubre;
      const bx=s*(21+9*cubre)+(carga?inicio*14:0),by=-32-14*cubre;
      const a=persona+' .brazo-'+i;
      for(const path of [' path:first-child',' path:nth-child(2)'])prop(a+path,'d',`M${s*13} -47L${bx} ${by}L${mx} ${my}`);
      mueve(a+' rect',mover(mx,my));
    }
  }
  mueve('.cargador .torso',`rotate(${6*entrega*(1-vuelta)-4*retro} 0 -21)`);
  mueve('.tirador .torso',`rotate(${6*retro} 0 -21)`);
  prop('.cuerda','d','M294 348Q304 360 315 360');
  alfa('.cuerda',1-cubre);
  alfa('.dice-oidos',entre(k,.33,.36)-entre(k,.443,.47));
  const t=tramo(k,fuego,fin), vuelo=t>0&&t<1;
  const [px,py]=punto(t), u=Math.max(0,t-.22), [ax,ay]=punto(u);
  const cx=ax+(t-u)*(79-u),cy=ay+(t-u)*(-248+362*u);
  prop('.estela','d',`M${ax} ${ay}Q${cx} ${cy} ${px} ${py}`);
  alfa('.estela',vuelo?.85:0);
  const carga=mover(x+23+22*entrega,351+9*entrega,-15-53*entrega);
  mueve('.proyectil',vuelo?mover(px,py,giro(t)):carga+' scale(.82)');
  alfa('.proyectil',vuelo?1:1-entre(k,.235,.268)+entre(k,.95,1));
  mueve('.tubo',mover(-13*retro,0));
  const flash=tramo(k,fuego,fuego+.034);
  alfa('.fogonazo',flash>0?1-flash**1.6:0);
  mueve('.fogonazo',mover(309,262,-68.3)+' scale('+(1-.6*flash)+')');
  const h=tramo(k,fuego,fuego+.205);
  mueve('.humo',mover(309+25*h,262-27*h,15*h)+' scale('+(.21+.83*h)+')');
  alfa('.humo',.85*entre(h,0,.13)*(1-h));
  const im=tramo(k,fin,fin+.095);
  mueve('.impacto',mover(466,128,im*12)+' scale('+(.4+im)+')');
  alfa('.impacto',im>0?(1-im)**2:0);
}

export function dotacion(v) {
  const svg=v.querySelector('.hero-art');
  if(!svg||svg.dataset.viva)return;
  svg.dataset.viva=1;
  const cache=new Map();
  const el=s=>{if(!cache.has(s))cache.set(s,svg.querySelector(s));return cache.get(s);};
  pose(el,.57);
  if(reducido())return;
  let id=0, inicio, elapsed=0;
  function tick(now){
    elapsed=(now-inicio)%PERIODO;
    pose(el,elapsed/PERIODO);
    id=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry])=>{
    cancelAnimationFrame(id);
    if(entry.isIntersecting){
      inicio=performance.now()-elapsed;
      id=requestAnimationFrame(tick);
    }
  }).observe(svg);
}
