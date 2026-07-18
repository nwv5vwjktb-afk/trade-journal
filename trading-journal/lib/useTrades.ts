'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase, Trade } from './supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export function useTrades() {
  const { session } = useAuth();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!session?.user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .eq('user_id', session.user.id)
      .order('trade_date', { ascending: false });
    if (!error && data) setTrades(data as Trade[]);
    setLoading(false);
  }, [session]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function addTrade(input: {
    trade_date: string;
    pair: string;
    direction: 'Long' | 'Short';
    pnl: number;
    setup_type?: string;
    notes?: string;
    imageFile?: File | null;
  }) {
    if (!session?.user) return;
    let image_url: string | null = null;

    if (input.imageFile) {
      const ext = input.imageFile.name.split('.').pop();
      const path = `${session.user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('trade-screenshots')
        .upload(path, input.imageFile, { upsert: false });
      if (!uploadError) image_url = path;
    }

    const { error } = await supabase.from('trades').insert({
      user_id: session.user.id,
      trade_date: input.trade_date,
      pair: input.pair,
      direction: input.direction,
      pnl: input.pnl,
      setup_type: input.setup_type || null,
      notes: input.notes || null,
      image_url
    });
    if (!error) await refresh();
    return error;
  }

  async function updateTrade(
    id: string,
    input: Partial<{
      trade_date: string;
      pair: string;
      direction: 'Long' | 'Short';
      pnl: number;
      setup_type: string;
      notes: string;
      imageFile: File | null;
    }>
  ) {
    if (!session?.user) return;
    const patch: Record<string, unknown> = { ...input };
    delete patch.imageFile;

    if (input.imageFile) {
      const ext = input.imageFile.name.split('.').pop();
      const path = `${session.user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('trade-screenshots')
        .upload(path, input.imageFile, { upsert: false });
      if (!uploadError) patch.image_url = path;
    }

    const { error } = await supabase.from('trades').update(patch).eq('id', id);
    if (!error) await refresh();
    return error;
  }

  async function deleteTrade(id: string) {
    const { error } = await supabase.from('trades').delete().eq('id', id);
    if (!error) await refresh();
    return error;
  }

  return { trades, loading, refresh, addTrade, updateTrade, deleteTrade };
}

// Resolves a stored storage path into a signed, viewable URL (bucket is private).
export async function getSignedImageUrl(path: string | null) {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from('trade-screenshots')
    .createSignedUrl(path, 60 * 60); // 1 hour
  if (error) return null;
  return data.signedUrl;
}
