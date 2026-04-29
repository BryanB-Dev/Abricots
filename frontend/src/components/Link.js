'use client';

import Link from 'next/link';

export default function StyledLink({
  href,
  children,
  variant = 'default',
  disabled = false,
  className = '',
  ...props
}) {
  const variants = {
    default: 'text-[#D3590B] underline hover:text-[#B84508]',
    focus: 'text-[#0F0F0F] underline',
    disabled: 'text-[#9CA3AF] underline pointer-events-none',
  };

  const classes = `text-[14px] leading-[17px] font-inter font-normal ${variants[variant]} transition-colors ${className}`;

  if (disabled) {
    return <span className={classes}>{children}</span>;
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
