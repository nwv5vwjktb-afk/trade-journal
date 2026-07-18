'use client';

import { useMemo, useState } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths
} from 'date-fns';
import { Trade } from '@/lib/supabaseClient';
import { fmtMoney } from '@/lib/stats';

export default function CalendarView({ trades }: { trades: Trade[] }) {
  const [cursor, setCursor] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const byDay = useMemo(() => {
    const map: Record<string, Trade[]> = {};
    trades.forEach((t) => {
      if (!map[t.trade_date]) map[t.trade_date] = [];
      map[t.trade_date].push(t);
    });
    return map;
  }, [trades]);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const monthTotal = useMemo(() => {
    return days.reduce((sum, d) => {
      const key = format(d, 'yyyy-MM-dd');
      if (!isSameMonth(d, cursor)) return sum;
      const dayTrades = byDay[key] || [];
      return sum + dayTrades.reduce((s, t) => s + Number(t.pnl), 0);
    }, 0);
  }, [days, byDay, cursor]);

  const selectedTrades = selectedDay ? byDay[selectedDay] || [] : [];

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => setCursor((c) => subMonths(c, 1))}
          className="text-dim hover:text-text px-2 py-1 text-sm"
        >
          ← Prev
        </button>
        <div className="text-center">
          <h2 className="text-sm font-semibold">{format(cursor, 'MMMM yyyy')}</h2>
          <span className={`text-xs font-mono ${monthTotal >= 0 ? 'text-win' : 'text-loss'}`}>
            {fmtMoney(monthTotal)} this month
          </span>
        </div>
        <button
          onClick={() => setCursor((c) => addMonths(c, 1))}
          className="text-dim hover:text-text px-2 py-1 text-sm"
        >
          Next →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-[11px] text-faint uppercase tracking-wide text-center">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((d) => {
          const key = format(d, 'yyyy-MM-dd');
          const dayTrades = byDay[key] || [];
          const pnl = dayTrades.reduce((s, t) => s + Number(t.pnl), 0);
          const inMonth = isSameMonth(d, cursor);
          const hasTrades = dayTrades.length > 0;

          return (
            <button
              key={key}
              onClick={() => hasTrades && setSelectedDay(key)}
              disabled={!hasTrades}
              className={`aspect-square rounded-lg border p-1.5 flex flex-col items-start justify-between text-left transition-colors ${
                !inMonth
                  ? 'border-transparent opacity-30'
                  : hasTrades
                  ? pnl >= 0
                    ? 'border-win/30 bg-win/10 hover:bg-win/15 cursor-pointer'
                    : 'border-loss/30 bg-loss/10 hover:bg-loss/15 cursor-pointer'
                  : 'border-border bg-surface2'
              } ${isToday(d) ? 'ring-1 ring-text/40' : ''}`}
            >
              <span className="text-[11px] text-faint">{format(d, 'd')}</span>
              {hasTrades && (
                <div>
                  <div className={`text-[11px] font-mono font-semibold ${pnl >= 0 ? 'text-win' : 'text-loss'}`}>
                    {fmtMoney(pnl)}
                  </div>
                  <div className="text-[9px] text-faint">
                    {dayTrades.length} trade{dayTrades.length > 1 ? 's' : ''}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-md max-h-[80vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-semibold">{selectedDay}</h3>
              <button onClick={() => setSelectedDay(null)} className="text-dim hover:text-text text-xl leading-none">
                ✕
              </button>
            </div>
            <div className="space-y-2">
              {selectedTrades.map((t) => (
                <div
                  key={t.id}
                  className="flex justify-between items-center bg-surface2 border border-border rounded-lg px-3 py-2.5"
                >
                  <div>
                    <div className="text-sm font-semibold">{t.pair}</div>
                    <div className="text-[11px] text-faint">{t.direction}</div>
                  </div>
                  <div className={`font-mono text-sm font-semibold ${Number(t.pnl) >= 0 ? 'text-win' : 'text-loss'}`}>
                    {fmtMoney(Number(t.pnl))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
