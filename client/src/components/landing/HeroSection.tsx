import React from 'react';
import { Play } from 'lucide-react';
import { HERO_CONTENT } from '../../data/landingContent';
import { PrimaryButton } from '../shared/PrimaryButton';
import { SecondaryButton } from '../shared/SecondaryButton';
import { HandDrawnUnderline } from '../shared/HandDrawnUnderline';
import { HeroDecorations } from './HeroDecorations';
import { trackEvent } from '../../utils/analytics';

interface HeroSectionProps {
  onStartRoom: () => void;
  onWatchDemo: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartRoom,
  onWatchDemo,
}) => {
  const handlePrimaryClick = () => {
    trackEvent('hero_cta_clicked', { location: 'hero' });
    onStartRoom();
  };

  return (
    <section className="relative pt-8 pb-6 sm:pt-10 sm:pb-8 md:pt-12 md:pb-10 overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10 relative">
        <HeroDecorations />

        <div className="max-w-[1000px] mx-auto text-center relative z-10 flex flex-col items-center">
          {/* Introductory Badge */}
          <div className="sb-hero-animate sb-hero-delay-1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#15162B] shadow-[2px_2px_0px_#15162B] text-xs sm:text-[13px] font-display font-medium text-[#15162B] mb-5 sm:mb-6">
            <span
              className="w-2.5 h-2.5 rounded-full bg-[#00AA72] shrink-0"
              aria-hidden="true"
            />
            <span>{HERO_CONTENT.badge}</span>
          </div>

          {/* Main 2-Line Headline */}
          <h1 className="font-display font-extrabold text-[clamp(40px,6.4vw,84px)] text-[#15162B] tracking-[-0.03em] leading-[1.02] [text-wrap:balance]">
            <span className="block sb-hero-animate sb-hero-delay-2">
              {HERO_CONTENT.headlineLine1}
            </span>
            <span className="block sb-hero-animate sb-hero-delay-3 mt-1">
              {HERO_CONTENT.headlineLine2Prefix}
              <HandDrawnUnderline color="#FFDB35" animate>
                {HERO_CONTENT.headlineLine2Highlight}
              </HandDrawnUnderline>
            </span>
          </h1>

          {/* Supporting Description */}
          <p className="sb-hero-animate sb-hero-delay-4 mt-5 sm:mt-6 text-[17px] sm:text-[20px] md:text-[22px] text-[#52566B] leading-[1.5] max-w-[600px]">
            {HERO_CONTENT.description}
          </p>

          {/* CTA Buttons */}
          <div className="sb-hero-animate sb-hero-delay-5 mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 w-full sm:w-auto">
            <PrimaryButton size="lg" onClick={handlePrimaryClick}>
              {HERO_CONTENT.primaryCta}
            </PrimaryButton>

            <SecondaryButton size="lg" onClick={onWatchDemo}>
              <span className="w-6 h-6 rounded-full border-[1.5px] border-[#15162B] flex items-center justify-center bg-[#F8F7F2]">
                <Play className="w-3 h-3 fill-[#15162B] text-[#15162B] ml-0.5" aria-hidden="true" />
              </span>
              <span>{HERO_CONTENT.secondaryCta}</span>
            </SecondaryButton>
          </div>

          {/* Verified Supporting Note */}
          <p className="sb-hero-animate sb-hero-delay-6 mt-3.5 text-xs font-mono text-[#52566B]">
            {HERO_CONTENT.supportingNote}
          </p>
        </div>
      </div>
    </section>
  );
};
