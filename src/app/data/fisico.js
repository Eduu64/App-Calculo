// Preparación física. Las pruebas y sus normas salen de la Orden DEF/15/2026; las marcas de
// Ingenieros, de una transcripción de su anexo III que aún no hemos podido cotejar con el BOE.
// Los planes y consejos son orientativos y de elaboración propia.

export const FUENTES_FIS = {
  def15: {t: 'Orden DEF/15/2026, de 13 de enero: régimen de pruebas físicas unificadas de ingreso, formación y egreso (BOE núm. 19, 21/01/2026)', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-1379', ref: 'BOE-A-2026-1379'},
  def15nj: {t: 'Texto de la Orden DEF/15/2026 en Noticias Jurídicas (el que hemos podido leer)', url: 'https://noticias.juridicas.com/base_datos/Admin/984613-orden-def-15-2026-de-13-ene-establece-el-regimen-de-pruebas-fisicas-unificadas.html', ref: 'Noticias Jurídicas'},
  mgh: {t: 'Academia MGH: tabla de marcas de los Cuerpos de Ingenieros según el anexo III, apartado cuarto, de la Orden DEF/15/2026', url: 'https://academiamgh.wordpress.com/2026/01/28/pruebs-fisicas-escalas-tecnicas-y-oficiales/', ref: 'Academia MGH'},
  def420: {t: 'Orden DEF/420/2020, norma sexta: pruebas físicas «apto» o «no apto» y certificado médico oficial', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2020-5139', ref: 'BOE-A-2020-5139'}
};

export const ESTADO_FIS = {
  v: {cls: 'ok', txt: 'Leído en el texto de la orden'},
  p: {cls: 'warn', txt: 'Pendiente de cotejar con el BOE'},
  e: {cls: 'est', txt: 'Orientativo, elaboración propia'}
};

// mejor: 'mas' (más es mejor) o 'menos' (tiempo). Las marcas en segundos.
export const PRUEBAS_FIS = [
  {id: 'flex', nombre: 'Flexo-extensiones de brazos', cualidad: 'Fuerza del tren superior', anim: 'flexiones', unidad: 'rep', mejor: 'mas', marca: {H: 9, M: 6},
    como: ['Empiezas tendido boca abajo, con las manos bajo los hombros y los brazos perpendiculares al suelo.', 'Bajas hasta tocar con la barbilla una almohadilla de 10 cm y vuelves a estirar los brazos del todo.', 'Cabeza, espalda, glúteos y piernas en línea recta, con las piernas juntas.', 'Tienes como máximo 2 minutos y puedes descansar una vez, en posición de tierra.'],
    nulos: ['No tocar la almohadilla con la barbilla.', 'No estirar los brazos del todo al subir.', 'Apoyar en el suelo algo que no sean la barbilla, las puntas de los pies y las manos.', 'Romper la línea del cuerpo: cadera hundida o levantada.'],
    errores: ['Abrir los codos en cruz: cansa el hombro antes de tiempo. Llévalos a unos 45° del cuerpo.', 'Bajar solo la cabeza en lugar de todo el cuerpo.', 'Contener la respiración: suelta el aire al subir.'],
    intentos: 'Dos intentos.', src: 'def15nj'},
  {id: 'plancha', nombre: 'Plancha isométrica', cualidad: 'Fuerza abdominal y del tronco', anim: 'plancha', unidad: 's', mejor: 'mas', marca: {H: 44, M: 44},
    como: ['Apoyas antebrazos y puntas de los pies, con los codos bajo los hombros.', 'El cuerpo forma una línea recta de los talones a la cabeza.', 'Cuenta el tiempo que aguantas en posición correcta.'],
    nulos: ['Tocar el suelo con rodillas, muslos, cadera o abdomen.', 'Cambiar la posición de antebrazos o manos.', 'Subir o hundir la cadera, o separar las piernas.', 'La primera ruptura de la línea es un aviso; la segunda termina la prueba.'],
    errores: ['Mirar al frente: tensa el cuello. Mira al suelo, un palmo por delante de las manos.', 'Dejar caer la cadera cuando llega el cansancio: aprieta glúteos.', 'Entrenar solo la plancha: añade trabajo de glúteo y espalda.'],
    intentos: 'Dos intentos.', src: 'def15nj'},
  {id: 'circuito', nombre: 'Circuito de agilidad-velocidad', cualidad: 'Velocidad y cambios de dirección', anim: 'sprint', unidad: 's', mejor: 'menos', dec: 1, marca: {H: 15.6, M: 17.0},
    como: ['Dos puntos separados 16 m y siete conos.', 'Sales sentado, de espaldas al recorrido y con las manos en las rodillas, a la voz de «¡Ya!».', 'Haces el eslalon, recoges una pelota de tenis y vuelves a toda velocidad.', 'El tiempo se para cuando el pecho cruza la meta y se mide en décimas.'],
    nulos: ['Moverse antes de la voz de «¡Ya!» (se permite una salida nula por intento).', 'Derribar o mover un cono, dejar caer la pelota o equivocarte de recorrido: se repite ese intento.', 'Los dos pies deben pasar cada cono por su lado exterior.'],
    errores: ['Levantarte y girar en dos tiempos: gira mientras te levantas.', 'Pasar los conos con pasos largos: pasos cortos y bajos en los giros.', 'Frenar antes de la meta: corre hasta pasarla.'],
    intentos: 'Dos intentos.', src: 'def15nj'},
  {id: 'carrera', nombre: 'Carrera de 2.000 m', cualidad: 'Resistencia', anim: 'carrera', unidad: 'tiempo', mejor: 'menos', marca: {H: 698, M: 722},
    como: ['Salida de pie a las voces de «¡A sus puestos!» y «¡Ya!».', 'Recorrido llano y firme de al menos 300 m por vuelta.', 'El tiempo se da en minutos y segundos.'],
    nulos: ['La orden no detalla causas de nulidad para esta prueba; sigue siempre las indicaciones del tribunal.'],
    errores: ['Salir demasiado rápido: el primer 400 m marca el resto. Reparte el ritmo.', 'Entrenar solo rodajes lentos: añade series al ritmo de la prueba.', 'No conocer tu ritmo: para 11:38 necesitas unos 5:49 por kilómetro.'],
    intentos: 'La orden no indica el número de intentos.', src: 'def15nj'},
  {id: 'natacion', nombre: 'Soltura acuática: 50 m libres', cualidad: 'Medio acuático', anim: 'natacion', unidad: 'tiempo', mejor: 'menos', marca: {H: 82, M: 95},
    como: ['50 m seguidos en piscina de al menos 25 m, con cualquier estilo.', 'Puedes salir desde el borde o desde dentro del agua.', 'En el viraje debes tocar la pared o el borde.'],
    nulos: ['Pararte, agarrarte a la corchera o al borde, o impulsarte en el fondo.', 'Una irregularidad leve es un aviso; la segunda o una parada larga es «no apto».', 'Solo hay una salida nula permitida.'],
    errores: ['Levantar la cabeza para respirar: hunde las piernas. Gira la cabeza de lado.', 'Patada desde la rodilla: la patada sale de la cadera.', 'No ensayar el viraje: te puede costar varios segundos.'],
    intentos: 'Un intento.', src: 'def15nj'}
];

export const NIVELES = [
  {id: 'principiante', n: 'Principiante', pj: 'Recluta', d: 'Estás por debajo del 70 % de la marca o vuelves después de mucho tiempo sin entrenar.', semanas: 8, dias: 3},
  {id: 'intermedio', n: 'Intermedio', pj: 'Cabo', d: 'Estás entre el 70 % y el 100 % de la marca. Toca pulir técnica y ganar margen.', semanas: 8, dias: 4},
  {id: 'avanzado', n: 'Avanzado', pj: 'Sargento', d: 'Ya superas la marca. El objetivo es tener margen el día de la prueba, cuando hay nervios.', semanas: 6, dias: 4},
  {id: 'academia', n: 'Academia', pj: 'Cadete', d: 'Para llegar fuerte al curso: marchas con mochila, carrera en grupo y mantener las marcas de la prueba.', semanas: 8, dias: 4}
];

// Nivel por prueba a partir de una marca propia.
export function nivelDe(prueba, valor, sexo = 'H') {
  const m = prueba.marca[sexo];
  if (!valor || !m) return null;
  const r = prueba.mejor === 'mas' ? valor / m : m / valor;
  return {r, nivel: r < .7 ? 'principiante' : r < 1 ? 'intermedio' : 'avanzado'};
}

const seg = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const fmtMarca = (p, v) => p.unidad === 'tiempo' ? seg(v) : p.unidad === 's' ? `${String(v).replace('.', ',')} s` : `${v} rep.`;

// Sesiones semanales: se generan con una progresión simple de volumen por semana.
// Cada sesión: {id, tipo, t (título), ej: [ejercicio animado], items: [texto]}.
export function plan(nivel) {
  const N = NIVELES.find(x => x.id === nivel), sem = [];
  for (let w = 1; w <= N.semanas; w++) {
    const descarga = w === N.semanas, k = (w - 1) / Math.max(1, N.semanas - 2); // 0 → 1 a lo largo del plan
    const lerp = (a, b) => Math.round(a + (b - a) * Math.min(1, k));
    const s = [];
    if (nivel === 'principiante') {
      s.push({tipo: 'fuerza', t: 'Fuerza: brazos y tronco', ej: ['flexiones', 'plancha', 'sentadilla'], items: [
        `Flexiones: ${lerp(4, 6)} series de ${lerp(3, 8)} (empieza con las manos en un banco si no llegas; baja la altura cada semana).`,
        `Plancha: ${lerp(3, 4)} series de ${lerp(15, 40)} s con 45 s de descanso.`,
        `Sentadillas: 3 series de ${lerp(10, 20)}.`]});
      s.push({tipo: 'carrera', t: 'Carrera continua', ej: ['carrera'], items: [
        w < 3 ? `Alterna ${lerp(2, 4)} min corriendo suave y 1 min andando, ${lerp(5, 6)} veces.` : `Corre ${lerp(15, 30)} min seguidos a ritmo en el que puedas hablar.`,
        'Termina con 5 min andando y estiramientos suaves.']});
      s.push({tipo: 'mixta', t: 'Agilidad y agua', ej: ['sprint', 'natacion'], items: [
        `${lerp(4, 6)} sprints de 20 m con salida desde sentado, recuperando andando.`,
        `Piscina: ${lerp(4, 8)} × 25 m crol con 30 s de pausa, centrado en respirar de lado.`]});
    } else if (nivel === 'intermedio') {
      s.push({tipo: 'fuerza', t: 'Fuerza: test y volumen', ej: ['flexiones', 'plancha', 'zancada'], items: [
        `Flexiones con almohadilla: ${lerp(5, 6)} series al 60 % de tu máximo, con técnica estricta de prueba.`,
        `Plancha: 3 series de ${lerp(40, 70)} s; la última, con un pie levantado 10 s.`,
        `Zancadas: 3 × ${lerp(8, 12)} por pierna.`]});
      s.push({tipo: 'carrera', t: 'Series al ritmo de prueba', ej: ['carrera'], items: [
        `Calienta 10 min. ${lerp(4, 6)} × 400 m a ritmo de prueba con 90 s de pausa.`,
        'Vuelta a la calma: 10 min suaves.']});
      s.push({tipo: 'mixta', t: 'Circuito de agilidad', ej: ['sprint', 'burpee'], items: [
        `Monta el circuito con 7 objetos en 16 m y haz ${lerp(5, 8)} repeticiones completas con 2 min de pausa.`,
        `${lerp(3, 4)} series de ${lerp(6, 10)} burpees.`]});
      s.push({tipo: 'carrera', t: 'Rodaje y piscina', ej: ['carrera', 'natacion'], items: [
        `Rodaje de ${lerp(30, 40)} min suave.`,
        `Piscina: ${lerp(6, 10)} × 25 m crol, dos de ellos con viraje tocando pared.`]});
    } else if (nivel === 'avanzado') {
      s.push({tipo: 'fuerza', t: 'Fuerza máxima y resistencia', ej: ['flexiones', 'dominadas', 'plancha'], items: [
        `Flexiones: 1 serie máxima + ${lerp(4, 5)} series al 70 %.`,
        `Dominadas: ${lerp(4, 5)} series de ${lerp(3, 6)} (ayudan a la flexión y al curso).`,
        `Plancha: 2 series de ${lerp(80, 120)} s.`]});
      s.push({tipo: 'carrera', t: 'Series rápidas', ej: ['carrera'], items: [
        `${lerp(3, 4)} × 800 m un 5 % más rápido que tu ritmo de prueba, con 2 min de pausa.`]});
      s.push({tipo: 'mixta', t: 'Velocidad y potencia', ej: ['sprint', 'salto'], items: [
        `${lerp(6, 8)} circuitos de agilidad cronometrados.`,
        `${lerp(3, 4)} × 6 saltos verticales con caída suave.`]});
      s.push({tipo: 'carrera', t: 'Simulacro parcial', ej: ['natacion', 'carrera'], items: [
        `Piscina: ${lerp(4, 6)} × 50 m a ritmo de prueba con 1 min de pausa.`,
        'Rodaje de 30 min con 6 progresivos de 100 m al final.']});
    } else {
      s.push({tipo: 'marcha', t: 'Marcha con mochila', ej: ['marcha'], items: [
        `${lerp(5, 12)} km a paso vivo con ${lerp(6, 15)} kg en la mochila.`,
        'Botas ya domadas y calcetines técnicos: las ampollas son la primera baja del curso.']});
      s.push({tipo: 'carrera', t: 'Carrera en grupo', ej: ['carrera'], items: [
        `${lerp(25, 45)} min a ritmo constante, como la carrera en formación.`,
        'Cada 5 min, 30 s más rápido para cambiar de ritmo sin romper el grupo.']});
      s.push({tipo: 'fuerza', t: 'Circuito militar', ej: ['burpee', 'dominadas', 'zancada'], items: [
        `${lerp(3, 5)} vueltas: 10 burpees, ${lerp(3, 6)} dominadas, 12 zancadas por pierna, 45 s de plancha.`]});
      s.push({tipo: 'mixta', t: 'Mantener las pruebas', ej: ['flexiones', 'natacion'], items: [
        'Una vez por semana, test de flexiones y plancha con técnica estricta: no pierdas lo ganado.',
        `Piscina: ${lerp(200, 500)} m continuos variando estilos.`]});
    }
    if (descarga) s.forEach(x => { x.items = [...x.items.map(i => i.replace(/(\d+) series/, (m, n) => `${Math.max(2, Math.round(n * .6))} series`)), 'Semana de descarga: hazlo todo más suave y deja 2 días antes del test.']; });
    if (descarga && nivel !== 'academia') s.push({tipo: 'test', t: 'Simulacro de las 5 pruebas', ej: ['flexiones', 'plancha', 'sprint', 'carrera', 'natacion'], items: ['Haz las pruebas en el orden real y apunta tus marcas en «Mis marcas».']});
    s.forEach((x, i) => { x.id = `${nivel}-${w}-${i}`; });
    sem.push({w, descarga, s});
  }
  return sem;
}

export const BIBLIOTECA = [
  {k: 'flexiones', n: 'Flexión con almohadilla', para: 'Flexo-extensiones', fases: ['Brazos estirados, cuerpo recto.', 'Baja todo el cuerpo a la vez.', 'Barbilla a la almohadilla.', 'Empuja hasta estirar del todo.'], tec: 'Codos a unos 45° del cuerpo, glúteos apretados y la mirada al suelo.', fac: 'Manos en un banco o pared; flexiones negativas (solo la bajada) en 3 s.', dif: 'Pies elevados o con pausa de 1 s abajo.'},
  {k: 'plancha', n: 'Plancha de antebrazos', para: 'Plancha isométrica', fases: ['Codos bajo los hombros.', 'Línea recta de talón a cabeza.'], tec: 'Mete el ombligo, aprieta glúteos y respira corto sin soltar la tensión.', fac: 'Apoya las rodillas los primeros segundos.', dif: 'Levanta un pie o un brazo 10 s alternando.'},
  {k: 'sprint', n: 'Sprint con conos', para: 'Circuito de agilidad', fases: ['Salida explosiva.', 'Brazos a 90° que ayudan a la zancada.', 'Pasos cortos al girar.', 'Acelera hasta la meta.'], tec: 'Baja la cadera antes de cada cambio de dirección y mira ya al siguiente cono.', fac: 'Recorrido sin conos, solo ida y vuelta.', dif: 'Salida sentado y de espaldas, como en la prueba.'},
  {k: 'carrera', n: 'Carrera continua', para: 'Carrera de 2.000 m', fases: ['Apoyo bajo la cadera.', 'Vuelo corto.', 'Brazos relajados.', 'Respiración rítmica.'], tec: 'Zancada corta y frecuente, unos 170-180 pasos por minuto, sin talonear por delante del cuerpo.', fac: 'Alterna correr y andar.', dif: 'Series de 400 y 800 m a ritmo de prueba.'},
  {k: 'natacion', n: 'Crol', para: 'Soltura acuática', fases: ['Brazo delante, estirado.', 'Tracción bajo el cuerpo.', 'Empuje hasta la cadera.', 'Recobro por fuera del agua.'], tec: 'Respira girando la cabeza de lado; patada corta desde la cadera.', fac: 'Con tabla, solo patada; o con pull-buoy, solo brazos.', dif: '50 m con viraje y sin parar, cronometrados.'},
  {k: 'sentadilla', n: 'Sentadilla', para: 'Base de piernas', fases: ['De pie, pies al ancho de hombros.', 'Cadera atrás y abajo.', 'Muslos paralelos al suelo.'], tec: 'Rodillas en la línea de los pies y espalda neutra; el peso en todo el pie.', fac: 'Sentarte y levantarte de una silla.', dif: 'Sentadilla con salto o con mochila.'},
  {k: 'salto', n: 'Salto vertical', para: 'Potencia y circuito', fases: ['Preparado.', 'Contramovimiento con brazos atrás.', 'Extensión total.', 'Caída suave.', 'Amortiguación.'], tec: 'Lanza los brazos hacia arriba a la vez que estiras piernas; cae con las rodillas flexionadas.', fac: 'Saltos pequeños sin contramovimiento.', dif: 'Saltos a un cajón.'},
  {k: 'zancada', n: 'Zancada', para: 'Piernas y equilibrio', fases: ['Paso largo.', 'Rodilla de atrás casi al suelo.', 'Empuja con la pierna de delante.'], tec: 'Tronco erguido y rodilla delantera sobre el tobillo.', fac: 'Zancada estática sin paso.', dif: 'Zancadas andando con mochila.'},
  {k: 'dominadas', n: 'Dominada', para: 'Academia y fuerza de tirón', fases: ['Colgado, brazos estirados.', 'Tira llevando el pecho a la barra.', 'Barbilla por encima.'], tec: 'Hombros abajo antes de tirar y sin balanceo.', fac: 'Con goma elástica o solo la bajada lenta.', dif: 'Pausa de 2 s arriba o con lastre.'},
  {k: 'burpee', n: 'Burpee', para: 'Resistencia mixta', fases: ['De pie.', 'Manos al suelo.', 'Piernas atrás, plancha.', 'Recoge piernas.', 'Salto con brazos arriba.'], tec: 'Cuerpo recto en la plancha y salto vertical, no hacia delante.', fac: 'Sin salto y llevando las piernas atrás de una en una.', dif: 'Con flexión en la plancha.'},
  {k: 'marcha', n: 'Marcha con mochila', para: 'Academia', fases: ['Paso vivo.', 'Apoyo de talón a punta.', 'Brazos libres.', 'Ritmo constante.'], tec: 'Correas ajustadas para que el peso vaya pegado a la espalda y apoyado en la cadera.', fac: 'Empieza con 5 kg y 5 km.', dif: 'Sube peso o distancia, nunca las dos cosas la misma semana.'}
];
