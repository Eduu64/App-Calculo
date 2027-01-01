# Formato de los temas

Cada tema es un archivo `contenido/<oposición>/<id>.md` en UTF-8. `node tools/validar-contenido.mjs contenido/a2/a2-1-01.md` lo comprueba: **no puede quedar ningún problema**. La carpeta `contenido/` es privada (está en `.gitignore`).

## Cabecera

```
---
id: a2-4-08
oposicion: a2
bloque: IV
n: 8
titulo: Redes locales
oficial: (epígrafe literal de la convocatoria, en una línea)
minutos: 90
dificultad: 3
objetivos: Distinguir A de B; Calcular C
relacionados: a2-4-07, a2-4-09
estado: elaborado
revisado: 2026-12-22
---
```

`oposicion`: `ing`, `ita`, `a2` o `comun` (bibliotecas). `estado`: `elaborado`, `revisado` o `verificado`. `dificultad` de 1 a 5.

## Secciones (títulos con una sola `#`)

`# Antes`, `# Sencilla`, `# Mapa`, `# Desarrollo`, `# Confusiones`, `# Memorizar`, `# Trampas`, `# Chuleta`, `# Tarjetas`, `# Test`, `# Ejercicios`, `# Supuestos`, `# Fuentes`.

En `# Desarrollo` cada apartado empieza por `## Título`. Para subtítulos se usa `### `. Mínimos: 3 apartados, 10 tarjetas y 15 preguntas. En `ing`, además, 3 ejercicios.

Texto: Markdown normal (listas, tablas, **negrita**, código con ```). Fórmulas KaTeX: `$x^2$` en línea y `$$ ... $$` en bloque. El símbolo del dólar se escribe `\$` (dentro de código no hace falta). No se admite HTML. Dentro de una tabla, la barra de una fórmula se escribe `\lvert x \rvert`, nunca `|x|`.

## Cajas

```
:::definicion Título opcional
Texto
:::
```

Tipos: `definicion`, `importante`, `formula`, `ejemplo`, `aviso`, `error`, `trampa`, `truco`, `ley`, `avanzado`, `sencillo`, `memoriza`, `examen`. `ley` es solo para texto o referencia legal contrastada en el BOE.

### Ejercicio resuelto dentro del desarrollo

```
:::resuelto Título | Propio
:::resuelto Título | Examen · 2019, escala técnica, problema 1
:::resuelto Título | Adaptado · 2010, escala de oficiales, pregunta 4 (datos cambiados)
Enunciado.

**Fórmula clave.** …  **Paso a paso.** …  **Resultado.** …  **Para el examen.** …
:::
```

El origen es obligatorio. En Ingenieros no se escriben a mano en cada tema: están en `contenido/ing-resueltos/*.txt`, cada uno con su comprobación numérica, y `python tools/contenido/resueltos.py --poner` los comprueba y los coloca.

## Diagramas (siempre con título, que hace de texto alternativo)

```
:::arbol Organigrama            (jerarquía con sangría de 2 espacios)
Gobierno
  Presidente
  Ministros
:::
:::flujo Cómo elegir            (id: caja · id? decisión · a -> b: etiqueta)
ini: Leo la EDO
sep? ¿Separa variables?
int: Integro cada lado
ini -> sep
sep -> int: Sí
:::
:::capas Pila TCP/IP            (nombre | descripción, de arriba abajo)
Aplicación | HTTP, DNS
:::
:::linea Evolución              (fecha | hecho)
1978 | Constitución
:::
:::secuencia Apertura TCP       (-> continua, --> respuesta discontinua)
Cliente -> Servidor: SYN
Servidor --> Cliente: SYN + ACK
:::
:::grafica Parábola y tangente
x: -2 4
y: -2 8
f: x^2 | azul | y = x²
f: 2*x-1 en -1 3 | rojo | tangente
area: x^2 | 0 2
punto: 1 1 | P | rojo
disc: 1 0 1 1 | gris
:::
:::escena Bloque en un plano inclinado   (sin ejes y a escala; mismos elementos)
x: -1 5
y: -2 4
poligono: 0 0 4 0 4 2.3
v: 2 1.2 0 -2 | rojo | P
v: 2 1.2 -0.6 1 | azul | N
arco: 0 0 1 0 30 | 30°
:::
```

Elementos de `grafica` y `escena`: `x`, `y` (rangos obligatorios), `f` (expresión de x: `+ - * / ^ sin cos tan exp log sqrt sinh cosh atan abs pi e`, con `en a b` opcional), `area`, `punto`, `v` (origen x y, componentes vx vy), `linea`, `disc`, `poligono`, `circulo` (x y r), `arco` (x y r grados0 grados1), `texto` (x y | texto), `escala` (en `grafica`, misma escala en los dos ejes: `escala: 1`). Colores: azul, rojo, verde, ambar, gris, morado.

Si ninguno sirve: `:::svg Título` con un `<svg viewBox=...>` propio, sin estilos ni enlaces; usa `currentColor` y `var(--d-azul)`, `var(--d-rojo)`, `var(--d-verde)`, `var(--d-ambar)`, `var(--d-gris)`, `var(--d-morado)`.

## Simulaciones

`:::simulacion proyectil` y en la línea siguiente `:::`. Disponibles: proyectil, plano-inclinado, atwood, muelle, pendulo, choque, orbita, gas-ideal, carnot, cargas, circuito, rlc, ondas, venturi, lorentz, tangente, riemann, newton, taylor, fourier, campo-vectorial, transformacion.

## Tarjetas

```
P: ¿Cuántos miembros tiene el Tribunal Constitucional?
R: Doce (art. 159 CE).
D: 1
```

`D` es la dificultad de 1 a 3 (opcional).

## Test

```
? Enunciado de la pregunta
+ Opción correcta
- Opción incorrecta || Por qué es incorrecta
- Opción incorrecta || Por qué es incorrecta
- Opción incorrecta || Por qué es incorrecta
= Explicación razonada de la respuesta correcta.
@ Título exacto del apartado del desarrollo que lo explica
# 2
! oficial | ITA 2023 acceso libre, pregunta 14
```

Cuatro opciones y una sola correcta (la app baraja el orden, así que no uses «todas las anteriores» ni «a y b»). `#` es la dificultad de 1 a 3. `!` es la procedencia: `propia` (por defecto, no hace falta escribirla), `oficial`, `adaptada` o `academia`. **Una pregunta solo es `oficial` si se ha leído en un examen real, y su referencia es obligatoria.**

## Banco de preguntas (contenido/banco/*.txt)

Tablas de conceptos que se excluyen entre sí. El compilador saca de cada fila una pregunta directa, otra inversa y, de cada dos filas, una de «señala la pareja incorrecta». Las opciones falsas son las demás filas de la tabla.

```
@@ ita-e22,a2-2-08 | ¿Qué hace {t}? | ¿Qué protocolo {d}?
TCP = entrega los bytes en orden y sin pérdidas
UDP = envía datagramas sin establecer conexión
```

Cuatro filas como mínimo y mejor seis. Dos filas no pueden ser ciertas a la vez para la misma pregunta, y la definición no puede contener el nombre. Las preguntas de cálculo salen de `numericas.js` e `ita-gen.js` con semillas fijas. Todas llevan la procedencia `propia`. La edición pública no incluye este banco.

## Ejercicios resueltos (modo profesor)

```
## Título del ejercicio {nivel=3, min=8, familia=edo-separable}
enunciado: Texto. Puede ocupar varias líneas.
fenomeno: (Física) Qué ocurre, en palabras corrientes.
dibujo:
:::escena ...
:::
datos:
- Conocido: ...
- Incógnita: ...
tipo: Cómo se reconoce este problema en un examen.
teoria: Fórmulas y significado de cada letra.
metodo: Por qué este procedimiento y cuándo convendría otro.
sencillo: Un ejemplo más fácil de lo mismo, resuelto.
### Aislamos el término con x
haz: Restamos 5 en los dos lados: $3x+5-5=20-5$
queda: $$3x=15$$
porque: Qué se busca con este paso.
regla: Propiedad utilizada.
facil: Explicación más elemental, dividida en subpasos.
### Segundo paso ...
...
resultado: (va ANTES del primer ###, con el resto de campos)
```

Los campos generales van **antes del primer `###`**: `enunciado`, `datos`, `tipo`, `teoria`, `metodo`, `resultado`, `comprobacion`, `errores`, `rapido`, `pistas` (obligatorios) y `fenomeno`, `dibujo`, `unidades`, `inicio`, `interpretacion`, `sencillo`, `fuente`, `respuesta` (opcionales). `inicio` es la expresión de partida, que se muestra encima del primer paso. `respuesta: 5 ± 0.01 m/s` permite la corrección automática cuando el resultado es un número. `pistas` es una lista de tres, de menos a más ayuda. Cada paso necesita `queda`, `porque` y `facil`.

Reglas de redacción: una sola operación por paso; se dice qué propiedad se usa; nunca «es evidente», «operando» ni «simplificando» sin mostrar la operación; primero con letras y al final con números; en Física, unidades en cada resultado.

## Supuestos prácticos (A2 AGE)

`## Título {min=180}` y apartados `### Enunciado`, `### Contexto`, `### Requisitos`, `### Información relevante`, `### Información secundaria`, `### Estrategia`, `### Solución ...` (uno por pregunta), `### Alternativas`, `### Errores frecuentes`, `### Criterios de evaluación`.

## Exámenes oficiales de GSI

Van en `contenido/a2-oficial/` y son privados: no se suben a GitHub. `preguntas.json` tiene las preguntas de cada examen, `clasificacion.json` el tema de cada una y `avisos.json` las notas de las que han quedado anticuadas por un cambio de ley. Sin esa carpeta la app compila igual y no muestra esos exámenes.
