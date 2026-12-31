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
