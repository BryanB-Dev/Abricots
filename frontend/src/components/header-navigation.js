'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

function DashboardIcon({ active }) {
  const fill = active ? '#FFFFFF' : '#D3590B';

  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="1.5" fill={fill} />
      <rect x="13" y="3" width="8" height="5" rx="1.5" fill={fill} />
      <rect x="13" y="10" width="8" height="11" rx="1.5" fill={fill} />
      <rect x="3" y="13" width="8" height="8" rx="1.5" fill={fill} />
    </svg>
  );
}

function ProjectsIcon({ active }) {
  const fill = active ? '#FFFFFF' : '#D3590B';

  return (
    <svg width="29" height="23" viewBox="0 0 29 23" fill="none" aria-hidden="true">
      <path
        d="M1.5 4.6C1.5 3.22 2.62 2.1 4 2.1H11.8L13.9 4.2H25C26.38 4.2 27.5 5.32 27.5 6.7V18.5C27.5 19.88 26.38 21 25 21H4C2.62 21 1.5 19.88 1.5 18.5V4.6Z"
        fill={fill}
      />
    </svg>
  );
}

function getInitials(value) {
  const safeValue = (value || '').trim();
  if (!safeValue) {
    return 'AD';
  }

  const initials = safeValue
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return initials || 'AD';
}

const navigationItems = [
  { href: '/dashboard', label: 'Tableau de bord' },
  { href: '/projects', label: 'Projets' },
];

export default function HeaderNavigation({ token, userName }) {
  const pathname = usePathname();
  const initials = getInitials(userName);

  return (
    <div className="flex w-full items-center">
      <nav className="flex flex-1 items-center justify-center gap-4">
        {navigationItems.map((item) => {
          const active =
            item.href === '/projects'
              ? pathname === '/projects' || pathname.startsWith('/projects/')
              : pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex h-[78px] w-[248px] items-center justify-center gap-4 rounded-[10px] px-[62px] py-[27px] transition-colors ${
                active ? 'bg-[#0F0F0F]' : 'bg-white'
              }`}
            >
              {item.href === '/dashboard' ? <DashboardIcon active={active} /> : <ProjectsIcon active={active} />}
              <span
                className={`text-[16px] leading-[19px] font-inter font-normal ${
                  active ? 'text-white' : 'text-[#D3590B]'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/profile"
        aria-label="Mon profil"
        className={`ml-6 flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-full px-3 py-[21px] ${
          pathname === '/dashboard' ? 'bg-[#FFE8D9]' : 'bg-[#D3590B]'
        }`}
      >
        <span
          className={`text-center text-[14px] leading-[17px] font-inter font-normal uppercase tracking-[0.02em] ${
            pathname === '/dashboard' ? 'text-[#0F0F0F]' : 'text-white'
          }`}
        >
          {initials}
        </span>
      </Link>
    </div>
  );
}
