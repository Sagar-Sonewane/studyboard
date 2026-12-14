import React from 'react';
import { PhoneCall, FileText, MessageSquare, PenTool, Mic, ArrowRight } from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';
import { RevealAnimation } from '../shared/RevealAnimation';

export const ProblemSolution: React.FC = () => {
  return (
    <section className="py-20 sm:py-24 md:py-28 bg-[#F8F7F2] border-b-2 border-[#15162B]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
        <SectionHeading
          title="Studying together shouldn't take five different apps."
          description="Switching between calls, documents, drawing tools and group chats interrupts the way you learn. StudyBoard brings everything into one shared workspace."
        />

        <RevealAnimation className="mt-12 sm:mt-14">
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-6 lg:gap-4 items-center">
            {/* LEFT: Disconnected Apps */}
            <div className="lg:col-span-5 bg-white/70 border-2 border-dashed border-[#52566B]/40 rounded-[22px] p-5 sm:p-6">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#52566B] mb-4">
                Before: Tab-switching chaos
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Voice call window', icon: PhoneCall, bg: '#FFDAD5', rotate: '-1.5deg' },
                  { label: 'Document viewer', icon: FileText, bg: '#FFF4AD', rotate: '1.5deg' },
                  { label: 'Messaging window', icon: MessageSquare, bg: '#E7E5FF', rotate: '1deg' },
                  { label: 'Drawing app', icon: PenTool, bg: '#EAF0FF', rotate: '-1deg' },
                ].map((win) => {
                  const Icon = win.icon;
                  return (
                    <div
                      key={win.label}
                      className="bg-white border-2 border-[#15162B] rounded-xl p-3 shadow-[2px_2px_0px_#15162B]"
                      style={{ transform: `rotate(${win.rotate})` }}
                    >
                      <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-[#DCDDE5]">
                        <span className="w-2 h-2 rounded-full bg-[#FF7464]" />
                        <span className="w-2 h-2 rounded-full bg-[#FFDB35]" />
                      </div>
                      <div
                        className="w-8 h-8 rounded-lg border border-[#15162B] flex items-center justify-center mb-2"
                        style={{ backgroundColor: win.bg }}
                      >
                        <Icon className="w-4 h-4 text-[#15162B]" aria-hidden="true" />
                      </div>
                      <div className="font-display font-semibold text-xs text-[#15162B]">
                        {win.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CENTER: Hand-drawn Connecting Arrow */}
            <div className="lg:col-span-1 flex items-center justify-center py-2" aria-hidden="true">
              <svg
                viewBox="0 0 64 48"
                className="w-12 h-10 rotate-90 lg:rotate-0 text-[#3655FF]"
                fill="none"
              >
                <path
                  d="M6 24 C 22 14, 38 30, 54 22"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M44 14 L 56 22 L 45 31"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* RIGHT: Unified StudyBoard Workspace */}
            <div className="lg:col-span-5 bg-white border-2 border-[#15162B] rounded-[22px] p-5 sm:p-6 shadow-[6px_6px_0px_#15162B]">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#3655FF]">
                  With StudyBoard: One shared room
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#CFF5E5] border border-[#15162B] text-[11px] font-mono font-bold">
                  All-in-one
                </span>
              </div>

              <div className="sb-dot-grid bg-white border-2 border-[#15162B] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="px-2.5 py-1.5 bg-[#FFF4AD] border border-[#15162B] rounded-lg font-handwritten text-base font-bold text-[#15162B] -rotate-1">
                    Shared Diagram + PDF
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF0FF] border border-[#15162B] text-[11px] font-display font-semibold text-[#3655FF]">
                    <span>Sagar &amp; Anya</span>
                  </div>
                </div>

                <div className="h-20 rounded-lg border border-dashed border-[#15162B]/40 bg-white/90 flex items-center justify-around px-3">
                  <div className="text-center">
                    <div className="w-8 h-8 mx-auto rounded-full bg-[#EAF0FF] border-2 border-[#3655FF] flex items-center justify-center font-mono text-xs font-bold">
                      A
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#3655FF]" aria-hidden="true" />
                  <div className="text-center">
                    <div className="w-8 h-8 mx-auto rounded-full bg-[#CFF5E5] border-2 border-[#15162B] flex items-center justify-center font-mono text-xs font-bold">
                      B
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#15162B] bg-[#F8F7F2] px-2.5 py-1 rounded-full border border-[#15162B]">
                    <Mic className="w-3 h-3 text-[#00AA72]" aria-hidden="true" />
                    <span>Live voice built-in</span>
                  </span>
                  <span className="text-xs font-mono text-[#52566B]">1 tab</span>
                </div>
              </div>
            </div>
          </div>
        </RevealAnimation>
      </div>
    </section>
  );
};
