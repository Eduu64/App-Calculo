# Laboratorio de cálculo: calibración y diseño

## Exámenes consultados

Se han leído 288 preguntas de test de Ciencias Matemáticas de los exámenes oficiales de ingreso en los Cuerpos de Ingenieros. Las fórmulas no están en el texto extraído (`../textos/ejercito`), así que se han mirado los PDF originales página a página.

| Año | Escala de oficiales | Escala técnica |
|---|---|---|
| 2010 | 30 | 27 |
| 2011 | 30 | 30 |
| 2012 | 29 | 26 |
| 2013 | 27 | 30 |
| 2019 | 30 | 29 |

También 10 problemas de desarrollo (2010, 2011 y 2013, oficiales) y las 122 preguntas de matemáticas de `src/app/data/banco.json`. El banco es de elaboración propia y repite parte de las oficiales: sirve de contraste, no de fuente.

## Qué se ha visto

**Tamaño de los números.** Coeficientes de una cifra, casi siempre entre −5 y 5. Exponentes de 2 a 5. Las potencias altas aparecen solo cuando hay un truco: `A⁹`, `A¹⁰`, `A³⁰` con matrices que se repiten.

**Formato de las respuestas.** Enteros, fracciones (`16/3`, `1/110`, `37/12`), radicales (`9√3π`, `(−3√3+3i)/8`), múltiplos de π (`3π/2`, `π²/4`), e y ln (`5/2·e⁶−3/2·e⁴`, `ln 2`, `e/2−1`). Muchas opciones son expresiones con `+C`, soluciones generales o frases («compatible determinado»). Hay decimales en la escala técnica de 2012 y 2013 (EDO con dato inicial y Simpson: `0,7310`, `−0,0259`), donde se permitía calculadora.

**Distractores.** Son errores de signo, de factor (`1/3` o `1/6` en lugar de `1/9`), de exponente o de intercambio de datos. En los exámenes es frecuente «ninguna de las anteriores»; aquí no se usa, porque no enseña qué se ha hecho mal.

**Tiempo.** Los cuadernillos vistos tienen 30 preguntas. La convocatoria vigente admite hasta 100 en 2 horas, es decir, 72 segundos por pregunta. El tiempo previsto del nivel 3 va de 1 a 3 minutos.

## Por temas

| Tema del laboratorio | Visto en los exámenes |
|---|---|
| Matrices y determinantes | Determinantes 3×3 y 4×4, inversa de `Aⁿ`, propiedades, potencias, adjuntos, operaciones con filas |
| Sistemas y espectro | Clasificar con parámetro, sistemas 3×3, rango con parámetro, vectores solución de `(A−μI)X=0`. **No se han visto** Jordan, exponencial de matriz ni proyecciones |
| Límites y asíntotas | `√(x²+ax)−x`, infinitésimos, L'Hôpital doble, asíntota oblicua, laterales |
| Derivadas | Cadena, `xˣ`, tangente a curva implícita, paramétricas, derivada de una integral |
| Integrales indefinidas | Partes, fracciones simples con 2 o 3 raíces y raíz doble, `sen⁵x cos²x`, `cos 7x cos 3x`, `arctg` |
| Definidas e impropias | Barrow, paridad, Γ y β, `∫₀^∞ dx/(1+eˣ)`, áreas y volúmenes |
| Dobles y triples | Recintos con límites variables, cambio de orden, volúmenes, cilíndricas (problema de 2011), jacobiano (problema de 2010) |
| Taylor y extremos | Primeros términos, máximo y mínimo, cilindro inscrito. **No se han visto** curvatura, Lagrange ni hessiana |
| Series | Geométrica, convergencia absoluta y condicional, límites de sucesiones, recurrencia |
| Complejos | Producto, cociente, potencias, raíces, módulo y argumento, `iⁱ` |
| EDO | El tema más frecuente: separables, lineales, Bernoulli, homogéneas, exactas, segundo orden, Euler |
| Sistemas de EDO | `x'=y, y'=−x`, reducción a una ecuación, operador D |
| Fourier y EDP | `b₁`, `aₙ`, `bₙ` de funciones a trozos sencillas; una EDP directa. **No se han visto** calor, ondas ni Parseval con números |
| Cálculo vectorial | Dos integrales de línea. **No se han visto** flujo, rotacional, Stokes ni superficies |
| Álgebra vectorial | Dependencia lineal de vectores. **No se han visto** momento, distancias ni áreas |
| Métodos numéricos | Simpson (3, 5 y 7 puntos), tabla de valores, teoría de interpolación. **No se han visto** Newton, Gauss–Seidel, Euler, Runge–Kutta ni bisección |

Los temas «no vistos» siguen en el laboratorio porque sus claves forman parte del progreso guardado. Su dificultad se ha fijado por analogía con el resto (mismos tamaños de número y mismo tiempo), no con preguntas reales.

## Niveles

1. **Básico.** Una regla aplicada directamente. Matrices 2×2.
2. **Medio.** Dos pasos. Matrices 3×3 con ceros.
3. **Examen.** Como las preguntas vistas: de 1 a 3 minutos a mano.
4. **Avanzado.** Combina dos ideas: un parámetro, una propiedad y un cálculo.
5. **Muy difícil.** Más razonamiento con los mismos números. Matrices 4×4 solo si tienen estructura.

## Cómo está hecho

- `src/generators/examen/base.js`: aritmética exacta (racionales por potencias de e, radicales, π y logaritmos), formato LaTeX y comprobaciones numéricas.
- `src/generators/examen/*.js`: una función por variante. Eligen parámetros para que el resultado sea exacto y devuelven enunciado, respuesta, errores habituales con su motivo, pasos, idea, minutos y comprobación por otro camino.
- Los códigos nuevos llevan el prefijo `x2-` en la semilla. Un código sin ese prefijo se abre con los generadores antiguos, que se conservan solo para eso.
- Los 17 temas y sus 100 subapartados tienen familia nueva. Por archivos: `matrices.js` (tema 1), `sistemas.js` (2), `limites.js` (3 y 4), `primitivas.js` (5), `definidas.js` (6), `multiples.js` (7), `taylor.js` (8 y 17), `series.js` (9), `complejos.js` (10), `edo.js` (11 y 12), `fourier.js` (13), `vectores.js` (14 y 15) y `numerico.js` (16).
- `reales.js`: once variantes sacadas de comparar con los exámenes reales de 2010, 2011 y 2019 (rectas invariantes, polinomio de Hermite, volumen de un elipsoide, recintos curvos, integrales con extremos variables). Llevan números propios.
- `src/generators/problemas.js`: once problemas de varios apartados para la pantalla Problemas. Cada resultado se corrige con un margen del 1 %.
- Métodos numéricos usa una o dos iteraciones (tres solo en bisección) con datos que dejan el resultado en fracción.
- `src/generators/exacta.js` reconoce fracciones, radicales, π, e y ln en los ejercicios propios. Si no reconoce el número, lo muestra con 4 decimales como mucho.
- `tests/examen.test.js` recorre cada subapartado y nivel; `tests/generadores.test.js` revisa los generadores del banco.
