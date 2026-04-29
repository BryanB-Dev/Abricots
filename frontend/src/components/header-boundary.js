'use client';

import { usePathname } from 'next/navigation';

export default function HeaderBoundary({ children }) {
  const pathname = usePathname();
  const isAuthRoute = pathname.startsWith('/auth');
  const isProfileRoute = pathname.startsWith('/profile');

  if (isAuthRoute || isProfileRoute) {
    return null;
  }

  return children;
}
