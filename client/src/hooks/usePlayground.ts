import { useState, useRef, useCallback, useEffect } from 'react';

export type PlaygroundTool = 'pen' | 'highlighter' | 'eraser' | 'rect' | 'circle' | 'text' | 'sticky';

export interface PlaygroundItem {
  id: string;
  type: 'stroke' | 'rect' | 'circle' | 'text' | 'sticky';
  color: string;
  width: number;
  alpha: number;
  points?: { x: number; y: number }[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  text?: string;
}

export function usePlayground() {
  const [tool, setTool] = useState<PlaygroundTool>('pen');
  const [color, setColor] = useState<string>('#3655FF');
  const [strokeWidth, setStrokeWidth] = useState<number>(3.5);
  const [items, setItems] = useState<PlaygroundItem[]>([]);
  const [redoStack, setRedoStack] = useState<PlaygroundItem[]>([]);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [showTemplate, setShowTemplate] = useState(true);

  const activeItemRef = useRef<PlaygroundItem | null>(null);
  const isDrawingRef = useRef(false);

  const undo = useCallback(() => {
    setItems((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r, last]);
      return prev.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setItems((i) => [...i, next]);
      return prev.slice(0, -1);
    });
  }, []);

  const clearCanvas = useCallback((removeTemplate = false) => {
    setItems([]);
    setRedoStack([]);
    if (removeTemplate) {
      setShowTemplate(false);
    }
  }, []);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Y
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [undo, redo]);

  return {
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
  };
}
