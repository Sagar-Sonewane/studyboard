import React from 'react';

export const HeroDecorations: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none select-none">
      {/* LEFT: Hand-drawn Paper Aeroplane + Curved Dashed Flight Path */}
      <div className="hidden md:block absolute top-14 lg:top-16 left-2 lg:left-8 xl:left-14 w-32 lg:w-44 text-[#15162B] opacity-90">
        <svg viewBox="0 0 180 140" fill="none" className="w-full h-auto">
          {/* Curved dashed flight path */}
          <path
            d="M 18 126 C 48 134, 72 110, 56 88 C 44 72, 24 88, 38 104 C 54 120, 96 102, 114 66"
            stroke="#52566B"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          {/* Paper aeroplane */}
          <g transform="translate(86, 12) rotate(-14)">
            <path
              d="M 4 28 L 68 8 L 36 52 L 26 36 L 4 28 Z"
              fill="#FFFFFF"
              stroke="#15162B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M 68 8 L 26 36 L 30 48 L 36 52"
              fill="#EAF0FF"
              stroke="#15162B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>

      {/* RIGHT: Blue Outlined Lightbulb + Yellow Hand-Drawn Light Rays */}
      <div className="hidden md:block absolute top-12 lg:top-14 right-2 lg:right-8 xl:right-14 w-28 lg:w-36 opacity-95">
        <svg viewBox="0 0 150 150" fill="none" className="w-full h-auto">
          {/* Yellow hand-drawn light rays */}
          <path d="M 75 12 L 75 26" stroke="#FFDB35" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 32 30 L 44 40" stroke="#FFDB35" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 118 30 L 106 40" stroke="#FFDB35" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 18 68 L 34 68" stroke="#FFDB35" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 132 68 L 116 68" stroke="#FFDB35" strokeWidth="4.5" strokeLinecap="round" />

          {/* Blue outlined lightbulb */}
          <g transform="translate(39, 36) rotate(12 36 42)">
            <path
              d="M 36 6 C 18 6, 8 19, 8 34 C 8 45, 16 53, 21 60 C 23 63, 24 67, 24 70 L 48 70 C 48 67, 49 63, 51 60 C 56 53, 64 45, 64 34 C 64 19, 54 6, 36 6 Z"
              fill="#EAF0FF"
              stroke="#3655FF"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Filament */}
            <path
              d="M 30 46 L 30 34 C 30 30, 36 30, 36 34 C 36 30, 42 30, 42 34 L 42 46"
              stroke="#3655FF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Base */}
            <path
              d="M 26 74 H 46 M 28 80 H 44 M 32 86 H 40"
              stroke="#15162B"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
