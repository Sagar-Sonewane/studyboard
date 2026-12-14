# StudyBoard — Motion & Animation System

## Specifications
- **Hero entrance sequence** (`landingAnimations.css`): Staggered `sb-fade-up` (`600ms`, `cubic-bezier(0.22, 1, 0.36, 1)`) across badge, headline lines, yellow SVG underline (`sb-draw-stroke`, `700ms`), description, and CTAs.
- **Product Demo timeline** (`ProductDemo.tsx`): 25-second guided sequence paused automatically when out of the viewport via `IntersectionObserver`, with Play/Pause/Replay controls.
- **Voice waveform**: `sb-wave-bar` CSS transform animation (`scaleY`) without layout recalculations.
- **Scroll reveals**: `RevealAnimation.tsx` triggers once on viewport entry (`450ms`).
- **Buttons**: `150ms` hover lift and `100ms–150ms` tactile press toward hard offset shadow.

## Accessibility & Reduced Motion
- `useReducedMotion.ts` and `@media (prefers-reduced-motion: reduce)` disable entrance, stroke, and waveform animations and render the completed static workspace frame immediately.
