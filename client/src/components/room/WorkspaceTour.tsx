import React, { useEffect, useState, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { TourStep, TourPlacement } from '../../hooks/useRoomTour';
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

const VIEWPORT_MARGIN = 16;
const GAP = 14;

function computePlacementPosition(
  placement: TourPlacement,
  target: DOMRect,
  tipW: number,
  tipH: number
) {
  switch (placement) {
    case 'right':
      return {
        top: target.top + target.height / 2 - tipH / 2,
        left: target.right + GAP,
      };
    case 'left':
      return {
        top: target.top + target.height / 2 - tipH / 2,
        left: target.left - tipW - GAP,
      };
    case 'top':
      return {
        top: target.top - tipH - GAP,
        left: target.left + target.width / 2 - tipW / 2,
      };
    case 'bottom':
      return {
        top: target.bottom + GAP,
        left: target.left + target.width / 2 - tipW / 2,
      };
  }
}

function rectsOverlap(a: { top: number; left: number; width: number; height: number }, b: DOMRect) {
  return !(
    a.left + a.width <= b.left ||
    a.left >= b.left + b.width ||
    a.top + a.height <= b.top ||
    a.top >= b.top + b.height
  );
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
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const updatePositions = () => {
    if (!currentStep) return;
    const el = document.querySelector(currentStep.targetSelector);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const tRect = el.getBoundingClientRect();
    setTargetRect(tRect);

    const tipEl = tooltipRef.current;
    const tipW = tipEl?.offsetWidth || 310;
    const tipH = tipEl?.offsetHeight || 165;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // On narrow mobile screens, anchor cleanly away from target vertically
    if (vw < 640) {
      const placeBottom = tRect.top < vh * 0.55;
      setCoords({
        left: Math.max(VIEWPORT_MARGIN, (vw - tipW) / 2),
        top: placeBottom ? vh - tipH - 76 : 72,
      });
      return;
    }

    const order: TourPlacement[] = [
      currentStep.preferredPlacement,
      'right',
      'bottom',
      'top',
      'left',
    ];

    let chosen: { top: number; left: number } | null = null;
    for (const p of order) {
      const candidate = computePlacementPosition(p, tRect, tipW, tipH);
      const clampedTop = Math.min(Math.max(VIEWPORT_MARGIN, candidate.top), vh - tipH - VIEWPORT_MARGIN);
      const clampedLeft = Math.min(Math.max(VIEWPORT_MARGIN, candidate.left), vw - tipW - VIEWPORT_MARGIN);
      const box = { top: clampedTop, left: clampedLeft, width: tipW, height: tipH };

      if (!rectsOverlap(box, tRect)) {
        chosen = { top: clampedTop, left: clampedLeft };
        break;
      }
    }

    if (!chosen) {
      // Fallback: place in center-top away from bottom/left controls
      chosen = {
        top: Math.max(VIEWPORT_MARGIN + 64, tRect.top),
        left: Math.min(vw - tipW - VIEWPORT_MARGIN, tRect.right + GAP),
      };
    }

    setCoords(chosen);
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePositions();
  }, [isOpen, currentStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onResizeOrScroll = () => updatePositions();
    window.addEventListener('resize', onResizeOrScroll);
    window.addEventListener('scroll', onResizeOrScroll, true);
    return () => {
      window.removeEventListener('resize', onResizeOrScroll);
      window.removeEventListener('scroll', onResizeOrScroll, true);
    };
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

  if (!isOpen || !currentStep || typeof document === 'undefined') return null;

  return createPortal(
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

      {/* Collision-aware Contextual Tooltip Card */}
      <div
        ref={tooltipRef}
        style={
          coords
            ? { top: coords.top, left: coords.left }
            : { top: 80, left: '50%', transform: 'translateX(-50%)' }
        }
        className="pointer-events-auto fixed w-[300px] sm:w-[315px] bg-[#F8F7F2] border-2 border-[#15162B] rounded-[18px] shadow-[5px_5px_0px_#15162B] p-4 animate-in fade-in zoom-in-95 duration-150"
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
    </div>,
    document.body
  );
};
