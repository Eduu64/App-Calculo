# Registro de mejoras

## 31/12/2026 (rama local `mejoras-bucle`, desde `academia-oposiciones` c804c56)

Novedades:
- Seguridad al contestar (seguro, con dudas, a ciegas) y tabla «¿Contesto o la dejo en blanco?» según lo que resta cada fallo.
- Preguntas dudosas en el simulacro guiado: dice cuántos puntos han sumado o restado.
- Ritmo hasta el examen: temas por semana que hacen falta y los que se llevan.
- Mapa de constancia de seis meses y mejor racha. Cuenta también los bancos de Ingenieros e ITA desde esta versión.
- Mezcla del día: diez preguntas de fallos, repasos y nuevas.
- Teclas 1 a 4 en los tests guiados.

- Cuaderno de fallos: lo contestado, lo correcto y el motivo, por tema y tipo de error, con impresión.
- Nota estimada si el examen fuera hoy.
- La seguridad al contestar funciona también en los bancos de exámenes de Ingenieros e ITA.

Arreglos:
- Dos pestañas abiertas ya no se pisan el progreso. Recuperar una copia recarga la página para que nada la sobrescriba.
- Una nota escrita justo antes de cerrar o recargar se guarda.
- Un registro dañado ya no impide abrir la aplicación.
- La cuenta atrás del examen usa días de calendario; la racha no falla al cambiar la hora.
- «Entrenar» no arrastra la respuesta anterior al cambiar de tema con un enlace.
- Logo aplastado en móvil, contraste en los ejercicios y diagramas, tablas y fórmulas anchas accesibles con teclado.

Pendiente:
- Pregunta PI2021-65 de ITA: las opciones B y D son iguales («Particionamiento sencillo»). Cotejar con el examen original.

## 31/12/2026, segunda tanda

Numeradas para poder decir cuáles quitar.

1. Cinco pestañas por oposición (Portada, Estudiar, Practicar, Exámenes, Mi avance; Ingenieros suma Prueba física).
2. Páginas «Estudiar» y «Practicar»: qué hacer ahora y a dónde ir.
3. «Sigue por aquí» al final de cada pantalla y ruta de vuelta arriba.
4. Lista de temas nueva, sin cuadrados.
5. Exámenes cerrados con el mismo número de preguntas: completos, por bloque y por tema.
6. ITA: nueve clases para el segundo ejercicio, más los siete exámenes reales con reloj.
7. ITA: los ejercicios sin límite se separan en los que han caído en el segundo ejercicio (9) y los del test (13).
8. Ingenieros: más problemas a partir de exámenes reales, y con números nuevos.
9. Laboratorio de cálculo: familias nuevas sacadas de exámenes reales.
10. Prueba física: plan diario con semanas de descarga.
11. Cabeceras ilustradas en exámenes, problemas y ejercicios.
12. Los enlaces de GSI dicen «gsi». Los antiguos con «a2» siguen funcionando.
13. Plazas de 2026: 64 de ingreso directo para Tierra como cifra principal; 184 en total (BOE-A-2026-8618).

Seguridad:
- Una copia de seguridad manipulada ya no puede pintar HTML, meter enlaces ni escribir claves ajenas.
- Los parámetros de la dirección se validan en un solo sitio (`src/app/enlace.js`).
- Un registro físico dañado ya no rompe la pantalla.

Arreglos:
- El tema m9 ya no se desborda en móvil. Tres fórmulas con «<» se veían cortadas.

Para verla sin publicar: `node tools/ver.mjs`.

## 31/12/2026, tercera tanda

14. Fuera el buscador «Ir a un tema» de la cabecera (y su atajo Ctrl+K). El temario conserva su filtro.
15. Portadas: las bandas vuelven a ocupar todo el ancho (las cortaba un arreglo de la tanda anterior) y los botones llevan a Estudiar y Practicar.
16. Estudiar: avance de cada bloque y el tema por el que seguir.
17. Practicar: test de 10 preguntas por bloque y los temas que peor llevas, o los leídos sin practicar.

Seguridad: probados en el navegador los ataques de la guía de OWASP para la parte del cliente (inyección, robo de datos, redirección, contaminación de prototipo, datos rotos). Sin fallos.

## 31/12/2026, cuarta tanda

18. ITA: vídeo de prueba de cambio de base (4:43), con voz, subtítulos y capítulos. Se genera con `node tools/video/montar.mjs itap-01`.
19. ITA: guía general de los supuestos, con un caso real de cada uno de los nueve tipos.
20. GSI: guía del supuesto y los dos casos oficiales de 2024 resueltos. La página de supuestos estrena cabecera.
21. Ingenieros: cuántas veces ha caído cada tema, en test y en problemas, y «Lo que más ha caído». También en ITA.
22. Exámenes: los 11 oficiales de ITA enteros y en su orden, 12 simulacros propios, Matemáticas por tema e Inglés.
23. Fuera el botón de QUIZES. Sus test están ahora dentro de la aplicación.
24. Los fallos de cualquier examen entran en el cuaderno de fallos y se pueden recuperar.
25. Exámenes: accesos directos a cada grupo, nota media y aprobados.
26. Supuestos con reloj, que sigue contando aunque se recargue la página.
27. ITA: «Examen completo» pasa a llamarse «Exámenes mezclados» y cada grupo dice de dónde salen sus preguntas.

Pendiente: revisar una a una las respuestas de los test propios traídos de QUIZES. Hay 42 preguntas con varias respuestas válidas que no se han incluido, porque la aplicación solo admite una.

## 31/12/2026, cuarta tanda

28. ITA: «Ejercicios sin límite» pasa a ser un generador de exámenes: cinco supuestos de los tipos que han caído, 90 minutos, corrección y nota sobre 45. Cada examen tiene número de modelo para repetirlo. El enlace antiguo sigue funcionando.
29. ITA y GSI: «Entrenar» alterna una pregunta escrita o real y una generada a partir del temario, con filtro por tema. En GSI no hay todavía preguntas oficiales.
30. Ingenieros: el Laboratorio de cálculo está en Practicar y «Entrenar» alterna preguntas de examen con otras generadas en él. Cada una dice su origen.
31. Prueba física: hombres y mujeres, con figura y marcas propias.
32. Planning físico detallado: series, ritmo, descanso y esfuerzo de cada ejercicio, objetivo de la semana y mapa del plan entero.
33. ITA: un vídeo en cada una de las nueve clases, con subtítulos, capítulos y transcripción.
34. Pie de página sin los avisos ni el botón de borrar, que sigue en «Mi avance».

Seguridad y arreglos:
- Un registro físico manipulado (repeticiones enormes o fechas imposibles) dejaba la pantalla en blanco. Ahora se descarta.
- En móvil, la cifra de cada ejercicio ya no aplasta el texto.

## 01/01/2027

35. ITA: «Lo que más ha caído» también en los temas comunes.
36. Planning automático por oposición: con la fecha del examen y los minutos de cada día reparte los temas según lo que más ha caído, lo que se falla y lo ya visto. Se rehace solo si un día no se cumple.
37. Ingenieros: 164 ejercicios resueltos, uno por concepto clave, con su procedencia.
38. 6.677 preguntas propias distintas: banco a partir de tablas de conceptos, para ITA, GSI e Ingenieros, y preguntas de cálculo de los generadores. Los exámenes de tamaño fijo crecen con ellas.
39. ITA: 18 generadores nuevos (caché, TLB, Nyquist, Shannon, Hamming, subredes, valor ganado y otros).
40. Laboratorio de cálculo: 23 tipos de ejercicio nuevos. Problemas de examen: 14 problemas nuevos de varios apartados.
41. Entrenar de Ingenieros: 129 plantillas de cálculo más.

Arreglos:
- Un tema con muchas preguntas ya no acapara los exámenes completos, y dos preguntas del mismo dato no salen juntas en un examen de tema.
- Los estilos del planning descolocaban los problemas largos en móvil. Tienen ya nombres propios.

Pendiente: las preguntas del banco son propias y conviene que alguien lea las de Derecho ante cada cambio de ley.

## Quinta vuelta (1 de enero de 2027)

42. GSI: 10 exámenes oficiales del INAP (2018, 2019, 2022, 2024 y 2025, libre y promoción interna), con su plantilla definitiva y cada pregunta en su tema. Las frecuencias y el planning de GSI salen ya de ellos.
43. Repaso antes de olvidar: cada pregunta vuelve cuando toca, también las acertadas, con las cuentas ajustadas a la fecha del examen.
44. Diario de errores: cada fallo se apunta solo y se puede decir por qué (no lo sabía, lo confundí, leí mal). Enseña qué quita más puntos.
45. Examen de debilidades: uno por semana, del tamaño del real, con los temas que más caen y peor se llevan.
46. Progreso en el servidor: el mismo en el móvil y en el ordenador, con siete copias, una por día de la semana. Se une lo de los dos aparatos; no se pisa.

Arreglos:
- Los exámenes oficiales de GSI no se abrían desde su enlace: al leerlo, «gsi» pasaba a «a2».

Probado y descartado: una animación de carga a pantalla completa (no gustó).
