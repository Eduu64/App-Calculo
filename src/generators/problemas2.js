// Más problemas de varios apartados. Mismo formato que problemas.js.
export const masFamilias = ({cif, q, cx, mas, par, mat}) => {
  const G = 9.81, RG = 8.314, gr = Math.PI / 180, t = x => cif(x).replace('{,}', ','), sen = '\\operatorname{sen}';
  return {
  potencial: ['mat', 'Campo conservativo y su potencial', r => {
    const a = r.int(1, 4), b = r.pick([-3, -2, 2, 3, 4]), c = r.int(1, 3), x = r.int(1, 3), y = r.int(1, 3), U = a * x * x * y + b * y * y + c * x;
    return {e: `Sea el campo $F=(${cx(2 * a, 'xy')}+${c},\\ ${cx(a, 'x^2')}${mas(2 * b)}y)$.`, partes: [
      {q: 'Comprueba que es conservativo', s: `$\\frac{\\partial P}{\\partial y}=${cx(2 * a, 'x')}=\\frac{\\partial Q}{\\partial x}$ en todo el plano.`},
      {q: 'Potencial que se anula en el origen', s: `$U=${cx(a, 'x^2y')}${mas(b)}y^2+${cx(c, 'x')}$. Su gradiente es $F$.`},
      {q: `Trabajo desde el origen hasta $(${x},${y})$`, v: U, s: `$U(${x},${y})-U(0,0)=${U}$, por cualquier camino.`},
      {q: `Divergencia de $F$ en $(${x},${y})$`, v: 2 * a * y + 2 * b, s: `$P_x+Q_y=${cx(2 * a, 'y')}${mas(2 * b)}=${2 * a * y + 2 * b}$.`},
      {q: 'Circulación por la circunferencia de radio 1 centrada en el origen', v: 0, s: 'Es una curva cerrada y el campo es conservativo: el trabajo es cero.'}]}; }],
  sistema: ['mat', 'Sistema lineal de ecuaciones diferenciales', r => {
    const a = r.int(-3, 2), b = r.int(1, 3), A = r.int(1, 4), B = r.int(-2, 5); if (A === B || A === -B || a === b || a === -b || !a) return null; const l1 = a + b, l2 = a - b, c1 = (A + B) / 2, c2 = (A - B) / 2, x = .5, f = c1 * Math.exp(l1 * x) + c2 * Math.exp(l2 * x), M = mat([[a, b], [b, a]]);
    return {e: `Sea $X'=${M}X$ con $X(0)=(${A},${B})$.`, partes: [
      {q: 'Autovalor mayor', v: l1, s: `$(${a}-\\lambda)^2=${b * b}$: $\\lambda=${l1}$ y $\\lambda=${l2}$.`},
      {q: 'Autovectores', s: `$(1,1)$ para $${l1}$ y $(1,-1)$ para $${l2}$.`},
      {q: 'Coeficiente de la parte que va con el autovalor mayor', v: c1, s: `$X(0)=C_1(1,1)+C_2(1,-1)$ da $C_1=${q(A + B, 2)}$ y $C_2=${q(A - B, 2)}$.`},
      {q: 'Valor de $x(0{,}5)$', v: f, s: `$x(t)=C_1e^{\\lambda_1t}+C_2e^{\\lambda_2t}$: en $t=0{,}5$ vale $${cif(f)}$.`},
      {q: 'Tipo de punto crítico del origen', s: l1 * l2 < 0 ? 'Autovalores de signo distinto: punto de silla, inestable.' : l1 < 0 ? 'Autovalores reales y negativos: nodo estable.' : 'Autovalores reales y positivos: nodo inestable.'}]}; }],
  fourier: ['mat', 'Serie de Fourier de una onda cuadrada', r => {
    const A = r.int(1, 20), n = r.pick([3, 5, 7]), L = r.int(1, 3);
    return {e: `Sea $f$ impar y de periodo ${2 * L}, con $f(x)=${A}$ para $0\\lt x\\lt ${L}$.`, partes: [
      {q: 'Término independiente', v: 0, s: 'La función es impar: no hay término constante ni cosenos.'},
      {q: 'Primer coeficiente $b_1$', v: 4 * A / Math.PI, s: `$b_n=\\frac{2}{${L}}\\int_0^{${L}}${A}\\,${sen}\\frac{n\\pi x}{${L}}dx=\\frac{${2 * A}}{n\\pi}(1-\\cos n\\pi)$. Con $n=1$: $\\frac{${4 * A}}{\\pi}=${cif(4 * A / Math.PI)}$.`},
      {q: `Coeficiente $b_${n}$`, v: 4 * A / Math.PI / n, s: `$\\frac{${4 * A}}{${n}\\pi}=${cif(4 * A / Math.PI / n)}$. Los de orden par son cero.`},
      {q: `Valor de la serie en $x=${L}$`, v: 0, s: `Hay un salto de $${A}$ a $-${A}$: la serie da el punto medio, $0$.`},
      {q: 'Porcentaje de la potencia media que lleva el primer armónico', v: 800 / Math.PI ** 2, u: '%', s: `$\\frac{b_1^2/2}{${A * A}}=\\frac{8}{\\pi^2}=81{,}06\\,\\%$.`}]}; }],
  mezcla: ['mat', 'Depósito con salmuera', r => {
    const V = r.pick([100, 200, 400, 500]), Q = r.pick([2, 4, 5, 10]), c = r.pick([.05, .1, .2, .25]), M = r.pick([0, 5, 8, 15]), k = Q / V, E = c * V; if (M === E) return null; const T = r.pick([20, 30, 40]), m = E + (M - E) * Math.exp(-k * T), C = String(c).replace('.', '{,}');
    return {e: `Un depósito tiene ${V} litros de agua con ${M} kg de sal. Entran ${Q} l/min con $${C}$ kg/l de sal y sale el mismo caudal de mezcla.`, partes: [
      {q: 'Ecuación de la masa de sal', s: `$m'=${cif(Q * c)}-${q(Q, V)}m$: lo que entra menos lo que sale.`},
      {q: 'Masa de sal a largo plazo', v: E, u: 'kg', s: `Con $m'=0$: $m=${C}\\cdot${V}=${cif(E)}$ kg.`},
      {q: `Masa de sal a los ${T} minutos`, v: m, u: 'kg', s: `$m=${cif(E)}${mas(+(M - E).toFixed(3)).replace('.', '{,}')}\\,e^{-t/${V / Q}}=${cif(m)}$ kg.`},
      {q: 'Tiempo para que la diferencia con el valor final baje a la mitad', v: Math.log(2) / k, u: 'min', s: `$e^{-t/${V / Q}}=\\frac12$: $t=${V / Q}\\ln2=${cif(Math.log(2) / k)}$ min.`}]}; }],
  planos: ['mat', 'Punto, plano y recta en el espacio', r => {
    const n = r.pick([[1, 2, 2], [2, 1, 2], [2, 2, 1], [2, 3, 6], [1, 4, 8]]), N = Math.hypot(...n), P = [r.int(1, 5), r.int(-3, 4), r.int(1, 5)], d = r.int(-6, 9), e = n[0] * P[0] + n[1] * P[1] + n[2] * P[2] - d; if (e <= 0) return null; const k = e / N / N, L = n.map((c, i) => `${c === 1 ? '' : c}${'xyz'[i]}`).join('+'), D2 = N * N;
    return {e: `Sean $P=(${P.join(',')})$ y el plano $${L}=${d}$.`, partes: [
      {q: 'Distancia de $P$ al plano', v: e / N, s: `$\\frac{|${e}|}{${N}}=${q(e, N)}$.`},
      {q: 'Primera coordenada de la proyección de $P$', v: P[0] - k * n[0], s: `Recta normal $P-t(${n.join(',')})$: toca el plano en $t=${q(e, D2)}$ y da $x=${q(P[0] * D2 - e * n[0], D2)}$.`},
      {q: 'Primera coordenada del simétrico de $P$', v: P[0] - 2 * k * n[0], s: `Se usa el doble de $t$: $x=${q(P[0] * D2 - 2 * e * n[0], D2)}$.`},
      {q: 'Ángulo del plano con el plano $z=0$', v: Math.acos(n[2] / N) / gr, u: 'grados', s: `$\\cos\\alpha=\\frac{${n[2]}}{${N}}$: $\\alpha=${cif(Math.acos(n[2] / N) / gr)}^\\circ$.`}]}; }],
  tiro: ['fis', 'Tiro desde una altura', r => {
    const v = r.int(10, 60), A = r.pick([20, 30, 40, 45, 50, 60]), h = r.int(2, 40), vx = v * Math.cos(A * gr), vy = v * Math.sin(A * gr), T = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G, H = h + vy * vy / 2 / G;
    return {e: `Desde una torre de ${h} m se lanza un proyectil a ${v} m/s con ${A}° sobre la horizontal. Usa $g=9{,}81$ m/s² y sin rozamiento.`, partes: [
      {q: 'Altura máxima sobre el suelo', v: H, u: 'm', s: `$h+\\frac{v_y^2}{2g}=${h}+\\frac{${cif(vy)}^2}{2g}=${cif(H)}$ m.`},
      {q: 'Tiempo hasta el suelo', v: T, u: 's', s: `$0=${h}+${cif(vy)}t-4{,}905t^2$: $t=${cif(T)}$ s.`},
      {q: 'Alcance horizontal', v: vx * T, u: 'm', s: `$v_xt=${cif(vx)}\\cdot${cif(T)}=${cif(vx * T)}$ m.`},
      {q: 'Velocidad al llegar al suelo', v: Math.sqrt(v * v + 2 * G * h), u: 'm/s', s: `Por energía: $\\sqrt{v_0^2+2gh}=${cif(Math.sqrt(v * v + 2 * G * h))}$ m/s.`}]}; }],
  poleas: ['fis', 'Bloque en un plano inclinado unido a otro que cuelga', r => {
    const m = r.int(1, 6), M = r.int(2, 12), A = r.pick([20, 30, 37, 45]), mu = r.pick([.1, .15, .2, .25, .3]), a = G * (M - m * Math.sin(A * gr) - mu * m * Math.cos(A * gr)) / (m + M); if (a < .5) return null; const T = M * (G - a), d = r.int(1, 4), MU = String(mu).replace('.', '{,}');
    return {e: `Un bloque de ${m} kg está en un plano de ${A}° con rozamiento $\\mu=${MU}$. Una cuerda sin masa pasa por una polea ideal y lo une a otro de ${M} kg que cuelga. Parten del reposo. Usa $g=9{,}81$ m/s².`, partes: [
      {q: 'Fuerza de rozamiento', v: mu * m * G * Math.cos(A * gr), u: 'N', s: `$\\mu mg\\cos${A}^\\circ=${cif(mu * m * G * Math.cos(A * gr))}$ N, hacia abajo del plano porque el bloque sube.`},
      {q: 'Aceleración', v: a, u: 'm/s²', s: `$a=\\frac{g(${M}-${m}${sen}${A}^\\circ-${MU}\\cdot${m}\\cos${A}^\\circ)}{${m + M}}=${cif(a)}$ m/s².`},
      {q: 'Tensión de la cuerda', v: T, u: 'N', s: `En el que cuelga: $T=${M}(g-a)=${cif(T)}$ N.`},
      {q: `Velocidad tras recorrer ${d} m`, v: Math.sqrt(2 * a * d), u: 'm/s', s: `$\\sqrt{2a\\cdot${d}}=${cif(Math.sqrt(2 * a * d))}$ m/s.`}]}; }],
  balistico: ['fis', 'Péndulo balístico', r => {
    const g = r.pick([5, 8, 10, 12, 20]), m = g / 1000, M = r.int(1, 5), v = 50 * r.int(4, 14), L = r.int(2, 5), V = m * v / (m + M), h = V * V / 2 / G; if (h > L * .8) return null; const th = Math.acos(1 - h / L) / gr;
    return {e: `Una bala de ${g} g a ${v} m/s se incrusta en un bloque de ${M} kg que cuelga de un hilo de ${L} m. Usa $g=9{,}81$ m/s².`, partes: [
      {q: 'Velocidad justo después del choque', v: V, u: 'm/s', s: `Se conserva el momento lineal: $V=\\frac{mv}{m+M}=${cif(V)}$ m/s.`},
      {q: 'Altura que sube', v: h * 100, u: 'cm', s: `$h=\\frac{V^2}{2g}$: ${t(h * 100)} cm.`},
      {q: 'Ángulo máximo con la vertical', v: th, u: 'grados', s: `$\\cos\\theta=1-\\frac hL$: $\\theta=${cif(th)}^\\circ$.`},
      {q: 'Porcentaje de energía que se pierde en el choque', v: 100 * M / (m + M), u: '%', s: `$\\frac{M}{m+M}=${cif(100 * M / (m + M))}\\,\\%$. No se puede usar la energía en el choque.`},
      {q: 'Tensión del hilo justo después del choque', v: (m + M) * (G + V * V / L), u: 'N', s: `$T=(m+M)\\left(g+\\frac{V^2}{L}\\right)=${cif((m + M) * (G + V * V / L))}$ N.`}]}; }],
  satelite: ['fis', 'Satélite en órbita circular', r => {
    const R = 6.37e6, h = 100 * r.int(3, 40), d = R + h * 1000, g0 = 9.81, v = Math.sqrt(g0 * R * R / d), T = 2 * Math.PI * d / v, m = 100 * r.int(2, 20), E = -.5 * m * v * v;
    return {e: `Un satélite de ${m} kg gira en órbita circular a ${h} km de altura. Toma $R_T=6370$ km y $g_0=9{,}81$ m/s².`, partes: [
      {q: 'Velocidad orbital', v, u: 'm/s', s: `$v=\\sqrt{\\frac{g_0R_T^2}{r}}$ con $r=${cif(d)}$ m: $${cif(v, 5)}$ m/s.`},
      {q: 'Periodo', v: T / 60, u: 'min', s: `$T=\\frac{2\\pi r}{v}$: ${t(T / 60)} minutos.`},
      {q: 'Gravedad a esa altura', v: g0 * (R / d) ** 2, u: 'm/s²', s: `$g_0\\left(\\frac{R_T}{r}\\right)^2=${cif(g0 * (R / d) ** 2)}$ m/s².`},
      {q: 'Energía mecánica', v: E, u: 'J', s: `$E=-\\frac12mv^2=${cif(E)}$ J: negativa, órbita ligada.`},
      {q: 'Velocidad de escape desde esa altura', v: v * Math.SQRT2, u: 'm/s', s: `$\\sqrt2\\,v=${cif(v * Math.SQRT2, 5)}$ m/s.`}]}; }],
  rodadura: ['fis', 'Cuerpo que rueda por un plano inclinado', r => {
    const [n, k, kt] = r.pick([['Una esfera maciza', .4, '\\frac25'], ['Un cilindro macizo', .5, '\\frac12'], ['Un aro', 1, '']]), A = r.pick([10, 15, 20, 25, 30]), L = r.int(2, 9), m = r.int(1, 8), a = G * Math.sin(A * gr) / (1 + k), v = Math.sqrt(2 * a * L), mu = k / (1 + k) * Math.tan(A * gr);
    return {e: `${n} de ${m} kg baja rodando sin deslizar por un plano de ${A}° y ${L} m de largo. Parte del reposo. Usa $g=9{,}81$ m/s² e $I=${kt}mR^2$.`, partes: [
      {q: 'Aceleración del centro', v: a, u: 'm/s²', s: `$a=\\frac{g${sen}${A}^\\circ}{1+I/(mR^2)}=${cif(a)}$ m/s². No depende del radio.`},
      {q: 'Velocidad al final', v, u: 'm/s', s: `$\\sqrt{2aL}=${cif(v)}$ m/s. Sale lo mismo con la energía.`},
      {q: 'Fuerza de rozamiento', v: k * m * a, u: 'N', s: `$F_r=\\frac{I}{R^2}a=${cif(k * m * a)}$ N. No gasta energía porque no hay deslizamiento.`},
      {q: 'Coeficiente de rozamiento mínimo', v: mu, s: `$\\mu\\ge\\frac{F_r}{mg\\cos${A}^\\circ}=${cif(mu)}$.`}]}; }],
  rlc: ['fis', 'Circuito RLC serie en alterna', r => {
    const R = 10 * r.int(1, 10), L = r.pick([50, 100, 150, 200, 300]), C = r.pick([10, 20, 30, 40, 50]), V = r.pick([110, 220, 230]), w = 100 * Math.PI, XL = w * L / 1e3, XC = 1e6 / w / C, Z = Math.hypot(R, XL - XC), I = V / Z, f0 = 1 / 2 / Math.PI / Math.sqrt(L * C * 1e-9);
    return {e: `Una fuente de ${V} V eficaces y 50 Hz alimenta en serie $R=${R}\\ \\Omega$, $L=${L}$ mH y $C=${C}$ µF.`, partes: [
      {q: 'Impedancia', v: Z, u: 'Ω', s: `$X_L=${cif(XL)}\\ \\Omega$, $X_C=${cif(XC)}\\ \\Omega$: $Z=\\sqrt{R^2+(X_L-X_C)^2}=${cif(Z)}\\ \\Omega$.`},
      {q: 'Corriente eficaz', v: I, u: 'A', s: `$I=\\frac{${V}}{Z}=${cif(I)}$ A.`},
      {q: 'Factor de potencia', v: R / Z, s: `$\\cos\\varphi=\\frac RZ=${cif(R / Z)}$, ${XL > XC ? 'inductivo: la corriente va retrasada' : 'capacitivo: la corriente va adelantada'}.`},
      {q: 'Potencia activa', v: I * I * R, u: 'W', s: `$RI^2=${cif(I * I * R)}$ W.`},
      {q: 'Frecuencia de resonancia', v: f0, u: 'Hz', s: `$f_0=\\frac{1}{2\\pi\\sqrt{LC}}=${cif(f0)}$ Hz.`}]}; }],
  varilla: ['fis', 'Varilla que se mueve en un campo magnético', r => {
    const B = r.pick([.2, .4, .5, .8, 1.2]), L = r.pick([20, 25, 40, 50, 80]), v = r.int(2, 12), R = r.pick([.5, 1, 2, 4, 5]), e = B * L / 100 * v, I = e / R, F = B * I * L / 100, D = x => String(x).replace('.', '{,}');
    return {e: `Una varilla de ${L} cm se desliza a ${v} m/s sobre dos raíles unidos por una resistencia de $${D(R)}\\ \\Omega$. Un campo de $${D(B)}$ T es perpendicular al circuito.`, partes: [
      {q: 'Fuerza electromotriz', v: e, u: 'V', s: `$\\mathcal E=BLv=${cif(e)}$ V.`},
      {q: 'Corriente', v: I, u: 'A', s: `$I=\\frac{\\mathcal E}{R}=${cif(I)}$ A, en el sentido que se opone al aumento de flujo.`},
      {q: 'Fuerza exterior para mantener la velocidad', v: F, u: 'N', s: `$F=BIL=${cif(F)}$ N: equilibra a la magnética, que frena.`},
      {q: 'Potencia disipada', v: I * I * R, u: 'W', s: `$RI^2=${cif(I * I * R)}$ W, igual que $Fv$.`}]}; }],
  rendijas: ['fis', 'Interferencia en dos rendijas', r => {
    const l = r.pick([450, 500, 550, 589, 600, 633]), d = r.pick([.1, .2, .25, .4, .5]), L = r.int(1, 4), n = r.int(2, 5), i = l * 1e-9 * L / (d * 1e-3) * 1e3, N = r.pick([1.33, 1.5]), D = String(d).replace('.', '{,}');
    return {e: `Luz de ${l} nm pasa por dos rendijas separadas $${D}$ mm. La pantalla está a ${L} m.`, partes: [
      {q: 'Distancia entre máximos seguidos', v: i, u: 'mm', s: `$\\frac{\\lambda L}{d}$: ${t(i)} mm.`},
      {q: `Posición del máximo de orden ${n}`, v: n * i, u: 'mm', s: `${n} veces la anterior: ${t(n * i)} mm del centro.`},
      {q: 'Posición del primer mínimo', v: i / 2, u: 'mm', s: `Diferencia de camino $\\frac\\lambda2$: ${t(i / 2)} mm.`},
      {q: `Distancia entre máximos si todo se sumerge en un medio de índice $${String(N).replace('.', '{,}')}$`, v: i / N, u: 'mm', s: `La longitud de onda se divide entre el índice: ${t(i / N)} mm.`}]}; }],
  calor: ['fis', 'Hielo en agua', r => {
    const mh = 10 * r.int(2, 12), T0 = -r.int(2, 20), M = 100 * r.int(3, 12), T = r.int(25, 80), q1 = mh * 2.1 * -T0, q2 = mh * 334, f = (M * 4.18 * T - q1 - q2) / (4.18 * (M + mh)); if (f < 2) return null; const K = f + 273.15, dS = M * 4.18 * Math.log(K / (T + 273.15));
    return {e: `Se echan ${mh} g de hielo a $${T0}\\,^\\circ$C en ${M} g de agua a ${T} °C, sin pérdidas. Usa $c_h=2{,}1$ y $c_a=4{,}18$ J/(g·K), y $L=334$ J/g.`, partes: [
      {q: 'Calor para llevar el hielo a 0 °C', v: q1, u: 'J', s: `$${mh}\\cdot2{,}1\\cdot${-T0}=${cif(q1)}$ J.`},
      {q: 'Calor para fundirlo', v: q2, u: 'J', s: `$${mh}\\cdot334=${cif(q2)}$ J.`},
      {q: 'Temperatura final', v: f, u: '°C', s: `$${M}\\cdot4{,}18(${T}-T)=${cif(q1 + q2)}+${mh}\\cdot4{,}18\\,T$: $T=${cif(f)}\\,^\\circ$C.`},
      {q: 'Variación de entropía del agua que estaba caliente', v: dS, u: 'J/K', s: `$mc\\ln\\frac{T_f}{T_i}$ en kelvin: $${cif(dS)}$ J/K. Es negativa; la del hielo es mayor y el total sube.`}]}; }]
  };
};
