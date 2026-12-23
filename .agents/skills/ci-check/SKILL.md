---
name: ci-check
description: >-
  Use this skill to run local test suites, linters, type checkers, and secret key scans
  to ensure code will pass GitHub Actions checks and contain no exposed credentials before pushing.
---

# Local CI Check Runbook

Mirrors `.github/workflows/ci.yml`. Run these checks in order:

1. **File Headers:** Verify every modified/new code file contains the author header:
   `Author: Domonick Mack`
   - Quick check: `git ls-files 'src/*.ts*' 'src/*.css' 'scripts/*' '*.ts' '*.js' '*.yml' Dockerfile nginx.conf | xargs grep -L "Author: Domonick Mack"`
2. **Secrets Scan:** Scan the codebase and staged diffs for exposed secrets or tracked `.env` files:
   - `git grep -nE "AIza|sk-[A-Za-z0-9]{20}|ghp_|gho_|BEGIN (RSA |EC )?PRIVATE KEY"`
   - `git ls-files | grep -E '^\.env$'` must return nothing.
   - If installed: `gitleaks detect --source .`
3. **Linting:** `npm run lint`
4. **Type Checking:** `npm run typecheck`
5. **Unit Tests:** `npm test` — or inside the container: `docker compose exec web npm test`
6. **Dependency Audit:** `npm audit --audit-level=high`
7. **Build:** `npm run build`

Shortcut for steps 3–7: `npm run ci`
