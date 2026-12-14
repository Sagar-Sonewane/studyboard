import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface AppDialogProps {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  showCloseButton?: boolean;
}

export const AppDialog: React.FC<AppDialogProps> = ({
  isOpen,
  onClose,
  titleId,
  children,
  maxWidthClass = 'max-w-[500px]',
  showCloseButton = true,
}) => {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 bg-[#15162B]/45 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative bg-[#F8F7F2] w-[calc(100vw-32px)] sm:w-full ${maxWidthClass} rounded-[22px] border-2 border-[#15162B] shadow-[5px_5px_0px_#15162B] p-6 sm:p-7 overflow-hidden animate-in zoom-in-95 duration-200`}
      >
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-5 right-5 w-9 h-9 rounded-[10px] border-[1.5px] border-[#15162B] bg-white hover:bg-[#FFDAD5] text-[#15162B] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3655FF]"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        )}
        {children}
      </div>
    </div>
  );
};
