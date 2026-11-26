import React, { useState } from 'react';
import { FileText, Download, Printer, Plus, Trash2, CheckSquare } from 'lucide-react';

interface ActionItem {
  id: string;
  assignee: string;
  task: string;
  dueDate: string;
  isDone: boolean;
}

export const MeetingNotesUtil: React.FC = () => {
  const [title, setTitle] = useState('Weekly Architectural Sync & Delivery Horizon');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attendees, setAttendees] = useState('Prasad (Engineering Lead), System Architect, Frontend Core');
  const [objectives, setObjectives] = useState('Finalize v2.5 production release criteria and verify zero-friction local-first sync.');
  const [agenda, setAgenda] = useState(`1. Review Dexie schema migration stability
2. Verify Nature-Inspired Green Productivity Theme
3. Roll out the 24 Productivity Utilities suite`);
  const [decisions, setDecisions] = useState(`- Approved deployment of 24 standalone browser-native productivity utilities
- Preserved 100% offline-first Dexie local storage architecture`);

  const [actions, setActions] = useState<ActionItem[]>([
    { id: '1', assignee: 'Prasad', task: 'Deploy verified production build to Vercel edge', dueDate: 'Today', isDone: true },
    { id: '2', assignee: 'Core Team', task: 'Run integration test suite with 100% pass guarantee', dueDate: 'Tomorrow', isDone: true }
  ]);

  const [newAssignee, setNewAssignee] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newDueDate, setNewDueDate] = useState('');

  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const item: ActionItem = {
      id: Date.now().toString(),
      assignee: newAssignee.trim() || 'Unassigned',
      task: newTask.trim(),
      dueDate: newDueDate.trim() || 'This week',
      isDone: false
    };
    setActions([...actions, item]);
    setNewAssignee('');
    setNewTask('');
    setNewDueDate('');
  };

  const toggleAction = (id: string) => {
    setActions(actions.map(a => a.id === id ? { ...a, isDone: !a.isDone } : a));
  };

  const deleteAction = (id: string) => {
    setActions(actions.filter(a => a.id !== id));
  };

  const generateMarkdown = () => {
    return `# Meeting Minutes: ${title}
**Date:** ${date}
**Attendees:** ${attendees}

## Objectives
${objectives}

## Agenda & Discussion Notes
${agenda}

## Key Decisions Made
${decisions}

## Action Items
| Status | Assignee | Task / Deliverable | Due Date |
| :---: | :--- | :--- | :--- |
${actions.map(a => `| ${a.isDone ? '✅ Done' : '⏳ Pending'} | ${a.assignee} | ${a.task} | ${a.dueDate} |`).join('\n')}
`;
  };

  const handleDownloadMarkdown = () => {
    const md = generateMarkdown();
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meeting_notes_${title.toLowerCase().replace(/\s+/g, '_').slice(0, 30)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header and Actions */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--accent-ink)]" />
            <span>Structured Meeting Notes Template</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Capture attendees, decisions, and action items with 1-click Markdown or PDF export</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-1.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download size={14} />
            <span>Export Markdown</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#0a0a0a] hover:bg-slate-200 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Print or Save as PDF"
          >
            <Printer size={15} />
          </button>
        </div>
      </div>

      {/* Structured Document Form */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] shadow-sm space-y-6">
        {/* Title & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Meeting Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-base font-bold text-slate-900 dark:text-white bg-transparent border-0 outline-none"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 bg-transparent border-0 outline-none"
            />
          </div>
        </div>

        {/* Attendees */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono mb-1.5">
            Attendees
          </label>
          <input
            type="text"
            value={attendees}
            onChange={(e) => setAttendees(e.target.value)}
            placeholder="e.g. Alice, Bob, Charlie (PM)"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
          />
        </div>

        {/* Objectives */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono mb-1.5">
            Meeting Objectives & Context
          </label>
          <input
            type="text"
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
            placeholder="Primary goal of this meeting session..."
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
          />
        </div>

        {/* Agenda & Discussions */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono mb-1.5">
            Agenda & Key Discussion Topics
          </label>
          <textarea
            rows={4}
            value={agenda}
            onChange={(e) => setAgenda(e.target.value)}
            placeholder="Record discussion points, trade-offs, and perspectives..."
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A] leading-relaxed"
          />
        </div>

        {/* Decisions */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-emerald-500 font-mono mb-1.5">
            Key Decisions Made
          </label>
          <textarea
            rows={3}
            value={decisions}
            onChange={(e) => setDecisions(e.target.value)}
            placeholder="Record final agreements and architectural decisions..."
            className="w-full p-3 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-emerald-500 leading-relaxed"
          />
        </div>

        {/* Action Items Table */}
        <div className="space-y-3 pt-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] font-mono">
            Action Items & Ownership ({actions.length})
          </label>

          <form onSubmit={handleAddAction} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={newAssignee}
              onChange={(e) => setNewAssignee(e.target.value)}
              placeholder="Assignee"
              className="sm:col-span-3 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
            />
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Action deliverable task..."
              className="sm:col-span-6 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
            />
            <input
              type="text"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              placeholder="Due Date"
              className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white outline-none focus:border-[var(--accent-primary)] dark:focus:border-[#39845A]"
            />
            <button
              type="submit"
              disabled={!newTask.trim()}
              className="sm:col-span-1 py-1.5 rounded-lg bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white font-bold text-xs flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              <Plus size={14} />
            </button>
          </form>

          {/* Action Items List */}
          <div className="space-y-1.5">
            {actions.map(a => (
              <div
                key={a.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between gap-3 text-xs"
              >
                <button
                  type="button"
                  onClick={() => toggleAction(a.id)}
                  className={`w-4 h-4 rounded flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                    a.isDone ? 'bg-emerald-500 text-white' : 'border border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {a.isDone && <CheckSquare size={11} />}
                </button>

                <span className="font-semibold text-slate-700 dark:text-slate-300 w-24 truncate shrink-0">
                  {a.assignee}
                </span>

                <span className={`flex-1 truncate ${a.isDone ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                  {a.task}
                </span>

                <span className="text-[11px] text-slate-400 font-mono shrink-0">
                  {a.dueDate}
                </span>

                <button
                  type="button"
                  onClick={() => deleteAction(a.id)}
                  className="text-slate-300 hover:text-rose-500 p-1 cursor-pointer shrink-0"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
