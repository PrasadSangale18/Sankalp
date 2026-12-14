import React, { useState, useMemo } from 'react';
import { 
  Table, 
  Search, 
  Download, 
  Copy, 
  Printer, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  CheckCircle2, 
  Circle, 
  Flame, 
  FileText, 
  ArrowLeft, 
  X, 
  FileSpreadsheet, 
  Check, 
  ChevronRight 
} from 'lucide-react';
import { useStore } from '../../store';
import type { Item } from '../../types';
import { 
  exportToCSV, 
  exportToExcelXML, 
  exportToGoogleSheetsTSV, 
  exportToWordDoc,
  exportToMarkdown,
  exportToPlainText,
  exportToJSON,
  printExecutivePDFReport,
  triggerFileDownload 
} from '../../utils/exportPrompt';
import { useToast } from '../common/toastContext';
import { soundEngine } from '../../utils/soundEngine';

export interface DataSheetViewProps {
  onBackToMatrix?: () => void;
  onEditTask?: (task: Item) => void;
}

type SortField = 'title' | 'type' | 'status' | 'pillar' | 'quadrant' | 'priority' | 'estMinutes' | 'deadline' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export const DataSheetView: React.FC<DataSheetViewProps> = ({
  onBackToMatrix,
  onEditTask
}) => {
  const items = useStore(s => s.items);
  const toggleTaskStatus = useStore(s => s.toggleTaskStatus);
  const { addToast } = useToast();

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'task' | 'habit' | 'note' | 'journal'>('all');
  const [pillarFilter, setPillarFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');

  // Sorting
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [copiedTSV, setCopiedTSV] = useState(false);

  // Active items
  const activeItems = useMemo(() => {
    return items.filter(i => !i.deletedAt);
  }, [items]);

  // Filtered & Sorted items
  const filteredItems = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return activeItems.filter(item => {
      // Type filter
      if (typeFilter === 'task' && item.type !== 'task' && item.type) return false;
      if (typeFilter === 'habit' && item.habitAnchor === undefined) return false;
      if (typeFilter === 'note' && (item.type !== 'note' && item.type !== 'knowledge' && item.type !== 'idea')) return false;
      if (typeFilter === 'journal' && item.type !== 'journal') return false;

      // Pillar filter
      if (pillarFilter !== 'all' && item.pillar !== pillarFilter) return false;

      // Status filter
      if (statusFilter === 'todo' && item.status === 'done') return false;
      if (statusFilter === 'done' && item.status !== 'done') return false;

      // Search query
      if (q) {
        const titleMatch = (item.title || '').toLowerCase().includes(q);
        const bodyMatch = (item.body || '').toLowerCase().includes(q);
        const tagMatch = (item.tags || []).some(t => t.toLowerCase().includes(q));
        const pillarMatch = (item.pillar || '').toLowerCase().includes(q);
        return titleMatch || bodyMatch || tagMatch || pillarMatch;
      }

      return true;
    }).sort((a, b) => {
      let valA: string | number = '';
      let valB: string | number = '';

      switch (sortField) {
        case 'title':
          valA = (a.title || '').toLowerCase();
          valB = (b.title || '').toLowerCase();
          break;
        case 'type':
          valA = a.habitAnchor !== undefined ? 'habit' : (a.type || 'task');
          valB = b.habitAnchor !== undefined ? 'habit' : (b.type || 'task');
          break;
        case 'status':
          valA = a.status || 'todo';
          valB = b.status || 'todo';
          break;
        case 'pillar':
          valA = a.pillar || 'zzz';
          valB = b.pillar || 'zzz';
          break;
        case 'quadrant':
          valA = a.quadrant || 'zzz';
          valB = b.quadrant || 'zzz';
          break;
        case 'priority': {
          const rank = { critical: 4, high: 3, medium: 2, low: 1 };
          valA = a.priority ? rank[a.priority as keyof typeof rank] || 0 : (a.isPriority ? 3 : 0);
          valB = b.priority ? rank[b.priority as keyof typeof rank] || 0 : (b.isPriority ? 3 : 0);
          break;
        }
        case 'estMinutes':
          valA = a.estMinutes || 0;
          valB = b.estMinutes || 0;
          break;
        case 'deadline':
          valA = a.deadline || 0;
          valB = b.deadline || 0;
          break;
        case 'createdAt':
        default:
          valA = a.createdAt || 0;
          valB = b.createdAt || 0;
          break;
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [activeItems, searchQuery, typeFilter, pillarFilter, statusFilter, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleToggleTask = (task: Item) => {
    toggleTaskStatus(task.id);
    if (task.status !== 'done') {
      soundEngine.playTaskDone();
      addToast('Completed! +60 XP', `Shipped: "${task.title}"`, 'success');
    }
  };

  const handleExportCSV = () => {
    const csv = exportToCSV(filteredItems);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerFileDownload(csv, `sankalp-sheet-${dateStr}.csv`, 'text/csv;charset=utf-8');
    addToast('Google Sheets CSV Ready', `Exported ${filteredItems.length} records with UTF-8 BOM.`, 'success');
  };

  const handleExportExcel = () => {
    const xml = exportToExcelXML(filteredItems);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerFileDownload(xml, `sankalp-excel-${dateStr}.xls`, 'application/vnd.ms-excel');
    addToast('Excel Export Ready', `Downloaded ${filteredItems.length} records in Excel format.`, 'success');
  };

  const handleCopyTSV = async () => {
    try {
      const tsv = exportToGoogleSheetsTSV(filteredItems);
      await navigator.clipboard.writeText(tsv);
      setCopiedTSV(true);
      addToast('Copied for Google Sheets! 📋', 'Now open Google Sheets and press Ctrl+V (Cmd+V).', 'success');
      setTimeout(() => setCopiedTSV(false), 3000);
    } catch {
      addToast('Copy Failed', 'Clipboard access denied.', 'error');
    }
  };

  const handlePrintPDF = () => {
    printExecutivePDFReport(filteredItems);
    addToast('PDF Print Dialog', 'Select "Save as PDF" to export printable report.', 'info');
  };

  const handleExportWord = () => {
    const docHtml = exportToWordDoc(filteredItems);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerFileDownload(docHtml, `sankalp-report-${dateStr}.doc`, 'application/msword');
    addToast('Word Document Ready', `Exported ${filteredItems.length} records to Word (.doc).`, 'success');
  };

  const handleExportText = () => {
    const txt = exportToPlainText(filteredItems);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerFileDownload(txt, `sankalp-data-${dateStr}.txt`, 'text/plain;charset=utf-8');
    addToast('Text Export Ready', `Exported ${filteredItems.length} records as .txt.`, 'success');
  };

  const handleExportMarkdown = () => {
    const md = exportToMarkdown(filteredItems);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerFileDownload(md, `sankalp-data-${dateStr}.md`, 'text/markdown;charset=utf-8');
    addToast('Markdown Export Ready', `Exported ${filteredItems.length} records as .md.`, 'success');
  };

  const handleExportJSON = () => {
    const json = exportToJSON(filteredItems);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerFileDownload(json, `sankalp-backup-${dateStr}.json`, 'application/json;charset=utf-8');
    addToast('JSON Backup Ready', `Exported ${filteredItems.length} records as structured JSON.`, 'success');
  };

  const handleCopyMarkdown = async () => {
    try {
      const md = exportToMarkdown(filteredItems);
      await navigator.clipboard.writeText(md);
      addToast('Copied as Markdown', 'Ready to paste into AI prompts, Notion, or Docs.', 'success');
    } catch {
      addToast('Copy Failed', 'Clipboard access denied.', 'error');
    }
  };

  const getPillarBadge = (pillar?: string) => {
    switch (pillar) {
      case 'physical': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Body</span>;
      case 'mental': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-500 border border-blue-500/20">Mind</span>;
      case 'relational': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">Social</span>;
      case 'spiritual': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/10 text-purple-500 border border-purple-500/20">Spirit</span>;
      case 'financial': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">Money</span>;
      default: return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-500/10 text-slate-500 border border-slate-500/20">General</span>;
    }
  };

  const getQuadrantBadge = (q?: string) => {
    switch (q) {
      case 'do': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">Q1 Do</span>;
      case 'decide': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">Q2 Decide</span>;
      case 'delegate': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">Q3 Delegate</span>;
      case 'delete': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-500/10 text-slate-400 border border-slate-500/20">Q4 Delete</span>;
      default: return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-500/10 text-slate-400 border border-slate-500/20">Backlog</span>;
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown size={11} className="text-[var(--text-tertiary)] opacity-40 group-hover:opacity-100 transition-opacity" />;
    }
    return sortOrder === 'asc' 
      ? <ArrowUp size={11} className="text-[var(--accent-ink)] font-bold" />
      : <ArrowDown size={11} className="text-[var(--accent-ink)] font-bold" />;
  };

  return (
    <div className="w-full flex flex-col gap-4 pb-20 select-none animate-in fade-in duration-150">
      
      {/* Header Toolbar & Breadcrumb */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBackToMatrix && (
            <button
              type="button"
              onClick={onBackToMatrix}
              className="p-2 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 shrink-0"
              title="Return to Eisenhower Action Matrix"
            >
              <ArrowLeft size={16} />
            </button>
          )}

          <div>
            <div className="flex items-center flex-wrap gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold shrink-0">
                <Table size={16} />
              </div>
              <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] whitespace-nowrap">
                Data Sheet &amp; Universal Spreadsheet
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap shrink-0">
                ⚡ Instant &lt;1ms
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Live Google Sheets &amp; Excel matrix showing all {activeItems.length} records. Filter, sort, and export in 1-click.
            </p>
          </div>
        </div>

        {/* Action Buttons: Export CSV, Excel, Copy for Sheets, Print PDF */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCopyTSV}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Copy tab-delimited data for instant paste (Ctrl+V) into any Google Sheet"
          >
            {copiedTSV ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
            <span>{copiedTSV ? 'Copied TSV!' : 'Copy for Sheets'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Download UTF-8 CSV table compatible with Google Drive and Excel"
          >
            <Download size={13} className="text-emerald-500" />
            <span>CSV (Sheets)</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Download Microsoft Excel Spreadsheet (.xls/.xlsx)"
          >
            <FileSpreadsheet size={13} className="text-blue-500" />
            <span>Excel (.xls)</span>
          </button>

          <button
            type="button"
            onClick={handleExportWord}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Download Microsoft Word Document (.doc)"
          >
            <FileText size={13} className="text-sky-500" />
            <span>Word (.doc)</span>
          </button>

          <button
            type="button"
            onClick={handleExportText}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Download Plain Text (.txt)"
          >
            <Download size={13} className="text-[var(--text-secondary)]" />
            <span>Text (.txt)</span>
          </button>

          <button
            type="button"
            onClick={handleExportMarkdown}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Download Markdown (.md)"
          >
            <FileText size={13} className="text-emerald-500" />
            <span>Markdown</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Download Structured JSON Backup"
          >
            <Download size={13} className="text-purple-400" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-2xs"
            title="Copy all filtered records as Markdown prompt text"
          >
            <Copy size={13} className="text-emerald-400" />
            <span>Copy Prompt</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPDF}
            className="px-3 py-1.5 rounded-xl sankalp-btn-primary text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-xs"
            title="Open printable executive PDF report"
          >
            <Printer size={13} />
            <span>PDF Report</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search records by title, notes, tags, or pillars..."
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Filters Group */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Type Filter Pills */}
          <div className="flex items-center p-0.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold">
            {[
              { id: 'all', label: 'All' },
              { id: 'task', label: 'Tasks' },
              { id: 'habit', label: 'Habits' },
              { id: 'note', label: 'Notes' },
              { id: 'journal', label: 'Journal' },
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id as any)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer text-xs ${
                  typeFilter === t.id
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-bold shadow-2xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Pillar Dropdown */}
          <select
            value={pillarFilter}
            onChange={e => setPillarFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
          >
            <option value="all">All Pillars</option>
            <option value="physical">Body (Fitness & Looksmax)</option>
            <option value="mental">Mind (Study & Deep Work)</option>
            <option value="relational">Social (Charisma & Bonds)</option>
            <option value="spiritual">Spirit (Purpose & Stillness)</option>
            <option value="financial">Money (Career & Wealth)</option>
          </select>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="todo">Pending Only</option>
            <option value="done">Completed Only</option>
          </select>
        </div>
      </div>

      {/* Spreadsheet Table Grid Container */}
      <div className="w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]">
                <th className="py-3 px-3 w-10 text-center font-bold">Status</th>
                <th 
                  onClick={() => handleSort('title')}
                  className="py-3 px-4 font-bold cursor-pointer hover:text-[var(--text-primary)] transition-colors group"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Title / Description</span>
                    {renderSortIcon('title')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('type')}
                  className="py-3 px-3 font-bold cursor-pointer hover:text-[var(--text-primary)] transition-colors group w-24"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Type</span>
                    {renderSortIcon('type')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('pillar')}
                  className="py-3 px-3 font-bold cursor-pointer hover:text-[var(--text-primary)] transition-colors group w-28"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Pillar</span>
                    {renderSortIcon('pillar')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('quadrant')}
                  className="py-3 px-3 font-bold cursor-pointer hover:text-[var(--text-primary)] transition-colors group w-28"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Quadrant</span>
                    {renderSortIcon('quadrant')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('priority')}
                  className="py-3 px-3 font-bold cursor-pointer hover:text-[var(--text-primary)] transition-colors group w-24"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Priority</span>
                    {renderSortIcon('priority')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('estMinutes')}
                  className="py-3 px-3 font-bold cursor-pointer hover:text-[var(--text-primary)] transition-colors group w-20 text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Est.</span>
                    {renderSortIcon('estMinutes')}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('deadline')}
                  className="py-3 px-3 font-bold cursor-pointer hover:text-[var(--text-primary)] transition-colors group w-28 text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Due Date</span>
                    {renderSortIcon('deadline')}
                  </div>
                </th>
                <th className="py-3 px-3 w-16 text-center font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] font-sans">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[var(--text-secondary)]">
                    <Table size={32} className="mx-auto mb-2 text-[var(--text-tertiary)] opacity-50" />
                    <p className="font-semibold text-sm">No records match the active criteria.</p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-1">Try resetting the search bar or changing the filter options.</p>
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const isDone = item.status === 'done';
                  const isHabit = item.habitAnchor !== undefined;
                  const isNote = item.type === 'note' || item.type === 'knowledge' || item.type === 'idea';
                  const isJournal = item.type === 'journal';

                  return (
                    <tr 
                      key={item.id}
                      className="hover:bg-[var(--bg-surface-elevated)] transition-colors group"
                    >
                      {/* Status Checkbox */}
                      <td className="py-2.5 px-3 text-center">
                        {isHabit ? (
                          <div className="flex items-center justify-center text-amber-500" title={`Habit streak: ${item.habitStreak || 0} days`}>
                            <Flame size={14} />
                          </div>
                        ) : isNote || isJournal ? (
                          <div className="flex items-center justify-center text-indigo-400">
                            <FileText size={14} />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleTask(item)}
                            className="cursor-pointer transition-transform active:scale-90"
                            title={isDone ? 'Mark as pending' : `Mark as complete (+${item.quadrant === 'do' ? 100 : 60} XP)`}
                          >
                            {isDone ? (
                              <CheckCircle2 size={16} className="text-emerald-500" />
                            ) : (
                              <Circle size={16} className="text-[var(--text-tertiary)] hover:text-emerald-500 transition-colors" />
                            )}
                          </button>
                        )}
                      </td>

                      {/* Title & Notes snippet */}
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => onEditTask && onEditTask(item)}
                          className="w-full text-left cursor-pointer group-hover:text-[var(--accent-ink)] transition-colors font-medium text-[var(--text-primary)] bg-transparent border-0 p-0 rounded-md"
                        >
                          <span className={isDone ? 'line-through text-[var(--text-tertiary)]' : ''}>
                            {item.title}
                          </span>
                          {item.body && (
                            <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1 mt-0.5 font-normal">
                              {item.body.replace(/\r?\n/g, ' ')}
                            </p>
                          )}
                        </button>
                      </td>

                      {/* Type Badge */}
                      <td className="py-2.5 px-3">
                        {isHabit ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">Habit</span>
                        ) : isNote ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">Note</span>
                        ) : isJournal ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">Journal</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Task</span>
                        )}
                      </td>

                      {/* Pillar */}
                      <td className="py-2.5 px-3">
                        {getPillarBadge(item.pillar)}
                      </td>

                      {/* Quadrant */}
                      <td className="py-2.5 px-3">
                        {getQuadrantBadge(item.quadrant)}
                      </td>

                      {/* Priority */}
                      <td className="py-2.5 px-3 font-semibold uppercase text-[10px]">
                        {item.priority === 'critical' ? (
                          <span className="text-rose-500 font-bold">Critical</span>
                        ) : item.priority === 'high' || item.isPriority ? (
                          <span className="text-amber-500 font-bold">High</span>
                        ) : item.priority === 'low' ? (
                          <span className="text-[var(--text-tertiary)]">Low</span>
                        ) : (
                          <span className="text-[var(--text-secondary)]">Normal</span>
                        )}
                      </td>

                      {/* Est Time */}
                      <td className="py-2.5 px-3 text-right font-mono text-[11px] text-[var(--text-secondary)]">
                        {item.estMinutes ? `${item.estMinutes}m` : '—'}
                      </td>

                      {/* Due Date */}
                      <td className="py-2.5 px-3 text-right font-mono text-[11px] text-[var(--text-secondary)]">
                        {item.deadline ? new Date(item.deadline).toISOString().split('T')[0] : '—'}
                      </td>

                      {/* Action */}
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => onEditTask && onEditTask(item)}
                          className="p-1 rounded-lg hover:bg-[var(--bg-surface-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                          title="Open editor"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer telemetry */}
        <div className="p-3 bg-[var(--bg-surface-elevated)] border-t border-[var(--border-default)] flex items-center justify-between text-[11px] text-[var(--text-secondary)] font-mono">
          <div>
            Showing <strong className="text-[var(--text-primary)]">{filteredItems.length}</strong> of <strong className="text-[var(--text-primary)]">{activeItems.length}</strong> records
          </div>
          <div className="flex items-center gap-3">
            <span>Client IndexedDB Cache</span>
            <span>•</span>
            <span className="text-emerald-500 font-bold">RFC 4180 UTF-8 Validated</span>
          </div>
        </div>
      </div>

    </div>
  );
};
