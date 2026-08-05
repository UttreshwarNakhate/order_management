# The Order Line — Food Delivery Order Management

A senior full-stack assessment deliverable: a production-shaped **frontend** for a food
delivery order management feature — menu browsing, cart, checkout, live order tracking,
and JWT-based authentication — built against a documented REST API contract and backed
by a realistic in-memory mock server for local development and demoing.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Design Direction](#design-direction)
- [Folder Structure](#folder-structure)
- [Architecture Overview](#architecture-overview)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Testing](#testing)
- [Build Instructions](#build-instructions)
- [API Contract (Mocked)](#api-contract-mocked)
- [Notable Deviations From the Brief](#notable-deviations-from-the-brief)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## Features

**Menu**
- Fetches and displays the food catalog (`GET /menu`) with image, name, description, price
- Loading skeletons, empty state, and error state with retry

**Cart**
- Add / increase / decrease / remove items, live subtotal + grand total
- Persisted to `localStorage` (Zustand `persist`), survives a reload
- Checkout disabled when empty

**Checkout**
- React Hook Form + Zod validation (required fields, trimmed whitespace, phone format)
- Inline field errors, API error banner, disabled/loading submit button

**Order Tracking**
- Polls `GET /orders/:id` on an interval until the order reaches a terminal state
- Signature **order ticket** UI: a torn-edge paper ticket with a vertical "punch rail"
  timeline (Order Received → Preparing → Out for Delivery → Delivered)
- The mock backend simulates real-time kitchen progression server-side

**Authentication (JWT, additional feature)**
- Login page, logout, protected/public route guards
- Access token kept in memory only; refresh token persisted for session survival
- Automatic 401 → refresh → retry on any API call, with single-flight refresh
  (concurrent 401s trigger exactly one refresh call, not one per request)
- Session bootstrap on app load (silent refresh + re-fetch current user)
- Role-ready `User` type for future RBAC

---

## Tech Stack

React 19 · Vite · TypeScript · React Router 7 · TanStack Query · Axios · Tailwind CSS v4
· hand-built shadcn-style components (Radix + CVA) · React Hook Form · Zod · Zustand ·
Lucide · Vitest · React Testing Library · MSW · ESLint · Prettier

---

## Design Direction

Rather than a generic dashboard look, the UI is built around a **kitchen ticket rail**
metaphor — real food-service operations track orders on physical printed tickets and
kitchen display screens with heat-lamp/flame/herb signal colors. That becomes the
structural language throughout:

- **Colors**: steel-countertop surfaces, ink-navy text, flame-orange for active states,
  heat-amber for "preparing," herb-green for "delivered"
- **Type**: Big Shoulders Display (condensed, signage-like) for headings, Inter for body
  copy, JetBrains Mono for order IDs and the status rail (a receipt-printer feel)
- **Signature element**: the Order Tracking ticket — an SVG torn-paper edge with a
  vertical punch-rail timeline, filled/pulsing/outline states per stage

---

## Folder Structure

```
src/
├── api/                 # Axios instance + interceptors, React Query client
├── components/
│   ├── ui/              # Hand-built shadcn-style primitives (Button, Card, Dialog…)
│   ├── common/          # Loader, EmptyState, ErrorState, PageHeader, Price
│   ├── layout/          # Navbar, Layout shell
│   ├── menu/ cart/ checkout/ order/   # Feature-specific presentational components
├── constants/           # Routes, API routes, query keys, storage keys, messages
├── features/
│   └── auth/            # Fully isolated auth module (see below)
├── hooks/                # useMenu, useCart, useCheckout, useOrderStatus
├── mocks/                # MSW mock backend (dev-only)
├── pages/                # Route-level page components
├── routes/               # AppRouter, ProtectedRoute, PublicRoute
├── schemas/              # Zod schemas
├── services/             # menu.service.ts, order.service.ts
├── store/                # Zustand cart store
├── tests/                # Vitest setup, shared render helpers, and all *.test.ts(x) files
│   ├── components/ pages/ routes/ schemas/ services/ store/ utils/   # one folder per src/ layer
│   └── features/auth/    # all auth tests flat in one folder (auth is a single small slice)
├── types/                # Domain types
└── utils/                # formatCurrency, cart calculations, phone validation, storage
```

The `auth` feature is isolated exactly per the brief:

```
src/features/auth/
├── components/    (reserved — none needed yet beyond pages)
├── hooks/         useAuth, useLogin, useLogout, useSessionBootstrap
├── pages/         LoginPage, ForgotPasswordPage
├── schemas/       login.schema.ts
├── services/      auth.service.ts
├── store/         auth.store.ts
├── types/         auth.types.ts
└── authBridge.ts  # the one file that wires the generic axios layer to this feature
```

---

## Architecture Overview

**Layered, one direction only:**

```
UI (pages/components) → Custom Hooks → Services → Axios API layer → Backend
```

Components never call Axios directly. Hooks own React Query / mutation wiring;
services own the HTTP contract; the Axios instance owns cross-cutting concerns
(auth headers, error normalization, refresh-and-retry).

**Auth is deliberately decoupled from the generic API layer.** `src/api/axios.ts` has
no import of anything auth-specific — it exposes a small seam (`registerAuthHandlers`)
that the auth feature calls once at startup (`initAuthBridge`, wired from
`RootBootstrap` in `AppRouter.tsx`, since it needs `useNavigate`). This means the API
layer stays reusable even if the auth strategy changes later, and the auth feature
stays genuinely isolated as the brief asks.

**Token storage is a deliberate security tradeoff, documented in code:**
- **Access token**: kept in memory only (Zustand state, never persisted). It's wiped
  on every reload — the credential with the highest blast radius if the page were ever
  compromised gets the shortest possible lifetime.
- **Refresh token**: persisted to `localStorage` so a reload doesn't force a fresh
  login. In a production system backed by a server that issues an **httpOnly cookie**
  for the refresh token, this persistence would be deleted outright — the browser
  would attach the cookie automatically via `withCredentials`, and no component code
  would need to change. That's the more secure production recommendation; the
  localStorage approach here is the pragmatic choice for a frontend-only mock with no
  real cookie-issuing backend.
- Access tokens in the mock expire after **15 seconds** on purpose — long enough for a
  demo click-through, short enough that the automatic refresh flow actually fires
  during normal use instead of sitting untested. A real backend would use ~15 minutes.

**Cart-clearing is intentionally *not* done inside the checkout mutation.** It's done
on the Order Tracking page instead, once the user has actually landed there. See
`useCheckout.ts` for the reasoning — this was a real bug caught during testing (details
in [Known Limitations](#known-limitations) and the inline comments), not a stylistic
choice.

**Order status "real-time" updates** are implemented as polling (`useOrderStatus`),
deliberately structured so swapping to WebSocket/SSE later means replacing the
internals of one hook — no consuming component would need to change.

---

## Installation

```bash
npm install
```

## Running the Project

```bash
npm run dev
```

Opens on `http://localhost:5173`. **No real backend is required** — a mock backend
(MSW) runs automatically in development, intercepting requests at the network level
against the exact contract documented below. Swap `VITE_API_BASE_URL` to point at a
real backend and set `VITE_ENABLE_MOCKS=false` to disable mocking once one exists.

**Demo login:** `demo@example.com` / `password123` (shown on the login screen too).

## Environment Variables

| Variable            | Default       | Description                                    |
|----------------------|----------------|--------------------------------------------------|
| `VITE_API_BASE_URL`  | `/api`        | Base URL for the backend API                      |
| `VITE_ENABLE_MOCKS`  | `true` in dev | Set to `false` to disable the MSW mock backend    |

## Scripts

| Script                             | Description                        |
|--------------------------------------|--------------------------------------|
| `npm run dev`                       | Start the Vite dev server            |
| `npm run build`                     | Type-check and build for production  |
| `npm run preview`                   | Preview the production build         |
| `npm run lint` / `npm run lint:fix` | ESLint (0 warnings tolerated)        |
| `npm run format` / `format:check`   | Prettier                              |
| `npm run typecheck`                 | `tsc -b --noEmit`                    |
| `npm test`                          | Run the Vitest suite once            |
| `npm run test:watch`                | Vitest in watch mode                 |
| `npm run test:coverage`             | Vitest with coverage                 |

## Testing

95 tests across 20 files: utilities, the Zustand cart/auth stores, Zod schemas, both
API services (against the mocked backend, covering CRUD + validation errors), the
Axios 401-refresh-retry interceptor (including single-flight behavior under concurrent
requests), route guards, and components (loading/empty/error states, form validation,
cart math, the order timeline).

**Test files live under `src/tests/`**, organized into feature-wise folders that mirror
the shape of `src/` (`tests/pages/`, `tests/components/menu/`, `tests/features/auth/`,
etc.) rather than being colocated next to the code they test. Each test imports the
module under test via the `@/` path alias (e.g. `@/pages/CartPage`). `src/tests/`
also holds the shared Vitest setup (`setup.ts`) and render helpers (`test-utils.tsx`).

## Build Instructions

```bash
npm run build
```

Type-checks the whole project, then produces an optimized build in `dist/`, with pages
code-split via `React.lazy`. `npm run preview` serves it locally.

## API Contract (Mocked)

| Method | Path            | Notes                                    |
|--------|-----------------|--------------------------------------------|
| GET    | `/menu`         | Returns the catalog                        |
| POST   | `/orders`       | Creates an order; 422 on invalid payload   |
| GET    | `/orders/:id`   | Returns one order; 404 if unknown          |
| POST   | `/auth/login`   | `{ email, password }` → `{ user, tokens }` |
| POST   | `/auth/refresh` | `{ refreshToken }` → rotated `{ tokens }`  |
| POST   | `/auth/logout`  | Invalidates the refresh token server-side  |
| GET    | `/auth/me`      | Bearer-authenticated → current user        |

---

## Notable Deviations From the Brief

- **shadcn/ui was hand-built rather than CLI-generated.** This sandbox blocks
  `ui.shadcn.com` (confirmed via a direct request returning `403`), so the shadcn CLI
  can't fetch from its registry. The components in `src/components/ui/` are written by
  hand in the exact pattern shadcn generates (Radix primitives + `class-variance-authority`
  + Tailwind) — same result, just typed instead of scaffolded.
- **No standalone `classNames()` utility** — `cn()` in `src/lib/utils.ts` (clsx +
  tailwind-merge) already does this job; adding a second wrapper would violate the
  brief's own DRY requirement.
- **`react-router-dom` has one open security advisory** (RSC-mode CSRF bypass). This
  app uses plain client-side routing (`createBrowserRouter`), never React Server
  Components mode, so the advisory doesn't apply here — pinning to an older version
  actually introduced *more* advisories, so latest was the safer choice.

## Known Limitations

- **MSW's mock backend state resets on a full page reload in this dev sandbox.**
  Confirmed via a control test: order data (unrelated to auth) resets on reload the
  same way auth tokens do, meaning this is a property of the mock's in-memory state
  living inside a Service Worker instance, not a bug in the session-restore logic
  itself. Against any real backend with persistent storage, the refresh-token-based
  session restore implemented here works correctly across reloads — this limitation is
  specific to local, service-worker-based mocking, not the app's architecture.
- The "Forgot Password" screen is a UI placeholder only, as the brief requests — no
  reset email is actually sent.

## Future Improvements

- Swap polling for WebSocket/SSE on order tracking (the hook is already structured for it)
- Role-based UI (the `User` type already carries `roles`)
- Optimistic cart/quantity updates
- E2E tests (Playwright) alongside the current unit/integration suite
- Real image upload/CDN instead of static catalog images
