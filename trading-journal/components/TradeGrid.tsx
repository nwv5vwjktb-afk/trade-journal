'use client';

import { useState } from 'react';
import { Trade } from '@/lib/supabaseClient';
import { fmtMoney } from '@/lib/stats';
import TradeImage from './TradeImage';

export default function TradeGrid({
  trades,
  onEdit,
  onDelete
}: {
  trades: Trade[];
  onEdit: (t: Trade) => void;
  onDelete: (id: string) => void;
}) {
  const [active, setActive] = useState<Trade | null>(null);

  if (!trades.length) {
    return (
      <div className="text-center py-16 border border-dashed border-border rounded-xl text-faint">
        No trades match these filters.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {trades.map((t) => (
          <div
            key={t.id}
            onClick={() => setActive(t)}
            className="bg-surface border border-border rounded-xl overflow-hidden cursor-pointer hover:border-[#444] hover:-translate-y-0.5 transition-all"
          >
            <TradeImage path={t.image_url} className="w-full h-28 object-cover border-b border-border" />
            <div className="p-3">
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-sm">{t.pair}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide ${
                    t.direction === 'Long' ? 'bg-win/10 text-win' : 'bg-loss/10 text-loss'
                  }`}
                >
                  {t.direction}
                </span>
              </div>
              <div className={`font-mono font-semibold text-sm ${Number(t.pnl) >= 0 ? 'text-win' : 'text-loss'}`}>
                {fmtMoney(Number(t.pnl))}
              </div>
              <div className="text-[11px] text-faint mt-0.5">{t.trade_date}</div>
            </div>
          </div>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-semibold">
                {active.pair} · {active.trade_date}
              </h3>
              <button onClick={() => setActive(null)} className="text-dim hover:text-text text-xl leading-none">
                ✕
              </button>
            </div>
            <TradeImage path={active.image_url} className="w-full rounded-lg mb-4 bg-surface2 max-h-80 object-contain" />
            <div className="flex justify-between items-center mb-3">
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide ${
                  active.direction === 'Long' ? 'bg-win/10 text-win' : 'bg-loss/10 text-loss'
                }`}
              >
                {active.direction}
              </span>
              <span className={`font-mono font-semibold ${Number(active.pnl) >= 0 ? 'text-win' : 'text-loss'}`}>
                {fmtMoney(Number(active.pnl))}
              </span>
            </div>
            {active.setup_type && (
              <div className="text-xs text-dim mb-2">
                Setup: <span className="text-text">{active.setup_type}</span>
              </div>
            )}
            <p className="text-sm text-dim leading-relaxed whitespace-pre-wrap mb-5">
              {active.notes || 'No notes added.'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  onEdit(active);
                  setActive(null);
                }}
                className="flex-1 border border-border rounded-lg py-2.5 text-sm hover:bg-surface2"
              >
                Edit
              </button>
              <button
                onClick={() => {
                  if (confirm('Delete this trade? This cannot be undone.')) {
                    onDelete(active.id);
                    setActive(null);
                  }
                }}
                className="flex-1 border border-[#3a1f1f] text-loss rounded-lg py-2.5 text-sm hover:bg-loss/10"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
