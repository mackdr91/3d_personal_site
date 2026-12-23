---
name: dev-environment
description: >-
  Use this skill to start, restart, verify, or troubleshoot the local Docker Compose
  development environment, services, and container logs.
---

# Local Development Environment Runbook

## 1. Environment Verification
- Ensure `.env` exists; if not, copy `.env.example` to `.env` (`cp .env.example .env`).
- No secrets are required; `.env` only controls ports and file-watch polling.

## 2. Start Services
- Build and spin up the dev server: `docker compose up -d --build`
- Verify running containers: `docker compose ps` (the `web` service should report `healthy`).
- Production preview (nginx on port 8080): `docker compose --profile prod up -d --build prod`
- After changing `package.json`, rebuild so the container's `node_modules` volume refreshes:
  `docker compose up -d --build --renew-anon-volumes web`

## 3. Logs and Health Check
- Inspect logs: `docker compose logs -f web`
- Dev site: http://localhost:5173 (or `$WEB_PORT`). Prod preview: http://localhost:8080.
- If hot reload does not fire, confirm `VITE_USE_POLLING=true` in `.env`.

## 4. Without Docker
- `npm ci && npm run dev` (requires Node 22.13+, see `.nvmrc`).

## 5. Teardown
- `docker compose down` (add `-v` to drop the anonymous `node_modules` volume).
