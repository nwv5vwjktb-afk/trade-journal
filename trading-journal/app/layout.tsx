import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import AuthGate from '@/components/AuthGate';

export const metadata: Metadata = {
  title: 'Trading Journal',
  description: 'Personal trading journal with photo trade logs, dashboard, calendar, and news.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AuthGate>
            <div className="min-h-screen px-6 py-6 md:px-8 md:py-8 max-w-6xl mx-auto">{children}</div>
          </AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
