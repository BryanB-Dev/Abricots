'use client';

export default function ProgressBar({
  progress = 0,
  label = 'Progression',
  showPercentage = true,
  color = 'orange',
  className = '',
  ...props
}) {
  const colors = {
    orange: 'bg-[#FF8B42]',
    green: 'bg-[#27AE60]',
    red: 'bg-[#EF4444]',
    blue: 'bg-[#3B82F6]',
  };

  return (
    <div className={className} {...props}>
      <div className="flex justify-between items-center mb-[8px]">
        <span className="text-[12px] leading-[15px] font-inter text-[#6B7280]">
          {label}
        </span>
        {showPercentage && (
          <span className="text-[12px] leading-[15px] font-inter text-[#1F1F1F]">
            {progress}%
          </span>
        )}
      </div>
      <div className="w-full bg-[#E5E7EB] rounded-[40px] h-[7px] overflow-hidden">
        <div
          className={`${colors[color]} h-full rounded-[40px] transition-all duration-300`}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
}
