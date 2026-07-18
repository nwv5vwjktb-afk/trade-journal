import { NextRequest, NextResponse } from 'next/server';

// Forex Factory publishes a public JSON feed used by their embeddable calendar widget.
// This is unofficial and undocumented — if it ever moves or changes shape, update FEED_BASE below.
// Available ranges: 'today', 'thisweek', 'nextweek'.
const FEED_BASE = 'https://nfs.faireconomy.media/ff_calendar';

export async function GET(req: NextRequest) {
  const range = req.nextUrl.searchParams.get('range') || 'thisweek';
  const allowed = ['today', 'thisweek', 'nextweek'];
  const safeRange = allowed.includes(range) ? range : 'thisweek';

  try {
    const res = await fetch(`${FEED_BASE}_${safeRange}.json`, {
      next: { revalidate: 900 } // cache 15 min
    });
    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch calendar feed' }, { status: 502 });
    }
    const data = await res.json();

    // Normalize shape defensively since this is an unofficial feed.
    const events = Array.isArray(data)
      ? data.map((e: any) => ({
          title: e.title ?? '',
          country: e.country ?? '',
          date: e.date ?? '',
          impact: e.impact ?? '',
          forecast: e.forecast ?? '',
          previous: e.previous ?? '',
          actual: e.actual ?? '',
          url: e.url ?? ''
        }))
      : [];

    return NextResponse.json({ events });
  } catch (err) {
    return NextResponse.json({ error: 'Could not reach calendar feed' }, { status: 502 });
  }
}
