// Programa de Matemáticas y Física de la escala de oficiales: anexo III de la Orden DEF/420/2020
// (BOE-A-2020-5139). Epígrafes resumidos; «ficha» es el tema de estudio de la app que lo cubre.
export const BOE_PROGRAMA = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2020-5139';

const t = (n, titulo, epigrafes, ...fichas) => ({n, titulo, epigrafes, fichas});

export const BLOQUES = [
  {id: 'algebra', area: 'mat', titulo: 'Álgebra', temas: [
    t(1, 'Espacios vectoriales', 'Dependencia lineal, subespacios, base, dimensión y cambio de base.', 'm15'),
    t(2, 'Sistemas lineales y matrices', 'Método de Gauss, rango, aplicaciones lineales y matriz inversa.', 'm2'),
    t(3, 'Determinantes', 'Propiedades, cálculo de rango e inversa y regla de Cramer.', 'm1'),
    t(16, 'Álgebra vectorial', 'Vectores libres y deslizantes, campos y teoremas de Gauss y Stokes.', 'm14')]},
  {id: 'calculo', area: 'mat', titulo: 'Cálculo en una variable', temas: [
    t(4, 'Números reales y complejos, sucesiones y series', 'Operaciones con complejos, límites de sucesiones y criterios de convergencia.', 'm4'),
    t(5, 'Funciones de una variable (I)', 'Límites, derivadas, valor medio, Taylor y representación gráfica.', 'm3'),
    t(6, 'Funciones de una variable (II)', 'Primitivas, integral definida, integrales impropias y aplicaciones.', 'm5')]},
  {id: 'varias', area: 'mat', titulo: 'Varias variables', temas: [
    t(7, 'Funciones de varias variables (I)', 'Límites, derivadas parciales, Taylor y extremos.', 'm6'),
    t(8, 'Funciones de varias variables (II)', 'Integrales dobles, triples y dependientes de un parámetro.', 'm7'),
    t(9, 'Análisis vectorial', 'Gradiente, divergencia, rotacional e integrales de línea y superficie.', 'm8')]},
  {id: 'edos', area: 'mat', titulo: 'Ecuaciones diferenciales y métodos numéricos', temas: [
    t(10, 'Ecuaciones diferenciales de primer orden', 'Separables, homogéneas, exactas y lineales.', 'm9'),
    t(11, 'Ecuaciones lineales de orden n', 'Coeficientes constantes, Cauchy-Euler, Legendre y variación de constantes.', 'm9', 'm11'),
    t(12, 'Sistemas de ecuaciones diferenciales', 'Sistemas lineales, Cayley-Hamilton y exponencial de una matriz.', 'm10'),
    t(13, 'Métodos numéricos', 'Newton, Gauss-Seidel, interpolación, Simpson, Euler y Runge-Kutta.', 'm12'),
    t(14, 'Aplicaciones a la ingeniería', 'Vibraciones, circuitos, mezclas y climatización.', 'm10'),
    t(15, 'Ecuaciones en derivadas parciales', 'Series de Fourier y separación de variables: calor, onda y Laplace.', 'm13', 'm11')]},
  {id: 'mecanica', area: 'fis', titulo: 'Mecánica', temas: [
    t(17, 'Cinemática', 'Cinemática del punto y del sólido rígido.', 'f-mec', 'f-sol'),
    t(18, 'Movimiento relativo', 'Fórmulas de Poisson, composición de movimientos y centro instantáneo de rotación.', 'f-mec'),
    t(19, 'Estática', 'Equilibrio del punto y del sólido rígido, y rozamiento.', 'f-mec'),
    t(20, 'Dinámica de la partícula', 'Leyes de Newton, sistemas no inerciales y punto ligado.', 'f-mec'),
    t(21, 'Trabajo y energía', 'Energía cinética y potencial, y teoremas de conservación.', 'f-mec'),
    t(22, 'Sistemas de partículas y sólido rígido', 'Centro de masas, choques, momentos de inercia y Steiner.', 'f-sol'),
    t(23, 'Fuerzas centrales', 'Gravitación y órbitas.', 'f-grav'),
    t(24, 'Mecánica de fluidos', 'Hidrostática, Arquímedes, Bernoulli, Navier-Stokes y números adimensionales.', 'f-flu')]},
  {id: 'calor', area: 'fis', titulo: 'Calor y termodinámica', temas: [
    t(25, 'Temperatura y calor', 'Dilatación, conducción, convección y radiación.', 'f-cal'),
    t(26, 'Termodinámica', 'Gas ideal, primer y segundo principio, ciclos y entropía.', 'f-ter')]},
  {id: 'ondas', area: 'fis', titulo: 'Ondas y electromagnetismo', temas: [
    t(27, 'Ondas', 'Ecuación de ondas, interferencias, estacionarias y luz.', 'f-ond'),
    t(28, 'Campo eléctrico', 'Coulomb, Gauss, potencial, corriente, condensadores y Kirchhoff.', 'f-ele'),
    t(29, 'Campo magnético', 'Lorentz, Ampère, Biot-Savart, inducción y corriente alterna.', 'f-mag'),
    t(30, 'Ondas electromagnéticas', 'Ecuaciones de Maxwell, intensidad y espectro.', 'f-em')]}
];

export const TEMAS_OFICIALES = BLOQUES.flatMap(b => b.temas);
export const ORDEN_FICHAS = [...new Set(TEMAS_OFICIALES.map(x => x.fichas[0]))];
export const oficiales = ficha => TEMAS_OFICIALES.filter(x => x.fichas.includes(ficha)).sort((a, b) => a.n - b.n);
