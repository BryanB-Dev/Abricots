'use client';

import Avatar from './Avatar';

export default function Comment({
  author = 'User Name',
  initials = 'UN',
  content,
  timestamp,
  isNew = false,
  className = '',
  ...props
}) {
  return (
    <div className={`flex gap-[14px] ${className}`} {...props}>
      <Avatar
        initials={initials}
        size="sm"
        variant={isNew ? 'light' : 'default'}
      />
      <div className={`flex-1 px-[14px] py-[18px] rounded-[10px] ${
        isNew ? 'bg-[#F9FAFB]' : 'bg-[#F3F4F6]'
      }`}>
        <div className="flex justify-between items-center mb-[10px]">
          <span className="text-[14px] leading-[17px] font-inter font-normal text-black">
            {author}
          </span>
          <span className="text-[10px] leading-[12px] font-inter text-[#6B7280]">
            {timestamp}
          </span>
        </div>
        <p className="text-[10px] leading-[12px] font-inter text-black">
          {content || 'Ajouter un commentaire...'}
        </p>
      </div>
    </div>
  );
}
