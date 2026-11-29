# Claims Billing Console

A small web app for a medical billing team to browse insurance claims, check each claim's status, and see why claims were denied.

It's built as a demo of a modern front-end stack: server-rendered Next.js pages, a shared Tailwind component library, a typed GraphQL API with code generation, Firebase Auth, and front-end monitoring (Web Vitals, Sentry, Lighthouse CI).

> All data is **synthetic**. It's produced by a seeded generator (`src/server/seed.ts`) and contains no real patients, providers, or payers.

## Features

- **SSR claims list** (`/claims`): filter by status (submitted, pending, paid, denied) using `?status=`. The page and its filter are rendered on the server and work without client JS.
- **SSR claim detail** (`/claims/[id]`): procedure, dates, billed and paid amounts, plus the denial code and explanation for denied claims.
- **Denial-reason breakdown** (`/denials`): denied claims grouped by CARC-style reason code, shown as a bar chart and a table. The first render happens on the server. Changing the payer filter refetches from `/api/graphql` in the browser.
- **Shared component library** (`src/components/ui`): `Button`/`ButtonLink`, `Badge`, `Card`, `Table`, `FilterBar`. Every page uses these.
- **Typed GraphQL API**: GraphQL Yoga at `/api/graphql` with `claims(status)`, `claim(id)`, `denialReasonBreakdown(payer)`, and `payers`. GraphQL Code Generator produces the operation types and `TypedDocumentNode` documents, which both server pages and client components use, plus typed resolver signatures for the server.
- **Firebase Auth**: email/password sign-in. Middleware gates every page and API route.
- **Monitoring**: `useReportWebVitals` sends metrics to the console and `/api/vitals`. Sentry error tracking turns on when a DSN is set and does nothing otherwise. Lighthouse CI runs in GitHub Actions.

## Architecture

```
 Browser
   │  GET /claims?status=denied            POST /api/graphql (payer filter)
   ▼                                          ▼
┌──────────────────── Next.js 14 (App Router) ─────────────────────┐
│ middleware.ts ── verifies Firebase ID token cookie (jose + JWKS) │
│                                                                  │
│ Server Components (SSR)            Route handlers                │
│  /claims, /claims/[id], /denials    /api/graphql  (GraphQL Yoga) │
│        │ serverQuery(Doc, vars)          │                       │
│        ▼                                 ▼                       │
│   graphql.execute ──────────► executable schema ◄── resolvers    │
│        ▲                       (schema.ts + resolvers.ts)  │     │
│        │                                                   ▼     │
│  generated/operations.ts  (TypedDocumentNode + types)   seed.ts  │
│  generated/resolvers.ts   (typed resolver signatures) (fake data)│
│                                                                  │
│  /api/session  ID token → httpOnly cookie                        │
│  /api/vitals   Web Vitals beacons                                │
│  instrumentation.ts → Sentry server init (if DSN)                │
└──────────────────────────────────────────────────────────────────┘
```

Server pages run the same typed documents in-process with `graphql.execute`, so there's no HTTP hop during SSR. Client components send those documents to `/api/graphql` with `clientQuery`. Both helpers take a `TypedDocumentNode<TResult, TVariables>`, so variables and results are type-checked from end to end.

### Layout

```
src/
  app/
    claims/page.tsx            SSR list + status FilterBar
    claims/[id]/page.tsx       SSR detail
    denials/                   SSR page + client DenialBreakdown (refetch by payer)
    login/                     Firebase email sign-in
    api/graphql/route.ts       GraphQL Yoga endpoint
    api/session/route.ts       ID token → session cookie
    api/vitals/route.ts        Web Vitals collector
    error.tsx, global-error.tsx  error boundaries → Sentry
  components/ui/               shared Tailwind component library
  graphql/
    schema.ts                  SDL (codegen source)
    resolvers.ts               typed resolvers over seed data
    operations/*.graphql       queries used by the UI
    generated/                 GraphQL Code Generator output (committed)
    server.ts / client.ts      typed query helpers
  lib/auth/                    Firebase config, lazy client SDK, JWT verify
  lib/monitoring/sentry.ts     optional Sentry init/capture
  middleware.ts                auth gate
  instrumentation.ts           server-side Sentry init
```

## Running locally

Requires Node 22 or newer (GraphQL Code Generator uses `fs.glob`).

```bash
npm install
cp .env.example .env.local   # optional, see below
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build                # also runs codegen (prebuild)
npm start
```

Regenerate GraphQL types after changing `schema.ts` or any `.graphql` file:

```bash
npm run codegen
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | e.g. `your-project.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID. Also used to verify ID tokens (issuer/audience). |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app ID |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN. If unset, Sentry does nothing and its SDK isn't loaded. |
| `NEXT_PUBLIC_SENTRY_ENVIRONMENT` | Optional Sentry environment tag |

The `NEXT_PUBLIC_*` values are inlined at build time, so set them before `npm run build`.

**Auth setup:** in the Firebase console, enable *Authentication → Sign-in method → Email/Password* and add your billing users. Sign-up is intentionally not part of the app.

**Demo mode:** if `NEXT_PUBLIC_FIREBASE_API_KEY` or `NEXT_PUBLIC_FIREBASE_PROJECT_ID` is unset, auth gating is turned off so you can browse the app without a Firebase project. The Lighthouse CI job runs this way.

Sessions use the Firebase ID token, stored as an httpOnly cookie. Middleware checks it against Google's public keys with `jose`, so you don't need `firebase-admin` or a service account. The token lasts about an hour. After that, the login page uses the persisted Firebase user to mint a new one automatically.

## Monitoring

- **Web Vitals:** `src/components/Monitoring.tsx` uses `useReportWebVitals` to log each metric (`[web-vitals] {...}`) to the browser console. It also sends the metric to `/api/vitals`, which writes it as a JSON line in the server log.
- **Sentry:** the browser SDK loads lazily, only when a DSN is set. The server SDK starts in `instrumentation.ts`. Errors caught by the App Router error boundaries are reported.
- **Lighthouse CI:** `.github/workflows/ci.yml` runs codegen-drift, lint, and typecheck checks, then a production build, then `lhci autorun` against `/claims` (see `lighthouserc.json`). The job fails if the performance score drops below 90.

## Results

Lighthouse 13.6.0 run with `lhci collect`: 3 runs against the production build (`npm run build && npm start`) of `/claims`. Settings were Lighthouse defaults: mobile emulation with simulated throttling. Measured on 2026-11-29 on an Apple M5 MacBook with Chrome 158, in demo mode (no auth).

| Page | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/claims` (150 claims) | **100** (all 3 runs) | 100 | 96 | 100 | 0.9 s | 0.9 s | 0 ms | 0 |

The first-load JS for `/claims` is about 97 kB. Firebase and Sentry are loaded with dynamic imports, so they don't add to that.
