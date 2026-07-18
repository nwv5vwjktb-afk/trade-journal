'use client';

import { Trade } from '@/lib/supabaseClient';
import { computeStats, fmtMoney } from '@/lib/stats';

export default function StatsCards({ trades }: { trades: Trade[] }) {
  const s = computeStats(trades);

  const cards = [
    { label: 'This Week P&L', value: fmtMoney(s.weekPnl), cls: s.weekPnl >= 0 ? 'text-win' : 'text-loss' },
    { label: 'Total P&L', value: fmtMoney(s.total), cls: s.total >= 0 ? 'text-win' : 'text-loss' },
    { label: 'Win Rate', value: s.count ? `${s.winRate.toFixed(1)}%` : '—', cls: '' },
    { label: 'Total Trades', value: String(s.count), cls: '' },
    {
      label: 'Avg Win / Loss',
      value: `${fmtMoney(s.avgWin)} / ${fmtMoney(s.avgLoss)}`,
      cls: '',
      small: true
    },
    {
      label: 'Profit Factor',
      value: s.profitFactor === Infinity ? '∞' : s.count ? s.profitFactor.toFixed(2) : '—',
      cls: ''
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {cards.map((c) => (
        <div key={c.label} className="bg-surface border border-border rounded-xl p-4">
          <div className="text-[11px] uppercase tracking-wide text-faint mb-2">{c.label}</div>
          <div className={`font-mono font-semibold ${c.small ? 'text-sm' : 'text-xl'} ${c.cls}`}>
            {c.value}
          </div>
        </div>
      ))}
    </div>
  );
}
