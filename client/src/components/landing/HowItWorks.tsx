import React, { useState, useRef } from 'react';
import { ArrowRight, Copy, Check, Link2, Mic } from 'lucide-react';
import { HandDrawnUnderline } from '../shared/HandDrawnUnderline';
import { PrimaryButton } from '../shared/PrimaryButton';
import { BrandLogo } from '../shared/BrandLogo';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver';

interface HowItWorksProps {
  onStartRoom: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onStartRoom }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useIntersectionObserver(sectionRef, { threshold: 0.15, triggerOnce: true });
  const [copiedStep2, setCopiedStep2] = useState(false);

  const handleCopyDemo = () => {
    setCopiedStep2(true);
    setTimeout(() => setCopiedStep2(false), 1600);
  };

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="py-20 sm:py-24 md:py-28 bg-gradient-to-b from-[#EAF0FF] to-[#E7E5FF] border-y-2 border-[#15162B] scroll-mt-[72px]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 mb-4">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16 4L10 9M17 12H11" stroke="#FFDB35" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
            <span className="px-3.5 py-1 rounded-full bg-white border-[1.5px] border-[#15162B] shadow-[2px_2px_0px_#15162B] text-xs font-display font-semibold text-[#15162B]">
              How it works
            </span>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 4L10 9M3 12H9" stroke="#FFDB35" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          </div>

          <h2 className="font-display font-bold text-[clamp(30px,4.5vw,52px)] text-[#15162B] tracking-[-0.025em] leading-[1.1] [text-wrap:balance]">
            Start studying in{' '}
            <HandDrawnUnderline color="#FFDB35" animate={isVisible}>
              3 steps
            </HandDrawnUnderline>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[#52566B] leading-relaxed">
            Go from a simple idea to a shared study room in minutes.
          </p>
        </div>

        {/* 3 Equal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {/* CARD 01 */}
          <article className="bg-white border-2 border-[#15162B] rounded-[20px] shadow-[4px_4px_0px_#15162B] hover:translate-y-[-3px] hover:shadow-[6px_7px_0px_#15162B] transition-all duration-200 p-6 flex flex-col justify-between group">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 rounded-lg bg-[#FFDB35] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] flex items-center justify-center font-display font-bold text-base text-[#15162B] shrink-0">
                  1
                </span>
                <h3 className="font-display font-bold text-xl sm:text-[22px] text-[#15162B]">
                  Create a room
                </h3>
              </div>
              <p className="text-sm sm:text-[15px] text-[#52566B] leading-relaxed min-h-[48px]">
                Set up a shared whiteboard for your study session in seconds.
              </p>
            </div>

            {/* Miniature Room Creation UI */}
            <div className="mt-6 bg-[#F8F7F2] border-2 border-[#15162B] rounded-2xl p-4 shadow-[2px_2px_0px_#15162B]">
              <div className="flex items-center gap-2 mb-3">
                <BrandLogo variant="icon" height={22} label="" />
                <span className="font-display font-semibold text-xs text-[#15162B]">New study room</span>
              </div>

              <div className="bg-white border-[1.5px] border-[#15162B] rounded-lg px-3 py-2 text-xs font-sans text-[#15162B] flex items-center justify-between mb-2.5">
                <span className="truncate">Algorithms study group</span>
                <span className="w-0.5 h-3.5 bg-[#3655FF] animate-pulse" aria-hidden="true" />
              </div>

              <div className="w-full py-2 px-3 bg-[#3655FF] text-white rounded-lg border-[1.5px] border-[#15162B] font-display font-semibold text-xs flex items-center justify-center gap-1 group-hover:bg-[#2444EE] transition-colors">
                <span>Create room</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </div>
          </article>

          {/* CARD 02 */}
          <article className="bg-white border-2 border-[#15162B] rounded-[20px] shadow-[4px_4px_0px_#15162B] hover:translate-y-[-3px] hover:shadow-[6px_7px_0px_#15162B] transition-all duration-200 p-6 flex flex-col justify-between group">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 rounded-lg bg-[#FFDB35] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] flex items-center justify-center font-display font-bold text-base text-[#15162B] shrink-0">
                  2
                </span>
                <h3 className="font-display font-bold text-xl sm:text-[22px] text-[#15162B]">
                  Invite your group
                </h3>
              </div>
              <p className="text-sm sm:text-[15px] text-[#52566B] leading-relaxed min-h-[48px]">
                Share a link with your classmates so everyone can join the same board.
              </p>
            </div>

            {/* Miniature Share Link + Avatars */}
            <div className="mt-6 bg-[#F8F7F2] border-2 border-[#15162B] rounded-2xl p-4 shadow-[2px_2px_0px_#15162B] flex flex-col items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleCopyDemo}
                className="w-full bg-white border-[1.5px] border-[#15162B] rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-xs font-mono text-[#15162B] hover:bg-[#EAF0FF] transition-colors cursor-pointer"
                title="Click to test copy animation"
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Link2 className="w-3.5 h-3.5 text-[#3655FF] shrink-0" aria-hidden="true" />
                  <span className="truncate">studyboard.app/room/algos</span>
                </span>
                {copiedStep2 ? (
                  <Check className="w-3.5 h-3.5 text-[#00AA72] shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#52566B] shrink-0" />
                )}
              </button>

              <div className="flex items-center justify-center gap-2.5">
                {[
                  { letter: 'S', bg: '#EAF0FF', delay: '0ms' },
                  { letter: 'A', bg: '#FFDAD5', delay: '80ms' },
                  { letter: 'R', bg: '#FFF4AD', delay: '160ms' },
                ].map((av) => (
                  <div
                    key={av.letter}
                    className="w-10 h-10 rounded-full border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] flex items-center justify-center font-display font-bold text-sm text-[#15162B] group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: av.bg, transitionDelay: av.delay }}
                  >
                    {av.letter}
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* CARD 03 */}
          <article className="bg-white border-2 border-[#15162B] rounded-[20px] shadow-[4px_4px_0px_#15162B] hover:translate-y-[-3px] hover:shadow-[6px_7px_0px_#15162B] transition-all duration-200 p-6 flex flex-col justify-between group">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-8 rounded-lg bg-[#FFDB35] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] flex items-center justify-center font-display font-bold text-base text-[#15162B] shrink-0">
                  3
                </span>
                <h3 className="font-display font-bold text-xl sm:text-[22px] text-[#15162B]">
                  Learn together
                </h3>
              </div>
              <p className="text-sm sm:text-[15px] text-[#52566B] leading-relaxed min-h-[48px]">
                Draw ideas, talk it through with voice chat, and mark up PDFs — all in the same room.
              </p>
            </div>

            {/* Miniature Whiteboard + Graph + Sticky + Voice */}
            <div className="mt-6 bg-white border-2 border-[#15162B] rounded-2xl p-3.5 shadow-[2px_2px_0px_#15162B] relative overflow-hidden">
              <div className="flex items-center gap-1 pb-2 mb-2 border-b border-[#DCDDE5]" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-[#FF7464]" />
                <span className="w-2 h-2 rounded-full bg-[#FFDB35]" />
                <span className="w-2 h-2 rounded-full bg-[#00AA72]" />
              </div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <svg viewBox="0 0 120 56" className="w-28 h-14" fill="none" aria-hidden="true">
                  <path d="M12 46V8M12 46H112" stroke="#15162B" strokeWidth="2" strokeLinecap="round" />
                  <path
                    d="M16 40 C 38 38, 52 16, 74 22 C 88 26, 98 14, 108 10"
                    stroke="#3655FF"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="w-16 h-14 bg-[#FFF4AD] border-[1.5px] border-[#15162B] rounded-lg p-1.5 rotate-2 shadow-[2px_2px_0px_#15162B]">
                  <div className="h-1.5 w-10 bg-[#15162B]/70 rounded mb-1.5" />
                  <div className="h-1.5 w-8 bg-[#15162B]/40 rounded mb-1" />
                  <div className="h-1.5 w-11 bg-[#15162B]/40 rounded" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#F8F7F2] border border-[#15162B] text-[11px] font-mono">
                <Mic className="w-3 h-3 text-[#15162B]" aria-hidden="true" />
                <div className="flex items-center gap-[2px] h-3">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="w-[2.5px] h-full bg-[#00AA72] rounded-full sb-wave-bar"
                      style={{ animationDelay: `${i * 110}ms` }}
                    />
                  ))}
                </div>
                <span className="text-[#15162B] font-semibold">Voice active</span>
              </div>
            </div>
          </article>
        </div>

        {/* Centred CTA below cards */}
        <div className="mt-10 sm:mt-12 text-center">
          <PrimaryButton size="md" showArrow={false} onClick={onStartRoom}>
            <span>Start your first room</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PrimaryButton>
        </div>
      </div>
    </section>
  );
};
