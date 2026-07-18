'use client';

import { useMemo, useState } from 'react';
import NavBar from '@/components/NavBar';
import StatsCards from '@/components/StatsCards';
import EquityChart from '@/components/EquityChart';
import TradeGrid from '@/components/TradeGrid';
import TradeFormModal, { TradeFormValues } from '@/components/TradeFormModal';
import { useTrades } from '@/lib/useTrades';
import { Trade } from '@/lib/supabaseClient';

export default function DashboardPage() {
  const { trades, loading, addTrade, updateTrade, deleteTrade } = useTrades();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);

  const [pairFilter, setPairFilter] = useState('');
  const [dirFilter, setDirFilter] = useState('');
  const [resultFilter, setResultFilter] = useState('');
  const [search, setSearch] = useState('');

  const pairs = useMemo(() => [...new Set(trades.map((t) => t.pair))].sort(), [trades]);

  const filtered = useMemo(() => {
    return trades.filter((t) => {
      if (pairFilter && t.pair !== pairFilter) return false;
      if (dirFilter && t.direction !== dirFilter) return false;
      if (resultFilter === 'win' && !(Number(t.pnl) > 0)) return false;
      if (resultFilter === 'loss' && !(Number(t.pnl) < 0)) return false;
      if (search && !(t.notes || '').toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [trades, pairFilter, dirFilter, resultFilter, search]);

  async function handleSave(values: TradeFormValues) {
    const payload = {
      trade_date: values.trade_date,
      pair: values.pair.trim(),
      direction: values.direction,
      pnl: parseFloat(values.pnl),
      setup_type: values.setup_type,
      notes: values.notes,
      imageFile: values.imageFile
    };
    if (editingTrade) {
      await updateTrade(editingTrade.id, payload);
    } else {
      await addTrade(payload);
    }
    setModalOpen(false);
    setEditingTrade(null);
  }

  return (
    <>
      <NavBar />

      <div className="flex justify-between items-center mb-5">
        <span className="text-xs text-faint">
          {loading ? 'Loading…' : `${trades.length} trade${trades.length === 1 ? '' : 's'} logged`}
        </span>
        <button
          onClick={() => {
            setEditingTrade(null);
            setModalOpen(true);
          }}
          className="bg-text text-bg font-semibold rounded-lg px-4 py-2 text-sm hover:opacity-85"
        >
          + Add Trade
        </button>
      </div>

      <StatsCards trades={trades} />
      <EquityChart trades={trades} />

      <div className="flex flex-wrap gap-2 justify-between items-center mb-4">
        <div className="flex flex-wrap gap-2">
          <select
            value={pairFilter}
            onChange={(e) => setPairFilter(e.target.value)}
            className="bg-surface2 border border-border rounded-lg px-3 py-2 text-xs"
          >
            <option value="">All pairs</option>
            {pairs.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={dirFilter}
            onChange={(e) => setDirFilter(e.target.value)}
            className="bg-surface2 border border-border rounded-lg px-3 py-2 text-xs"
          >
            <option value="">All directions</option>
            <option value="Long">Long</option>
            <option value="Short">Short</option>
          </select>
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="bg-surface2 border border-border rounded-lg px-3 py-2 text-xs"
          >
            <option value="">All results</option>
            <option value="win">Wins</option>
            <option value="loss">Losses</option>
          </select>
        </div>
        <input
          type="text"
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-surface2 border border-border rounded-lg px-3 py-2 text-xs w-48"
        />
      </div>

      <TradeGrid
        trades={filtered}
        onEdit={(t) => {
          setEditingTrade(t);
          setModalOpen(true);
        }}
        onDelete={deleteTrade}
      />

      <TradeFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTrade(null);
        }}
        onSave={handleSave}
        editingTrade={editingTrade}
      />
    </>
  );
}
