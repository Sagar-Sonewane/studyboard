import React from 'react';
import { BrandLogo } from './BrandLogo';

interface StickyMascotProps {
  size?: number;
  mood?: 'idle' | 'celebrate' | 'loading';
  className?: string;
}

export const StickyMascot: React.FC<StickyMascotProps> = ({
  size = 44,
  mood = 'idle',
  className = '',
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${
        mood === 'celebrate'
          ? 'animate-bounce'
          : mood === 'loading'
          ? 'animate-pulse'
          : ''
      } ${className}`}
      aria-hidden="true"
    >
      <BrandLogo variant="icon" height={size} label="" />
      {mood === 'celebrate' && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="absolute -top-2 -right-2.5 pointer-events-none"
        >
          <path d="M5 14L11 9" stroke="#FFC414" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M12 18L19 16" stroke="#FFC414" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M9 5L11 2" stroke="#3655FF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
