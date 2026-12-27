# Academia Casilla

Cada tema, una casilla: estudiar es rellenarla. Prepara tres oposiciones: Ingenieros Politécnicos del Ejército de Tierra, ITA Armada (Informática) y Gestión de Sistemas e Informática del Estado (A2). Es una web estática en español que funciona en la red local, sin servicios externos, y guarda el progreso en el navegador.

## Temas guiados

- `src/app/estudio/`: lector, modo profesor, generadores resueltos, simulaciones, test, tarjetas, simulacros, plan del día y biblioteca.
- `tools/contenido/`: compila los temas escritos en Markdown, dibuja los diagramas y los valida. El formato está en [docs/FORMATO-CONTENIDO.md](docs/FORMATO-CONTENIDO.md).
- `contenido/` es **privado** y no está en el repositorio. Sin él se usa `contenido-ejemplo/`. El banco de ITA tampoco se publica: se importa con `python tools/importar-ita.py ITA-Lectura.html`.

```sh
node tools/validar-contenido.mjs      # comprueba todos los temas
npm test && npm run build             # pruebas y compilación
node tools/servir.mjs                 # prueba local con la misma CSP que Nginx
node tools/generar-pdf.mjs            # PDF en public/materiales (necesita Edge o Chrome)
```

## Interfaz

- `src/app/casilla.css`: colores, tipografía y la hoja de respuestas. Va la última; cada proceso solo cambia `--tinta` y `--banda`.
- `src/app/estudio/hoja.js`: el temario de los tres procesos (cuatro casillas por tema, búsqueda, filtros, regla y tapar títulos). `ir.js` es «Ir a un tema» (Ctrl+K) y `codigo.js` entiende números como «III 12» o «ita e 5».
- `src/app/main.js` carga al entrar solo la portada y la hoja; cada pantalla se descarga al abrirla.

## Dos ediciones, una base

| Edición | Orden | Salida | Qué lleva |
| --- | --- | --- | --- |
| Privada (por defecto) | `npm run build` | `dist/` | Todo. Es la que usa Docker |
| Pública | `EDICION=publica npm run build` | `dist-publica/` | Solo los temas autorizados en `ediciones/publica.json` |

La lista de la pública está vacía a propósito. Al final del build se revisa qué ficheros han entrado y, si hay alguno reservado, se borra la salida y falla. No tiene cuentas ni pagos.

## Ingenieros: secciones anteriores

| Sección | Qué ofrece |
| --- | --- |
| Portada | Hoja del temario, fases del proceso, datos con su fuente, las tres pruebas y la frecuencia de temas en los exámenes analizados |
| La oposición | Convocatorias 2025 y 2026, requisitos, fases y pruebas, con cada dato marcado como verificado, pendiente o estimado |
| Temario | 25 temas por prioridad con ideas, fórmulas, trucos, trampas y PDF descargable |
| Entrenar | 267 preguntas explicadas (Matemáticas, Física e Inglés B1) más preguntas generadas; modos por tema, puntos débiles y repaso de fallos |
| Simulacro | Reloj del examen, reparto real de temas, nota aciertos − fallos/3 en Matemáticas y Física y apto por aciertos en Inglés |
| Problemas | 18 problemas tipo examen con solución paso a paso |
| Laboratorio de cálculo | El generador de ejercicios verificados original, descrito más abajo |
| Mi progreso | Acierto por tema, puntos débiles, evolución de simulacros, exportar e importar |

Código: `src/app/` (enrutador, vistas, banco de preguntas, ilustraciones SVG propias) y `public/` (PDF del temario y favicon). Las fuentes tipográficas se empaquetan desde `@fontsource` y KaTeX se sirve en local, así que la CSP de Nginx no cambia.

La plataforma es un recurso de estudio independiente y no pertenece al Ministerio de Defensa.

## Laboratorio de cálculo

Aplicación estática en español para practicar cálculo directo con preguntas tipo test. Elige una de cuatro respuestas y pulsa Comprobar. La aplicación corrige, señala la respuesta válida y muestra la resolución. La distribución de 17 temas es provisional y se define en `src/generators/index.js`.

## Ejercicios inéditos y ejercicios propios

- **Tema 17, Ejercicios inéditos.** No usa plantillas fijas: cada ejercicio parte de una función construida por composición aleatoria (`src/core/compose.js`) de polinomios, trigonométricas, exponenciales, logaritmos, raíces y cocientes. Sobre ella se plantean ocho tipos de pregunta: derivada en un punto, recta tangente, límite 0/0 con L’Hôpital, coeficiente de Maclaurin, derivación implícita, integral con límites variables, paso de Newton e integral definida por reconocimiento. Cada respuesta simbólica se contrasta con un cálculo numérico independiente antes de mostrarse. En 800 semillas de prueba no se repite prácticamente ningún enunciado.
- **Memoria de vistos.** El navegador guarda una huella de 32 bits de cada enunciado mostrado (hasta 5.000, unos 35 KB) y el generador evita repetirlos entre sesiones. La etiqueta del ejercicio indica si es «Inédito para ti». Se puede vaciar desde Estadísticas.
- **Crear un ejercicio propio.** Escribe cualquier f(x) y elige qué preguntar: derivada, derivada en un punto, tangente, coeficiente de Taylor, límite, integral definida, primitiva o paso de Newton. La app calcula y verifica la solución, genera las cuatro opciones y permite guardar hasta 40 ejercicios en «Mis ejercicios». «Función sorpresa» propone una función aleatoria nueva.
- **Hoja de ejercicios.** Genera hasta 12 ejercicios no vistos del tema y nivel elegidos, con soluciones plegadas y versión imprimible.
- Atajos: teclas 1–4 (o A–D) para elegir respuesta, Intro para comprobar, Alt+N siguiente y Alt+P pista.

## Ejecutar en la LAN con Docker

Nginx sirve los archivos estáticos directamente en el puerto LAN de este proyecto. Compose publica el puerto en la IPv4 LAN declarada. Nginx admite la subred indicada y el loopback del contenedor para la comprobación de salud. Evalúa la IP de la conexión, sin confiar en cabeceras de reenvío. La app no necesita Tinyproxy en ejecución.

En el servidor Linux, copia el ejemplo y ajusta los valores a tu red. El ejemplo usa el puerto 8091, distinto de los puertos documentados en Homelab.

```sh
cp -n .env.example .env
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose exec -T calculo nginx -t
```

Desde otro equipo de la subred autorizada, abre `http://IP_LAN_DEL_SERVIDOR:8091/`. La primera construcción necesita acceso al registro de imágenes y al registro npm. La aplicación ya construida funciona sin conexión a Internet. El progreso reside en el navegador de cada dispositivo.

Para comprobar el límite de red:

- Desde un dispositivo autorizado, comprueba que la página y `/healthz` devuelven HTTP 200.
- Desde una red de invitados, otra VLAN o una conexión externa que no pertenezca al CIDR de confianza, comprueba que el acceso se rechaza o no tiene ruta.
- Conserva el puerto fuera de las reglas de redirección del router, túneles públicos y proxies HTTP públicos. Si tu infraestructura traduce direcciones de redes ajenas hacia una IP del CIDR autorizado, aplica el filtro de origen en el router o cortafuegos antes de esa traducción.
- HTTP se reserva para la LAN de confianza. Para atravesar redes que no controlas, usa un acceso remoto privado con cifrado. Evita publicar el mismo servicio por un segundo puerto o por IPv6.

Para detener el servicio, ejecuta `docker compose down`.

## Desarrollo y pruebas

```sh
npm ci
npm test
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Node 24 es la versión usada en construcción y pruebas. `npm run build` genera `dist/`, que puedes servir con el comando de Python. Ese servidor de desarrollo entrega los originales estáticos y permite usar la aplicación sin instalar npm. Docker añade negociación gzip, caché y configuración del contenedor.

## Estructura

| Ruta | Responsabilidad |
| --- | --- |
| `src/core/` | RNG reproducible, gramática, analizador, evaluador y derivación |
| `src/generators/` | Catálogo de temas y constructores de ejercicios |
| `src/verifiers/` | Diferencias finitas, Simpson y corrección de respuestas |
| `src/ui/` | Interfaz, sesiones, adaptación y progreso |
| `tests/` | 2.000 semillas por tema, con rotación de subapartados y niveles |
| `build.mjs`, `index.html` | Construcción, plantilla, nombres con hash y precompresión |
| `Dockerfile`, `docker-compose.yml`, `nginx.conf` | Construcción multietapa, aislamiento y servicio estático |

## Añadir un generador

1. Añade un subapartado al catálogo y asígnale un constructor `(rng, level, variant) => exercise`.
2. Utiliza exclusivamente el RNG recibido para construir el ejercicio. Cada ejercicio incluye una consigna LaTeX, un tipo de corrección, una solución en la sintaxis de entrada, pasos en español y una comprobación de validez. Puedes declarar un intervalo de muestreo con `domain` y proporcionar `distractors` para reflejar errores típicos. El generador de opciones completa los distractores que falten, comprueba que no coincidan con la respuesta correcta y mezcla su orden a partir del código.
3. Deriva la respuesta de la construcción y usa un cálculo independiente en `check`. Por ejemplo, contrasta una integral calculada mediante primitiva con cuadratura del integrando.
4. Ajusta cada nivel con parámetros observables y ejecuta `npm test`. Los cinco niveles rotan en cada subapartado. Cambia la versión del generador al alterar algoritmos si necesitas conservar los ejercicios compartidos de versiones anteriores.

## Uso, coste y alcance

- El código visible reproduce la semilla, el nivel, el subapartado y el intento que pasó el filtro. La mezcla pondera matrices, sistemas e integrales. Cuando dejas el subapartado en Todos, la sesión alterna las familias de cada tema y recorre un ciclo antes de volver a usarlas. La adaptación sube tras cuatro aciertos de hasta 90 segundos y baja si hay dos fallos en los últimos cuatro intentos.
- El repaso programa el primer retorno a partir del día siguiente. El modo diario usa semillas derivadas de la fecha local. Las estadísticas conservan hasta 2.000 intentos e incluyen el porcentaje de los últimos diez por tema.
- El comparador valida internamente las expresiones, matrices, vectores y números de las opciones del test. Usa tolerancia y muestreo, por lo que la equivalencia solo se estima en el dominio ensayado. La comprobación de matrices usa números de coma flotante. Las verificaciones de cada familia son heterogéneas y algunas comprueban invariantes en vez de recalcular toda la solución.
- La cobertura incluye valores y proyección para núcleo e imagen, espectro, tamaño máximo de bloque de Jordan y exponencial. Quedan pendientes Cramer como ejercicio específico, clasificación completa de sistemas paramétricos, formas de Jordan y bases completas, Cayley–Hamilton y cambios de base arbitrarios.
- Hay 17 subapartados en los tres temas de integrales, más integrales de línea y superficie, circulación, flujo y Stokes en cálculo vectorial. Se incluyen primitivas compuestas, fracciones simples, sustituciones, partes iteradas, identidades trigonométricas, Weierstrass, impropias, simetría y regiones en cartesianas, polares, cilíndricas y esféricas. Siguen pendientes las integrales definidas cuya respuesta sea una función simbólica de un parámetro y regiones espaciales más generales.
- La cobertura de series, EDO, EDP y vectores es parcial. Quedan pendientes sucesiones como subapartado propio, criterios de cociente y raíz, EDO exactas con factor integrante, variación de constantes, sistemas reales y repetidos, contornos arbitrarios de EDP y reducción de sistemas de vectores deslizantes. Tampoco hay un motor general de resolución simbólica.
- Algunos pasos explican el algoritmo aplicable, con resultados intermedios para derivación, operaciones de fila y métodos iterativos. La cobertura de pistas de tres niveles y desarrollos numéricos intermedios varía por familia.
- KaTeX es la única dependencia directa del navegador. esbuild se usa en construcción, y el servidor final recibe únicamente los recursos estáticos. Se conservan originales y copias gzip de HTML, CSS y JavaScript para atender también clientes sin gzip. Se eliminan variantes TTF/WOFF y familias de fuentes ajenas a la notación usada.
- Nginx solo acepta GET y HEAD y envía CSP sin `unsafe-inline` para hojas de estilo (solo se permite el atributo `style` que necesita KaTeX), además de COOP, CORP, `X-Frame-Options` y `nosniff`. La construcción instala dependencias con `--ignore-scripts` y la CI ejecuta `npm audit`.
- El servidor usa un worker, omite logs de acceso y sirve los recursos con hash con caché anual. Compose aplica UID sin privilegios, raíz de solo lectura, tmpfs pequeño y límites de memoria, CPU y procesos. Los límites son configuración y su consumo efectivo requiere medición.
- La interfaz aplica foco visible en los controles, conforme al objetivo del criterio [WCAG 2.2 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible). Una auditoría completa de accesibilidad queda pendiente.

## Resultados verificados

- `npm ci --ignore-scripts`, `npm test` y `npm run build` se ejecutaron correctamente. Pasan las 25 pruebas, entre ellas la conservación del valor al simplificar, la tasa de enunciados distintos y los ejercicios propios. Antes pasaban las 18 pruebas, incluidas 32.000 generaciones con corrección de la solución y comprobaciones de reproducción.
- Chromium con viewport móvil validó renderizado KaTeX, reproducción y corrección en los 62 subapartados, con todas las peticiones externas bloqueadas. También se verificaron la distinción visual de una respuesta incorrecta y la opción válida, y el cierre de un examen.
- La verificación previa se realizó sin Docker. Comprueba en tu servidor la compilación del contenedor, el estado del servicio y el acceso desde redes distintas.
