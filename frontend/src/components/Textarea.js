'use client';

export default function Textarea({
  label,
  placeholder,
  value,
  onChange,
  error,
  required = false,
  rows = 4,
  className = '',
  name,
  ...props
}) {
  return (
    <div className="flex flex-col gap-[7px] w-full">
      {label && (
        <label className="text-[14px] leading-[17px] font-inter font-normal text-black">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        rows={rows}
        className={`w-full px-[17px] py-[19px] bg-white border-[1px] border-[#E5E7EB] rounded-[4px] font-inter text-[12px] text-gray-600 focus:outline-none focus:border-[#D3590B] focus:ring-1 focus:ring-[#D3590B] resize-vertical ${
          error ? 'border-red-500' : ''
        } ${className}`}
        {...props}
      />
      {error && <span className="text-[12px] text-red-500">{error}</span>}
    </div>
  );
}
