# Developer Learning Hub

Interactive React + Vite PWA study workspace for React and Node.js concepts, code examples, and quick revision.

## Requirements

- Node.js `>=20.19.0` (Node `22` LTS pinned in `.nvmrc` and `.node-version`)
- npm

## Local Development

```bash
npm ci --include=dev
npm run dev
```

## Testing & Production Pre-Check

Run the full production and GitHub pre-check locally before committing or deploying:

```bash
npm run precheck
```

Individual checks:

- `npm run check:git` — verifies `.gitignore` and ensures `node_modules/`, `dist/`, and `.env` are not tracked in Git
- `npm run validate:data` — validates `package.json` / `package-lock.json` sync, `vercel.json`, PWA manifest/service worker, and `react.json` / `node.json`
- `npm test` — runs unit, dataset, configuration, and React SSR smoke tests via `node --test`
- `npm run build` — builds production output into `dist/`
- `npm run check:build` — verifies `dist/` HTML, hashed chunks, PWA files, absence of source maps, and bundle size budgets

## Local-Only Scripts & Git Hooks (Ignored from GitHub)

Files such as `.githooks/`, `scripts/install-hooks.mjs`, `*.local.*`, `*.scratch.*`, `tmp/`, and `temp/` are listed in `.gitignore` so local helper scripts are not pushed to GitHub. If you use local Git hooks in `.githooks/`, enable them on your machine with:

```bash
node scripts/install-hooks.mjs
```

## Vercel Production Deployment

1. In Vercel Project Settings -> **General** -> **Root Directory**, leave it empty (`.`) since `package.json` and `vercel.json` are at the repository root.
2. `vercel.json` configures:
   - `installCommand`: `npm ci --include=dev`
   - `buildCommand`: `npm run build`
   - `outputDirectory`: `dist`
   - SPA fallback rewrites to `/index.html` for React Router deep links
   - Security headers, immutable `/assets/*` caching, and `must-revalidate` headers for `/sw.js`

## GitHub Actions CI/CD

- [`.github/workflows/ci.yml`](.github/workflows/ci.yml): Runs `npm run precheck`, `npm audit --omit=dev --audit-level=high`, and uploads `dist` preview artifacts on pull requests and feature branches.
- [`.github/workflows/production-cd.yml`](.github/workflows/production-cd.yml): Runs full pre-checks on `main` and deploys the prebuilt production bundle to Vercel when `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` repository secrets are set.
