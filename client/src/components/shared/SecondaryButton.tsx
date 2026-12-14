import React from 'react';

interface SecondaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  children,
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'min-h-[40px] px-4 py-2 text-sm rounded-[10px]',
    md: 'min-h-[48px] px-5 py-3 text-[15px] sm:text-base rounded-[12px]',
    lg: 'min-h-[52px] px-6 py-3.5 text-base sm:text-[17px] rounded-[14px]',
  }[size];

  return (
    <button
      className={`bg-white hover:bg-[#F8F7F2] text-[#15162B] font-display font-semibold border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#15162B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#15162B] transition-all duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF] focus-visible:ring-offset-2 ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
