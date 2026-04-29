'use client';

export default function Tag({
  label,
  variant = 'grey',
  className = '',
  ...props
}) {
  const variants = {
    green: 'bg-[#F1FFF7] text-[#27AE60]',
    red: 'bg-[#FFE0E0] text-[#EF4444]',
    orange: 'bg-[#FFF0D7] text-[#E08D00]',
    blue: 'bg-[#E0ECFF] text-[#3B82F6]',
    brand: 'bg-[#FFE8D9] text-[#D3590B]',
    grey: 'bg-[#E5E7EB] text-[#6B7280]',
  };

  return (
    <span
      className={`inline-flex items-center justify-center px-[16px] py-[4px] rounded-full text-[14px] leading-[17px] font-inter font-normal ${variants[variant]} ${className}`}
      {...props}
    >
      {label}
    </span>
  );
}
