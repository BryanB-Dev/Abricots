'use client';

import { useId } from 'react';

export default function Input({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  className = '',
  name,
  id,
  icon,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || name || `input-${generatedId}`;

  return (
    <div className="flex flex-col gap-[7px] w-full">
      {label && (
        <label htmlFor={inputId} className="text-[14px] leading-[17px] font-inter font-normal text-black">
          {label}
          {required && <span className="text-red-500 font-bold ml-1">*</span>}
        </label>
      )}
      <div className="relative w-full">
        <input
          id={inputId}
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          aria-required={required}
          aria-invalid={!!error}
          className={`w-full px-[17px] py-[19px] bg-white border-[1px] border-[#E5E7EB] rounded-[4px] font-inter text-[12px] text-gray-600 focus:outline-none focus:border-[#D3590B] focus:ring-1 focus:ring-[#D3590B] ${
            error ? 'border-red-500' : ''
          } ${icon ? 'pr-[52px]' : ''} ${className}`}
          {...props}
        />
        {icon && <div className="pointer-events-none absolute right-[17px] top-1/2 -translate-y-1/2 text-[#6B7280]">{icon}</div>}
      </div>
    </div>
  );
}
