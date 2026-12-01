# Cálculo intensivo

Aplicación estática en español para practicar cálculo directo con preguntas tipo test. Elige una de cuatro respuestas y pulsa Comprobar. La aplicación corrige, señala la respuesta válida y muestra la resolución. La distribución de 16 temas es provisional y se define en `src/generators/index.js`.

## Ejecutar en la LAN con Docker

El despliegue sigue el patrón de Homelab. Compose publica el puerto únicamente en la IPv4 LAN que declares. Nginx acepta conexiones directas de la subred IPv4 indicada y del propio contenedor para su comprobación de salud. Evalúa la dirección del socket y no confía en cabeceras de reenvío. Cálculo usa un puerto independiente de los servicios del proxy existentes.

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

```sh
docker images calculo-intensivo:local
docker image inspect calculo-intensivo:local --format '{{.Size}} bytes'
docker stats --no-stream "$(docker compose ps -q calculo)"
```

Repite `docker stats` tras 30 segundos de reposo y durante una sesión. Para detener el servicio, ejecuta `docker compose down`.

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
- El servidor usa un worker, omite logs de acceso y sirve los recursos con hash con caché anual. Compose aplica UID sin privilegios, raíz de solo lectura, tmpfs pequeño y límites de memoria, CPU y procesos. Los límites son configuración y su consumo efectivo requiere medición.
- La interfaz aplica foco visible en los controles, conforme al objetivo del criterio [WCAG 2.2 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible). Una auditoría completa de accesibilidad queda pendiente.
- Posibles optimizaciones posteriores incluyen medir fuentes realmente descargadas por subapartado, comparar un servidor estático más pequeño con el mismo protocolo de medición y revisar si la transferencia justifica añadir Brotli a costa de espacio adicional.

## Resultados verificados

- `npm ci`, `npm test` y `npm run build` se ejecutaron correctamente. Pasaron las 18 pruebas, incluidas 32.000 generaciones con corrección de la solución y comprobaciones de reproducción.
- Chromium con viewport móvil validó renderizado KaTeX, reproducción y corrección en los 62 subapartados, con todas las peticiones externas bloqueadas. También se verificaron la distinción visual de una respuesta incorrecta y la opción válida, y el cierre de un examen.
- La salida estática ocupa 646.526 bytes, incluidos originales, copias gzip, fuentes e información de licencia. El JavaScript transferido con gzip ocupa 95.373 bytes. El entorno de verificación carecía de Docker, por lo que el build de imagen, las pruebas de acceso entre subredes, el healthcheck y las métricas del contenedor quedan pendientes.
