# Etapa 1: compilación con Node 22 (Vite + TypeScript)
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite resuelve VITE_* al compilar: cambiar estas URLs exige reconstruir la imagen.
# Son las que usa el navegador (no el contenedor), por eso apuntan a localhost.
ARG VITE_AUTH_SERVER_URL=http://localhost:9000
ARG VITE_REDIRECT_URI=http://localhost:3000/callback
ARG VITE_POST_LOGOUT_URI=http://localhost:3000/login
ENV VITE_AUTH_SERVER_URL=$VITE_AUTH_SERVER_URL \
    VITE_REDIRECT_URI=$VITE_REDIRECT_URI \
    VITE_POST_LOGOUT_URI=$VITE_POST_LOGOUT_URI

RUN npm run build

# Etapa 2: Nginx sirve la SPA y hace de proxy hacia el gateway y el auth-server
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
