import React, { useState } from 'react';
import { Brain, ChevronRight, 
  ChevronDown, 
  Plus, 
  Trash2, 
  PanelRightOpen, 
  Search, 
  ExternalLink } from 'lucide-react';
import type { MindMapNodeData } from './HyperMindMapView';

export interface NotionDatabaseTableViewProps {
  rootNode: MindMapNodeData;
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
  onOpenSidePeek: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onDeleteNode: (id: string) => void;
  onUpdateText: (id: string, text: string) => void;
  onUpdateStatus: (id: string, status: 'todo' | 'in-progress' | 'done') => void;
  onPushAllToDatabase?: () => void;
  onClose?: () => void;
  className?: string;
}

export const NotionDatabaseTableView: React.FC<NotionDatabaseTableViewProps> = ({
  rootNode,
  selectedNodeId,
  onSelectNode,
  onOpenSidePeek,
  onAddChild,
  onDeleteNode,
  onUpdateText,
  onUpdateStatus,
  onPushAllToDatabase,
  onClose,
  className = ''
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingVal, setEditingVal] = useState('');

  const toggleRowCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleStartEdit = (id: string, currentText: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditingVal(currentText);
  };

  const handleFinishEdit = (id: string) => {
    const finalTxt = editingVal.trim();
    if (finalTxt) {
      onUpdateText(id, finalTxt);
    }
    setEditingId(null);
  };

  // Status badge config
  const statusConfig: Record<'todo' | 'in-progress' | 'done', { label: string; bg: string; text: string; border: string }> = {
    todo: {
      label: 'To-do',
      bg: 'bg-slate-100 dark:bg-slate-800',
      text: 'text-slate-600 dark:text-slate-300',
      border: 'border-slate-300 dark:border-slate-700'
    },
    'in-progress': {
      label: 'In progress',
      bg: 'bg-blue-50 dark:bg-blue-950/40',
      text: 'text-blue-600 dark:text-blue-400',
      border: 'border-blue-200 dark:border-blue-800'
    },
    done: {
      label: 'Done',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      text: 'text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-200 dark:border-emerald-800'
    }
  };

  // Recursive row render helper
  const renderRow = (node: MindMapNodeData, level: number = 0): React.ReactNode => {
    const isRoot = level === 0;
    const hasChildren = node.children && node.children.length > 0;
    const isCollapsed = collapsedMap[node.id];
    const isSelected = selectedNodeId === node.id;
    const isEditing = editingId === node.id;
    const currentStatus = node.status || 'in-progress';

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches = node.text.toLowerCase().includes(q) || (node.notes && node.notes.toLowerCase().includes(q));
      const hasMatchingChild = node.children && node.children.some(c => c.text.toLowerCase().includes(q));
      if (!matches && !hasMatchingChild) {
        return null;
      }
    }

    return (
      <React.Fragment key={node.id}>
        <tr
          onClick={() => onSelectNode(node.id)}
          className={`group transition-colors border-b border-[#E1E8DF] dark:border-[#2A352A] cursor-pointer text-xs ${
            isSelected 
              ? 'bg-[#EAF2E8] dark:bg-[#1E281E]' 
              : 'hover:bg-[#F7F9F6] dark:hover:bg-[#182118]'
          }`}
        >
          {/* Column 1: Name & Sub-items Hierarchy */}
          <td className="py-2.5 px-3 max-w-[320px]">
            <div 
              className="flex items-center gap-1.5"
              style={{ paddingLeft: `${level * 18}px` }}
            >
              {/* Expand / Collapse toggle */}
              {hasChildren ? (
                <button
                  type="button"
                  onClick={(e) => toggleRowCollapse(node.id, e)}
                  className="w-4 h-4 rounded hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
                  title={isCollapsed ? 'Expand sub-items' : 'Collapse sub-items'}
                >
                  {isCollapsed ? (
                    <ChevronRight size={12} />
                  ) : (
                    <ChevronDown size={12} className="text-[var(--accent-ink)]" />
                  )}
                </button>
              ) : (
                <span className="w-4 h-4 flex items-center justify-center shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                </span>
              )}

              {/* Icon badge */}
              <span className="w-4 h-4 rounded bg-black/5 dark:bg-white/10 flex items-center justify-center font-mono text-[9px] font-black shrink-0">
                {node.icon === 'notion' ? 'N' : '📄'}
              </span>

              {/* Title inline edit or text */}
              {isEditing ? (
                <input
                  type="text"
                  value={editingVal}
                  onChange={(e) => setEditingVal(e.target.value)}
                  onBlur={() => handleFinishEdit(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleFinishEdit(node.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 bg-white dark:bg-[#101510] border border-[var(--accent-primary)] rounded px-1.5 py-0.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
                />
              ) : (
                <span 
                  onDoubleClick={(e) => handleStartEdit(node.id, node.text, e)}
                  className={`truncate flex-1 font-medium ${
                    isRoot ? 'font-black text-slate-900 dark:text-white' : 'text-slate-800 dark:text-slate-200'
                  }`}
                  title={node.text}
                >
                  {node.text}
                </span>
              )}

              {/* Sub-item count indicator */}
              {hasChildren && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono font-bold shrink-0">
                  {node.children!.length}
                </span>
              )}

              {/* Notes icon if present */}
              {node.notes && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenSidePeek(node.id);
                  }}
                  className="text-[10px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0 cursor-pointer"
                  title="View notes in Side-Peek"
                >
                  📝
                </button>
              )}
            </div>
          </td>

          {/* Column 2: Status */}
          <td className="py-2 px-3 whitespace-nowrap">
            <select
              value={currentStatus}
              onChange={(e) => onUpdateStatus(node.id, e.target.value as any)}
              onClick={(e) => e.stopPropagation()}
              className={`text-[11px] font-bold px-2 py-0.5 rounded-md border cursor-pointer transition-colors outline-none ${
                statusConfig[currentStatus].bg
              } ${statusConfig[currentStatus].text} ${statusConfig[currentStatus].border}`}
            >
              <option value="todo">To-do</option>
              <option value="in-progress">In progress</option>
              <option value="done">Done</option>
            </select>
          </td>

          {/* Column 3: Platform / Arrow Tag */}
          <td className="py-2 px-3 whitespace-nowrap">
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 font-bold">
              {node.arrowLabel || (node.tags && node.tags[0]) || 'YouTube'}
            </span>
          </td>

          {/* Column 4: Pillar */}
          <td className="py-2 px-3 whitespace-nowrap">
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-primary)]/20 font-semibold uppercase tracking-wider text-[10px]">
              {node.pillar || 'career'}
            </span>
          </td>

          {/* Column 5: Actions */}
          <td className="py-2 px-3 whitespace-nowrap text-right">
            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSidePeek(node.id);
                }}
                className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                title="Open Side-Peek"
              >
                <PanelRightOpen size={12} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddChild(node.id);
                }}
                className="p-1 rounded text-[#2E7D5B] hover:text-[#205C43] dark:hover:text-[#72C68B] hover:bg-[#EAF2E8] dark:hover:bg-[#202A21] cursor-pointer"
                title="Add Child Sub-item"
              >
                <Plus size={12} />
              </button>

              {!isRoot && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteNode(node.id);
                  }}
                  className="p-1 rounded text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                  title="Delete Row"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </td>
        </tr>

        {/* Recursive Children (if not collapsed) */}
        {!isCollapsed && hasChildren && node.children!.map(child => renderRow(child, level + 1))}
      </React.Fragment>
    );
  };

  return (
    <div className={`flex flex-col h-full bg-white dark:bg-[#151C15] border-l border-[#E1E8DF] dark:border-[#303B30] select-none ${className}`}>
      {/* Table Header Bar */}
      <div className="p-3 sm:p-4 border-b border-[#E1E8DF] dark:border-[#303B30] flex items-center justify-between gap-3 bg-[#F7F9F6] dark:bg-[#131913] shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#2E7D5B]/10 dark:bg-[#72C68B]/10 border border-[var(--accent-primary)]/20 flex items-center justify-center text-[var(--accent-ink)]">
            <Brain size={13} className="text-emerald-500" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#202820] dark:text-white flex items-center gap-1.5">
              <span>{rootNode.text} Second Brain</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                Sub-items View
              </span>
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onPushAllToDatabase && (
            <button
              type="button"
              onClick={onPushAllToDatabase}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-text)] text-[11px] font-semibold hover:opacity-95 transition-colors cursor-pointer shadow-xs"
              title="Push all items and sub-items to Second Brain"
            >
              <ExternalLink size={11} />
              <span>Sync All</span>
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#202A21] cursor-pointer"
              title="Close Table View"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Search & Actions Bar */}
      <div className="px-3 py-2 border-b border-[#E1E8DF] dark:border-[#2A352A] flex items-center justify-between gap-2 bg-white dark:bg-[#151C15] shrink-0">
        <div className="relative flex-1 max-w-xs">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter database rows..."
            className="w-full pl-7 pr-3 py-1 rounded-lg bg-[#F7F9F6] dark:bg-[#1E281E] border border-[#E1E8DF] dark:border-[#303B30] text-xs font-medium text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <button
          type="button"
          onClick={() => onAddChild(rootNode.id)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-bg)] border border-[#A3B89B]/40 dark:border-[#39845A]/40 text-[var(--accent-ink)] text-xs font-bold hover:bg-[#DCE5D8] transition-colors cursor-pointer"
        >
          <Plus size={12} />
          <span>New Page</span>
        </button>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 bg-[#F7F9F6] dark:bg-[#131913] border-b border-[#E1E8DF] dark:border-[#303B30] z-10 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-2 px-3">Name</th>
              <th className="py-2 px-3">Status</th>
              <th className="py-2 px-3">Platform</th>
              <th className="py-2 px-3">Pillar</th>
              <th className="py-2 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {renderRow(rootNode)}
          </tbody>
        </table>
      </div>
    </div>
  );
};
