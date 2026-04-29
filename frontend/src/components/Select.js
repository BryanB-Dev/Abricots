'use client';

import { useState } from 'react';

export default function Select({
  label,
  options = [],
  value,
  onChange,
  placeholder = 'Select...',
  disabled = false,
  error,
  required = false,
  className = '',
  name,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-[7px] w-full">
      {label && (
        <label className="text-[14px] leading-[17px] font-inter font-normal text-black">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`w-full px-[17px] py-[19px] bg-white border-[1px] border-[#E5E7EB] rounded-[4px] font-inter text-[12px] text-gray-600 flex justify-between items-center focus:outline-none focus:border-[#D3590B] ${
            error ? 'border-red-500' : ''
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        >
          <span>{value ? options.find((o) => o.value === value)?.label : placeholder}</span>
          <span className="text-[#6B7280]">▼</span>
        </button>
        {isOpen && !disabled && (
          <div className="absolute top-full left-0 right-0 mt-[4px] bg-white border-[1px] border-[#E5E7EB] rounded-[4px] shadow-lg z-10">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange({ target: { value: option.value, name } });
                  setIsOpen(false);
                }}
                className="w-full text-left px-[17px] py-[12px] hover:bg-[#FFE8D9] transition-colors text-[12px] font-inter"
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <span className="text-[12px] text-red-500">{error}</span>}
    </div>
  );
}
