import React, { useState, useRef, useEffect } from 'react';
import type { Editor } from '@tldraw/tldraw';
import { DefaultColorStyle, DefaultSizeStyle, DefaultDashStyle, GeoShapeGeoStyle } from '@tldraw/tlschema';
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
  Check,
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
  onRequestDraw?: () => void;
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
  onRequestDraw,
  drawRequestSent = false,
  drawRequestFeedback = null,
}) => {
  const [shapesMenuOpen, setShapesMenuOpen] = useState(false);
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const [selectedShape, setSelectedShape] = useState('rectangle');
  const [selectedColor, setSelectedColor] = useState<WhiteboardColor>('black');
  const [selectedSize, setSelectedSize] = useState<WhiteboardSize>('m');
  const [selectedDash, setSelectedDash] = useState<WhiteboardDash>('draw');

  const shapesRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);

  // Close flyouts on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (shapesRef.current && !shapesRef.current.contains(e.target as Node)) {
        setShapesMenuOpen(false);
      }
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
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

  // When participant does not have draw permission (Locked Mode)
  if (!canDraw) {
    return (
      <aside className="fixed md:absolute left-4 top-1/2 -translate-y-1/2 z-30 select-none flex flex-col gap-2 font-sans">
        <div className="bg-[#F8F7F2] border-2 border-[#15162B] shadow-[3px_3px_0px_#15162B] rounded-2xl p-3 flex flex-col items-center gap-2 max-w-[140px] text-center">
          <div className="w-8 h-8 rounded-xl bg-[#FFF4AD] border-[1.5px] border-[#15162B] flex items-center justify-center text-[#15162B]">
            <Lock className="w-4 h-4 text-[#15162B]" />
          </div>

          <div className="text-xs font-display font-bold text-[#15162B] leading-tight">
            View only
          </div>

          <button
            onClick={onRequestDraw}
            disabled={drawRequestSent}
            className="w-full min-h-[36px] py-1.5 px-2.5 bg-[#3655FF] text-white hover:bg-[#2444EE] disabled:bg-[#DCDDE5] disabled:text-[#52566B] border-[1.5px] border-[#15162B] shadow-[2px_2px_0px_#15162B] rounded-xl text-xs font-display font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer disabled:cursor-default"
          >
            {drawRequestSent ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#FFDB35]" />
                <span>Sent</span>
              </>
            ) : (
              <>
                <Hand className="w-3.5 h-3.5" />
                <span>Request to draw</span>
              </>
            )}
          </button>
        </div>

        {drawRequestFeedback && (
          <div className="bg-[#15162B] text-white text-xs font-display px-3 py-1.5 rounded-xl border border-white/20 shadow-md">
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
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${
            activeTool === 'select'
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
          className={`hidden md:flex w-9 h-9 rounded-xl transition-all cursor-pointer items-center justify-center shrink-0 ${
            activeTool === 'hand'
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
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${
            activeTool === 'draw'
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
          className={`hidden sm:flex w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer items-center justify-center shrink-0 ${
            activeTool === 'highlight'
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
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${
            activeTool === 'eraser'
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
            className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${
              isGeoActive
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
                    className={`w-9 h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                      isSelected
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
          className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${
            activeTool === 'text'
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
          className={`hidden sm:flex w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer items-center justify-center shrink-0 ${
            activeTool === 'note'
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
            onClick={() => setPaletteMenuOpen((prev) => !prev)}
            className={`w-10 h-10 md:w-9 md:h-9 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 ${
              paletteMenuOpen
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

          {/* Contextual Tool Settings Popover (opens right on desktop, above on mobile) */}
          {paletteMenuOpen && (
            <div className="fixed md:absolute bottom-28 left-1/2 -translate-x-1/2 md:translate-x-0 md:bottom-auto md:left-14 md:top-0 bg-[#F8F7F2] border-2 border-[#15162B] shadow-[4px_4px_0px_#15162B] rounded-2xl p-3.5 z-40 w-56 animate-in fade-in zoom-in-95 duration-100 space-y-3.5">
              {/* Color Selection */}
              <div>
                <span className="text-[10px] font-mono font-bold text-[#444654] uppercase tracking-wider block mb-2">
                  Color
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => handleColorChange(c.value)}
                      className={`w-7 h-7 rounded-lg border-2 border-[#15162B] flex items-center justify-center transition-transform cursor-pointer ${c.bgClass} ${
                        selectedColor === c.value
                          ? 'ring-2 ring-[#3355FF] ring-offset-2 scale-110 shadow-sm'
                          : 'hover:scale-105'
                      }`}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>

              {/* Stroke Size Selection */}
              <div className="border-t-2 border-[#15162B]/10 pt-2.5">
                <span className="text-[10px] font-mono font-bold text-[#444654] uppercase tracking-wider block mb-2">
                  Stroke Size
                </span>
                <div className="flex items-center justify-between bg-white p-1 rounded-xl border-2 border-[#15162B]">
                  {SIZES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => handleSizeChange(s.value)}
                      className={`p-1.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                        selectedSize === s.value
                          ? 'bg-[#3355FF] text-white shadow-xs'
                          : 'text-[#444654] hover:text-[#15162B]'
                      }`}
                      title={s.label}
                    >
                      <div className={`rounded-full bg-current ${s.dotSize}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Dash Style Selection */}
              <div className="border-t-2 border-[#15162B]/10 pt-2.5">
                <span className="text-[10px] font-mono font-bold text-[#444654] uppercase tracking-wider block mb-2">
                  Dash Style
                </span>
                <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl border-2 border-[#15162B]">
                  {DASH_STYLES.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => handleDashChange(d.value)}
                      className={`py-1.5 px-1 rounded-lg flex items-center justify-center text-xs transition-colors cursor-pointer ${
                        selectedDash === d.value
                          ? 'bg-[#3355FF] text-white font-bold'
                          : 'text-[#444654] hover:text-[#15162B]'
                      }`}
                      title={d.label}
                    >
                      <div className={d.lineClass} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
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
