import React, { useRef, useState, useEffect, useMemo } from 'react';
import { select } from 'd3-selection';
import { zoom as d3zoom, zoomIdentity } from 'd3-zoom';
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from 'd3-force';
import { drag } from 'd3-drag';
import { generateMindMapData } from '../../utils/mindMapLogic';
import type { Item } from '../../types';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  ExternalLink, 
  Maximize2, 
  Sparkles, 
  X, 
  Check, 
  Wand2, 
  Plus,
  ChevronRight,
  ArrowLeft,
  MoreHorizontal,
  CheckSquare,
  FileText,
  Link as LinkIcon,
  Search
} from 'lucide-react';
import { useStore } from '../../store';

interface ForceGraphViewProps {
  items: Item[];
  searchQuery: string;
  typeFilter: 'all' | 'task' | 'note' | 'project';
  selectedPillarFilter?: string | null;
  onEditTask?: (item: Item) => void;
  onNavigateToNotes?: () => void;
}

export const ForceGraphView: React.FC<ForceGraphViewProps> = ({
  items,
  searchQuery: externalSearchQuery,
  typeFilter,
  selectedPillarFilter,
  onEditTask,
  onNavigateToNotes
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomBehaviorRef = useRef<any>(null);
  const currentNodesRef = useRef<any[]>([]);
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const [selectedInspectorNode, setSelectedInspectorNode] = useState<any>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 700 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [localSearch, setLocalSearch] = useState('');
  const addItem = useStore(state => state.addItem);

  // AI Graph Maker State
  const [showAiMaker, setShowAiMaker] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedNodes, setGeneratedNodes] = useState<Array<{ title: string; pillar: string; type: 'note' | 'task'; notes: string; links: string[] }> | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const AI_PRESETS = [
    { label: 'First Principles Productivity', prompt: 'First principles productivity: habit loops, dopamine baseline, and 5-minute micro-start barriers.' },
    { label: 'SaaS Business Flywheel', prompt: 'SaaS enterprise flywheel: CAC/LTV payback, high-retention onboarding, and organic distribution.' },
    { label: 'Strength & Physical Vitality', prompt: 'Physical vitality protocol: Progressive overload, nutrient timing, sleep hygiene, and recovery.' },
    { label: 'Second Brain PARA Architecture', prompt: 'Second Brain PARA setup: Projects, Areas, Resources, and permanent archive workflows.' }
  ];

  const handleGenerateGraph = () => {
    if (!aiTopic.trim()) return;
    setIsGenerating(true);

    setTimeout(() => {
      const topicLower = aiTopic.toLowerCase();
      let generated: Array<{ title: string; pillar: string; type: 'note' | 'task'; notes: string; links: string[] }> = [];

      if (topicLower.includes('habit') || topicLower.includes('productiv') || topicLower.includes('first principle')) {
        generated = [
          { title: 'Neural Habit Architecture', pillar: 'mental', type: 'note', notes: 'Habits wire together trigger, action, and reward to save metabolic calories. [[Dopamine Regulation]] [[Micro-Start Protocol]]', links: ['Dopamine Regulation', 'Micro-Start Protocol'] },
          { title: 'Dopamine Regulation', pillar: 'mental', type: 'note', notes: 'Protect baseline dopamine by eliminating cheap friction-free digital dopamine loops. [[Neural Habit Architecture]]', links: ['Neural Habit Architecture'] },
          { title: 'Micro-Start Protocol', pillar: 'mental', type: 'task', notes: 'Deconstruct overwhelming tasks into <120s starter actions to lower perceived threat. [[Neural Habit Architecture]]', links: ['Neural Habit Architecture'] },
          { title: 'Raymond Chandler Chamber', pillar: 'mental', type: 'task', notes: 'Two choices only: execute the MIT or sit in complete stillness/boredom. [[Micro-Start Protocol]]', links: ['Micro-Start Protocol'] }
        ];
      } else if (topicLower.includes('saas') || topicLower.includes('business') || topicLower.includes('wealth')) {
        generated = [
          { title: 'Enterprise Core Offer', pillar: 'financial', type: 'note', notes: 'High perceived value, rapid time-to-first-dopamine, and defensive pricing. [[Distribution Engine]] [[Unit Economics Audit]]', links: ['Distribution Engine', 'Unit Economics Audit'] },
          { title: 'Distribution Engine', pillar: 'financial', type: 'task', notes: 'Consistent content flywheel, customer advocacy referrals, and inbound SEO. [[Enterprise Core Offer]]', links: ['Enterprise Core Offer'] },
          { title: 'Unit Economics Audit', pillar: 'financial', type: 'task', notes: 'Ensure LTV/CAC ratio exceeds 3.5x with 30-day capital payback. [[Enterprise Core Offer]]', links: ['Enterprise Core Offer'] }
        ];
      } else if (topicLower.includes('fitness') || topicLower.includes('strength') || topicLower.includes('body')) {
        generated = [
          { title: 'Progressive Overload Split', pillar: 'physical', type: 'task', notes: '4x weekly compound movements focusing on mechanical tension and logbook progression. [[Nutrient & Hydration Fuel]] [[Circadian Sleep Rhythm]]', links: ['Nutrient & Hydration Fuel'] },
          { title: 'Nutrient & Hydration Fuel', pillar: 'physical', type: 'note', notes: 'Morning mineral electrolytes, 1g protein/lb, and elimination of seed oils. [[Progressive Overload Split]]', links: ['Progressive Overload Split'] },
          { title: 'Circadian Sleep Rhythm', pillar: 'physical', type: 'note', notes: 'Morning sunlight within 30m of waking and 10pm digital sunset. [[Progressive Overload Split]]', links: ['Progressive Overload Split'] }
        ];
      } else {
        const rootTitle = aiTopic.slice(0, 30);
        generated = [
          { title: `${rootTitle}: Foundations`, pillar: 'mental', type: 'note', notes: `Core foundational principles for ${aiTopic}. [[Core Execution Sprint]] [[Knowledge Synthesis]]`, links: [`${rootTitle}: Core Execution`, `${rootTitle}: Knowledge Synthesis`] },
          { title: `${rootTitle}: Core Execution`, pillar: 'mental', type: 'task', notes: `Actionable next step for ${aiTopic}. [[Foundations]]`, links: [`${rootTitle}: Foundations`] },
          { title: `${rootTitle}: Knowledge Synthesis`, pillar: 'mental', type: 'note', notes: `Permanent mental model and notes for ${aiTopic}. [[Foundations]]`, links: [`${rootTitle}: Foundations`] }
        ];
      }

      setGeneratedNodes(generated);
      setIsGenerating(false);
    }, 600);
  };

  const handleAddNodesToStore = async () => {
    if (!generatedNodes) return;
    for (const node of generatedNodes) {
      await addItem({
        title: node.title,
        type: node.type,
        pillar: node.pillar as any,
        body: node.notes,
        quadrant: 'decide',
        status: node.type === 'task' ? 'todo' : undefined,
        tags: ['ai-generated', 'force-graph']
      });
    }
    setSuccessToast(`Added ${generatedNodes.length} nodes to Second Brain & Force Graph!`);
    setTimeout(() => setSuccessToast(null), 3500);
    setGeneratedNodes(null);
    setShowAiMaker(false);
    setAiTopic('');
  };

  // Filter items based on props and search
  const effectiveSearch = (localSearch || externalSearchQuery || '').trim().toLowerCase();

  const filteredItems = useMemo(() => {
    let result = items.filter(i => !i.deletedAt && !i.isArchived);
    if (selectedPillarFilter) {
      result = result.filter(i => i.pillar === selectedPillarFilter);
    }
    if (typeFilter !== 'all') {
      if (typeFilter === 'task') {
        result = result.filter(i => i.type === 'task');
      } else if (typeFilter === 'note') {
        result = result.filter(i => i.type === 'note' || i.type === 'knowledge' || i.type === 'idea');
      } else if (typeFilter === 'project') {
        result = result.filter(i => i.type === 'project' || i.type === 'goal');
      }
    }
    if (effectiveSearch) {
      result = result.filter(i => 
        i.title?.toLowerCase().includes(effectiveSearch) || 
        i.body?.toLowerCase().includes(effectiveSearch) ||
        i.tags?.some(t => t.toLowerCase().includes(effectiveSearch))
      );
    }
    return result;
  }, [items, selectedPillarFilter, typeFilter, effectiveSearch]);

  // Selected note details for Amplenote Inspector (Image 3)
  const selectedNodeDetails = useMemo(() => {
    if (!selectedInspectorNode) return null;
    const title = selectedInspectorNode.title || '';
    const original = selectedInspectorNode.original as Item | undefined;
    
    // Open tasks related to this node or pillar
    const openTasks = items.filter(i => 
      i.type === 'task' && 
      !i.deletedAt && 
      !i.isArchived && 
      i.status !== 'done' && 
      (i.pillar === selectedInspectorNode.pillarId || i.tags?.includes(selectedInspectorNode.pillarId) || (title && i.body?.includes(title)))
    );

    // Referenced in (backlinks): items whose body contains [[title]]
    const backlinks = items.filter(i => 
      !i.deletedAt && 
      !i.isArchived && 
      title && 
      i.body?.includes(`[[${title}]]`)
    );

    // Links to other notes: extraction of [[...]] from body
    const outboundMatch = original?.body ? original.body.match(/\[\[(.*?)\]\]/g) : null;
    const outboundLinks = outboundMatch ? outboundMatch.map(m => m.replace(/\[\[|\]\]/g, '')) : [];

    return {
      title,
      original,
      pillar: selectedInspectorNode.pillarName || selectedInspectorNode.pillarId || 'mental',
      tags: original?.tags && original.tags.length > 0 ? original.tags : [selectedInspectorNode.pillarId || 'notes'].filter(Boolean),
      openTasksCount: openTasks.length,
      backlinksCount: backlinks.length,
      outboundCount: outboundLinks.length,
      updatedAt: original?.updatedAt ? new Date(original.updatedAt).toLocaleDateString() : 'Recently'
    };
  }, [selectedInspectorNode, items]);

  // Keep dimensions synced with parent container
  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 50 && rect.height > 50) {
          setDimensions({ width: Math.round(rect.width), height: Math.round(rect.height) });
        }
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Initialize and run D3 force simulation
  useEffect(() => {
    if (!svgRef.current || dimensions.width === 0 || dimensions.height === 0) return;

    const { nodes, links } = generateMindMapData(filteredItems, true);

    const width = dimensions.width;
    const height = dimensions.height;
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    const theme = root?.classList.contains('theme-full-dark')
      ? 'full-dark'
      : root?.classList.contains('dark')
        ? 'green-dark'
        : 'light';
    const isDark = theme !== 'light';
    const bgFill = theme === 'full-dark' ? '#000000' : theme === 'green-dark' ? '#101510' : '#F7F9F6';

    const svg = select(svgRef.current);
    svg.selectAll('*').remove();

    // Clean background rect with no dots
    svg.append('rect')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('fill', bgFill)
      .style('pointer-events', 'all');

    const g = svg.append('g');

    // Zoom setup
    const zoom = d3zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.15, 3.5])
      .on('zoom', (e) => {
        g.attr('transform', e.transform);
        setZoomLevel(e.transform.k);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    currentNodesRef.current = nodes;

    // Distribute Root and 5 Pillars radially for expansive natural layout
    const rootNode = nodes.find(n => n.isRoot);
    if (rootNode) {
      rootNode.fx = width / 2;
      rootNode.fy = height / 2;
      rootNode.x = width / 2;
      rootNode.y = height / 2;
    }

    const pillars = nodes.filter(n => n.isPillar);
    const pillarRadius = Math.min(width, height) * 0.32;
    pillars.forEach((p, i) => {
      const angle = (i / pillars.length) * 2 * Math.PI - Math.PI / 2;
      p.x = (width / 2) + Math.cos(angle) * pillarRadius;
      p.y = (height / 2) + Math.sin(angle) * pillarRadius;
    });

    // Seed child nodes near their parent pillar
    nodes.filter(n => !n.isRoot && !n.isPillar).forEach((itemNode: any) => {
      const parentPillar = pillars.find(p => p.id === itemNode.pillarId || (p.title && itemNode.pillarName && p.title.toLowerCase() === itemNode.pillarName.toLowerCase()));
      if (parentPillar && parentPillar.x !== undefined && parentPillar.y !== undefined) {
        const jitterAngle = Math.random() * 2 * Math.PI;
        const jitterRadius = 60 + Math.random() * 120;
        itemNode.x = parentPillar.x + Math.cos(jitterAngle) * jitterRadius;
        itemNode.y = parentPillar.y + Math.sin(jitterAngle) * jitterRadius;
      }
    });

    // Force Simulation with expansive repulsive charge
    const simulation = forceSimulation(nodes)
      .force('link', forceLink(links).id((d: any) => d.id).distance((d: any) => d.type === 'reference' ? 150 : 110))
      .force('charge', forceManyBody().strength((d: any) => d.isRoot ? -1000 : d.isPillar ? -650 : -200).distanceMax(1200))
      .force('center', forceCenter(width / 2, height / 2))
      .force('collide', forceCollide().radius((d: any) => d.isRoot ? 50 : d.isPillar ? 36 : 22));

    // Links Rendering - Dynamic high-contrast stroke for both light and dark modes
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('stroke', (d: any) => {
        if (d.type === 'reference') {
          return isDark ? '#72C68B' : '#2E7D5B';
        }
        return isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(32, 40, 32, 0.32)';
      })
      .attr('stroke-width', (d: any) => d.type === 'reference' ? 1.8 : 1.3)
      .attr('stroke-dasharray', (d: any) => d.type === 'reference' ? '5 3' : 'none');

    // Nodes Rendering
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .enter().append('g')
      .attr('cursor', 'pointer')
      .call(drag<SVGGElement, any>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended))
      .on('click', (_event, d: any) => {
        setSelectedInspectorNode(d);
      })
      .on('dblclick', (_event, d: any) => {
        if (d.original && onEditTask) {
          onEditTask(d.original);
        }
      })
      .on('mouseenter', (event, d: any) => {
        setHoveredNode(d);
        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          setTooltipPos({
            x: Math.min(Math.max(event.clientX - rect.left + 14, 20), rect.width - 240),
            y: Math.min(Math.max(event.clientY - rect.top - 20, 20), rect.height - 120)
          });
        }
        link.attr('stroke-opacity', (l: any) => (l.source.id === d.id || l.target.id === d.id) ? 1 : 0.2)
            .attr('stroke', (l: any) => {
              if (l.source.id === d.id || l.target.id === d.id) {
                return isDark ? '#72C68B' : '#2E7D5B';
              }
              return isDark ? 'rgba(255,255,255,0.12)' : 'rgba(32,40,32,0.15)';
            })
            .attr('stroke-width', (l: any) => (l.source.id === d.id || l.target.id === d.id) ? 2.5 : 1.2);
      })
      .on('mouseleave', () => {
        setHoveredNode(null);
        setTooltipPos(null);
        link.attr('stroke-opacity', 0.85)
            .attr('stroke', (d: any) => {
              if (d.type === 'reference') {
                return isDark ? '#72C68B' : '#2E7D5B';
              }
              return isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(32, 40, 32, 0.32)';
            })
            .attr('stroke-width', (d: any) => d.type === 'reference' ? 1.8 : 1.3);
      });

    // Outer luminous glow halo (Amplenote Image 3 celestial spheres)
    node
      .append('circle')
      .attr('r', (d: any) => d.isRoot ? 32 : d.isPillar ? 22 : 13)
      .attr('fill', (d: any) => d.isRoot ? '#2E7D5B' : (d.color || '#4CAF50'))
      .attr('opacity', (d: any) => (d.isRoot || d.isPillar) ? 0.32 : 0.22)
      .attr('stroke', (d: any) => (d.isRoot || d.isPillar) ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)')
      .attr('stroke-width', 1)
      .attr('filter', 'drop-shadow(0px 0px 6px rgba(114, 198, 139, 0.45))');

    // Highlight ring for currently inspected note
    node
      .filter((d: any) => selectedInspectorNode && d.id === selectedInspectorNode.id)
      .append('circle')
      .attr('r', (d: any) => d.isRoot ? 38 : d.isPillar ? 28 : 18)
      .attr('fill', 'none')
      .attr('stroke', '#F59E0B')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4 2')
      .attr('opacity', 0.95);

    // Node main circle
    node.append('circle')
      .attr('r', (d: any) => d.isRoot ? 18 : d.isPillar ? 13 : 7)
      .attr('fill', (d: any) => d.isRoot ? '#2E7D5B' : (d.color || '#4CAF50'))
      .attr('stroke', isDark ? '#101510' : '#FFFFFF')
      .attr('stroke-width', 2);

    // Node Title Text
    node.append('text')
      .text((d: any) => {
        if (d.isRoot) return 'Sankalp';
        if (d.isPillar) return d.title;
        return d.title.length > 34 ? d.title.slice(0, 32) + '…' : d.title;
      })
      .attr('x', (d: any) => d.isRoot ? 24 : d.isPillar ? 18 : 11)
      .attr('y', 4)
      .attr('font-size', (d: any) => d.isRoot ? 13 : d.isPillar ? 11.5 : 10.5)
      .attr('font-weight', (d: any) => (d.isRoot || d.isPillar) ? 700 : 500)
      .attr('fill', (d: any) => (d.isRoot || d.isPillar) ? (isDark ? '#F1F5EF' : '#202820') : (isDark ? '#E2E8F0' : '#334155'))
      .attr('stroke', isDark ? '#101510' : '#FFFFFF')
      .attr('stroke-width', 2.5)
      .attr('paint-order', 'stroke fill')
      .attr('pointer-events', 'none');

    // Subtext for Pillar count
    node.filter((d: any) => d.isPillar)
      .append('text')
      .text((d: any) => `${d.count || 0} items`)
      .attr('x', 18)
      .attr('y', 17)
      .attr('font-size', 9)
      .attr('fill', isDark ? '#A5B0A3' : '#667166')
      .attr('pointer-events', 'none');

    // Tick update loop with auto-fit framing
    let tickCount = 0;
    simulation.on('tick', () => {
      tickCount++;
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);

      // Automatically frame nodes nicely after initial layout settles
      if (tickCount === 60 && nodes.length > 0) {
        autoFitBounds();
      }
    });

    function autoFitBounds() {
      if (!svgRef.current || !zoomBehaviorRef.current || nodes.length === 0) return;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      nodes.forEach(n => {
        if (n.x !== undefined && n.y !== undefined) {
          if (n.x < minX) minX = n.x;
          if (n.x > maxX) maxX = n.x;
          if (n.y < minY) minY = n.y;
          if (n.y > maxY) maxY = n.y;
        }
      });
      const nodeWidth = maxX - minX || 1;
      const nodeHeight = maxY - minY || 1;
      const padding = 100;
      const scale = Math.min(
        (width - padding) / nodeWidth,
        (height - padding) / nodeHeight,
        1.2
      );
      if (scale > 0.1 && scale < 3.0) {
        const midX = (minX + maxX) / 2;
        const midY = (minY + maxY) / 2;
        const transform = zoomIdentity
          .translate(width / 2 - midX * scale, height / 2 - midY * scale)
          .scale(scale);
        (select(svgRef.current) as any).transition().duration(500).call(zoomBehaviorRef.current.transform, transform);
      }
    }

    // Drag handlers
    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }
    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }
    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      if (!d.isRoot) {
        d.fx = null;
        d.fy = null;
      }
    }

    return () => {
      simulation.stop();
    };
  }, [filteredItems, dimensions, onEditTask]);

  // Zoom controls
  const handleZoomIn = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    select(svgRef.current).call(zoomBehaviorRef.current.scaleBy, 1.25);
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    select(svgRef.current).call(zoomBehaviorRef.current.scaleBy, 0.8);
  };

  const handleResetCenter = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    select(svgRef.current).call(zoomBehaviorRef.current.transform, zoomIdentity);
  };

  const handleFitToScreen = () => {
    if (!svgRef.current || !zoomBehaviorRef.current || currentNodesRef.current.length === 0) return;
    const nodes = currentNodesRef.current;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(n => {
      if (n.x !== undefined && n.y !== undefined) {
        if (n.x < minX) minX = n.x;
        if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.y > maxY) maxY = n.y;
      }
    });
    const nodeWidth = maxX - minX || 1;
    const nodeHeight = maxY - minY || 1;
    const padding = 80;
    const scale = Math.min(
      (dimensions.width - padding) / nodeWidth,
      (dimensions.height - padding) / nodeHeight,
      1.2
    );
    if (scale > 0.1 && scale < 3.0) {
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      const transform = zoomIdentity
        .translate(dimensions.width / 2 - midX * scale, dimensions.height / 2 - midY * scale)
        .scale(scale);
      (select(svgRef.current) as any).transition().duration(400).call(zoomBehaviorRef.current.transform, transform);
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full relative overflow-hidden select-none bg-[var(--bg-canvas)] transition-colors"
    >
      {/* SVG Container */}
      <svg ref={svgRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

      {/* Floating Node Tooltip */}
      {hoveredNode && tooltipPos && (
        <div
          className="absolute z-30 pointer-events-none p-3 rounded-xl bg-white/95 dark:bg-[#181F19]/95 border border-slate-200 dark:border-[#303B30] shadow-2xl backdrop-blur-md text-slate-800 dark:text-white max-w-xs animate-fade-in"
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
        >
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: hoveredNode.color || '#2E7D5B' }}
            />
            <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 font-bold tracking-wider">
              {hoveredNode.isRoot ? 'System Core' : hoveredNode.isPillar ? 'Life Pillar' : (hoveredNode.itemType || 'Item')}
            </span>
            {hoveredNode.pillarName && !hoveredNode.isPillar && !hoveredNode.isRoot && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                • {hoveredNode.pillarName}
              </span>
            )}
          </div>
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {hoveredNode.title}
          </div>
          {hoveredNode.original && (
            <div className="mt-1.5 flex items-center gap-1 text-[10.5px] text-[#2E7D5B] dark:text-[#72C68B] font-medium">
              <ExternalLink size={11} />
              <span>Click to view & edit details</span>
            </div>
          )}
        </div>
      )}

      {/* Amplenote Top Navigation Bar (Image 3) */}
      <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between gap-3 pointer-events-auto">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#181F19]/95 border border-slate-200 dark:border-[#303B30] shadow-sm backdrop-blur-md">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D5B] dark:bg-[#72C68B] animate-pulse" />
            <span className="text-xs font-bold text-slate-900 dark:text-white">Notes graph</span>
          </div>

          {/* Search box (Amplenote in:notes style) */}
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search graph notes..."
              className="pl-8 pr-7 py-1.5 rounded-xl bg-white/95 dark:bg-[#181F19]/95 border border-slate-200 dark:border-[#303B30] text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-[#2E7D5B] shadow-sm backdrop-blur-md w-40 sm:w-56 transition-all"
            />
            {localSearch && (
              <button 
                type="button" 
                onClick={() => setLocalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5 cursor-pointer"
              >
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Right Actions: AI Graph Maker & Return to notes button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAiMaker(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#181F19]/95 border border-slate-200 dark:border-[#303B30] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-sm backdrop-blur-md transition-all cursor-pointer"
            title="Generate Mind Map & Knowledge Graph from any topic"
          >
            <Sparkles size={13} className="text-amber-500" />
            <span className="hidden sm:inline">AI Maker</span>
          </button>

          {onNavigateToNotes && (
            <button
              type="button"
              onClick={onNavigateToNotes}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] text-white text-xs font-bold shadow-md shadow-[#2E7D5B]/20 transition-all cursor-pointer"
              title="Return to your notes and Second Brain"
            >
              <ArrowLeft size={13} />
              <span>Return to your notes</span>
            </button>
          )}
        </div>
      </div>

      {/* AMPLNOTE LEFT INSPECTOR PANEL (Image 3 Reference) */}
      {selectedNodeDetails && (
        <div className="absolute top-16 left-4 z-20 w-72 rounded-2xl bg-white/95 dark:bg-[#141814]/95 border border-slate-200 dark:border-[#2E3B2E] shadow-2xl backdrop-blur-md p-4 text-slate-800 dark:text-slate-100 animate-in fade-in slide-in-from-left-4 duration-200 pointer-events-auto">
          {/* Back to all notes */}
          <button
            type="button"
            onClick={() => setSelectedInspectorNode(null)}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer mb-3"
          >
            <ArrowLeft size={12} />
            <span>All notes</span>
          </button>

          {/* Note Title & Action Menu */}
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm">🪵</span>
              <h3 className="text-xs font-bold truncate text-slate-900 dark:text-white" title={selectedNodeDetails.title}>
                {selectedNodeDetails.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                if (selectedNodeDetails.original && onEditTask) {
                  onEditTask(selectedNodeDetails.original);
                }
              }}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              title="Edit Note Details"
            >
              <MoreHorizontal size={14} />
            </button>
          </div>

          {/* Tags row */}
          <div className="flex flex-wrap gap-1.5 my-3">
            {selectedNodeDetails.tags.map((tag, idx) => (
              <span 
                key={idx}
                className="px-2 py-0.5 rounded-md text-[10.5px] font-mono bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300 font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Interactive Metric Rows with chevrons (Image 3) */}
          <div className="space-y-1.5 text-xs font-medium">
            <div 
              onClick={() => {
                if (selectedNodeDetails.original && onEditTask) onEditTask(selectedNodeDetails.original);
              }}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <CheckSquare size={13} className="text-emerald-500" />
                <span>{selectedNodeDetails.openTasksCount} open tasks</span>
              </div>
              <ChevronRight size={13} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer group">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <FileText size={13} className="text-blue-500" />
                <span>Referenced in {selectedNodeDetails.backlinksCount} notes</span>
              </div>
              <ChevronRight size={13} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer group">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <LinkIcon size={13} className="text-purple-500" />
                <span>Links to {selectedNodeDetails.outboundCount} other notes</span>
              </div>
              <ChevronRight size={13} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Footer Timestamp & Open Action */}
          <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
            <span>Updated {selectedNodeDetails.updatedAt}</span>
            <button
              type="button"
              onClick={() => {
                if (selectedNodeDetails.original && onEditTask) {
                  onEditTask(selectedNodeDetails.original);
                }
              }}
              className="text-[#2E7D5B] dark:text-[#72C68B] font-bold hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Open Note</span>
              <ExternalLink size={10} />
            </button>
          </div>
        </div>
      )}

      {/* Floating Mini-Legend Bar (Bottom Left) */}
      <div className="absolute bottom-3 left-4 z-20 flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#181F19]/90 border border-slate-200 dark:border-[#303B30] backdrop-blur-md text-[11px] text-slate-600 dark:text-slate-400 shadow-xl pointer-events-auto">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#2E7D5B]" />
          <span className="text-slate-700 dark:text-slate-300 font-medium">Sankalp Core</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#A3B89B]" />
          <span className="text-slate-700 dark:text-slate-300 font-medium">5 Pillars</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#4CAF50]" />
          <span className="text-slate-700 dark:text-slate-300 font-medium">Tasks &amp; Notes</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-t border-dashed border-[#2E7D5B] dark:border-[#72C68B]" />
          <span className="text-slate-700 dark:text-slate-300 font-medium">Wiki-Links</span>
        </div>
      </div>

      {/* Success Notification Toast */}
      {successToast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-4 py-2 rounded-xl bg-[#181F19] text-[#72C68B] border border-[#303B30] shadow-2xl text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <Check size={14} />
          <span>{successToast}</span>
        </div>
      )}

      {/* AI Graph Maker Modal */}
      {showAiMaker && (
        <div 
          onClick={() => setShowAiMaker(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
          >
            <div className="p-4 border-b border-[#E1E8DF] dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center">
                  <Wand2 size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Mind Map &amp; Graph Maker</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Synthesize topics into connected knowledge nodes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAiMaker(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                  What topic or domain would you like to map?
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerateGraph()}
                    placeholder="e.g. First Principles Thinking, SaaS Go-To-Market, Sleep Hygiene..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2E7D5B]"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateGraph}
                    disabled={isGenerating || !aiTopic.trim()}
                    className="px-4 py-2 rounded-xl bg-[#2E7D5B] disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 hover:bg-[#205C43] transition-colors cursor-pointer shrink-0"
                  >
                    {isGenerating ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Sparkles size={13} />}
                    <span>{isGenerating ? 'Mapping...' : 'Generate'}</span>
                  </button>
                </div>
              </div>

              {/* Quick Prompt Presets */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5 font-mono">
                  Quick Presets
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {AI_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAiTopic(p.prompt)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-[11px] font-medium text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generated Nodes Preview */}
              {generatedNodes && (
                <div className="pt-3 border-t border-[#E1E8DF] dark:border-[#303B30] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Generated Graph Topology ({generatedNodes.length} nodes)
                    </span>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      Ready to Link
                    </span>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {generatedNodes.map((gn, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#131913] border border-[#E1E8DF] dark:border-[#303B30] text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            {gn.title}
                          </span>
                          <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400">
                            {gn.pillar} • {gn.type}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {gn.notes}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleAddNodesToStore}
                    className="w-full py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-[#2E7D5B]/20 transition-all cursor-pointer mt-2"
                  >
                    <Plus size={14} />
                    <span>Insert All Nodes into Graph &amp; Second Brain</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom-Right Zoom Dock */}
      <div className="absolute bottom-3 right-4 z-20 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-[#181F19]/90 border border-slate-200 dark:border-[#303B30] backdrop-blur-md text-xs shadow-xl pointer-events-auto">
        <button
          type="button"
          onClick={handleZoomOut}
          className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut size={13} />
        </button>
        <span className="text-[11px] font-mono text-slate-700 dark:text-slate-300 min-w-[34px] text-center">
          {Math.round(zoomLevel * 100)}%
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn size={13} />
        </button>
        <div className="w-[1px] h-3 bg-slate-200 dark:bg-white/[0.1] mx-1" />
        <button
          type="button"
          onClick={handleFitToScreen}
          className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          title="Fit to Screen"
        >
          <Maximize2 size={13} />
        </button>
        <button
          type="button"
          onClick={handleResetCenter}
          className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
          title="Reset View & Center"
        >
          <RotateCcw size={13} />
        </button>
      </div>
    </div>
  );
};
