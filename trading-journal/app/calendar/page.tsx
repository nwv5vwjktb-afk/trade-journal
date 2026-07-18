'use client';

import NavBar from '@/components/NavBar';
import CalendarView from '@/components/CalendarView';
import { useTrades } from '@/lib/useTrades';

export default function CalendarPage() {
  const { trades } = useTrades();

  return (
    <>
      <NavBar />
      <CalendarView trades={trades} />
    </>
  );
}
