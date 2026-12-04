# Despliegue en Homelab

Desde App-Calculo ejecuta `docker compose build calculo` para crear la imagen local. Después, desde Homelab ejecuta `./install.sh` o `./install.sh --tailscale` según tu configuración. Si la instancia independiente ya sirve el puerto 8091, detenla antes desde App-Calculo con `docker compose stop calculo`. Abre App-Cálculo desde el portal y verifica una sesión de ejercicio y repaso. Tu progreso permanece en el navegador y puede cambiar de origen al cambiar de dirección o puerto.
