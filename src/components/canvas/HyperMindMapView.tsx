import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Copy, 
  Check, 
  Sparkles, 
  Share2, 
  BookOpen, 
  List
} from 'lucide-react';
import { useStore } from '../../store';
import { PILLARS } from '../../theme/tokens';
import type { Item } from '../../types';

export interface MindMapNodeData {
  id: string;
  text: string;
  isCollapsed?: boolean;
  color?: string;
  notes?: string;
  children?: MindMapNodeData[];
}

// Preset color themes for branch styling
export type ColorTheme = 'hyperos' | 'xiaomi-gold' | 'nature-green' | 'ocean' | 'monochrome';

const COLOR_PALETTES: Record<ColorTheme, { name: string; branches: string[]; rootBg: string; rootText: string }> = {
  hyperos: {
    name: 'HyperOS Vibrant',
    branches: ['#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#F43F5E', '#14B8A6', '#EC4899'],
    rootBg: '#2E7D5B',
    rootText: '#FFFFFF'
  },
  'xiaomi-gold': {
    name: 'Xiaomi Classic Gold',
    branches: ['#EAB308', '#D97706', '#CA8A04', '#F59E0B', '#B45309'],
    rootBg: '#181F19',
    rootText: '#FACC15'
  },
  'nature-green': {
    name: 'Sankalp Nature Green',
    branches: ['#2E7D5B', '#4CAF50', '#205C43', '#39845A', '#A3B89B', '#184834'],
    rootBg: '#2E7D5B',
    rootText: '#FFFFFF'
  },
  ocean: {
    name: 'Oceanic Blue',
    branches: ['#0284C7', '#06B6D4', '#38BDF8', '#6366F1', '#3B82F6'],
    rootBg: '#0369A1',
    rootText: '#FFFFFF'
  },
  monochrome: {
    name: 'Minimalist Zinc',
    branches: ['#71717A', '#A1A1AA', '#52525B', '#94A3B8', '#64748B'],
    rootBg: '#27272A',
    rootText: '#FFFFFF'
  }
};

// Preset Templates
const TEMPLATES: Record<string, { name: string; description: string; data: MindMapNodeData }> = {
  'project-planning': {
    name: 'Project Planning (HyperOS)',
    description: 'Classic Xiaomi HyperOS Notes project breakdown template',
    data: {
      id: 'root-project',
      text: 'Project Planning',
      children: [
        {
          id: 'b-goals',
          text: 'Goals',
          children: [
            { id: 'b-goals-1', text: 'Define Objectives' },
            { id: 'b-goals-2', text: 'Set Milestones' },
            { id: 'b-goals-3', text: 'Prioritize To-Do List' }
          ]
        },
        {
          id: 'b-tasks',
          text: 'Tasks',
          children: [
            { id: 'b-tasks-1', text: 'Assign Responsibilities' }
          ]
        },
        {
          id: 'b-resources',
          text: 'Resources',
          children: [
            { id: 'b-res-1', text: 'Budget' },
            { id: 'b-res-2', text: 'Tools & Software' }
          ]
        },
        {
          id: 'b-timeline',
          text: 'Timeline',
          children: [
            { id: 'b-time-1', text: 'Project Phases' },
            { id: 'b-time-2', text: 'Deadlines' }
          ]
        },
        {
          id: 'b-risks',
          text: 'Risks',
          children: [
            { id: 'b-risk-1', text: 'Identify Challenges' },
            { id: 'b-risk-2', text: 'Mitigation Strategies' }
          ]
        }
      ]
    }
  },
  'xiaomi-ecosystem': {
    name: 'Xiaomi Ecosystem (Mi & Redmi)',
    description: 'Clean tree branch hierarchy matching Xiaomi Notes demo',
    data: {
      id: 'root-xiaomi',
      text: 'XIAOMI',
      children: [
        {
          id: 'b-mi',
          text: 'Mi',
          children: [
            { id: 'b-mi-1', text: 'Mi Note 10' },
            { id: 'b-mi-2', text: 'Mi 10' },
            { id: 'b-mi-3', text: 'Mi 10T' }
          ]
        },
        {
          id: 'b-redmi',
          text: 'Redmi',
          children: [
            { id: 'b-redmi-1', text: 'Redmi 9' },
            { id: 'b-redmi-2', text: 'Redmi Note 9' },
            { id: 'b-redmi-3', text: 'Redmi Note 9 Pro' }
          ]
        }
      ]
    }
  },
  'blank': {
    name: 'Blank Mind Map',
    description: 'Clean slate to quickly organize thoughts',
    data: {
      id: 'root-blank',
      text: 'Central Idea',
      children: [
        { id: 'b-1', text: 'Main Topic 1', children: [{ id: 'b-1-1', text: 'Subtopic A' }] },
        { id: 'b-2', text: 'Main Topic 2', children: [{ id: 'b-2-1', text: 'Subtopic B' }] },
        { id: 'b-3', text: 'Main Topic 3', children: [{ id: 'b-3-1', text: 'Subtopic C' }] }
      ]
    }
  }
};

interface LayoutNode {
  id: string;
  text: string;
  isCollapsed?: boolean;
  color?: string;
  notes?: string;
  children: LayoutNode[];
  depth: number;
  // Computed layout
  x: number;
  y: number;
  width: number;
  height: number;
  subtreeHeight: number;
  branchColor: string;
}

export interface HyperMindMapViewProps {
  onEditTask?: (task: Item) => void;
  onSaveAsNote?: (title: string, content: string) => void;
  initialTemplate?: string;
  className?: string;
}

export const HyperMindMapView: React.FC<HyperMindMapViewProps> = ({
  onEditTask: _onEditTask,
  onSaveAsNote,
  initialTemplate = 'project-planning',
  className = ''
}) => {
  const items = useStore(state => state.items);
  const addItem = useStore(state => state.addItem);

  // Storage key
  const STORAGE_KEY = 'sankalp_mindmap_tree_v2';

  // State: Root Mind Map Data
  const [rootData, setRootData] = useState<MindMapNodeData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (_e) {
      // fallback
    }
    return TEMPLATES[initialTemplate]?.data || TEMPLATES['project-planning'].data;
  });

  // Active view mode: 'mindmap' (visual diagram) | 'outline' (bulleted hierarchical editor)
  const [viewMode, setViewMode] = useState<'mindmap' | 'outline'>('mindmap');

  // Node style: 'capsule' (rounded pill badges) | 'underline' (text resting on line, exact Xiaomi Notes)
  const [nodeStyle, setNodeStyle] = useState<'capsule' | 'underline'>('capsule');

  // Color Theme
  const [colorTheme, setColorTheme] = useState<ColorTheme>('hyperos');

  // Canvas Pan & Zoom
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 80, y: 150 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  // Selected Node & Inline Editing
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  // Success Feedback Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rootData));
    } catch (_e) {
      // ignore
    }
  }, [rootData]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Focus input when editing starts
  useEffect(() => {
    if (editingNodeId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingNodeId]);

  // 1. RECURSIVE NODE MODIFIERS
  const updateNodeRecursively = useCallback((
    parent: MindMapNodeData,
    targetId: string,
    updater: (node: MindMapNodeData) => MindMapNodeData
  ): MindMapNodeData => {
    if (parent.id === targetId) {
      return updater(parent);
    }
    if (!parent.children || parent.children.length === 0) {
      return parent;
    }
    return {
      ...parent,
      children: parent.children.map(child => updateNodeRecursively(child, targetId, updater))
    };
  }, []);

  const addChildNode = useCallback((parentId: string) => {
    const newId = `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newNode: MindMapNodeData = {
      id: newId,
      text: 'New Subtopic'
    };

    setRootData(prev => updateNodeRecursively(prev, parentId, node => {
      const children = node.children ? [...node.children, newNode] : [newNode];
      return {
        ...node,
        isCollapsed: false,
        children
      };
    }));

    setSelectedNodeId(newId);
    setEditingNodeId(newId);
    setEditingText('New Subtopic');
  }, [updateNodeRecursively]);

  const addSiblingNode = useCallback((nodeId: string) => {
    if (nodeId === rootData.id) {
      // Cannot add sibling to root, add child instead
      addChildNode(nodeId);
      return;
    }

    const newId = `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newNode: MindMapNodeData = {
      id: newId,
      text: 'New Topic'
    };

    // Find parent of nodeId and insert sibling right after it
    const insertSibling = (parent: MindMapNodeData): MindMapNodeData => {
      if (!parent.children) return parent;
      const index = parent.children.findIndex(c => c.id === nodeId);
      if (index !== -1) {
        const nextChildren = [...parent.children];
        nextChildren.splice(index + 1, 0, newNode);
        return { ...parent, children: nextChildren };
      }
      return {
        ...parent,
        children: parent.children.map(insertSibling)
      };
    };

    setRootData(prev => insertSibling(prev));
    setSelectedNodeId(newId);
    setEditingNodeId(newId);
    setEditingText('New Topic');
  }, [rootData.id, addChildNode]);

  const deleteNode = useCallback((nodeId: string) => {
    if (nodeId === rootData.id) {
      showToast('Cannot delete the root node');
      return;
    }

    const removeRecursive = (parent: MindMapNodeData): MindMapNodeData => {
      if (!parent.children) return parent;
      return {
        ...parent,
        children: parent.children
          .filter(c => c.id !== nodeId)
          .map(removeRecursive)
      };
    };

    setRootData(prev => removeRecursive(prev));
    setSelectedNodeId(null);
    setEditingNodeId(null);
  }, [rootData.id]);

  const toggleCollapse = useCallback((nodeId: string) => {
    setRootData(prev => updateNodeRecursively(prev, nodeId, node => ({
      ...node,
      isCollapsed: !node.isCollapsed
    })));
  }, [updateNodeRecursively]);

  const handleFinishEditing = useCallback(() => {
    if (!editingNodeId) return;
    const finalVal = editingText.trim() || 'Untitled';
    setRootData(prev => updateNodeRecursively(prev, editingNodeId, node => ({
      ...node,
      text: finalVal
    })));
    setEditingNodeId(null);
  }, [editingNodeId, editingText, updateNodeRecursively]);

  // Load from Live 5 Life Pillars Database
  const handleLoadFromLifeOS = useCallback(() => {
    const validItems = items.filter(i => !i.deletedAt && !i.isArchived);
    const pillarBranches = PILLARS.map(p => {
      const pItems = validItems.filter(i => i.pillar === p.id);
      return {
        id: `pillar-${p.id}`,
        text: p.name,
        children: pItems.slice(0, 5).map(it => ({
          id: it.id,
          text: it.title || 'Untitled task'
        }))
      };
    });

    const newRoot: MindMapNodeData = {
      id: 'root-lifeos',
      text: 'SANKALP Life OS',
      children: pillarBranches
    };

    setRootData(newRoot);
    setSelectedNodeId('root-lifeos');
    showToast('Loaded 5 Life Pillars and live tasks into Mind Map!');
  }, [items]);

  // 2. TREE LAYOUT ALGORITHM
  const layout = useMemo<{ root: LayoutNode; allNodes: LayoutNode[] }>(() => {
    const palette = COLOR_PALETTES[colorTheme];
    const LEVEL_GAP = 140;
    const NODE_GAP_Y = 18;

    // Helper to estimate text width
    const estimateWidth = (text: string, depth: number) => {
      if (depth === 0) return Math.max(160, text.length * 10 + 40);
      if (depth === 1) return Math.max(120, text.length * 8.5 + 32);
      return Math.max(90, text.length * 7.5 + 24);
    };

    const estimateHeight = (depth: number) => {
      if (depth === 0) return 46;
      if (depth === 1) return 36;
      return 30;
    };

    // Step A: Convert to layout tree & compute dimensions
    const buildLayoutTree = (
      node: MindMapNodeData,
      depth: number,
      branchIndex: number
    ): LayoutNode => {
      const width = estimateWidth(node.text, depth);
      const height = estimateHeight(depth);
      const bColor = node.color || (
        depth === 0 
          ? palette.rootBg 
          : palette.branches[branchIndex % palette.branches.length]
      );

      const rawChildren = (!node.isCollapsed && node.children) ? node.children : [];
      const children = rawChildren.map((child, idx) => 
        buildLayoutTree(child, depth + 1, depth === 0 ? idx : branchIndex)
      );

      return {
        id: node.id,
        text: node.text,
        isCollapsed: node.isCollapsed,
        color: node.color,
        notes: node.notes,
        children,
        depth,
        x: 0,
        y: 0,
        width,
        height,
        subtreeHeight: 0,
        branchColor: bColor
      };
    };

    // Step B: Post-order pass to compute subtree heights
    const computeSubtreeHeight = (node: LayoutNode): number => {
      if (node.children.length === 0 || node.isCollapsed) {
        node.subtreeHeight = node.height + NODE_GAP_Y;
        return node.subtreeHeight;
      }
      const childrenSum = node.children.reduce((acc, c) => acc + computeSubtreeHeight(c), 0);
      node.subtreeHeight = Math.max(node.height + NODE_GAP_Y, childrenSum);
      return node.subtreeHeight;
    };

    // Step C: Pre-order pass to assign absolute (X, Y)
    const allNodes: LayoutNode[] = [];
    const assignPositions = (node: LayoutNode, x: number, centerY: number) => {
      node.x = x;
      node.y = centerY - (node.height / 2);
      allNodes.push(node);

      if (node.children.length === 0 || node.isCollapsed) return;

      const totalChildrenH = node.children.reduce((acc, c) => acc + c.subtreeHeight, 0);
      let currentTopY = centerY - (totalChildrenH / 2);

      node.children.forEach(child => {
        const childCenterY = currentTopY + (child.subtreeHeight / 2);
        const nextX = x + node.width + LEVEL_GAP;
        assignPositions(child, nextX, childCenterY);
        currentTopY += child.subtreeHeight;
      });
    };

    const root = buildLayoutTree(rootData, 0, 0);
    computeSubtreeHeight(root);
    assignPositions(root, 60, Math.max(300, root.subtreeHeight / 2 + 60));

    return { root, allNodes };
  }, [rootData, colorTheme]);

  // Keyboard navigation & node manipulation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editingNodeId) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleFinishEditing();
        } else if (e.key === 'Escape') {
          setEditingNodeId(null);
        }
        return;
      }

      if (!selectedNodeId) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        addChildNode(selectedNodeId);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        addSiblingNode(selectedNodeId);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        // Prevent deleting if inside normal form elements
        if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
        e.preventDefault();
        deleteNode(selectedNodeId);
      } else if (e.key === ' ' || e.key === 'F2') {
        e.preventDefault();
        const target = layout.allNodes.find(n => n.id === selectedNodeId);
        if (target) {
          setEditingNodeId(target.id);
          setEditingText(target.text);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, editingNodeId, addChildNode, addSiblingNode, deleteNode, handleFinishEditing, layout.allNodes]);

  // Pan Canvas Handlers
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Only pan if clicking canvas background
    if ((e.target as HTMLElement).closest('.mindmap-interactive-node')) return;
    setIsPanning(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y
    };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    setPan({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy
    });
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
  };

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(2.5, prev + 0.15));
  const handleZoomOut = () => setZoom(prev => Math.max(0.4, prev - 0.15));
  const handleFitView = () => {
    setZoom(1);
    setPan({ x: 80, y: 150 });
  };

  // Convert MindMap to Markdown Outline
  const generateMarkdownOutline = (node: MindMapNodeData, indent = 0): string => {
    const spaces = '  '.repeat(indent);
    let str = `${spaces}- ${node.text}\n`;
    if (node.children) {
      node.children.forEach(c => {
        str += generateMarkdownOutline(c, indent + 1);
      });
    }
    return str;
  };

  const handleCopyMarkdown = () => {
    const md = generateMarkdownOutline(rootData);
    navigator.clipboard.writeText(md);
    showToast('Markdown Outline copied to clipboard!');
  };

  const handleSaveToNotes = () => {
    const outline = generateMarkdownOutline(rootData);
    const content = `# ${rootData.text}\n\n*Created via SANKALP Xiaomi HyperOS Mind Map*\n\n${outline}`;
    
    if (onSaveAsNote) {
      onSaveAsNote(rootData.text, content);
    } else {
      addItem({
        title: rootData.text,
        body: content,
        type: 'note',
        pillar: 'mental',
        tags: ['mindmap', 'hyperos', 'visual-brain']
      });
    }
    showToast('Saved directly to Notes & Knowledge database!');
  };

  return (
    <div className={`flex flex-col h-full w-full bg-[#F7F9F6] dark:bg-[#101510] text-[#202820] dark:text-[#F1F5EF] select-none overflow-hidden relative ${className}`}>
      
      {/* 1. TOP HEADER & WORKSPACE TOOLBAR */}
      <div className="h-14 border-b border-[#E1E8DF] dark:border-[#303B30] bg-white/95 dark:bg-[#181F19]/95 backdrop-blur-md px-3 sm:px-5 flex items-center justify-between shrink-0 z-30 gap-3">
        
        {/* Left: View Mode Toggle (Visual Mind Map vs Outline View) */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#EAF2E8] dark:bg-[#202A21] border border-[#DCE5D8] dark:border-[#303B30] rounded-xl p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('mindmap')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'mindmap'
                  ? 'bg-white dark:bg-[#101510] text-[#2E7D5B] dark:text-[#72C68B] shadow-xs'
                  : 'text-[#667166] dark:text-slate-400 hover:text-[#202820] dark:hover:text-white'
              }`}
              title="Visual Xiaomi Curved Mind Map"
            >
              <Share2 size={13} className="rotate-90" />
              <span>Mind Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('outline')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'outline'
                  ? 'bg-white dark:bg-[#101510] text-[#2E7D5B] dark:text-[#72C68B] shadow-xs'
                  : 'text-[#667166] dark:text-slate-400 hover:text-[#202820] dark:hover:text-white'
              }`}
              title="Hierarchical Outline Editor"
            >
              <List size={13} />
              <span>Outline</span>
            </button>
          </div>

          {/* Quick Node Style (Capsule vs Underline) */}
          <div className="hidden md:flex items-center gap-1 bg-[#EAF2E8] dark:bg-[#202A21] border border-[#DCE5D8] dark:border-[#303B30] rounded-xl p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setNodeStyle('capsule')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                nodeStyle === 'capsule' 
                  ? 'bg-white dark:bg-[#101510] text-[#202820] dark:text-white shadow-2xs' 
                  : 'text-[#667166] dark:text-slate-400'
              }`}
              title="Capsule Badges"
            >
              Capsule
            </button>
            <button
              type="button"
              onClick={() => setNodeStyle('underline')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                nodeStyle === 'underline' 
                  ? 'bg-white dark:bg-[#101510] text-[#202820] dark:text-white shadow-2xs' 
                  : 'text-[#667166] dark:text-slate-400'
              }`}
              title="Xiaomi Branch Underline"
            >
              Underline
            </button>
          </div>
        </div>

        {/* Center: Template & Data Quick Selector */}
        <div className="hidden lg:flex items-center gap-2">
          <span className="text-[11px] font-bold text-[#667166] dark:text-slate-400 uppercase tracking-wider font-mono">
            Template:
          </span>
          <div className="flex items-center gap-1.5">
            {Object.entries(TEMPLATES).map(([key, t]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setRootData(t.data);
                  setSelectedNodeId(t.data.id);
                  showToast(`Loaded ${t.name}`);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] text-[#202820] dark:text-slate-300 hover:border-[#2E7D5B] dark:hover:border-[#72C68B] transition-colors cursor-pointer"
              >
                {t.name.split(' ')[0]}
              </button>
            ))}

            <button
              type="button"
              onClick={handleLoadFromLifeOS}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#EAF2E8] dark:bg-[#202A21] border border-[#A3B89B]/40 dark:border-[#39845A]/40 text-[#2E7D5B] dark:text-[#72C68B] hover:bg-[#DCE5D8] transition-colors cursor-pointer"
              title="Generate mind map dynamically from your 5 Life Pillars"
            >
              <Sparkles size={12} />
              <span>Sync Pillars</span>
            </button>
          </div>
        </div>

        {/* Right: Color Themes, Actions & Export */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Palette Selector */}
          <div className="flex items-center gap-1 bg-[#EAF2E8] dark:bg-[#202A21] border border-[#DCE5D8] dark:border-[#303B30] rounded-xl p-1">
            {(Object.keys(COLOR_PALETTES) as ColorTheme[]).map(themeKey => (
              <button
                key={themeKey}
                type="button"
                onClick={() => setColorTheme(themeKey)}
                className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                  colorTheme === themeKey ? 'scale-125 ring-2 ring-[#2E7D5B] dark:ring-[#72C68B]' : 'hover:scale-110 opacity-75'
                }`}
                style={{ backgroundColor: COLOR_PALETTES[themeKey].branches[0] }}
                title={COLOR_PALETTES[themeKey].name}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#E1E8DF] dark:border-[#303B30] bg-white dark:bg-[#202A21] text-xs font-semibold text-[#202820] dark:text-slate-200 hover:border-[#2E7D5B] transition-all cursor-pointer shadow-2xs"
            title="Copy as Markdown outline"
          >
            <Copy size={13} />
            <span className="hidden sm:inline">Outline</span>
          </button>

          <button
            type="button"
            onClick={handleSaveToNotes}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold transition-all cursor-pointer shadow-sm shadow-[#2E7D5B]/20"
            title="Save as Note in Second Brain"
          >
            <BookOpen size={13} />
            <span>Save Note</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE AREA */}
      <div className="flex-1 relative overflow-hidden">
        
        {/* VIEW A: VISUAL MIND MAP (XIAOMI HYPEROS BEZIER TREE) */}
        {viewMode === 'mindmap' && (
          <div
            className="w-full h-full relative cursor-grab active:cursor-grabbing select-none overflow-hidden"
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onWheel={(e) => {
              // Zoom on scroll
              if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                const delta = e.deltaY > 0 ? -0.1 : 0.1;
                setZoom(z => Math.max(0.4, Math.min(2.5, z + delta)));
              } else {
                setPan(p => ({ x: p.x - e.deltaX * 0.8, y: p.y - e.deltaY * 0.8 }));
              }
            }}
          >
            {/* Subtle Nature Grid Background */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-[0.35] dark:opacity-[0.18]"
              style={{
                backgroundImage: `radial-gradient(var(--text-tertiary) 1px, transparent 1px)`,
                backgroundSize: '24px 24px',
                backgroundPosition: `${pan.x}px ${pan.y}px`
              }}
            />

            {/* Transform Canvas Layer */}
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: '0 0',
                transition: isPanning ? 'none' : 'transform 0.05s ease-out',
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%'
              }}
            >
              {/* SVG CONNECTOR BRANCHES (Organic Bezier Curves) */}
              <svg 
                className="overflow-visible pointer-events-none absolute inset-0 z-0"
                style={{ width: 1, height: 1 }}
              >
                <defs>
                  <filter id="branch-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodOpacity="0.18" />
                  </filter>
                </defs>

                {layout.allNodes.map(node => {
                  if (node.children.length === 0 || node.isCollapsed) return null;

                  return node.children.map(child => {
                    const startX = node.x + node.width;
                    const startY = node.y + (node.height / 2);
                    const endX = child.x;
                    const endY = child.y + (child.height / 2);
                    const dx = endX - startX;
                    const cp1X = startX + dx * 0.45;
                    const cp1Y = startY;
                    const cp2X = endX - dx * 0.45;
                    const cp2Y = endY;

                    // Organic S-curve path
                    const curvePath = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`;
                    
                    // In underline style, extend horizontal branch line under the child text
                    const fullPath = nodeStyle === 'underline'
                      ? `${curvePath} L ${endX + child.width} ${endY}`
                      : curvePath;

                    return (
                      <g key={`${node.id}-${child.id}`}>
                        <path
                          d={fullPath}
                          fill="none"
                          stroke={child.branchColor}
                          strokeWidth={child.depth === 1 ? 3 : 2.2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={0.85}
                          filter="url(#branch-glow)"
                          className="transition-all duration-300"
                        />
                      </g>
                    );
                  });
                })}
              </svg>

              {/* RENDERED INTERACTIVE MIND MAP NODES */}
              {layout.allNodes.map(node => {
                const isRoot = node.depth === 0;
                const isSelected = selectedNodeId === node.id;
                const isEditing = editingNodeId === node.id;
                const hasChildren = node.children.length > 0;

                return (
                  <div
                    key={node.id}
                    className="mindmap-interactive-node absolute group/node select-none"
                    style={{
                      left: `${node.x}px`,
                      top: `${node.y}px`,
                      width: `${node.width}px`,
                      height: `${node.height}px`,
                      zIndex: isRoot ? 25 : isSelected ? 20 : 10
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(node.id);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(node.id);
                      setEditingNodeId(node.id);
                      setEditingText(node.text);
                    }}
                  >
                    {/* NODE CONTENT CONTAINER */}
                    <div
                      className={`w-full h-full flex items-center justify-between transition-all cursor-pointer ${
                        nodeStyle === 'capsule' || isRoot
                          ? isRoot
                            ? 'px-4 py-2 rounded-2xl shadow-lg border-2 font-black text-sm sm:text-base tracking-wide flex items-center gap-2'
                            : `px-3 py-1.5 rounded-xl border font-bold text-xs shadow-2xs backdrop-blur-md ${
                                isSelected
                                  ? 'ring-2 ring-offset-2 ring-offset-[#F7F9F6] dark:ring-offset-[#101510] shadow-md scale-[1.02]'
                                  : 'hover:scale-[1.02]'
                              }`
                          : `px-1 py-1 font-bold text-xs border-b-2 ${
                              isSelected ? 'bg-white/40 dark:bg-white/10 rounded-t' : ''
                            }`
                      }`}
                      style={{
                        backgroundColor: isRoot 
                          ? node.branchColor 
                          : nodeStyle === 'capsule'
                            ? 'var(--bg-surface)'
                            : 'transparent',
                        color: isRoot 
                          ? '#FFFFFF' 
                          : 'var(--text-primary)',
                        borderColor: isRoot 
                          ? '#FFFFFF' 
                          : nodeStyle === 'capsule'
                            ? isSelected ? node.branchColor : 'var(--border-default)'
                            : node.branchColor,
                        outline: isSelected && nodeStyle === 'capsule' ? `2px solid ${node.branchColor}` : undefined
                      }}
                    >
                      {/* Text or Inline Edit Input */}
                      {isEditing ? (
                        <input
                          ref={editInputRef}
                          type="text"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          onBlur={handleFinishEditing}
                          className="w-full bg-transparent border-none outline-none text-xs font-bold text-slate-900 dark:text-white px-0"
                          autoFocus
                        />
                      ) : (
                        <span className="truncate flex-1 tracking-tight">
                          {node.text}
                        </span>
                      )}

                      {/* Collapse / Expand Toggle Button on branch forks */}
                      {hasChildren && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCollapse(node.id);
                          }}
                          className="ml-1.5 w-4 h-4 rounded-full flex items-center justify-center bg-black/10 dark:bg-white/15 hover:scale-110 transition-transform cursor-pointer shrink-0"
                          title={node.isCollapsed ? `Expand (${node.children.length} subtopics)` : 'Collapse subtopics'}
                        >
                          {node.isCollapsed ? (
                            <Plus size={10} strokeWidth={2.5} />
                          ) : (
                            <span className="w-1.5 h-0.5 bg-current rounded-full" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* HOVER QUICK CONTROLS (Add Child / Add Sibling / Delete) */}
                    {isSelected && !isEditing && (
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-md text-xs z-30 animate-in fade-in zoom-in-95 duration-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addChildNode(node.id);
                          }}
                          className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#2E7D5B] text-white hover:bg-[#205C43] transition-colors flex items-center gap-1 cursor-pointer"
                          title="Add Child Subtopic (Tab)"
                        >
                          <Plus size={10} />
                          <span>Child</span>
                        </button>

                        {!isRoot && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addSiblingNode(node.id);
                            }}
                            className="px-2 py-0.5 rounded-full text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-[#202A21] text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                            title="Add Sibling (Enter)"
                          >
                            <span>Sibling</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingNodeId(node.id);
                            setEditingText(node.text);
                          }}
                          className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer"
                          title="Edit Text (F2 / Space)"
                        >
                          <Edit3 size={11} />
                        </button>

                        {!isRoot && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNode(node.id);
                            }}
                            className="p-1 text-rose-500 hover:text-rose-600 rounded cursor-pointer"
                            title="Delete Node (Delete)"
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* FLOATING CANVAS CONTROLS (Bottom Right) */}
            <div className="absolute bottom-5 right-5 z-20 flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/95 dark:bg-[#181F19]/95 border border-[#E1E8DF] dark:border-[#303B30] shadow-lg backdrop-blur-md">
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-2 rounded-xl text-[#202820] dark:text-white hover:bg-[#EAF2E8] dark:hover:bg-[#202A21] transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-2 rounded-xl text-[#202820] dark:text-white hover:bg-[#EAF2E8] dark:hover:bg-[#202A21] transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <div className="px-2 py-0.5 text-xs font-mono font-bold text-[#667166] dark:text-slate-400">
                {Math.round(zoom * 100)}%
              </div>
              <button
                type="button"
                onClick={handleFitView}
                className="p-2 rounded-xl text-[#202820] dark:text-white hover:bg-[#EAF2E8] dark:hover:bg-[#202A21] transition-colors cursor-pointer"
                title="Fit to Center"
              >
                <Maximize2 size={15} />
              </button>
            </div>

            {/* FLOATING HINT PILL (Bottom Left) */}
            <div className="absolute bottom-5 left-5 z-20 hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-[#181F19]/90 border border-[#E1E8DF] dark:border-[#303B30] shadow-md backdrop-blur-md text-[11px] text-[#667166] dark:text-slate-400 font-mono">
              <span><strong className="text-[#202820] dark:text-white">Tab</strong> = Child</span>
              <span>•</span>
              <span><strong className="text-[#202820] dark:text-white">Enter</strong> = Sibling</span>
              <span>•</span>
              <span><strong className="text-[#202820] dark:text-white">Dbl-Click</strong> = Edit</span>
            </div>
          </div>
        )}

        {/* VIEW B: HIERARCHICAL OUTLINE VIEW (XIAOMI NOTES OUTLINE EDITOR) */}
        {viewMode === 'outline' && (
          <div className="w-full h-full overflow-y-auto p-6 max-w-3xl mx-auto">
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-sm">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E1E8DF] dark:border-[#303B30]">
                <div>
                  <h3 className="text-lg font-bold text-[#202820] dark:text-white flex items-center gap-2">
                    <span>{rootData.text}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#EAF2E8] dark:bg-[#202A21] text-[#2E7D5B] dark:text-[#72C68B] font-mono">
                      Outline Mode
                    </span>
                  </h3>
                  <p className="text-xs text-[#667166] dark:text-slate-400 mt-0.5">
                    Live bidirectional sync with your Mind Map diagram. Add and edit topics below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addChildNode(rootData.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2E7D5B] text-white text-xs font-bold hover:bg-[#205C43] transition-colors cursor-pointer"
                >
                  <Plus size={13} />
                  <span>Add Topic</span>
                </button>
              </div>

              {/* Recursive Outline Item Renderer */}
              <div className="space-y-2">
                {rootData.children && rootData.children.map(child => (
                  <OutlineItemNode
                    key={child.id}
                    node={child}
                    level={1}
                    onAddChild={addChildNode}
                    onDelete={deleteNode}
                    onUpdateText={(id, txt) => {
                      setRootData(prev => updateNodeRecursively(prev, id, n => ({ ...n, text: txt })));
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FEEDBACK TOAST */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#202820] text-white dark:bg-white dark:text-[#101510] text-xs font-bold shadow-xl animate-in fade-in slide-in-from-top-2 duration-150 flex items-center gap-2">
          <Check size={14} className="text-[#4CAF50]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

// OUTLINE ITEM NODE SUB-COMPONENT
interface OutlineItemProps {
  node: MindMapNodeData;
  level: number;
  onAddChild: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateText: (id: string, text: string) => void;
}

const OutlineItemNode: React.FC<OutlineItemProps> = ({
  node,
  level,
  onAddChild,
  onDelete,
  onUpdateText
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [val, setVal] = useState(node.text);

  return (
    <div style={{ marginLeft: `${(level - 1) * 20}px` }} className="space-y-1">
      <div className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#EAF2E8]/60 dark:hover:bg-[#202A21]/60 group transition-colors">
        <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B] dark:bg-[#72C68B] shrink-0" />
        
        {isEditing ? (
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={() => {
              setIsEditing(false);
              onUpdateText(node.id, val.trim() || 'Untitled');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setIsEditing(false);
                onUpdateText(node.id, val.trim() || 'Untitled');
              }
            }}
            className="flex-1 bg-transparent border-b border-[#2E7D5B] text-xs font-bold text-slate-900 dark:text-white px-1 outline-none"
            autoFocus
          />
        ) : (
          <span 
            className="flex-1 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
            onClick={() => setIsEditing(true)}
          >
            {node.text}
          </span>
        )}

        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          <button
            type="button"
            onClick={() => onAddChild(node.id)}
            className="p-1 text-slate-400 hover:text-[#2E7D5B] rounded cursor-pointer"
            title="Add Subtopic"
          >
            <Plus size={12} />
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded cursor-pointer"
            title="Edit"
          >
            <Edit3 size={12} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(node.id)}
            className="p-1 text-slate-400 hover:text-rose-500 rounded cursor-pointer"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {node.children && node.children.map(child => (
        <OutlineItemNode
          key={child.id}
          node={child}
          level={level + 1}
          onAddChild={onAddChild}
          onDelete={onDelete}
          onUpdateText={onUpdateText}
        />
      ))}
    </div>
  );
};

export default HyperMindMapView;
