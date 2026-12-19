import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Editor } from '@tldraw/tldraw';
import { DefaultColorStyle, DefaultSizeStyle, DefaultDashStyle, GeoShapeGeoStyle } from '@tldraw/tlschema';
import type { DrawRequestState } from '../../hooks/use-room-presence';
import {
  MousePointer,
  PenTool,
  Highlighter,
  Eraser,
  Square,
  Circle,
  Triangle,
  Diamond,
  ArrowRight,
  Type,
  StickyNote,
  Undo2,
  Redo2,
  Palette,
  Minus,
  Lock,
  Hand,
  Clock,
  AlertCircle,
  Loader2,
  MoreHorizontal,
} from 'lucide-react';

export type ActiveTool =
  | 'select'
  | 'draw'
  | 'highlight'
  | 'eraser'
  | 'geo'
  | 'text'
  | 'note'
  | 'arrow'
  | 'line';

export type WhiteboardColor =
  | 'black'
  | 'grey'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'orange'
  | 'red'
  | 'violet';

export type WhiteboardSize = 's' | 'm' | 'l' | 'xl';
export type WhiteboardDash = 'draw' | 'solid' | 'dashed' | 'dotted';

interface WhiteboardToolbarProps {
  editor: Editor | null;
  activeTool: string;
  onToolSelect: (tool: string, geoType?: string) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  canDraw?: boolean;
  isPresenceConnected?: boolean;
  onRequestDraw?: () => void;
  drawRequestState?: DrawRequestState;
  drawRequestSent?: boolean;
  drawRequestFeedback?: string | null;
}

// Curated StudySync Color Palette
const COLORS: { name: string; value: WhiteboardColor; bgClass: string }[] = [
  { name: 'black', value: 'black', bgClass: 'bg-[#15162B]' },
  { name: 'grey', value: 'grey', bgClass: 'bg-[#444654]' },
  { name: 'blue', value: 'blue', bgClass: 'bg-[#3355FF]' },
  { name: 'green', value: 'green', bgClass: 'bg-[#00AA72]' },
  { name: 'yellow', value: 'yellow', bgClass: 'bg-[#FFDD33]' },
  { name: 'orange', value: 'orange', bgClass: 'bg-[#FF9900]' },
  { name: 'red', value: 'red', bgClass: 'bg-[#FF5B4C]' },
  { name: 'violet', value: 'violet', bgClass: 'bg-[#8A3FFC]' },
];

// Stroke sizes
const SIZES: { label: string; value: WhiteboardSize; dotSize: string }[] = [
  { label: 'small', value: 's', dotSize: 'w-1.5 h-1.5' },
  { label: 'medium', value: 'm', dotSize: 'w-2.5 h-2.5' },
  { label: 'large', value: 'l', dotSize: 'w-3.5 h-3.5' },
  { label: 'extra large', value: 'xl', dotSize: 'w-4.5 h-4.5' },
];

// Stroke dash patterns
const DASH_STYLES: { label: string; value: WhiteboardDash; lineClass: string }[] = [
  { label: 'solid', value: 'solid', lineClass: 'border-t-2 border-current w-5' },
  { label: 'dashed', value: 'dashed', lineClass: 'border-t-2 border-dashed border-current w-5' },
  { label: 'dotted', value: 'dotted', lineClass: 'border-t-2 border-dotted border-current w-5' },
  { label: 'draw', value: 'draw', lineClass: 'border-t-2 border-current w-5 italic font-mono' },
];

const SHAPES = [
  { id: 'rectangle', label: 'rectangle', icon: Square, geoType: 'rectangle' },
  { id: 'ellipse', label: 'ellipse', icon: Circle, geoType: 'ellipse' },
  { id: 'triangle', label: 'triangle', icon: Triangle, geoType: 'triangle' },
  { id: 'diamond', label: 'diamond', icon: Diamond, geoType: 'diamond' },
  { id: 'arrow', label: 'arrow', icon: ArrowRight, geoType: undefined },
  { id: 'line', label: 'line', icon: Minus, geoType: undefined },
];

export const WhiteboardToolbar: React.FC<WhiteboardToolbarProps> = ({
  editor,
  activeTool,
  onToolSelect,
  canUndo = true,
  canRedo = true,
  canDraw = true,
  isPresenceConnected = true,
  onRequestDraw,
  drawRequestState = 'idle',
  drawRequestSent = false,
  drawRequestFeedback = null,
}) => {
  const [shapesMenuOpen, setShapesMenuOpen] = useState(false);
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const [selectedShape, setSelectedShape] = useState('rectangle');
  const [selectedColor, setSelectedColor] = useState<WhiteboardColor>('black');
  const [selectedSize, setSelectedSize] = useState<WhiteboardSize>('m');
  const [selectedDash, setSelectedDash] = useState<WhiteboardDash>('draw');
  const [palettePos, setPalettePos] = useState<{ top: number; left: number; isMobile: boolean } | null>(null);

  const shapesRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const paletteBtnRef = useRef<HTMLButtonElement>(null);
  const palettePortalRef = useRef<HTMLDivElement>(null);

  const updatePalettePosition = () => {
    const btn = paletteBtnRef.current;
    if (!btn) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw < 640) {
      setPalettePos({ top: 0, left: 0, isMobile: true });
      return;
    }
    const rect = btn.getBoundingClientRect();
    const panelH = palettePortalRef.current?.offsetHeight || 295;
    const panelW = 256;
    const margin = 16;
    const left = Math.min(rect.right + 12, vw - panelW - margin);
    const top = Math.min(Math.max(margin + 60, rect.top - panelH / 2 + rect.height / 2), vh - panelH - margin);
    setPalettePos({ top, left, isMobile: false });
  };

  useLayoutEffect(() => {
    if (!paletteMenuOpen) return;
    updatePalettePosition();
  }, [paletteMenuOpen]);

  useEffect(() => {
    if (!paletteMenuOpen) return;
    const onResize = () => updatePalettePosition();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPaletteMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [paletteMenuOpen]);

  // Close flyouts on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (shapesRef.current && !shapesRef.current.contains(target)) {
        setShapesMenuOpen(false);
      }
      if (
        paletteRef.current &&
        !paletteRef.current.contains(target) &&
        (!palettePortalRef.current || !palettePortalRef.current.contains(target))
      ) {
        setPaletteMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShapeSelect = (shapeId: string) => {
    setSelectedShape(shapeId);
    setShapesMenuOpen(false);
    if (shapeId === 'arrow') {
      onToolSelect('arrow');
    } else if (shapeId === 'line') {
      onToolSelect('line');
    } else {
      onToolSelect('geo', shapeId);
      if (editor) {
        editor.setStyleForNextShapes(GeoShapeGeoStyle, shapeId as any);
        editor.setStyleForSelectedShapes(GeoShapeGeoStyle, shapeId as any);
      }
    }
  };

  const handleColorChange = (color: WhiteboardColor) => {
    setSelectedColor(color);
    if (editor) {
      editor.setStyleForNextShapes(DefaultColorStyle, color as any);
      editor.setStyleForSelectedShapes(DefaultColorStyle, color as any);
    }
  };

  const handleSizeChange = (size: WhiteboardSize) => {
    setSelectedSize(size);
    if (editor) {
      editor.setStyleForNextShapes(DefaultSizeStyle, size as any);
      editor.setStyleForSelectedShapes(DefaultSizeStyle, size as any);
    }
  };

  const handleDashChange = (dash: WhiteboardDash) => {
    setSelectedDash(dash);
    if (editor) {
      editor.setStyleForNextShapes(DefaultDashStyle, dash as any);
      editor.setStyleForSelectedShapes(DefaultDashStyle, dash as any);
    }
  };

  const handleUndo = () => {
    if (editor) {
      editor.undo();
    }
  };

  const handleRedo = () => {
    if (editor) {
      editor.redo();
    }
  };

  // Compact View-Only & Drawing Permission Dock
  if (!canDraw) {
    const effectiveState = !isPresenceConnected
      ? 'offline'
      : drawRequestState !== 'idle'
        ? drawRequestState
        : drawRequestSent
          ? 'pending'
          : 'idle';

    return (
      <aside className="fixed bottom-16 left-1/2 -translate-x-1/2 md:translate-x-0 md:bottom-auto md:absolute md:left-4 md:top-1/2 md:-translate-y-1/2 z-30 select-none font-sans">
        <div className="bg-white border-[1.5px] border-[#15162B] shadow-[3px_3px_0px_#15162B] rounded-[12px] px-3 py-2 flex md:flex-col items-center gap-2.5 md:w-[144px]">
          <div className="flex items-center gap-1.5 text-xs font-display font-semibold text-[#15162B]">
            <Lock className="w-3.5 h-3.5 text-[#52566B] shrink-0" aria-hidden="true" />
            <span>View only</span>
          </div>

          {effectiveState === 'offline' ? (
            <span className="text-[11px] font-display font-medium text-[#C42616] text-center leading-snug">
              Reconnect to request
            </span>
          ) : effectiveState === 'sending' ? (
            <div className="w-full py-1.5 px-2.5 bg-[#EAF0FF] text-[#3655FF] rounded-lg border border-[#3655FF]/30 text-[11px] font-display font-semibold flex items-center justify-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
              <span>Sending...</span>
            </div>
          ) : effectiveState === 'pending' ? (
            <div className="w-full py-1.5 px-2.5 bg-[#FFF4AD] text-[#15162B] rounded-lg border border-[#15162B]/30 text-[11px] font-display font-semibold flex items-center justify-center gap-1.5">
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Waiting...</span>
            </div>
          ) : effectiveState === 'declined' || effectiveState === 'failed' ? (
            <div className="flex flex-col items-center gap-1.5 w-full">
              <span className="inline-flex items-center gap-1 text-[11px] font-display font-medium text-[#C42616]">
                <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{effectiveState === 'declined' ? 'Declined' : 'Failed'}</span>
              </span>
              <button
                type="button"
                onClick={onRequestDraw}
                className="w-full min-h-[32px] py-1 px-2.5 bg-[#3655FF] hover:bg-[#2444EE] text-white border border-[#15162B] rounded-lg text-[11px] font-display font-semibold cursor-pointer transition-colors"
              >
                Try again
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequestDraw}
              className="w-full min-h-[34px] py-1.5 px-2.5 bg-[#3655FF] hover:bg-[#2444EE] text-white border-[1.5px] border-[#15162B] shadow-[2px_2px_0px_#15162B] rounded-lg text-xs font-display font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Hand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Request to draw</span>
            </button>
          )}
        </div>

        {drawRequestFeedback && effectiveState === 'idle' && (
          <div className="mt-2 bg-[#15162B] text-white text-[11px] font-display px-2.5 py-1 rounded-lg text-center">
            {drawRequestFeedback}
          </div>
        )}
      </aside>
    );
  }

  const isGeoActive = activeTool === 'geo' || activeTool === 'arrow' || activeTool === 'line';

  return (
    <aside
      data-tour="drawing-toolbar"
      aria-label="Whiteboard drawing toolbar"
      className="fixed bottom-16 left-1/2 -translate-x-1/2 md:translate-x-0 md:bottom-auto md:absolute md:left-4 md:top-1/2 md:-translate-y-1/2 z-30 select-none flex md:flex-col gap-1.5 font-sans max-w-[95vw] md:max-h-[82vh]"
    >
      {/* Main Floating Toolbar: horizontal on mobile, vertical on desktop */}
      <div className="flex flex-row md:flex-col items-center gap-1 bg-white/95 backdrop-blur-xs p-1.5 rounded-2xl border-2 border-[#15162B] shadow-[3px_3px_0px_#15162B] overflow-x-auto md:overflow-visible">
        {/* GROUP 1: Navigation (Select & Hand/Pan) */}
        <button
          onClick={() => onToolSelect('select')}
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${activeTool === 'select'
            ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
            : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
            }`}
          title="Select (V)"
          aria-label="Select (V)"
          aria-pressed={activeTool === 'select'}
        >
          <MousePointer className="w-[18px] h-[18px]" />
        </button>

        <button
          onClick={() => onToolSelect('hand')}
          className={`hidden md:flex w-9 h-9 rounded-xl transition-all cursor-pointer items-center justify-center shrink-0 ${activeTool === 'hand'
            ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
            : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
            }`}
          title="Hand / Pan (H)"
          aria-label="Hand / Pan"
          aria-pressed={activeTool === 'hand'}
        >
          <Hand className="w-[18px] h-[18px]" />
        </button>

        <div className="hidden md:block w-6 h-px bg-[#DCDDE5] my-0.5" />

        {/* GROUP 2: Drawing (Pen, Highlighter, Eraser) */}
        <button
          onClick={() => onToolSelect('draw')}
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${activeTool === 'draw'
            ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
            : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
            }`}
          title="Pen (D)"
          aria-label="Pen"
          aria-pressed={activeTool === 'draw'}
        >
          <PenTool className="w-[18px] h-[18px]" />
        </button>

        <button
          onClick={() => onToolSelect('highlight')}
          className={`hidden sm:flex w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer items-center justify-center shrink-0 ${activeTool === 'highlight'
            ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
            : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
            }`}
          title="Highlighter"
          aria-label="Highlighter"
          aria-pressed={activeTool === 'highlight'}
        >
          <Highlighter className="w-[18px] h-[18px]" />
        </button>

        <button
          onClick={() => onToolSelect('eraser')}
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${activeTool === 'eraser'
            ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
            : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
            }`}
          title="Eraser (E)"
          aria-label="Eraser"
          aria-pressed={activeTool === 'eraser'}
        >
          <Eraser className="w-[18px] h-[18px]" />
        </button>

        <div className="hidden md:block w-6 h-px bg-[#DCDDE5] my-0.5" />

        {/* GROUP 3: Creation (Shapes, Text, Sticky note) */}
        <div className="relative" ref={shapesRef}>
          <button
            onClick={() => {
              setShapesMenuOpen((prev) => !prev);
              if (!isGeoActive) {
                handleShapeSelect(selectedShape);
              }
            }}
            className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${isGeoActive
              ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
              : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
              }`}
            title="Shapes (R)"
            aria-label="Shapes"
            aria-expanded={shapesMenuOpen}
          >
            {selectedShape === 'ellipse' ? (
              <Circle className="w-[18px] h-[18px]" />
            ) : selectedShape === 'triangle' ? (
              <Triangle className="w-[18px] h-[18px]" />
            ) : selectedShape === 'diamond' ? (
              <Diamond className="w-[18px] h-[18px]" />
            ) : selectedShape === 'arrow' ? (
              <ArrowRight className="w-[18px] h-[18px]" />
            ) : selectedShape === 'line' ? (
              <Minus className="w-[18px] h-[18px]" />
            ) : (
              <Square className="w-[18px] h-[18px]" />
            )}
          </button>

          {/* Shapes flyout menu (opens right of left rail on desktop, above on mobile) */}
          {shapesMenuOpen && (
            <div className="fixed md:absolute bottom-28 left-1/2 -translate-x-1/2 md:translate-x-0 md:bottom-auto md:left-14 md:top-0 bg-[#F8F7F2] border-2 border-[#15162B] shadow-[4px_4px_0px_#15162B] rounded-2xl p-2 flex items-center gap-1.5 z-40 animate-in fade-in zoom-in-95 duration-100">
              {SHAPES.map((shape) => {
                const Icon = shape.icon;
                const isSelected = selectedShape === shape.id;
                return (
                  <button
                    key={shape.id}
                    onClick={() => handleShapeSelect(shape.id)}
                    className={`w-9 h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center ${isSelected
                      ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
                      : 'text-[#15162B] hover:bg-white border border-transparent'
                      }`}
                    title={shape.label}
                    aria-label={shape.label}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          onClick={() => onToolSelect('text')}
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${activeTool === 'text'
            ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
            : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
            }`}
          title="Text (T)"
          aria-label="Text"
          aria-pressed={activeTool === 'text'}
        >
          <Type className="w-[18px] h-[18px]" />
        </button>

        <button
          onClick={() => onToolSelect('note')}
          className={`hidden sm:flex w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer items-center justify-center shrink-0 ${activeTool === 'note'
            ? 'bg-[#3655FF] text-white border-[1.5px] border-[#15162B]'
            : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
            }`}
          title="Sticky note (N)"
          aria-label="Sticky note"
          aria-pressed={activeTool === 'note'}
        >
          <StickyNote className="w-[18px] h-[18px]" />
        </button>

        <div className="hidden md:block w-6 h-px bg-[#DCDDE5] my-0.5" />

        {/* GROUP 4: Appearance & Tool Settings */}
        <div className="relative" ref={paletteRef}>
          <button
            ref={paletteBtnRef}
            onClick={() => setPaletteMenuOpen((prev) => !prev)}
            className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${paletteMenuOpen
              ? 'bg-[#FFDB35] text-[#15162B] border-[1.5px] border-[#15162B]'
              : 'text-[#15162B] hover:bg-[#F8F7F2] border border-transparent'
              }`}
            title="Colour & stroke settings"
            aria-label="Colour & stroke settings"
            aria-expanded={paletteMenuOpen}
          >
            <Palette className="w-[18px] h-[18px] hidden md:block" />
            <MoreHorizontal className="w-[18px] h-[18px] md:hidden" />
          </button>

          {/* Portal-Rendered Tool Settings Panel (never clipped by toolbar or canvas) */}
          {paletteMenuOpen &&
            typeof document !== 'undefined' &&
            createPortal(
              <div
                ref={palettePortalRef}
                role="dialog"
                aria-label="Colour and stroke settings"
                style={
                  palettePos && !palettePos.isMobile
                    ? { top: palettePos.top, left: palettePos.left }
                    : undefined
                }
                className={
                  palettePos?.isMobile
                    ? 'fixed inset-x-4 bottom-20 z-50 bg-[#F8F7F2] border-2 border-[#15162B] shadow-[5px_5px_0px_#15162B] rounded-2xl p-4 space-y-3.5 max-h-[65vh] overflow-y-auto'
                    : 'fixed z-50 w-[256px] max-h-[calc(100vh-32px)] overflow-y-auto bg-[#F8F7F2] border-2 border-[#15162B] shadow-[4px_4px_0px_#15162B] rounded-2xl p-4 space-y-3.5'
                }
              >
                {/* Colour Swatches */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-display font-semibold text-[#15162B]">
                      Colour
                    </span>
                    <span className="text-[11px] font-mono text-[#52566B] capitalize">
                      {selectedColor}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => handleColorChange(c.value)}
                        className={`w-8 h-8 rounded-lg border-2 border-[#15162B] flex items-center justify-center transition-transform cursor-pointer ${c.bgClass} ${selectedColor === c.value
                          ? 'ring-2 ring-[#3655FF] ring-offset-2 scale-105'
                          : 'hover:scale-105'
                          }`}
                        title={c.name}
                        aria-label={`Colour ${c.name}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Stroke Width Slider + Numeric Value + Live Preview */}
                <div className="border-t border-[#DCDDE5] pt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-display font-semibold text-[#15162B]">
                      Stroke width
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#3655FF]">
                      {selectedSize === 's' ? '2px' : selectedSize === 'm' ? '4px' : selectedSize === 'l' ? '6px' : '10px'}
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={SIZES.findIndex((s) => s.value === selectedSize)}
                    onChange={(e) => {
                      const idx = Number(e.target.value);
                      const chosen = SIZES[idx];
                      if (chosen) handleSizeChange(chosen.value);
                    }}
                    aria-label="Stroke width"
                    className="w-full accent-[#3655FF] cursor-pointer"
                  />

                  <div className="mt-2 h-6 bg-white border border-[#DCDDE5] rounded-lg flex items-center justify-center px-3">
                    <div
                      className="w-full rounded-full bg-[#15162B]"
                      style={{
                        height:
                          selectedSize === 's'
                            ? '2px'
                            : selectedSize === 'm'
                              ? '4px'
                              : selectedSize === 'l'
                                ? '6px'
                                : '10px',
                      }}
                    />
                  </div>
                </div>

                {/* Dash Style Selection */}
                <div className="border-t border-[#DCDDE5] pt-3">
                  <span className="text-xs font-display font-semibold text-[#15162B] block mb-2">
                    Stroke style
                  </span>
                  <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl border-[1.5px] border-[#15162B]">
                    {DASH_STYLES.map((d) => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => handleDashChange(d.value)}
                        className={`py-1.5 px-1 rounded-lg flex items-center justify-center text-xs transition-colors cursor-pointer ${selectedDash === d.value
                          ? 'bg-[#3655FF] text-white font-bold'
                          : 'text-[#52566B] hover:text-[#15162B]'
                          }`}
                        title={d.label}
                        aria-label={`Stroke style ${d.label}`}
                      >
                        <div className={d.lineClass} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>,
              document.body
            )}
        </div>

        {/* 9. Undo */}
        <button
          onClick={handleUndo}
          disabled={!canUndo}
          className="p-2 rounded-xl text-[#15162B] hover:bg-white hover:border-[#15162B]/20 border border-transparent transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-4 h-4" />
          <span className="sr-only">undo</span>
        </button>

        {/* 10. Redo */}
        <button
          onClick={handleRedo}
          disabled={!canRedo}
          className="p-2 rounded-xl text-[#15162B] hover:bg-white hover:border-[#15162B]/20 border border-transparent transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="w-4 h-4" />
          <span className="sr-only">redo</span>
        </button>
      </div>
    </aside>
  );
};
