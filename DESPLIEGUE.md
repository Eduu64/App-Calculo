# Despliegue en Homelab

Desde App-Calculo ejecuta `docker compose build calculo` para crear la imagen local. Después, desde Homelab ejecuta `./install.sh` o `./install.sh --tailscale` según tu configuración. Si la instancia independiente ya sirve el puerto 8091, detenla antes desde App-Calculo con `docker compose stop calculo`. Abre App-Cálculo desde el portal y verifica una sesión de ejercicio y repaso. Tu progreso permanece en el navegador y puede cambiar de origen al cambiar de dirección o puerto.

## Progreso guardado en el servidor

Nginx guarda el progreso en `/datos/progreso`: `casilla.json` y siete copias, `copia-0.json` a `copia-6.json`. El contenedor es de solo lectura, así que hace falta un volumen. La configuración privada que sustituye a `nginx.conf` debe llevar el mismo bloque `/progreso/`, el `map` `$ajeno` y `connect-src 'self'`. Si falta algo, la app lo detecta y sigue guardando en el navegador. Quien pueda entrar en la app puede leer y cambiar ese archivo: no publiques este servicio sin inicio de sesión delante.
