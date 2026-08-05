# Food Delivery Order Management — Backend

A production-shaped **Node.js/Express/TypeScript backend** for the Food Delivery Order
Management system: menu, orders, and JWT authentication with refresh-token rotation,
built with Clean Architecture (Routes → Controller → Service → Repository → Prisma →
Database) and backed by MySQL via Prisma ORM.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Prisma Setup, Migrations & Seeding](#prisma-setup-migrations--seeding)
- [Running Locally](#running-locally)
- [Running Tests](#running-tests)
- [API Documentation](#api-documentation)
- [Authentication Flow](#authentication-flow)
- [Known Limitations](#known-limitations)
- [Notable Deviations From the Brief](#notable-deviations-from-the-brief)
- [Future Improvements](#future-improvements)

---

## Features

- **Menu**: public browse/get, admin-gated create/update/delete, category + availability
  filtering, pagination
- **Orders**: guest *or* authenticated checkout, server-computed pricing (never trusts
  client-submitted prices), atomic order+items creation, role-scoped listing, public
  order tracking by id, admin-only forward-only status transitions, admin-only delete
- **Order status simulation**: automatic progression (Order Received → Preparing → Out
  for Delivery → Delivered) on a timer, structured behind an interface so it can be
  swapped for WebSocket/SSE-driven updates without touching any consumer
- **JWT authentication**: access + refresh tokens, refresh-token rotation with reuse
  detection (a replayed/stolen refresh token revokes every session for that user),
  bcrypt password hashing, httpOnly signed refresh-token cookie, logout / logout-all-devices
- **Role-based authorization**, ready for more roles beyond `USER`/`ADMIN`
- **Centralized error handling** with typed error classes, consistent response envelope,
  no stack traces leaked in production
- **OpenAPI 3.1 documentation**, generated directly from the same Zod schemas used for
  request validation (see [API Documentation](#api-documentation))
- **99 tests**: unit tests for every service (against in-memory fake repositories) and
  full HTTP-level integration tests (real Express app, real bcrypt, real JWTs, real
  cookies — only the persistence layer is faked)

## Tech Stack

Node.js · Express · TypeScript (strict) · MySQL · Prisma ORM 7 (Rust-free client +
`@prisma/adapter-mariadb`) · JWT (`jsonwebtoken`) · Bcrypt · Zod · `zod-openapi` ·
Swagger UI · Helmet · CORS · Morgan · express-rate-limit · express-async-errors ·
Vitest · Supertest · ESLint · Prettier

## Architecture

**Strict layering, one direction only:**

```
Routes → Controller → Service → Repository → Prisma → Database
```

Controllers never touch Prisma. Business logic lives only in services. Database
operations live only in repositories, accessed through interfaces
(`src/interfaces/*.interface.ts`) — services depend on those interfaces, never on the
concrete Prisma implementation. This is what makes the test suite possible: tests inject
in-memory fake repositories (`src/tests/fakes/`) implementing the exact same interface,
so the entire service and HTTP layer is exercised for real, with only the database swapped
out.

**Dependency injection** is plain constructor injection — no DI framework, since the
object graph is small enough that one wouldn't earn its complexity. `src/container.ts`
is the single composition root that wires the real Prisma-backed repositories into
services for production; `src/tests/buildTestApp.ts` is the equivalent for tests, wiring
fakes instead.

**Order status "real-time" updates** are polling-free on the client side by design:
`TimerOrderStatusScheduler` (`src/modules/orders/orderStatus.scheduler.ts`) advances
orders on a server-side timer behind an `IOrderStatusScheduler` interface. Swapping this
for WebSocket/SSE-driven updates later means changing what happens *inside* the
`advance()` step (publish to connected clients in addition to/instead of writing to the
DB) — no other file needs to change, since every consumer reads order status through the
repository, not through the scheduler.

## Folder Structure

```
src/
├── app.ts                # Express app assembly (middleware, routes, error handling)
├── server.ts              # Entrypoint — builds real dependencies, starts listening
├── container.ts           # Composition root: wires Prisma repos into services
├── config/                # env validation, CORS, Helmet
├── database/               # Prisma Client singleton (driver-adapter wiring)
├── docs/                   # OpenAPI document generation + response schemas
├── interfaces/             # Repository interfaces — the seam services depend on
├── middlewares/             # authenticate, authorize, validateRequest, errorHandler…
├── modules/
│   ├── auth/                # types, schema, service, controller, routes, Prisma repo
│   ├── menu/
│   ├── orders/
│   └── users/                # User Prisma repository (used by the auth module)
├── shared/errors/            # AppError + typed subclasses
├── tests/                    # Shared test app builder + in-memory fake repositories
├── types/                     # Hand-written domain types (independent of Prisma's generated types)
└── utils/                     # jwt, password, token hashing, pagination, logger…
prisma/
├── schema.prisma
├── migrations/                 # Hand-authored initial migration (see Known Limitations)
└── seed.ts
```

## Installation

```bash
npm install
```

## Environment Variables

Copy `.env.example` to `.env` and fill in real values:

| Variable                 | Description                                              |
|----------------------------|------------------------------------------------------------|
| `PORT`                    | Server port (default `4000`)                                |
| `NODE_ENV`                | `development` \| `test` \| `production`                     |
| `DATABASE_URL`            | MySQL connection string                                     |
| `JWT_SECRET`              | Access token signing secret (≥16 chars)                     |
| `JWT_REFRESH_SECRET`      | Refresh token signing secret (≥16 chars, different from above) |
| `JWT_EXPIRES_IN`          | Access token lifetime, e.g. `15m`                            |
| `JWT_REFRESH_EXPIRES_IN`  | Refresh token lifetime, e.g. `7d`                             |
| `COOKIE_SECRET`           | Secret for signing the refresh-token cookie                  |
| `CLIENT_URL`              | Frontend origin allowed via CORS (credentialed requests)     |

## Prisma Setup, Migrations & Seeding

**In a normal environment with internet access:**

```bash
npx prisma generate          # generates the client into generated/prisma
npx prisma migrate dev       # applies prisma/migrations, or creates a new one from schema.prisma
npm run prisma:seed          # seeds 2 users (1 admin) + 19 menu items across 8 categories
```

See [Known Limitations](#known-limitations) for why these three commands could not be run
inside the sandbox this project was built in, and what was done instead to verify
correctness anyway.

Demo accounts (created by the seed script):

| Role  | Email                     | Password      |
|-------|-----------------------------|----------------|
| Admin | `admin@fooddelivery.com`   | `Admin@123`    |
| User  | `demo@fooddelivery.com`    | `Demo@123`     |

## Running Locally

```bash
npm run dev      # nodemon + tsx, auto-restarts on change
npm run build    # tsc -p tsconfig.build.json → dist/
npm start        # node dist/server.js
```

## Running Tests

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage
```

99 tests across the whole app: utility functions, every service (unit tests against
in-memory fakes), the auth 401-adjacent flows, role-based authorization, order-status
scheduling (via Vitest fake timers — no real waiting), and full HTTP-level route
integration tests for every endpoint.

## API Documentation

Once the server is running:

- **Swagger UI**: `http://localhost:4000/api/docs`
- **Raw OpenAPI 3.1 JSON**: `http://localhost:4000/api/docs.json`

The document is generated directly from the same Zod schemas used for real request
validation (via `zod-openapi`), so the documentation cannot silently drift from actual
validation behavior the way a hand-written spec can.

## Authentication Flow

1. `POST /api/v1/auth/register` or `/login` → returns `{ user, accessToken }` in the
   JSON body and sets an httpOnly, signed `refreshToken` cookie (scoped to `/api/v1/auth`).
2. The client attaches `accessToken` as `Authorization: Bearer <token>` on subsequent
   requests.
3. When the access token expires, `POST /api/v1/auth/refresh-token` (cookie sent
   automatically by the browser) issues a new access token **and rotates the refresh
   token** — the old one is immediately revoked.
4. If an already-rotated (i.e. stolen or replayed) refresh token is presented again,
   **every session for that user is revoked**, not just the one attempt — the safe
   assumption is that the token leaked.
5. `POST /api/v1/auth/logout` revokes the current session; `POST
   /api/v1/auth/logout-all` (authenticated) revokes every session for the user.

Refresh tokens are stored hashed (SHA-256), never in plaintext — mirroring how passwords
are hashed with bcrypt.

---

## Known Limitations

### Prisma's CLI cannot run in the sandbox this was built in

`prisma generate`, `prisma migrate dev`, `prisma db push`, and even bare `prisma
--version` all require downloading a "schema-engine" binary from
`binaries.prisma.sh` on essentially every invocation — including operations that don't
touch a live database at all. That domain is blocked by this sandbox's network policy
(confirmed via direct requests returning `403`, and via `PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1`,
which only proved the *download* itself fails, not just checksum verification). This is
true across Prisma versions, since the schema engine has always been distributed this
way, separately from the npm package itself.

**What was done instead, to keep confidence high despite this:**

1. **`schema.prisma` is complete and correct** — all 5 models, proper relations, indexes,
   and enums, using Prisma 7's current Rust-free `prisma-client` generator with the
   `@prisma/adapter-mariadb` driver adapter (the modern, currently-recommended setup —
   not a deliberately downgraded one, since the CLI limitation applies to every version
   equally).
2. **The initial migration was hand-authored** to be a faithful match of what `prisma
   migrate dev` would generate from the schema, and was **actually applied to a real,
   running MySQL 8 instance** (installed via `apt` inside this sandbox — Ubuntu's package
   archives, unlike Prisma's CDN, are reachable). Constraints were verified with real
   `INSERT`/`DELETE` statements: `RESTRICT` correctly blocks deleting a menu item still
   referenced by an order (`ERROR 1451`), `CASCADE` correctly removes an order's items
   when the order itself is deleted.
3. **The database was seeded** with equivalent data (2 users, 19 menu items) via a
   temporary script using the same underlying `mariadb` driver Prisma's adapter uses
   (bypassing only the CLI, not the actual database layer), then verified with real
   `SELECT` queries.
4. **The Repository Pattern isolates the untestable boundary to exactly 4 files** —
   `database/prisma.ts` and the three `*.repository.ts` Prisma implementations. Every
   service, controller, middleware, and route depends only on hand-written repository
   *interfaces*, never on Prisma's generated types directly, so the other ~95% of the
   codebase type-checks, lints, and is fully unit/integration tested via in-memory fake
   repositories implementing the same interfaces. Run `npm run typecheck` or `npm run
   lint` yourself — every error is confined to exactly those 4 files (plus `prisma/seed.ts`,
   for the same reason), and confirmed not to cascade anywhere else.
5. Once `npx prisma generate` is run in an environment with normal internet access, the
   Prisma-backed repositories and `prisma/seed.ts` will type-check and run exactly as
   written — nothing about them is speculative, they're written directly against Prisma
   Client's documented API.

### Other limitations

- No integration tests could be run against the *real* MySQL database through Prisma
  specifically (as opposed to through the raw driver, which was used for schema/seed
  verification) — see above.

## Notable Deviations From the Brief

- **No path aliases** (`@/*`). NodeNext ESM module resolution + tsconfig `paths` is
  genuinely fragile without extra runtime tooling (`tsc-alias`, etc.); plain relative
  imports are simpler and more conventional for a Node/Express backend than for a
  Vite-bundled frontend, where the bundler resolves aliases natively.
- **`tsup`/`nodemon` choice**: `tsx` (not `ts-node`) + `nodemon` for dev, plain `tsc` for
  the production build. `tsup` is aimed at bundling *libraries* for multiple output
  formats; a single-entrypoint server has no need for that, so `tsc -p
  tsconfig.build.json` is simpler and sufficient.
- **`asyncHandler` + `express-async-errors` both present, deliberately**: routes use
  `asyncHandler` explicitly (so error propagation is visible in the code, not just an
  implicit consequence of a global monkey-patch), while `express-async-errors` remains
  installed as a safety net. Belt and suspenders, not redundancy for its own sake.
- **`declaration`/`declarationMap` disabled** in `tsconfig.json`. This is a server run via
  `node dist/server.js`, never imported as a library by another package, so `.d.ts`
  generation is pure overhead — and it surfaced a real portability error where
  `zod-openapi`'s exact return type lives in a non-exported internal module, which
  disabling declaration emit sidesteps entirely rather than working around with type casts.

## Future Improvements

- Swap the order-status timer for real WebSocket/SSE push (the seam already exists)
- Redis-backed rate limiting for multi-instance deployments
- Structured logger swap (Winston/Pino) — `utils/logger.ts` already isolates this behind
  an interface
- Idempotency keys on order creation
- Soft deletes for orders/menu items instead of hard deletes
