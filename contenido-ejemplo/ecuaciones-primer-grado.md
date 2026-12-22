---
id: demo-ecuaciones
oposicion: comun
bloque: Fundamentos
n: 1
titulo: Ecuaciones de primer grado
oficial: Tema de ejemplo del repositorio
minutos: 20
dificultad: 1
objetivos: Entender qué es una ecuación; Despejar la incógnita sin perder la igualdad
estado: verificado
revisado: 2026-12-22
---

# Antes

Solo necesitas sumar, restar, multiplicar y dividir números enteros.

# Sencilla

Una ecuación es una balanza en equilibrio. Si quitas un peso de un plato, tienes que quitar el mismo peso del otro.

# Mapa

:::flujo Cómo se resuelve una ecuación de primer grado
a: Leo la ecuación
b? ¿Hay un número sumando a la x?
c: Resto ese número en los dos lados
d: Divido entre el número que multiplica a la x
a -> b
b -> c: Sí
c -> d
b -> d: No
:::

# Desarrollo

## Qué es una ecuación

:::definicion Ecuación
Igualdad entre dos expresiones que solo se cumple para ciertos valores de la incógnita.
:::

En $3x+5=20$ la incógnita es $x$. **Resolver** es encontrar el número que hace cierta la igualdad.

## La regla de la balanza

Si $a=b$, entonces $a-c=b-c$ y, si $c\neq 0$, también $\dfrac{a}{c}=\dfrac{b}{c}$.

:::grafica Las dos partes de la ecuación se cruzan en x = 5
x: 0 8
y: 0 28
f: 3*x+5 | azul | y = 3x + 5
f: 20+0*x | verde | y = 20
punto: 5 20 | x = 5 | rojo
:::

# Tarjetas

P: ¿Qué se puede hacer en los dos lados de una ecuación sin cambiar su solución?
R: Sumar o restar lo mismo, y multiplicar o dividir por el mismo número distinto de cero.
D: 1

# Test

? ¿Cuál es la solución de $2x-6=4$?
+ $x=5$
- $x=-1$ || Se ha restado 6 en lugar de sumarlo: $4-6=-2$ y $-2/2=-1$.
- $x=10$ || Falta dividir entre 2.
- $x=8$ || Se ha restado el 2 en lugar de dividir entre 2.
= Sumamos 6 en los dos lados: $2x=10$. Dividimos entre 2: $x=5$.
@ La regla de la balanza
# 1

# Ejercicios

## Una ecuación con suma y producto {nivel=1, min=3, familia=ecuacion-lineal}
enunciado: Resuelve la ecuación $3x+5=20$.
datos:
- Conocido: la igualdad $3x+5=20$.
- Incógnita: el valor de $x$.
tipo: La $x$ aparece sin exponentes y no está en ningún denominador: es de primer grado.
teoria: Si hacemos la misma operación en los dos lados, la igualdad se mantiene.
metodo: Deshacemos las operaciones en orden inverso: primero la suma y después el producto.
inicio: $$3x+5=20$$
resultado: $$x=5$$
comprobacion: Sustituimos en la ecuación original: $3\cdot 5+5=15+5=20$. Se cumple.
interpretacion: 5 es el único número que equilibra la balanza.
errores: Pasar el 5 al otro lado sin cambiar el signo, o dividir solo uno de los lados.
rapido: $x=\dfrac{20-5}{3}=5$ en una línea.
respuesta: 5 ± 0.001
pistas:
- El objetivo es dejar la $x$ sola.
- Quita primero el número que está sumando.
- Resta 5 en los dos lados y luego divide entre 3.
### Quitamos el 5 que está sumando
haz: $$3x+5-5=20-5$$
queda: $$3x=15$$
porque: Queremos dejar sola la $x$. El 5 está sumando, y lo que deshace una suma es una resta.
regla: Restar el mismo número en los dos lados mantiene la igualdad.
facil: En el lado izquierdo, $5-5=0$, así que solo queda $3x$. En el derecho, $20-5=15$.
### Quitamos el 3 que está multiplicando
haz: $$\frac{3x}{3}=\frac{15}{3}$$
queda: $$x=5$$
porque: $3x$ significa «3 veces $x$». Lo que deshace una multiplicación es una división.
regla: Dividir los dos lados entre el mismo número distinto de cero mantiene la igualdad.
facil: $3/3=1$ y $1\cdot x=x$. En el otro lado, 15 repartido entre 3 da 5.

# Fuentes

Elaboración propia para el repositorio público.
