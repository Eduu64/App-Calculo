FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund --ignore-scripts
COPY index.html build.mjs KATEX-LICENSE ./
COPY public ./public
COPY src ./src
COPY tests ./tests
COPY tools ./tools
COPY ediciones ./ediciones
COPY contenido-ejemplo ./contenido-ejemplo
# contenido/ es privado y opcional: el comodín evita que falle si no está.
COPY contenid[o] ./contenido/
COPY nginx.conf ./
RUN npm test && SIN_COPIA_LOCAL=1 npm run build

FROM nginx:stable-alpine
# Parches de seguridad publicados después de la imagen base.
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist/ /srv/
# Aquí se monta el volumen del progreso; nace con el usuario que lo escribe.
RUN mkdir -p /datos/progreso && chown -R 101:101 /datos && chmod 700 /datos/progreso
USER 101:101
EXPOSE 8080
COPY deploy/start-nginx.sh /usr/local/bin/start-nginx.sh
ENTRYPOINT ["/bin/sh", "/usr/local/bin/start-nginx.sh"]
HEALTHCHECK --interval=30s --timeout=2s --start-period=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
