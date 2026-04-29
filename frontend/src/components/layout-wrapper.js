'use client';

import { usePathname } from 'next/navigation';
import SiteHeader from '@/components/site-header';

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const isAuthRoute = pathname.startsWith('/auth');

  return (
    <div className="flex min-h-screen flex-col">
      {!isAuthRoute && <SiteHeader />}
      <main className="flex-1">{children}</main>
    </div>
  );
}
