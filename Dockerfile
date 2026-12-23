# Author: Domonick Mack
# Date: 2026-12-23
# Description: Multi-stage image — `dev` runs the Vite dev server, `build` compiles
#              the static bundle, `prod` serves it via unprivileged nginx.

# ---- Base: shared Node runtime and manifest ----
FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./

# ---- Dev: hot-reloading Vite server ----
FROM base AS dev
RUN npm ci
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# ---- Build: type-check and produce dist/ ----
FROM base AS build
RUN npm ci
COPY . .
RUN npm run build

# ---- Prod: static hosting ----
FROM nginxinc/nginx-unprivileged:1.27-alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
