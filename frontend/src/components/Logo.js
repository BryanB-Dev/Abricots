'use client';

export default function Logo({
  variant = 'orange',
  size = 'md',
  className = '',
  ...props
}) {
  const sizes = {
    sm: 'text-[18px] font-bold',
    md: 'text-[24px] font-bold',
    lg: 'text-[32px] font-bold',
  };

  const variants_styles = {
    orange: 'text-[#D3590B]',
    white: 'text-white',
    black: 'text-[#0F0F0F]',
  };

  return (
    <span
      className={`font-manrope font-bold ${sizes[size]} ${variants_styles[variant]} ${className}`}
      {...props}
    >
      ABRICOT
    </span>
  );
}
