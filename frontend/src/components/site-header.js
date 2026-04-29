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
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-6 px-6 md:px-[100px]">
        <Link href="/dashboard" className="flex items-center">
          <Image src="/logo_primary.svg" alt="Abricot" width={147} height={19} priority />
        </Link>
        <HeaderNavigation userName={userName} />
      </div>
    </header>
  );
}
