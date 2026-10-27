import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { X, Sparkles, Star, Brain, Download } from 'lucide-react';
import { QUADRANTS, PILLARS } from '../theme/tokens';
import { useStore } from '../store';
import type { Item, QuadrantId, PillarId, Difficulty, ItemType, TaskStatus, PriorityLevel } from '../types';
import { triggerFileDownload } from '../utils/exportPrompt';

const TaskBreakdownModal = lazy(() => import('./TaskBreakdownModal').then(m => ({ default: m.TaskBreakdownModal })));
const PromptWiseModal = lazy(() => import('./PromptWiseModal').then(m => ({ default: m.PromptWiseModal })));

interface TaskModalProps {
  initialTask?: Item;
  initialType?: ItemType;
  initialProjectId?: string;
  initialGoalId?: string;
  defaultPillar: PillarId;
  defaultQuadrant: QuadrantId;
  defaultToInbox?: boolean;
  onSave: (data: Partial<Item>) => void;
  onClose: () => void;
  isMobile: boolean;
}

const STATUS_OPTIONS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: '#94a3b8' },
  { id: 'doing', label: 'Doing', color: '#2E7D5B' },
  { id: 'waiting', label: 'Waiting', color: '#818cf8' },
  { id: 'done', label: 'Done', color: '#4CAF50' },
  { id: 'dropped', label: 'Dropped', color: '#ef4444' },
];

const PRIORITY_OPTIONS: { id: PriorityLevel; label: string; color: string }[] = [
  { id: 'critical', label: 'Critical', color: '#ef4444' },
  { id: 'high', label: 'High', color: '#818cf8' },
  { id: 'normal', label: 'Normal', color: '#39845A' },
  { id: 'low', label: 'Low', color: '#64748b' },
];

export const TaskModal = ({ 
  initialTask, 
  initialType,
  initialProjectId,
  initialGoalId,
  defaultPillar, 
  defaultQuadrant, 
  defaultToInbox: _defaultToInbox = false, 
  onSave, 
  onClose, 
  isMobile 
}: TaskModalProps) => {
  const isEdit = !!initialTask;
  const [title, setTitle] = useState(initialTask?.title || '');
  const [type] = useState<ItemType>(initialTask?.type || initialType || 'task');
  const [quadrant, setQuadrant] = useState<QuadrantId>(initialTask?.quadrant || defaultQuadrant);
  const [pillar, setPillar] = useState<PillarId>(initialTask?.pillar || defaultPillar);
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status || 'todo');
  const [priority, setPriority] = useState<PriorityLevel>(initialTask?.priority || (initialTask?.isPriority ? 'high' : 'normal'));
  const [isPriority, setIsPriority] = useState<boolean>(initialTask?.isPriority || false);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialTask?.difficulty || 'Medium');
  const [estMinutes, setEstMinutes] = useState<string>(initialTask?.estMinutes?.toString() || '');
  const [deadline, setDeadline] = useState<string>(initialTask?.deadline ? new Date(initialTask.deadline).toISOString().split('T')[0] : '');
  const [projectId] = useState(initialTask?.projectId || initialProjectId || '');
  const [goalId] = useState(initialTask?.goalId || initialGoalId || '');
  
  const [body, setBody] = useState(initialTask?.body || '');
  const [tags, setTags] = useState<string[]>(initialTask?.tags || []);
  const [isPrivate] = useState(initialTask?.isPrivate || false);
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [showTaskPromptModal, setShowTaskPromptModal] = useState(false);

  const handleExportCurrentTask = () => {
    const mdContent = `# Task: ${title || 'Untitled'}\n- Type: ${type}\n- Pillar: ${pillar}\n- Quadrant: ${quadrant}\n- Priority: ${priority}\n- Estimated: ${estMinutes ? `${estMinutes}m` : 'None'}\n- Due: ${deadline || 'None'}\n\n## Description\n${body || 'No description provided.'}\n`;
    const dateStr = new Date().toISOString().split('T')[0];
    const slug = (title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'task').slice(0, 30);
    triggerFileDownload(mdContent, `${slug}-${dateStr}.md`, 'text/markdown');
  };

  const commitSubtasks = useStore(state => state.commitSubtasks);
  const undoSubtasks = useStore(state => state.undoSubtasks);

  const activePillarObj = PILLARS.find(p => p.id === pillar)! || PILLARS[0];

  const setQuickDeadline = (days: number | null) => {
    if (days === null) {
      setDeadline('');
      return;
    }
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDeadline(d.toISOString().split('T')[0]);
  };

  const stateRef = useRef({ title, type, quadrant, pillar, status, priority, isPriority, difficulty, estMinutes, deadline, projectId, goalId, body, tags, isPrivate });
  useEffect(() => {
    stateRef.current = { title, type, quadrant, pillar, status, priority, isPriority, difficulty, estMinutes, deadline, projectId, goalId, body, tags, isPrivate };
  });

  const handleSave = useCallback(() => {
    const s = stateRef.current;
    if (!s.title.trim()) return;
    const computedIsPriority = s.isPriority || s.priority === 'critical' || s.priority === 'high';
    onSave({
      title: s.title.trim(),
      type: s.type,
      quadrant: s.type === 'task' ? s.quadrant : undefined,
      pillar: s.pillar,
      status: s.status,
      priority: s.priority,
      isPriority: computedIsPriority,
      difficulty: s.type === 'task' ? s.difficulty : undefined,
      estMinutes: s.estMinutes ? parseInt(s.estMinutes, 10) : undefined,
      deadline: s.deadline ? new Date(s.deadline).getTime() : undefined,
      projectId: s.projectId.trim() || undefined,
      goalId: s.goalId.trim() || undefined,
      body: s.body.trim() || undefined,
      tags: s.tags,
      isPrivate: s.isPrivate
    });
  }, [onSave]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handleSave]);

  return (
    <div 
      onClick={onClose} 
      style={{ 
        position: "fixed", 
        inset: 0, 
        background: "var(--bg-overlay)", 
        backdropFilter: "blur(12px)", 
        display: "flex", 
        alignItems: isMobile ? "flex-end" : "center", 
        justifyContent: "center", 
        zIndex: 100, 
        padding: isMobile ? 0 : 20 
      }}
    >
      <div 
        onClick={e => e.stopPropagation()} 
        className="glass-panel-elevated no-scrollbar [&::-webkit-scrollbar]:hidden"
        style={{ 
          background: "var(--bg-surface)",
          border: "1px solid var(--border-strong)",
          borderRadius: isMobile ? "20px 20px 0 0" : 18, 
          width: "100%", 
          maxWidth: isMobile ? "100%" : 640, 
          padding: isMobile ? "20px 16px" : "24px 28px", 
          boxShadow: "var(--shadow-modal)",
          maxHeight: isMobile ? "92vh" : "90vh",
          overflowY: isMobile ? "auto" : "visible",
          scrollbarWidth: "none",
          msOverflowStyle: "none"
        }}
      >
        {/* Modal Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="card-title" style={{ fontSize: 18, fontWeight: 700 }}>
              {isEdit ? 'Edit Task' : 'Quick Capture'}
            </span>
            <span 
              className="ui-pill" 
              style={{ 
                color: activePillarObj.color, 
                borderColor: activePillarObj.border, 
                background: activePillarObj.bg,
                fontSize: 11,
                fontWeight: 600,
                padding: "3px 9px",
                borderRadius: 6
              }}
            >
              {activePillarObj.name}
            </span>
          </div>
          <button 
            aria-label="Close modal" 
            onClick={onClose} 
            className="btn-ghost" 
            style={{ padding: 6, borderRadius: 8, cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>
        
        {/* Title Input */}
        <input 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
          onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSave()} 
          placeholder="What's on your mind? (Task, idea, goal...)" 
          autoFocus 
          className="ui-input"
          style={{ 
            width: "100%", 
            fontSize: 16, 
            fontWeight: 500,
            padding: "13px 16px", 
            marginBottom: 16,
            borderRadius: 10,
            border: "1px solid var(--border-strong)"
          }} 
        />

        {/* Task Status & Priority Level */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Task Status
            </span>
            <button
              type="button"
              onClick={() => setIsPriority(!isPriority)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "3px 9px",
                borderRadius: 6,
                border: `1px solid ${isPriority ? "#6366f1" : "var(--border-subtle)"}`,
                background: isPriority ? "rgba(99,102,241,0.12)" : "transparent",
                color: isPriority ? "#6366f1" : "var(--text-secondary)",
                cursor: "pointer",
                fontSize: 11.5,
                fontWeight: isPriority ? 600 : 500
              }}
            >
              <Star size={12} fill={isPriority ? "#6366f1" : "none"} />
              <span>{isPriority ? 'Top Priority' : 'Mark as Priority'}</span>
            </button>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {STATUS_OPTIONS.map(st => {
              const isSel = status === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatus(st.id)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 7,
                    border: `1px solid ${isSel ? st.color : "var(--border-subtle)"}`,
                    background: isSel ? `${st.color}22` : "var(--bg-surface-elevated)",
                    color: isSel ? st.color : "var(--text-secondary)",
                    fontSize: 12,
                    fontWeight: isSel ? 600 : 450,
                    cursor: "pointer",
                    transition: "all 0.12s ease"
                  }}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Priority Level Selector */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Priority Level
            </span>
            <span className="text-meta" style={{ fontSize: 11 }}>
              {priority === 'critical' ? 'Urgent blocker' : priority === 'high' ? 'High focus' : priority === 'low' ? 'Low / Backlog' : 'Normal execution'}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {PRIORITY_OPTIONS.map(po => {
              const isSel = priority === po.id;
              return (
                <button
                  key={po.id}
                  type="button"
                  onClick={() => {
                    setPriority(po.id);
                    if (po.id === 'critical' || po.id === 'high') {
                      setIsPriority(true);
                    }
                  }}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 7,
                    border: `1px solid ${isSel ? po.color : "var(--border-subtle)"}`,
                    background: isSel ? `${po.color}22` : "var(--bg-surface-elevated)",
                    color: isSel ? po.color : "var(--text-secondary)",
                    fontSize: 11.5,
                    fontWeight: isSel ? 650 : 450,
                    cursor: "pointer",
                    transition: "all 0.12s ease",
                    textAlign: "center"
                  }}
                >
                  {po.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1st-Principles Breakdown & Export Trigger Buttons */}
        {title.trim().length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => setShowBreakdownModal(true)}
              className="btn-secondary"
              style={{
                width: "100%",
                justifyContent: "center",
                gap: 7,
                padding: "8px 12px",
                background: "rgba(168,85,247,0.08)",
                borderColor: "rgba(168,85,247,0.3)",
                color: "#c084fc",
                fontSize: 12.5,
                fontWeight: 550,
                borderRadius: 8
              }}
            >
              <Brain size={14} />
              <span>Break Down Task with 1st-Principles</span>
              <Sparkles size={12} />
            </button>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button
                type="button"
                onClick={handleExportCurrentTask}
                className="btn-secondary"
                style={{
                  justifyContent: "center",
                  gap: 6,
                  padding: "6px 10px",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "var(--text-secondary)",
                  borderRadius: 7
                }}
                title="Export task to Markdown / Backup"
              >
                <Download size={13} color="var(--accent-primary)" />
                <span>Export Task</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTaskPromptModal(true)}
                className="btn-secondary"
                style={{
                  justifyContent: "center",
                  gap: 6,
                  padding: "6px 10px",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#6366f1",
                  borderColor: "rgba(99, 102, 241, 0.25)",
                  background: "rgba(99, 102, 241, 0.08)",
                  borderRadius: 7
                }}
                title="Export structured prompt for ChatGPT / Claude / Gemini"
              >
                <Sparkles size={13} color="#6366f1" />
                <span>Prompt-Wise</span>
              </button>
            </div>
          </div>
        )}

        {/* Pillar & Eisenhower Quadrant in 2 Spacious Columns */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 12, marginBottom: 14 }}>
          <div>
            <div className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
              Pillar
            </div>
            <select 
              value={pillar} 
              onChange={e => setPillar(e.target.value as PillarId)} 
              className="ui-select"
              style={{ width: "100%", padding: "9px 12px", fontSize: 13, borderRadius: 8 }}
            >
              {PILLARS.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
              Eisenhower Quadrant
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4 }}>
              {QUADRANTS.map(q => {
                const isSelected = quadrant === q.id;
                return (
                  <button 
                    key={q.id} 
                    type="button"
                    onClick={() => setQuadrant(q.id)} 
                    style={{ 
                      padding: "8px 4px", 
                      borderRadius: 6, 
                      background: isSelected ? q.bg : "rgba(255,255,255,0.03)", 
                      border: `1px solid ${isSelected ? q.color : "var(--border-subtle)"}`, 
                      color: isSelected ? q.color : "var(--text-secondary)", 
                      fontSize: 11, 
                      fontWeight: 650, 
                      cursor: "pointer", 
                      transition: "all 0.12s ease",
                      textAlign: "center"
                    }}
                  >
                    {q.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Difficulty, Minutes, Deadline */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 1.2fr", gap: 10, marginBottom: 8 }}>
          <div>
            <div className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>
              Difficulty
            </div>
            <select 
              value={difficulty} 
              onChange={e => setDifficulty(e.target.value as Difficulty)} 
              className="ui-select"
              style={{ width: "100%", padding: "8px 10px", fontSize: 13, borderRadius: 8 }}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div>
            <div className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>
              Est. Mins
            </div>
            <input 
              type="number" 
              placeholder="30" 
              value={estMinutes} 
              onChange={e => setEstMinutes(e.target.value)} 
              className="ui-input"
              style={{ width: "100%", padding: "8px 10px", textAlign: "center", fontSize: 13, borderRadius: 8 }}
            />
          </div>

          <div>
            <div className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>
              Deadline
            </div>
            <input 
              type="date" 
              value={deadline} 
              onChange={e => setDeadline(e.target.value)} 
              className="ui-input"
              style={{ width: "100%", padding: "8px 10px", fontSize: 13, borderRadius: 8 }}
            />
          </div>
        </div>

        {/* Quick Scheduling Presets */}
        <div style={{ display: "flex", gap: 6, marginBottom: 14, alignItems: "center" }}>
          <span className="text-meta" style={{ fontSize: 11, color: "var(--text-tertiary)" }}>Quick set:</span>
          <button 
            type="button" 
            onClick={() => setQuickDeadline(0)} 
            className="btn-ghost" 
            style={{ fontSize: 11.5, padding: "3px 9px", borderRadius: 5, background: "rgba(255,255,255,0.03)", cursor: "pointer" }}
          >
            Today
          </button>
          <button 
            type="button" 
            onClick={() => setQuickDeadline(1)} 
            className="btn-ghost" 
            style={{ fontSize: 11.5, padding: "3px 9px", borderRadius: 5, background: "rgba(255,255,255,0.03)", cursor: "pointer" }}
          >
            Tomorrow
          </button>
          <button 
            type="button" 
            onClick={() => setQuickDeadline(7)} 
            className="btn-ghost" 
            style={{ fontSize: 11.5, padding: "3px 9px", borderRadius: 5, background: "rgba(255,255,255,0.03)", cursor: "pointer" }}
          >
            +7d Next Week
          </button>
          {deadline && (
            <button 
              type="button" 
              onClick={() => setQuickDeadline(null)} 
              className="btn-ghost" 
              style={{ fontSize: 11.5, padding: "3px 9px", borderRadius: 5, color: "#f43f5e", cursor: "pointer" }}
            >
              Clear
            </button>
          )}
        </div>
        
        {/* Markdown Details / Body */}
        <div style={{ marginBottom: 14 }}>
          <div className="text-label" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>
            Notes & Details (Markdown / [[Wiki Link]])
          </div>
          <textarea 
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder="Add context, checklists, or link other notes with [[Note Title]]..."
            className="ui-input"
            style={{ 
              width: "100%", 
              height: 68, 
              padding: "10px 14px", 
              resize: "vertical", 
              lineHeight: 1.5,
              fontSize: 13,
              borderRadius: 8
            }}
          />
        </div>

        {/* Tags (Full width, private checkbox removed) */}
        <div style={{ marginBottom: 18 }}>
          <input 
            value={tags.join(', ')} 
            onChange={e => setTags(e.target.value.split(',').map(t => t.trim()).filter(Boolean))} 
            placeholder="Tags (comma separated, e.g. habit, deepwork)" 
            className="ui-input"
            style={{ width: "100%", padding: "9px 14px", fontSize: 13, borderRadius: 8 }}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button 
            onClick={onClose}
            className="btn-secondary"
            style={{ flex: 1, padding: "12px", fontSize: 14, fontWeight: 600, cursor: "pointer", borderRadius: 10 }}
          >
            Cancel
          </button>
          <button 
            onClick={handleSave} 
            className="btn-primary"
            style={{ 
              flex: 2, 
              padding: "12px", 
              fontSize: 14,
              fontWeight: 650,
              gap: 8,
              cursor: "pointer",
              borderRadius: 10
            }}
          >
            <span>{isEdit ? 'Save Changes' : 'Create Item'}</span>
            <kbd style={{ background: "rgba(0,0,0,0.15)", color: "#000", border: "none", fontSize: 11, padding: "2px 6px", borderRadius: 4 }}>⌘↵</kbd>
          </button>
        </div>
      </div>

      {showBreakdownModal && (
        <Suspense fallback={null}>
          <TaskBreakdownModal 
            task={{
              id: initialTask?.id,
              type: 'task',
              title: title.trim(),
              body: body.trim(),
              pillar,
              quadrant,
              estMinutes: estMinutes ? parseInt(estMinutes, 10) : undefined,
            }}
            isOpen={showBreakdownModal}
            onClose={() => setShowBreakdownModal(false)}
            onCommitSubtasks={async (subtasksToCommit, batchId) => {
              if (initialTask?.id) {
                await commitSubtasks(initialTask.id, subtasksToCommit, batchId);
              } else {
                const parentId = await useStore.getState().addItem({
                  title: title.trim(),
                  type: 'task',
                  quadrant: quadrant,
                  pillar: pillar,
                  status,
                  priority,
                  isPriority: isPriority || priority === 'critical' || priority === 'high',
                  difficulty,
                  estMinutes: estMinutes ? parseInt(estMinutes, 10) : undefined,
                  deadline: deadline ? new Date(deadline).getTime() : undefined,
                  projectId: projectId.trim() || undefined,
                  goalId: goalId.trim() || undefined,
                  body: body.trim() || undefined,
                  tags,
                  isPrivate
                });
                await commitSubtasks(parentId, subtasksToCommit, batchId);
                onClose();
              }
            }}
            onUndoBatch={undoSubtasks}
          />
        </Suspense>
      )}

      {showTaskPromptModal && (
        <Suspense fallback={null}>
          <PromptWiseModal 
            isOpen={showTaskPromptModal}
            onClose={() => setShowTaskPromptModal(false)}
            initialTask={{
              id: initialTask?.id || 'temp-task',
              type,
              title: title.trim(),
              body: body.trim(),
              pillar,
              quadrant,
              priority,
              status,
              createdAt: initialTask?.createdAt || 0,
              updatedAt: initialTask?.updatedAt || 0
            } as Item}
          />
        </Suspense>
      )}
    </div>
  );
};
