import React from 'react';

interface HandDrawnUnderlineProps {
  children: React.ReactNode;
  color?: string;
  animate?: boolean;
  className?: string;
}

export const HandDrawnUnderline: React.FC<HandDrawnUnderlineProps> = ({
  children,
  color = '#FFDB35',
  animate = true,
  className = '',
}) => {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        viewBox="0 0 320 28"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 sm:-bottom-1.5 -left-1 w-[calc(100%+8px)] h-[14px] sm:h-[18px] z-0"
      >
        <path
          d="M 4 17 Q 85 8, 165 15 T 316 12"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          className={animate ? 'sb-draw-underline' : ''}
        />
      </svg>
    </span>
  );
};
