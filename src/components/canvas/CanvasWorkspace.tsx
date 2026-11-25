import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { 
  Search, 
  Plus, 
  X, 
  Share2, 
  Columns, 
  Maximize2, 
  Move, 
  Type, 
  Link2, 
  FileText, 
  ZoomIn, 
  ZoomOut, 
  Layers, 
  Edit3, 
  PanelLeft, 
  CheckSquare, 
  Trash2, 
  Palette,
  LayoutTemplate,
  RefreshCw, 
  FolderPlus, 
  BookOpen, 
  Target, 
  Sliders,
  ChevronDown,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useStore } from '../../store';
import { PILLARS } from '../../theme/tokens';
import type { Item } from '../../types';
import { ForceGraphView } from './ForceGraphView';
import { HierarchyTreeView } from './HierarchyTreeView';
import { CogniGuideStudio } from '../cogniguide/CogniGuideStudio';
import type { MindMapResult } from '../../utils/cogniGuideEngine';

export interface CanvasNode {
  id: string;
  type: 'note' | 'record' | 'link' | 'task' | 'project' | 'goal';
  title: string;
  subtitle: string;
  body?: string;
  url?: string;
  x: number;
  y: number;
  width?: number;
  color?: string;
  tags?: string[];
  pillar?: string;
  priority?: string;
  status?: string;
  itemId?: string;
}

export interface CanvasEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface CanvasBoard {
  id: string;
  title: string;
  nodesCount: number;
  updatedAt: string;
  diagramType: 'wireframe' | 'curve' | 'branching' | 'tree';
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  docTitle: string;
  docContent: {
    summary: string;
    quote: string;
    bullets: string[];
    tableRows: { day: string; route: string; walking: string }[];
  };
}

export interface CanvasWorkspaceProps {
  onEditTask?: (task: Item) => void;
  onNewItem?: () => void;
  currentView?: 'canvas' | 'tree' | 'graph';
  onViewChange?: (view: 'canvas' | 'tree' | 'graph') => void;
  initialBoardId?: string;
  hideViewSwitcher?: boolean;
  onNavigateToNotes?: () => void;
}

const PILLAR_COLORS: Record<string, { bg: string; text: string; border: string; accent: string }> = {
  physical: { bg: 'rgba(0, 217, 126, 0.12)', text: '#00d97e', border: 'rgba(0, 217, 126, 0.35)', accent: '#00d97e' },
  mental: { bg: 'rgba(56, 189, 248, 0.12)', text: '#38BDF8', border: 'rgba(56, 189, 248, 0.35)', accent: '#38BDF8' },
  relational: { bg: 'rgba(236, 72, 153, 0.12)', text: '#F472B6', border: 'rgba(236, 72, 153, 0.35)', accent: '#EC4899' },
  spiritual: { bg: 'rgba(168, 85, 247, 0.12)', text: '#C084FC', border: 'rgba(168, 85, 247, 0.35)', accent: '#A855F7' },
  financial: { bg: 'rgba(251, 191, 36, 0.12)', text: '#fbbf24', border: 'rgba(251, 191, 36, 0.35)', accent: '#fbbf24' },
};

const STORAGE_KEY = 'lifeos_canvas_boards_v3';

/**
 * Builds dynamic Life OS canvases grounded strictly in the user's real database items
 */
const generateLifeOSCanvases = (items: Item[]): CanvasBoard[] => {
  const tasks = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isArchived);
  const notes = items.filter(i => (i.type === 'note' || i.type === 'knowledge' || i.type === 'idea') && !i.deletedAt && !i.isArchived);
  const goals = items.filter(i => (i.type === 'goal' || i.type === 'project') && !i.deletedAt && !i.isArchived);

  // 1. Board: Daily Focus & Execution Matrix
  const focusTasks = tasks.slice(0, 3);
  const taskNodes: CanvasNode[] = focusTasks.map((t, idx) => ({
    id: `node-task-${t.id || idx}`,
    type: 'task',
    title: t.title,
    subtitle: t.body ? (t.body.length > 90 ? t.body.substring(0, 90) + '...' : t.body) : `Pillar: ${t.pillar || 'General'} • Priority: ${t.priority || 'Normal'}`,
    body: t.body,
    x: idx === 0 ? 80 : idx === 1 ? 440 : 260,
    y: idx === 0 ? 80 : idx === 1 ? 110 : 340,
    width: 290,
    tags: t.tags && t.tags.length > 0 ? t.tags : ['task', t.pillar || 'focus'],
    pillar: t.pillar || 'physical',
    priority: t.priority || 'normal',
    status: t.status || 'todo',
    itemId: t.id
  }));

  const boardExecution: CanvasBoard = {
    id: 'execution-matrix',
    title: 'Daily Focus & Tasks',
    nodesCount: taskNodes.length,
    updatedAt: 'Live',
    diagramType: 'wireframe',
    nodes: taskNodes.length > 0 ? taskNodes : [
      {
        id: 'sample-task-1',
        type: 'task',
        title: 'Complete Primary Focus Priority',
        subtitle: 'Break down deliverable into clear execution checkpoints',
        x: 100,
        y: 100,
        width: 290,
        tags: ['focus', 'priority'],
        pillar: 'physical',
        priority: 'high'
      }
    ],
    edges: taskNodes.length >= 2 ? taskNodes.slice(0, -1).map((t, idx) => ({
      id: `edge-t-${idx + 1}`,
      from: t.id,
      to: taskNodes[idx + 1].id,
      label: idx === 0 ? 'P0 Priority' : idx === 1 ? 'Next Action' : 'Sequenced'
    })) : [],
    docTitle: 'Daily Execution & Focus Matrix',
    docContent: {
      summary: `Active execution stream connecting ${taskNodes.length} key tasks across your Sankalp quadrants.`,
      quote: 'Action produces clarity. Focus on the single highest-leverage deliverable.',
      bullets: taskNodes.map(t => `${t.title} (${t.priority || 'Normal'})`),
      tableRows: taskNodes.map((t, i) => ({
        day: `Step ${i + 1}`,
        route: t.title,
        walking: t.pillar || 'Core'
      }))
    }
  };

  // 2. Board: Second Brain & Knowledge Lattice (Dynamic for ALL user notes)
  const brainNotes = notes;
  const noteNodes: CanvasNode[] = brainNotes.map((n, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    return {
      id: `node-note-${n.id || idx}`,
      type: (n.type === 'knowledge' || n.type === 'idea') ? (n.type as any) : 'note',
      title: n.title,
      subtitle: n.body ? (n.body.length > 90 ? n.body.substring(0, 90) + '...' : n.body) : 'Persistent knowledge card in your second brain',
      body: n.body,
      x: 80 + col * 330,
      y: 90 + row * 220,
      width: 295,
      tags: n.tags && n.tags.length > 0 ? n.tags : ['notes', n.pillar || 'mind'],
      pillar: n.pillar || 'mental',
      itemId: n.id
    };
  });

  const noteEdges: CanvasEdge[] = [];
  for (let i = 0; i < noteNodes.length; i++) {
    for (let j = i + 1; j < noteNodes.length; j++) {
      const a = noteNodes[i];
      const b = noteNodes[j];
      const sharedTag = a.tags?.find(t => b.tags?.includes(t));
      if (sharedTag) {
        noteEdges.push({
          id: `edge-${a.id}-${b.id}`,
          from: a.id,
          to: b.id,
          label: `#${sharedTag}`
        });
      }
    }
  }
  if (noteEdges.length === 0 && noteNodes.length >= 2) {
    for (let i = 0; i < Math.min(noteNodes.length - 1, 6); i++) {
      noteEdges.push({
        id: `edge-seq-${i}`,
        from: noteNodes[i].id,
        to: noteNodes[i + 1].id,
        label: 'Knowledge flow'
      });
    }
  }

  // Connect any remaining isolated notes so no card is left disconnected
  noteNodes.forEach((node, i) => {
    const isConnected = noteEdges.some(e => e.from === node.id || e.to === node.id);
    if (!isConnected && noteNodes.length > 1) {
      const targetNode = i === 0 ? noteNodes[1] : noteNodes[i - 1];
      noteEdges.push({
        id: `edge-note-link-${node.id}`,
        from: targetNode.id,
        to: node.id,
        label: 'Knowledge flow'
      });
    }
  });

  const boardSecondBrain: CanvasBoard = {
    id: 'second-brain',
    title: 'Second Brain Knowledge',
    nodesCount: noteNodes.length,
    updatedAt: 'Live',
    diagramType: 'branching',
    nodes: noteNodes.length > 0 ? noteNodes : [
      {
        id: 'sample-note-1',
        type: 'note',
        title: 'Core Mental Models & First Principles',
        subtitle: 'Deconstruct complex goals into fundamental axioms',
        x: 120,
        y: 120,
        width: 290,
        tags: ['axioms', 'mental-models'],
        pillar: 'mental'
      }
    ],
    edges: noteEdges.length > 0 ? noteEdges : (noteNodes.length >= 2 ? [
      { id: 'edge-b1', from: noteNodes[0].id, to: noteNodes[1].id, label: 'Associative link' }
    ] : []),
    docTitle: 'Second Brain Knowledge Lattice',
    docContent: {
      summary: `Spatial knowledge web linking ${noteNodes.length} notes, ideas, and mental models.`,
      quote: 'Knowledge is not an isolated list of facts, but a lattice of interrelated mental models.',
      bullets: noteNodes.map(n => n.title),
      tableRows: noteNodes.map((n, i) => ({
        day: `Concept ${i + 1}`,
        route: n.title,
        walking: n.pillar || 'Mental'
      }))
    }
  };

  // 3. Board: Goals & Strategic Horizons
  const strategicItems = goals.length > 0 ? goals.slice(0, 3) : tasks.slice(0, 2);
  const goalNodes: CanvasNode[] = strategicItems.map((g, idx) => ({
    id: `node-goal-${g.id || idx}`,
    type: g.type === 'goal' ? 'goal' : g.type === 'project' ? 'project' : 'task',
    title: g.title,
    subtitle: g.body ? (g.body.length > 90 ? g.body.substring(0, 90) + '...' : g.body) : 'High-level strategic pillar deliverable',
    body: g.body,
    x: idx === 0 ? 90 : idx === 1 ? 450 : 270,
    y: idx === 0 ? 80 : idx === 1 ? 130 : 360,
    width: 290,
    tags: g.tags || ['strategic', 'horizon'],
    pillar: g.pillar || 'spiritual',
    itemId: g.id
  }));

  const boardGoals: CanvasBoard = {
    id: 'strategic-horizons',
    title: 'Goals & Strategic Horizons',
    nodesCount: goalNodes.length,
    updatedAt: 'Active',
    diagramType: 'tree',
    nodes: goalNodes,
    edges: goalNodes.length >= 2 ? goalNodes.slice(0, -1).map((g, idx) => ({
      id: `edge-g-${idx + 1}`,
      from: g.id,
      to: goalNodes[idx + 1].id,
      label: idx === 0 ? 'Milestone dependency' : 'Sub-goal alignment'
    })) : [],
    docTitle: 'Strategic Horizons & Goal Alignment',
    docContent: {
      summary: `High-leverage milestone alignment across key strategic initiatives.`,
      quote: 'A goal without an execution timeline is merely a wish.',
      bullets: goalNodes.map(g => g.title),
      tableRows: goalNodes.map((g, i) => ({
        day: `Milestone ${i + 1}`,
        route: g.title,
        walking: g.pillar || 'Strategy'
      }))
    }
  };

  // 4. Board: Visual Ideation Scratchpad
  const boardScratchpad: CanvasBoard = {
    id: 'visual-scratchpad',
    title: 'Visual Scratchpad',
    nodesCount: 2,
    updatedAt: 'Active',
    diagramType: 'curve',
    nodes: [
      {
        id: 'scratch-hub',
        type: 'note',
        title: 'Central Ideation Hub',
        subtitle: 'Double click canvas to drop cards. Use Link tool to connect ideas.',
        body: 'Drag cards to rearrange freely. Click [+ Add Item] to pull real tasks and notes into this canvas.',
        x: 100,
        y: 110,
        width: 290,
        tags: ['brainstorm', 'spatial']
      },
      {
        id: 'scratch-action',
        type: 'record',
        title: 'Actionable Synthesis',
        subtitle: 'Connect thoughts with glowing bezier edges and export to My Notes.',
        x: 460,
        y: 180,
        width: 280,
        tags: ['action', 'execution']
      }
    ],
    edges: [
      { id: 'scratch-e1', from: 'scratch-hub', to: 'scratch-action', label: 'Sparks action' }
    ],
    docTitle: 'Open Spatial Brainstorming',
    docContent: {
      summary: 'A clean 2D spatial canvas for non-linear thinking, system deconstruction, and visual planning.',
      quote: 'The mind is for having ideas, not for holding them.',
      bullets: [
        'Double-click anywhere to place a new note',
        'Use the Link tool to draw bezier connections',
        'Organize thoughts visually with zero friction'
      ],
      tableRows: [
        { day: 'Phase 1', route: 'Capture divergent thoughts', walking: 'Exploration' },
        { day: 'Phase 2', route: 'Synthesize convergent plan', walking: 'Execution' }
      ]
    }
  };

  return [boardExecution, boardSecondBrain, boardGoals, boardScratchpad];
};

export const CanvasWorkspace: React.FC<CanvasWorkspaceProps> = ({ 
  onEditTask, 
  onNewItem: _onNewItem,
  currentView: _currentView = 'graph',
  onViewChange,
  initialBoardId,
  hideViewSwitcher = false,
  onNavigateToNotes
}) => {
  const items = useStore(state => state.items);
  const addItemToStore = useStore(state => state.addItem);

  // Load from localStorage or initialize from items
  const [canvases, setCanvases] = useState<CanvasBoard[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not read saved canvases:', e);
    }
    return generateLifeOSCanvases(items);
  });

  const [activeCanvasId, setActiveCanvasId] = useState<string>(() => {
    if (initialBoardId && canvases.some(c => c.id === initialBoardId)) {
      return initialBoardId;
    }
    return canvases[0]?.id || 'execution-matrix';
  });

  // Keep live system canvases (Second Brain & Daily Tasks) dynamically connected to user items
  useEffect(() => {
    const liveCanvases = generateLifeOSCanvases(items);
    setCanvases(prevCanvases => {
      return liveCanvases.map(live => {
        const existing = prevCanvases.find(p => p.id === live.id);
        if (!existing) return live;
        return {
          ...live,
          edges: existing.edges.length > live.edges.length ? existing.edges : live.edges
        };
      });
    });
  }, [items]);

  // If initialBoardId changes, switch to that canvas
  useEffect(() => {
    if (initialBoardId) {
      setActiveCanvasId(initialBoardId);
    }
  }, [initialBoardId]);

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(canvases));
    } catch (e) {
      console.warn('Could not save canvases:', e);
    }
  }, [canvases]);

  // Layout Controls
  const [showDrawer, setShowDrawer] = useState<boolean>(true);
  const [showDocPanel, setShowDocPanel] = useState<boolean>(false);
  const [activeTool, setActiveTool] = useState<'pointer' | 'text' | 'link'>('pointer');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showTemplatesModal, setShowTemplatesModal] = useState<boolean>(false);

  // Interactive Linking Mode
  const [linkSourceNodeId, setLinkSourceNodeId] = useState<string | null>(null);
  const [linkNotification, setLinkNotification] = useState<string | null>(null);

  // Viewport Pan & Zoom
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 30, y: 30 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Dragging Nodes
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Drawer Search & Board Modal
  const [searchDrawer, setSearchDrawer] = useState<string>('');
  const [showNewBoardModal, setShowNewBoardModal] = useState<boolean>(false);
  const [newBoardName, setNewBoardName] = useState<string>('');

  // Add Item from Life OS Library Modal
  const [showLibraryModal, setShowLibraryModal] = useState<boolean>(false);
  const [librarySearch, setLibrarySearch] = useState<string>('');
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'task' | 'note' | 'project'>('all');

  // CogniGuide AI Mind Map, Flashcards & Quiz Studio Modal
  const [showCogniGuideModal, setShowCogniGuideModal] = useState<boolean>(false);

  const handleImportCogniGuideMap = (mindMap: MindMapResult) => {
    const centralNodeId = `node-cg-root-${Date.now()}`;
    const centralNode: CanvasNode = {
      id: centralNodeId,
      type: 'goal',
      title: mindMap.centralTopic,
      subtitle: mindMap.overview.slice(0, 80),
      body: mindMap.overview,
      x: 600,
      y: 350,
      width: 280,
      color: '#2563EB',
      pillar: 'mental',
      tags: ['cogniguide', 'ai-mindmap']
    };

    const newNodes: CanvasNode[] = [centralNode];
    const newEdges: CanvasEdge[] = [];

    const totalBranches = mindMap.branches.length;
    mindMap.branches.forEach((branch, bIdx) => {
      const angle = (bIdx / totalBranches) * 2 * Math.PI;
      const branchX = 600 + Math.cos(angle) * 360;
      const branchY = 350 + Math.sin(angle) * 260;
      const branchId = `node-cg-b-${bIdx + 1}-${Date.now()}`;

      newNodes.push({
        id: branchId,
        type: 'project',
        title: branch.title,
        subtitle: branch.summary || '',
        body: branch.summary,
        x: branchX,
        y: branchY,
        width: 240,
        color: branch.color || '#2E7D5B',
        pillar: 'mental',
        tags: ['branch']
      });

      newEdges.push({
        id: `edge-${centralNodeId}-${branchId}`,
        from: centralNodeId,
        to: branchId,
        label: 'branch'
      });

      branch.subtopics.forEach((sub, sIdx) => {
        const subAngle = angle + (sIdx - (branch.subtopics.length - 1) / 2) * 0.35;
        const subX = branchX + Math.cos(subAngle) * 220;
        const subY = branchY + Math.sin(subAngle) * 180;
        const subId = `node-cg-s-${bIdx + 1}-${sIdx + 1}-${Date.now()}`;

        newNodes.push({
          id: subId,
          type: 'note',
          title: sub.title,
          subtitle: sub.details ? sub.details.slice(0, 60) : '',
          body: `${sub.details || ''}${sub.examples && sub.examples.length > 0 ? `\nExamples: ${sub.examples.join(', ')}` : ''}`,
          x: subX,
          y: subY,
          width: 220,
          color: branch.color || '#38BDF8',
          tags: ['subtopic']
        });

        newEdges.push({
          id: `edge-${branchId}-${subId}`,
          from: branchId,
          to: subId,
          label: 'detail'
        });
      });
    });

    const newBoard: CanvasBoard = {
      id: `board-cg-${Date.now()}`,
      title: `Mind Map: ${mindMap.centralTopic}`,
      nodesCount: newNodes.length,
      updatedAt: 'Just now',
      diagramType: 'branching',
      nodes: newNodes,
      edges: newEdges,
      docTitle: mindMap.centralTopic,
      docContent: {
        summary: mindMap.overview,
        quote: 'Automated synthesis via CogniGuide AI Engine.',
        bullets: mindMap.branches.map(b => `${b.title}: ${b.subtopics.map(s => s.title).join(', ')}`),
        tableRows: []
      }
    };

    setCanvases(prev => [newBoard, ...prev]);
    setActiveCanvasId(newBoard.id);
    setShowCogniGuideModal(false);
    handleViewChange('canvas');
  };

  // Unified Multi-Mode Workspace State (Canvas | Force Graph | Hierarchy Tree)
  const [internalView, setInternalView] = useState<'canvas' | 'tree' | 'graph'>(() => {
    try {
      const saved = localStorage.getItem('sankalp_active_canvas_view');
      if (saved === 'canvas' || saved === 'graph' || saved === 'tree') return saved;
    } catch {
      // ignore
    }
    return _currentView || 'canvas';
  });

  const activeView = _currentView && _currentView !== 'canvas' && _currentView !== internalView ? _currentView : internalView;

  const handleViewChange = (newView: 'canvas' | 'tree' | 'graph') => {
    setInternalView(newView);
    try {
      localStorage.setItem('sankalp_active_canvas_view', newView);
    } catch {
      // ignore
    }
    onViewChange?.(newView);
  };

  // Graph & Tree Interactive Controls
  const [graphSearch, setGraphSearch] = useState<string>('');
  const [graphTypeFilter, setGraphTypeFilter] = useState<'all' | 'task' | 'note' | 'project'>('all');
  const [treeSearch, setTreeSearch] = useState<string>('');
  const [treeTypeFilter, setTreeTypeFilter] = useState<'all' | 'task' | 'note' | 'project'>('all');
  const [selectedPillarFilter, setSelectedPillarFilter] = useState<string | null>(null);
  const [expandAllSignal, setExpandAllSignal] = useState<number>(0);
  const [collapseAllSignal, setCollapseAllSignal] = useState<number>(0);

  const activeCanvas = useMemo(() => {
    return canvases.find(c => c.id === activeCanvasId) || canvases[0] || {
      id: 'default',
      title: 'Canvas',
      nodesCount: 0,
      updatedAt: 'Now',
      diagramType: 'wireframe',
      nodes: [],
      edges: [],
      docTitle: 'Canvas Overview',
      docContent: { summary: '', quote: '', bullets: [], tableRows: [] }
    };
  }, [canvases, activeCanvasId]);

  const selectedNode = useMemo(() => {
    return activeCanvas.nodes.find(n => n.id === selectedNodeId) || null;
  }, [activeCanvas.nodes, selectedNodeId]);

  const filteredCanvases = useMemo(() => {
    if (!searchDrawer.trim()) return canvases;
    const q = searchDrawer.toLowerCase();
    return canvases.filter(c => c.title.toLowerCase().includes(q));
  }, [canvases, searchDrawer]);

  // Dynamic summary derived from active canvas nodes
  const canvasSummary = useMemo(() => {
    const total = activeCanvas.nodes.length;
    const tasks = activeCanvas.nodes.filter(n => n.type === 'task');
    const notes = activeCanvas.nodes.filter(n => n.type === 'note' || n.type === 'record');
    const edges = activeCanvas.edges.length;
    return { total, tasks: tasks.length, notes: notes.length, edges };
  }, [activeCanvas]);

  // Fit view calculation to center all nodes
  const handleFitCanvas = useCallback(() => {
    if (!activeCanvas?.nodes || activeCanvas.nodes.length === 0) {
      setPan({ x: 50, y: 50 });
      setZoom(1);
      return;
    }
    const minX = Math.min(...activeCanvas.nodes.map(n => n.x));
    const maxX = Math.max(...activeCanvas.nodes.map(n => n.x + (n.width || 280)));
    const minY = Math.min(...activeCanvas.nodes.map(n => n.y));
    const maxY = Math.max(...activeCanvas.nodes.map(n => n.y + 160));

    const containerRect = canvasRef.current?.getBoundingClientRect();
    const availableWidth = containerRect ? containerRect.width : 780;
    const availableHeight = containerRect ? containerRect.height : 560;

    const contentWidth = Math.max(maxX - minX + 100, 420);
    const contentHeight = Math.max(maxY - minY + 100, 320);

    const fitZoom = Math.min(
      Math.max(Math.min(availableWidth / contentWidth, availableHeight / contentHeight, 1.0), 0.55),
      1.15
    );

    const fitPanX = Math.round((availableWidth - (maxX - minX) * fitZoom) / 2 - minX * fitZoom);
    const fitPanY = Math.round((availableHeight - (maxY - minY) * fitZoom) / 2 - minY * fitZoom);

    setZoom(Number(fitZoom.toFixed(2)));
    setPan({ x: Math.max(fitPanX, 20), y: Math.max(fitPanY, 20) });
  }, [activeCanvas]);

  // Auto-fit on initial render or canvas change
  useEffect(() => {
    const timer = setTimeout(() => {
      handleFitCanvas();
    }, 120);
    return () => clearTimeout(timer);
  }, [activeCanvasId, handleFitCanvas]);

  // Reset canvases to fresh store items
  const handleResetToDefaults = () => {
    if (window.confirm('Reset canvases to match current Sankalp items? Custom nodes will be re-seeded.')) {
      const fresh = generateLifeOSCanvases(items);
      setCanvases(fresh);
      setActiveCanvasId(fresh[0].id);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  // Canvas Pan Handlers
  const handleMouseDownCanvas = (e: React.MouseEvent) => {
    if (activeTool !== 'pointer' || draggingNodeId) return;
    setIsPanning(true);
    setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMoveCanvas = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    } else if (draggingNodeId) {
      const containerRect = canvasRef.current?.getBoundingClientRect();
      if (!containerRect) return;
      const mouseCanvasX = (e.clientX - containerRect.left - pan.x) / zoom;
      const mouseCanvasY = (e.clientY - containerRect.top - pan.y) / zoom;

      setCanvases(prev => prev.map(c => {
        if (c.id !== activeCanvasId) return c;
        return {
          ...c,
          nodes: c.nodes.map(n => {
            if (n.id !== draggingNodeId) return n;
            return {
              ...n,
              x: Math.round(mouseCanvasX - dragOffset.x),
              y: Math.round(mouseCanvasY - dragOffset.y)
            };
          })
        };
      }));
    }
  };

  const handleMouseUpCanvas = () => {
    setIsPanning(false);
    setDraggingNodeId(null);
  };

  // Node Drag Start
  const handleNodeMouseDown = (e: React.MouseEvent, node: CanvasNode) => {
    e.stopPropagation();

    // If linking mode is active, handle link creation
    if (activeTool === 'link') {
      handleLinkNodeClick(node.id);
      return;
    }

    const containerRect = canvasRef.current?.getBoundingClientRect();
    if (!containerRect) return;
    const mouseCanvasX = (e.clientX - containerRect.left - pan.x) / zoom;
    const mouseCanvasY = (e.clientY - containerRect.top - pan.y) / zoom;

    setDraggingNodeId(node.id);
    setDragOffset({
      x: mouseCanvasX - node.x,
      y: mouseCanvasY - node.y
    });
  };

  // Handle Link Tool Selection on Node
  const handleLinkNodeClick = (nodeId: string) => {
    if (!linkSourceNodeId) {
      setLinkSourceNodeId(nodeId);
      const sourceNode = activeCanvas.nodes.find(n => n.id === nodeId);
      setLinkNotification(`Selected "${sourceNode?.title || 'Card'}". Now click a second card to connect.`);
    } else if (linkSourceNodeId === nodeId) {
      setLinkSourceNodeId(null);
      setLinkNotification(null);
    } else {
      // Connect source to target
      const fromId = linkSourceNodeId;
      const toId = nodeId;
      const exists = activeCanvas.edges.some(e => (e.from === fromId && e.to === toId) || (e.from === toId && e.to === fromId));
      
      if (!exists) {
        const newEdge: CanvasEdge = {
          id: `edge-${Date.now()}`,
          from: fromId,
          to: toId,
          label: 'Connected'
        };
        setCanvases(prev => prev.map(c => {
          if (c.id !== activeCanvasId) return c;
          return {
            ...c,
            edges: [...c.edges, newEdge]
          };
        }));
      }

      setLinkSourceNodeId(null);
      setLinkNotification('Cards connected! Switch to Move tool or link more cards.');
      setTimeout(() => setLinkNotification(null), 3000);
    }
  };

  // Delete Edge
  const handleDeleteEdge = (edgeId: string) => {
    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        edges: c.edges.filter(e => e.id !== edgeId)
      };
    }));
  };

  // Update node properties (colors, text, type, pillar)
  const handleUpdateNode = (nodeId: string, updates: Partial<CanvasNode>) => {
    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        nodes: c.nodes.map(n => n.id === nodeId ? { ...n, ...updates } : n)
      };
    }));
  };

  // Add child node connected to selected node
  const handleAddConnectedChild = (parentId: string) => {
    const parent = activeCanvas.nodes.find(n => n.id === parentId);
    if (!parent) return;
    const newId = `node-${Date.now()}`;
    const newNode: CanvasNode = {
      id: newId,
      title: 'New Sub-Topic',
      subtitle: 'Double click to edit details...',
      x: parent.x + (parent.width || 280) + 50,
      y: parent.y + 30,
      width: 260,
      pillar: parent.pillar || 'mental',
      type: 'note'
    };
    const newEdge: CanvasEdge = {
      id: `edge-${Date.now()}`,
      from: parent.id,
      to: newId,
      label: 'Connected'
    };
    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        nodes: [...c.nodes, newNode],
        edges: [...c.edges, newEdge]
      };
    }));
    setSelectedNodeId(newId);
  };

  // Load a Pre-Built Template onto active canvas
  const handleLoadTemplate = (templateType: 'goals' | 'pillars' | 'architecture' | 'learning' | 'decision' | 'elevated-path') => {
    let newNodes: CanvasNode[] = [];
    let newEdges: CanvasEdge[] = [];
    const baseTs = Date.now();

    if (templateType === 'goals') {
      newNodes = [
        { id: `t-${baseTs}-1`, title: 'Primary Q4 Objective', subtitle: 'Ship MVP & Acquire First 100 Power Users', x: 100, y: 150, width: 280, pillar: 'financial', type: 'goal' },
        { id: `t-${baseTs}-2`, title: 'Milestone 1: Core Engine', subtitle: 'Clean Dexie schema, offline sync & PWA', x: 440, y: 60, width: 260, pillar: 'mental', type: 'task' },
        { id: `t-${baseTs}-3`, title: 'Milestone 2: Design & UI/UX', subtitle: 'Nature-green ergonomics, single-line sidebar', x: 440, y: 180, width: 260, pillar: 'mental', type: 'task' },
        { id: `t-${baseTs}-4`, title: 'Milestone 3: Distribution', subtitle: 'ProductHunt launch, Twitter threads, demo video', x: 440, y: 300, width: 260, pillar: 'relational', type: 'task' },
      ];
      newEdges = [
        { id: `e-${baseTs}-1`, from: `t-${baseTs}-1`, to: `t-${baseTs}-2`, label: 'Phase 1' },
        { id: `e-${baseTs}-2`, from: `t-${baseTs}-1`, to: `t-${baseTs}-3`, label: 'Phase 2' },
        { id: `e-${baseTs}-3`, from: `t-${baseTs}-1`, to: `t-${baseTs}-4`, label: 'Phase 3' },
      ];
    } else if (templateType === 'pillars') {
      newNodes = [
        { id: `t-${baseTs}-1`, title: 'Sankalp Life OS Balance', subtitle: 'Holistic 5 Pillars Equilibrium Protocol', x: 260, y: 200, width: 280, pillar: 'spiritual', type: 'goal' },
        { id: `t-${baseTs}-2`, title: 'Physical Vitality', subtitle: '2.5L Water · Daily 20m Workout · 7h Sleep', x: 40, y: 40, width: 250, pillar: 'physical', type: 'task' },
        { id: `t-${baseTs}-3`, title: 'Mental Mastery', subtitle: 'Deep Work sprints · DSA · IITM curriculum', x: 580, y: 40, width: 250, pillar: 'mental', type: 'task' },
        { id: `t-${baseTs}-4`, title: 'Financial Autonomy', subtitle: 'Quant systems · Asset allocation · GSoC', x: 580, y: 340, width: 250, pillar: 'financial', type: 'task' },
        { id: `t-${baseTs}-5`, title: 'Relational & Network', subtitle: 'Executive presence · LinkedIn weekly · Mentorship', x: 40, y: 340, width: 250, pillar: 'relational', type: 'task' },
      ];
      newEdges = [
        { id: `e-${baseTs}-1`, from: `t-${baseTs}-1`, to: `t-${baseTs}-2`, label: 'Pillar 1' },
        { id: `e-${baseTs}-2`, from: `t-${baseTs}-1`, to: `t-${baseTs}-3`, label: 'Pillar 2' },
        { id: `e-${baseTs}-3`, from: `t-${baseTs}-1`, to: `t-${baseTs}-4`, label: 'Pillar 3' },
        { id: `e-${baseTs}-4`, from: `t-${baseTs}-1`, to: `t-${baseTs}-5`, label: 'Pillar 4' },
      ];
    } else if (templateType === 'architecture') {
      newNodes = [
        { id: `t-${baseTs}-1`, title: 'Fullstack App Architecture', subtitle: 'High-reliability local-first architecture', x: 100, y: 160, width: 280, pillar: 'mental', type: 'goal' },
        { id: `t-${baseTs}-2`, title: 'Client View Layer', subtitle: 'React 19 + Vite + Tailwind CSS + Lucide', x: 450, y: 40, width: 260, pillar: 'mental', type: 'note' },
        { id: `t-${baseTs}-3`, title: 'State & Store Engine', subtitle: 'Zustand single source of truth + outbox queue', x: 450, y: 160, width: 260, pillar: 'mental', type: 'note' },
        { id: `t-${baseTs}-4`, title: 'IndexedDB Persistence', subtitle: 'Dexie v4 zero-latency browser database', x: 450, y: 280, width: 260, pillar: 'mental', type: 'note' },
      ];
      newEdges = [
        { id: `e-${baseTs}-1`, from: `t-${baseTs}-1`, to: `t-${baseTs}-2`, label: 'Renders' },
        { id: `e-${baseTs}-2`, from: `t-${baseTs}-1`, to: `t-${baseTs}-3`, label: 'Manages' },
        { id: `e-${baseTs}-3`, from: `t-${baseTs}-3`, to: `t-${baseTs}-4`, label: 'Persists' },
      ];
    } else if (templateType === 'learning') {
      newNodes = [
        { id: `t-${baseTs}-1`, title: 'Accelerated Learning Topic', subtitle: 'First-principles breakdown framework', x: 100, y: 160, width: 280, pillar: 'mental', type: 'goal' },
        { id: `t-${baseTs}-2`, title: '1. Core Axioms & Laws', subtitle: 'Fundamental principles that cannot be deduced further', x: 450, y: 40, width: 260, pillar: 'mental', type: 'note' },
        { id: `t-${baseTs}-3`, title: '2. Mental Models & Graphs', subtitle: 'Visual analogies and conceptual representations', x: 450, y: 160, width: 260, pillar: 'mental', type: 'note' },
        { id: `t-${baseTs}-4`, title: '3. Feynman Explanation', subtitle: 'Explain in simple language to a 10-year old', x: 450, y: 280, width: 260, pillar: 'mental', type: 'note' },
      ];
      newEdges = [
        { id: `e-${baseTs}-1`, from: `t-${baseTs}-1`, to: `t-${baseTs}-2`, label: 'Foundation' },
        { id: `e-${baseTs}-2`, from: `t-${baseTs}-1`, to: `t-${baseTs}-3`, label: 'Abstraction' },
        { id: `e-${baseTs}-3`, from: `t-${baseTs}-1`, to: `t-${baseTs}-4`, label: 'Synthesis' },
      ];
    } else {
      newNodes = [
        { id: `t-${baseTs}-1`, title: 'High-Stakes Decision', subtitle: 'Apply 8/8/8 & Tradeoff Matrix', x: 100, y: 140, width: 280, pillar: 'mental', type: 'goal' },
        { id: `t-${baseTs}-2`, title: 'Option A: Speed-First', subtitle: 'Fast execution, lower initial scale, rapid feedback', x: 440, y: 60, width: 260, pillar: 'financial', type: 'note' },
        { id: `t-${baseTs}-3`, title: 'Option B: Scale-First', subtitle: 'Thorough architecture, slower initial release', x: 440, y: 220, width: 260, pillar: 'financial', type: 'note' },
      ];
      newEdges = [
        { id: `e-${baseTs}-1`, from: `t-${baseTs}-1`, to: `t-${baseTs}-2`, label: 'Fork A' },
        { id: `e-${baseTs}-2`, from: `t-${baseTs}-1`, to: `t-${baseTs}-3`, label: 'Fork B' },
      ];
    }

    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        nodes: [...c.nodes, ...newNodes],
        edges: [...c.edges, ...newEdges]
      };
    }));
    setShowTemplatesModal(false);
  };

  // Wheel Zoom (Directly zoom in/out on scroll)
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomDelta = e.deltaY * -0.0015;
    setZoom(prev => Math.min(Math.max(prev + zoomDelta, 0.35), 2.5));
  };

  // Double-Click canvas to create note
  const handleDoubleClickCanvas = (e: React.MouseEvent) => {
    const containerRect = canvasRef.current?.getBoundingClientRect();
    if (!containerRect) return;
    const mouseCanvasX = (e.clientX - containerRect.left - pan.x) / zoom;
    const mouseCanvasY = (e.clientY - containerRect.top - pan.y) / zoom;

    const newNode: CanvasNode = {
      id: `node-${Date.now()}`,
      type: 'note',
      title: 'New Thought Card',
      subtitle: 'Double click to edit or link to other cards',
      x: Math.round(mouseCanvasX - 140),
      y: Math.round(mouseCanvasY - 40),
      width: 280,
      tags: ['thought', 'brainstorm'],
      pillar: 'mental'
    };

    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        nodesCount: c.nodes.length + 1,
        nodes: [...c.nodes, newNode]
      };
    }));
  };

  // Create new node with Text tool click or deselect node
  const handleCanvasClick = (e: React.MouseEvent) => {
    setSelectedNodeId(null);
    if (activeTool === 'text') {
      const containerRect = canvasRef.current?.getBoundingClientRect();
      if (!containerRect) return;
      const mouseCanvasX = (e.clientX - containerRect.left - pan.x) / zoom;
      const mouseCanvasY = (e.clientY - containerRect.top - pan.y) / zoom;

      const newNode: CanvasNode = {
        id: `node-${Date.now()}`,
        type: 'note',
        title: 'New Canvas Note',
        subtitle: 'Click to edit thought or action item',
        x: Math.round(mouseCanvasX - 140),
        y: Math.round(mouseCanvasY - 40),
        width: 280,
        tags: ['canvas', 'note'],
        pillar: 'mental'
      };

      setCanvases(prev => prev.map(c => {
        if (c.id !== activeCanvasId) return c;
        return {
          ...c,
          nodesCount: c.nodes.length + 1,
          nodes: [...c.nodes, newNode]
        };
      }));
      setActiveTool('pointer');
    }
  };

  // Delete node
  const handleDeleteNode = (nodeId: string) => {
    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        nodesCount: Math.max(c.nodes.length - 1, 0),
        nodes: c.nodes.filter(n => n.id !== nodeId),
        edges: c.edges.filter(e => e.from !== nodeId && e.to !== nodeId)
      };
    }));
  };

  // Add Item from Life OS Library
  const handleAddItemToCanvas = (item: Item) => {
    const containerRect = canvasRef.current?.getBoundingClientRect();
    const centerX = containerRect ? (containerRect.width / 2 - pan.x) / zoom : 200;
    const centerY = containerRect ? (containerRect.height / 2 - pan.y) / zoom : 150;

    const newNode: CanvasNode = {
      id: `canvas-item-${item.id}-${Date.now()}`,
      type: (item.type === 'task' || item.type === 'note' || item.type === 'knowledge' || item.type === 'project' || item.type === 'goal') 
        ? (item.type as any) 
        : 'note',
      title: item.title,
      subtitle: item.body ? (item.body.length > 90 ? item.body.substring(0, 90) + '...' : item.body) : `Pillar: ${item.pillar || 'General'}`,
      body: item.body,
      x: Math.round(centerX - 140 + (Math.random() * 40 - 20)),
      y: Math.round(centerY - 50 + (Math.random() * 40 - 20)),
      width: 285,
      tags: item.tags || [item.type],
      pillar: item.pillar,
      priority: item.priority,
      status: item.status,
      itemId: item.id
    };

    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        nodesCount: c.nodes.length + 1,
        nodes: [...c.nodes, newNode]
      };
    }));

    setShowLibraryModal(false);
  };

  // Auto-Tidy Layout algorithm (arranges cards in neat grid)
  const handleAutoTidyLayout = () => {
    const cols = Math.min(Math.max(Math.ceil(Math.sqrt(activeCanvas.nodes.length)), 2), 3);
    const spacingX = 330;
    const spacingY = 170;
    const startX = 60;
    const startY = 70;

    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return {
        ...c,
        nodes: c.nodes.map((n, idx) => ({
          ...n,
          x: startX + (idx % cols) * spacingX,
          y: startY + Math.floor(idx / cols) * spacingY
        }))
      };
    }));

    handleFitCanvas();
  };

  // Auto-Link Related cards (connects cards sharing pillar or tags)
  const handleAutoLinkRelated = () => {
    const nodes = activeCanvas.nodes;
    const newEdges: CanvasEdge[] = [...activeCanvas.edges];

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const samePillar = a.pillar && b.pillar && a.pillar === b.pillar;
        const matchingTag = a.tags && b.tags && a.tags.some(t => b.tags?.includes(t));

        if (samePillar || matchingTag) {
          const exists = newEdges.some(e => (e.from === a.id && e.to === b.id) || (e.from === b.id && e.to === a.id));
          if (!exists) {
            newEdges.push({
              id: `edge-auto-${Date.now()}-${i}-${j}`,
              from: a.id,
              to: b.id,
              label: matchingTag ? 'Shared Tag' : 'Pillar'
            });
          }
        }
      }
    }

    // Connect any remaining isolated cards so every card is connected
    nodes.forEach((node, idx) => {
      const isConnected = newEdges.some(e => e.from === node.id || e.to === node.id);
      if (!isConnected && nodes.length > 1) {
        const neighbor = idx > 0 ? nodes[idx - 1] : nodes[1];
        newEdges.push({
          id: `edge-connect-${Date.now()}-${node.id}`,
          from: neighbor.id,
          to: node.id,
          label: 'Linked'
        });
      }
    });

    setCanvases(prev => prev.map(c => {
      if (c.id !== activeCanvasId) return c;
      return { ...c, edges: newEdges };
    }));
  };

  // Export Canvas Synthesis as a Real Life OS Note
  const handleExportAsNote = async () => {
    const markdownContent = `# ${activeCanvas.title}\n\n` +
      `*Exported from Sankalp Mind Map on ${new Date().toLocaleDateString()}*\n\n` +
      `## Overview\n${activeCanvas.docContent.summary || 'Spatial mind map breakdown'}\n\n` +
      `> "${activeCanvas.docContent.quote}"\n\n` +
      `## Cards on this Board (${activeCanvas.nodes.length})\n` +
      activeCanvas.nodes.map(n => `- **[${n.type.toUpperCase()}]** ${n.title}\n  *${n.subtitle}*`).join('\n') +
      `\n\n## Connections (${activeCanvas.edges.length})\n` +
      activeCanvas.edges.map(e => {
        const from = activeCanvas.nodes.find(n => n.id === e.from)?.title || e.from;
        const to = activeCanvas.nodes.find(n => n.id === e.to)?.title || e.to;
        return `- ${from} → ${to} (${e.label || 'Linked'})`;
      }).join('\n');

    await addItemToStore({
      title: `${activeCanvas.title} (Mind Map Outline)`,
      body: markdownContent,
      type: 'note',
      pillar: 'mental',
      tags: ['mindmap-export', 'outline', 'review']
    });

    alert(`Saved "${activeCanvas.title}" outline into your Sankalp Notes!`);
  };

  // Create New Canvas Board
  const handleCreateNewCanvas = () => {
    if (!newBoardName.trim()) return;
    const newId = `board-${Date.now()}`;
    const newBoard: CanvasBoard = {
      id: newId,
      title: newBoardName.trim(),
      nodesCount: 0,
      updatedAt: 'Just now',
      diagramType: 'wireframe',
      nodes: [
        {
          id: `starter-${Date.now()}`,
          type: 'note',
          title: `${newBoardName.trim()} Hub`,
          subtitle: 'Double click canvas to add cards or click [+ Add Item]',
          x: 100,
          y: 100,
          width: 280,
          tags: ['hub', 'starter'],
          pillar: 'mental'
        }
      ],
      edges: [],
      docTitle: `${newBoardName.trim()} Plan`,
      docContent: {
        summary: `Canvas workspace for ${newBoardName.trim()}.`,
        quote: 'Start with what you know, build connections as clarity develops.',
        bullets: ['Place note cards', 'Link dependencies', 'Synthesize with Copilot'],
        tableRows: [{ day: 'Step 1', route: 'Brainstorm elements', walking: 'Active' }]
      }
    };

    setCanvases(prev => [...prev, newBoard]);
    setActiveCanvasId(newId);
    setNewBoardName('');
    setShowNewBoardModal(false);
  };

  // Connector Bezier line renderer
  const renderEdge = (edge: CanvasEdge) => {
    const fromNode = activeCanvas.nodes.find(n => n.id === edge.from);
    const toNode = activeCanvas.nodes.find(n => n.id === edge.to);
    if (!fromNode || !toNode) return null;

    const fromWidth = fromNode.width || 280;
    const toWidth = toNode.width || 280;
    const fromHeight = 90;

    const x1 = fromNode.x + fromWidth / 2;
    const y1 = fromNode.y + fromHeight;
    const x2 = toNode.x + toWidth / 2;
    const y2 = toNode.y + fromHeight;

    const dx = Math.abs(x2 - x1) * 0.45;
    const dy = Math.abs(y2 - y1) * 0.45;

    const cx1 = x1 + Math.max(dx, 40);
    const cy1 = y1 + Math.min(dy, 50);
    const cx2 = x2 - Math.max(dx, 40);
    const cy2 = y2 - Math.min(dy, 50);

    const pathData = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;

    return (
      <g key={edge.id} className="group/edge cursor-pointer" onClick={() => handleDeleteEdge(edge.id)}>
        <path
          d={pathData}
          fill="none"
          stroke="rgba(56, 189, 248, 0.45)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="5 5"
          className="group-hover/edge:stroke-[#38BDF8] group-hover/edge:stroke-[3.5] transition-all"
        />
        {/* Clean edge without cluttering circle dots */}
      </g>
    );
  };

  // Available library items for modal
  const availableLibraryItems = useMemo(() => {
    let result = items.filter(i => !i.deletedAt && !i.isArchived);
    if (libraryFilter !== 'all') {
      if (libraryFilter === 'task') result = result.filter(i => i.type === 'task');
      else if (libraryFilter === 'note') result = result.filter(i => i.type === 'note' || i.type === 'knowledge' || i.type === 'idea');
      else if (libraryFilter === 'project') result = result.filter(i => i.type === 'project' || i.type === 'goal');
    }
    if (librarySearch.trim()) {
      const q = librarySearch.toLowerCase();
      result = result.filter(i => i.title.toLowerCase().includes(q) || (i.body && i.body.toLowerCase().includes(q)));
    }
    return result;
  }, [items, libraryFilter, librarySearch]);

  return (
    <div className="flex flex-col h-full w-full bg-[var(--bg-base)] text-[var(--text-primary)] select-none overflow-hidden relative font-sans transition-colors">
      
      {/* 1. TOP COMMAND BAR & FIRST-CLASS VIEW SWITCHER */}
      <div className="h-13 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-30 gap-3">
        
        {/* Left: View Switcher (Canvas / Force Graph / Tree) & Drawer Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!hideViewSwitcher && (
            <div className="flex items-center bg-slate-100 dark:bg-black/60 border border-slate-200 dark:border-white/[0.1] rounded-xl p-0.5 shadow-inner">
              <button 
                type="button"
                onClick={() => handleViewChange('graph')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  activeView === 'graph'
                    ? 'bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/[0.06]'
                }`}
                title="Interactive D3 Force Graph"
              >
                <Share2 size={13} />
                <span>Force Graph</span>
              </button>
              <button 
                type="button"
                onClick={() => handleViewChange('tree')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  activeView === 'tree'
                    ? 'bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/[0.06]'
                }`}
                title="Pillar Hierarchy Tree"
              >
                <Layers size={13} />
                <span>Hierarchy Tree</span>
              </button>
            </div>
          )}

          <button 
            type="button" 
            onClick={() => setShowDrawer(prev => !prev)}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              showDrawer ? 'bg-slate-100 dark:bg-white/[0.08] border-slate-200 dark:border-white/[0.15] text-slate-900 dark:text-white' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]'
            }`}
            title={activeView === 'canvas' ? "Toggle Boards Drawer" : "Toggle Pillars Navigator"}
          >
            <PanelLeft size={14} />
          </button>
        </div>

        {/* Center: Contextual Tools depending on activeView */}
        <div className="flex-1 flex items-center justify-center gap-2 overflow-x-auto [scrollbar-width:none] px-2 min-w-0">
          {activeView === 'canvas' && (
            <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] max-w-2xl px-2">
              {canvases.map(c => {
                const isActive = c.id === activeCanvasId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setActiveCanvasId(c.id);
                      setLinkSourceNodeId(null);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-slate-100 dark:bg-white/[0.12] text-slate-900 dark:text-white font-semibold border-[#2E7D5B] dark:border-[#72C68B]/60 shadow-xs'
                        : 'bg-white dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.05] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    <FileText size={12} className={isActive ? 'text-[#2E7D5B] dark:text-[#72C68B]' : 'text-slate-400'} />
                    <span className="max-w-[140px] truncate">{c.title}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-black/40 text-slate-600 dark:text-slate-400 font-mono">
                      {c.nodes.length}
                    </span>
                  </button>
                );
              })}

              <button 
                type="button"
                onClick={() => setShowNewBoardModal(true)}
                className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] rounded-lg border border-dashed border-slate-300 dark:border-white/10 shrink-0 cursor-pointer"
                title="Create New Canvas Board"
              >
                <Plus size={13} />
              </button>
            </div>
          )}

          {activeView === 'graph' && (
            <div className="flex items-center gap-2.5 max-w-xl w-full">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs w-full max-w-xs">
                <Search size={13} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Filter graph nodes..."
                  value={graphSearch}
                  onChange={(e) => setGraphSearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-slate-800 dark:text-white text-xs w-full placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
                {graphSearch && (
                  <button onClick={() => setGraphSearch('')} className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer">
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-1 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] rounded-xl p-0.5">
                {(['all', 'task', 'note', 'project'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setGraphTypeFilter(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                      graphTypeFilter === t
                        ? 'bg-white dark:bg-white/[0.12] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {t === 'all' ? 'All' : `${t}s`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeView === 'tree' && (
            <div className="flex items-center gap-2.5 max-w-xl w-full">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs w-full max-w-xs">
                <Search size={13} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search hierarchy items..."
                  value={treeSearch}
                  onChange={(e) => setTreeSearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-slate-800 dark:text-white text-xs w-full placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
                {treeSearch && (
                  <button onClick={() => setTreeSearch('')} className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer">
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-1 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] rounded-xl p-0.5">
                {(['all', 'task', 'note', 'project'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTreeTypeFilter(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                      treeTypeFilter === t
                        ? 'bg-white dark:bg-white/[0.12] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {t === 'all' ? 'All' : `${t}s`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Universal CogniGuide AI Studio Launcher Button */}
          <button
            type="button"
            onClick={() => setShowCogniGuideModal(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer shadow-sm transition-all hover:scale-105 active:scale-95"
            title="CogniGuide AI Studio — Generate Mind Maps, Flashcards & Practice Quizzes"
          >
            <Sparkles size={13} className="text-yellow-300 animate-pulse" />
            <span className="hidden sm:inline">AI Mind Map Maker</span>
            <span className="sm:hidden">AI Maker</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTemplatesModal(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs font-semibold cursor-pointer shadow-xs transition-colors"
            title="Browse Professional Mind Map & Canvas Templates"
          >
            <LayoutTemplate size={13} className="text-emerald-500" />
            <span className="hidden sm:inline">Templates</span>
          </button>

          {activeView === 'canvas' && (
            <>
              <button
                type="button"
                onClick={() => setShowLibraryModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/40 text-[#38BDF8] text-xs font-semibold cursor-pointer shadow-xs transition-colors"
                title="Add existing task or note to this canvas"
              >
                <Plus size={13} />
                <span>Add Card</span>
              </button>

              <button
                type="button"
                onClick={handleAutoTidyLayout}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs transition-colors cursor-pointer"
                title="Auto-Tidy Layout (Clean non-overlapping grid)"
              >
                <Sliders size={12} className="text-[#38BDF8]" />
                <span className="hidden sm:inline">Auto-Tidy</span>
              </button>

              <button
                type="button"
                onClick={handleAutoLinkRelated}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs transition-colors cursor-pointer"
                title="Auto-Link related cards by pillar & tags"
              >
                <Link2 size={12} className="text-pink-400" />
                <span className="hidden sm:inline">Auto-Link</span>
              </button>

              <button
                type="button"
                onClick={handleExportAsNote}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs transition-colors cursor-pointer"
                title="Save as Note in Notes & Knowledge"
              >
                <BookOpen size={12} className="text-emerald-500" />
                <span className="hidden sm:inline">Save Note</span>
              </button>

              <button
                type="button"
                onClick={handleFitCanvas}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Fit to View"
              >
                <Maximize2 size={13} />
              </button>

              <button
                type="button"
                onClick={() => setShowDocPanel(prev => !prev)}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  showDocPanel ? 'bg-[#38BDF8]/20 border-[#38BDF8]/50 text-[#38BDF8]' : 'border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                }`}
                title="Toggle Board Outline & Cards"
              >
                <Columns size={13} />
              </button>
            </>
          )}

          {activeView === 'graph' && (
            <>
              {_onNewItem && (
                <button
                  type="button"
                  onClick={() => _onNewItem()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/40 text-[#38BDF8] text-xs font-semibold cursor-pointer shadow-xs transition-colors"
                  title="Capture New Item"
                >
                  <Plus size={13} />
                  <span>Capture</span>
                </button>
              )}
            </>
          )}

          {activeView === 'tree' && (
            <>
              {_onNewItem && (
                <button
                  type="button"
                  onClick={() => _onNewItem()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/40 text-[#38BDF8] text-xs font-semibold cursor-pointer shadow-xs transition-colors"
                  title="Capture New Item"
                >
                  <Plus size={13} />
                  <span>Capture</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setExpandAllSignal(prev => prev + 1)}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.06] text-xs cursor-pointer"
                title="Expand All Pillars"
              >
                <ChevronDown size={13} />
                <span>Expand</span>
              </button>

              <button
                type="button"
                onClick={() => setCollapseAllSignal(prev => prev + 1)}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.06] text-xs cursor-pointer"
                title="Collapse All Pillars"
              >
                <ChevronRight size={13} />
                <span>Collapse</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 2. THREE-PANEL EXPANDABLE WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* PANEL A: LEFT CANVASES / PILLARS LIBRARY DRAWER */}
        {showDrawer && (
          <aside className="w-64 border-r border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col shrink-0 z-20 overflow-hidden">
            {activeView === 'canvas' ? (
              <>
                <div className="p-3 border-b border-slate-200 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08]">
                    <Search size={13} className="text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search canvases..."
                      value={searchDrawer}
                      onChange={(e) => setSearchDrawer(e.target.value)}
                      className="bg-transparent border-none outline-none text-slate-800 dark:text-white text-xs w-full placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Canvases Cards List */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {filteredCanvases.map(c => {
                    const isActive = c.id === activeCanvasId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setActiveCanvasId(c.id);
                          setLinkSourceNodeId(null);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer group ${
                          isActive
                            ? 'bg-slate-100 dark:bg-white/[0.08] border-[#2E7D5B] dark:border-[#72C68B]/60 shadow-sm ring-1 ring-[#2E7D5B]/40'
                            : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/[0.14] hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 dark:text-white group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B] transition-colors truncate">
                            {c.title}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {c.nodes.length} cards
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                          <span className="capitalize">{c.diagramType || 'board'}</span>
                          <span>•</span>
                          <span>{c.updatedAt}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Drawer Actions */}
                <div className="p-3 border-t border-slate-200 dark:border-[#303B30] bg-slate-50 dark:bg-[#181F19] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowNewBoardModal(true)}
                    className="flex items-center gap-1.5 text-xs text-[#2E7D5B] dark:text-[#72C68B] hover:underline font-semibold cursor-pointer"
                  >
                    <FolderPlus size={13} />
                    <span>New Board</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetToDefaults}
                    className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                    title="Reset to default store layout"
                  >
                    <RefreshCw size={11} />
                    <span>Reset</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="p-3 border-b border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                    5 Life Pillars
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPillarFilter(null)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedPillarFilter === null
                        ? 'bg-[#2E7D5B]/10 dark:bg-white/[0.08] border-[#2E7D5B] dark:border-[#38BDF8]/60 text-slate-900 dark:text-white font-bold shadow-xs'
                        : 'bg-white dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                      <span className="text-xs font-semibold text-slate-800 dark:text-white">All Pillars</span>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-white/[0.08]">
                      {items.filter(i => !i.deletedAt && !i.isArchived).length}
                    </span>
                  </button>

                  {PILLARS.map(p => {
                    const count = items.filter(i => i.pillar === p.id && !i.deletedAt && !i.isArchived).length;
                    const isSelected = selectedPillarFilter === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPillarFilter(isSelected ? null : p.id)}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-slate-100 dark:bg-white/[0.08] text-slate-900 dark:text-white font-bold shadow-xs'
                            : 'bg-white dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                        }`}
                        style={{ borderColor: isSelected ? p.color : undefined }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                          <span className="text-xs font-semibold text-slate-800 dark:text-white">{p.name}</span>
                        </div>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-white/[0.08]">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 border-t border-slate-200 dark:border-[#303B30] bg-slate-50 dark:bg-[#181F19]">
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
                    Filter nodes or tree sections by tapping any core pillar above.
                  </div>
                </div>
              </>
            )}
          </aside>
        )}

        {/* PANEL B: CENTER INFINITE 2D CANVAS */}
        {activeView === 'canvas' && (
        <main 
          ref={canvasRef}
          onMouseDown={handleMouseDownCanvas}
          onMouseMove={handleMouseMoveCanvas}
          onMouseUp={handleMouseUpCanvas}
          onDoubleClick={handleDoubleClickCanvas}
          onClick={handleCanvasClick}
          onWheel={handleWheel}
          className={`flex-1 relative overflow-hidden select-none bg-[var(--bg-base)] transition-colors ${
            activeTool === 'pointer' ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') :
            activeTool === 'link' ? 'cursor-crosshair' : 'cursor-crosshair'
          }`}
        >
          {/* Linking Mode Banner */}
          {activeTool === 'link' && (
            <div className="absolute top-4 inset-x-0 mx-auto w-fit z-30 px-4 py-2 rounded-xl bg-white/95 dark:bg-[#181F19]/90 border border-[#2E7D5B]/50 text-slate-800 dark:text-white text-xs shadow-2xl flex items-center gap-2 backdrop-blur-md animate-fade-in">
              <Link2 size={14} className="text-[#2E7D5B] dark:text-[#72C68B] animate-pulse" />
              <span>{linkNotification || 'Connecting Mode: Click first card, then click second card.'}</span>
              {linkSourceNodeId && (
                <button 
                  type="button" 
                  onClick={() => setLinkSourceNodeId(null)}
                  className="ml-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          )}

          {/* Card Function Tab / Color & Action Inspector */}
          {selectedNode && activeTool !== 'link' && (
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="absolute top-4 inset-x-0 mx-auto w-fit max-w-[92vw] z-30 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-[#181F19]/95 border border-emerald-500/50 shadow-2xl backdrop-blur-xl flex flex-wrap items-center gap-2.5 text-xs animate-in fade-in slide-in-from-top-2 duration-150"
            >
              <div className="flex items-center gap-2 border-r border-slate-200 dark:border-white/10 pr-2.5">
                <div className="flex items-center gap-1.5"><Sliders size={12} className="text-emerald-500 shrink-0" /><span className="font-mono text-[10px] font-bold text-slate-400 uppercase">Card:</span><span className="font-bold text-slate-800 dark:text-white truncate max-w-[140px]">{selectedNode.title}</span></div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold uppercase">{selectedNode.pillar || 'mental'}</span>
              </div>

              {/* Color Palette Buttons */}
              <div className="flex items-center gap-1.5" title="Change Card Pillar & Color">
                <Palette size={13} className="text-slate-400" />
                {[
                  { id: 'physical', color: '#10B981', label: 'Physical (Emerald)' },
                  { id: 'mental', color: '#38BDF8', label: 'Mental (Sky)' },
                  { id: 'financial', color: '#8B5CF6', label: 'Financial (Purple)' },
                  { id: 'relational', color: '#F59E0B', label: 'Relational (Amber)' },
                  { id: 'spiritual', color: '#EC4899', label: 'Spiritual (Pink)' }
                ].map(pal => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => handleUpdateNode(selectedNode.id, { pillar: pal.id as any })}
                    className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${selectedNode.pillar === pal.id ? 'scale-125 ring-2 ring-emerald-500 ring-offset-1 dark:ring-offset-[#181F19]' : 'hover:scale-110 opacity-70 hover:opacity-100'}`}
                    style={{ backgroundColor: pal.color }}
                    title={pal.label}
                  />
                ))}
              </div>

              <div className="w-px h-4 bg-slate-200 dark:bg-white/10" />

              {/* Card Type Selector */}
              <select
                value={selectedNode.type || 'note'}
                onChange={(e) => handleUpdateNode(selectedNode.id, { type: e.target.value as any })}
                className="bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-800 dark:text-white outline-none cursor-pointer"
                title="Change Card Type"
              >
                <option value="task">Task</option>
                <option value="note">Note</option>
                <option value="goal">Goal</option>
                <option value="project">Project</option>
              </select>

              <div className="w-px h-4 bg-slate-200 dark:bg-white/10" />

              {/* Add Connected Sub-Idea */}
              <button
                type="button"
                onClick={() => handleAddConnectedChild(selectedNode.id)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 font-bold text-xs transition-colors cursor-pointer shadow-2xs"
                title="Add connected child card"
              >
                <Plus size={12} strokeWidth={2.5} />
                <span>+ Sub-Idea</span>
              </button>

              {/* Link Tool */}
              <button
                type="button"
                onClick={() => {
                  setActiveTool('link');
                  handleLinkNodeClick(selectedNode.id);
                }}
                className="flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                title="Connect to another card"
              >
                <Link2 size={12} />
                <span>Link</span>
              </button>

              {/* Edit Full Details */}
              {onEditTask && (
                <button
                  type="button"
                  onClick={() => {
                    const realItem = items.find(i => i.id === selectedNode.itemId || i.title === selectedNode.title);
                    if (realItem) {
                      onEditTask(realItem);
                    } else {
                      onEditTask({
                        id: selectedNode.id,
                        title: selectedNode.title,
                        body: selectedNode.body || selectedNode.subtitle,
                        type: selectedNode.type as any,
                        createdAt: Date.now(),
                        updatedAt: Date.now()
                      });
                    }
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.14] text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer" title="Open full editor modal"><Edit3 size={12} /><span>Edit Note</span>
                </button>
              )}

              {/* Delete */}
              <button
                type="button"
                onClick={() => {
                  handleDeleteNode(selectedNode.id);
                  setSelectedNodeId(null);
                }}
                className="p-1 text-slate-400 hover:text-rose-500 rounded transition-colors cursor-pointer"
                title="Delete this node"
              >
                <Trash2 size={13} />
              </button>

              {/* Close */}
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded cursor-pointer ml-1"
                title="Deselect"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* Floating Left Tools Palette */}
          <div className="absolute left-4 top-4 z-20 flex flex-col gap-1.5 p-1.5 rounded-2xl bg-white/95 dark:bg-[#181F19]/90 border border-slate-200 dark:border-white/[0.1] backdrop-blur-md shadow-2xl">
            {[
              { id: 'pointer', icon: Move, label: 'Move & Pan' },
              { id: 'text', icon: Type, label: 'Drop Note Card (Click canvas)' },
              { id: 'link', icon: Link2, label: 'Connect Cards with Bezier Line' }
            ].map(tool => (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveTool(tool.id as any);
                  if (tool.id !== 'link') setLinkSourceNodeId(null);
                }}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  activeTool === tool.id
                    ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-lg font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08]'
                }`}
                title={tool.label}
              >
                <tool.icon size={15} />
              </button>
            ))}

            <div className="w-full h-[1px] bg-white/[0.08] my-0.5" />

            <button
              type="button"
              onClick={() => setShowLibraryModal(true)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              title="Add Sankalp Item"
            >
              <Plus size={15} />
            </button>
          </div>

          {/* Transformable Canvas Layer */}
          <div
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: '0 0',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%'
            }}
          >
            {/* SVG Connector Lines Layer */}
            <svg 
              className="absolute overflow-visible w-full h-full pointer-events-auto" 
              style={{ zIndex: 1 }}
            >
              {activeCanvas.edges.map(edge => renderEdge(edge))}
            </svg>

            {/* Canvas Nodes Layer */}
            <div className="relative w-full h-full" style={{ zIndex: 2 }}>
              {activeCanvas.nodes.map(node => {
                const isDragging = draggingNodeId === node.id;
                const isLinkSource = linkSourceNodeId === node.id;
                const pillarStyle = PILLAR_COLORS[node.pillar || 'mental'] || PILLAR_COLORS.mental;

                return (
                  <div
                    key={node.id}
                    onMouseDown={(e) => handleNodeMouseDown(e, node)}
                    style={{
                      transform: `translate3d(${node.x}px, ${node.y}px, 0)`,
                      width: node.width || 285,
                      position: 'absolute',
                      pointerEvents: 'auto'
                    }}
                    className={`rounded-2xl transition-shadow select-none group/node ${
                      isDragging ? 'cursor-grabbing shadow-[0_16px_40px_rgba(0,0,0,0.8)] ring-2 ring-[#38BDF8]' :
                      isLinkSource ? 'ring-2 ring-[#38BDF8] shadow-[0_0_20px_rgba(56,189,248,0.5)] animate-pulse' :
                      'cursor-grab hover:shadow-2xl'
                    }`}
                  >
                    {/* Glassmorphic Acrylic Card */}
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(node.id);
                      }}
                      className={`p-3.5 rounded-xl bg-white dark:bg-[#121826]/95 border backdrop-blur-xl transition-all relative overflow-hidden ${
                        selectedNodeId === node.id
                          ? 'border-emerald-500 ring-2 ring-emerald-500/40 shadow-xl'
                          : isLinkSource
                            ? 'border-[#38BDF8] ring-2 ring-[#38BDF8]/40'
                            : 'border-slate-200 dark:border-white/[0.12] shadow-md dark:shadow-xl'
                      }`}
                      style={{
                        borderColor: selectedNodeId === node.id ? '#10B981' : isLinkSource ? '#38BDF8' : undefined
                      }}
                    >
                      {/* Left Pillar Accent Bar */}
                      <div 
                        className="absolute left-0 inset-y-0 w-1"
                        style={{ backgroundColor: pillarStyle.accent }}
                      />

                      {/* Card Header & Badges */}
                      <div className="flex items-center justify-between mb-2 pl-1.5">
                        <div className="flex items-center gap-1.5">
                          {node.type === 'task' ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30">
                              <CheckSquare size={10} />
                              <span>Task</span>
                            </span>
                          ) : node.type === 'goal' || node.type === 'project' ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/30">
                              <Target size={10} />
                              <span>{node.type}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#2E7D5B]/15 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/30">
                              <FileText size={10} />
                              <span>Note</span>
                            </span>
                          )}

                          {node.pillar && (
                            <span 
                              className="text-[9.5px] px-1.5 py-0.5 rounded font-semibold capitalize"
                              style={{ color: pillarStyle.text, backgroundColor: pillarStyle.bg }}
                            >
                              {node.pillar}
                            </span>
                          )}
                        </div>

                        {/* Quick Actions */}
                        <div className="flex items-center gap-1 opacity-0 group-hover/node:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveTool('link');
                              handleLinkNodeClick(node.id);
                            }}
                            className="p-1 text-slate-400 hover:text-[#38BDF8] rounded cursor-pointer"
                            title="Connect to another card"
                          >
                            <Link2 size={12} />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onEditTask) {
                                const realItem = items.find(i => i.id === node.itemId || i.title === node.title);
                                if (realItem) {
                                  onEditTask(realItem);
                                } else {
                                  onEditTask({
                                    id: node.id,
                                    title: node.title,
                                    body: node.body || node.subtitle,
                                    type: node.type as any,
                                    createdAt: Date.now(),
                                    updatedAt: Date.now()
                                  });
                                }
                              }
                            }}
                            className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded cursor-pointer"
                            title="Edit Card Details"
                          >
                            <Edit3 size={12} />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNode(node.id);
                            }}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded cursor-pointer"
                            title="Remove from Canvas"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      {/* Card Title */}
                      <h4 className="text-[13px] font-bold text-slate-900 dark:text-white tracking-tight leading-snug pl-1.5">
                        {node.title}
                      </h4>

                      {/* Subtitle / Excerpt */}
                      {node.subtitle && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed line-clamp-3 pl-1.5">
                          {node.subtitle}
                        </p>
                      )}

                      
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Floating Status Bar */}
          <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#181F19]/90 border border-slate-200 dark:border-[#303B30] backdrop-blur-md text-xs text-slate-600 dark:text-slate-400 pointer-events-auto shadow-xl">
              <span className="w-2 h-2 rounded-full bg-[#4CAF50] animate-pulse" />
              <span className="font-semibold text-slate-800 dark:text-white">{activeCanvas.title}</span>
              <span>•</span>
              <span>{canvasSummary.total} cards</span>
              <span>•</span>
              <span>{canvasSummary.edges} connections</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#181F19]/90 border border-slate-200 dark:border-[#303B30] backdrop-blur-md text-xs pointer-events-auto shadow-xl">
              <button 
                type="button" 
                onClick={() => setZoom(prev => Math.max(prev - 0.1, 0.4))}
                className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut size={13} />
              </button>
              <span className="text-[11px] font-mono text-slate-700 dark:text-slate-300 min-w-[36px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button 
                type="button" 
                onClick={() => setZoom(prev => Math.min(prev + 0.1, 2.2))}
                className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn size={13} />
              </button>
            </div>
          </div>
        </main>
        )}

        {/* PANEL B: FORCE GRAPH VIEW */}
        {activeView === 'graph' && (
          <div className="flex-1 relative overflow-hidden bg-[#F7F9F6] dark:bg-[#101510]">
            <ForceGraphView 
              items={items}
              searchQuery={graphSearch}
              typeFilter={graphTypeFilter}
              selectedPillarFilter={selectedPillarFilter}
              onEditTask={onEditTask}
              onNavigateToNotes={onNavigateToNotes}
            />
          </div>
        )}

        {/* PANEL B: HIERARCHY TREE VIEW */}
        {activeView === 'tree' && (
          <div className="flex-1 relative overflow-hidden bg-[#F7F9F6] dark:bg-[#101510]">
            <HierarchyTreeView 
              items={items}
              searchQuery={treeSearch}
              typeFilter={treeTypeFilter}
              selectedPillarFilter={selectedPillarFilter}
              onEditTask={onEditTask}
              onNewItem={_onNewItem ? () => _onNewItem() : undefined}
              expandAllSignal={expandAllSignal}
              collapseAllSignal={collapseAllSignal}
            />
          </div>
        )}

        {/* PANEL C: RIGHT BOARD OUTLINE & CARD INSPECTOR (NO FAKE CHAT) */}
        {activeView === 'canvas' && showDocPanel && (
          <aside className="w-80 md:w-88 border-l border-[var(--border-default)] bg-[var(--bg-surface)] flex flex-col shrink-0 z-20 overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="p-3.5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={15} className="text-[#38BDF8]" />
                <h3 className="text-xs font-bold text-slate-800 dark:text-white tracking-wide uppercase">
                  Board Outline & Cards
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setShowDocPanel(false)}
                className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded cursor-pointer"
                title="Close outline"
              >
                <X size={14} />
              </button>
            </div>

            {/* Quick Actions */}
            <div className="p-2.5 border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#101510]/80 flex items-center gap-2">
              <button
                type="button"
                onClick={handleAutoTidyLayout}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                title="Auto-Tidy Layout"
              >
                <Sliders size={12} className="text-[#72C68B]" />
                <span>Auto-Tidy</span>
              </button>
              <button
                type="button"
                onClick={handleAutoLinkRelated}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
                title="Auto-Link Related Cards"
              >
                <Link2 size={12} className="text-[#A3B89B]" />
                <span>Auto-Link</span>
              </button>
              <button
                type="button"
                onClick={handleExportAsNote}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#2E7D5B]/15 hover:bg-[#2E7D5B]/25 border border-[#2E7D5B]/30 text-xs text-[#2E7D5B] dark:text-[#72C68B] font-semibold cursor-pointer transition-colors"
                title="Save as Note"
              >
                <BookOpen size={12} />
                <span>Save Note</span>
              </button>
            </div>

            {/* Board Content & Cards List (Clean, No Chat Simulator!) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {/* Board Real Summary */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs">{activeCanvas.title}</h4>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{activeCanvas.nodes.length} cards • {activeCanvas.edges.length} links</span>
                </div>
                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeCanvas.docContent.summary || `Active board with ${canvasSummary.tasks} tasks and ${canvasSummary.notes} notes.`}
                </p>
                {activeCanvas.docContent.quote && (
                  <div className="p-2.5 rounded-lg bg-[#38BDF8]/10 border-l-2 border-[#38BDF8] text-[11px] text-slate-700 dark:text-slate-200 italic">
                    &ldquo;{activeCanvas.docContent.quote}&rdquo;
                  </div>
                )}
              </div>

              {/* Active Cards List with 1-Click Jump/Edit */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Active Cards ({activeCanvas.nodes.length})
                  </h5>
                  <button
                    type="button"
                    onClick={() => setShowLibraryModal(true)}
                    className="text-[11px] text-[#2E7D5B] dark:text-[#38BDF8] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={11} /> Add
                  </button>
                </div>

                <div className="space-y-1.5">
                  {activeCanvas.nodes.map(n => (
                    <div 
                      key={n.id}
                      onClick={() => {
                        const realItem = items.find(i => i.id === n.itemId || i.title === n.title);
                        if (realItem && onEditTask) onEditTask(realItem);
                      }}
                      className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.02] hover:bg-slate-100 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/[0.12] flex items-center justify-between cursor-pointer transition-colors group"
                      title="Click to view or edit item details"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="text-slate-900 dark:text-white font-medium truncate block group-hover:text-[#2E7D5B] dark:group-hover:text-[#38BDF8] transition-colors">{n.title}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">{n.subtitle}</span>
                      </div>
                      <span className="text-[9.5px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/[0.06] shrink-0">
                        {n.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* 3. MODAL: ADD ITEM FROM LIFE OS LIBRARY */}
      {showLibraryModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add Card from Sankalp Library</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLibraryModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Filter pills & search */}
            <div className="p-3 border-b border-white/[0.06] space-y-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08]">
                <Search size={14} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter tasks, notes, goals..."
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-xs text-white placeholder:text-slate-500 w-full"
                  autoFocus
                />
              </div>

              <div className="flex items-center gap-1.5">
                {(['all', 'task', 'note', 'project'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setLibraryFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                      libraryFilter === tab
                        ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    {tab === 'all' ? 'All Items' : `${tab}s`}
                  </button>
                ))}
              </div>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {availableLibraryItems.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No matching items found.
                </div>
              ) : (
                availableLibraryItems.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAddItemToCanvas(item)}
                    className="w-full text-left p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.07] border border-white/[0.06] hover:border-[#38BDF8]/40 transition-all flex items-center justify-between cursor-pointer group"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          item.type === 'task' ? 'bg-[#2E7D5B]/20 text-[#72C68B]' : 'bg-[#39845A]/20 text-[#72C68B]'
                        }`}>
                          {item.type}
                        </span>
                        <h4 className="text-xs font-bold text-white group-hover:text-[#38BDF8] transition-colors truncate">
                          {item.title}
                        </h4>
                      </div>
                      {item.body && (
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                          {item.body}
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-[#38BDF8] font-bold opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      + Place
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. MODAL: CREATE NEW BOARD */}
      {showNewBoardModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Create New Canvas Board</h3>
              <button 
                type="button" 
                onClick={() => setShowNewBoardModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <input
              type="text"
              placeholder="e.g. Q4 Growth Strategy, Health Optimization..."
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateNewCanvas();
              }}
              className="w-full p-2.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#38BDF8]"
              autoFocus
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewBoardModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateNewCanvas}
                className="px-4 py-1.5 rounded-lg bg-[#38BDF8] text-black font-bold text-xs hover:bg-[#38BDF8]/90 cursor-pointer shadow-md"
              >
                Create Board
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4B. MODAL: MIND MAP & CANVAS TEMPLATES */}
      {showTemplatesModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" className="w-full max-w-xl rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-primary)] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutTemplate size={16} className="text-emerald-500" />
                <h3 className="text-sm font-bold text-white">Mind Map & Canvas Templates</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTemplatesModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5">
              {[
                { id: 'goals', title: '🎯 Goal Breakdown & Milestone Tree', desc: 'Deconstruct a high-stakes objective into three sequenced operational milestones.', tag: 'Execution' },
                { id: 'pillars', title: '🌟 5 Pillars Life Equilibrium', desc: 'Holistic mind map balancing Physical, Mental, Financial, Relational, and Spiritual habits.', tag: 'Life OS' },
                { id: 'architecture', title: '⚡ Product & System Architecture', desc: 'Deconstruct frontend client, state store, services, and local database persistence.', tag: 'Engineering' },
                { id: 'learning', title: '🧠 Accelerated Learning & Feynman Study', desc: 'Break down complex topics into axioms, visual mental models, and simple synthesis.', tag: 'Study' },
                { id: 'elevated-path', title: '🔬 Elevated Path: Neural Habit & Action Breakers', desc: 'The To-Start micro-step, Raymond Chandler boredom chamber, and habit loop automation.', tag: 'Neuroscience' },
                { id: 'decision', title: '⚖️ Strategic Decision & Tradeoff Tree', desc: 'Map branching options, speed vs scale tradeoffs, and 8/8/8 projection.', tag: 'Strategy' }
              ].map(tpl => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleLoadTemplate(tpl.id as any)}
                  className="w-full text-left p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.08] border border-white/[0.08] hover:border-emerald-500/50 transition-all flex items-center justify-between cursor-pointer group"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">{tpl.tag}</span>
                      <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">{tpl.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{tpl.desc}</p>
                  </div>
                  <span className="text-xs text-emerald-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    + Load Template
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL: COGNIGUIDE AI MIND MAP, FLASHCARDS & QUIZ STUDIO */}
      {showCogniGuideModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto custom-scrollbar">
          <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[var(--bg-base)] border border-[var(--border-default)] shadow-2xl p-2 sm:p-4 custom-scrollbar my-auto">
            <CogniGuideStudio
              isModal={true}
              onClose={() => setShowCogniGuideModal(false)}
              onOpenInCanvas={handleImportCogniGuideMap}
            />
          </div>
        </div>
      )}
    </div>
  );
};
