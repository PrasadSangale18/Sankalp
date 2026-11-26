import React, { useState } from 'react';
import { 
  X, 
  Brain, 
  Layers, 
  GitBranch, 
  CheckCircle2, 
  HelpCircle, 
  Copy, 
  Check, 
  BookOpen, 
  Play, 
  RotateCcw, 
  Sparkles, 
  Table, 
  Search
} from 'lucide-react';
import type { MindMapNodeData } from './HyperMindMapView';

export interface AIReasoningLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadAsMindMap?: (data: MindMapNodeData) => void;
  onSaveToNotes?: (title: string, content: string) => void;
}

export const AI_REASONING_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-ai-reasoning',
  text: 'Hierarchical Learning & Chaining in AI',

  pillar: 'mental',
  notes: '# Hierarchical Learning & Chaining in AI\n\nComprehensive mental model connecting layered knowledge representation with forward and backward rule-based inference engines.',
  children: [
    {
      id: 'branch-hierarchical',
      text: 'Hierarchical Learning',
      arrowLabel: 'Knowledge Layers',
    
      pillar: 'mental',
      notes: '## Hierarchical Learning in AI\nMachines learn by decomposing complex multi-stage tasks into simpler, reusable sub-components across layers of increasing abstraction.',
      children: [
        {
          id: 'hl-principles',
          text: 'Core Principles',
          children: [
            { id: 'hl-p1', text: 'Layered Representation (Features → Concepts)', notes: 'Lower layers learn basic primitives (edges); higher layers synthesize abstract concepts (objects).' },
            { id: 'hl-p2', text: 'Task Decomposition (Divide & Conquer)', notes: 'Complex behaviors are broken down into discrete sub-goals solved independently.' },
            { id: 'hl-p3', text: 'Transfer Generalization & Modularity', notes: 'Reusable sub-skills can be transferred to new, previously unseen tasks.' }
          ]
        },
        {
          id: 'hl-domains',
          text: 'Where It Is Used',
          children: [
            { id: 'hl-d1', text: 'Deep Learning (CNNs: Edges → Shapes → Objects)', notes: 'Convolutional neural networks extract pixel edges, combine them into textures, then shapes, then full semantic objects.' },
            { id: 'hl-d2', text: 'Hierarchical Reinforcement Learning (HRL)', notes: 'Meta-controllers set macro milestones while low-level controllers execute motor primitives.' },
            { id: 'hl-d3', text: 'Natural Language Processing (NLP)', notes: 'Characters → subword tokens → syntax phrases → semantic intent & discourse.' }
          ]
        },
        {
          id: 'hl-benefits',
          text: 'Key Advantages',
          children: [
            { id: 'hl-b1', text: 'Reduces Search Complexity' },
            { id: 'hl-b2', text: 'Enhances Interpretability & Debugging' },
            { id: 'hl-b3', text: 'Accelerates Training Convergence' }
          ]
        }
      ]
    },
    {
      id: 'branch-forward-chaining',
      text: 'Forward Chaining (Data-Driven)',
      arrowLabel: 'Bottom-Up',
    
      pillar: 'mental',
      notes: '## Forward Chaining\nData-driven reasoning starting from known facts, applying matching inference rules iteratively until a goal or conclusion is derived.',
      children: [
        {
          id: 'fc-mechanism',
          text: 'Inference Mechanism',
          children: [
            { id: 'fc-m1', text: '1. Start with Known Facts (Database of Knowledge)' },
            { id: 'fc-m2', text: '2. Match Rule Antecedents (IF conditions)' },
            { id: 'fc-m3', text: '3. Assert New Derived Conclusions (THEN)' },
            { id: 'fc-m4', text: '4. Repeat Until Fixed Point or Goal Met' }
          ]
        },
        {
          id: 'fc-example',
          text: 'Clinical Example',
          children: [
            { id: 'fc-e1', text: 'Facts: [Patient has Fever, Patient has Cough]' },
            { id: 'fc-e2', text: 'Rule: IF Fever AND Cough THEN Flu' },
            { id: 'fc-e3', text: 'Conclusion: "Patient likely has Influenza"' }
          ]
        },
        {
          id: 'fc-applications',
          text: 'Real-World Applications',
          children: [
            { id: 'fc-a1', text: 'Production Rule Systems (CLIPS, Drools)' },
            { id: 'fc-a2', text: 'Real-Time Monitoring & Telemetry Alerting' },
            { id: 'fc-a3', text: 'Automated Planning & Material Requirements' }
          ]
        }
      ]
    },
    {
      id: 'branch-backward-chaining',
      text: 'Backward Chaining (Goal-Driven)',
      arrowLabel: 'Top-Down',
    
      pillar: 'mental',
      notes: '## Backward Chaining\nGoal-driven reasoning starting from a hypothesis, searching for rules concluding that goal, and recursively verifying antecedents as sub-goals.',
      children: [
        {
          id: 'bc-mechanism',
          text: 'Inference Mechanism',
          children: [
            { id: 'bc-m1', text: '1. Start with Hypothesis / Goal Query' },
            { id: 'bc-m2', text: '2. Search for Rules Concluding the Goal' },
            { id: 'bc-m3', text: '3. Recursively Break Down into Sub-Goals' },
            { id: 'bc-m4', text: '4. Verify Facts in Knowledge Base to Prove Goal' }
          ]
        },
        {
          id: 'bc-example',
          text: 'Clinical Example',
          children: [
            { id: 'bc-e1', text: 'Goal: "Does patient have Influenza?"' },
            { id: 'bc-e2', text: 'Rule: IF Fever AND Cough THEN Flu' },
            { id: 'bc-e3', text: 'Sub-goals: Is Fever true? Is Cough true?' },
            { id: 'bc-e4', text: 'If both verified in facts → Goal Proven' }
          ]
        },
        {
          id: 'bc-applications',
          text: 'Real-World Applications',
          children: [
            { id: 'bc-a1', text: 'Logic Programming (Prolog Engines)' },
            { id: 'bc-a2', text: 'Diagnostic Expert Systems (MYCIN)' },
            { id: 'bc-a3', text: 'Automated Theorem Proving & Query Answering' }
          ]
        }
      ]
    },
    {
      id: 'branch-synergy',
      text: 'Synergy: Neurosymbolic AI',
      arrowLabel: 'Hybrid',
    
      pillar: 'mental',
      notes: '## Synergy & Neurosymbolic Reasoning\nHierarchical neural representations extract features from unstructured data; symbolic forward/backward chaining reasons over those features with verifiable proofs.',
      children: [
        { id: 'syn-1', text: 'Deep Learning Features → Rule Antecedents' },
        { id: 'syn-2', text: 'Verifiable Safety Guardrails & Explainability' },
        { id: 'syn-3', text: 'Counterfactual Diagnostic Auditing' }
      ]
    }
  ]
};

export const COMPARISON_TABLE = [
  {
    aspect: '1. Starting Point',
    forward: 'Starts from known facts that are already in the knowledge base.',
    backward: 'Starts from the goal or hypothesis to be proved.',
    highlight: 'Data vs Goal origin'
  },
  {
    aspect: '2. Direction of Reasoning',
    forward: 'Bottom-up / Forward direction (Facts → Conclusions).',
    backward: 'Top-down / Backward direction (Goal → Subgoals → Facts).',
    highlight: 'Bottom-up vs Top-down'
  },
  {
    aspect: '3. Control Strategy',
    forward: 'Data-driven approach: applies rules whenever preconditions match facts.',
    backward: 'Goal-driven approach: searches only for rules that deduce the goal.',
    highlight: 'Data-driven vs Goal-driven'
  },
  {
    aspect: '4. Memory Usage',
    forward: 'Requires more memory to store all intermediate generated facts.',
    backward: 'Requires less memory because it explores only goal-relevant subgoals.',
    highlight: 'High vs Focused memory'
  },
  {
    aspect: '5. Suitable Situation',
    forward: 'Suitable when lots of raw data is available or for continuous monitoring.',
    backward: 'Suitable when a specific query or diagnostic hypothesis needs verification.',
    highlight: 'Monitoring vs Diagnosis'
  },
  {
    aspect: '6. Nature of Inference',
    forward: 'Explores everything that can be logically inferred from existing data.',
    backward: 'Explores whether the specific target goal can be justified by data.',
    highlight: 'Open exploration vs Target verification'
  },
  {
    aspect: '7. Search Speed',
    forward: 'Can be slower if the rule space is vast and combinatorial.',
    backward: 'Can be significantly faster when the target goal is clear.',
    highlight: 'Broad search vs Directed pruning'
  },
  {
    aspect: '8. Handling Data',
    forward: 'Excels when lots of facts arrive incrementally in a stream.',
    backward: 'Excels when facts must be queried on-demand or tested lazily.',
    highlight: 'Eager vs Lazy evaluation'
  },
  {
    aspect: '9. Applications',
    forward: 'Production systems (CLIPS, Drools), real-time alert monitors, forecasting.',
    backward: 'Logic programming (Prolog), medical diagnosis (MYCIN), theorem proving.',
    highlight: 'Production vs Prolog'
  },
  {
    aspect: '10. Classic Example',
    forward: 'Facts: Fever + Cough → Forward infers "Patient likely has Influenza".',
    backward: 'Goal: "Does patient have Influenza?" → Backward verifies if Fever + Cough exist.',
    highlight: 'Symptom-to-Disease vs Disease-to-Symptom'
  }
];

export const AIReasoningLabModal: React.FC<AIReasoningLabModalProps> = ({
  isOpen,
  onClose,
  onLoadAsMindMap,
  onSaveToNotes
}) => {
  const [activeTab, setActiveTab] = useState<'flowchart' | 'matrix' | 'hierarchical' | 'interactive'>('flowchart');
  const [copied, setCopied] = useState(false);
  const [matrixSearch, setMatrixSearch] = useState('');

  // Interactive Simulator State
  const [simMode, setSimMode] = useState<'forward' | 'backward'>('forward');
  const [simStep, setSimStep] = useState(0);

  if (!isOpen) return null;

  const handleCopySummary = () => {
    let md = `# Hierarchical Learning in AI & Forward vs Backward Chaining\n\n`;
    md += `## 1. Hierarchical Learning\nOrganizes knowledge into layered abstractions (e.g. Edges → Shapes → Objects in CNNs; Sub-goals in HRL).\n\n`;
    md += `## 2. Forward Chaining (Data-Driven)\nKnown facts → Inference rules → Derived conclusions.\n\n`;
    md += `## 3. Backward Chaining (Goal-Driven)\nHypothesis → Search rules → Recursively break into subgoals → Verify facts.\n\n`;
    md += `## 4. 10-Point Comparison Matrix\n\n`;
    COMPARISON_TABLE.forEach(row => {
      md += `### ${row.aspect}\n- **Forward:** ${row.forward}\n- **Backward:** ${row.backward}\n\n`;
    });

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredMatrix = COMPARISON_TABLE.filter(row => 
    !matrixSearch || 
    row.aspect.toLowerCase().includes(matrixSearch.toLowerCase()) ||
    row.forward.toLowerCase().includes(matrixSearch.toLowerCase()) ||
    row.backward.toLowerCase().includes(matrixSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 select-none">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-reasoning-lab-title"
        className="w-full max-w-5xl h-[88vh] bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-default)] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        
        {/* HEADER BAR */}
        <div className="px-5 py-3.5 border-b border-[var(--border-default)] bg-[var(--bg-surface-elevated)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl ui-icon-accent flex items-center justify-center shrink-0">
              <Brain size={18} />
            </div>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h3 id="ai-reasoning-lab-title" className="text-sm font-bold text-[var(--text-primary)]">
                  AI Cognitive Reasoning Lab
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full ui-badge-accent font-mono font-bold">
                  Unit 2 Core AI
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Hierarchical Learning, Task Decomposition & Rule-Based Chaining
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onLoadAsMindMap && (
              <button
                type="button"
                onClick={() => {
                  onLoadAsMindMap(AI_REASONING_MINDMAP_DATA);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl sankalp-btn-primary text-xs font-bold transition-all cursor-pointer active:scale-95"
                title="Load into visual Mind Map canvas"
              >
                <GitBranch size={13} />
                <span>Open in Canvas</span>
              </button>
            )}

            {onSaveToNotes && (
              <button
                type="button"
                onClick={() => {
                  onSaveToNotes(
                    'AI Hierarchical Learning & Forward/Backward Chaining (Unit 2)',
                    `# Hierarchical Learning in AI\n\nMachines learn by breaking down complex problems into smaller, simpler parts step-by-step.\n\n## Forward vs Backward Chaining\n\n- **Forward Chaining (Data-Driven):** Known facts -> Apply inference rules -> Derive conclusions.\n- **Backward Chaining (Goal-Driven):** Hypothesis -> Find evidence -> Recursively break down into subgoals.\n\n### Applications\n- Forward: Expert systems, monitoring\n- Backward: Prolog, diagnostic systems, theorem proving.`
                  );
                }}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                title="Save as note in Second Brain"
              >
                <BookOpen size={13} />
                <span>Save Note</span>
              </button>
            )}

            <button
              type="button"
              aria-label="Copy markdown summary"
              onClick={handleCopySummary}
              className="p-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Copy markdown summary"
            >
              {copied ? <Check size={14} className="text-[var(--status-success)]" /> : <Copy size={14} />}
            </button>

            <button
              type="button"
              aria-label="Close AI Cognitive Reasoning Lab"
              onClick={onClose}
              className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="px-5 pt-2 border-b border-[var(--border-default)] bg-[var(--bg-surface)] flex items-center gap-2 shrink-0 overflow-x-auto [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setActiveTab('flowchart')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'flowchart'
                ? 'border-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GitBranch size={13} />
            <span>Flowchart & Simulator (Image 1)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('matrix')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'matrix'
                ? 'border-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Table size={13} />
            <span>10-Point Comparison Matrix (Image 2)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hierarchical')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'hierarchical'
                ? 'border-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers size={13} />
            <span>Hierarchical Learning (CNN, HRL, NLP)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('interactive')}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'interactive'
                ? 'border-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <HelpCircle size={13} />
            <span>Exam Recall Quiz & Practice</span>
          </button>
        </div>

        {/* TAB BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[var(--bg-base)]">
          
          {/* TAB 1: VISUAL FLOWCHART & INTERACTIVE SIMULATOR (IMAGE 1) */}
          {activeTab === 'flowchart' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              {/* Top concept overview */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] shadow-xs">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles size={14} className="text-[var(--accent-ink)]" />
                  <span>Forward vs Backward Chaining Inference Dynamics</span>
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Rule-based systems deduce knowledge through two opposing execution trajectories: 
                  <strong> Forward Chaining</strong> reasons upwards from established facts to explore new conclusions, whereas 
                  <strong> Backward Chaining</strong> reasons downwards from a goal hypothesis by searching for antecedent proof.
                </p>
              </div>

              {/* DUAL FLOWCHART CARDS (Matching Image 1) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* LEFT: FORWARD CHAINING (DATA-DRIVEN) */}
                <div className="p-5 rounded-2xl bg-white dark:bg-[#182118] border-2 border-blue-500/30 dark:border-blue-500/20 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-blue-500/20">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-blue-600 dark:text-blue-400">
                          Data-Driven (Bottom-Up)
                        </span>
                        <h4 className="text-base font-black text-slate-900 dark:text-white">
                          Forward Chaining
                        </h4>
                      </div>
                      <span className="text-xl">🔗</span>
                    </div>

                    {/* Stepper nodes matching Image 1 */}
                    <div className="space-y-3 my-4">
                      <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center">
                        <div className="text-xs font-black text-blue-900 dark:text-blue-200">
                          Known facts
                        </div>
                        <div className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5 font-mono">
                          Database of axioms: [Fever = true, Cough = true]
                        </div>
                      </div>

                      <div className="flex justify-center text-blue-500 font-bold">
                        ↓
                      </div>

                      <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center">
                        <div className="text-xs font-black text-blue-900 dark:text-blue-200">
                          Applies inference rules
                        </div>
                        <div className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5 font-mono">
                          IF Fever AND Cough THEN Flu (Condition Matches!)
                        </div>
                      </div>

                      <div className="flex justify-center text-blue-500 font-bold">
                        ↓
                      </div>

                      <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center">
                        <div className="text-xs font-black text-blue-900 dark:text-blue-200">
                          Derive conclusions
                        </div>
                        <div className="text-[10px] text-blue-700 dark:text-blue-300 mt-0.5 font-mono">
                          New Fact added: [Influenza = true]
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Target: <strong>Open exploration</strong></span>
                    <span>Best for: <strong>Monitoring</strong></span>
                  </div>
                </div>

                {/* RIGHT: BACKWARD CHAINING (GOAL-DRIVEN) */}
                <div className="p-5 rounded-2xl bg-white dark:bg-[#182118] border-2 border-emerald-500/30 dark:border-emerald-500/20 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-500/20">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--accent-ink)]">
                          Goal-Driven (Top-Down)
                        </span>
                        <h4 className="text-base font-black text-slate-900 dark:text-white">
                          Backward Chaining
                        </h4>
                      </div>
                      <span className="text-xl">🔙</span>
                    </div>

                    {/* Stepper nodes matching Image 1 */}
                    <div className="space-y-3 my-4">
                      <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
                        <div className="text-xs font-black text-emerald-900 dark:text-emerald-200">
                          Hypothesis
                        </div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-300 mt-0.5 font-mono">
                          Query to prove: "Does patient have Flu?"
                        </div>
                      </div>

                      <div className="flex justify-center text-emerald-500 font-bold">
                        ↓
                      </div>

                      <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
                        <div className="text-xs font-black text-emerald-900 dark:text-emerald-200">
                          Attempts to find evidence that supports it
                        </div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-300 mt-0.5 font-mono">
                          Find rules concluding Flu: IF Fever AND Cough
                        </div>
                      </div>

                      <div className="flex justify-center text-emerald-500 font-bold">
                        ↓
                      </div>

                      <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
                        <div className="text-xs font-black text-emerald-900 dark:text-emerald-200">
                          Recursively breaking down goal into subgoals
                        </div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-300 mt-0.5 font-mono">
                          Subgoal 1: Prove Fever? Subgoal 2: Prove Cough?
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Target: <strong>Goal verification</strong></span>
                    <span>Best for: <strong>Diagnosis & Prolog</strong></span>
                  </div>
                </div>
              </div>

              {/* STEP-BY-STEP INTERACTIVE SIMULATOR */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E1E8DF] dark:border-[#2A352A] gap-3">
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Play size={13} className="text-[var(--accent-ink)]" />
                      <span>Interactive Inference Stepper Simulator</span>
                    </h5>
                    <p className="text-xs text-slate-800 dark:text-slate-200 mt-0.5">
                      Watch facts flow forward or subgoals decompose backward in real time
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-[var(--accent-bg)] p-0.5 rounded-xl text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => { setSimMode('forward'); setSimStep(0); }}
                        className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                          simMode === 'forward' ? 'bg-white dark:bg-[#141A14] text-blue-600 shadow-2xs' : 'text-slate-500'
                        }`}
                      >
                        Forward
                      </button>
                      <button
                        type="button"
                        onClick={() => { setSimMode('backward'); setSimStep(0); }}
                        className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                          simMode === 'backward' ? 'bg-white dark:bg-[#141A14] text-[var(--accent-ink)] shadow-2xs' : 'text-slate-500'
                        }`}
                      >
                        Backward
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSimStep(0)}
                      className="p-1.5 rounded-lg border border-[#E1E8DF] dark:border-[#2A352A] text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                      title="Reset step"
                    >
                      <RotateCcw size={13} />
                    </button>
                  </div>
                </div>

                {/* Simulator Visualizer */}
                <div className="mt-4 p-4 rounded-xl bg-[#F7F9F6] dark:bg-[#101510] border border-[#E1E8DF] dark:border-[#2A352A] font-mono text-xs space-y-3">
                  {simMode === 'forward' ? (
                    <div>
                      <div className="text-[11px] text-slate-500 mb-1">EXECUTION TRACE (FORWARD CHAINING):</div>
                      <div className="space-y-1.5">
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 0 ? 'bg-blue-500/10 border-blue-500/40 text-blue-700 dark:text-blue-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 0: Load Known Facts → [Fever = true, Cough = true, Shivering = true]
                        </div>
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 1 ? 'bg-blue-500/10 border-blue-500/40 text-blue-700 dark:text-blue-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 1: Match Rule R1 [IF Fever AND Cough THEN Flu] → Antecedents satisfied!
                        </div>
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 2 ? 'bg-blue-500/10 border-blue-500/40 text-blue-700 dark:text-blue-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 2: Assert New Fact → [Influenza = true] added to active working memory.
                        </div>
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 3 ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 3: Trigger Secondary Rule R2 [IF Flu THEN Prescribe Rest] → Prescribe Rest derived!
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="text-[11px] text-slate-500 mb-1">EXECUTION TRACE (BACKWARD CHAINING):</div>
                      <div className="space-y-1.5">
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 0 ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 0: Goal Query → "Prove: Patient has Influenza?"
                        </div>
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 1 ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 1: Unify with Rule R1 [IF Fever AND Cough THEN Flu] → Push Subgoals: [Fever, Cough]
                        </div>
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 2 ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 2: Subgoal Check 1 → Is "Fever" in knowledge base? YES [Verified].
                        </div>
                        <div className={`p-2 rounded-lg border transition-all ${simStep >= 3 ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold' : 'opacity-40 border-transparent'}`}>
                          Step 3: Subgoal Check 2 → Is "Cough" in knowledge base? YES [Verified]. Goal PROVEN!
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-sans">
                      Step {simStep + 1} of 4
                    </span>
                    <button
                      type="button"
                      onClick={() => setSimStep(prev => (prev < 3 ? prev + 1 : 0))}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      <span>{simStep < 3 ? 'Next Step →' : 'Restart Cycle'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 10-POINT COMPARISON MATRIX (MATCHING IMAGE 2 / UNIT 2) */}
          {activeTab === 'matrix' && (
            <div className="space-y-4 max-w-5xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A]">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Unit 2 Exam Reference: Forward vs Backward Chaining</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)] font-mono">
                      10 Key Aspects
                    </span>
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Exact breakdown of questions, control approaches, memory dynamics, and domain cases
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={matrixSearch}
                    onChange={(e) => setMatrixSearch(e.target.value)}
                    placeholder="Filter comparison..."
                    className="w-full pl-7 pr-3 py-1.5 rounded-xl bg-[#F7F9F6] dark:bg-[#101510] border border-[#E1E8DF] dark:border-[#2A352A] text-xs font-semibold text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
              </div>

              {/* TABLE CONTAINER */}
              <div className="rounded-2xl border border-[#E1E8DF] dark:border-[#2A352A] bg-white dark:bg-[#182118] overflow-hidden shadow-xs">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-[#F7F9F6] dark:bg-[#101510] border-b border-[#E1E8DF] dark:border-[#2A352A] text-[10px] font-mono uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="py-2.5 px-3.5 w-1/4">Aspect</th>
                      <th className="py-2.5 px-3.5 w-[37%] text-blue-700 dark:text-blue-400 font-bold">
                        Forward Chaining (Data-driven)
                      </th>
                      <th className="py-2.5 px-3.5 w-[38%] text-emerald-700 dark:text-emerald-400 font-bold">
                        Backward Chaining (Goal-driven)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1E8DF] dark:divide-[#2A352A]">
                    {filteredMatrix.map((row, idx) => (
                      <tr 
                        key={idx}
                        className="hover:bg-[#F7F9F6] dark:hover:bg-[#1E281E]/60 transition-colors"
                      >
                        <td className="py-3 px-3.5 align-top">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {row.aspect}
                          </div>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono mt-0.5 inline-block">
                            {row.highlight}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-700 dark:text-slate-300 leading-relaxed">
                          {row.forward}
                        </td>
                        <td className="py-3 px-3.5 align-top text-slate-700 dark:text-slate-300 leading-relaxed">
                          {row.backward}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: HIERARCHICAL LEARNING IN AI LAYER EXPLORER */}
          {activeTab === 'hierarchical' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A]">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers size={15} className="text-[var(--accent-ink)]" />
                  <span>Hierarchical Learning Architecture</span>
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Hierarchical learning models break dense reality into levels of increasing abstraction. 
                  Lower layers specialize in granular primitives, while higher layers coordinate macro policies and semantic reasoning.
                </p>
              </div>

              {/* THREE DOMAIN CARDS (Deep Learning, HRL, NLP) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* 1. Deep Learning */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-base">👁️</span>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                        Deep Learning (CNNs)
                      </h5>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-mono text-[10px] text-slate-400">Layer 1:</span>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Gabor Edges & Gradients</div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-mono text-[10px] text-slate-400">Layer 2:</span>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Textures, Corners & Shapes</div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-mono text-[10px] text-slate-400">Layer 3:</span>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Object Parts (Nose, Wheels)</div>
                      </div>
                      <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                        <span className="font-mono text-[10px] text-emerald-600">Layer 4:</span>
                        <div className="font-black text-emerald-900 dark:text-emerald-200">Full Class (Face, Car)</div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-[10px] text-slate-500 font-mono">
                    Spatial invariant hierarchy
                  </div>
                </div>

                {/* 2. Hierarchical Reinforcement Learning */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-base">🤖</span>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                        Hierarchical RL (HRL)
                      </h5>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                        <span className="font-mono text-[10px] text-emerald-600">Meta-Controller:</span>
                        <div className="font-black text-emerald-900 dark:text-emerald-200">High-Level Policy (Navigate Room)</div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-mono text-[10px] text-slate-400">Sub-Goal Manager:</span>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Approach & Open Door</div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-mono text-[10px] text-slate-400">Primitive Controller:</span>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Actuator Joint Torques</div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-[10px] text-slate-500 font-mono">
                    Temporal abstraction (FeUdal Networks)
                  </div>
                </div>

                {/* 3. NLP & Language */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-base">💬</span>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                        Natural Language (NLP)
                      </h5>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-mono text-[10px] text-slate-400">Characters / Byte BPE:</span>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Atomic Letters & Subwords</div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="font-mono text-[10px] text-slate-400">Syntax & Grammar:</span>
                        <div className="font-bold text-slate-800 dark:text-slate-200">Noun & Verb Phrases</div>
                      </div>
                      <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                        <span className="font-mono text-[10px] text-emerald-600">Semantics & Intent:</span>
                        <div className="font-black text-emerald-900 dark:text-emerald-200">Pragmatic Meaning & Truth Value</div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-[10px] text-slate-500 font-mono">
                    Linguistic compositionality
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ACTIVE RECALL PRACTICE QUIZ */}
          {activeTab === 'interactive' && (
            <div className="space-y-4 max-w-2xl mx-auto">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A]">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[var(--accent-ink)]" />
                  <span>High-Yield Active Recall Self-Test</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Test your mastery of Forward vs Backward chaining questions before exams
                </p>
              </div>

              {/* Quiz Item 1 */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">Question 1</span>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  A medical diagnostic engine starts with the question: "Does the patient have Type 2 Diabetes?" and then checks blood glucose tests. Which reasoning method is it using?
                </p>
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-800 dark:text-emerald-200 font-medium">
                  <strong>Answer: Backward Chaining.</strong> Because it starts from a pre-defined hypothesis (the diagnosis) and works backward to check supporting facts.
                </div>
              </div>

              {/* Quiz Item 2 */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">Question 2</span>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Why does Forward Chaining typically consume more working memory than Backward Chaining?
                </p>
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 text-xs text-blue-800 dark:text-blue-200 font-medium">
                  <strong>Answer:</strong> Forward chaining asserts and stores all intermediate generated facts in memory as rules fire, whereas backward chaining only tracks sub-goals along the relevant proof path.
                </div>
              </div>

              {/* Quiz Item 3 */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#182118] border border-[#E1E8DF] dark:border-[#2A352A] space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">Question 3</span>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  How does Hierarchical Learning improve AI transferability across tasks?
                </p>
                <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 text-xs text-purple-800 dark:text-purple-200 font-medium">
                  <strong>Answer:</strong> By decomposing skills into modular sub-tasks (e.g. edge detection or grasping primitives), these reusable components can be transferred to new tasks without retraining the entire model from scratch.
                </div>
              </div>
            </div>
          )}

        </div>

        {/* MODAL FOOTER */}
        <div className="px-5 py-3 border-t border-[#E1E8DF] dark:border-[#2A352A] bg-[#F7F9F6] dark:bg-[#101510] flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 font-mono">
            Ground truth: GeeksForGeeks AI Knowledge Representation & Unit 2 Inference Notes
          </div>

          <div className="flex items-center gap-2">
            {onLoadAsMindMap && (
              <button
                type="button"
                onClick={() => {
                  onLoadAsMindMap(AI_REASONING_MINDMAP_DATA);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer"
              >
                <GitBranch size={13} />
                <span>Render Mind Map</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl border border-[#E1E8DF] dark:border-[#303B30] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#202A21] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
