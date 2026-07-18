-- ============================================================
-- Trading Journal — Supabase schema
-- Run this in Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Trades table
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trade_date date not null,
  pair text not null,
  direction text not null check (direction in ('Long', 'Short')),
  pnl numeric not null,
  setup_type text,
  notes text,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists trades_user_date_idx on public.trades (user_id, trade_date);

-- 2. Row Level Security — each user only sees their own trades
alter table public.trades enable row level security;

create policy "Users can view their own trades"
  on public.trades for select
  using (auth.uid() = user_id);

create policy "Users can insert their own trades"
  on public.trades for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own trades"
  on public.trades for update
  using (auth.uid() = user_id);

create policy "Users can delete their own trades"
  on public.trades for delete
  using (auth.uid() = user_id);

-- 3. Storage bucket for trade screenshots
-- Run this part, or create the bucket manually in Dashboard > Storage:
--   Name: trade-screenshots
--   Public: OFF (private, served via signed URLs)
insert into storage.buckets (id, name, public)
values ('trade-screenshots', 'trade-screenshots', false)
on conflict (id) do nothing;

-- Storage RLS: users can only read/write files inside a folder named after their own user id
create policy "Users can upload their own trade screenshots"
  on storage.objects for insert
  with check (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can view their own trade screenshots"
  on storage.objects for select
  using (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own trade screenshots"
  on storage.objects for delete
  using (
    bucket_id = 'trade-screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
