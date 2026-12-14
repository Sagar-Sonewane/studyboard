import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  showArrow?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  showArrow = true,
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'min-h-[40px] px-4 py-2 text-sm rounded-[10px]',
    md: 'min-h-[48px] px-6 py-3 text-[15px] sm:text-base rounded-[12px]',
    lg: 'min-h-[52px] px-7 py-3.5 text-base sm:text-[17px] rounded-[14px]',
  }[size];

  return (
    <button
      className={`bg-[#3655FF] hover:bg-[#2444EE] text-white font-display font-semibold border-2 border-[#15162B] shadow-[4px_4px_0px_#15162B] hover:translate-x-[-1px] hover:translate-y-[-2px] hover:shadow-[5px_6px_0px_#15162B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#15162B] transition-all duration-150 ease-out inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF] focus-visible:ring-offset-2 ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
      {showArrow && <ArrowUpRight className="w-4 h-4 shrink-0 stroke-[2.5]" aria-hidden="true" />}
    </button>
  );
};
