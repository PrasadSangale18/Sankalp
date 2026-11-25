import React, { useState } from 'react';
import type { Item, PillarId } from '../types';
import { CanvasWorkspace } from './canvas/CanvasWorkspace';
import { HyperMindMapView } from './canvas/HyperMindMapView';
import { Share2, Layers, GitBranch } from 'lucide-react';

export interface MindMapProps {
  onEditTask: (item: Item) => void;
  onNewItem?: (pillarId?: PillarId) => void;
  initialBoardId?: string;
  initialView?: 'mindmap' | 'canvas' | 'tree' | 'graph';
  onNavigateToNotes?: () => void;
}

/**
 * Unified Mind Map & Visual Knowledge Matrix
 * Offers Xiaomi HyperOS & XMind style curved hierarchical mind mapping,
 * Interactive D3 Force Graph, and Pillar Hierarchy Tree.
 */
export const MindMap: React.FC<MindMapProps> = ({ 
  onEditTask, 
  onNewItem,
  initialBoardId,
  initialView = 'mindmap',
  onNavigateToNotes
}) => {
  const [activeEngine, setActiveEngine] = useState<'mindmap' | 'graph' | 'tree'>(
    initialView === 'canvas' ? 'mindmap' : initialView
  );

  return (
    <div className="w-full h-full flex flex-col relative overflow-hidden bg-[#F7F9F6] dark:bg-[#101510] text-[#202820] dark:text-[#F1F5EF] transition-colors">
      {/* Visual Navigation Pill Switcher */}
      <div className="h-11 border-b border-[#E1E8DF] dark:border-[#303B30] bg-white/90 dark:bg-[#181F19]/90 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-30">
        <div className="flex items-center gap-1.5 bg-[var(--bg-surface)] p-0.5 rounded-xl border border-[var(--border-default)]">
          <button
            type="button"
            onClick={() => setActiveEngine('mindmap')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeEngine === 'mindmap'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
            }`}
            title="Xiaomi HyperOS Notes Style Hierarchical Mind Map"
          >
            <GitBranch size={13} />
            <span>HyperOS Mind Map</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveEngine('graph')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeEngine === 'graph'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
            }`}
            title="Interactive D3 Physics Graph"
          >
            <Share2 size={13} />
            <span>Force Graph</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveEngine('tree')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeEngine === 'tree'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
            }`}
            title="5 Life Pillars Hierarchy Tree"
          >
            <Layers size={13} />
            <span>Hierarchy</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-[#667166] dark:text-slate-400 font-mono">
          <span>Sankalp Visual Brain</span>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 relative overflow-hidden">
        {activeEngine === 'mindmap' && (
          <HyperMindMapView 
            onEditTask={onEditTask}
          />
        )}

        {activeEngine === 'graph' && (
          <CanvasWorkspace 
            onEditTask={onEditTask} 
            onNewItem={onNewItem ? () => onNewItem() : undefined} 
            initialBoardId={initialBoardId}
            currentView="graph"
            hideViewSwitcher={true}
            onNavigateToNotes={onNavigateToNotes}
          />
        )}

        {activeEngine === 'tree' && (
          <CanvasWorkspace 
            onEditTask={onEditTask} 
            onNewItem={onNewItem ? () => onNewItem() : undefined} 
            initialBoardId={initialBoardId}
            currentView="tree"
            hideViewSwitcher={true}
          />
        )}
      </div>
    </div>
  );
};

export default MindMap;
