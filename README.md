# Worksheet v2 (`next-worksheetv2`)

Next.js 16 · TypeScript · Tailwind v4 · shadcn/ui (`base-nova`) · Drizzle ORM (MariaDB) ·
TanStack Query · Motion · shared **Laravel Sanctum** auth.

Foundation ported from `E:\next-accountV2` — same tech stack, same shared login. The worksheet domain
(tables/pages/actions) is not built yet.

## Getting started

```bash
cp .env.example .env.local   # แล้วเติมค่าจริง (DATABASE_URL ชี้ MariaDB ตัวเดิมของ TNP)
pnpm install
pnpm dev                     # http://localhost:3000
```

To develop UI without a real login/DB, set `AUTH_DEV_BYPASS=1` in `.env.local` (dev only — see
`CLAUDE.md`).

## Auth (shared)

Login is owned by the legacy system. This app has **no login form** — it verifies the shared `authToken`
cookie (`.izasskobibe.com`) itself against `personal_access_tokens` (sha256). See `src/server/auth/*`
and `CLAUDE.md` for the rules (`authedAction()` on every mutation, never `push`/`migrate` the shared DB).

## Commands

`pnpm dev` · `pnpm build` · `pnpm start` (express `server.ts`) · `pnpm lint` · `pnpm format` ·
`pnpm test` · `pnpm db:introspect` · `pnpm db:studio`
