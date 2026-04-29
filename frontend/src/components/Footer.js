'use client';

import Image from 'next/image';

export default function Footer({
  className = '',
  ...props
}) {
  return (
    <footer className={`h-[68px] w-full bg-white px-[30px] ${className}`} {...props}>
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between">
        <Image src="/logo_black.svg" alt="Abricot" width={101} height={13} />
        <p className="text-[16px] leading-[19px] font-inter font-normal text-black">Abricot 2025</p>
      </div>
    </footer>
  );
}
