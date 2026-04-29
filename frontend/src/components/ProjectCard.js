'use client';

import Avatar from './Avatar';

export default function ProjectCard({
  title = 'Project Name',
  description = 'Project description',
  progress = 0,
  tasksCompleted = 0,
  tasksTotal = 2,
  teamSize = 3,
  teamMembers = [],
  onMenuClick,
  className = '',
  ...props
}) {
  return (
    <div
      className={`bg-white border-[1px] border-[#E5E7EB] rounded-[10px] p-[30px] w-full max-w-[380px] ${className}`}
      {...props}
    >
      <div className="mb-[56px]">
        <h3 className="text-[18px] leading-[25px] font-manrope font-bold text-[#1F1F1F] mb-[8px]">
          {title}
        </h3>
        <p className="text-[14px] leading-[17px] font-inter text-[#6B7280] line-clamp-2">
          {description}
        </p>
      </div>

      <div className="mb-[24px]">
        <div className="flex justify-between items-center mb-[15px]">
          <span className="text-[12px] leading-[15px] font-inter text-[#6B7280]">
            Progression
          </span>
          <span className="text-[12px] leading-[15px] font-inter text-[#1F1F1F] text-right">
            {progress}%
          </span>
        </div>
        <div className="w-full bg-[#E5E7EB] rounded-[40px] h-[7px] overflow-hidden">
          <div
            className="bg-[#FF8B42] h-full rounded-[40px] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-[8px] flex justify-between items-center">
          <span className="text-[10px] leading-[12px] font-inter text-[#6B7280]">
            {tasksCompleted}/{tasksTotal} tâches terminées
          </span>
        </div>
      </div>

      <div className="flex justify-between items-end">
        <div>
          <div className="text-[12px] leading-[12px] font-inter text-[#6B7280] mb-[15px] flex items-center gap-[8px]">
            <span>👥</span>
            <span>Équipe ({teamSize})</span>
          </div>
          <div className="flex items-center gap-[5px]">
            {teamMembers.length > 0 ? (
              teamMembers.map((member, idx) => (
                <Avatar
                  key={idx}
                  initials={member.initials}
                  size="sm"
                  variant={member.variant || 'light'}
                />
              ))
            ) : (
              <>
                <Avatar initials="AD" size="sm" variant="light" />
                <Avatar initials="BD" size="sm" variant="default" />
                <Avatar initials="CV" size="sm" variant="default" />
              </>
            )}
          </div>
        </div>
        <button
          onClick={onMenuClick}
          className="w-[57px] h-[57px] bg-white border-[1px] border-[#E5E7EB] rounded-[10px] flex items-center justify-center hover:border-[#D3590B] transition-colors"
        >
          ⋯
        </button>
      </div>
    </div>
  );
}
