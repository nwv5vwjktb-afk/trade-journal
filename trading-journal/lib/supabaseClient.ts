import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    'Missing Supabase env vars — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Trade = {
  id: string;
  user_id: string;
  trade_date: string; // YYYY-MM-DD
  pair: string;
  direction: 'Long' | 'Short';
  pnl: number;
  setup_type: string | null;
  notes: string | null;
  image_url: string | null;
  created_at: string;
};
