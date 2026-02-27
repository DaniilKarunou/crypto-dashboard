# CryptoDashboard

A lightweight crypto dashboard built with Angular 19, powered by the CoinGecko API.

## Demo

GitHub Pages:

https://daniilkarunou.github.io/crypto-dashboard/

## Features

- **Watchlist (Favorites)**
  - Add/remove favorite coins
  - Persisted in Local Storage
- **Markets browsing**
  - Browse market list (paged)
  - Filter by category
- **Coin details**
  - Header (price, rank, highs/lows)
  - Price chart by timeframe
- **Search**
  - Search for coins
  - Trending coins when query is empty
- **i18n**
  - Translations loaded from `assets/i18n/*.json`
  - Languages: English / Polish
- **Performance & UX**
  - `NgOptimizedImage` (`ngSrc`) for images
  - Standalone components + OnPush change detection

## Tech Stack

- Angular 19 (standalone)
- RxJS
- TailwindCSS
- Chart.js + ng2-charts

## Getting started (local)

Prerequisites:

- Node.js 20+
- npm

Install dependencies:

```bash
npm ci
```

Start dev server (uses `proxy.conf.json`):

```bash
npm run start
```

Open:

- http://localhost:4200/

## Build

```bash
npm run build
```

Output:

- `dist/crypto-dashboard`

## Run with Docker

This repo contains a multi-stage `Dockerfile` that builds the Angular app and serves it via NGINX.

Build image:

```bash
docker build -t crypto-dashboard:latest .
```

Run container:

```bash
docker run --rm -p 8080:80 crypto-dashboard:latest
```

Open:

- http://localhost:8080/

## CI/CD

CI/CD is implemented via GitHub Actions in:

- `.github/workflows/deploy-gh-pages.yml`

The workflow runs on:

- Pushes to `main`
- Manual trigger (`workflow_dispatch`)

What it does:

- **Build job**
  - Checkout repository
  - Setup Node.js 20 + npm cache
  - Install dependencies: `npm ci`
  - Build production bundle with correct GitHub Pages base href:
    - `npm run build -- --configuration production --base-href "/<repo-name>/"`
  - Create SPA fallback by copying `index.html` to `404.html`
  - Upload `dist/crypto-dashboard/browser` as a Pages artifact
- **Deploy job**
  - Deploy artifact to GitHub Pages using `actions/deploy-pages`
