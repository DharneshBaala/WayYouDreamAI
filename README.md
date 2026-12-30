# WayYouDream AI

> **Dream it. Plan it. Live it.**

An intelligent, globally usable AI travel planning SaaS built with a modular MERN + TypeScript monorepo.

## Architecture Overview

```text
wayyoudream-ai/
├── shared/          # @wayyoudream/shared — Types, constants, ISO currencies & Zod schemas
├── server/          # @wayyoudream/server — Express + TypeScript + MongoDB + Gemini + Places + PDF
├── client/          # @wayyoudream/client — React + Vite + Tailwind CSS v4 + Leaflet + Recharts
├── render.yaml      # Render Blueprint for backend API deployment
├── client/vercel.json # Vercel SPA rewrite & security headers config
├── .env.example     # Reference environment variables (never commit real secrets)
├── tsconfig.base.json
└── package.json     # npm workspaces root
```

## Quick Start (Local Development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   - Copy `.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `GEMINI_API_KEY`, and `GOOGLE_MAPS_API_KEY`.
   - For the frontend in production, set `VITE_API_URL` (e.g. `https://your-api.onrender.com/api`).

3. **Run development servers**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - System & API Health: `http://localhost:5173/status` (`http://localhost:5000/api/health`)

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Build shared package and run backend + frontend concurrently |
| `npm run build` | Production build for `shared`, `server`, and `client` |
| `npm run typecheck` | Strict TypeScript checks across all 3 workspaces |
| `npm test` | Build shared package and run backend Vitest test suite |
| `npm run clean` | Remove all `dist/` build artifacts |

## Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a MongoDB Atlas cluster and database user with read/write permissions on `wayyoudream`.
2. Under **Security → Network Access**, allow Render's outbound IPs (or `0.0.0.0/0` only if required).
3. Copy your connection string (`MONGODB_URI`). If an environment rejects `mongodb+srv://`, use the direct replica-set `mongodb://` URI.

### 2. Backend — Render (`render.yaml`)
1. Push this repository to GitHub and create a **New Blueprint** (or Web Service) on Render.
2. Build command: `npm install && npm run build:shared && npm run build:server`
3. Start command: `npm run start -w server`
4. Health check path: `/api/health`
5. Set secret environment variables in Render Dashboard:
   - `NODE_ENV=production`
   - `MONGODB_URI`
   - `CORS_ORIGINS=https://your-frontend.vercel.app`
   - `CLIENT_URL=https://your-frontend.vercel.app`
   - `JWT_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` (each min 32 random chars)
   - `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`
   - `GOOGLE_MAPS_API_KEY` (Places API (New) enabled)

### 3. Frontend — Vercel (`client/vercel.json`)
1. Import the repository into Vercel.
2. Set **Root Directory** to repo root (or `client` with workspace build settings):
   - Build command: `npm run build:shared && npm run build:client`
   - Output directory: `client/dist`
3. Add environment variable:
   - `VITE_API_URL=https://your-render-service.onrender.com/api`
4. `client/vercel.json` handles SPA routing (`/* → /index.html`) and security headers.

## Pre-Production Security Checklist
- [ ] Rotate any MongoDB password, Gemini API key, or Google Maps API key shared during development.
- [ ] Restrict `GOOGLE_MAPS_API_KEY` in Google Cloud Console to **Places API (New)** only.
- [ ] Generate unique 48-byte hex values for `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `COOKIE_SECRET`.
- [ ] Verify `CORS_ORIGINS` matches your exact Vercel production domain (no wildcards).
- [ ] Run `npm audit --omit=dev` and plan upgrades for major dependency advisories (`mongoose@9`, `zod@4`).
- [ ] Replace sample testimonials on the landing page with genuine traveller reviews after launch.

## Completed Implementation Phases

- [x] Phase 1 — Project setup, monorepo architecture, design system & health check
- [x] Phase 2 — Landing page (editorial design, custom imagery, quick-plan form, modals)
- [x] Phase 3 — Authentication & dashboard (HTTP-only JWT cookies, bcrypt, protected routes)
- [x] Phase 4 — Guest trip planner & sessions (5-step wizard, TTL guest cookie, auto-transfer)
- [x] Phase 5 — AI itinerary generation (`@google/genai`, structured JSON, editing & regen)
- [x] Phase 6 — Conversational AI travel assistant (`ProposedChange` review & history)
- [x] Phase 7 — Verified places, hotels & restaurants (Google Places v1 & `/explore`)
- ~~Phase 8 — Interactive maps & routes~~ (removed per project preference)
- [x] Phase 9 — Budget planner & charts (deterministic code math, Recharts, ISO currencies)
- [x] Phase 10 — Trip management (edit, duplicate, filter, confirmed delete, favourites)
- [x] Phase 11 — PDF export & shareable itineraries (`pdfkit` booklet & hashed public tokens)
- [x] Phase 12 — Code splitting, deployment configs, verification & documentation
