'use client';

export default function Avatar({
  initials = 'AD',
  size = 'md',
  variant = 'light',
  className = '',
  ...props
}) {
  const sizes = {
    sm: 'w-[27px] h-[27px] text-[10px]',
    md: 'w-[65px] h-[65px] text-[14px]',
    lg: 'w-[80px] h-[80px] text-[16px]',
  };

  const variants_styles = {
    light: 'bg-[#FFE8D9] text-[#0F0F0F]',
    default: 'bg-[#E5E7EB] text-[#0F0F0F]',
    dark: 'bg-[#D3590B] text-white',
  };

  return (
    <div
      className={`flex items-center justify-center rounded-full font-inter font-normal uppercase tracking-wider ${sizes[size]} ${variants_styles[variant]} ${className}`}
      {...props}
    >
      {initials}
    </div>
  );
}
