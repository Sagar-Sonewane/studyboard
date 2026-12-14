import React from 'react';

interface SectionHeadingProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: string;
  align?: 'center' | 'left';
  dark?: boolean;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'center',
  dark = false,
  className = '',
}) => {
  const alignClasses = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col max-w-2xl ${alignClasses} ${className}`}>
      {eyebrow && <div className="mb-4">{eyebrow}</div>}
      <h2
        className={`font-display font-bold text-[clamp(30px,4.5vw,54px)] tracking-[-0.025em] leading-[1.1] [text-wrap:balance] ${
          dark ? 'text-white' : 'text-[#15162B]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-base sm:text-lg leading-[1.6] max-w-[60ch] ${
            dark ? 'text-[#DCDDE5]' : 'text-[#52566B]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
