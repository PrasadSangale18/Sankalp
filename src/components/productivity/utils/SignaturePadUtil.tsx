import React, { useRef, useState, useEffect } from 'react';
import { PenTool, Download, RotateCcw } from 'lucide-react';

const COLORS = [
  { id: 'dark', hex: '#0f172a', label: 'Dark Navy' },
  { id: 'blue', hex: '#1d4ed8', label: 'Royal Blue' },
  { id: 'indigo', hex: '#4f46e5', label: 'Indigo' },
  { id: 'black', hex: '#000000', label: 'Black' }
];

export const SignaturePadUtil: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState('#0f172a');
  const [penSize, setPenSize] = useState(2.5);
  const [hasContent, setHasContent] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI display
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Restore saved signature if available
    const saved = localStorage.getItem('sankalp_util_signature');
    if (saved) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
        setHasContent(true);
      };
      img.src = saved;
    }
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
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

    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    setIsDrawing(true);
    setHasContent(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      localStorage.setItem('sankalp_util_signature', canvas.toDataURL('image/png'));
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    setHasContent(false);
    localStorage.removeItem('sankalp_util_signature');
  };

  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `signature_${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header and Controls */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <PenTool className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Natural Ink Signature Pad</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Draw smooth handwritten signatures and export as transparent PNG</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B0F15] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
            title="Clear Signature"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            onClick={handleDownloadPNG}
            disabled={!hasContent}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-colors"
          >
            <Download size={14} />
            <span>Download PNG</span>
          </button>
        </div>
      </div>

      {/* Palette and Stroke Settings */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Ink Color:</span>
          <div className="flex items-center gap-1.5">
            {COLORS.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setPenColor(c.hex)}
                className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                  penColor === c.hex ? 'scale-110 border-indigo-500 ring-2 ring-indigo-500/30' : 'border-transparent'
                }`}
                style={{ backgroundColor: c.hex }}
                title={c.label}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">Thickness:</span>
          <input
            type="range"
            min={1}
            max={6}
            step={0.5}
            value={penSize}
            onChange={(e) => setPenSize(Number(e.target.value))}
            className="w-24 accent-indigo-600 cursor-pointer"
          />
          <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">{penSize}px</span>
        </div>
      </div>

      {/* Canvas Drawing Surface */}
      <div className="p-2 rounded-2xl bg-white dark:bg-[#0B0F15] border-2 border-dashed border-slate-200 dark:border-white/[0.1] shadow-inner relative overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
          className="w-full h-64 bg-transparent cursor-crosshair touch-none block"
        />

        {/* Signature Baseline Guide */}
        <div className="absolute left-10 right-10 bottom-12 border-b border-slate-200 dark:border-white/[0.08] pointer-events-none flex justify-between items-end pb-1">
          <span className="text-[11px] font-mono text-slate-300 dark:text-slate-600">Sign on the line</span>
          <span className="text-[11px] font-mono text-slate-300 dark:text-slate-600">×</span>
        </div>
      </div>
    </div>
  );
};
