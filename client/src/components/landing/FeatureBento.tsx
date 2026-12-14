import React, { useState } from 'react';
import {
  PenTool,
  Mic,
  FileText,
  GitFork,
  Link2,
  Highlighter,
  Eraser,
  Square,
  Type,
  StickyNote,
  Check,
  Copy,
} from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';
import { RevealAnimation } from '../shared/RevealAnimation';

export const FeatureBento: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'pen' | 'highlighter' | 'eraser' | 'shape' | 'text' | 'sticky'>('pen');
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyDemo = () => {
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1500);
  };

  return (
    <section
      id="features"
      className="py-20 sm:py-24 md:py-28 bg-white border-b-2 border-[#15162B] scroll-mt-[72px]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
        <SectionHeading
          title="Everything you need to explain an idea."
          description="From a quick sketch to a complete study session, bring your conversation and your work into the same space."
        />

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
          {/* Feature 01 — Real-Time Whiteboard (Large, 7 cols) */}
          <RevealAnimation className="md:col-span-7">
            <article className="h-full bg-[#EAF0FF] border-2 border-[#15162B] rounded-[22px] p-6 sm:p-7 shadow-[4px_4px_0px_#15162B] flex flex-col justify-between group">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#15162B] text-xs font-mono font-bold text-[#3655FF] mb-3">
                  <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Real-time whiteboard</span>
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-[28px] text-[#15162B] leading-tight">
                  Think together, visually.
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#52566B] max-w-lg">
                  Draw diagrams, write equations and break down complex ideas on a shared canvas.
                </p>
              </div>

              <div className="mt-6 bg-white border-2 border-[#15162B] rounded-2xl p-4 h-36 sb-dot-grid relative overflow-hidden flex items-center justify-center">
                <svg viewBox="0 0 260 80" className="w-60 h-20" fill="none" aria-hidden="true">
                  <rect x="16" y="20" width="66" height="36" rx="8" fill="#EAF0FF" stroke="#15162B" strokeWidth="2.2" />
                  <path d="M82 38 H128" stroke="#3655FF" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M120 31 L129 38 L120 45" stroke="#3655FF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="176" cy="38" r="24" fill="#FFF4AD" stroke="#15162B" strokeWidth="2.2" />
                </svg>
                <span className="absolute top-3 right-4 px-2 py-0.5 rounded-full bg-[#3655FF] text-white text-[11px] font-display font-bold border border-[#15162B] group-hover:translate-x-[-6px] transition-transform duration-300">
                  Sagar
                </span>
                <span className="absolute bottom-3 left-6 px-2 py-0.5 rounded-full bg-[#FF7464] text-[#15162B] text-[11px] font-display font-bold border border-[#15162B] group-hover:translate-x-[6px] transition-transform duration-300">
                  Anya
                </span>
              </div>
            </article>
          </RevealAnimation>

          {/* Feature 02 — Built-in Voice (Medium, 5 cols, Soft Mint) */}
          <RevealAnimation delay={80} className="md:col-span-5">
            <article className="h-full bg-[#CFF5E5] border-2 border-[#15162B] rounded-[22px] p-6 sm:p-7 shadow-[4px_4px_0px_#15162B] flex flex-col justify-between group">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#15162B] text-xs font-mono font-bold text-[#15162B] mb-3">
                  <Mic className="w-3.5 h-3.5 text-[#00AA72]" aria-hidden="true" />
                  <span>Built-in voice</span>
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-[28px] text-[#15162B] leading-tight">
                  Explain while you draw.
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#52566B]">
                  Talk through your ideas without leaving the whiteboard.
                </p>
              </div>

              <div className="mt-6 bg-white border-2 border-[#15162B] rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center -space-x-2">
                  <div className="w-9 h-9 rounded-full bg-[#EAF0FF] border-2 border-[#00AA72] flex items-center justify-center font-display font-bold text-xs">
                    A
                  </div>
                  <div className="w-9 h-9 rounded-full bg-[#FFF4AD] border-2 border-[#15162B] flex items-center justify-center font-display font-bold text-xs">
                    S
                  </div>
                </div>
                <div className="flex items-center gap-1 h-6">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      className="w-1 bg-[#00AA72] rounded-full h-3 group-hover:h-6 transition-all duration-300"
                      style={{ transitionDelay: `${i * 40}ms` }}
                    />
                  ))}
                </div>
                <span className="text-xs font-mono font-bold text-[#15162B]">Live</span>
              </div>
            </article>
          </RevealAnimation>

          {/* Feature 03 — PDF Annotation (Large, 7 cols, Light Yellow) */}
          <RevealAnimation className="md:col-span-7">
            <article className="h-full bg-[#FFF4AD] border-2 border-[#15162B] rounded-[22px] p-6 sm:p-7 shadow-[4px_4px_0px_#15162B] flex flex-col justify-between group">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#15162B] text-xs font-mono font-bold text-[#15162B] mb-3">
                  <FileText className="w-3.5 h-3.5 text-[#3655FF]" aria-hidden="true" />
                  <span>PDF annotation</span>
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-[28px] text-[#15162B] leading-tight">
                  Bring your study material to life.
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#52566B] max-w-lg">
                  Highlight important points, add explanations and discuss documents together.
                </p>
              </div>

              <div className="mt-6 bg-white border-2 border-[#15162B] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono text-[#52566B]">
                  <span>Lecture-Notes.pdf</span>
                  <span className="text-[#3655FF] font-bold">Up to 10MB</span>
                </div>
                <div className="h-3 w-full bg-[#F8F7F2] rounded" />
                <div className="h-4 w-4/5 bg-[#FFDB35]/80 rounded px-2 flex items-center text-[11px] font-mono font-bold text-[#15162B] group-hover:w-full transition-all duration-300">
                  Highlighted key formula
                </div>
                <div className="h-3 w-3/5 bg-[#F8F7F2] rounded" />
              </div>
            </article>
          </RevealAnimation>

          {/* Feature 04 — Private Board Copies (Medium, 5 cols, Soft Lavender) */}
          <RevealAnimation delay={80} className="md:col-span-5">
            <article className="h-full bg-[#E7E5FF] border-2 border-[#15162B] rounded-[22px] p-6 sm:p-7 shadow-[4px_4px_0px_#15162B] flex flex-col justify-between group">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#15162B] text-xs font-mono font-bold text-[#3655FF] mb-3">
                  <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Private board copies</span>
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-[28px] text-[#15162B] leading-tight">
                  Give every idea room to grow.
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#52566B]">
                  Explore a different solution without changing the group&apos;s work.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <div className="bg-white border-2 border-[#15162B] rounded-xl p-3 text-xs font-mono font-bold text-[#15162B]">
                  Shared Board
                </div>
                <div className="bg-[#3655FF] text-white border-2 border-[#15162B] rounded-xl p-3 text-xs font-mono font-bold group-hover:translate-y-[-3px] transition-transform">
                  Forked Copy
                </div>
              </div>
            </article>
          </RevealAnimation>

          {/* Feature 05 — Sharing (Small, 6 cols) */}
          <RevealAnimation className="md:col-span-6">
            <article className="h-full bg-[#F8F7F2] border-2 border-[#15162B] rounded-[22px] p-6 shadow-[4px_4px_0px_#15162B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono font-bold text-[#3655FF] mb-1">Instant sharing</div>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-[#15162B]">
                  One link brings everyone together.
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCopyDemo}
                className="shrink-0 min-h-[42px] px-4 py-2 bg-white border-2 border-[#15162B] rounded-xl shadow-[2px_2px_0px_#15162B] inline-flex items-center gap-2 text-xs font-mono font-bold text-[#15162B] hover:bg-[#EAF0FF] cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-[#3655FF]" aria-hidden="true" />
                <span>{copiedLink ? 'Copied!' : 'Copy invite'}</span>
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#00AA72]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </article>
          </RevealAnimation>

          {/* Feature 06 — Drawing Tools (Small, 6 cols) */}
          <RevealAnimation delay={80} className="md:col-span-6">
            <article className="h-full bg-[#F8F7F2] border-2 border-[#15162B] rounded-[22px] p-6 shadow-[4px_4px_0px_#15162B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono font-bold text-[#3655FF] mb-1">Drawing tools</div>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-[#15162B]">
                  Make every idea clear.
                </h3>
              </div>
              <div className="flex items-center gap-1.5 bg-white border-2 border-[#15162B] rounded-xl p-1.5 shadow-[2px_2px_0px_#15162B]">
                {[
                  { id: 'pen' as const, icon: PenTool, label: 'Pen' },
                  { id: 'highlighter' as const, icon: Highlighter, label: 'Highlighter' },
                  { id: 'eraser' as const, icon: Eraser, label: 'Eraser' },
                  { id: 'shape' as const, icon: Square, label: 'Shapes' },
                  { id: 'text' as const, icon: Type, label: 'Text' },
                  { id: 'sticky' as const, icon: StickyNote, label: 'Sticky note' },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = activeTool === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTool(item.id)}
                      aria-label={item.label}
                      title={item.label}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                        active ? 'bg-[#3655FF] text-white' : 'text-[#15162B] hover:bg-[#F8F7F2]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </article>
          </RevealAnimation>
        </div>
      </div>
    </section>
  );
};
