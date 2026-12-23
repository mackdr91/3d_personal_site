# 3D Atelier — Art Gallery Studio & Personal Portfolio

An interactive 3D personal website and art gallery studio built with **React**, **Three.js** (`@react-three/fiber` & `@react-three/drei`), and **Vite**.

Designed for **Domonick Mack** (Navy Veteran, Datacenter Technician L2, SysAdmin / Network Engineer & Full-Stack AI Developer).

---

## Features

- **Sunlit Loft Studio**: 3D architectural loft with warm oak flooring, natural skylight illumination, timber ceiling beams, kinetic sculptures, and terracotta planters.
- **I · Digital Drawings Atelier (North Wall & Easel)**: Framed digital illustrations and a studio wooden easel with high-resolution lightbox inspection and palette swatches.
- **II · GitHub Systems & Code Exhibition (East Wall)**: 3D interactive repository frames synchronized live with the GitHub API (`@mackdr91`), equipped with a 3D exhibition pager.
- **III · Curriculum Vitae "Art on the Wall" (West Wall)**: Framed typographic prints detailing professional experience (Google Datacenter L2, Penske L3 SysAdmin, US Navy IT Supervisor), plus 3D brass plaques for technical skills and certifications.
- **IV · Artist Desk & Contact Lounge (South Area)**: Architect's walnut drafting table, open two-page guestbook, direct email copy, and dispatch form.
- **Guided Camera Waypoints & Free Orbit**: Bottom dock navigation (1–5), arrow keys, and click-to-focus on any artwork or exhibit.
- **Studio Lighting Moods**: Real-time toggle between *Sunlit Day* and *Golden Hour Loft*.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **3D & Graphics**: Three.js, `@react-three/fiber`, `@react-three/drei`, `camera-controls`
- **Icons & Styling**: Lucide React, Modern CSS (Native top-layer `<dialog>` with discrete transitions and `@starting-style`)
- **API**: GitHub REST API (with client caching and graceful offline fallbacks)

---

## Adding Your Artwork

1. Drop original files (PNG, JPG, WebP, TIFF, AVIF, GIF, any size) into `art-source/`.
2. Run `npm run art`. For each file this creates two WebP copies in `public/art/` (1600px for the 3D wall, 3200px for the lightbox), picks 4 palette colours automatically, and records everything in `src/data/artManifest.json`. Unchanged files are skipped; use `npm run art -- --force` to rebuild all.
3. Add an entry to [`src/data/artworks.ts`](src/data/artworks.ts) with `image: '<slug>'`. The slug is printed by the script (file name, lowercased with dashes, e.g. `IMG_0079.PNG` → `img-0079`).

```ts
{
  id: 'kicks-and-critters',
  title: 'Kicks & Critters',
  subtitle: 'Pop Illustration',
  medium: 'Digital illustration',
  year: '2021',
  description: 'One or two sentences about the piece.',
  image: 'img-0079',
  featuredOnEasel: false, // true = shown on the studio easel instead of the wall
}
```

- The north wall shows **3 pieces per page** in list order, with a PREV/NEXT pager when there are more.
- Frames size themselves to each image's proportions (portrait, landscape and square all fit).
- `palette`, `dimensions` and `motif` can be set to override the automatic values.
- If an image is missing or fails to load, a procedurally painted placeholder is shown instead.
- `art-source/` is git-ignored (originals stay local); commit the generated `public/art/` files and `artManifest.json`.

---

## Local Development

### Docker (recommended)

```bash
cp .env.example .env          # ports + file-watch polling; no secrets needed
docker compose up -d --build  # dev server with hot reload at http://localhost:5173
docker compose logs -f web    # tail logs
docker compose down           # stop

# Production build served by nginx at http://localhost:8080
docker compose --profile prod up -d --build prod
```

### Node (without Docker)

Requires Node 22.13+ (see `.nvmrc`).

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # type-check + production bundle in dist/
npm run preview    # serve dist/ locally
```

### Quality Checks

| Command             | Purpose                                         |
| ------------------- | ----------------------------------------------- |
| `npm run lint`      | ESLint (TypeScript + React hooks rules)         |
| `npm run typecheck` | TypeScript project type-check                   |
| `npm test`          | Vitest unit tests                               |
| `npm run ci`        | Lint, type-check, tests, `npm audit`, and build |

GitHub Actions (`.github/workflows/ci.yml`) runs a gitleaks secret scan, the checks above, and a production Docker image build on every push and pull request to `main`.

### Agent Runbooks

Operational runbooks live in `.agents/skills/`: `dev-environment`, `ci-check`, and `pr-review-prep`.
