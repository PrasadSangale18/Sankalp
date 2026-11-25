import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  ExternalLink, 
  BookOpen, 
  HelpCircle, 
  Lightbulb, 
  Users, 
  Compass, 
  Target, 
  CheckSquare, 
  RefreshCw, 
  Layers,
  ArrowRight
} from 'lucide-react';
import { useToast } from './toastContext';

interface AIStrategy {
  id: number;
  title: string;
  category: string;
  icon: any;
  description: string;
  defaultPlaceholder: string;
  templateMaker: (input: string) => string;
  exampleTopic: string;
}

export const LearnAnythingFasterTab: React.FC = () => {
  const { addToast } = useToast();
  const [topicInput, setTopicInput] = useState('');
  const [selectedStrategyId, setSelectedStrategyId] = useState<number>(1);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const strategies: AIStrategy[] = [
    {
      id: 1,
      title: "1. Explain Like I'm 5 (ELI5)",
      category: "Concept Breakdown",
      icon: BookOpen,
      description: "Break down tough ideas so even a kid could get it. Perfect for when you're totally lost on a topic.",
      defaultPlaceholder: "e.g. Quantum Computing, Backpropagation, Distributed Consensus",
      templateMaker: (input) => `Explain ${input.trim() || '[insert concept or topic]'} as if you were talking to a 5-year-old child. Use simple language and everyday examples.`,
      exampleTopic: "Quantum Computing"
    },
    {
      id: 2,
      title: "2. Examples and Analogies",
      category: "Mental Models",
      icon: Lightbulb,
      description: "Get real-world examples that make abstract ideas click and anchor in long-term memory.",
      defaultPlaceholder: "e.g. Asynchronous event loops, Options trading, Thermodynamics",
      templateMaker: (input) => `Explain ${input.trim() || '[insert concept or topic]'} using three different real-world examples or analogies that would be easy for a beginner to understand.`,
      exampleTopic: "Asynchronous Event Loops"
    },
    {
      id: 3,
      title: "3. Motivation & Consistency",
      category: "Behavioral Drive",
      icon: Target,
      description: "Get tips to keep yourself motivated about learning, even when it gets tough or tedious.",
      defaultPlaceholder: "e.g. Organic Chemistry, Rust programming, Advanced Econometrics",
      templateMaker: (input) => `I'm struggling to stay motivated while learning ${input.trim() || '[insert subject or skill]'}. Provide me with 5 practical strategies to boost my motivation and maintain consistency in my studies.`,
      exampleTopic: "Rust Programming"
    },
    {
      id: 4,
      title: "4. Role-Play Simulation",
      category: "Active Practice",
      icon: Users,
      description: "Act out scenarios to practice what you've learned through dynamic interactive conversation.",
      defaultPlaceholder: "e.g. Job Interviewer & Candidate, Doctor & Patient, VC & Founder pitching",
      templateMaker: (input) => `Let's role-play a scenario: I'm a student/candidate practicing ${input.trim() || '[insert skill]'} and you're the rigorous examiner/expert. Begin the scenario with a realistic opening challenge, and I'll respond accordingly.`,
      exampleTopic: "System Design Interview"
    },
    {
      id: 5,
      title: "5. Structured Study Plan",
      category: "Curriculum Design",
      icon: CheckSquare,
      description: "Map out your learning journey from start to finish. Great for tackling big subjects without getting overwhelmed.",
      defaultPlaceholder: "e.g. Machine Learning in 8 weeks, Corporate Finance in 30 days",
      templateMaker: (input) => `Create a detailed study plan for learning ${input.trim() || '[insert subject or skill]'} over a structured timeline. Include specific milestones, high-yield resources, and definition of done for each phase.`,
      exampleTopic: "Machine Learning Math"
    },
    {
      id: 6,
      title: "6. 10-Question Diagnostic Quiz",
      category: "Active Recall",
      icon: HelpCircle,
      description: "Create practice questions to see if you've really got the hang of things before an exam or review.",
      defaultPlaceholder: "e.g. Docker containerization, Microeconomics supply/demand, Cell biology",
      templateMaker: (input) => `Generate a 10-question quiz on ${input.trim() || '[insert topic]'}, including a mix of multiple-choice, true/false, and short-answer questions. Provide answers and brief explanations for each question at the end.`,
      exampleTopic: "Distributed Systems"
    },
    {
      id: 7,
      title: "7. Mind Map Structure",
      category: "Visual Topology",
      icon: Compass,
      description: "Sketch out your thoughts to see how everything connects. Really helpful when wrapping your head around a big topic.",
      defaultPlaceholder: "e.g. Web3 ecosystem, Neuroscience of sleep, Renaissance history",
      templateMaker: (input) => `Create a detailed mind map for the topic ${input.trim() || '[insert topic]'}. Include main branches, sub-branches, and key concepts or ideas for each in a clear indented hierarchy suitable for visual mapping.`,
      exampleTopic: "Neuroscience of Sleep"
    },
    {
      id: 8,
      title: "8. Expert Roundtable Debate",
      category: "Multi-Perspective",
      icon: Users,
      description: "Simulate a discussion between people who really know their stuff to explore nuances and trade-offs.",
      defaultPlaceholder: "e.g. Monolith vs Microservices, Keynesian vs Austrian Economics, AGI timelines",
      templateMaker: (input) => `Simulate a roundtable discussion with me and three leading experts discussing ${input.trim() || '[insert topic or question]'}. Present their different viewpoints, underlying assumptions, and areas of debate or consensus.`,
      exampleTopic: "Monolith vs Microservices"
    },
    {
      id: 9,
      title: "9. Mental Associations & Mnemonics",
      category: "Memory Retention",
      icon: RefreshCw,
      description: "Come up with clever memory tricks to help facts, lists, and tricky concepts stick in your brain.",
      defaultPlaceholder: "e.g. Cranial nerves, Periodic table periods, OSI 7-layer model",
      templateMaker: (input) => `Help me create vivid mental associations, acronyms, or mnemonic devices to remember key information about ${input.trim() || '[insert topic or concept]'}.`,
      exampleTopic: "OSI 7-Layer Model"
    },
    {
      id: 10,
      title: "10. Improve What You Have",
      category: "Iterative Polish",
      icon: Layers,
      description: "Get sharp feedback and concrete suggestions to make your writing, code, or essay 10x better.",
      defaultPlaceholder: "e.g. Essay draft, Cold outreach email, Technical architecture proposal",
      templateMaker: (input) => `Here's something I've drafted on ${input.trim() || '[insert topic]'}: [paste your draft here]. Please provide specific suggestions to improve it, focusing on clarity, structure, and persuasiveness. Explain why each change makes it better.`,
      exampleTopic: "Product Launch Pitch"
    }
  ];

  const currentStrategy = strategies.find(s => s.id === selectedStrategyId) || strategies[0];
  const activePrompt = currentStrategy.templateMaker(topicInput);

  const handleCopy = async (strategy: AIStrategy) => {
    const textToCopy = strategy.templateMaker(topicInput);
    await navigator.clipboard.writeText(textToCopy);
    setCopiedId(strategy.id);
    addToast('Prompt Copied', `"${strategy.title}" copied to clipboard! Ready to paste into ChatGPT, Claude, or Gemini.`, 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRunChatGPT = (prompt: string) => {
    const url = `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    addToast('Opening ChatGPT', 'Prompt pre-loaded in ChatGPT new tab.', 'info');
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 sm:p-6 custom-scrollbar text-slate-800 dark:text-slate-100">
      {/* Header Infographic Banner */}
      <div className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 border border-emerald-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-[var(--accent-primary)] text-[var(--accent-text)]">
              Elevated Path & Moritz Kremb Framework
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              10 Prompt Warrior Strategies
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Use AI to Learn Anything Faster
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Deconstruct dense subjects, test your knowledge with active recall, simulate expert debates, and formulate mnemonic memory anchors.
          </p>
        </div>

        {/* Global Topic Input */}
        <div className="w-full md:w-80 shrink-0">
          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
            Your Subject or Concept to Master:
          </label>
          <div className="relative">
            <input
              type="text"
              value={topicInput}
              onChange={e => setTopicInput(e.target.value)}
              placeholder="e.g. Distributed Consensus"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#1A201B] border border-slate-200/90 dark:border-white/[0.08] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--accent-primary)] transition-colors shadow-2xs"
            />
            {topicInput && (
              <button
                type="button"
                onClick={() => setTopicInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1">
        {/* Left: 10 Strategy Buttons */}
        <div className="lg:col-span-5 space-y-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
            Select Learning Mode (10 Strategies):
          </span>
          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1 custom-scrollbar">
            {strategies.map(strat => {
              const Icon = strat.icon;
              const isSelected = selectedStrategyId === strat.id;
              return (
                <button
                  key={strat.id}
                  type="button"
                  onClick={() => setSelectedStrategyId(strat.id)}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/40 shadow-xs'
                      : 'bg-white dark:bg-[#161C17] border-slate-200/80 dark:border-white/[0.06] hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                    isSelected ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400'
                  }`}>
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold leading-tight ${
                        isSelected ? 'text-[var(--accent-ink)]' : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {strat.title}
                      </span>
                      <span className="text-[9.5px] font-mono font-medium px-1.5 py-0.2 rounded bg-slate-100 dark:bg-white/[0.04] text-slate-500 whitespace-nowrap">
                        {strat.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {strat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Prompt Preview & 1-Click Launchers */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-white dark:bg-[#161C17] border border-slate-200/80 dark:border-white/[0.08] p-5 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {currentStrategy.category}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {currentStrategy.title}
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 italic">
                {topicInput ? `Target: "${topicInput}"` : `Example: "${currentStrategy.exampleTopic}"`}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
              {currentStrategy.description}
            </p>

            {/* Live Prompt Box */}
            <div className="space-y-1.5 mb-5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Ready-to-Run Prompt:
                </label>
                <span className="text-[10.5px] text-slate-400">
                  {topicInput ? 'Subject Injected' : 'Default Template'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#111612] border border-slate-200/80 dark:border-white/[0.06] text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed select-all">
                {activePrompt}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(currentStrategy)}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {copiedId === currentStrategy.id ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedId === currentStrategy.id ? 'Copied!' : 'Copy Prompt'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleRunChatGPT(activePrompt)}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ExternalLink size={13} />
                <span>Run in ChatGPT</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextId = (selectedStrategyId % strategies.length) + 1;
                setSelectedStrategyId(nextId);
              }}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <span>Next Strategy</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
