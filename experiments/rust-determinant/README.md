# Determinantes en Rust y WebAssembly

Prototipo del determinante para matrices de 2 × 2 a 6 × 6, los tamaños que usa el generador de ejercicios. Aplica la misma selección de pivote y el mismo umbral de singularidad que la aplicación. La llamada pasa los coeficientes como valores y el código Rust realiza los cálculos sin bloques `unsafe`. La excepción local al lint permite exportar el símbolo con un nombre estable.

## Reproducir la medición

Con Node.js 24 y Rust estable instalados, ejecuta desde la raíz del repositorio:

```sh
rustup target add wasm32-unknown-unknown
node experiments/rust-determinant/benchmark.mjs
```

El script compila el módulo en un directorio temporal, verifica los resultados contra la implementación original con una tolerancia absoluta de 1e-7 y mide tres variantes. Cada cifra es la mediana de nueve rondas de 110.030 llamadas tras un calentamiento. La medición de WebAssembly incluye el paso de los coeficientes desde JavaScript y excluye la compilación, la carga y la inicialización del módulo.

| Implementación | Mediana en Node.js 24.22.3 |
| --- | ---: |
| JavaScript original, determinante e inversa | 330,14 ms |
| JavaScript, solo determinante | 29,00 ms |
| Rust/WebAssembly, solo determinante | 29,20 ms |

Las 11.003 matrices de prueba pasaron la comprobación. El módulo compilado con Rust 1.100.1 ocupó 18.419 bytes. Esta medición abarca el cálculo aislado en Node.js. El generador usa la versión JavaScript que calcula solo el determinante para comprobar los ejercicios de determinantes y rango con parámetro. El prototipo Rust se ejecuta por separado.
