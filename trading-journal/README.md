# Trading Journal

A personal trading journal — dashboard (total P&L, win rate, equity curve), a TopStep-style
calendar of daily P&L, per-trade screenshot uploads, and a Forex Factory economic news calendar.
Black / light grey theme throughout.

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) → New project.
2. Once created, open **SQL Editor** and run everything in `supabase/schema.sql`.
   This creates the `trades` table, its RLS policies, and the private `trade-screenshots` storage bucket.
3. Go to **Project Settings → API** and copy:
   - `Project URL`
   - `anon public` key

## 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in the two values from step 1:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
```

## 3. Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000, click "Need an account? Sign up", create a login, confirm the
email Supabase sends you (check spam), then sign in.

## 4. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel: **New Project** → import the repo.
3. Add the same two environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   under **Settings → Environment Variables**.
4. Deploy. Same flow you used for the La Moda CRM / Aisleply.

## What's included

- **Dashboard** (`/`) — this week's P&L, total P&L, win rate, trade count, avg win/loss, profit
  factor, equity curve, and a filterable grid of trades with screenshots.
- **Calendar** (`/calendar`) — monthly grid, each day colored green/red by that day's P&L, click
  a day to see the trades logged on it — same idea as TopStep's daily P&L calendar.
- **Trades** (`/trades`) — full trade list with filters and search.
- **News** (`/news`) — Forex Factory economic calendar (today / this week / next week), filterable
  by impact (High/Medium/Low).
- **Auth** — email/password via Supabase Auth. Every trade is scoped to your user id via RLS —
  nobody else can see your data even if you deploy this for others later.
- **Storage** — screenshots go into a private Supabase Storage bucket, served via short-lived
  signed URLs (not public links).

## Notes on the news feed

The Forex Factory calendar has no official public API. The `/api/news` route uses the same
JSON feed their own embeddable widget pulls from (`nfs.faireconomy.media`). It's unofficial and
undocumented, so if Forex Factory ever changes its shape, update `FEED_BASE` in
`app/api/news/route.ts`. If it ever goes down for good, swapping in a paid provider like
TradingEconomics or FXStreet's API is a small change isolated to that one file.

## Extending it

- Setup-type tagging is already wired in (Liquidity Sweep, FVG, iFVG, SMT Divergence, etc.) —
  add a "win rate by setup" stat card whenever you want to slice your ICT backtest data that way.
- The `trades` table has a `setup_type` column already, so this needs no schema change.
