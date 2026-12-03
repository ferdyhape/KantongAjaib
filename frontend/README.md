# Kantong Ajaib web app (frontend)

React 19 + TypeScript single-page app and online-first PWA for [Kantong Ajaib](../README.md), built with Vite. It only displays data and sends user intent; all business rules are enforced by the [backend](../backend/README.md).

## Stack

TanStack Query, react-router, Chart.js (lazy loaded), i18next / react-i18next (English and Indonesian), vite-plugin-pwa, Vitest + Testing Library, oxlint, Playwright (UI audit scripts in `e2e/`).

## Layout

```
src/api/        API client, types, ApiError (with stable error codes)
src/app/        bootstrap, routes, shell, legacy route redirects
src/components/ shared UI
src/features/   screens per domain (allotment, bills, home, log, period, pockets, reports, ...)
src/i18n/       i18next setup and locales/{en,id}.json (keys must match across both)
src/lib/        pure helpers (money, formatting, amount input)
src/styles/     design tokens (light/dark) and base styles
```

## Scripts

```bash
npm ci
npm run dev        # http://localhost:5173, proxies /api to 127.0.0.1:8000
npm run lint       # oxlint
npx tsc -b         # type check
npm test           # vitest run
npm run build      # tsc -b + vite build
```

Every user-facing string goes through `t()`; add keys to both `en.json` and `id.json`. Fonts: Poppins via `@fontsource/poppins`.
