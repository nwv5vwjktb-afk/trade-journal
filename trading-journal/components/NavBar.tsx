'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/calendar', label: 'Calendar' },
  { href: '/trades', label: 'Trades' },
  { href: '/news', label: 'News' }
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 bg-text rounded-sm" />
        <h1 className="text-lg font-semibold tracking-tight">Trading Journal</h1>
      </div>
      <nav className="flex items-center gap-1 bg-surface border border-border rounded-lg p-1">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              pathname === l.href ? 'bg-surface2 text-text' : 'text-dim hover:text-text'
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <button
        onClick={() => supabase.auth.signOut()}
        className="text-xs text-faint hover:text-dim border border-border rounded-lg px-3 py-2"
      >
        Sign out
      </button>
    </div>
  );
}
