import Link from "next/link";
import Image from "next/image";
import { getBackendBaseUrl } from "@/lib/auth";
import { getAuthToken } from "@/lib/session";
import HeaderNavigation from "@/components/header-navigation";

export default async function SiteHeader() {
  const token = await getAuthToken();
  let userName = '';

  if (token) {
    try {
      const response = await fetch(`${getBackendBaseUrl()}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      if (response.ok) {
        const payload = await response.json();
        userName = payload?.data?.user?.name || payload?.data?.user?.email || '';
      }
    } catch {
      userName = '';
    }
  }

  return (
    <header className="h-[94px] w-full bg-white shadow-[0px_4px_12px_1px_rgba(0,0,0,0.02)]">
      <div className="mx-auto grid h-full w-full max-w-[1440px] grid-cols-[auto_1fr_auto] items-center gap-6 px-6 md:px-[100px]">
        <Link href="/dashboard" className="flex items-center">
          <Image src="/logo_primary.svg" alt="Abricot" width={147} height={19} priority />
        </Link>
        <div className="flex justify-center">
          <HeaderNavigation userName={userName} />
        </div>
        <div aria-hidden="true" />
      </div>
    </header>
  );
}
