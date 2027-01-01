// Problemas de varios apartados con números nuevos. La estructura es la de los ejercicios de problemas de Ingenieros.
// Cada familia recibe el azar y devuelve {a, tit, e, partes: [{q, v?, u?, s}]}: `v` es el valor que se puede comprobar y `u` su unidad.
import {masFamilias} from './problemas2.js';

const G = 9.81, K = 9e9, EPS = 1 / (4 * Math.PI * K), RG = 8.314;
export function azar(sem) { let s = sem >>> 0; const n = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const int = (a, b) => a + Math.floor(n() * (b - a + 1)); return {int, pick: l => l[int(0, l.length - 1)]}; }
/** Número legible con cifras significativas y coma decimal, para fórmulas. */
export const cif = (x, k = 4) => {
  if (x === 0) return '0';
  const o = Math.floor(Math.log10(Math.abs(x)));
  if (o >= 5 || o < -3) { let m = +(x / 10 ** o).toFixed(k - 1), z = o; if (Math.abs(m) >= 10) { m /= 10; z++; } return `${String(m).replace('.', '{,}')}\\cdot10^{${z}}`; }
  return String(+x.toFixed(Math.max(0, k - 1 - o))).replace('.', '{,}');
};
const mcd = (a, b) => b ? mcd(b, a % b) : Math.abs(a);
const q = (n, d) => { const g = mcd(n, d) * Math.sign(d); n /= g; d /= g; return d === 1 ? `${n}` : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`; };
const cx = (c, x) => c === 1 ? x : c === -1 ? `-${x}` : `${c}${x}`, mas = c => c < 0 ? `${c}` : `+${c}`, par = c => c < 0 ? `(${c})` : `${c}`;
const mat = M => `\\begin{pmatrix}${M.map(f => f.join('&')).join('\\\\')}\\end{pmatrix}`;

export const FAMILIAS = {
  ...masFamilias({cif, q, cx, mas, par, mat}),
  matriz: ['mat', 'Matriz como transformación del plano', r => {
    const k = r.int(1, 3), t = r.int(1, 3), b = r.pick([-2, -1, 1, 2, 3]), l1 = b + (k + 1) * t; if (!l1) return null;
    const [A, B, C, E] = [b + k * t, t, k * t, b + t], det = A * E - B * C, x = r.pick([-3, -2, 2, 3, 4]), y = r.pick([-4, -1, 1, 5]), p = r.int(1, 4), s = r.pick([-3, -2, 2, 3, 5]), U = A * p + B * s, V = C * p + E * s;
    return {e: `Sea $M=${mat([[A, B], [C, E]])}$.`, partes: [
      {q: `Primera coordenada de la imagen de $(${x},${y})$`, v: A * x + B * y, s: `$M(${x},${y})^T=(${A * x + B * y},${C * x + E * y})$.`},
      {q: `Determinante de $M$`, v: det, s: `$${A}\\cdot${par(E)}-${B}\\cdot${par(C)}=${det}$. Como no es cero, hay inversa: $M^{-1}=${q(1, det)}${mat([[E, -B], [-C, A]])}$.`},
      {q: `Primera coordenada del punto cuya imagen es $(${U},${V})$`, v: p, s: `$M^{-1}(${U},${V})^T=(${p},${s})$.`},
      {q: 'Autovalor mayor de $M$', v: Math.max(l1, b), s: `Traza ${A + E} y determinante ${det}: $\\lambda=${l1}$ y $\\lambda=${b}$.`},
      {q: 'Rectas por el origen que quedan invariantes', s: `Son las direcciones de los autovectores $(1,1)$ y $(1,${-k})$: $y=x$ e $y=${cx(-k, 'x')}$.`}]}; }],
  tangentes: ['mat', 'Parábola, tangentes y áreas', r => {
    const a = r.int(1, 3), n = r.int(2, 8), N = a * n ** 3;
    return {e: `Sea $y=${cx(a * n, 'x')}${mas(-a).replace(/1$/, a === 1 ? '' : '1')}x^2$.`, partes: [
      {q: 'Área entre la curva y el eje $OX$', v: N / 6, s: `Corta en $x=0$ y $x=${n}$: $\\int_0^{${n}}y\\,dx=${q(N, 6)}$.`},
      {q: 'Ordenada del punto donde se cortan las tangentes trazadas en los cortes con $OX$', v: a * n * n / 2, s: `Tangentes $y=${cx(a * n, 'x')}$ e $y=${cx(-a * n, 'x')}+${a * n * n}$. Se cortan en $x=${q(n, 2)}$, $y=${q(a * n * n, 2)}$.`},
      {q: 'Área entre la curva y las dos tangentes', v: N / 12, s: `Triángulo menos parábola: $${q(N, 4)}-${q(N, 6)}=${q(N, 12)}$.`},
      {q: 'Volumen al girar el recinto de la curva alrededor de $OX$, dividido entre $\\pi$', v: a * a * n ** 5 / 30, s: `$V=\\pi\\int_0^{${n}}y^2dx=${q(a * a * n ** 5, 30)}\\pi$.`}]}; }],
  parametro: ['mat', 'Sistema con parámetro', r => {
    const s = r.int(-3, 3), t = r.pick([1, 2, 3, 4]), p = s + t, k = r.pick([-4, -2, 2, 3, 4]), si = -t / k !== 2; if (!si) return null;
    return {e: `Considera el sistema $\\begin{cases}x-ay=${p}\\\\ax-y=${s === 0 ? t : `${cx(s, 'a')}${mas(t)}`}\\end{cases}$.`, partes: [
      {q: 'Valores de $a$ que anulan el determinante', s: '$\\Delta=a^2-1$: $a=1$ y $a=-1$. En los demás casos hay solución única.'},
      {q: `Para $a=2$, valor de $y$`, v: -t / 3, s: `En general $y=\\frac{${-t}}{a+1}$. Con $a=2$, $y=${q(-t, 3)}$.`},
      {q: `Para $a=2$, valor de $x$`, v: p - 2 * t / 3, s: `$x=${p}+a\\,y=${q(3 * p - 2 * t, 3)}$.`},
      {q: 'Discusión en $a=1$ y $a=-1$', s: `Con $a=1$ las dos ecuaciones son $x-y=${p}$: infinitas soluciones. Con $a=-1$ quedan $x+y=${p}$ y $x+y=${s - t}$: incompatible.`},
      {q: `Valor de $a\\neq1$ para que $y=${k}$`, v: -1 - t / k, s: `$a+1=${q(-t, k)}$, luego $a=${q(-t - k, k)}$.`}]}; }],
  edo: ['mat', 'EDO con raíz doble, máximo y área', r => {
    const k = r.int(1, 4), A = r.int(1, 4), C = r.int(k * A + 1, k * A + 4), B = C - k * A, xm = 1 / k - A / C;
    return {e: `Sea $y''+${cx(2 * k, "y'")}+${cx(k * k, 'y')}=0$ con $y(0)=${A}$ e $y'(0)=${B}$.`, partes: [
      {q: 'Solución particular', s: `Raíz doble $-${k}$: $y=e^{-${k === 1 ? '' : k}x}(${A}+${cx(C, 'x')})$, con $C_2=y'(0)+${k}\\,y(0)=${C}$.`},
      {q: 'Valor de $y(1)$', v: Math.exp(-k) * (A + C), s: `$y(1)=${A + C}\\,e^{-${k}}=${cif(Math.exp(-k) * (A + C))}$.`},
      {q: 'Abscisa del máximo', v: xm, s: `$y'=e^{-${k === 1 ? '' : k}x}(${B}-${cx(k * C, 'x')})=0$ en $x=${q(B, k * C)}$.`},
      {q: 'Área bajo la curva entre $0$ e infinito', v: A / k + C / k / k, s: `$\\int_0^\\infty e^{-kx}(A+Cx)dx=\\frac Ak+\\frac C{k^2}=${q(A * k + C, k * k)}$.`}]}; }],
  polares: ['mat', 'Volumen y superficie en polares', r => {
    const a = r.int(1, 5), c = r.int(1, 3), S = (Math.pow(1 + 4 * c * c * a * a, 1.5) - 1) / (6 * c * c);
    return {e: `Sea el sólido limitado por $z=${cx(c, '(x^2+y^2)')}$, $z=0$ y $x^2+y^2=${a * a}$.`, partes: [
      {q: 'Volumen, dividido entre $\\pi$', v: c * a ** 4 / 2, s: `$V=2\\pi\\int_0^{${a}}${c === 1 ? '' : c}r^3dr=${q(c * a ** 4, 2)}\\pi$.`},
      {q: 'Fracción del cilindro que lo contiene', v: .5, s: `El cilindro mide $\\pi\\cdot${a * a}\\cdot${c * a * a}$: el sólido es justo la mitad.`},
      {q: 'Área de la superficie curva superior, dividida entre $\\pi$', v: S, s: `$2\\pi\\int_0^{${a}}\\sqrt{1+${4 * c * c}r^2}\\,r\\,dr=\\pi\\,\\frac{(${1 + 4 * c * c * a * a})^{3/2}-1}{${6 * c * c}}=${cif(S)}\\pi$.`}]}; }],
  giratoria: ['fis', 'Bola en una esfera que gira', r => {
    const cm = r.pick([8, 10, 12, 15, 20, 25]), R = cm / 100, w0 = Math.sqrt(G / R), f = r.pick([2, 3, 4, 5, 6]), W = 2 * Math.PI * f, ang = r.pick([30, 45, 60]); if (W < w0 * 1.15) return null;
    const th = Math.acos(G / W / W / R), v = W * R * Math.sin(th), rpm = Math.sqrt(G / R / Math.cos(ang * Math.PI / 180)) * 30 / Math.PI;
    return {e: `Una bola pequeña gira sin deslizar respecto a una esfera hueca y lisa de ${cm} cm de radio, que da ${f} vueltas por segundo alrededor de su diámetro vertical. Usa $g=9{,}81$ m/s².`, partes: [
      {q: 'Ángulo del radio de la bola con la vertical', v: th * 180 / Math.PI, u: 'grados', s: `$N\\cos\\theta=mg$ y $N=m\\Omega^2R$, luego $\\cos\\theta=\\frac{g}{\\Omega^2R}=${cif(Math.cos(th))}$ y $\\theta=${cif(th * 180 / Math.PI)}^\\circ$.`},
      {q: 'Velocidad de la bola', v, u: 'm/s', s: `$v=\\Omega R\\operatorname{sen}\\theta=${cif(v)}$ m/s.`},
      {q: `Revoluciones por minuto para que el ángulo sea ${ang}°`, v: rpm, u: 'rpm', s: `$\\Omega=\\sqrt{\\frac{g}{R\\cos${ang}^\\circ}}$, que son ${cif(rpm).replace('{,}', ',')} rpm.`},
      {q: '¿Cambia algo si la masa se duplica?', s: 'No. La masa aparece en las dos ecuaciones y se simplifica.'}]}; }],
  deposito: ['fis', 'Depósito que se vacía por el fondo', r => {
    const h = r.int(3, 20), D = r.pick([4, 5, 6, 8, 10, 12]), v = Math.sqrt(2 * G * h), Q = Math.PI * (D / 200) ** 2 * v, p = 101000 + 1000 * G * h, y = r.int(2, 9), x = v * Math.sqrt(2 * y / G);
    return {e: `Un depósito abierto tiene ${h} m de agua y una boca de ${D} cm de diámetro en el fondo. Toma $p_0=101\\,000$ Pa, $g=9{,}81$ m/s² y $\\mu=10^{-3}$ Pa·s.`, partes: [
      {q: 'Presión absoluta en el fondo', v: p, u: 'Pa', s: `$p_0+\\rho gh=${cif(p, 6)}$ Pa.`},
      {q: 'Velocidad de salida', v, u: 'm/s', s: `Torricelli: $\\sqrt{2gh}=${cif(v)}$ m/s.`},
      {q: 'Caudal', v: Q * 1000, u: 'l/s', s: `$Q=\\pi r^2v$ con $r=${cif(D / 200)}$ m: ${cif(Q * 1000).replace('{,}', ',')} l/s.`},
      {q: 'Número de Reynolds en la boca', v: 1e6 * v * D / 100, s: `$Re=\\frac{\\rho vD}{\\mu}=${cif(1e6 * v * D / 100)}$: flujo turbulento.`},
      {q: `Si el chorro sale horizontal a ${y} m del suelo, ¿a qué distancia cae?`, v: x, u: 'm', s: `Tarda $\\sqrt{2\\cdot${y}/g}$ en caer: $x=${cif(x)}$ m.`}]}; }],
  dielectrico: ['fis', 'Esfera dieléctrica cargada', r => {
    const cm = r.pick([4, 5, 6, 8, 10]), R = cm / 100, k = r.pick([2, 2.5, 3, 4, 5]), n = r.int(1, 9), rho = n * 1e-6, E1 = rho * R / 2 / 3 / EPS / k, E2 = rho * R / 12 / EPS, VR = rho * R * R / 3 / EPS, V0 = VR + rho * R * R / 6 / EPS / k;
    return {e: `Una esfera dieléctrica de ${cm} cm de radio y $\\varepsilon_r=${String(k).replace('.', '{,}')}$ tiene una carga uniforme de ${n} µC/m³. Fuera hay vacío. Usa $\\frac{1}{4\\pi\\varepsilon_0}=9\\cdot10^9$.`, partes: [
      {q: 'Campo a la mitad del radio', v: E1, u: 'V/m', s: `$E=\\frac{\\rho r}{3\\varepsilon_0\\varepsilon_r}=${cif(E1)}$ V/m.`},
      {q: 'Campo a una distancia del centro igual a dos radios', v: E2, u: 'V/m', s: `$E=\\frac{\\rho R^3}{3\\varepsilon_0(2R)^2}=${cif(E2)}$ V/m.`},
      {q: 'Potencial en la superficie', v: VR, u: 'V', s: `$V(R)=\\frac{\\rho R^2}{3\\varepsilon_0}=${cif(VR)}$ V.`},
      {q: 'Potencial en el centro', v: V0, u: 'V', s: `Se suma $\\int_0^RE\\,dr=\\frac{\\rho R^2}{6\\varepsilon_0\\varepsilon_r}$: ${cif(V0).replace('{,}', ',')} V.`},
      {q: '¿Qué magnitud es continua en la superficie, $E$ o $D$?', s: `$D$, porque no hay carga libre superficial. $E$ es ${String(k).replace('.', ',')} veces mayor justo fuera que justo dentro.`}]}; }],
  condensador: ['fis', 'Condensador esférico', r => {
    const a = r.int(2, 8), b = a + r.int(1, 6), V = r.pick([50, 100, 200, 500]), k = r.pick([2, 3, 4, 5]), C = a * b / (b - a) / 100 / K, Qc = C * V;
    return {e: `Un condensador esférico tiene radios de ${a} y ${b} cm, con vacío entre las armaduras, y se conecta a ${V} V. Usa $\\frac{1}{4\\pi\\varepsilon_0}=9\\cdot10^9$.`, partes: [
      {q: 'Capacidad', v: C * 1e12, u: 'pF', s: `$C=4\\pi\\varepsilon_0\\frac{ab}{b-a}=${cif(C * 1e12)}$ pF.`},
      {q: 'Carga', v: Qc * 1e9, u: 'nC', s: `$Q=CV=${cif(Qc * 1e9)}$ nC.`},
      {q: 'Energía almacenada', v: .5 * C * V * V * 1e6, u: 'µJ', s: `$\\frac12CV^2=${cif(.5 * C * V * V * 1e6)}$ µJ.`},
      {q: 'Campo junto a la armadura interior', v: K * Qc / (a / 100) ** 2, u: 'V/m', s: `$E=\\frac{Q}{4\\pi\\varepsilon_0a^2}=${cif(K * Qc / (a / 100) ** 2)}$ V/m.`},
      {q: `Se desconecta la pila y se llena con un dieléctrico de $\\varepsilon_r=${k}$. Nueva tensión`, v: V / k, u: 'V', s: `La carga no cambia y $C$ se multiplica por ${k}: $V'=${cif(V / k)}$ V.`}]}; }],
  choque: ['fis', 'Choque de dos carros', r => {
    const m1 = r.int(1, 4), m2 = r.int(1, 6), u = r.int(2, 8), e = r.pick([.5, .6, .8, 1]), v1 = u * (m1 - e * m2) / (m1 + m2), v2 = u * m1 * (1 + e) / (m1 + m2), p = (1 - e * e) * m2 / (m1 + m2) * 100, t = r.int(2, 5);
    return {e: `Un carro de ${m1} kg a ${u} m/s choca de frente con otro de ${m2} kg en reposo. El coeficiente de restitución es ${String(e).replace('.', ',')}.`, partes: [
      {q: 'Velocidad del primer carro después (negativa si retrocede)', v: v1, u: 'm/s', s: `Momento y restitución: $v_1'=u\\frac{m_1-em_2}{m_1+m_2}=${cif(v1)}$ m/s.`},
      {q: 'Velocidad del segundo carro después', v: v2, u: 'm/s', s: `$v_2'=u\\frac{(1+e)m_1}{m_1+m_2}=${cif(v2)}$ m/s.`},
      {q: 'Porcentaje de energía cinética perdida', v: p, u: '%', s: `$1-\\frac{E'}{E}=(1-e^2)\\frac{m_2}{m_1+m_2}=${cif(p)}\\,\\%$.`},
      {q: `Separación ${t} s después del choque`, v: e * u * t, u: 'm', s: `Se separan a $e\\,u=${cif(e * u)}$ m/s: ${cif(e * u * t).replace('{,}', ',')} m.`}]}; }],
  ciclo: ['fis', 'Ciclo de tres procesos', r => {
    const n = r.pick([1, 2]), T1 = r.pick([300, 310, 320]), T2 = T1 + r.pick([100, 150, 200, 250]), p1 = r.pick([1, 1.5, 2]), rp = (T2 / T1) ** 3.5, w12 = -2.5 * n * RG * (T2 - T1), q23 = n * RG * T2 * Math.log(rp), q31 = -3.5 * n * RG * (T2 - T1), w = q23 + q31;
    return {e: `${n === 1 ? 'Un mol' : 'Dos moles'} de gas diatómico ideal ($c_v=\\frac52R$) ${n === 1 ? 'describe' : 'describen'} un ciclo: compresión adiabática de ${T1} a ${T2} K, expansión isoterma hasta la presión inicial y enfriamiento a presión constante. La presión inicial es ${String(p1).replace('.', ',')} bar y $R=8{,}314$ J/(mol·K).`, partes: [
      {q: 'Presión máxima', v: p1 * rp, u: 'bar', s: `$p_2=p_1(T_2/T_1)^{7/2}=${cif(p1 * rp)}$ bar.`},
      {q: 'Trabajo en la compresión adiabática (con signo)', v: w12, u: 'J', s: `$W=-nc_v\\Delta T=${cif(w12)}$ J: lo recibe el gas.`},
      {q: 'Calor absorbido en la isoterma', v: q23, u: 'J', s: `$Q=nRT_2\\ln\\frac{p_2}{p_1}=${cif(q23)}$ J.`},
      {q: 'Trabajo neto del ciclo', v: w, u: 'J', s: `Calor neto: $${cif(q23)}-${cif(-q31)}=${cif(w)}$ J.`},
      {q: 'Rendimiento', v: w / q23 * 100, u: '%', s: `$\\eta=\\frac{W}{Q_{abs}}=${cif(w / q23 * 100)}\\,\\%$, menor que el de Carnot (${cif((1 - T1 / T2) * 100).replace('{,}', ',')} %).`}]}; }]
};
export const FAM = Object.entries(FAMILIAS).map(([k, [a, tit]]) => ({k, a, tit}));
/** Problema de la familia `k` con la semilla dada. La misma semilla da siempre el mismo problema. */
export function crearProblema(k, sem) { const [a, tit, f] = FAMILIAS[k], r = azar(sem); for (let i = 0; i < 60; i++) { const p = f(r); if (p) return {k, a, tit, sem, ...p}; } throw new Error('Sin parámetros válidos: ' + k); }
/** Lee «3,14», «1.2e3» o «-5/3». */
export function leerNumero(t) { const s = String(t).trim().replace(/\s/g, '').replace(',', '.').replace(/^\+/, ''), m = s.match(/^(-?\d*\.?\d+(?:e-?\d+)?)(?:\/(\d*\.?\d+))?$/i); if (!m) return null; const x = Number(m[1]) / (m[2] ? Number(m[2]) : 1); return Number.isFinite(x) ? x : null; }
/** Acierto con un 1 % de margen, para no castigar el redondeo. */
export const acierta = (x, v) => Math.abs(x - v) <= Math.max(Math.abs(v) * .01, 1e-9);
