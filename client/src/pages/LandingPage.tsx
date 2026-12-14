import React, { useState, Suspense, lazy } from 'react';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { ProductDemo } from '../components/landing/ProductDemo';
import { HowItWorks } from '../components/landing/HowItWorks';
import { DemoTabId } from '../data/landingContent';
import { trackEvent } from '../utils/analytics';

// Lazy load below-the-fold sections for fast initial LCP
const ProblemSolution = lazy(() =>
  import('../components/landing/ProblemSolution').then((m) => ({ default: m.ProblemSolution }))
);
const FeatureBento = lazy(() =>
  import('../components/landing/FeatureBento').then((m) => ({ default: m.FeatureBento }))
);
const UseCaseSection = lazy(() =>
  import('../components/landing/UseCaseSection').then((m) => ({ default: m.UseCaseSection }))
);
const InteractivePlayground = lazy(() =>
  import('../components/landing/InteractivePlayground').then((m) => ({ default: m.InteractivePlayground }))
);
const SocialProof = lazy(() =>
  import('../components/landing/SocialProof').then((m) => ({ default: m.SocialProof }))
);
const PricingSection = lazy(() =>
  import('../components/landing/PricingSection').then((m) => ({ default: m.PricingSection }))
);
const FAQSection = lazy(() =>
  import('../components/landing/FAQSection').then((m) => ({ default: m.FAQSection }))
);
const FinalCTA = lazy(() =>
  import('../components/landing/FinalCTA').then((m) => ({ default: m.FinalCTA }))
);
const LandingFooter = lazy(() =>
  import('../components/landing/LandingFooter').then((m) => ({ default: m.LandingFooter }))
);

interface LandingPageProps {
  onStartRoom: () => void;
  onJoinCode: () => void;
  onLogin: () => void;
  onSignOut?: () => void;
  user?: { email?: string; id?: string } | null;
  displayName?: string | null;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartRoom,
  onJoinCode,
  onLogin,
  onSignOut,
  user,
  displayName,
}) => {
  const [demoTab, setDemoTab] = useState<DemoTabId>('drawing');
  const [demoReplayTrigger, setDemoReplayTrigger] = useState(0);

  const handleWatchDemo = () => {
    setDemoTab('drawing');
    setDemoReplayTrigger((n) => n + 1);
    trackEvent('demo_started', { source: 'hero_watch_demo' });
    const el = document.getElementById('product-demo');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F2] text-[#15162B] selection:bg-[#FFDB35] selection:text-[#15162B] font-sans overflow-x-hidden flex flex-col">
      {/* 01. Navigation Bar */}
      <LandingNavbar
        onStartRoom={onStartRoom}
        onJoinCode={onJoinCode}
        onLogin={onLogin}
        onSignOut={onSignOut}
        user={user}
        displayName={displayName}
      />

      <main className="flex-1">
        {/* 02. Hero Section */}
        <HeroSection onStartRoom={onStartRoom} onWatchDemo={handleWatchDemo} />

        {/* 03. Interactive Product Demonstration */}
        <ProductDemo
          activeTab={demoTab}
          onTabChange={setDemoTab}
          replayTrigger={demoReplayTrigger}
        />

        {/* 04. How It Works */}
        <HowItWorks onStartRoom={onStartRoom} />

        {/* 05–13. Lazy-loaded Below-the-Fold Sections */}
        <Suspense fallback={<div className="py-20 text-center text-sm font-mono text-[#52566B]">Loading workspace sections...</div>}>
          <ProblemSolution />
          <FeatureBento />
          <UseCaseSection onStartRoom={onStartRoom} />
          <InteractivePlayground onStartRoom={onStartRoom} />
          <SocialProof />
          <PricingSection onStartRoom={onStartRoom} />
          <FAQSection />
          <FinalCTA onStartRoom={onStartRoom} onJoinCode={onJoinCode} />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <LandingFooter onStartRoom={onStartRoom} onJoinCode={onJoinCode} />
      </Suspense>
    </div>
  );
};
