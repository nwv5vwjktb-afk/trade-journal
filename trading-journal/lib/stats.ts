import { Trade } from './supabaseClient';
import { startOfWeek, isAfter, isEqual, parseISO } from 'date-fns';

export function fmtMoney(n: number) {
  const sign = n < 0 ? '-' : '+';
  return `${sign}$${Math.abs(n).toFixed(2)}`;
}

export function computeStats(trades: Trade[]) {
  const total = trades.reduce((s, t) => s + Number(t.pnl), 0);
  const wins = trades.filter((t) => Number(t.pnl) > 0);
  const losses = trades.filter((t) => Number(t.pnl) < 0);
  const winRate = trades.length ? (wins.length / trades.length) * 100 : 0;
  const avgWin = wins.length ? wins.reduce((s, t) => s + Number(t.pnl), 0) / wins.length : 0;
  const avgLoss = losses.length ? losses.reduce((s, t) => s + Number(t.pnl), 0) / losses.length : 0;
  const grossWin = wins.reduce((s, t) => s + Number(t.pnl), 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + Number(t.pnl), 0));
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : 0;

  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekTrades = trades.filter((t) => {
    const d = parseISO(t.trade_date);
    return isAfter(d, monday) || isEqual(d, monday);
  });
  const weekPnl = weekTrades.reduce((s, t) => s + Number(t.pnl), 0);

  return {
    total,
    winRate,
    avgWin,
    avgLoss,
    profitFactor,
    weekPnl,
    count: trades.length,
    wins: wins.length,
    losses: losses.length
  };
}

export function groupByDay(trades: Trade[]) {
  const map: Record<string, Trade[]> = {};
  trades.forEach((t) => {
    if (!map[t.trade_date]) map[t.trade_date] = [];
    map[t.trade_date].push(t);
  });
  return map;
}
