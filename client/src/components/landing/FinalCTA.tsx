import React from 'react';
import { KeyRound } from 'lucide-react';
import { PrimaryButton } from '../shared/PrimaryButton';
import { HandDrawnUnderline } from '../shared/HandDrawnUnderline';
import { trackEvent } from '../../utils/analytics';

interface FinalCTAProps {
  onStartRoom: () => void;
  onJoinCode: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({ onStartRoom, onJoinCode }) => {
  return (
    <section className="py-20 sm:py-24 md:py-28 bg-[#15162B] text-white relative overflow-hidden">
      {/* Subtle Blueprint Dot Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #FFFFFF 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Restrained Hand-Drawn Doodles */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        fill="none"
        className="hidden md:block absolute top-10 left-10 w-24 h-24 opacity-40 pointer-events-none"
      >
        <path
          d="M 16 92 C 36 80, 44 50, 76 34"
          stroke="#FFDB35"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <path d="M 64 26 L 86 30 L 70 46 Z" stroke="#FFFFFF" strokeWidth="2.2" fill="#3655FF" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        fill="none"
        className="hidden md:block absolute bottom-10 right-10 w-24 h-24 opacity-40 pointer-events-none"
      >
        <path
          d="M 24 88 L 78 34 L 90 46 L 36 100 L 18 104 Z"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M 70 42 L 82 54" stroke="#FFDB35" strokeWidth="2.4" />
      </svg>

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 md:px-10 relative z-10 text-center">
        <p className="font-handwritten text-2xl sm:text-3xl text-[#FFDB35] mb-3">
          Say it. Sketch it. Together.
        </p>

        <h2 className="font-display font-extrabold text-[clamp(32px,5vw,60px)] text-white tracking-[-0.025em] leading-[1.08] [text-wrap:balance]">
          Great ideas start on a{' '}
          <HandDrawnUnderline color="#FFDB35" animate={false}>
            blank board.
          </HandDrawnUnderline>
        </h2>

        <p className="mt-5 text-base sm:text-xl text-[#DCDDE5] max-w-xl mx-auto leading-relaxed">
          Bring your friends, open a room and start figuring things out together.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
          <PrimaryButton
            size="lg"
            className="border-white shadow-[4px_4px_0px_#FFDB35]"
            onClick={() => {
              trackEvent('hero_cta_clicked', { location: 'final_cta' });
              onStartRoom();
            }}
          >
            Create a free room
          </PrimaryButton>

          <button
            type="button"
            onClick={() => {
              trackEvent('join_room_clicked', { location: 'final_cta' });
              onJoinCode();
            }}
            className="min-h-[52px] px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-display font-semibold text-base rounded-[14px] border-2 border-white/40 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <KeyRound className="w-4 h-4 text-[#FFDB35]" aria-hidden="true" />
            <span>Join a room</span>
          </button>
        </div>
      </div>
    </section>
  );
};
