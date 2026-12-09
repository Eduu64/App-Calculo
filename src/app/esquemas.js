// Esquemas SVG de los temas clave. Se dibujan con currentColor y variables CSS,
// así que funcionan en los dos temas de color.
const svg = (clave, w, h, titulo, cuerpo) => `<svg class="esq esq-${clave}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="esq-t-${clave}"><title id="esq-t-${clave}">${titulo}</title>
<defs><marker id="fl-${clave}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${cuerpo}</svg>`;
const n2 = x => Math.round(x * 10) / 10;
const ruta = pts => 'M' + pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join('L');

// Escalera de decisión: pregunta a la izquierda, respuesta a la derecha si es «sí»; si es «no», se baja.
function escalera(clave, titulo, filas) {
  const alto = 58, w = 560, h = filas.length * alto + 12;
  const cuerpo = filas.map(([q, r], i) => {
    const y = 8 + i * alto, ult = i === filas.length - 1;
    return `<g class="peldano" style="--i:${i}">
      <rect class="caja-q" x="4" y="${y}" width="250" height="40" rx="10"/>
      <text x="18" y="${y + 25}">${q}</text>
      <path class="l" d="M254 ${y + 20}H318" marker-end="url(#fl-${clave})"/>
      <text class="mini" x="272" y="${y + 13}">sí</text>
      <rect class="caja-r" x="322" y="${y}" width="234" height="40" rx="10"/>
      <text class="neg" x="336" y="${y + 25}">${r}</text>
      ${ult ? '' : `<path class="l" d="M40 ${y + 40}V${y + alto}" marker-end="url(#fl-${clave})"/><text class="mini" x="48" y="${y + 52}">no</text>`}
    </g>`;
  }).join('');
  return svg(clave, w, h, titulo, cuerpo);
}

function funcion() {
  // f(x) = x + 1/x: asíntota vertical x = 0 y oblicua y = x, mínimo en (1, 2) y máximo en (-1, -2).
  const X = x => 180 + x * 26, Y = y => 130 - y * 20, pts = (a, b) => {
    const p = []; for (let x = a; x <= b + 1e-9; x += (b - a) / 60) { const y = x + 1 / x; if (Math.abs(y) <= 6) p.push([X(x), Y(y)]); } return p;
  };
  return svg('funcion', 360, 260, 'Gráfica de x más 1 entre x con sus asíntotas', `
    <path class="l eje" d="M10 130H350M180 250V10" />
    <path class="l d c" d="M${X(-6.3)} ${Y(-6.3)}L${X(6.3)} ${Y(6.3)}"/>
    <path class="l d c" d="M180 10V250"/>
    <path class="l traza" pathLength="1" d="${ruta(pts(0.17, 6.5))}"/>
    <path class="l traza" pathLength="1" d="${ruta(pts(-6.5, -0.17))}"/>
    <circle class="s" cx="${X(1)}" cy="${Y(2)}" r="5"/><circle class="s" cx="${X(-1)}" cy="${Y(-2)}" r="5"/>
    <text x="${X(1) + 9}" y="${Y(2) + 18}">mínimo (1, 2)</text>
    <text x="${X(-1) - 104}" y="${Y(-2) - 10}">máximo (−1, −2)</text>
    <text class="c-t" x="${X(4.2)}" y="${Y(5.6)}">y = x</text>
    <text class="c-t" x="186" y="24">x = 0</text>`);
}

function tiro() {
  const g = 10, v = 20, a = Math.PI / 6, R = v * v * Math.sin(2 * a) / g, H = (v * Math.sin(a)) ** 2 / (2 * g);
  const X = x => 40 + x * 8.4, Y = y => 210 - y * 26, pts = [];
  for (let i = 0; i <= 50; i++) { const x = R * i / 50, t = x / (v * Math.cos(a)); pts.push([X(x), Y(v * Math.sin(a) * t - g * t * t / 2)]); }
  return svg('tiro', 400, 250, 'Tiro parabólico con alcance y altura máxima', `
    <path class="l eje" d="M20 210H390"/>
    <path class="l traza" pathLength="1" d="${ruta(pts)}"/>
    <path class="l c" d="M${X(0)} 210l64 -37" marker-end="url(#fl-tiro)"/>
    <path class="l d" d="M${X(0)} 210h64M${X(0) + 64} 210v-37"/>
    <text x="${X(0) + 30}" y="168">v₀</text><text class="mini" x="${X(0) + 70}" y="200">v₀ sen θ</text><text class="mini" x="${X(0) + 18}" y="228">v₀ cos θ</text>
    <path class="l d c" d="M${X(R / 2)} 210V${Y(H)}"/><text class="c-t" x="${X(R / 2) + 8}" y="${Y(H / 2)}">H = v₀² sen²θ / 2g</text>
    <path class="l c" d="M${X(0)} 238H${X(R)}" marker-start="url(#fl-tiro)" marker-end="url(#fl-tiro)"/><text class="c-t" x="${X(R / 2) - 40}" y="234">R = v₀² sen 2θ / g</text>
    <circle class="s" cx="${X(R / 2)}" cy="${Y(H)}" r="5"/>`);
}

function gauss() {
  const rayos = (cx, cy, r1, r2, n) => Array.from({length: n}, (_, i) => { const t = i / n * 2 * Math.PI; return `M${n2(cx + r1 * Math.cos(t))} ${n2(cy + r1 * Math.sin(t))}L${n2(cx + r2 * Math.cos(t))} ${n2(cy + r2 * Math.sin(t))}`; }).join('');
  return svg('gauss', 600, 230, 'Superficies de Gauss para esfera, hilo y plano', `
    <g><circle class="l d c" cx="100" cy="100" r="62"/><circle class="s" cx="100" cy="100" r="9"/><text x="94" y="105" class="neg">+</text>
      <path class="l" d="${rayos(100, 100, 16, 84, 8)}" marker-end="url(#fl-gauss)"/>
      <text x="40" y="200">Esfera</text><text class="mini" x="40" y="218">E = kQ / r²</text></g>
    <g><path class="l" d="M300 18V190" style="stroke-width:4"/><ellipse class="l d c" cx="300" cy="50" rx="46" ry="12"/><ellipse class="l d c" cx="300" cy="160" rx="46" ry="12"/>
      <path class="l d c" d="M254 50V160M346 50V160"/>
      <path class="l" d="M306 105H372M294 105H228" marker-end="url(#fl-gauss)"/>
      <text x="250" y="200">Hilo</text><text class="mini" x="250" y="218">E = λ / 2πε₀r</text></g>
    <g><path class="l" d="M440 125L560 95" style="stroke-width:4"/><rect class="l d c" x="478" y="78" width="44" height="64" rx="4" transform="rotate(-14 500 110)"/>
      <path class="l" d="M496 104L486 50M504 116L514 170" marker-end="url(#fl-gauss)"/>
      <text x="460" y="200">Plano</text><text class="mini" x="460" y="218">E = σ / 2ε₀</text></g>`);
}

function carnot() {
  // Ciclo de Carnot con gas monoatómico (γ = 5/3): isotermas pV = cte y adiabáticas pV^γ = cte.
  const g = 5 / 3, Tc = 2, Tf = 1, V1 = 1, V2 = 2, k = (Tc / Tf) ** (1 / (g - 1)), V3 = V2 * k, V4 = V1 * k;
  const X = V => 50 + (V - 0.6) * 58, Y = p => 210 - p * 92;
  const iso = (T, a, b) => Array.from({length: 31}, (_, i) => { const V = a + (b - a) * i / 30; return [X(V), Y(T / V)]; });
  const adi = (Va, Ta, Vb) => { const c = Ta / Va * Va ** g; return Array.from({length: 31}, (_, i) => { const V = Va + (Vb - Va) * i / 30; return [X(V), Y(c / V ** g)]; }); };
  const lab = (V, T, t, dx = 6, dy = -8) => `<circle class="s" cx="${n2(X(V))}" cy="${n2(Y(T / V))}" r="4.5"/><text x="${n2(X(V) + dx)}" y="${n2(Y(T / V) + dy)}">${t}</text>`;
  return svg('carnot', 420, 262, 'Ciclo de Carnot en un diagrama presión volumen', `
    <path class="l eje" d="M40 220H410M40 220V12" marker-end="url(#fl-carnot)"/><text x="396" y="240">V</text><text x="18" y="22">p</text>
    <path class="l traza cal" pathLength="1" d="${ruta(iso(Tc, V1, V2))}" marker-end="url(#fl-carnot)"/>
    <path class="l traza" pathLength="1" d="${ruta(adi(V2, Tc, V3))}" marker-end="url(#fl-carnot)"/>
    <path class="l traza c" pathLength="1" d="${ruta(iso(Tf, V3, V4))}" marker-end="url(#fl-carnot)"/>
    <path class="l traza" pathLength="1" d="${ruta(adi(V4, Tf, V1))}" marker-end="url(#fl-carnot)"/>
    ${lab(V1, Tc, '1')}${lab(V2, Tc, '2')}${lab(V3, Tf, '3', 6, 16)}${lab(V4, Tf, '4', -14, 18)}
    <text class="mini" x="${n2(X(1.5) + 8)}" y="${n2(Y(Tc / 1.5) - 8)}">isoterma caliente: entra calor</text>
    <text class="mini c-t" x="${n2(X(2.6))}" y="252">isoterma fría (de 3 a 4): sale calor</text>
    <text class="mini" x="${n2(X(3.3) + 6)}" y="${n2(Y(0.4) - 2)}">adiabática</text>`);
}

function complejo() {
  const X = 70, Y = 190, zx = 230, zy = 70, r = Math.hypot(zx - X, Y - zy), t = Math.atan2(Y - zy, zx - X);
  return svg('complejo', 340, 260, 'Plano complejo con módulo y argumento', `
    <path class="l eje" d="M20 190H330M70 250V12" />
    <text x="314" y="210">Re</text><text x="78" y="22">Im</text>
    <path class="l c" d="M${X} ${Y}L${zx} ${zy}" marker-end="url(#fl-complejo)"/>
    <path class="l d" d="M${zx} ${zy}V${Y}M${zx} ${zy}H${X}"/>
    <path class="l" d="M${X + 40} ${Y}A40 40 0 0 0 ${n2(X + 40 * Math.cos(t))} ${n2(Y - 40 * Math.sin(t))}"/>
    <circle class="s" cx="${zx}" cy="${zy}" r="5"/>
    <text x="${zx + 8}" y="${zy - 6}" class="neg">z = a + bi = r e^{iθ}</text>
    <text x="${(X + zx) / 2 - 22}" y="${(Y + zy) / 2 - 8}" class="c-t">r = |z|</text>
    <text x="${X + 46}" y="${Y - 12}">θ</text>
    <text class="mini" x="${zx - 4}" y="${Y + 16}">a</text><text class="mini" x="${X - 16}" y="${zy + 4}">b</text>
    <text class="mini" x="${n2(X + r * 0.1)}" y="240">r = √(a² + b²),  θ = arctan(b / a)</text>`);
}

function onda() {
  const X = x => 30 + x * 50, Y = y => 110 - y * 60, pts = [];
  for (let i = 0; i <= 120; i++) { const x = i / 120 * 6.6; pts.push([X(x), Y(Math.sin(x / 3 * 2 * Math.PI) )]); }
  return svg('onda', 380, 220, 'Onda armónica con longitud de onda y amplitud', `
    <path class="l eje" d="M20 110H370"/>
    <path class="l traza" pathLength="1" d="${ruta(pts)}"/>
    <path class="l c" d="M${X(0.75)} 30H${X(3.75)}" marker-start="url(#fl-onda)" marker-end="url(#fl-onda)"/><text class="c-t" x="${X(2) }" y="24">λ</text>
    <path class="l c" d="M${X(0.75) - 14} 110V${Y(1)}" marker-start="url(#fl-onda)" marker-end="url(#fl-onda)"/><text class="c-t" x="${X(0.75) - 34}" y="84">A</text>
    <text class="mini" x="40" y="205">y = A sen(kx − ωt),  k = 2π/λ,  v = λf</text>`);
}

export const ESQUEMAS = {
  edo: () => escalera('edo', 'Cómo reconocer el tipo de una EDO', [
    ['¿Se puede escribir y′ = f(x)·g(y)?', 'Variables separables'], ['¿Todo depende de y/x?', 'Homogénea: cambio y = ux'],
    ['¿M dx + N dy con ∂M/∂y = ∂N/∂x?', 'Exacta: busca F(x, y) = C'], ['¿y′ + P(x)y = Q(x)?', 'Lineal: factor e^(∫P dx)'],
    ['¿Lineal pero con un término yⁿ?', 'Bernoulli: z = y^(1−n)'], ['¿Orden n, coeficientes constantes?', 'Ecuación característica']]),
  integra: () => escalera('integra', 'Qué método de integración elegir', [
    ['¿Es f(g(x))·g′(x)?', 'Inmediata o cambio t = g(x)'], ['¿Producto de familias distintas?', 'Por partes (orden ALPES)'],
    ['¿Cociente de polinomios?', 'Divide y fracciones simples'], ['¿Potencias de sen y cos?', 'Impar: guarda uno. Par: baja grado'],
    ['¿Raíz de a² − x²?', 'Cambio x = a sen t'], ['¿Nada de lo anterior?', 'Cambio universal t = tan(x/2)']]),
  rouche: () => escalera('rouche', 'Teorema de Rouché-Frobenius', [
    ['¿rg A ≠ rg A*?', 'Incompatible: no hay solución'], ['¿rg A = rg A* = n.º incógnitas?', 'Compatible determinado'],
    ['¿rg A = rg A* < n.º incógnitas?', 'Indeterminado: n − rg parámetros']]),
  funcion, tiro, gauss, carnot, complejo, onda
};
