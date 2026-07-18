'use client';

import { Trade } from '@/lib/supabaseClient';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function EquityChart({ trades }: { trades: Trade[] }) {
  const sorted = [...trades].sort(
    (a, b) => new Date(a.trade_date).getTime() - new Date(b.trade_date).getTime()
  );
  let running = 0;
  const data = sorted.map((t) => {
    running += Number(t.pnl);
    return { date: t.trade_date, equity: Number(running.toFixed(2)) };
  });

  return (
    <div className="bg-surface border border-border rounded-xl p-5 mb-6">
      <h2 className="text-xs uppercase tracking-wide text-dim mb-4 font-medium">Equity Curve</h2>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data.length ? data : [{ date: '', equity: 0 }]}>
          <CartesianGrid stroke="#1e1e1e" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: '#6b6b6b', fontSize: 10 }} axisLine={{ stroke: '#2b2b2b' }} />
          <YAxis
            tick={{ fill: '#6b6b6b', fontSize: 10 }}
            axisLine={{ stroke: '#2b2b2b' }}
            tickFormatter={(v) => `$${v}`}
          />
          <Tooltip
            contentStyle={{ background: '#1e1e1e', border: '1px solid #2b2b2b', borderRadius: 8 }}
            labelStyle={{ color: '#9a9a9a', fontSize: 11 }}
            itemStyle={{ color: '#f0f0f0', fontSize: 12 }}
            formatter={(v: number) => [`$${v}`, 'Equity']}
          />
          <Line type="monotone" dataKey="equity" stroke="#f0f0f0" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
