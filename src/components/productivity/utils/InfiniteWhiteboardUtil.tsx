import React, { useRef, useState, useEffect } from 'react';
import { Pen, Square, Circle, ArrowRight, Eraser, RotateCcw, Download, Sparkles } from 'lucide-react';

type Tool = 'pen' | 'rect' | 'circle' | 'arrow' | 'eraser';

interface Point {
  x: number;
  y: number;
}

const COLORS = [
  { id: 'slate', hex: '#0f172a' },
  { id: 'indigo', hex: '#6366f1' },
  { id: 'emerald', hex: '#10b981' },
  { id: 'rose', hex: '#f43f5e' },
  { id: 'amber', hex: '#f59e0b' }
];

export const InfiniteWhiteboardUtil: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTool, setActiveTool] = useState<Tool>('pen');
  const [strokeColor, setStrokeColor] = useState('#6366f1');
  const [strokeWidth] = useState(2.5);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<Point>({ x: 0, y: 0 });
  const [snapshot, setSnapshot] = useState<ImageData | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Restore saved board state
    const saved = localStorage.getItem('sankalp_util_whiteboard');
    if (saved) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = saved;
    }
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getPos(e);
    setStartPos(pos);
    setIsDrawing(true);

    setSnapshot(ctx.getImageData(0, 0, canvas.width, canvas.height));

    if (activeTool === 'pen' || activeTool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.strokeStyle = activeTool === 'eraser' ? '#ffffff' : strokeColor;
      ctx.lineWidth = activeTool === 'eraser' ? 16 : strokeWidth;
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getPos(e);

    if (activeTool === 'pen' || activeTool === 'eraser') {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (snapshot) {
      // Restore before drawing shape preview
      ctx.putImageData(snapshot, 0, 0);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;

      if (activeTool === 'rect') {
        ctx.strokeRect(startPos.x, startPos.y, pos.x - startPos.x, pos.y - startPos.y);
      } else if (activeTool === 'circle') {
        ctx.beginPath();
        const rx = Math.abs(pos.x - startPos.x) / 2;
        const ry = Math.abs(pos.y - startPos.y) / 2;
        const cx = Math.min(startPos.x, pos.x) + rx;
        const cy = Math.min(startPos.y, pos.y) + ry;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (activeTool === 'arrow') {
        ctx.beginPath();
        ctx.moveTo(startPos.x, startPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        // Arrow head
        const angle = Math.atan2(pos.y - startPos.y, pos.x - startPos.x);
        const headLen = 12;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(pos.x - headLen * Math.cos(angle - Math.PI / 6), pos.y - headLen * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(pos.x - headLen * Math.cos(angle + Math.PI / 6), pos.y - headLen * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      }
    }
  };

  const stopDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      localStorage.setItem('sankalp_util_whiteboard', canvas.toDataURL());
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    localStorage.removeItem('sankalp_util_whiteboard');
  };

  const downloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `whiteboard_${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-4">
      {/* Header and Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Infinite Whiteboard & Concept Canvas
          </h2>
        </div>

        {/* Tools Selector */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B0F15] rounded-xl">
          {[
            { id: 'pen', icon: Pen, label: 'Pen' },
            { id: 'rect', icon: Square, label: 'Rectangle' },
            { id: 'circle', icon: Circle, label: 'Circle' },
            { id: 'arrow', icon: ArrowRight, label: 'Arrow' },
            { id: 'eraser', icon: Eraser, label: 'Eraser' }
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id as Tool)}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                activeTool === t.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={t.label}
            >
              <t.icon size={15} />
            </button>
          ))}
        </div>

        {/* Color Palette */}
        <div className="flex items-center gap-1.5">
          {COLORS.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setStrokeColor(c.hex)}
              className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                strokeColor === c.hex ? 'scale-125 ring-2 ring-indigo-500/50' : 'border-transparent'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCanvas}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B0F15] hover:bg-rose-500/10 hover:text-rose-500 text-slate-500 cursor-pointer transition-colors"
            title="Clear Board"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            onClick={downloadPNG}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download size={14} />
            <span>Export PNG</span>
          </button>
        </div>
      </div>

      {/* Canvas Drawing Surface */}
      <div className="rounded-2xl bg-white dark:bg-[#080B0F] border border-slate-200 dark:border-[#1E293B] shadow-inner overflow-hidden relative">
        <canvas
          ref={canvasRef}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
          className="w-full h-[520px] cursor-crosshair touch-none block"
        />
      </div>
    </div>
  );
};
