import React from 'react';
import type { Item, PillarId } from '../types';
import { CanvasWorkspace } from './canvas/CanvasWorkspace';

export interface MindMapProps {
  onEditTask: (item: Item) => void;
  onNewItem?: (pillarId?: PillarId) => void;
  initialBoardId?: string;
  initialView?: 'canvas' | 'tree' | 'graph';
}

/**
 * Unified Canvas & Graph Topology Workspace
 * Houses 2D Spatial Canvas, Interactive D3 Force Graph, and Pillar Hierarchy Tree
 * inside a nature-inspired command center.
 */
export const MindMap: React.FC<MindMapProps> = ({ 
  onEditTask, 
  onNewItem,
  initialBoardId,
  initialView
}) => {
  return (
    <div className="w-full h-full relative overflow-hidden bg-[#F7F9F6] dark:bg-[#101510] text-[#202820] dark:text-[#F1F5EF] transition-colors">
      <CanvasWorkspace 
        onEditTask={onEditTask} 
        onNewItem={onNewItem ? () => onNewItem() : undefined} 
        initialBoardId={initialBoardId}
        currentView={initialView}
      />
    </div>
  );
};

export default MindMap;
