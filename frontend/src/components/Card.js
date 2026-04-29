'use client';

export default function Card({
  children,
  variant = 'default',
  className = '',
  ...props
}) {
  const variants = {
    default: 'bg-white border-[1px] border-[#E5E7EB]',
    elevated: 'bg-white border-[1px] border-[#E5E7EB] shadow-md',
    subtle: 'bg-[#F9FAFB] border-[1px] border-[#E5E7EB]',
  };

  return (
    <div
      className={`rounded-[10px] p-[25px] ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
