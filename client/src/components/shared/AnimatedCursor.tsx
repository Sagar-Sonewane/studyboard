import React from 'react';

interface AnimatedCursorProps {
  name: string;
  color: string;
  textColor?: string;
  x: number; // percentage 0..100 of container width
  y: number; // percentage 0..100 of container height
  clicking?: boolean;
  showSparks?: boolean;
}

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  name,
  color,
  textColor = '#FFFFFF',
  x,
  y,
  clicking = false,
  showSparks = false,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-20 transition-[left,top,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: `scale(${clicking ? 0.9 : 1})`,
      }}
    >
      {/* Optional playful burst sparks matching reference image */}
      {showSparks && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          className="absolute -top-3.5 -left-3.5"
          fill="none"
        >
          <path d="M12 2V6" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M4 7L7 9.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M2 14H6" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}

      {/* Pointer Arrow */}
      <svg
        width="22"
        height="24"
        viewBox="0 0 22 24"
        fill="none"
        className="drop-shadow-[1px_2px_0px_#15162B]"
      >
        <path
          d="M2 2L9.2 21L12.4 13.4L20 10.2L2 2Z"
          fill={color}
          stroke="#15162B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      {/* Name Pill */}
      <div
        className="ml-4 -mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-display font-bold border-[1.5px] border-[#15162B] shadow-[1px_2px_0px_#15162B] whitespace-nowrap"
        style={{ backgroundColor: color, color: textColor }}
      >
        {name}
      </div>
    </div>
  );
};
