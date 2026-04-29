'use client';

export default function NavChip({
  label,
  icon,
  active = false,
  onClick,
  className = '',
  ...props
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-[14px] px-[16px] py-[14px] rounded-[8px] transition-colors ${
        active
          ? 'bg-[#FFE8D9] text-[#D3590B]'
          : 'bg-white text-[#D3590B] hover:bg-[#FFE8D9]'
      } ${className}`}
      {...props}
    >
      {icon && <span className="text-[16px]">{icon}</span>}
      <span className="text-[14px] leading-[17px] font-inter font-normal">
        {label}
      </span>
    </button>
  );
}
