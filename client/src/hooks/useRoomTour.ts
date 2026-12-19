import { useState, useCallback, useMemo } from 'react';

const TOUR_STORAGE_KEY = 'studyboard_workspace_tour_v1';

export type TourPlacement = 'right' | 'left' | 'top' | 'bottom';

export interface TourStep {
  id: string;
  targetSelector: string;
  preferredPlacement: TourPlacement;
  title: string;
  description: string;
  requiresDrawPermission?: boolean;
}

export const WORKSPACE_TOUR_STEPS: TourStep[] = [
  {
    id: 'toolbar',
    targetSelector: '[data-tour="drawing-toolbar"]',
    preferredPlacement: 'right',
    title: 'Drawing toolbar',
    description: 'Choose a tool and start sketching.',
    requiresDrawPermission: true,
  },
  {
    id: 'invite',
    targetSelector: '[data-tour="invite-button"]',
    preferredPlacement: 'bottom',
    title: 'Invite button',
    description: 'Share your room with friends or classmates.',
  },
  {
    id: 'voice',
    targetSelector: '[data-tour="voice-dock"]',
    preferredPlacement: 'top',
    title: 'Voice dock',
    description: 'Talk through your ideas while you draw.',
  },
  {
    id: 'upload',
    targetSelector: '[data-tour="upload-file"]',
    preferredPlacement: 'top',
    title: 'Upload file',
    description: 'Bring your notes and documents onto the board.',
    requiresDrawPermission: true,
  },
  {
    id: 'private',
    targetSelector: '[data-tour="private-copy"]',
    preferredPlacement: 'top',
    title: 'Private board',
    description: 'Explore your own solution without changing the shared board.',
  },
  {
    id: 'participants',
    targetSelector: '[data-tour="participants-toggle"]',
    preferredPlacement: 'bottom',
    title: 'Participants',
    description: "See who's collaborating with you.",
  },
];

export function useRoomTour(canDraw = true) {
  const [hasSeenTour, setHasSeenTour] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TOUR_STORAGE_KEY) === 'done';
    } catch {
      return false;
    }
  });
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  // Filter steps based on user role & what is actually rendered in DOM
  const activeSteps = useMemo(() => {
    return WORKSPACE_TOUR_STEPS.filter((s) => {
      if (s.requiresDrawPermission && !canDraw) return false;
      return true;
    });
  }, [canDraw]);

  const startTour = useCallback(() => {
    setStepIndex(0);
    setIsTourOpen(true);
  }, []);

  const closeTour = useCallback(() => {
    setIsTourOpen(false);
    setHasSeenTour(true);
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, 'done');
    } catch {
      // ignore storage errors
    }
  }, []);

  const nextStep = useCallback(() => {
    setStepIndex((prev) => {
      if (prev >= activeSteps.length - 1) {
        closeTour();
        return prev;
      }
      return prev + 1;
    });
  }, [activeSteps.length, closeTour]);

  const prevStep = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const safeIndex = Math.min(stepIndex, Math.max(0, activeSteps.length - 1));

  return {
    hasSeenTour,
    isTourOpen,
    stepIndex: safeIndex,
    currentStep: activeSteps[safeIndex],
    totalSteps: activeSteps.length,
    startTour,
    closeTour,
    nextStep,
    prevStep,
  };
}
