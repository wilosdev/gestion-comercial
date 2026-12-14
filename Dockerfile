# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Etapa 1 · build: instala dependencias y compila (navegador + servidor SSR)
# ---------------------------------------------------------------------------
FROM node:24-alpine AS build
WORKDIR /app

# Primero solo los manifiestos: si no cambian, Docker reutiliza la capa de npm ci
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# Etapa 2 · runtime: solo lo compilado. El servidor SSR de Angular ya trae
# empaquetadas sus dependencias (Express incluido): no hace falta node_modules.
# ---------------------------------------------------------------------------
FROM node:24-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    PORT=4000

COPY --from=build --chown=node:node /app/dist/gestion-comercial ./dist/gestion-comercial

# Nunca como root
USER node
EXPOSE 4000

# Docker marca el contenedor como "unhealthy" si /healthz deja de responder
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/healthz" || exit 1

CMD ["node", "dist/gestion-comercial/server/server.mjs"]
