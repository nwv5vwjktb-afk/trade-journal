'use client';

import { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import NavBar from '@/components/NavBar';

type NewsEvent = {
  title: string;
  country: string;
  date: string;
  impact: string;
  forecast: string;
  previous: string;
  actual: string;
  url: string;
};

const IMPACT_STYLES: Record<string, string> = {
  High: 'bg-loss/10 text-loss border-loss/30',
  Medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
  Low: 'bg-surface2 text-dim border-border'
};

export default function NewsPage() {
  const [events, setEvents] = useState<NewsEvent[]>([]);
  const [range, setRange] = useState<'today' | 'thisweek' | 'nextweek'>('thisweek');
  const [impactFilter, setImpactFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`/api/news?range=${range}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setEvents(data.events || []);
      })
      .catch(() => setError('Could not load the news calendar.'))
      .finally(() => setLoading(false));
  }, [range]);

  const filtered = useMemo(
    () => (impactFilter ? events.filter((e) => e.impact === impactFilter) : events),
    [events, impactFilter]
  );

  const grouped = useMemo(() => {
    const map: Record<string, NewsEvent[]> = {};
    filtered.forEach((e) => {
      const day = e.date ? format(parseISO(e.date), 'EEEE, MMM d') : 'Unscheduled';
      if (!map[day]) map[day] = [];
      map[day].push(e);
    });
    return map;
  }, [filtered]);

  return (
    <>
      <NavBar />
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <h2 className="text-sm font-semibold text-dim uppercase tracking-wide">Economic Calendar</h2>
        <div className="flex gap-2">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as any)}
            className="bg-surface2 border border-border rounded-lg px-3 py-2 text-xs"
          >
            <option value="today">Today</option>
            <option value="thisweek">This week</option>
            <option value="nextweek">Next week</option>
          </select>
          <select
            value={impactFilter}
            onChange={(e) => setImpactFilter(e.target.value)}
            className="bg-surface2 border border-border rounded-lg px-3 py-2 text-xs"
          >
            <option value="">All impact</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {loading && <p className="text-faint text-sm">Loading calendar…</p>}
      {error && (
        <p className="text-loss text-sm bg-loss/5 border border-loss/20 rounded-lg p-3">
          {error} — the Forex Factory feed is unofficial and occasionally changes; check the API route if this persists.
        </p>
      )}

      {!loading &&
        !error &&
        Object.entries(grouped).map(([day, dayEvents]) => (
          <div key={day} className="mb-6">
            <h3 className="text-xs text-faint uppercase tracking-wide mb-2">{day}</h3>
            <div className="bg-surface border border-border rounded-xl divide-y divide-border overflow-hidden">
              {dayEvents.map((e, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className="text-faint text-xs w-16 shrink-0 font-mono">
                    {e.date ? format(parseISO(e.date), 'HH:mm') : '—'}
                  </span>
                  <span className="text-xs w-10 shrink-0 text-dim">{e.country}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded border shrink-0 font-semibold uppercase ${
                      IMPACT_STYLES[e.impact] || 'bg-surface2 text-dim border-border'
                    }`}
                  >
                    {e.impact || '—'}
                  </span>
                  <span className="flex-1">{e.title}</span>
                  <span className="text-xs text-faint hidden sm:block">
                    F: {e.forecast || '—'} · P: {e.previous || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}

      {!loading && !error && filtered.length === 0 && (
        <p className="text-faint text-sm">No events found for this range.</p>
      )}
    </>
  );
}
