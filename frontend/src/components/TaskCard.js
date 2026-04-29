'use client';

import Tag from './Tag';
import Avatar from './Avatar';

export default function TaskCard({
  title = 'Task Name',
  description = 'Task description',
  projectName = 'Project',
  priority = 'error',
  dueDate = '9 mars',
  assignees = [],
  variant = 'list',
  onEdit,
  onDelete,
  className = '',
  ...props
}) {
  const priorityMap = {
    error: 'red',
    warning: 'orange',
    success: 'green',
  };

  if (variant === 'kanban') {
    return (
      <div className={`bg-white border-[1px] border-[#E5E7EB] rounded-[10px] p-[25px] w-[371px] ${className}`} {...props}>
        <div className="flex gap-[32px] mb-[32px]">
          <div className="flex-1">
            <h3 className="text-[18px] leading-[25px] font-manrope font-bold text-black mb-[7px]">
              {title}
            </h3>
            <p className="text-[14px] leading-[17px] font-inter text-[#6B7280]">
              {description}
            </p>
          </div>
          <Tag label="Error" variant={priorityMap[priority]} />
        </div>
        <div className="flex items-center gap-[15px] text-[12px] font-inter text-[#6B7280]">
          <span>📦 {projectName}</span>
          <span>•</span>
          <span>📅 {dueDate}</span>
          <span>•</span>
          <span>👤 {assignees.length || 2}</span>
        </div>
        <button
          onClick={onEdit}
          className="mt-[32px] w-full px-[74px] py-[13px] bg-[#1F1F1F] text-white rounded-[10px] text-[16px] font-inter hover:bg-[#0F0F0F]"
        >
          Edit
        </button>
      </div>
    );
  }

  if (variant === 'ia') {
    return (
      <div className={`bg-white border-[1px] border-[#E5E7EB] rounded-[10px] p-[25px] flex justify-between items-center ${className}`} {...props}>
        <div>
          <h3 className="text-[18px] leading-[25px] font-manrope font-bold text-black mb-[7px]">
            {title}
          </h3>
          <p className="text-[14px] leading-[17px] font-inter text-[#6B7280] mb-[15px]">
            {description}
          </p>
          <div className="flex items-center gap-[15px] text-[12px] font-inter text-[#6B7280]">
            <span>📦 {projectName}</span>
            <span>•</span>
            <span>🗑️ Delete</span>
            <span>•</span>
            <span>✏️ Edit</span>
          </div>
        </div>
        {onDelete && (
          <button
            onClick={onDelete}
            className="text-[12px] text-[#6B7280] hover:text-red-500"
          >
            ×
          </button>
        )}
      </div>
    );
  }

  // Default list view
  return (
    <div className={`bg-white border-[1px] border-[#E5E7EB] rounded-[10px] p-[25px] flex justify-between items-start ${className}`} {...props}>
      <div className="flex-1">
        <h3 className="text-[18px] leading-[25px] font-manrope font-bold text-black mb-[7px]">
          {title}
        </h3>
        <p className="text-[14px] leading-[17px] font-inter text-[#6B7280] mb-[32px]">
          {description}
        </p>
        <div className="flex items-center gap-[15px]">
          <span className="text-[12px] font-inter text-[#6B7280]">📦 {projectName}</span>
          <span className="text-[#9CA3AF]">|</span>
          <span className="text-[12px] font-inter text-[#6B7280]">📅 {dueDate}</span>
          <span className="text-[#9CA3AF]">|</span>
          <div className="flex items-center gap-[4px]">
            {assignees.map((assignee, idx) => (
              <Avatar
                key={idx}
                initials={assignee.initials}
                size="sm"
                variant={assignee.variant || 'default'}
              />
            ))}
            {assignees.length === 0 && (
              <Avatar initials="NA" size="sm" variant="default" />
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-[37px] items-end">
        <Tag label={priority === 'error' ? 'Error' : priority} variant={priorityMap[priority]} />
        <button
          onClick={onEdit}
          className="px-[74px] py-[13px] bg-[#1F1F1F] text-white rounded-[10px] text-[16px] font-inter hover:bg-[#0F0F0F]"
        >
          Edit
        </button>
      </div>
    </div>
  );
}
