import React from 'react';

interface StickyNoteProps {
  children: React.ReactNode;
  rotate?: number;
  bg?: string;
  className?: string;
}

export const StickyNote: React.FC<StickyNoteProps> = ({
  children,
  rotate = -2,
  bg = '#FFF4AD',
  className = '',
}) => {
  return (
    <div
      className={`border-2 border-[#15162B] rounded-xl shadow-[3px_4px_0px_#15162B] p-3 sm:p-4 font-handwritten text-[#15162B] transition-transform duration-300 ${className}`}
      style={{
        backgroundColor: bg,
        transform: `rotate(${rotate}deg)`,
      }}
    >
      {children}
    </div>
  );
};
