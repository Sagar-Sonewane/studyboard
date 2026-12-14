import { useState, useCallback } from 'react';

const TOUR_STORAGE_KEY = 'studyboard_workspace_tour_v1';

export interface TourStep {
  id: string;
  targetSelector: string;
  title: string;
  description: string;
}

export const WORKSPACE_TOUR_STEPS: TourStep[] = [
  {
    id: 'toolbar',
    targetSelector: '[data-tour="drawing-toolbar"]',
    title: 'Drawing toolbar',
    description: 'Choose a tool and start sketching.',
  },
  {
    id: 'invite',
    targetSelector: '[data-tour="invite-button"]',
    title: 'Invite button',
    description: 'Share your room with friends or classmates.',
  },
  {
    id: 'voice',
    targetSelector: '[data-tour="voice-dock"]',
    title: 'Voice dock',
    description: 'Talk through your ideas while you draw.',
  },
  {
    id: 'upload',
    targetSelector: '[data-tour="upload-file"]',
    title: 'Upload file',
    description: 'Bring your notes and documents onto the board.',
  },
  {
    id: 'private',
    targetSelector: '[data-tour="private-copy"]',
    title: 'Private board',
    description: 'Explore your own solution without changing the shared board.',
  },
  {
    id: 'participants',
    targetSelector: '[data-tour="participants-toggle"]',
    title: 'Participants',
    description: "See who's collaborating with you.",
  },
];

export function useRoomTour() {
  const [hasSeenTour, setHasSeenTour] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TOUR_STORAGE_KEY) === 'done';
    } catch {
      return false;
    }
  });
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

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
      if (prev >= WORKSPACE_TOUR_STEPS.length - 1) {
        closeTour();
        return prev;
      }
      return prev + 1;
    });
  }, [closeTour]);

  const prevStep = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  return {
    hasSeenTour,
    isTourOpen,
    stepIndex,
    currentStep: WORKSPACE_TOUR_STEPS[stepIndex],
    totalSteps: WORKSPACE_TOUR_STEPS.length,
    startTour,
    closeTour,
    nextStep,
    prevStep,
  };
}
