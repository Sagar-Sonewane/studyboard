import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  PenTool,
  Highlighter,
  Eraser,
  Square,
  Circle,
  Type,
  StickyNote,
  Undo2,
  Redo2,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { usePlayground, PlaygroundTool, PlaygroundItem } from '../../hooks/usePlayground';
import { SectionHeading } from '../shared/SectionHeading';
import { PrimaryButton } from '../shared/PrimaryButton';
import { trackEvent } from '../../utils/analytics';

interface InteractivePlaygroundProps {
  onStartRoom: () => void;
}

const PALETTE = ['#15162B', '#3655FF', '#00AA72', '#FF7464', '#FFDB35'];
const WIDTHS = [
  { label: 'Thin', value: 2.5 },
  { label: 'Medium', value: 4.5 },
  { label: 'Thick', value: 8 },
];

export const InteractivePlayground: React.FC<InteractivePlaygroundProps> = ({
  onStartRoom,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingInput, setPendingInput] = useState<{
    type: 'text' | 'sticky';
    pt: { x: number; y: number };
    value: string;
  } | null>(null);

  const {
    tool,
    setTool,
    color,
    setColor,
    strokeWidth,
    setStrokeWidth,
    items,
    setItems,
    redoStack,
    setRedoStack,
    hasDrawn,
    setHasDrawn,
    showTemplate,
    setShowTemplate,
    activeItemRef,
    isDrawingRef,
    undo,
    redo,
    clearCanvas,
  } = usePlayground();

  // Render all items + optional starter diagram on high-DPI canvas
  const redraw = useCallback(
    (previewItem?: PlaygroundItem | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Starter partial diagram template
      if (showTemplate) {
        ctx.save();
        ctx.strokeStyle = '#15162B';
        ctx.lineWidth = 2.2;
        ctx.fillStyle = '#EAF0FF';

        const cx = Math.min(width * 0.25, 190);
        const cy = height * 0.52;

        // Node A
        ctx.beginPath();
        ctx.roundRect(cx - 48, cy - 26, 96, 52, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#15162B';
        ctx.font = '600 15px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Input', cx, cy);

        // Arrow to middle
        const midX = width * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx + 52, cy);
        ctx.lineTo(midX - 58, cy);
        ctx.stroke();

        // Node B
        ctx.fillStyle = '#FFF4AD';
        ctx.beginPath();
        ctx.roundRect(midX - 52, cy - 26, 104, 52, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#15162B';
        ctx.fillText('Process', midX, cy);

        // Dashed arrow + empty target for visitor to complete
        const endX = Math.max(width * 0.76, midX + 135);
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(midX + 56, cy);
        ctx.lineTo(endX - 54, cy);
        ctx.stroke();

        ctx.strokeStyle = '#3655FF';
        ctx.beginPath();
        ctx.roundRect(endX - 48, cy - 26, 96, 52, 12);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#3655FF';
        ctx.fillText('?', endX, cy);
        ctx.restore();
      }

      const allItems = previewItem ? [...items, previewItem] : items;
      for (const item of allItems) {
        ctx.save();
        ctx.globalAlpha = item.alpha;
        ctx.strokeStyle = item.color;
        ctx.fillStyle = item.color;
        ctx.lineWidth = item.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (item.type === 'stroke' && item.points && item.points.length > 0) {
          ctx.beginPath();
          ctx.moveTo(item.points[0].x, item.points[0].y);
          for (let i = 1; i < item.points.length; i++) {
            ctx.lineTo(item.points[i].x, item.points[i].y);
          }
          ctx.stroke();
        } else if (item.type === 'rect' && item.start && item.end) {
          const w = item.end.x - item.start.x;
          const h = item.end.y - item.start.y;
          ctx.strokeRect(item.start.x, item.start.y, w, h);
        } else if (item.type === 'circle' && item.start && item.end) {
          const rx = Math.abs(item.end.x - item.start.x) / 2;
          const ry = Math.abs(item.end.y - item.start.y) / 2;
          const cx = (item.start.x + item.end.x) / 2;
          const cy = (item.start.y + item.end.y) / 2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.max(rx, 4), Math.max(ry, 4), 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (item.type === 'text' && item.start && item.text) {
          ctx.font = '700 22px "Caveat", cursive';
          ctx.fillText(item.text, item.start.x, item.start.y);
        } else if (item.type === 'sticky' && item.start) {
          ctx.fillStyle = '#FFF4AD';
          ctx.strokeStyle = '#15162B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(item.start.x - 56, item.start.y - 36, 112, 72, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#15162B';
          ctx.font = '700 18px "Caveat", cursive';
          ctx.textAlign = 'center';
          ctx.fillText(item.text || 'Note!', item.start.x, item.start.y + 4);
        }

        ctx.restore();
      }

      ctx.restore();
    },
    [items, showTemplate]
  );

  // Resize observer to handle High-DPI displays & preserve drawings
  useEffect(() => {
    const syncSize = () => {
      const canvas = canvasRef.current;
      const wrapper = wrapperRef.current;
      if (!canvas || !wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      redraw();
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, [redraw]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);

    if (!hasDrawn) {
      setHasDrawn(true);
      trackEvent('playground_started', undefined, 'playground_started_once');
    }

    if (tool === 'text' || tool === 'sticky') {
      setPendingInput({
        type: tool,
        pt,
        value: tool === 'text' ? 'Output ✓' : 'Idea!',
      });
      return;
    }

    isDrawingRef.current = true;
    const isHighlighter = tool === 'highlighter';
    const isEraser = tool === 'eraser';

    const newItem: PlaygroundItem = {
      id: `${Date.now()}-${Math.random()}`,
      type: tool === 'rect' ? 'rect' : tool === 'circle' ? 'circle' : 'stroke',
      color: isEraser ? '#FFFFFF' : color,
      width: isHighlighter ? strokeWidth * 3.5 : isEraser ? strokeWidth * 4 : strokeWidth,
      alpha: isHighlighter ? 0.35 : 1,
      points: tool === 'pen' || isHighlighter || isEraser ? [pt] : undefined,
      start: pt,
      end: pt,
    };

    activeItemRef.current = newItem;
    redraw(newItem);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeItemRef.current) return;
    const pt = getPoint(e);
    const current = activeItemRef.current;

    if (current.type === 'stroke' && current.points) {
      current.points.push(pt);
    } else {
      current.end = pt;
    }
    redraw(current);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current || !activeItemRef.current) return;
    isDrawingRef.current = false;
    const finished = activeItemRef.current;
    activeItemRef.current = null;
    setItems((prev) => [...prev, finished]);
    setRedoStack([]);
  };

  const handleClearRequest = () => {
    if (items.length > 0 && !confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3500);
      return;
    }
    clearCanvas(true);
    setConfirmClear(false);
  };

  const tools: { id: PlaygroundTool; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'pen', label: 'Pen', icon: PenTool },
    { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
    { id: 'eraser', label: 'Eraser', icon: Eraser },
    { id: 'rect', label: 'Rectangle', icon: Square },
    { id: 'circle', label: 'Circle', icon: Circle },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'sticky', label: 'Sticky note', icon: StickyNote },
  ];

  return (
    <section className="py-20 sm:py-24 md:py-28 bg-white border-b-2 border-[#15162B]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-10">
        <SectionHeading
          title="Go ahead. Draw something."
          description="Try the StudyBoard canvas right here."
        />

        <div className="mt-10 sm:mt-12 max-w-[1040px] mx-auto bg-white border-2 border-[#15162B] rounded-[24px] shadow-[6px_6px_0px_#15162B] overflow-hidden">
          {/* Playground Toolbar */}
          <div className="px-4 py-3 border-b-2 border-[#15162B] bg-[#F8F7F2] flex flex-wrap items-center justify-between gap-3">
            {/* Drawing Tools */}
            <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Playground drawing tools">
              {tools.map((t) => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTool(t.id)}
                    aria-label={t.label}
                    aria-pressed={active}
                    title={t.label}
                    className={`min-w-[38px] min-h-[38px] px-2.5 rounded-xl border-[1.5px] flex items-center justify-center gap-1.5 text-xs font-display font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#3655FF] text-white border-[#15162B]'
                        : 'bg-white text-[#15162B] border-[#DCDDE5] hover:border-[#15162B]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden lg:inline">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Colors, Width & History */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Color Picker */}
              <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-xl border border-[#15162B]">
                {PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={`Color ${c}`}
                    className={`w-5 h-5 rounded-full border border-[#15162B] cursor-pointer transition-transform ${
                      color === c ? 'scale-125 ring-2 ring-[#3655FF] ring-offset-1' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>

              {/* Stroke Width */}
              <div className="hidden sm:flex items-center gap-1 bg-white px-1.5 py-1 rounded-xl border border-[#15162B]">
                {WIDTHS.map((w) => (
                  <button
                    key={w.label}
                    type="button"
                    onClick={() => setStrokeWidth(w.value)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                      strokeWidth === w.value ? 'bg-[#15162B] text-white' : 'text-[#52566B] hover:text-[#15162B]'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              {/* Undo / Redo / Clear */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={undo}
                  disabled={items.length === 0}
                  aria-label="Undo"
                  className="min-w-[36px] min-h-[36px] rounded-xl border border-[#15162B] bg-white flex items-center justify-center text-[#15162B] disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={redoStack.length === 0}
                  aria-label="Redo"
                  className="min-w-[36px] min-h-[36px] rounded-xl border border-[#15162B] bg-white flex items-center justify-center text-[#15162B] disabled:opacity-40 cursor-pointer"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClearRequest}
                  className={`min-h-[36px] px-2.5 rounded-xl border border-[#15162B] text-xs font-display font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    confirmClear
                      ? 'bg-[#FF7464] text-white'
                      : 'bg-white text-[#15162B] hover:bg-[#FFDAD5]'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{confirmClear ? 'Confirm clear?' : 'Clear'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Canvas */}
          <div
            ref={wrapperRef}
            className="relative h-[320px] sm:h-[380px] sb-dot-grid bg-white overflow-hidden"
          >
            {/* Subtle Handwritten Prompt */}
            {showTemplate && (
              <div className="pointer-events-none absolute top-4 left-5 z-10 flex items-center gap-3">
                <span className="font-handwritten text-2xl sm:text-3xl font-bold text-[#15162B] bg-[#FFF4AD]/90 px-3 py-0.5 rounded-lg border border-[#15162B]/30">
                  Can you complete this diagram?
                </span>
              </div>
            )}

            {!showTemplate && items.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm font-mono text-[#52566B]">
                Blank canvas — draw anywhere!
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowTemplate((s) => !s)}
              className="absolute top-4 right-4 z-10 px-2.5 py-1 rounded-lg bg-white/95 border border-[#DCDDE5] hover:border-[#15162B] text-[11px] font-mono text-[#52566B] hover:text-[#15162B] cursor-pointer"
            >
              {showTemplate ? 'Hide starter' : 'Show starter'}
            </button>

            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full touch-none cursor-crosshair block"
              aria-label="Interactive local drawing playground canvas"
            />

            {/* Inline Floating Input for Text & Sticky Notes */}
            {pendingInput && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = pendingInput.value.trim();
                  if (trimmed) {
                    setItems((prev) => [
                      ...prev,
                      {
                        id: `${Date.now()}`,
                        type: pendingInput.type,
                        color: pendingInput.type === 'sticky' ? '#FFF4AD' : color,
                        width: pendingInput.type === 'sticky' ? 2 : strokeWidth,
                        alpha: 1,
                        start: pendingInput.pt,
                        text: trimmed,
                      },
                    ]);
                    setRedoStack([]);
                  }
                  setPendingInput(null);
                }}
                className="absolute z-20 flex items-center gap-1.5 bg-white border-2 border-[#15162B] rounded-xl p-1.5 shadow-[3px_3px_0px_#15162B]"
                style={{
                  left: Math.min(Math.max(12, pendingInput.pt.x - 60), 280),
                  top: Math.min(Math.max(12, pendingInput.pt.y - 20), 260),
                }}
              >
                <input
                  autoFocus
                  type="text"
                  value={pendingInput.value}
                  onChange={(e) =>
                    setPendingInput((prev) => (prev ? { ...prev, value: e.target.value } : null))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setPendingInput(null);
                  }}
                  placeholder={pendingInput.type === 'sticky' ? 'Sticky note...' : 'Label text...'}
                  className="w-32 sm:w-40 px-2 py-1 text-xs font-sans text-[#15162B] bg-[#F8F7F2] rounded-lg border border-[#DCDDE5] focus:outline-none focus:border-[#3655FF]"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 bg-[#3655FF] text-white text-xs font-display font-semibold rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </form>
            )}
          </div>

          {/* Contextual Conversion Bar revealed after first drawing */}
          {hasDrawn && (
            <div className="px-5 py-3.5 bg-[#EAF0FF] border-t-2 border-[#15162B] flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="font-display font-semibold text-sm sm:text-base text-[#15162B]">
                Want to draw with your friends?
              </span>
              <PrimaryButton
                size="sm"
                showArrow={false}
                onClick={() => {
                  trackEvent('playground_cta_clicked');
                  onStartRoom();
                }}
              >
                <span>Create a shared room</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
