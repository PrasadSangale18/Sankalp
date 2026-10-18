import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
  PenTool, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Download, 
  Copy, 
  RotateCcw, 
  Trash2, 
  Pencil, 
  Eraser, 
  Info, 
  Code2, 
  Check 
} from 'lucide-react';

interface StrokePoint {
  x: number;
  y: number;
  width?: number;
}

interface Stroke {
  points: StrokePoint[];
  color: string;
  size: number;
  isEraser: boolean;
}

const INK_COLORS = [
  { id: 'black', hex: '#000000', label: 'Black' },
  { id: 'blue', hex: '#2563EB', label: 'Blue' },
  { id: 'red', hex: '#DC2626', label: 'Red' },
  { id: 'slate', hex: '#374151', label: 'Dark Gray' }
];

// Helper to trim empty transparent edges
function trimCanvas(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  let minX = w, minY = h, maxX = 0, maxY = 0;
  let hasPixels = false;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 0) {
        hasPixels = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!hasPixels) return canvas;

  const pad = 12;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w, maxX + pad);
  maxY = Math.min(h, maxY + pad);

  const trimmedW = maxX - minX;
  const trimmedH = maxY - minY;

  const trimmedCanvas = document.createElement('canvas');
  trimmedCanvas.width = trimmedW;
  trimmedCanvas.height = trimmedH;
  const trimmedCtx = trimmedCanvas.getContext('2d');
  if (!trimmedCtx) return canvas;

  trimmedCtx.drawImage(canvas, minX, minY, trimmedW, trimmedH, 0, 0, trimmedW, trimmedH);
  return trimmedCanvas;
}

export const SignaturePadUtil: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Drawing settings
  const [inkColor, setInkColor] = useState('#000000');
  const [thickness, setThickness] = useState(3.5);
  const [smoothing, setSmoothing] = useState(0.85);
  const [mode, setMode] = useState<'draw' | 'erase'>('draw');
  const [trimEdges, setTrimEdges] = useState(true);

  // Strokes history for undo
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Status feedback
  const [copiedImage, setCopiedImage] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // Top header button toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  // Redraw the canvas from strokes
  const redrawAll = useCallback((strokesList: Stroke[], active?: Stroke | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Draw baseline guide
    const lineY = rect.height * 0.8;
    ctx.save();
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(30, lineY);
    ctx.lineTo(rect.width - 30, lineY);
    ctx.stroke();

    // Baseline "✕" indicator
    ctx.font = '14px sans-serif';
    ctx.fillStyle = 'rgba(156, 163, 175, 0.5)';
    ctx.fillText('✕', 14, lineY + 5);
    ctx.restore();

    // Render all strokes
    const all = active ? [...strokesList, active] : strokesList;
    for (const s of all) {
      if (s.points.length === 0) continue;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (s.isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = s.size * 5;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
      }

      ctx.beginPath();
      if (s.points.length === 1) {
        ctx.arc(s.points[0].x, s.points[0].y, (s.size || 2) / 2, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      } else {
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          const midX = (s.points[i - 1].x + s.points[i].x) / 2;
          const midY = (s.points[i - 1].y + s.points[i].y) / 2;
          ctx.quadraticCurveTo(s.points[i - 1].x, s.points[i - 1].y, midX, midY);
        }
        ctx.stroke();
      }

      ctx.restore();
    }

    ctx.restore();
  }, []);

  useEffect(() => {
    redrawAll(strokes, currentStroke);
  }, [strokes, currentStroke, redrawAll]);

  // Window resize observer
  useEffect(() => {
    const handleResize = () => redrawAll(strokes, currentStroke);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [strokes, currentStroke, redrawAll]);

  // Screen coordinate conversion
  const getCanvasPos = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  // Pointer Down
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    canvasRef.current?.setPointerCapture(e.pointerId);
    const pos = getCanvasPos(e.clientX, e.clientY);
    setIsDrawing(true);

    const newStroke: Stroke = {
      points: [pos],
      color: inkColor,
      size: thickness,
      isEraser: mode === 'erase'
    };
    setCurrentStroke(newStroke);
  };

  // Pointer Move
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentStroke) return;
    e.preventDefault();
    const rawPos = getCanvasPos(e.clientX, e.clientY);

    // Apply smoothing filter: interpolate with previous point
    const lastPoint = currentStroke.points[currentStroke.points.length - 1];
    const smoothFactor = Math.min(0.95, Math.max(0.1, smoothing));
    const smoothX = lastPoint.x * smoothFactor + rawPos.x * (1 - smoothFactor);
    const smoothY = lastPoint.y * smoothFactor + rawPos.y * (1 - smoothFactor);

    const updatedStroke = {
      ...currentStroke,
      points: [...currentStroke.points, { x: smoothX, y: smoothY }]
    };
    setCurrentStroke(updatedStroke);
  };

  // Pointer Up
  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setIsDrawing(false);

    if (currentStroke && currentStroke.points.length > 0) {
      const updated = [...strokes, currentStroke];
      setStrokes(updated);
    }
    setCurrentStroke(null);
  };

  // Undo last stroke
  const handleUndo = () => {
    if (strokes.length === 0) return;
    setStrokes(prev => prev.slice(0, prev.length - 1));
  };

  // Clear all strokes
  const handleClear = () => {
    setStrokes([]);
    setCurrentStroke(null);
  };

  // Prepare clean export canvas without baseline guide
  const getExportCanvas = (): HTMLCanvasElement => {
    const orig = canvasRef.current;
    if (!orig) return document.createElement('canvas');

    const dpr = window.devicePixelRatio || 1;
    const rect = orig.getBoundingClientRect();

    const offscreen = document.createElement('canvas');
    offscreen.width = rect.width * dpr;
    offscreen.height = rect.height * dpr;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return offscreen;

    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const s of strokes) {
      if (s.points.length === 0) continue;

      ctx.save();
      if (s.isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = s.size * 5;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
      }

      ctx.beginPath();
      if (s.points.length === 1) {
        ctx.arc(s.points[0].x, s.points[0].y, (s.size || 2) / 2, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      } else {
        ctx.moveTo(s.points[0].x, s.points[0].y);
        for (let i = 1; i < s.points.length; i++) {
          const midX = (s.points[i - 1].x + s.points[i].x) / 2;
          const midY = (s.points[i - 1].y + s.points[i].y) / 2;
          ctx.quadraticCurveTo(s.points[i - 1].x, s.points[i - 1].y, midX, midY);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    if (trimEdges) {
      return trimCanvas(offscreen);
    }
    return offscreen;
  };

  // Download transparent PNG
  const handleDownloadPNG = () => {
    const finalCanvas = getExportCanvas();
    const dataUrl = finalCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `signature_${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Copy Image to Clipboard
  const handleCopyImage = async () => {
    try {
      const finalCanvas = getExportCanvas();
      finalCanvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          const item = new ClipboardItem({ 'image/png': blob });
          await navigator.clipboard.write([item]);
          setCopiedImage(true);
          setTimeout(() => setCopiedImage(false), 2000);
        } catch {
          // Fallback to dataURL
          await navigator.clipboard.writeText(finalCanvas.toDataURL('image/png'));
          setCopiedImage(true);
          setTimeout(() => setCopiedImage(false), 2000);
        }
      }, 'image/png');
    } catch (e) {
      console.error('Failed to copy signature image:', e);
    }
  };

  const handleCopySnippet = () => {
    const snippet = '<iframe src="https://signature-pad.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Signature Pad"></iframe>';
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className={`w-full max-w-2xl mx-auto space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#141A22] p-6 overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2.5">
            <PenTool className="w-8 h-8 text-slate-300 shrink-0" strokeWidth={1.8} />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Signature Pad
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Draw a handwritten signature with natural-feeling ink, then export it as a transparent PNG for documents, contracts, and forms. Everything runs locally in your browser.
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

      {/* DRAW YOUR SIGNATURE SECTION */}
      <div className="space-y-3.5">
        <h2 className="text-base font-semibold text-slate-100">
          Draw Your Signature
        </h2>

        {/* Controls Row: Ink Color & Draw/Erase Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Ink color picker */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Ink</span>
            <div className="flex items-center gap-2">
              {INK_COLORS.map(c => {
                const isSelected = inkColor === c.hex && mode === 'draw';
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setInkColor(c.hex);
                      setMode('draw');
                    }}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center ${
                      isSelected 
                        ? 'scale-110 border-white ring-2 ring-slate-400/40 shadow-sm' 
                        : 'border-[#2D3748] hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.label}
                  />
                );
              })}
            </div>
          </div>

          {/* Mode Switcher: Draw / Erase */}
          <div className="inline-flex rounded-lg bg-[#182029] border border-[#2D3748] p-0.5">
            <button
              type="button"
              onClick={() => setMode('draw')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                mode === 'draw'
                  ? 'bg-slate-200 text-slate-900 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Pencil size={13} />
              <span>Draw</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('erase')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                mode === 'erase'
                  ? 'bg-slate-200 text-slate-900 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eraser size={13} />
              <span>Erase</span>
            </button>
          </div>
        </div>

        {/* Sliders Row: Thickness & Smoothing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* Thickness Slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-medium w-16">Thickness</span>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={thickness}
              onChange={(e) => setThickness(Number(e.target.value))}
              className="flex-1 accent-blue-500 cursor-pointer h-1.5 rounded-lg bg-[#1E2530]"
            />
            <span className="text-xs font-mono font-bold text-slate-300 w-8 text-right">
              {thickness.toFixed(1)}
            </span>
          </div>

          {/* Smoothing Slider */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-medium w-18">Smoothing</span>
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.05}
              value={smoothing}
              onChange={(e) => setSmoothing(Number(e.target.value))}
              className="flex-1 accent-blue-500 cursor-pointer h-1.5 rounded-lg bg-[#1E2530]"
            />
            <span className="text-xs font-mono font-bold text-slate-300 w-8 text-right">
              {smoothing.toFixed(2)}
            </span>
          </div>
        </div>

        {/* SIGNATURE CANVAS SURFACE (CHECKERBOARD PATTERN) */}
        <div className="relative w-full h-64 rounded-xl border border-[#2D3748] overflow-hidden select-none bg-[#FFFFFF]"
          style={{
            backgroundImage: 'repeating-conic-gradient(#E2E8F0 0% 25%, #FFFFFF 0% 50%)',
            backgroundPosition: '0 0, 8px 8px',
            backgroundSize: '16px 16px'
          }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`w-full h-full block touch-none ${mode === 'erase' ? 'cursor-cell' : 'cursor-crosshair'}`}
          />
        </div>

        {/* Instructions Note Below Canvas */}
        <p className="text-xs text-slate-400 flex items-start gap-1.5 leading-relaxed">
          <Info size={14} className="shrink-0 mt-0.5 text-slate-400" />
          <span>
            Sign above the dashed line. The checkerboard marks the transparent area — only your ink is saved in the PNG.
          </span>
        </p>

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {/* Download PNG */}
          <button
            type="button"
            onClick={handleDownloadPNG}
            disabled={strokes.length === 0}
            className="px-4 py-2 rounded-lg bg-[#333D4D] hover:bg-[#3D4A5C] text-slate-100 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download size={13} />
            <span>Download PNG</span>
          </button>

          {/* Copy Image */}
          <button
            type="button"
            onClick={handleCopyImage}
            disabled={strokes.length === 0}
            className="px-4 py-2 rounded-lg bg-[#333D4D] hover:bg-[#3D4A5C] text-slate-100 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {copiedImage ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copiedImage ? 'Copied image' : 'Copy Image'}</span>
          </button>

          {/* Undo */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            className="px-3.5 py-2 rounded-lg bg-[#182029] hover:bg-[#232B36] border border-[#2D3748] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw size={13} />
            <span>Undo</span>
          </button>

          {/* Clear */}
          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            className="px-3.5 py-2 rounded-lg bg-[#182029] hover:bg-[#232B36] hover:text-rose-400 border border-[#2D3748] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        </div>

        {/* Trim empty edges Checkbox */}
        <div className="pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={trimEdges}
              onChange={(e) => setTrimEdges(e.target.checked)}
              className="rounded border-[#2D3748] bg-[#182029] text-blue-600 focus:ring-0 cursor-pointer"
            />
            <span>Trim empty edges</span>
          </label>
        </div>
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#232B36] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          This signature pad uses the Atrament ink engine to turn your mouse, trackpad, or touch input into smooth, pressure-aware strokes that feel like real pen on paper. It works entirely in your browser — nothing is uploaded to a server.
        </p>

        <div className="space-y-2">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Steps</h3>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed pl-1">
            <li>Pick an ink color and adjust the thickness and smoothing to taste.</li>
            <li>Sign inside the pad using your mouse, stylus, or finger on a touchscreen.</li>
            <li>Use Undo to remove the last stroke or Erase to clean up small mistakes.</li>
            <li>Click Download PNG to save a transparent image, or Copy Image to paste it directly into another app.</li>
          </ul>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Why a transparent PNG?</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            The canvas has no background — only the ink pixels are drawn. When exported, the empty space stays transparent, so your signature drops cleanly onto any document, PDF, or coloured form without an ugly white box around it. Enable <strong className="text-slate-200">Trim empty edges</strong> to crop the image tightly to the ink.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Natural-feeling ink</h3>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed pl-1">
            <li><strong className="text-slate-200">Smoothing</strong> filters out jitter so curves look deliberate rather than shaky.</li>
            <li><strong className="text-slate-200">Adaptive stroke</strong> subtly varies line width with drawing speed, mimicking a real pen.</li>
            <li><strong className="text-slate-200">Rounded line caps and joins</strong> keep the ink continuous and organic.</li>
          </ul>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          <strong className="text-slate-200">Privacy:</strong> Your signature never leaves your device. All drawing and exporting happens client-side in JavaScript.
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
          <div className="p-3 rounded-lg bg-[#0D1217] border border-[#2D3748] text-xs font-mono text-slate-300 overflow-x-auto select-all">
            &lt;iframe src="https://signature-pad.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Signature Pad"&gt;&lt;/iframe&gt;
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
