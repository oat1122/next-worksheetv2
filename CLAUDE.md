# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this project is

Worksheet v2 (`next-worksheetv2`) — a Next.js 16 App Router app that **shares TNP's login** with the
legacy system (`E:\TNP-FormHelpers` Laravel/NestJS) and `E:\next-accountV2`. It talks **directly to the
same legacy MariaDB** via Drizzle and verifies the shared Laravel **Sanctum** token itself — it does
**not** call the Laravel API for auth.

**Current state: foundation only.** Tech stack, env, shared-auth layer, DB client, and the `users` +
`personal_access_tokens` schema exist (ported from `next-accountV2`). The worksheet domain (its own
tables, pages, and Server Actions) is **not built yet**.

## Commands (pnpm — `pnpm-lock.yaml`)

| Command              | Purpose                                                   |
| -------------------- | --------------------------------------------------------- |
| `pnpm dev`           | Dev server (http://localhost:3000)                        |
| `pnpm build`         | Production build                                          |
| `pnpm start`         | Production serve via custom express server (`server.ts`)  |
| `pnpm lint`          | ESLint (`eslint-config-next`)                             |
| `pnpm format`        | Prettier (with `prettier-plugin-tailwindcss`)             |
| `pnpm test`          | Vitest, run once                                          |
| `pnpm test:watch`    | Vitest watch                                              |
| `pnpm db:introspect` | Read schema FROM the live DB — **never `push`/`migrate`** |
| `pnpm db:studio`     | Drizzle Studio                                            |

Run a single test: `pnpm exec vitest run src/server/auth/verify-token.test.ts`. Tests live next to
source as `*.test.ts` and are node-environment (`vitest.config.ts`).

## Architecture rules (non-obvious, enforce these)

**Auth is a shared Sanctum token, verified locally.** No NextAuth. The `authToken` cookie is shared
across `.izasskobibe.com`; this app verifies it itself against `personal_access_tokens` (sha256 hash
compare) — see `src/server/auth/verify-token.ts` + `session.ts`. `verifySanctumToken` checks hash +
`tokenable_type` + expiry + **`abilities` (must include `*`, configurable via `SANCTUM_REQUIRED_ABILITY`)**
+ an optional **max-age policy** (`SANCTUM_MAX_TOKEN_AGE_DAYS`, off by default) + `user_is_enable &&
!user_is_deleted`, and logs rejection reasons throttled (never the token/hash). `src/proxy.ts` only
checks cookie _presence_ (Edge runtime, no `mysql2`); the real DB-backed check happens in Server
Components via `getCurrentUser()` and in mutations via `authedAction()`. **Dev bypass**
(`AUTH_DEV_BYPASS=1`) is fail-closed: it runs only when `NODE_ENV === 'development'`, the mock user is
**not** admin by default (`DEV_USER_ROLE`, default `sale`), and a production build/boot throws if the
flag is set. There is no login form here — `/login` redirects to the central `LOGIN_URL`.

**Authorize inside every mutation, never rely on `proxy.ts`/layout.** `proxy.ts` only checks cookie
_presence_ and layouts only gate _page renders_ — Server Actions/Route Handlers are POSTed straight to
their route and bypass the layout. So **wrap every mutation Server Action with `authedAction()`** from
`@/server/auth`: it runs `requireUser()` first and passes the `SessionUser` as the handler's first arg
(plus `requireRole(...)` when you pass roles). **The one deliberate exception is `logoutAction`:** it is
intentionally _not_ wrapped, because it only acts on the caller's own cookie/token and must still run
when the session is already expired/disabled. It revokes _only the current token_ (by hash), not every
token of the user. Every _other_ mutation must wrap.

**The DB is shared with Laravel — respect it.**

- **Never `drizzle-kit push` or `migrate`, and never alter the schema.** The schema is owned jointly by
  the Laravel and NestJS apps. `drizzle.config.ts` is for `introspect` only. Any new table/column must
  be authored as a **Laravel migration in the central project**
  `E:\TNP-FormHelpers\tnp-backend\database\migrations`; after it's applied, run `pnpm db:introspect`
  here to sync the Drizzle schema.
- Money columns are `decimal(15,2)`. The pool is configured `decimalNumbers: false`, so they come back
  as **strings** — never use float.
- The DB enforces **no foreign keys** — validate referential integrity in code.
- All datetimes are written as Thailand time (`+07:00` / `Asia/Bangkok`) to match Laravel; the pool
  is already set to this.

**Runtime is Node, never Edge.** `mysql2` requires Node — it is in `serverExternalPackages`
(`next.config.ts`). Server-only modules start with `import 'server-only';` (DB client, auth). Keep
DB/secret code out of client components — client that needs `logoutAction` imports it directly from
`@/server/auth/actions`, not the barrel.

## Conventions

- **Next.js 16.2.9 / React 19.2.4 / Zod 4.** Per `AGENTS.md`, read `node_modules/next/dist/docs/` before
  using a Next API.
- **Server Actions are the default for mutations; REST is the exception.** Reads in Server Components
  query Drizzle directly. After a mutation, call `revalidatePath()`/`revalidateTag()`. TanStack Query
  is only for interactive client-side cache/refetch — there is no global store.
- Path alias `@/*` → `src/*`. UI is shadcn (`components.json`, style `base-nova`, `@base-ui/react`) —
  scaffold with the shadcn CLI / `frontend-shadcn` skill rather than hand-writing primitives.
- Comments and UI copy are in Thai; match that when editing existing files.
- Validate input with Zod on both client and inside the Server Action (same schema).
