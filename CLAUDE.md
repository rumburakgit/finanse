# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # start dev server at localhost:3000
npm run build    # production build
npm run start    # serve production build
npx drizzle-kit generate   # generate migrations after schema changes
npx drizzle-kit migrate    # apply pending migrations to sqlite.db
npx drizzle-kit studio     # open Drizzle Studio to browse the DB
```

No test suite is configured.

## Environment

Requires `ALPHAVANTAGE_API_KEY` in `.env.local` for stock price fetching. Without it, adding or refreshing stock positions will throw.

## Architecture

This is a **Next.js 16 App Router** app (not Pages Router). All data access goes through **Next.js Server Actions** (`lib/actions.ts`) — there are no API routes. Server Actions call Drizzle ORM which queries a local **SQLite file** (`sqlite.db` at the project root) via `better-sqlite3` (synchronous driver).

The `@/` path alias resolves to the project root.

**Data flow:**
- Pages (`app/**/page.tsx`) are async Server Components that call actions directly and pass results to Client Components. Every page exports `export const dynamic = 'force-dynamic'` — add this to any new page.
- Client Components (`'use client'`) call Server Actions for mutations (add/update/delete) and use `toast` (Sonner) for feedback.
- `revalidatePath` is called in every mutating action to invalidate both `/` and the relevant sub-route.

**Money representation:** all monetary values are stored as **integer cents (PLN)** in the DB. All actions divide by 100 on read; always use `Math.round(value * 100)` on write. Exception: `stocks.shares` is a `real` float (not cents) — only `stocks.lastPrice` is integer cents.

**Net worth cash** is calculated by summing *all* transactions ever (income minus expense), not filtered by month.

**Transaction categories** are a hardcoded list in `components/transaction-form.tsx` (`CATEGORIES` const) — not stored in the DB or schema.

**Pages:**
- `/` — Dashboard: net worth summary, monthly income/expense/net, spending by category chart, recurring expenses
- `/ledger` — Transaction log with add/edit/delete, month filter
- `/portfolio` — Stock holdings table with add/delete, price refresh

**Key files:**
- `db/schema.ts` — two tables: `transactions` and `stocks`
- `lib/actions.ts` — all Server Actions (transactions CRUD + stock management + net worth calc)
- `lib/stock-api.ts` — Alpha Vantage `GLOBAL_QUOTE` fetch, returns integer cents
- `components/ui/` — shadcn/ui primitives (don't edit directly)

## UI

Styling uses **Tailwind CSS v4** with **shadcn/ui** components. Add new shadcn components via `npx shadcn add <component>`. Charts use **Recharts**. Dark mode is provided by `next-themes` via `ThemeProvider` in `app/layout.tsx`.
