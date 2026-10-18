import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Lock, 
  Unlock, 
  Hand, 
  MousePointer, 
  Square, 
  Circle, 
  ArrowRight, 
  Minus, 
  Pencil, 
  Type, 
  Image as ImageIcon, 
  Eraser, 
  BookOpen, 
  Menu, 
  Plus, 
  Undo2, 
  Redo2, 
  HelpCircle, 
  Download, 
  Upload, 
  Trash2, 
  Info, 
  Code2, 
  Check, 
  X,
  FileCode,
  FileImage
} from 'lucide-react';

export type WhiteboardTool = 
  | 'hand'
  | 'select'
  | 'rectangle'
  | 'diamond'
  | 'ellipse'
  | 'arrow'
  | 'line'
  | 'draw'
  | 'text'
  | 'image'
  | 'eraser';

export interface WhiteboardElement {
  id: string;
  type: 'rectangle' | 'diamond' | 'ellipse' | 'arrow' | 'line' | 'draw' | 'text' | 'image';
  x: number;
  y: number;
  width: number;
  height: number;
  strokeColor: string;
  backgroundColor: string;
  strokeWidth: number;
  seed: number;
  points?: { x: number; y: number }[];
  text?: string;
  imageUrl?: string;
}

// Sketchy hand-drawn line helper
function drawSketchyLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const normalX = -dy / len;
  const normalY = dx / len;

  for (let pass = 0; pass < 2; pass++) {
    const s1 = Math.sin(seed + pass * 2.1) * 1.5;
    const s2 = Math.cos(seed + pass * 3.4) * 1.5;
    const midX = (x1 + x2) / 2 + normalX * s1;
    const midY = (y1 + y2) / 2 + normalY * s1;

    ctx.beginPath();
    ctx.moveTo(x1 + (pass > 0 ? s2 * 0.4 : 0), y1 + (pass > 0 ? s1 * 0.4 : 0));
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.stroke();
  }
}

// Sketchy rectangle helper
function drawSketchyRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number
) {
  drawSketchyLine(ctx, x, y, x + w, y, seed);
  drawSketchyLine(ctx, x + w, y, x + w, y + h, seed + 1);
  drawSketchyLine(ctx, x + w, y + h, x, y + h, seed + 2);
  drawSketchyLine(ctx, x, y + h, x, y, seed + 3);
}

// Sketchy diamond helper
function drawSketchyDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number
) {
  const midX = x + w / 2;
  const midY = y + h / 2;
  drawSketchyLine(ctx, midX, y, x + w, midY, seed);
  drawSketchyLine(ctx, x + w, midY, midX, y + h, seed + 1);
  drawSketchyLine(ctx, midX, y + h, x, midY, seed + 2);
  drawSketchyLine(ctx, x, midY, midX, y, seed + 3);
}

// Sketchy ellipse helper
function drawSketchyEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number
) {
  const rx = Math.abs(w) / 2;
  const ry = Math.abs(h) / 2;
  const cx = x + rx;
  const cy = y + ry;

  for (let pass = 0; pass < 2; pass++) {
    const offset = (Math.sin(seed + pass) * 1.2);
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(1, rx + offset), Math.max(1, ry - offset), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Sketchy arrow helper
function drawSketchyArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number
) {
  drawSketchyLine(ctx, x1, y1, x2, y2, seed);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLen = 14;
  const a1 = angle - Math.PI / 6;
  const a2 = angle + Math.PI / 6;
  drawSketchyLine(ctx, x2, y2, x2 - headLen * Math.cos(a1), y2 - headLen * Math.sin(a1), seed + 4);
  drawSketchyLine(ctx, x2, y2, x2 - headLen * Math.cos(a2), y2 - headLen * Math.sin(a2), seed + 5);
}

export const InfiniteWhiteboardUtil: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Core state
  const [elements, setElements] = useState<WhiteboardElement[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_whiteboard_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // History for undo/redo
  const [history, setHistory] = useState<WhiteboardElement[][]>(() => [[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Tool & Canvas state
  const [activeTool, setActiveTool] = useState<WhiteboardTool>('hand');
  const [isToolLocked, setIsToolLocked] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  
  // Viewport / Pan & Zoom
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  // Style attributes
  const [strokeColor, setStrokeColor] = useState('#E2E8F0');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [transparentBg, setTransparentBg] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  // Interaction states
  const [isInteracting, setIsInteracting] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [currentDraft, setCurrentDraft] = useState<WhiteboardElement | null>(null);
  const [draggingElementStart, setDraggingElementStart] = useState<{ x: number; y: number } | null>(null);

  // Modals & Popups
  const [showLibrary, setShowLibrary] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [textPrompt, setTextPrompt] = useState<{ x: number; y: number } | null>(null);
  const [textInputVal, setTextInputVal] = useState('');

  // Top header button toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // Record history snapshot
  const pushHistory = useCallback((newElements: WhiteboardElement[]) => {
    setHistory(prev => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, newElements];
    });
    setHistoryIndex(prev => prev + 1);
    try {
      localStorage.setItem('sankalp_util_whiteboard_data', JSON.stringify(newElements));
    } catch (e) {
      console.error(e);
    }
  }, [historyIndex]);

  const updateElementsAndSave = useCallback((newElements: WhiteboardElement[]) => {
    setElements(newElements);
    pushHistory(newElements);
  }, [pushHistory]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      const past = history[nextIndex] || [];
      setElements(past);
      localStorage.setItem('sankalp_util_whiteboard_data', JSON.stringify(past));
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      const future = history[nextIndex] || [];
      setElements(future);
      localStorage.setItem('sankalp_util_whiteboard_data', JSON.stringify(future));
    }
  }, [history, historyIndex]);

  // Screen to Canvas coordinate conversion
  const screenToCanvas = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const screenX = clientX - rect.left;
    const screenY = clientY - rect.top;
    return {
      x: (screenX - panOffset.x) / zoom,
      y: (screenY - panOffset.y) / zoom
    };
  }, [panOffset, zoom]);

  // Main Render Loop
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear background
    ctx.fillStyle = '#12161A';
    ctx.fillRect(0, 0, width, height);

    // Draw subtle grid if enabled
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 24 * zoom;
      const startX = panOffset.x % gridSize;
      const startY = panOffset.y % gridSize;

      ctx.beginPath();
      for (let x = startX; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = startY; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Apply viewport transform
    ctx.translate(panOffset.x, panOffset.y);
    ctx.scale(zoom, zoom);

    // Render all elements
    const renderList = currentDraft ? [...elements, currentDraft] : elements;

    for (const el of renderList) {
      ctx.save();
      ctx.strokeStyle = el.strokeColor || '#E2E8F0';
      ctx.fillStyle = el.strokeColor || '#E2E8F0';
      ctx.lineWidth = el.strokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (el.type === 'rectangle') {
        drawSketchyRect(ctx, el.x, el.y, el.width, el.height, el.seed);
      } else if (el.type === 'diamond') {
        drawSketchyDiamond(ctx, el.x, el.y, el.width, el.height, el.seed);
      } else if (el.type === 'ellipse') {
        drawSketchyEllipse(ctx, el.x, el.y, el.width, el.height, el.seed);
      } else if (el.type === 'arrow') {
        drawSketchyArrow(ctx, el.x, el.y, el.x + el.width, el.y + el.height, el.seed);
      } else if (el.type === 'line') {
        drawSketchyLine(ctx, el.x, el.y, el.x + el.width, el.y + el.height, el.seed);
      } else if (el.type === 'draw' && el.points && el.points.length > 0) {
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        for (let i = 1; i < el.points.length; i++) {
          const xc = (el.points[i - 1].x + el.points[i].x) / 2;
          const yc = (el.points[i - 1].y + el.points[i].y) / 2;
          ctx.quadraticCurveTo(el.points[i - 1].x, el.points[i - 1].y, xc, yc);
        }
        ctx.stroke();
      } else if (el.type === 'text' && el.text) {
        ctx.font = '16px "Virgil", "Segoe UI", system-ui, sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillText(el.text, el.x, el.y);
      }

      // Draw selection boundary if selected
      if (selectedElementId === el.id) {
        ctx.strokeStyle = '#6965DB';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        const pad = 6;
        ctx.strokeRect(el.x - pad, el.y - pad, el.width + pad * 2, el.height + pad * 2);
        ctx.setLineDash([]);
      }

      ctx.restore();
    }

    ctx.restore();
  }, [panOffset, zoom, elements, currentDraft, selectedElementId, showGrid]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Window resize observer
  useEffect(() => {
    const handleResize = () => renderCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [renderCanvas]);

  // Keyboard Shortcuts (1-9, shortcuts)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture when typing in inputs or text fields
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === '1') setActiveTool('select');
      else if (e.key === '2') setActiveTool('rectangle');
      else if (e.key === '3') setActiveTool('diamond');
      else if (e.key === '4') setActiveTool('ellipse');
      else if (e.key === '5') setActiveTool('arrow');
      else if (e.key === '6') setActiveTool('line');
      else if (e.key === '7') setActiveTool('draw');
      else if (e.key === '8') setActiveTool('text');
      else if (e.key === '9') setActiveTool('image');
      else if (e.key === '0') setActiveTool('eraser');
      else if (e.key === 'h' || e.key === 'H') setActiveTool('hand');
      else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElementId) {
          e.preventDefault();
          const filtered = elements.filter(el => el.id !== selectedElementId);
          setSelectedElementId(null);
          updateElementsAndSave(filtered);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, elements, handleUndo, handleRedo, updateElementsAndSave]);

  // Mouse & Wheel Handlers for Pan / Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      // Zoom centered at cursor
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      const newZoom = Math.min(3.0, Math.max(0.2, zoom * zoomFactor));

      setPanOffset({
        x: mouseX - (mouseX - panOffset.x) * (newZoom / zoom),
        y: mouseY - (mouseY - panOffset.y) * (newZoom / zoom)
      });
      setZoom(newZoom);
    } else {
      // Pan
      setPanOffset(prev => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY
      }));
    }
  };

  // Pointer Down
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = screenToCanvas(e.clientX, e.clientY);
    setIsInteracting(true);
    setDragStart({ x: e.clientX, y: e.clientY });

    if (activeTool === 'hand' || e.button === 1) {
      // Hand pan mode
      return;
    }

    if (activeTool === 'select') {
      // Hit testing: find top-most element
      const hit = [...elements].reverse().find(el => {
        const pad = 10;
        const minX = Math.min(el.x, el.x + el.width) - pad;
        const maxX = Math.max(el.x, el.x + el.width) + pad;
        const minY = Math.min(el.y, el.y + el.height) - pad;
        const maxY = Math.max(el.y, el.y + el.height) + pad;
        return coords.x >= minX && coords.x <= maxX && coords.y >= minY && coords.y <= maxY;
      });

      if (hit) {
        setSelectedElementId(hit.id);
        setDraggingElementStart({ x: hit.x, y: hit.y });
      } else {
        setSelectedElementId(null);
      }
      return;
    }

    if (activeTool === 'eraser') {
      const hit = [...elements].reverse().find(el => {
        const pad = 12;
        const minX = Math.min(el.x, el.x + el.width) - pad;
        const maxX = Math.max(el.x, el.x + el.width) + pad;
        const minY = Math.min(el.y, el.y + el.height) - pad;
        const maxY = Math.max(el.y, el.y + el.height) + pad;
        return coords.x >= minX && coords.x <= maxX && coords.y >= minY && coords.y <= maxY;
      });
      if (hit) {
        const filtered = elements.filter(el => el.id !== hit.id);
        updateElementsAndSave(filtered);
      }
      return;
    }

    if (activeTool === 'text') {
      setTextPrompt(coords);
      setTextInputVal('');
      return;
    }

    // Creating shapes or drawing
    const seed = Math.floor(Math.random() * 10000);
    const newEl: WhiteboardElement = {
      id: Date.now().toString(),
      type: activeTool === 'draw' ? 'draw' : (activeTool as any),
      x: coords.x,
      y: coords.y,
      width: 0,
      height: 0,
      strokeColor,
      backgroundColor: 'transparent',
      strokeWidth,
      seed,
      points: activeTool === 'draw' ? [coords] : undefined
    };
    setCurrentDraft(newEl);
  };

  // Pointer Move
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isInteracting) return;

    if (activeTool === 'hand' || e.buttons === 4 || !dragStart) {
      if (dragStart) {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        setPanOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
        setDragStart({ x: e.clientX, y: e.clientY });
      }
      return;
    }

    const coords = screenToCanvas(e.clientX, e.clientY);

    if (activeTool === 'select' && selectedElementId && draggingElementStart && dragStart) {
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;
      setElements(prev => prev.map(el => {
        if (el.id !== selectedElementId) return el;
        if (el.points) {
          const shiftedPoints = el.points.map(pt => ({ x: pt.x + dx, y: pt.y + dy }));
          return { ...el, x: el.x + dx, y: el.y + dy, points: shiftedPoints };
        }
        return { ...el, x: el.x + dx, y: el.y + dy };
      }));
      setDragStart({ x: e.clientX, y: e.clientY });
      return;
    }

    if (currentDraft) {
      if (currentDraft.type === 'draw' && currentDraft.points) {
        setCurrentDraft({
          ...currentDraft,
          points: [...currentDraft.points, coords]
        });
      } else {
        const w = coords.x - currentDraft.x;
        const h = coords.y - currentDraft.y;
        setCurrentDraft({
          ...currentDraft,
          width: w,
          height: h
        });
      }
    }
  };

  // Pointer Up
  const handlePointerUp = () => {
    setIsInteracting(false);
    setDragStart(null);
    setDraggingElementStart(null);

    if (currentDraft) {
      let finalElement = currentDraft;
      // If draw points exist, compute bounding box
      if (finalElement.type === 'draw' && finalElement.points && finalElement.points.length > 1) {
        const xs = finalElement.points.map(p => p.x);
        const ys = finalElement.points.map(p => p.y);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);
        finalElement = {
          ...finalElement,
          x: minX,
          y: minY,
          width: maxX - minX,
          height: maxY - minY
        };
      }

      // Add to elements list if it has substance
      if (
        (finalElement.type === 'draw' && finalElement.points && finalElement.points.length > 1) ||
        Math.hypot(finalElement.width, finalElement.height) > 4
      ) {
        const updated = [...elements, finalElement];
        updateElementsAndSave(updated);
        setSelectedElementId(finalElement.id);
      }
      setCurrentDraft(null);

      // Reset to selection tool if not locked
      if (!isToolLocked && activeTool !== 'draw') {
        setActiveTool('select');
      }
    }
  };

  // Handle Text Submission
  const handleSaveText = () => {
    if (!textPrompt || !textInputVal.trim()) {
      setTextPrompt(null);
      return;
    }
    const seed = Math.floor(Math.random() * 10000);
    const newEl: WhiteboardElement = {
      id: Date.now().toString(),
      type: 'text',
      x: textPrompt.x,
      y: textPrompt.y,
      width: textInputVal.length * 10,
      height: 24,
      strokeColor,
      backgroundColor: 'transparent',
      strokeWidth,
      seed,
      text: textInputVal.trim()
    };
    updateElementsAndSave([...elements, newEl]);
    setTextPrompt(null);
    setTextInputVal('');
    if (!isToolLocked) setActiveTool('select');
  };

  // Export PNG
  const handleExportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Determine bounding box
    let minX = 0;
    let minY = 0;
    let maxX = canvas.width;
    let maxY = canvas.height;

    if (elements.length > 0) {
      const xs: number[] = [];
      const ys: number[] = [];
      elements.forEach(el => {
        xs.push(el.x, el.x + el.width);
        ys.push(el.y, el.y + el.height);
        if (el.points) {
          el.points.forEach(pt => {
            xs.push(pt.x);
            ys.push(pt.y);
          });
        }
      });
      minX = Math.min(...xs) - 40;
      minY = Math.min(...ys) - 40;
      maxX = Math.max(...xs) + 40;
      maxY = Math.max(...ys) + 40;
    }

    const exportW = Math.max(400, maxX - minX);
    const exportH = Math.max(300, maxY - minY);

    const offscreen = document.createElement('canvas');
    offscreen.width = exportW;
    offscreen.height = exportH;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    if (!transparentBg) {
      ctx.fillStyle = '#12161A';
      ctx.fillRect(0, 0, exportW, exportH);
    }

    ctx.translate(-minX, -minY);

    for (const el of elements) {
      ctx.save();
      ctx.strokeStyle = el.strokeColor || '#E2E8F0';
      ctx.fillStyle = el.strokeColor || '#E2E8F0';
      ctx.lineWidth = el.strokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (el.type === 'rectangle') {
        drawSketchyRect(ctx, el.x, el.y, el.width, el.height, el.seed);
      } else if (el.type === 'diamond') {
        drawSketchyDiamond(ctx, el.x, el.y, el.width, el.height, el.seed);
      } else if (el.type === 'ellipse') {
        drawSketchyEllipse(ctx, el.x, el.y, el.width, el.height, el.seed);
      } else if (el.type === 'arrow') {
        drawSketchyArrow(ctx, el.x, el.y, el.x + el.width, el.y + el.height, el.seed);
      } else if (el.type === 'line') {
        drawSketchyLine(ctx, el.x, el.y, el.x + el.width, el.y + el.height, el.seed);
      } else if (el.type === 'draw' && el.points) {
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        for (let i = 1; i < el.points.length; i++) {
          const xc = (el.points[i - 1].x + el.points[i].x) / 2;
          const yc = (el.points[i - 1].y + el.points[i].y) / 2;
          ctx.quadraticCurveTo(el.points[i - 1].x, el.points[i - 1].y, xc, yc);
        }
        ctx.stroke();
      } else if (el.type === 'text' && el.text) {
        ctx.font = '16px "Virgil", "Segoe UI", system-ui, sans-serif';
        ctx.textBaseline = 'top';
        ctx.fillText(el.text, el.x, el.y);
      }

      ctx.restore();
    }

    const a = document.createElement('a');
    a.href = offscreen.toDataURL('image/png');
    a.download = `whiteboard_${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Export SVG
  const handleExportSVG = () => {
    let minX = 0, minY = 0, maxX = 800, maxY = 600;
    if (elements.length > 0) {
      const xs: number[] = [];
      const ys: number[] = [];
      elements.forEach(el => {
        xs.push(el.x, el.x + el.width);
        ys.push(el.y, el.y + el.height);
      });
      minX = Math.min(...xs) - 40;
      minY = Math.min(...ys) - 40;
      maxX = Math.max(...xs) + 40;
      maxY = Math.max(...ys) + 40;
    }
    const w = maxX - minX;
    const h = maxY - minY;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${w} ${h}" width="${w}" height="${h}">\n`;
    if (!transparentBg) {
      svg += `  <rect x="${minX}" y="${minY}" width="${w}" height="${h}" fill="#12161A" />\n`;
    }

    elements.forEach(el => {
      const color = el.strokeColor || '#E2E8F0';
      const strokeW = el.strokeWidth || 2;
      if (el.type === 'rectangle') {
        svg += `  <rect x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" fill="none" stroke="${color}" stroke-width="${strokeW}" rx="3" />\n`;
      } else if (el.type === 'ellipse') {
        svg += `  <ellipse cx="${el.x + el.width / 2}" cy="${el.y + el.height / 2}" rx="${Math.abs(el.width / 2)}" ry="${Math.abs(el.height / 2)}" fill="none" stroke="${color}" stroke-width="${strokeW}" />\n`;
      } else if (el.type === 'line' || el.type === 'arrow') {
        svg += `  <line x1="${el.x}" y1="${el.y}" x2="${el.x + el.width}" y2="${el.y + el.height}" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="round" />\n`;
      } else if (el.type === 'draw' && el.points && el.points.length > 0) {
        const d = el.points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        svg += `  <path d="${d}" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" />\n`;
      } else if (el.type === 'text' && el.text) {
        svg += `  <text x="${el.x}" y="${el.y + 16}" fill="${color}" font-family="system-ui, sans-serif" font-size="16">${el.text}</text>\n`;
      }
    });
    svg += `</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whiteboard_${new Date().toISOString().slice(0, 10)}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Save .excalidraw
  const handleSaveExcalidraw = () => {
    const payload = {
      type: 'excalidraw',
      version: 2,
      source: 'https://aisankalp.vercel.app',
      elements: elements.map(el => ({
        ...el,
        angle: 0,
        opacity: 100,
        groupIds: [],
        boundElements: null
      })),
      appState: {
        viewBackgroundColor: transparentBg ? 'transparent' : '#12161A',
        gridSize: 20
      },
      files: {}
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whiteboard_${new Date().toISOString().slice(0, 10)}.excalidraw`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Load .excalidraw
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.elements)) {
          const loaded: WhiteboardElement[] = parsed.elements.map((el: any) => ({
            id: el.id || Date.now().toString() + Math.random(),
            type: el.type === 'freedraw' ? 'draw' : el.type || 'rectangle',
            x: el.x || 0,
            y: el.y || 0,
            width: el.width || 100,
            height: el.height || 60,
            strokeColor: el.strokeColor || '#E2E8F0',
            backgroundColor: el.backgroundColor || 'transparent',
            strokeWidth: el.strokeWidth || 2,
            seed: el.seed || Math.floor(Math.random() * 10000),
            points: el.points || undefined,
            text: el.text || undefined
          }));
          updateElementsAndSave(loaded);
        }
      } catch (err) {
        console.error('Failed to parse .excalidraw file:', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Clear Board
  const handleClearBoard = () => {
    if (window.confirm('Are you sure you want to clear the entire whiteboard?')) {
      updateElementsAndSave([]);
      setSelectedElementId(null);
    }
  };

  // Add Library Item
  const handleInsertLibraryItem = (preset: 'card' | 'decision' | 'circle_node' | 'sticky') => {
    const center = screenToCanvas(
      (canvasRef.current?.clientWidth || 800) / 2,
      (canvasRef.current?.clientHeight || 600) / 2
    );
    const seed = Math.floor(Math.random() * 10000);

    let newEl: WhiteboardElement;
    if (preset === 'card') {
      newEl = {
        id: Date.now().toString(),
        type: 'rectangle',
        x: center.x - 70,
        y: center.y - 40,
        width: 140,
        height: 80,
        strokeColor,
        backgroundColor: 'transparent',
        strokeWidth: 2,
        seed
      };
    } else if (preset === 'decision') {
      newEl = {
        id: Date.now().toString(),
        type: 'diamond',
        x: center.x - 60,
        y: center.y - 45,
        width: 120,
        height: 90,
        strokeColor,
        backgroundColor: 'transparent',
        strokeWidth: 2,
        seed
      };
    } else if (preset === 'circle_node') {
      newEl = {
        id: Date.now().toString(),
        type: 'ellipse',
        x: center.x - 45,
        y: center.y - 45,
        width: 90,
        height: 90,
        strokeColor,
        backgroundColor: 'transparent',
        strokeWidth: 2,
        seed
      };
    } else {
      // Sticky Note
      newEl = {
        id: Date.now().toString(),
        type: 'rectangle',
        x: center.x - 60,
        y: center.y - 60,
        width: 120,
        height: 120,
        strokeColor: '#F59E0B',
        backgroundColor: 'transparent',
        strokeWidth: 2,
        seed
      };
    }

    updateElementsAndSave([...elements, newEl]);
    setSelectedElementId(newEl.id);
    setShowLibrary(false);
  };

  const handleCopySnippet = () => {
    const snippet = '<iframe src="https://infinite-whiteboard.utils.com?embed=1" style="width:100%; height:700px; border:1px solid #ccc; border-radius:8px" title="Infinite Whiteboard"></iframe>';
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className={`w-full max-w-5xl mx-auto space-y-4 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#141A22] p-6 overflow-y-auto max-w-none' : ''}`}>
      {/* Hidden file input for .excalidraw loading */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".excalidraw,.json"
        className="hidden"
        onChange={handleFileChange}
      />
      {/* Hidden image input */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = (evt) => {
            const dataUrl = evt.target?.result as string;
            const center = screenToCanvas(400, 300);
            const newEl: WhiteboardElement = {
              id: Date.now().toString(),
              type: 'image',
              x: center.x - 100,
              y: center.y - 75,
              width: 200,
              height: 150,
              strokeColor: 'transparent',
              backgroundColor: 'transparent',
              strokeWidth: 1,
              seed: 1,
              imageUrl: dataUrl
            };
            updateElementsAndSave([...elements, newEl]);
          };
          reader.readAsDataURL(file);
          e.target.value = '';
        }}
      />

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            Infinite Whiteboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            An infinite-canvas whiteboard for sketching, diagrams, and brainstorming with a natural hand-drawn style. Drop shapes, arrows, and text anywhere, pan and zoom endlessly, then export your board as a PNG or SVG. Everything runs locally in your browser.
          </p>
        </div>

        {/* Top-right utility action icons */}
        <div className="flex items-center gap-1 text-slate-400 self-end sm:self-start">
          <button 
            type="button"
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title="Split view"
          >
            <Columns2 size={16} />
          </button>
          <button 
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button 
            type="button"
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isBookmarked ? 'text-amber-400' : 'hover:text-slate-200'}`}
            title="Bookmark"
          >
            <Bookmark size={16} className={isBookmarked ? 'fill-amber-400' : ''} />
          </button>
          <button 
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isStarred ? 'text-amber-400' : 'hover:text-slate-200'}`}
            title="Star"
          >
            <Star size={16} className={isStarred ? 'fill-amber-400' : ''} />
          </button>
        </div>
      </div>

      {/* CANVAS SECTION HEADING & AUTOSAVE BADGE */}
      <div className="flex items-center justify-between pt-1">
        <h2 className="text-base font-semibold text-slate-100">
          Canvas
        </h2>
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Auto-saved locally</span>
        </div>
      </div>

      {/* INFINITE CANVAS CONTAINER */}
      <div 
        ref={containerRef}
        className="relative w-full h-[580px] rounded-xl border border-[#414441] bg-[#12161A] overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onWheel={handleWheel}
          className={`w-full h-full block touch-none ${
            activeTool === 'hand' 
              ? 'cursor-grab active:cursor-grabbing' 
              : activeTool === 'select' 
                ? 'cursor-default' 
                : 'cursor-crosshair'
          }`}
        />

        {/* TOP-LEFT HAMBURGER MENU BUTTON */}
        <div className="absolute top-3 left-3 z-10">
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="w-9 h-9 rounded-lg bg-[#1E2530] text-slate-300 hover:text-white hover:bg-[#2a2b2a] border border-[#414441] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            title="Canvas Options"
          >
            <Menu size={16} />
          </button>

          {/* Menu Dropdown */}
          {showMenu && (
            <div className="absolute top-11 left-0 w-52 p-2 rounded-xl bg-[#1E2530] border border-[#414441] shadow-2xl space-y-2 z-20 text-xs">
              <div className="px-2 py-1 font-semibold text-slate-400 border-b border-[#414441]">
                Canvas Settings
              </div>
              <button
                type="button"
                onClick={() => { setShowGrid(!showGrid); setShowMenu(false); }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-[#2a2b2a] text-slate-200 flex items-center justify-between cursor-pointer"
              >
                <span>Grid Background</span>
                {showGrid && <Check size={14} className="text-emerald-400" />}
              </button>
              <div className="px-2 py-1 border-t border-[#414441]">
                <div className="text-[11px] text-slate-400 mb-1.5">Stroke Color</div>
                <div className="flex items-center gap-1.5">
                  {['#E2E8F0', '#F87171', '#34D399', '#60A5FA', '#FBBF24', '#A78BFA'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => { setStrokeColor(c); setShowMenu(false); }}
                      className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                        strokeColor === c ? 'scale-125 border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="px-2 py-1 border-t border-[#414441]">
                <div className="text-[11px] text-slate-400 mb-1.5">Stroke Width</div>
                <div className="flex items-center gap-2">
                  {[1, 2, 4].map(w => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => { setStrokeWidth(w); setShowMenu(false); }}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        strokeWidth === w ? 'bg-indigo-600 text-white' : 'bg-[#2a2b2a] text-slate-300'
                      }`}
                    >
                      {w}px
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* TOP-CENTER FLOATING TOOLBAR */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-0.5 bg-[#1E2530] border border-[#414441] p-1 rounded-xl shadow-xl">
          {/* Lock Tool */}
          <button
            type="button"
            onClick={() => setIsToolLocked(!isToolLocked)}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
              isToolLocked ? 'text-amber-400 bg-[#2a2b2a]' : 'text-slate-400 hover:text-slate-200'
            }`}
            title={isToolLocked ? 'Tool locked (keeps active)' : 'Lock tool'}
          >
            {isToolLocked ? <Lock size={15} /> : <Unlock size={15} />}
          </button>

          {/* Hand / Pan Tool */}
          <button
            type="button"
            onClick={() => setActiveTool('hand')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer ${
              activeTool === 'hand' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Hand (Pan canvas) [H]"
          >
            <Hand size={15} />
          </button>

          {/* Selection Tool (1) */}
          <button
            type="button"
            onClick={() => setActiveTool('select')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'select' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Selection [1]"
          >
            <div className="flex items-center">
              <MousePointer size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">1</span>
            </div>
          </button>

          {/* Rectangle (2) */}
          <button
            type="button"
            onClick={() => setActiveTool('rectangle')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'rectangle' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Rectangle [2]"
          >
            <div className="flex items-center">
              <Square size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">2</span>
            </div>
          </button>

          {/* Diamond (3) */}
          <button
            type="button"
            onClick={() => setActiveTool('diamond')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'diamond' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Diamond [3]"
          >
            <div className="flex items-center">
              <span className="text-base font-bold leading-none rotate-45 inline-block">◇</span>
              <span className="text-[9px] opacity-60 ml-0.5">3</span>
            </div>
          </button>

          {/* Ellipse (4) */}
          <button
            type="button"
            onClick={() => setActiveTool('ellipse')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'ellipse' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Ellipse [4]"
          >
            <div className="flex items-center">
              <Circle size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">4</span>
            </div>
          </button>

          {/* Arrow (5) */}
          <button
            type="button"
            onClick={() => setActiveTool('arrow')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'arrow' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Arrow [5]"
          >
            <div className="flex items-center">
              <ArrowRight size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">5</span>
            </div>
          </button>

          {/* Line (6) */}
          <button
            type="button"
            onClick={() => setActiveTool('line')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'line' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Line [6]"
          >
            <div className="flex items-center">
              <Minus size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">6</span>
            </div>
          </button>

          {/* Pencil (7) */}
          <button
            type="button"
            onClick={() => setActiveTool('draw')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'draw' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Draw / Freehand [7]"
          >
            <div className="flex items-center">
              <Pencil size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">7</span>
            </div>
          </button>

          {/* Text (8) */}
          <button
            type="button"
            onClick={() => setActiveTool('text')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'text' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Text [8]"
          >
            <div className="flex items-center">
              <Type size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">8</span>
            </div>
          </button>

          {/* Image (9) */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'image' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Insert image [9]"
          >
            <div className="flex items-center">
              <ImageIcon size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">9</span>
            </div>
          </button>

          {/* Eraser (0) */}
          <button
            type="button"
            onClick={() => setActiveTool('eraser')}
            className={`p-2 rounded-lg text-xs transition-colors cursor-pointer relative ${
              activeTool === 'eraser' ? 'bg-[#6965DB] text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-[#2a2b2a]'
            }`}
            title="Eraser [0]"
          >
            <div className="flex items-center">
              <Eraser size={15} />
              <span className="text-[9px] opacity-60 ml-0.5">0</span>
            </div>
          </button>
        </div>

        {/* TOP-RIGHT LIBRARY BUTTON */}
        <div className="absolute top-3 right-3 z-10">
          <button
            type="button"
            onClick={() => setShowLibrary(!showLibrary)}
            className="px-3 py-1.5 rounded-lg bg-[#1E2530] text-slate-300 hover:text-white hover:bg-[#2a2b2a] border border-[#414441] flex items-center gap-1.5 text-xs font-medium shadow-lg transition-colors cursor-pointer"
          >
            <BookOpen size={14} />
            <span>Library</span>
          </button>

          {/* Library Flyout */}
          {showLibrary && (
            <div className="absolute top-10 right-0 w-56 p-2 rounded-xl bg-[#1E2530] border border-[#414441] shadow-2xl space-y-1.5 z-20 text-xs">
              <div className="px-2 py-1 font-semibold text-slate-400 border-b border-[#414441]">
                Template Elements
              </div>
              <button
                type="button"
                onClick={() => handleInsertLibraryItem('card')}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-[#2a2b2a] text-slate-200 flex items-center gap-2 cursor-pointer"
              >
                <Square size={13} className="text-indigo-400" />
                <span>Process Card</span>
              </button>
              <button
                type="button"
                onClick={() => handleInsertLibraryItem('decision')}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-[#2a2b2a] text-slate-200 flex items-center gap-2 cursor-pointer"
              >
                <span className="text-xs text-amber-400">◇</span>
                <span>Decision Diamond</span>
              </button>
              <button
                type="button"
                onClick={() => handleInsertLibraryItem('circle_node')}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-[#2a2b2a] text-slate-200 flex items-center gap-2 cursor-pointer"
              >
                <Circle size={13} className="text-emerald-400" />
                <span>Node Circle</span>
              </button>
              <button
                type="button"
                onClick={() => handleInsertLibraryItem('sticky')}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-[#2a2b2a] text-slate-200 flex items-center gap-2 cursor-pointer"
              >
                <span className="w-3 h-3 bg-amber-400 rounded-xs inline-block" />
                <span>Sticky Note</span>
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM-LEFT ZOOM & HISTORY CONTROLS */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 bg-[#1E2530] border border-[#414441] px-2 py-1 rounded-xl shadow-xl text-xs text-slate-300">
          <button
            type="button"
            onClick={() => setZoom(prev => Math.max(0.2, prev - 0.1))}
            className="p-1 hover:text-white hover:bg-[#2a2b2a] rounded cursor-pointer transition-colors"
            title="Zoom out"
          >
            <Minus size={13} />
          </button>

          <button
            type="button"
            onClick={() => { setZoom(1); setPanOffset({ x: 0, y: 0 }); }}
            className="px-1.5 py-0.5 hover:text-white hover:bg-[#2a2b2a] rounded font-mono font-medium cursor-pointer transition-colors"
            title="Reset to 100%"
          >
            {zoomPercent}%
          </button>

          <button
            type="button"
            onClick={() => setZoom(prev => Math.min(3.0, prev + 0.1))}
            className="p-1 hover:text-white hover:bg-[#2a2b2a] rounded cursor-pointer transition-colors"
            title="Zoom in"
          >
            <Plus size={13} />
          </button>

          <div className="w-[1px] h-3.5 bg-[#414441] mx-1" />

          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="p-1 hover:text-white hover:bg-[#2a2b2a] rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={13} />
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-1 hover:text-white hover:bg-[#2a2b2a] rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 size={13} />
          </button>
        </div>

        {/* BOTTOM-RIGHT HELP BUTTON */}
        <div className="absolute bottom-3 right-3 z-10">
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="w-8 h-8 rounded-lg bg-[#1E2530] text-slate-400 hover:text-slate-200 hover:bg-[#2a2b2a] border border-[#414441] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
            title="Whiteboard Help & Shortcuts"
          >
            <HelpCircle size={15} />
          </button>

          {/* Help Modal */}
          {showHelp && (
            <div className="absolute bottom-10 right-0 w-72 p-3 rounded-xl bg-[#1E2530] border border-[#414441] shadow-2xl space-y-2 z-20 text-xs text-slate-300">
              <div className="flex items-center justify-between font-semibold text-slate-100 border-b border-[#414441] pb-1.5">
                <span>Keyboard Shortcuts</span>
                <button type="button" onClick={() => setShowHelp(false)} className="cursor-pointer text-slate-400 hover:text-white">
                  <X size={14} />
                </button>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between"><span>Hand / Pan</span><kbd className="px-1 bg-[#141A22] rounded">H or Space</kbd></div>
                <div className="flex justify-between"><span>Selection</span><kbd className="px-1 bg-[#141A22] rounded">1</kbd></div>
                <div className="flex justify-between"><span>Rectangle / Diamond / Ellipse</span><kbd className="px-1 bg-[#141A22] rounded">2 / 3 / 4</kbd></div>
                <div className="flex justify-between"><span>Arrow / Line</span><kbd className="px-1 bg-[#141A22] rounded">5 / 6</kbd></div>
                <div className="flex justify-between"><span>Freehand / Text</span><kbd className="px-1 bg-[#141A22] rounded">7 / 8</kbd></div>
                <div className="flex justify-between"><span>Zoom in / out</span><kbd className="px-1 bg-[#141A22] rounded">Ctrl + Scroll</kbd></div>
                <div className="flex justify-between"><span>Delete selected</span><kbd className="px-1 bg-[#141A22] rounded">Delete</kbd></div>
              </div>
            </div>
          )}
        </div>

        {/* INLINE TEXT ENTRY MODAL / POPUP */}
        {textPrompt && (
          <div 
            className="absolute z-30 p-2 rounded-lg bg-[#1E2530] border border-[#6965DB] shadow-2xl flex items-center gap-1.5"
            style={{
              left: Math.max(10, Math.min(canvasRef.current?.clientWidth || 500 - 220, textPrompt.x * zoom + panOffset.x)),
              top: Math.max(10, Math.min(canvasRef.current?.clientHeight || 400 - 50, textPrompt.y * zoom + panOffset.y))
            }}
          >
            <input
              type="text"
              autoFocus
              value={textInputVal}
              onChange={(e) => setTextInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveText();
                if (e.key === 'Escape') setTextPrompt(null);
              }}
              placeholder="Type text..."
              className="px-2 py-1 rounded bg-[#12161A] border border-slate-600 text-xs text-white outline-none w-44"
            />
            <button
              type="button"
              onClick={handleSaveText}
              className="p-1 rounded bg-[#6965DB] text-white hover:bg-[#5853D0] cursor-pointer"
            >
              <Check size={13} />
            </button>
            <button
              type="button"
              onClick={() => setTextPrompt(null)}
              className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={13} />
            </button>
          </div>
        )}
      </div>

      {/* ACTION CONTROLS BELOW CANVAS */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {/* Export PNG */}
        <button
          type="button"
          onClick={handleExportPNG}
          className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-white text-slate-900 font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
        >
          <FileImage size={14} className="stroke-[2.2]" />
          <span>Export PNG</span>
        </button>

        {/* Export SVG */}
        <button
          type="button"
          onClick={handleExportSVG}
          className="px-4 py-2 rounded-lg bg-[#333D4D] hover:bg-[#3D4A5C] text-slate-100 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <FileCode size={14} />
          <span>Export SVG</span>
        </button>

        {/* Save .excalidraw */}
        <button
          type="button"
          onClick={handleSaveExcalidraw}
          className="px-3.5 py-2 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Download size={13} />
          <span>Save .excalidraw</span>
        </button>

        {/* Load .excalidraw */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3.5 py-2 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Upload size={13} />
          <span>Load .excalidraw</span>
        </button>

        {/* Clear Board */}
        <button
          type="button"
          onClick={handleClearBoard}
          className="px-3.5 py-2 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] hover:text-rose-400 border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Trash2 size={13} />
          <span>Clear Board</span>
        </button>
      </div>

      {/* OPTIONS & TIPS BELOW BUTTONS */}
      <div className="space-y-2 pt-1">
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={transparentBg}
            onChange={(e) => setTransparentBg(e.target.checked)}
            className="rounded border-[#414441] bg-[#2a2b2a] text-indigo-600 focus:ring-0 cursor-pointer"
          />
          <span>Transparent PNG background</span>
        </label>

        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Info size={14} className="shrink-0 text-slate-400" />
          <span>
            Tip: scroll to pan, pinch or <kbd className="px-1.5 py-0.5 rounded bg-[#2a2b2a] border border-[#414441] text-[11px] font-mono text-slate-300">Ctrl</kbd>+scroll to zoom. Press <kbd className="px-1.5 py-0.5 rounded bg-[#2a2b2a] border border-[#414441] text-[11px] font-mono text-slate-300">1</kbd>–<kbd className="px-1.5 py-0.5 rounded bg-[#2a2b2a] border border-[#414441] text-[11px] font-mono text-slate-300">9</kbd> to switch tools.
          </span>
        </div>
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#414441] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          This whiteboard is powered by Excalidraw, an open-source drawing engine that renders every shape with a subtly imperfect, hand-sketched look. The canvas is infinite — pan and zoom in any direction and your diagram grows with you. It runs entirely in your browser; nothing is ever uploaded to a server.
        </p>

        <div className="space-y-2">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Steps</h3>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed pl-1">
            <li>Pick a tool from the toolbar — rectangle, ellipse, arrow, line, freehand, or text — and draw on the canvas.</li>
            <li>Select elements to move, resize, restyle, or connect them with arrows that snap to shapes.</li>
            <li>Scroll to pan and Ctrl+scroll (or pinch) to zoom; the canvas has no edges.</li>
            <li>Click Export PNG or Export SVG to download an image of your board.</li>
          </ul>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Saved automatically</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Your board is written to your browser's <strong className="text-slate-200">localStorage</strong> as you work, so it will still be here when you come back — no account needed. Use <strong className="text-slate-200">Save .excalidraw</strong> to keep a portable copy of the raw scene, and <strong className="text-slate-200">Load .excalidraw</strong> to reopen it later or on another device.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">PNG vs SVG</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            <strong className="text-slate-200">PNG</strong> is a flat raster image, ideal for pasting into docs, chats, and slides. Tick Transparent background for a cut-out with no fill.
          </p>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            <strong className="text-slate-200">SVG</strong> is a vector image that stays crisp at any size and can be re-edited in vector tools like Inkscape or Figma.
          </p>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          <strong className="text-slate-200">Privacy:</strong> Your drawing never leaves your device. All rendering, saving, and exporting happens client-side in JavaScript.
        </p>

        {/* Embed This Util */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
            <Code2 className="w-4 h-4 text-slate-400" />
            <span>Embed This Util</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            You can embed this util on your own site as a widget. Adding <code className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-400 font-mono text-xs">?embed=1</code> to the URL loads a compact version with just the tool itself; no header, menu, or documentation. Paste this snippet into your HTML:
          </p>
          <div className="p-3 rounded-lg bg-[#0D1217] border border-[#414441] text-xs font-mono text-slate-300 overflow-x-auto select-all">
            &lt;iframe src="https://infinite-whiteboard.utils.com?embed=1" style="width:100%; height:700px; border:1px solid #ccc; border-radius:8px" title="Infinite Whiteboard"&gt;&lt;/iframe&gt;
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopySnippet}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              {copiedSnippet ? (
                <>
                  <Check size={13} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied snippet</span>
                </>
              ) : (
                <span>Copy snippet</span>
              )}
            </button>
            <span className="text-xs text-slate-500">Adjust the height to taste.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
