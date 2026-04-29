'use client';

export default function Button({
  children,
  variant = 'primary',
  disabled = false,
  onClick,
  className = '',
  type = 'button',
  ...props
}) {
  const baseClasses = 'px-[74px] py-[13px] rounded-[10px] font-inter font-normal text-[16px] leading-[19px] flex items-center justify-center gap-[10px] transition-colors';

  const variants = {
    primary: `${disabled ? 'bg-[#E5E7EB] text-[#9CA3AF]' : 'bg-[#1F1F1F] text-white hover:bg-[#0F0F0F]'}`,
    focus: 'bg-[#0F0F0F] text-white',
    outline: 'bg-white text-[#D3590B] border-[1px] border-[#D3590B] hover:bg-[#FFE8D9]',
    secondary: 'bg-[#E5E7EB] text-[#9CA3AF]',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
