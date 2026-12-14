import React from 'react';

export interface BrandLogoProps {
  /** 'full' renders Sticky + StudyBoard wordmark; 'icon' renders only the Sticky mascot */
  variant?: 'full' | 'icon';
  /** Automatically selects navy-lettered light or white-lettered dark SVG */
  surface?: 'light' | 'dark';
  /** Single-colour monochrome mode for icon variant */
  monochrome?: 'white' | 'ink';
  /** Height in pixels (width scales automatically via intrinsic aspect ratio) */
  height?: number;
  /** Accessible label; pass empty string "" when decorative */
  label?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  surface = 'light',
  monochrome,
  height = 36,
  label = 'StudyBoard',
  className = '',
}) => {
  const baseUrl = import.meta.env.BASE_URL || '/';

  let src = `${baseUrl}brand/studyboard-light.svg`;
  if (variant === 'full') {
    src =
      surface === 'dark'
        ? `${baseUrl}brand/studyboard-dark.svg`
        : `${baseUrl}brand/studyboard-light.svg`;
  } else {
    if (monochrome === 'white') {
      src = `${baseUrl}brand/sticky-white.svg`;
    } else if (monochrome === 'ink') {
      src = `${baseUrl}brand/sticky-ink.svg`;
    } else {
      src = `${baseUrl}brand/sticky.svg`;
    }
  }

  // Intrinsic aspect ratios from supplied SVGs to reserve space and prevent CLS
  const intrinsicWidth = variant === 'full' ? 2880 : 1024;
  const intrinsicHeight = variant === 'full' ? 700 : 1024;
  const computedWidth = Math.round((height * intrinsicWidth) / intrinsicHeight);

  return (
    <img
      src={src}
      alt={label}
      aria-hidden={label === '' ? true : undefined}
      width={computedWidth}
      height={height}
      decoding="async"
      style={{
        height: `${height}px`,
        width: 'auto',
      }}
      className={`block shrink-0 select-none ${className}`}
    />
  );
};
