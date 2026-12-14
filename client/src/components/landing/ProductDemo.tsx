import React, { useState, useEffect, useRef } from 'react';
import {
  MousePointer2,
  PenTool,
  Eraser,
  Square,
  Circle,
  Type,
  StickyNote as StickyNoteIcon,
  MoreHorizontal,
  Mic,
  Headphones,
  Minus,
  Plus,
  Maximize2,
  ChevronDown,
  FileText,
  Copy,
  Play,
  Pause,
  RotateCcw,
  Check,
  GitFork,
} from 'lucide-react';
import { DEMO_TABS, DemoTabId } from '../../data/landingContent';
import { AnimatedCursor } from '../shared/AnimatedCursor';
import { StickyNote } from '../shared/StickyNote';
import { BrandLogo } from '../shared/BrandLogo';
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { trackEvent } from '../../utils/analytics';

interface ProductDemoProps {
  activeTab: DemoTabId;
  onTabChange: (tab: DemoTabId) => void;
  replayTrigger?: number;
}

type ToolId = 'select' | 'pen' | 'eraser' | 'rect' | 'circle' | 'text' | 'sticky' | 'more';

const TOOLBAR_ITEMS: { id: ToolId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'select', label: 'Select', icon: MousePointer2 },
  { id: 'pen', label: 'Pen', icon: PenTool },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
  { id: 'rect', label: 'Rectangle', icon: Square },
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'sticky', label: 'Sticky note', icon: StickyNoteIcon },
  { id: 'more', label: 'More tools', icon: MoreHorizontal },
];

export const ProductDemo: React.FC<ProductDemoProps> = ({
  activeTab,
  onTabChange,
  replayTrigger = 0,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isVisible = useIntersectionObserver(containerRef, { threshold: 0.15 });
  const prefersReducedMotion = useReducedMotion();

  const [selectedTool, setSelectedTool] = useState<ToolId>('select');
  const [zoom, setZoom] = useState(100);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);

  // Timeline in seconds (0..25) for the guided BST demonstration
  const [elapsed, setElapsed] = useState<number>(prefersReducedMotion ? 22 : 0);
  const [isPlaying, setIsPlaying] = useState<boolean>(!prefersReducedMotion);
  const [userInteracted, setUserInteracted] = useState(false);

  // Reset timeline on explicit replay trigger
  useEffect(() => {
    if (replayTrigger > 0) {
      setUserInteracted(false);
      setElapsed(prefersReducedMotion ? 22 : 0);
      setIsPlaying(!prefersReducedMotion);
    }
  }, [replayTrigger, prefersReducedMotion]);

  // Advance timeline only when visible & playing
  useEffect(() => {
    if (!isVisible || !isPlaying || prefersReducedMotion || activeTab !== 'drawing') {
      return;
    }

    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev >= 25) {
          if (userInteracted) {
            setIsPlaying(false);
            return 25;
          }
          trackEvent('demo_completed', { tab: 'drawing' }, 'demo_completed_once');
          return 0;
        }
        return prev + 0.5;
      });
    }, 500);

    return () => window.clearInterval(timer);
  }, [isVisible, isPlaying, prefersReducedMotion, activeTab, userInteracted]);

  const handleTabClick = (tab: DemoTabId) => {
    onTabChange(tab);
    trackEvent('demo_tab_changed', { tab });
    if (tab === 'drawing') {
      setSelectedTool('select');
    } else if (tab === 'pdf') {
      setSelectedTool('pen');
    }
  };

  const handleReplay = () => {
    setUserInteracted(false);
    setElapsed(0);
    setIsPlaying(true);
    trackEvent('demo_started', { source: 'replay_button' });
  };

  const handleInviteDemo = () => {
    setInviteCopied(true);
    setTimeout(() => setInviteCopied(false), 1800);
  };

  // Timeline stage booleans (completed static frame if reduced motion)
  const effectiveTime = prefersReducedMotion ? 22 : elapsed;
  const showCursors = effectiveTime >= 0.5;
  const showTitle = effectiveTime >= 2.5;
  const showTree = effectiveTime >= 5.0;
  const isAnyaSpeaking = (effectiveTime >= 9.0 && effectiveTime <= 23.0) || activeTab === 'voice';
  const showHighlightPath = effectiveTime >= 12.0;
  const showStickyNote = effectiveTime >= 15.5;

  // Natural percentage cursor positions across the canvas container (0..100%)
  const sagarPos =
    effectiveTime < 5
      ? { x: 22, y: 44 }
      : effectiveTime < 12
      ? { x: 26, y: 48 }
      : effectiveTime < 16
      ? { x: 34, y: 62 }
      : { x: 25, y: 50 };

  const anyaPos =
    effectiveTime < 6
      ? { x: 64, y: 62 }
      : effectiveTime < 13
      ? { x: 56, y: 68 }
      : effectiveTime < 18
      ? { x: 52, y: 72 }
      : { x: 51, y: 71 };

  return (
    <section
      id="product-demo"
      ref={containerRef}
      className="pb-16 sm:pb-20 md:pb-24 px-4 sm:px-6 md:px-10 scroll-mt-[84px]"
    >
      <div className="max-w-[1160px] mx-auto">
        {/* Main Whiteboard Workspace Frame */}
        <div
          className={`bg-white border-2 border-[#15162B] rounded-[20px] sm:rounded-[24px] shadow-[6px_6px_0px_#15162B] overflow-hidden transition-all duration-300 ${
            isExpanded ? 'ring-4 ring-[#3655FF]/20' : ''
          }`}
        >
          {/* Top Workspace Toolbar */}
          <div className="px-3.5 sm:px-5 py-3 border-b-2 border-[#15162B] bg-white flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              {/* Sticky Mascot Icon */}
              <BrandLogo variant="icon" height={28} label="" />

              <button
                type="button"
                onClick={handleReplay}
                className="flex items-center gap-1.5 font-display font-semibold text-sm sm:text-base text-[#15162B] truncate hover:text-[#3655FF] transition-colors cursor-pointer"
                title="Simulated interactive workspace"
              >
                <span className="truncate">Algorithms study group</span>
                <ChevronDown className="w-4 h-4 text-[#52566B] shrink-0" aria-hidden="true" />
              </button>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#CFF5E5] border border-[#15162B] text-[11px] font-display font-semibold text-[#15162B] shrink-0">
                <span className="w-2 h-2 rounded-full bg-[#00AA72]" aria-hidden="true" />
                <span>Live</span>
              </span>

              <span className="hidden md:inline-block text-[11px] font-mono text-[#52566B] bg-[#F8F7F2] px-2 py-0.5 rounded border border-[#DCDDE5]">
                Interactive demo
              </span>
            </div>

            {/* Right: Participant Avatars & Invite Button */}
            <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
              {/* Illustrated Avatars */}
              <div className="flex items-center -space-x-2" aria-label="4 active participants in demo">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#EAF0FF] border-2 border-[#15162B] flex items-center justify-center text-[11px] font-display font-bold text-[#3655FF]">
                  S
                </div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFDAD5] border-2 border-[#15162B] flex items-center justify-center text-[11px] font-display font-bold text-[#15162B]">
                  A
                </div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFF4AD] border-2 border-[#15162B] flex items-center justify-center text-[11px] font-display font-bold text-[#15162B]">
                  R
                </div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F8F7F2] border-2 border-[#15162B] flex items-center justify-center text-[10px] font-mono font-bold text-[#15162B]">
                  +3
                </div>
              </div>

              <button
                type="button"
                onClick={handleInviteDemo}
                className="min-h-[34px] px-3 py-1 bg-[#3655FF] hover:bg-[#2444EE] text-white font-display font-semibold text-xs sm:text-sm rounded-[9px] border-2 border-[#15162B] shadow-[2px_2px_0px_#15162B] inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                {inviteCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <span>Invite</span>
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Canvas Surface */}
          <div
            className={`relative sb-dot-grid bg-white overflow-hidden select-none transition-all duration-300 ${
              isExpanded ? 'h-[470px] sm:h-[540px]' : 'h-[390px] sm:h-[460px]'
            }`}
            onPointerDown={() => setUserInteracted(true)}
          >
            {/* Left Floating Vertical Drawing Toolbar */}
            <div
              role="toolbar"
              aria-label="Demo whiteboard tools"
              className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 bg-white border-2 border-[#15162B] rounded-2xl shadow-[3px_3px_0px_#15162B] p-1.5 flex flex-col gap-1"
            >
              {TOOLBAR_ITEMS.map((tool) => {
                const Icon = tool.icon;
                const active = selectedTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setSelectedTool(tool.id);
                      setUserInteracted(true);
                    }}
                    title={tool.label}
                    aria-label={tool.label}
                    aria-pressed={active}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#3655FF] text-white border border-[#15162B]'
                        : 'text-[#15162B] hover:bg-[#F8F7F2]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>

            {/* Playback Controls (Top Right of Canvas) */}
            {activeTab === 'drawing' && (
              <div className="absolute top-3 right-3 sm:right-4 z-20 flex items-center gap-1.5 bg-white/95 border-[1.5px] border-[#15162B] rounded-xl px-2 py-1 shadow-[2px_2px_0px_#15162B]">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause demonstration' : 'Play demonstration'}
                  className="p-1 rounded-lg hover:bg-[#F8F7F2] text-[#15162B] cursor-pointer"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay demonstration"
                  className="p-1 rounded-lg hover:bg-[#F8F7F2] text-[#15162B] cursor-pointer"
                  title="Replay"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Scalable Canvas Content Layer */}
            <div
              className="w-full h-full pl-14 sm:pl-16 pr-4 py-4 flex items-center justify-center transition-transform duration-200"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              {/* TAB 1: LIVE DRAWING (Binary Search Tree matching Reference Image) */}
              {activeTab === 'drawing' && (
                <div className="relative w-full max-w-[780px] h-full flex flex-col items-center justify-center">
                  {/* Animated Collaborator Cursors */}
                  {showCursors && (
                    <>
                      <AnimatedCursor
                        name="Sagar"
                        color="#3655FF"
                        x={sagarPos.x}
                        y={sagarPos.y}
                        showSparks
                      />
                      <AnimatedCursor
                        name="Anya"
                        color="#FF7464"
                        textColor="#15162B"
                        x={anyaPos.x}
                        y={anyaPos.y}
                        showSparks
                      />
                    </>
                  )}

                  {/* Handwritten Heading */}
                  <div
                    className={`transition-all duration-500 mb-2 sm:mb-4 relative ${
                      showTitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                    }`}
                  >
                    <h3 className="font-handwritten font-bold text-3xl sm:text-5xl text-[#15162B] tracking-tight">
                      Binary Search Tree
                    </h3>
                    <svg
                      viewBox="0 0 280 18"
                      className="w-full h-3 sm:h-4 -mt-1"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M 6 10 Q 140 3, 274 11"
                        stroke="#FFDB35"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    </svg>
                    {/* Tiny yellow spark next to heading */}
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      className="hidden sm:block absolute -top-2 -right-7"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M4 14L12 10" stroke="#FFDB35" strokeWidth="3" strokeLinecap="round" />
                      <path d="M6 6L12 8" stroke="#FFDB35" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  </div>

                  {/* Tree SVG + Sticky Note */}
                  <div className="relative w-full flex items-center justify-center gap-4 sm:gap-8">
                    <svg
                      viewBox="0 0 400 240"
                      className={`w-[280px] sm:w-[370px] h-auto transition-opacity duration-500 ${
                        showTree ? 'opacity-100' : 'opacity-0'
                      }`}
                      role="img"
                      aria-label="Binary Search Tree with root 8, children 3 and 10, and children 1 and 6 under 3, highlighting search path 8 to 3 to 6"
                    >
                      {/* Edges */}
                      <line
                        x1="200"
                        y1="42"
                        x2="132"
                        y2="112"
                        stroke={showHighlightPath ? '#3655FF' : '#15162B'}
                        strokeWidth={showHighlightPath ? '5' : '2.5'}
                        strokeLinecap="round"
                        className="transition-all duration-500"
                      />
                      <line
                        x1="200"
                        y1="42"
                        x2="268"
                        y2="112"
                        stroke="#15162B"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <line
                        x1="132"
                        y1="112"
                        x2="78"
                        y2="188"
                        stroke="#15162B"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <line
                        x1="132"
                        y1="112"
                        x2="184"
                        y2="188"
                        stroke={showHighlightPath ? '#3655FF' : '#15162B'}
                        strokeWidth={showHighlightPath ? '5' : '2.5'}
                        strokeLinecap="round"
                        className="transition-all duration-500"
                      />

                      {/* Node 8 (Root) */}
                      <g transform="translate(200, 42)">
                        <circle
                          r="26"
                          fill={showHighlightPath ? '#EAF0FF' : '#FFFFFF'}
                          stroke="#15162B"
                          strokeWidth="2.8"
                        />
                        <text
                          textAnchor="middle"
                          dy="0.35em"
                          className="font-handwritten font-bold text-[26px] fill-[#15162B]"
                        >
                          8
                        </text>
                      </g>

                      {/* Node 3 (Left child) */}
                      <g transform="translate(132, 112)">
                        <circle
                          r="26"
                          fill={showHighlightPath ? '#EAF0FF' : '#FFFFFF'}
                          stroke="#15162B"
                          strokeWidth="2.8"
                        />
                        <text
                          textAnchor="middle"
                          dy="0.35em"
                          className="font-handwritten font-bold text-[26px] fill-[#15162B]"
                        >
                          3
                        </text>
                      </g>

                      {/* Node 10 (Right child) */}
                      <g transform="translate(268, 112)">
                        <circle r="26" fill="#FFFFFF" stroke="#15162B" strokeWidth="2.8" />
                        <text
                          textAnchor="middle"
                          dy="0.35em"
                          className="font-handwritten font-bold text-[24px] fill-[#15162B]"
                        >
                          10
                        </text>
                      </g>

                      {/* Node 1 */}
                      <g transform="translate(78, 188)">
                        <circle r="26" fill="#FFFFFF" stroke="#15162B" strokeWidth="2.8" />
                        <text
                          textAnchor="middle"
                          dy="0.35em"
                          className="font-handwritten font-bold text-[26px] fill-[#15162B]"
                        >
                          1
                        </text>
                      </g>

                      {/* Node 6 (Target) */}
                      <g transform="translate(184, 188)">
                        <circle
                          r="26"
                          fill={showHighlightPath ? '#DCE3FF' : '#FFFFFF'}
                          stroke="#15162B"
                          strokeWidth="2.8"
                        />
                        <text
                          textAnchor="middle"
                          dy="0.35em"
                          className="font-handwritten font-bold text-[26px] fill-[#15162B]"
                        >
                          6
                        </text>
                      </g>
                    </svg>

                    {/* Yellow Sticky Note on Right */}
                    <div
                      className={`hidden sm:block transition-all duration-350 ${
                        showStickyNote
                          ? 'opacity-100 scale-100 translate-y-0'
                          : 'opacity-0 scale-95 translate-y-3'
                      }`}
                    >
                      <StickyNote rotate={-2.5} bg="#FFF4AD" className="w-[180px] text-left">
                        <div className="text-2xl font-bold underline decoration-[#15162B]/60 underline-offset-4">
                          Find 6
                        </div>
                        <div className="mt-2 text-xl font-bold tracking-wide">
                          8 → 3 → 6 ✓
                        </div>
                      </StickyNote>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: VOICE CHAT */}
              {activeTab === 'voice' && (
                <div className="w-full max-w-[680px] bg-[#F8F7F2] border-2 border-[#15162B] rounded-2xl p-5 sm:p-7 shadow-[4px_4px_0px_#15162B]">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#3655FF]">
                        LiveKit WebRTC Audio
                      </span>
                      <h4 className="font-display font-bold text-xl sm:text-2xl text-[#15162B]">
                        Talk while you sketch — no extra call link
                      </h4>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#CFF5E5] border border-[#15162B] text-xs font-mono font-bold text-[#15162B]">
                      3 in voice
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {[
                      { name: 'Anya (Host)', role: 'Speaking now', speaking: true, bg: '#FFDAD5' },
                      { name: 'Sagar', role: 'Mic unmuted', speaking: false, bg: '#EAF0FF' },
                      { name: 'Aarav', role: 'Listen-only', speaking: false, bg: '#FFF4AD' },
                    ].map((p) => (
                      <div
                        key={p.name}
                        className={`bg-white rounded-xl border-2 border-[#15162B] p-3.5 flex flex-col gap-2 ${
                          p.speaking ? 'ring-2 ring-[#00AA72] shadow-[3px_3px_0px_#15162B]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className="w-9 h-9 rounded-full border-2 border-[#15162B] flex items-center justify-center font-display font-bold text-sm"
                            style={{ backgroundColor: p.bg }}
                          >
                            {p.name[0]}
                          </div>
                          {p.speaking ? (
                            <div className="flex items-center gap-0.5 h-4">
                              {[0, 1, 2, 3].map((i) => (
                                <span
                                  key={i}
                                  className="w-1 h-full bg-[#00AA72] rounded-full sb-wave-bar"
                                  style={{ animationDelay: `${i * 120}ms` }}
                                />
                              ))}
                            </div>
                          ) : (
                            <Mic className="w-4 h-4 text-[#52566B]" />
                          )}
                        </div>
                        <div className="font-display font-bold text-sm text-[#15162B]">{p.name}</div>
                        <div className="text-xs font-mono text-[#52566B]">{p.role}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: PDF MARKUP */}
              {activeTab === 'pdf' && (
                <div className="w-full max-w-[660px] flex flex-col sm:flex-row items-center gap-5">
                  <div className="flex-1 bg-white border-2 border-[#15162B] rounded-xl p-5 shadow-[4px_4px_0px_#15162B] relative text-left">
                    <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-[#DCDDE5]">
                      <FileText className="w-4 h-4 text-[#3655FF]" />
                      <span className="font-mono text-xs font-bold text-[#15162B]">
                        CS201-Graph-Notes.pdf (Page 1)
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#52566B] leading-relaxed">
                      Breadth-First Search visits vertices level by level using a queue. Time complexity is{' '}
                      <span className="px-1.5 py-0.5 rounded bg-[#FFF4AD] border border-[#15162B] font-mono font-bold text-[#15162B]">
                        O(V + E)
                      </span>{' '}
                      for adjacency lists.
                    </p>
                    <p className="mt-2.5 text-xs sm:text-sm text-[#52566B] leading-relaxed">
                      <span className="bg-[#FFDB35]/70 px-1 rounded font-medium text-[#15162B]">
                        Mark each node visited when enqueuing
                      </span>{' '}
                      to avoid duplicate visits in cyclic graphs.
                    </p>
                  </div>

                  <StickyNote rotate={2} bg="#EAF0FF" className="w-full sm:w-[190px] text-left">
                    <div className="text-lg font-bold text-[#3655FF]">Exam tip!</div>
                    <p className="text-base mt-1 leading-snug">
                      Don&apos;t forget the visited set before pushing neighbors.
                    </p>
                  </StickyNote>
                </div>
              )}

              {/* TAB 4: PRIVATE COPY */}
              {activeTab === 'fork' && (
                <div className="w-full max-w-[700px] grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="bg-white border-2 border-[#15162B] rounded-xl p-4 shadow-[3px_3px_0px_#15162B] text-left">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-[#15162B]">
                        Shared Group Board
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#CFF5E5] border border-[#15162B] text-[10px] font-mono font-bold">
                        Unchanged
                      </span>
                    </div>
                    <div className="h-24 rounded-lg bg-[#F8F7F2] border border-[#DCDDE5] flex items-center justify-center font-handwritten text-xl text-[#15162B]">
                      Original BST: 8 → 3 → 6
                    </div>
                  </div>

                  <div className="bg-[#E7E5FF] border-2 border-[#15162B] rounded-xl p-4 shadow-[4px_4px_0px_#15162B] text-left">
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#3655FF]">
                        <GitFork className="w-3.5 h-3.5" />
                        Your Private Copy
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-[#15162B] text-[10px] font-mono font-bold">
                        Only you
                      </span>
                    </div>
                    <div className="h-24 rounded-lg bg-white border border-[#15162B] flex items-center justify-center font-handwritten text-xl text-[#3655FF]">
                      Testing AVL rotation...
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom-Left Voice Activity Pill */}
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 bg-white border-[1.5px] border-[#15162B] rounded-full px-2.5 sm:px-3 py-1 sm:py-1.5 shadow-[2px_2px_0px_#15162B] flex items-center gap-2 text-[11px] sm:text-xs">
              <Mic className="w-3.5 h-3.5 text-[#15162B] shrink-0" aria-hidden="true" />
              <div className="flex items-center gap-[2px] h-3.5" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={`w-[2.5px] rounded-full transition-all ${
                      isAnyaSpeaking ? 'h-full bg-[#00AA72] sb-wave-bar' : 'h-1.5 bg-[#DCDDE5]'
                    }`}
                    style={{ animationDelay: `${i * 110}ms` }}
                  />
                ))}
              </div>
              <span className="hidden sm:inline-block h-3.5 w-px bg-[#DCDDE5]" aria-hidden="true" />
              <span className="font-display font-medium text-[#15162B] whitespace-nowrap">
                {isAnyaSpeaking ? 'Anya is speaking' : 'Voice ready'}
              </span>
              <Headphones className="hidden sm:inline-block w-3.5 h-3.5 text-[#52566B] shrink-0" aria-hidden="true" />
            </div>

            {/* Bottom-Right Zoom & Expand Controls */}
            <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 flex items-center gap-2">
              <div className="bg-white border-[1.5px] border-[#15162B] rounded-xl px-1 sm:px-1.5 py-0.5 sm:py-1 shadow-[2px_2px_0px_#15162B] flex items-center gap-0.5 sm:gap-1 text-[11px] sm:text-xs font-mono font-bold text-[#15162B]">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(80, z - 10))}
                  aria-label="Zoom out demo canvas"
                  className="p-1 rounded hover:bg-[#F8F7F2] cursor-pointer"
                >
                  <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
                <span className="px-1 sm:px-1.5 min-w-[36px] sm:min-w-[42px] text-center">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(120, z + 10))}
                  aria-label="Zoom in demo canvas"
                  className="p-1 rounded hover:bg-[#F8F7F2] cursor-pointer"
                >
                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsExpanded((e) => !e)}
                aria-label={isExpanded ? 'Collapse preview' : 'Expand preview'}
                className="hidden sm:flex w-8 h-8 bg-white border-[1.5px] border-[#15162B] rounded-xl shadow-[2px_2px_0px_#15162B] items-center justify-center text-[#15162B] hover:bg-[#F8F7F2] cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Centred Segmented Feature Selector Tabs */}
        <div className="mt-6 flex justify-center">
          <div
            role="tablist"
            aria-label="Product demonstration features"
            className="inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-1.5 bg-white border-2 border-[#15162B] rounded-2xl p-1.5 shadow-[3px_3px_0px_#15162B]"
          >
            {DEMO_TABS.map((tab) => {
              const active = activeTab === tab.id;
              const Icon =
                tab.id === 'drawing'
                  ? PenTool
                  : tab.id === 'voice'
                  ? Mic
                  : tab.id === 'pdf'
                  ? FileText
                  : Copy;

              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabClick(tab.id)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl font-display font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
                      : 'bg-transparent text-[#15162B] hover:bg-[#F8F7F2]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
