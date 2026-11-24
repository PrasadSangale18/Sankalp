import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, 
  CheckSquare, 
  ArrowUpRight, 
  Plus, 
  Sparkles,
  ExternalLink 
} from 'lucide-react';
import type { Item } from '../../types';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';

interface WikiLinkPeekPopoverProps {
  linkTitle: string;
  resolvedItem?: Item;
  onOpen?: (itemId: string) => void;
  className?: string;
  children?: React.ReactNode;
}

export const WikiLinkPeekPopover: React.FC<WikiLinkPeekPopoverProps> = ({
  linkTitle,
  resolvedItem,
  onOpen,
  className = '',
  children
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { addItem } = useStore();
  const { addToast } = useToast();

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        // Calculate position (centered or slightly below, bounded to viewport)
        const popoverWidth = 280;
        const left = Math.max(12, Math.min(window.innerWidth - popoverWidth - 16, rect.left + rect.width / 2 - popoverWidth / 2));
        const top = rect.bottom + 6;
        setCoords({ top, left });
        setIsOpen(true);
      }
    }, 180);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  const handleCreateNote = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const newId = await addItem({
        title: linkTitle,
        type: 'note',
        pillar: 'mental',
        body: `# ${linkTitle}\n\nLinked knowledge node created via [[${linkTitle}]].`,
        tags: ['wiki-created']
      });
      addToast('Note Created', `Created linked page "${linkTitle}"`, 'success');
      setIsOpen(false);
      if (onOpen) onOpen(newId);
    } catch (err) {
      console.error('Failed to create wiki note:', err);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (resolvedItem && onOpen) {
      onOpen(resolvedItem.id);
      setIsOpen(false);
    } else if (!resolvedItem) {
      handleCreateNote(e);
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const isResolved = !!resolvedItem;
  const isTask = resolvedItem?.type === 'task';
  const previewSnippet = (resolvedItem?.body || resolvedItem?.cleanedBody || '')
    .replace(/[#*`_~>[\]]/g, '')
    .trim()
    .slice(0, 160);

  return (
    <span className="relative inline-block align-baseline">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold cursor-pointer transition-all select-none ${
          isResolved
            ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/40'
            : 'bg-slate-100 dark:bg-white/[0.04] text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-white/20 hover:border-emerald-500/50'
        } ${className}`}
        title={isResolved ? `Preview note: ${linkTitle}` : `Unlinked note: click to create [[${linkTitle}]]`}
      >
        {isTask ? (
          <CheckSquare size={11} className="shrink-0 text-sky-500" />
        ) : (
          <FileText size={11} className="shrink-0 text-emerald-500" />
        )}
        <span>{children || `[[${linkTitle}]]`}</span>
        <ArrowUpRight size={10} className="opacity-60" />
      </button>

      {/* Floating Peek Popover Card */}
      {isOpen && (
        <div
          ref={popoverRef}
          onMouseEnter={() => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
          }}
          onMouseLeave={handleMouseLeave}
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            width: 280,
            zIndex: 9999
          }}
          className="rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.6)] p-3.5 space-y-2.5 animate-in fade-in zoom-in-95 duration-150 text-left pointer-events-auto"
        >
          {isResolved ? (
            <>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-white/[0.06] pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                    {isTask ? <CheckSquare size={12} /> : <FileText size={12} />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {resolvedItem.title}
                    </h4>
                    <span className="text-[10px] text-slate-400 capitalize font-mono">
                      {resolvedItem.pillar || 'Mental'} • {resolvedItem.type}
                    </span>
                  </div>
                </div>
                {resolvedItem.quadrant && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                    {resolvedItem.quadrant}
                  </span>
                )}
              </div>

              {/* Body snippet */}
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                {previewSnippet || (
                  <span className="italic text-slate-400 text-[11px]">No content written yet. Click to open and add details.</span>
                )}
              </p>

              {/* Footer actions */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-white/[0.04] text-[10px] text-slate-400">
                <span className="font-mono">
                  {resolvedItem.createdAt ? new Date(resolvedItem.createdAt).toLocaleDateString() : 'Active'}
                </span>
                <button
                  type="button"
                  onClick={handleClick}
                  className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <span>Open Page</span>
                  <ExternalLink size={10} />
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Unresolved View */}
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
                  <Sparkles size={13} />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {linkTitle}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Unlinked page reference. Create this note to start compounding knowledge.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCreateNote}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              >
                <Plus size={12} strokeWidth={2.5} />
                <span>Create [[{linkTitle}]]</span>
              </button>
            </>
          )}
        </div>
      )}
    </span>
  );
};
