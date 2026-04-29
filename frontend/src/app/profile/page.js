import Image from 'next/image';
import Link from 'next/link';
import { getBackendBaseUrl } from '@/lib/auth';
import ProfileAccountForm from '@/components/profile-account-form';
import { requireAuth } from '@/lib/session';

function DashboardIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="1.5" fill="#D3590B" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" fill="#D3590B" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" fill="#D3590B" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" fill="#D3590B" />
    </svg>
  );
}

function ProjectsIcon() {
  return (
    <svg width="29" height="23" viewBox="0 0 29 23" fill="none" aria-hidden="true">
      <path
        d="M1.5 4.6C1.5 3.22 2.62 2.1 4 2.1H11.8L13.9 4.2H25C26.38 4.2 27.5 5.32 27.5 6.7V18.5C27.5 19.88 26.38 21 25 21H4C2.62 21 1.5 19.88 1.5 18.5V4.6Z"
        fill="#D3590B"
      />
    </svg>
  );
}

function getInitials(name, email) {
  const safeName = (name || '').trim();

  if (safeName) {
    const parts = safeName.split(/\s+/).filter(Boolean);
    const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
    if (initials) {
      return initials;
    }
  }

  const safeEmail = (email || '').trim();
  return safeEmail.slice(0, 2).toUpperCase() || 'AD';
}

export default async function ProfilePage() {
  const token = await requireAuth();

  const response = await fetch(`${getBackendBaseUrl()}/auth/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });

  const payload = await response.json();
  const user = payload?.data?.user;
  const userInitials = getInitials(user?.name, user?.email);
  const displayName = user?.name || user?.email || '-';

  return (
    <section className="flex min-h-screen flex-col bg-[#F9FAFB]">
      <header className="h-[94px] w-full bg-white px-6 shadow-[0px_4px_12px_1px_rgba(0,0,0,0.02)] md:px-[100px]">
        <div className="mx-auto flex h-full w-full max-w-[1240px] items-center justify-between gap-6">
          <Link href="/" className="flex shrink-0 items-center">
            <Image src="/logo_primary.svg" alt="Abricot" width={147} height={19} priority />
          </Link>

          <nav className="hidden items-center gap-4 md:flex">
            <Link
              href="/dashboard"
              className="flex h-[78px] w-[248px] items-center justify-center gap-4 rounded-[10px] bg-white px-[62px] py-[27px]"
            >
              <DashboardIcon />
              <span className="text-[16px] leading-[19px] font-inter font-normal text-[#D3590B]">
                Tableau de bord
              </span>
            </Link>
            <Link
              href="/projects"
              className="flex h-[76px] w-[248px] items-center justify-center gap-4 rounded-[10px] bg-white px-[62px] py-[27px]"
            >
              <ProjectsIcon />
              <span className="text-[16px] leading-[19px] font-inter font-normal text-[#D3590B]">Projets</span>
            </Link>
          </nav>

          <div className="flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-full bg-[#D3590B] px-3 py-[21px]">
            <span className="text-center text-[14px] leading-[17px] font-inter font-normal uppercase tracking-[0.02em] text-white">
              {userInitials}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-[57px] mb-16 w-full max-w-[1215px] px-4 md:px-0">
        <div className="flex w-full flex-col gap-[41px] rounded-[10px] border border-[#E5E7EB] bg-white px-6 py-10 md:px-[59px]">
          <div className="flex w-full items-start gap-[41px]">
            <div className="flex flex-col gap-2">
              <h1 className="text-[18px] leading-[25px] font-manrope font-semibold text-[#1F1F1F]">Mon compte</h1>
              <p className="text-[16px] leading-[19px] font-inter font-normal text-[#6B7280]">{displayName}</p>
            </div>
          </div>

          <ProfileAccountForm user={user} />
        </div>
      </main>

      <footer className="mt-auto h-[68px] w-full bg-white px-[30px]">
        <div className="mx-auto flex h-full w-full max-w-[1380px] items-center justify-between">
          <Image src="/logo_black.svg" alt="Abricot" width={101} height={13} />
          <p className="text-[16px] leading-[19px] font-inter font-normal text-black">Abricot 2025</p>
        </div>
      </footer>
    </section>
  );
}