export type StudyBoardEventName =
  | 'hero_cta_clicked'
  | 'join_room_clicked'
  | 'demo_started'
  | 'demo_completed'
  | 'demo_tab_changed'
  | 'playground_started'
  | 'playground_cta_clicked'
  | 'pricing_cta_clicked'
  | 'faq_opened'
  | 'room_created'
  | 'invite_shared'
  | 'participant_joined';

const firedOnceEvents = new Set<string>();

export function trackEvent(
  eventName: StudyBoardEventName,
  properties?: Record<string, string | number | boolean>,
  onceKey?: string
): void {
  if (onceKey) {
    if (firedOnceEvents.has(onceKey)) return;
    firedOnceEvents.add(onceKey);
  }

  try {
    if (typeof window !== 'undefined') {
      const w = window as unknown as {
        gtag?: (cmd: string, name: string, params?: Record<string, unknown>) => void;
        plausible?: (name: string, opts?: { props?: Record<string, unknown> }) => void;
      };
      w.gtag?.('event', eventName, properties);
      w.plausible?.(eventName, { props: properties });
      window.dispatchEvent(
        new CustomEvent('studyboard:analytics', { detail: { eventName, properties } })
      );
    }
  } catch {
    // Non-blocking analytics
  }
}
