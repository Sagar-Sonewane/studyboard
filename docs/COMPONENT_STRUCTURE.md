# StudyBoard — Landing Component Structure

## Pages
- `client/src/pages/LandingPage.tsx` — Composes Sections 01–04 eagerly for fast LCP and lazy-loads Sections 05–13 via `React.lazy` + `Suspense`.

## Landing Sections (`client/src/components/landing/`)
- `LandingNavbar.tsx` — Sticky header, scroll-spy active link, mobile accessible drawer.
- `HeroSection.tsx` & `HeroDecorations.tsx` — Hero typography, CTAs, custom SVG paper aeroplane and lightbulb.
- `ProductDemo.tsx` — Interactive simulated StudyBoard workspace with 4 feature tabs and timeline.
- `HowItWorks.tsx` — 3-step onboarding cards with miniature UI illustrations.
- `ProblemSolution.tsx` — Disconnected apps vs. unified workspace comparison.
- `FeatureBento.tsx` — Asymmetric 12-column bento grid.
- `UseCaseSection.tsx` — Interactive audience tabs (`Students`, `Teachers`, `Developers`, `Teams`).
- `InteractivePlayground.tsx` — Local browser HTML5 Canvas drawing playground.
- `SocialProof.tsx` — Verified product principles.
- `PricingSection.tsx` — Tiers sourced from `client/src/config/landing.ts`.
- `FAQSection.tsx` — Accessible accordion sourced from `client/src/data/faqs.ts`.
- `FinalCTA.tsx` — Midnight navy closing banner.
- `LandingFooter.tsx` — 4-column footer + Privacy/Terms/Contact modals.

## Shared Primitives (`client/src/components/shared/`)
- `PrimaryButton.tsx`, `SecondaryButton.tsx`, `SectionHeading.tsx`, `HandDrawnUnderline.tsx`, `AnimatedCursor.tsx`, `StickyNote.tsx`, `RevealAnimation.tsx`

## Hooks, Data & Utilities
- `client/src/hooks/useReducedMotion.ts`, `useIntersectionObserver.ts`, `usePlayground.ts`
- `client/src/data/landingContent.ts`, `useCases.ts`, `faqs.ts`
- `client/src/utils/analytics.ts`
