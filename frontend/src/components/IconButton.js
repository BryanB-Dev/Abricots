'use client';

export default function IconButton({
  variant = 'back',
  onClick,
  disabled = false,
  focused = false,
  className = '',
  icon,
  ...props
}) {
  const baseClasses = 'w-[57px] h-[57px] rounded-[10px] flex items-center justify-center transition-colors';

  const variants = {
    back: focused
      ? 'bg-white border-[1px] border-[#D3590B]'
      : 'bg-white border-[1px] border-[#E5E7EB]',
    'see-more': focused
      ? 'bg-white border-[1px] border-[#D3590B]'
      : 'bg-white border-[1px] border-[#E5E7EB]',
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {icon || (variant === 'back' ? '←' : '⋯')}
    </button>
  );
}
