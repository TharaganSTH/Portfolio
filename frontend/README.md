# Tharagan Sivanesathurai — Portfolio

A personal software engineering portfolio that combines a clear professional
presentation with an interactive engineering workspace. Both views are one React
application, sharing the same content and navigation. The engineering view
includes conceptual system diagrams and technical project notes, an IoT lab,
a developer-style career log, and subtle motorsport-inspired interactions.

**Live site:** https://tharagan-portfolio.vercel.app/

## Stack

- React and Vite — components, build system and shared application state
- CSS — responsive themes, HUD, transitions and carbon-fiber fallback
- Canvas 2D — interactive water and developer grid
- JavaScript — pointer input, wave simulation, scroll tracking and interactions
- Node test runner / ESLint — regression checks
- Optimized WebP imagery — responsive portrait variants and small logos

This is a client-side website. The `backend/` directory is reserved for future
work; no live vehicle, sensors, private service, or backend is connected.

## Run locally

From this repository:

```sh
cd frontend
npm ci
npm run dev
```

```sh
npm run lint
npm run test:developer
npm run build
npm run preview
```

Use a Node.js version supported by the project's Vite dependency. The build
output is `frontend/dist/`. Configure Vercel's root directory as `frontend`
and build command as `npm run build`. The canonical site URL defaults to the
live domain above; set the public `SITE_URL` environment variable at build
time if it changes. For example, `SITE_URL=https://example.org npm run build`
in Bash, or set the variable in the Vercel project environment. Open Graph
and Twitter metadata are produced in the static HTML; no JavaScript is needed
to resolve the sharing URLs.

## Structure

```
frontend/
  src/
    components/       UI, projects, backgrounds and interactions
    data/             Project architecture, simulation and transition logic
    hooks/            Mode, scrolling, portrait input and rally state
    styles/           Shared interaction and mode-specific styling
    assets/           Original images and responsive WebP variants
    App.jsx           Single-page composition and mode state coordination
  scripts/            Image regeneration, metadata, optional browser audit
  tests/              Automated regression tests
  docs/               Technical notes and pre-release checks
  public/             Resume, favicon and social-preview assets
```

## Development and release workflow

Only the three existing branches are used:

- `Mod`: implement and verify new changes.
- `Dev`: promote tested changes here for integration and final device testing.
- `main`: production, updated by the repository owner after final approval.

Do not merge experimental work directly into main. Keep original assets and
commented implementations available. Public project descriptions should be
accurate; internal employer projects are described at a high level without
repository links or proprietary implementation details.

## Further documentation

- [Developer workspace](docs/developer-mode.md)
- [Image optimization and replacing portraits](docs/asset-optimization.md)
- [Pre-Three.js release checks and performance baseline](docs/pre-three-release.md)

### Three.js experiment (Mod)

See [Three.js phase 1 — carbon material](docs/three-carbon.md) for the shader, fallback and comparison/test instructions.
