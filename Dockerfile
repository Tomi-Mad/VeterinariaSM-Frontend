# ---- Etapa 1: compilar el frontend (las URLs de la API se fijan al compilar) ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json ./
COPY package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY . .
ARG VITE_API_USUARIOS
ARG VITE_API_PACIENTES
ARG VITE_API_CITAS
ARG VITE_API_ATENCIONES
ARG VITE_API_NOTIFICACIONES
ARG VITE_API_REPORTES
RUN npm run build

# ---- Etapa 2: servir los archivos estáticos con nginx ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
