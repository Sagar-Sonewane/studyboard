import React, { useState } from 'react';
import { CheckCircle2, GraduationCap, BookOpen, Code2, Users } from 'lucide-react';
import { USE_CASES, UseCaseItem } from '../../data/useCases';
import { SectionHeading } from '../shared/SectionHeading';
import { PrimaryButton } from '../shared/PrimaryButton';
import { StickyNote } from '../shared/StickyNote';

interface UseCaseSectionProps {
  onStartRoom: () => void;
}

export const UseCaseSection: React.FC<UseCaseSectionProps> = ({ onStartRoom }) => {
  const [activeId, setActiveId] = useState<UseCaseItem['id']>('students');
  const activeCase = USE_CASES.find((u) => u.id === activeId) || USE_CASES[0];

  const getIcon = (id: UseCaseItem['id']) => {
    switch (id) {
      case 'students':
        return GraduationCap;
      case 'teachers':
        return BookOpen;
      case 'developers':
        return Code2;
      case 'teams':
        return Users;
    }
  };

  return (
    <section
      id="use-cases"
      className="py-20 sm:py-24 md:py-28 bg-[#F8F7F2] border-b-2 border-[#15162B] scroll-mt-[72px]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
        <SectionHeading
          title="What will you solve together?"
          description="See how StudyBoard fits the way you learn, teach and collaborate."
        />

        {/* Tabs */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label="StudyBoard use cases"
            className="inline-flex items-center gap-2 overflow-x-auto max-w-full p-1.5 bg-white border-2 border-[#15162B] rounded-2xl shadow-[3px_3px_0px_#15162B]"
          >
            {USE_CASES.map((item) => {
              const Icon = getIcon(item.id);
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(item.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl font-display font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
                      : 'text-[#15162B] hover:bg-[#F8F7F2]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Use Case Panel */}
        <div
          key={activeCase.id}
          role="tabpanel"
          className="mt-8 bg-white border-2 border-[#15162B] rounded-[24px] shadow-[6px_6px_0px_#15162B] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5">
            <h3 className="font-display font-bold text-2xl sm:text-3xl md:text-[34px] text-[#15162B] leading-[1.15] [text-wrap:balance]">
              {activeCase.title}
            </h3>
            <p className="text-base sm:text-lg text-[#52566B] leading-relaxed">
              {activeCase.description}
            </p>
            <ul className="space-y-2.5 pt-1">
              {activeCase.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm sm:text-base text-[#15162B]">
                  <CheckCircle2 className="w-5 h-5 text-[#00AA72] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <PrimaryButton size="md" onClick={onStartRoom}>
                {activeCase.ctaText}
              </PrimaryButton>
            </div>
          </div>

          {/* Right Workspace Preview */}
          <div className="lg:col-span-6">
            <div
              className="border-2 border-[#15162B] rounded-2xl p-6 sm:p-8 sb-dot-grid min-h-[260px] flex flex-col justify-center items-center relative"
              style={{ backgroundColor: activeCase.accentBg }}
            >
              {activeCase.id === 'students' && (
                <div className="w-full max-w-sm bg-white border-2 border-[#15162B] rounded-xl p-4 shadow-[3px_3px_0px_#15162B] space-y-2">
                  <div className="font-mono text-xs font-bold text-[#3655FF]">Calculus II — Problem 4</div>
                  <div className="font-handwritten text-2xl text-[#15162B]">
                    ∫ x · e^x dx = x·e^x − e^x + C
                  </div>
                  <StickyNote rotate={2} bg="#FFF4AD" className="text-base py-2 px-3 inline-block">
                    Integration by parts ✓
                  </StickyNote>
                </div>
              )}

              {activeCase.id === 'teachers' && (
                <div className="w-full max-w-sm bg-white border-2 border-[#15162B] rounded-xl p-4 shadow-[3px_3px_0px_#15162B] space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono font-bold">
                    <span className="text-[#15162B]">Cell Biology — Mitosis</span>
                    <span className="px-2 py-0.5 rounded bg-[#EAF0FF] text-[#3655FF]">Following host</span>
                  </div>
                  <div className="h-20 rounded-lg bg-[#F8F7F2] border border-[#15162B] flex items-center justify-around">
                    <div className="w-10 h-10 rounded-full border-2 border-[#3655FF] bg-[#EAF0FF]" />
                    <span className="font-mono text-xs font-bold">→</span>
                    <div className="w-8 h-8 rounded-full border-2 border-[#15162B] bg-[#CFF5E5]" />
                    <div className="w-8 h-8 rounded-full border-2 border-[#15162B] bg-[#CFF5E5]" />
                  </div>
                </div>
              )}

              {activeCase.id === 'developers' && (
                <div className="w-full max-w-sm bg-white border-2 border-[#15162B] rounded-xl p-4 shadow-[3px_3px_0px_#15162B] space-y-2">
                  <div className="font-mono text-xs font-bold text-[#15162B]">Auth &amp; WebSocket Flow</div>
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#EAF0FF] border border-[#15162B] text-xs font-mono font-bold">
                      Client
                    </div>
                    <span className="text-xs font-mono text-[#3655FF]">⇄ WSS</span>
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#CFF5E5] border border-[#15162B] text-xs font-mono font-bold">
                      Yjs Room
                    </div>
                  </div>
                </div>
              )}

              {activeCase.id === 'teams' && (
                <div className="w-full max-w-sm flex flex-wrap gap-3 justify-center">
                  <StickyNote rotate={-2} bg="#FFF4AD" className="w-36 text-lg">
                    Launch Checklist
                  </StickyNote>
                  <StickyNote rotate={2} bg="#FFFFFF" className="w-36 text-lg">
                    User Feedback
                  </StickyNote>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
