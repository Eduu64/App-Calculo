// Información general de la oposición. Cada dato lleva su estado de verificación:
// 'v' = leído en el texto oficial; 'p' = de un resumen o de los datos del temario, pendiente de cotejo literal;
// 'e' = estimación nuestra, no publicada.
export const FUENTES = {
  boe2026: {t: 'Resolución 452/38202/2026, de 15 de abril (BOE núm. 96, 20/04/2026)', url: 'https://www.boe.es/boe/dias/2026/04/20/pdfs/BOE-A-2026-8618.pdf', ref: 'BOE-A-2026-8618'},
  boe2025: {t: 'Resolución 452/38204/2025, de 8 de mayo (BOE núm. 115, 13/05/2025)', url: 'https://www.boe.es/boe/dias/2025/05/13/pdfs/BOE-A-2025-9296.pdf', ref: 'BOE-A-2025-9296'},
  orden420: {t: 'Orden DEF/420/2020: normas de los procesos de selección de los Cuerpos de Ingenieros', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2020-5139', ref: 'BOE-A-2020-5139'},
  guia: {t: 'Ministerio de Defensa: «Escalas de oficiales y escalas técnicas. Cuerpos de Ingenieros. Requisitos de acceso» (junio 2025)', url: 'https://eiic.ulpgc.es/wp-content/uploads/2025/11/INGENIEROS.pdf', ref: 'Guía Defensa 2025'},
  reclutamiento: {t: 'Portal de reclutamiento del Ministerio de Defensa', url: 'https://reclutamiento.defensa.gob.es/', ref: 'reclutamiento.defensa.gob.es'},
  sede: {t: 'Sede electrónica de Defensa (solicitudes)', url: 'https://sede.defensa.gob.es/acceda', ref: 'sede.defensa.gob.es'}
};

export const ESTADO = {
  v: {txt: 'Verificado en el texto oficial', cls: 'ok'},
  p: {txt: 'Pendiente de cotejar con el texto literal', cls: 'warn'},
  e: {txt: 'Estimación, no publicada', cls: 'est'}
};

export const CIFRAS = [
  {n: '64', l: 'plazas de ingreso directo para el Ejército de Tierra en 2026: 20 en la escala de oficiales y 44 en la técnica', f: 'boe2026', s: 'v'},
  {n: '184', l: 'plazas en total, con los tres ejércitos y la promoción interna. De ellas, 121 son de ingreso directo', f: 'boe2026', s: 'v'},
  {n: '3', l: 'pruebas comunes a los tres ejércitos: Matemáticas, Física e Inglés', f: 'guia', s: 'v'},
  {n: '72 s', l: 'por pregunta si el test tiene 100 preguntas en 2 horas', f: 'guia', s: 'v'},
  {n: '0', l: 'límite de edad para militar de carrera (30 años como complemento)', f: 'boe2026', s: 'v'}
];

export const CONVOCATORIAS = [
  {anio: 2026, ref: 'boe2026', plazas: '184 plazas: 94 de escalas de oficiales, 61 de escalas técnicas y 29 de militar de complemento. De ingreso directo son 121: 64 de Tierra, 19 de la Armada y 38 del Aire y del Espacio.', plazo: '20 días naturales desde el día siguiente a la publicación (del 21 de abril al 10 de mayo de 2026, según nuestro cálculo).', s: 'v'},
  {anio: 2025, ref: 'boe2025', plazas: '148 plazas: 54 de escalas de oficiales, 57 de escalas técnicas y 37 de militar de complemento.', plazo: '15 días hábiles desde el día siguiente a la publicación (hasta el 3 de junio de 2025, según nuestro cálculo).', s: 'v'}
];

export const REQUISITOS = [
  {t: 'Nacionalidad española.', f: 'boe2025', s: 'v'},
  {t: 'Título universitario exigido para la especialidad (o estar en condiciones de obtenerlo: plan superado y tasas de expedición pagadas). Las titulaciones válidas por especialidad están en los anexos de cada convocatoria.', f: 'boe2025', s: 'v'},
  {t: 'Edad: sin límite para el ingreso como militar de carrera; máximo 30 años, cumplidos en el año de la convocatoria, para militar de complemento.', f: 'boe2026', s: 'v'},
  {t: 'Sin antecedentes penales, no estar procesado por delito doloso ni separado del servicio de ninguna Administración.', f: 'boe2025', s: 'v'},
  {t: 'Sin tatuajes contrarios a los valores constitucionales o que atenten contra la imagen de las Fuerzas Armadas (ingreso directo).', f: 'boe2026', s: 'v'},
  {t: 'Certificado médico oficial que habilite para las pruebas físicas, expedido en los 30 días anteriores.', f: 'boe2025', s: 'v'}
];

// Secuencia real del proceso: se muestra como línea de pasos.
export const FASES = [
  {t: 'Solicitud', d: 'En la sede electrónica de Defensa, con certificado, Cl@ve o en modo presencial. La tasa se paga con el modelo 790 dentro del plazo; si no, la exclusión es definitiva.', f: 'boe2025', s: 'v'},
  {t: 'Concurso de méritos', d: 'Se valoran méritos académicos, militares e idiomas existentes al cierre del plazo. La titulación exigida en plazas con requisito específico pondera con un coeficiente 1,8.', f: 'boe2025', s: 'p'},
  {t: 'Matemáticas y Física', d: 'En cada materia, un test de hasta 100 preguntas en 2 horas y un ejercicio de problemas en 3 horas. La nota del test es P = A − E/3: cada fallo resta un tercio de punto, sin agrupar ni redondear a fallos completos, y las preguntas en blanco no cuentan.', f: 'orden420', s: 'v'},
  {t: 'Inglés B1', d: 'Dos partes de 30 preguntas (comprensión escrita; gramática y vocabulario), 50 minutos cada una. Los errores no restan y es apto quien llega a 30 aciertos.', f: 'boe2025', s: 'p'},
  {t: 'Prueba específica', d: 'Cada cuerpo examina sobre sus propios cometidos. Es la única prueba de conocimientos que cambia entre Tierra, Armada y Aire.', f: 'boe2026', s: 'v'},
  {t: 'Corte estadístico', d: 'Queda eliminado quien no alcance la media menos una desviación típica de los aspirantes en las pruebas de conocimientos.', f: 'guia', s: 'v'},
  {t: 'Aptitud psicofísica', d: 'Pruebas físicas, psicológicas y reconocimiento médico, con resultado apto o no apto. En 2026 el certificado médico menciona flexo-extensiones, plancha isométrica, circuito de agilidad-velocidad, 2.000 m y 50 m de natación.', f: 'boe2026', s: 'v'},
  {t: 'Formación', d: 'Según el ejército: Academia General Militar (Zaragoza), Escuela Naval Militar (Marín) o Academia General del Aire y del Espacio (San Javier).', f: 'boe2026', s: 'v'}
];

export const PRUEBAS = [
  {k: 'mat', t: 'Matemáticas', pj: 'integral', items: ['Test de hasta 100 preguntas con 4 opciones, 2 horas.', 'Nota del test: aciertos − fallos/3. Cada fallo resta 1/3 de punto; en blanco no cuenta.', 'Problemas de desarrollo, 3 horas.', 'EDO, integrales y funciones suman el 68 % del test en los exámenes analizados.']},
  {k: 'fis', t: 'Física', pj: 'newton', items: ['Mismo formato que Matemáticas: test de 2 h y problemas de 3 h.', 'Los fallos del test también restan un tercio.', 'Sin Química: ignora esas preguntas de los exámenes antiguos.', 'Lo clave: mecánica, campo eléctrico y termodinámica.']},
  {k: 'ing', t: 'Inglés', pj: 'speak', items: ['Nivel B1 del Marco Común Europeo.', '2 partes de 30 preguntas, 50 minutos cada una.', 'Los errores no restan: contesta siempre.', 'Apto con 30 aciertos o más.']}
];

export const NO_VERIFICADO = [
  'El reparto de plazas por cuerpo y especialidad (anexos I y II): los resúmenes disponibles no cuadran con los totales oficiales.',
  'La puntuación máxima del concurso y de la oposición, y el importe de la tasa.',
  'Las fechas de los exámenes, que se publican aparte en el portal de reclutamiento.',
  'La convocatoria de 2027: no está publicada. Por las anteriores (mayo de 2025, abril de 2026), cabe esperarla en primavera.'
];
