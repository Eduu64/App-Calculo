// Preparación física. Las pruebas y sus normas salen de la Orden DEF/15/2026; las marcas de
// Ingenieros, de su anexo III, apartado cuarto, cotejado con el BOE el 23/12/2026.
// Los planes, las progresiones y los consejos son orientativos y de elaboración propia.

export const FUENTES_FIS = {
  def15: {t: 'Orden DEF/15/2026, de 13 de enero: régimen de pruebas físicas unificadas de ingreso, formación y egreso (BOE núm. 19, 21/01/2026)', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-1379', ref: 'BOE-A-2026-1379'},
  def420: {t: 'Orden DEF/420/2020, norma sexta: pruebas físicas «apto» o «no apto» y certificado médico oficial', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2020-5139', ref: 'BOE-A-2020-5139'}
};

export const ESTADO_FIS = {
  v: {cls: 'ok', txt: 'Leído en el texto de la orden'},
  p: {cls: 'warn', txt: 'Pendiente de cotejar con el BOE'},
  e: {cls: 'est', txt: 'Orientativo, elaboración propia'}
};

// mejor: 'mas' (más es mejor) o 'menos' (tiempo). Las marcas en segundos.
export const PRUEBAS_FIS = [
  {id: 'flex', nombre: 'Flexo-extensiones de brazos', cualidad: 'Fuerza del tren superior', anim: 'flexiones', unidad: 'rep', mejor: 'mas', marca: {H: 9, M: 6}, fin: {H: 13, M: 7},
    como: ['Empiezas tendido boca abajo, con las manos bajo los hombros y los brazos perpendiculares al suelo.', 'Bajas hasta tocar con la barbilla una almohadilla de 10 cm y vuelves a estirar los brazos del todo.', 'Cabeza, espalda, glúteos y piernas en línea recta, con las piernas juntas.', 'Tienes como máximo 2 minutos y puedes descansar una vez, en posición de tierra.'],
    nulos: ['No tocar la almohadilla con la barbilla.', 'No estirar los brazos del todo al subir.', 'Apoyar en el suelo algo que no sean la barbilla, las puntas de los pies y las manos.', 'Romper la línea del cuerpo: cadera hundida o levantada.'],
    errores: ['Abrir los codos en cruz: cansa el hombro antes de tiempo. Llévalos a unos 45° del cuerpo.', 'Bajar solo la cabeza en lugar de todo el cuerpo.', 'Contener la respiración: suelta el aire al subir.'],
    intentos: 'Dos intentos.', src: 'def15'},
  {id: 'plancha', nombre: 'Plancha isométrica', cualidad: 'Fuerza abdominal y del tronco', anim: 'plancha', unidad: 's', mejor: 'mas', marca: {H: 44, M: 44}, fin: {H: 50, M: 50},
    como: ['Apoyas antebrazos y puntas de los pies, con los codos bajo los hombros.', 'El cuerpo forma una línea recta de los talones a la cabeza.', 'Cuenta el tiempo que aguantas en posición correcta.'],
    nulos: ['Tocar el suelo con rodillas, muslos, cadera o abdomen.', 'Cambiar la posición de antebrazos o manos.', 'Subir o hundir la cadera, o separar las piernas.', 'La primera ruptura de la línea es un aviso; la segunda termina la prueba.'],
    errores: ['Mirar al frente: tensa el cuello. Mira al suelo, un palmo por delante de las manos.', 'Dejar caer la cadera cuando llega el cansancio: aprieta glúteos.', 'Entrenar solo la plancha: añade trabajo de glúteo y espalda.'],
    intentos: 'Dos intentos.', src: 'def15'},
  {id: 'circuito', nombre: 'Circuito de agilidad-velocidad', cualidad: 'Velocidad y cambios de dirección', anim: 'sprint', unidad: 's', mejor: 'menos', dec: 1, marca: {H: 15.6, M: 17.0}, fin: {H: 15.4, M: 16.9},
    como: ['Dos puntos separados 16 m y siete conos.', 'Sales sentado, de espaldas al recorrido y con las manos en las rodillas, a la voz de «¡Ya!».', 'Haces el eslalon, recoges una pelota de tenis y vuelves a toda velocidad.', 'El tiempo se para cuando el pecho cruza la meta y se mide en décimas.'],
    nulos: ['Moverse antes de la voz de «¡Ya!» (se permite una salida nula por intento).', 'Derribar o mover un cono, dejar caer la pelota o equivocarte de recorrido: se repite ese intento.', 'Los dos pies deben pasar cada cono por su lado exterior.'],
    errores: ['Levantarte y girar en dos tiempos: gira mientras te levantas.', 'Pasar los conos con pasos largos: pasos cortos y bajos en los giros.', 'Frenar antes de la meta: corre hasta pasarla.'],
    intentos: 'Dos intentos.', src: 'def15'},
  {id: 'carrera', nombre: 'Carrera de 2.000 m', cualidad: 'Resistencia', anim: 'carrera', unidad: 'tiempo', mejor: 'menos', marca: {H: 698, M: 722}, fin: {H: 666, M: 706},
    como: ['Salida de pie a las voces de «¡A sus puestos!» y «¡Ya!».', 'Recorrido llano y firme de al menos 300 m por vuelta.', 'El tiempo se da en minutos y segundos.'],
    nulos: ['La orden no detalla causas de nulidad para esta prueba; sigue siempre las indicaciones del tribunal.'],
    errores: ['Salir demasiado rápido: el primer 400 m marca el resto. Reparte el ritmo.', 'Entrenar solo rodajes lentos: añade series al ritmo de la prueba.', 'No conocer tu ritmo: para 11:38 necesitas unos 5:49 por kilómetro.'],
    intentos: 'La orden no indica el número de intentos.', src: 'def15'},
  {id: 'natacion', nombre: 'Soltura acuática: 50 m libres', cualidad: 'Medio acuático', anim: 'natacion', unidad: 'tiempo', mejor: 'menos', marca: {H: 82, M: 95}, fin: {H: 79, M: 94},
    como: ['50 m seguidos en piscina de al menos 25 m, con cualquier estilo.', 'Puedes salir desde el borde o desde dentro del agua.', 'En el viraje debes tocar la pared o el borde.'],
    nulos: ['Pararte, agarrarte a la corchera o al borde, o impulsarte en el fondo.', 'Una irregularidad leve es un aviso; la segunda o una parada larga es «no apto».', 'Solo hay una salida nula permitida.'],
    errores: ['Levantar la cabeza para respirar: hunde las piernas. Gira la cabeza de lado.', 'Patada desde la rodilla: la patada sale de la cadera.', 'No ensayar el viraje: te puede costar varios segundos.'],
    intentos: 'Un intento.', src: 'def15'}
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

// ---------- Planes ----------
// Cada ejercicio es un dato: {n: nombre, k: animación, s: series, d: descanso en segundos, e: esfuerzo de 1 a 10, q: indicación}
// y una medida: r repeticiones, t segundos, m metros o min minutos; o pct, tanto por ciento de tu propia marca.
// `v` es el ritmo: 'suave', 'libre' (sin reloj) o un factor sobre el ritmo de la prueba (1 = ritmo de prueba, .95 = un 5 % más rápido).
const X = (n, k, s, med, d, e, q = '') => ({n, k, s, ...med, d, e, q});
const FASES = [
  {n: 'Base', o: {principiante: 'Aprender la técnica y acostumbrar tendones y articulaciones. Acaba siempre con ganas de más.', intermedio: 'Afinar la técnica de prueba y sumar minutos suaves.', avanzado: 'Volver a cargar sin perder técnica.', academia: 'Acostumbrar pies, espalda y tobillos al peso.'}},
  {n: 'Carga', o: {principiante: 'Más repeticiones y minutos seguidos, sin correr más deprisa.', intermedio: 'Más series al ritmo de la prueba.', avanzado: 'Trabajar por encima de lo que te van a pedir.', academia: 'Más kilómetros y más peso, nunca las dos cosas a la vez.'}},
  {n: 'Específica', o: {principiante: 'Que las cinco pruebas te suenen: misma salida, misma almohadilla y mismo viraje.', intermedio: 'Entrenar como en el examen, con las normas y el reloj.', avanzado: 'Ganar margen para el día de los nervios.', academia: 'Aguantar el ritmo del grupo con la mochila puesta.'}},
  {n: 'Descarga', o: {principiante: 'Menos volumen para llegar fresco al simulacro.', intermedio: 'Menos volumen para llegar fresco al simulacro.', avanzado: 'Menos volumen para llegar fresco al simulacro.', academia: 'Una semana ligera para asimilar el trabajo.'}}
];
/** Fase de la semana `w` de `n`: la última es de descarga y el resto se reparte en tres. */
export const fase = (nivel, w, n = NIVELES.find(x => x.id === nivel).semanas) => { const i = w >= n ? 3 : Math.min(2, Math.floor((w - 1) / Math.max(1, n - 1) * 3)); return {n: FASES[i].n, o: FASES[i].o[nivel]}; };

/** Semanas de un nivel: [{w, descarga, fase, s: [{id, tipo, t, bl: [ejercicio]}]}]. */
export function plan(nivel) {
  const N = NIVELES.find(x => x.id === nivel), sem = [];
  for (let w = 1; w <= N.semanas; w++) {
    const descarga = w === N.semanas, k = descarga ? .35 : (w - 1) / Math.max(1, N.semanas - 2); // 0 → 1 a lo largo del plan; la descarga vuelve atrás
    const L = (a, b) => Math.round(a + (b - a) * Math.min(1, k)), s = [], tarde = k > .6;
    if (nivel === 'principiante') {
      s.push({tipo: 'fuerza', t: 'Fuerza: brazos y tronco', bl: [
        X(k < .45 ? 'Flexiones con las manos en un banco' : 'Flexiones', 'flexiones', L(4, 5), {r: L(5, 8)}, 75, 7, k < .45 ? 'Cada semana, un apoyo más bajo. Si salen todas fáciles, pasa al suelo.' : 'Barbilla a la almohadilla y brazos estirados arriba. Si se rompe la línea, para.'),
        X('Plancha de antebrazos', 'plancha', L(3, 4), {t: L(15, 40)}, 45, 6, 'Codos bajo los hombros y glúteos apretados.'),
        X('Sentadillas', 'sentadilla', 3, {r: L(10, 20)}, 60, 6, 'Baja en dos segundos y sube en uno.'),
        X('Puente de glúteo', null, 3, {r: L(10, 15)}, 45, 5, 'Boca arriba, sube la cadera y aguanta un segundo. Protege la espalda en la plancha.'),
        X('Remo con mochila', null, 3, {r: L(8, 12)}, 60, 6, 'Tronco inclinado y espalda recta. Lleva la mochila hacia la cadera.')]});
      s.push({tipo: 'carrera', t: k < .3 ? 'Correr y andar' : 'Carrera continua', bl: [
        k < .3 ? X('Corre suave y anda un minuto', 'carrera', L(5, 8), {min: L(2, 4), v: 'suave'}, 60, 4, 'El minuto de descanso es andando. Tienes que poder hablar mientras corres.')
          : X('Rodaje suave', 'carrera', 1, {min: L(12, 30), v: 'suave'}, 0, 4, 'Si no puedes hablar, vas rápido.'),
        X('Progresivos', 'sprint', tarde ? 4 : 2, {m: 60, v: 'libre'}, 60, 6, 'Empieza al trote y acaba rápido, sin llegar al máximo.'),
        X('Elevación de talones', null, 2, {r: L(12, 20)}, 45, 5, 'En un escalón, bajando despacio. Previene molestias en el gemelo.')]});
      s.push({tipo: 'mixta', t: 'Agilidad y agua', bl: [
        X('Salida desde sentado y 16 metros', 'sprint', L(4, 6), {m: 16, v: 'libre'}, 75, 7, 'De espaldas, gira mientras te levantas.'),
        X('Eslalon entre conos', 'sprint', L(2, 4), {m: 32, v: 'libre'}, 90, 7, 'Siete objetos en línea: pasos cortos y cadera baja.'),
        X('Crol', 'natacion', L(4, 8), {m: 25, v: 'libre', agua: true}, 30, 5, 'Respira girando la cabeza de lado. Si no tienes piscina, cámbialo por 15 minutos de rodaje suave.')]});
    } else if (nivel === 'intermedio') {
      s.push({tipo: 'fuerza', t: 'Fuerza: técnica de prueba', bl: [
        X('Flexiones con almohadilla', 'flexiones', L(5, 6), {pct: L(55, 65), de: 'flex'}, 75, 7, 'Como en la prueba: si una no toca, no la cuentes.'),
        X('Plancha de antebrazos', 'plancha', 3, {pct: L(65, 85), de: 'plancha'}, 60, 7, 'La última serie, con un pie levantado los diez segundos finales.'),
        X('Zancadas', 'zancada', 3, {r: L(8, 12), lado: true}, 60, 7, 'Rodilla de delante sobre el tobillo.'),
        X('Remo con mochila', null, 3, {r: L(10, 14)}, 60, 7, 'Compensa el trabajo de pecho y cuida los hombros.'),
        X('Plancha lateral', null, 2, {t: L(15, 35), lado: true}, 40, 6, 'Cuerpo recto y cadera alta.')]});
      s.push({tipo: 'carrera', t: 'Series al ritmo de prueba', bl: [
        tarde ? X('Series de 500 metros', 'carrera', 4, {m: 500, v: 1}, 90, 8, 'Son los 2.000 m partidos en cuatro. Las cuatro iguales.')
          : X('Series de 400 metros', 'carrera', L(4, 6), {m: 400, v: 1}, 90, 7, 'La última tiene que salir igual que la primera.'),
        X('Progresivos', 'sprint', 3, {m: 80, v: 'libre'}, 60, 7, 'Rápido y suelto, sin apretar los dientes.')]});
      s.push({tipo: 'mixta', t: 'Circuito de agilidad', bl: [
        X('Circuito completo', 'sprint', L(5, 7), {m: 32, v: 'libre'}, 120, 8, 'Dos puntos a 16 m y siete conos. Cronometra y apunta el mejor.'),
        X('Burpees', 'burpee', L(3, 4), {r: L(6, 10)}, 75, 8, 'Cuerpo recto en la plancha.'),
        X('Saltos verticales', 'salto', 3, {r: 5}, 60, 7, 'Cae con las rodillas flexionadas y sin ruido.')]});
      s.push({tipo: 'carrera', t: 'Rodaje y piscina', bl: [
        X('Rodaje suave', 'carrera', 1, {min: L(25, 40), v: 'suave'}, 0, 4, 'Es el día fácil: guarda fuerzas para las series.'),
        X('Crol', 'natacion', L(6, 10), {m: 25, v: 'libre', agua: true}, 30, 6, 'Dos de los largos, con viraje tocando la pared.'),
        X('Elevación de talones', null, 3, {r: L(15, 20)}, 45, 5, 'A una pierna si te resulta fácil.')]});
    } else if (nivel === 'avanzado') {
      s.push({tipo: 'fuerza', t: 'Fuerza máxima y resistencia', bl: [
        X('Flexiones, una serie al máximo', 'flexiones', 1, {pct: 100, de: 'flex'}, 180, 9, 'Con la almohadilla y sin perder la línea. Intenta una más que la última vez.'),
        X('Flexiones', 'flexiones', L(4, 5), {pct: L(65, 75), de: 'flex'}, 90, 8, 'Baja en dos segundos.'),
        X('Dominadas', 'dominadas', L(4, 5), {r: L(3, 6)}, 120, 8, 'Con goma elástica si no salen limpias. También vale remo invertido bajo una barra.'),
        X('Plancha de antebrazos', 'plancha', 2, {pct: L(110, 140), de: 'plancha'}, 90, 8, 'Por encima de tu marca: si tiemblas, vas bien; si se hunde la cadera, para.'),
        X('Puente de glúteo a una pierna', null, 3, {r: L(8, 12), lado: true}, 45, 6, 'Cadera nivelada.')]});
      s.push({tipo: 'carrera', t: 'Series rápidas', bl: [
        tarde ? X('Series de 800 metros', 'carrera', L(3, 4), {m: 800, v: .95}, 120, 9, 'Un 5 % más rápido que la prueba.') : X('Series de 400 metros', 'carrera', L(6, 8), {m: 400, v: .93}, 90, 8, 'Un 7 % más rápido que la prueba.'),
        X('Trote de recuperación', 'carrera', 1, {min: 10, v: 'suave'}, 0, 3, 'Muy suave, para soltar las piernas.')]});
      s.push({tipo: 'mixta', t: 'Velocidad y potencia', bl: [
        X('Circuito completo', 'sprint', L(6, 8), {m: 32, v: 'libre'}, 120, 9, 'Cronometrado, con la salida sentada y de espaldas.'),
        X('Saltos verticales', 'salto', L(3, 4), {r: 6}, 90, 8, 'Lo más alto que puedas y caída suave.'),
        X('Zancadas con mochila', 'zancada', 3, {r: L(8, 12), lado: true}, 75, 7, 'Con cinco a ocho kilos.')]});
      s.push({tipo: 'carrera', t: 'Agua y rodaje', bl: [
        X('Crol a ritmo de prueba', 'natacion', L(4, 6), {m: 50, v: 1, agua: true}, 60, 8, 'Con el viraje tocando la pared, sin parar.'),
        X('Rodaje suave', 'carrera', 1, {min: L(25, 35), v: 'suave'}, 0, 4, 'Puedes hacerlo por la tarde si nadas por la mañana.'),
        X('Progresivos', 'sprint', 6, {m: 100, v: 'libre'}, 60, 7, 'Al final del rodaje, con las piernas cansadas.')]});
    } else {
      s.push({tipo: 'marcha', t: 'Marcha con mochila', bl: [
        X('Marcha a paso vivo', 'marcha', 1, {km: L(5, 12), kg: L(6, 15)}, 0, 6, 'Botas ya domadas y calcetines técnicos. Al empezar, que la mochila no pase del 15 % de tu peso.')]});
      s.push({tipo: 'carrera', t: 'Carrera en grupo', bl: [
        X('Carrera a ritmo constante', 'carrera', 1, {min: L(25, 45), v: 'suave'}, 0, 5, 'Como la carrera en formación.'),
        X('Cambios de ritmo', 'carrera', L(4, 8), {t: 30, v: .95}, 90, 7, 'Dentro de la carrera: 30 segundos rápidos y vuelves al ritmo del grupo.')]});
      s.push({tipo: 'fuerza', t: 'Circuito militar', bl: [
        X('Burpees', 'burpee', L(3, 5), {r: 10}, 30, 8, 'Es un circuito: haz una serie de cada ejercicio y vuelve a empezar.'),
        X('Dominadas', 'dominadas', L(3, 5), {r: L(3, 6)}, 30, 8, 'Con goma si hace falta.'),
        X('Zancadas', 'zancada', L(3, 5), {r: 12, lado: true}, 30, 7, 'Tronco erguido.'),
        X('Plancha de antebrazos', 'plancha', L(3, 5), {t: 45}, 90, 7, 'Después de la plancha, minuto y medio antes de la siguiente vuelta.')]});
      s.push({tipo: 'mixta', t: 'Mantener las pruebas', bl: [
        X('Flexiones con almohadilla', 'flexiones', 2, {pct: 90, de: 'flex'}, 120, 8, 'Técnica estricta: no pierdas lo ganado.'),
        X('Plancha de antebrazos', 'plancha', 2, {pct: 100, de: 'plancha'}, 90, 8),
        X('Natación continua', 'natacion', 1, {m: Math.round(L(200, 500) / 50) * 50, v: 'libre', agua: true}, 0, 5, 'Cambia de estilo cada 50 metros.')]});
    }
    if (descarga) for (const x of s) for (const b of x.bl) if (b.s > 2) b.s = Math.max(2, Math.round(b.s * .7));
    if (descarga && nivel !== 'academia') s.push({tipo: 'test', t: 'Simulacro de las 5 pruebas', bl: PRUEBAS_FIS.map((p, i) => X(p.nombre, p.anim, 1, {prueba: p.id}, i < PRUEBAS_FIS.length - 1 ? [300, 300, 600, 900][i] : 0, 10, i ? '' : 'Con sus normas y alguien que cronometre. Apunta cada marca en «Mis marcas».'))});
    s.forEach((x, i) => { x.id = `${nivel}-${w}-${i}`; });
    sem.push({w, descarga, fase: fase(nivel, w), s});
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
