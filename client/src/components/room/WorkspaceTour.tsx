import React, { useEffect, useState } from 'react';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { TourStep } from '../../hooks/useRoomTour';
import { StickyMascot } from '../shared/StickyMascot';

interface WorkspaceTourProps {
  isOpen: boolean;
  currentStep: TourStep;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export const WorkspaceTour: React.FC<WorkspaceTourProps> = ({
  isOpen,
  currentStep,
  stepIndex,
  totalSteps,
  onNext,
  onPrev,
  onClose,
}) => {
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!isOpen || !currentStep) return;

    const updateRect = () => {
      const el = document.querySelector(currentStep.targetSelector);
      if (el) {
        setTargetRect(el.getBoundingClientRect());
      } else {
        setTargetRect(null);
      }
    };

    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, onNext, onPrev]);

  if (!isOpen || !currentStep) return null;

  // Position tooltip cleanly inside viewport near target
  const cardStyle: React.CSSProperties = targetRect
    ? {
        top: Math.min(Math.max(76, targetRect.bottom + 12), window.innerHeight - 210),
        left: Math.min(Math.max(16, targetRect.left), window.innerWidth - 336),
      }
    : {
        bottom: 84,
        left: '50%',
        transform: 'translateX(-50%)',
      };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Workspace guided tour"
      className="fixed inset-0 z-50 pointer-events-none"
    >
      {/* Spotlight highlight ring around target */}
      {targetRect && (
        <div
          aria-hidden="true"
          className="fixed rounded-2xl border-2 border-[#3655FF] ring-4 ring-[#3655FF]/30 transition-all duration-200 pointer-events-none"
          style={{
            top: targetRect.top - 4,
            left: targetRect.left - 4,
            width: targetRect.width + 8,
            height: targetRect.height + 8,
          }}
        />
      )}

      {/* Contextual Tooltip Card */}
      <div
        style={cardStyle}
        className="pointer-events-auto fixed w-[310px] sm:w-[320px] bg-[#F8F7F2] border-2 border-[#15162B] rounded-[18px] shadow-[5px_5px_0px_#15162B] p-4 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <StickyMascot size={24} />
            <span className="text-[11px] font-mono font-bold text-[#3655FF]">
              {stepIndex + 1} of {totalSteps}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className="w-7 h-7 rounded-lg border border-[#15162B] bg-white hover:bg-[#FFDAD5] flex items-center justify-center text-[#15162B] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <h3 className="font-display font-bold text-base text-[#15162B]">
          {currentStep.title}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-[#52566B] leading-relaxed">
          {currentStep.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-display font-medium text-[#52566B] hover:text-[#15162B] cursor-pointer"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={onPrev}
                className="min-h-[34px] px-2.5 py-1 bg-white border border-[#15162B] rounded-lg text-xs font-display font-semibold text-[#15162B] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className="min-h-[34px] px-3 py-1 bg-[#3655FF] hover:bg-[#2444EE] text-white border border-[#15162B] rounded-lg text-xs font-display font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{stepIndex === totalSteps - 1 ? 'Finish' : 'Next'}</span>
              {stepIndex < totalSteps - 1 && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
