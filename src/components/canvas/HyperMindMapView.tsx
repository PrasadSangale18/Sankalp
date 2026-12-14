import React, { useState, useRef, useMemo, useEffect, useCallback, lazy, Suspense } from 'react';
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
  List,
  X,
  FileText,
  Wand2,
  PanelRightOpen,
  PanelRightClose,
  FileDown,
  Download,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  ListOrdered,
  Columns,
  Search,
  ArrowLeft,
  ArrowRight,
  Brain,
  Flame,
  Workflow,
  CheckSquare,
  Briefcase,
  FlaskConical
} from 'lucide-react';
import { useStore } from '../../store';
import { PILLARS, type PillarId } from '../../theme/tokens';
import type { Item } from '../../types';
import { NotionSidePeekPanel } from './NotionSidePeekPanel';
import { NotionImporterModal } from './NotionImporterModal';
import { NotionShareModal } from './NotionShareModal';
import { NotionDatabaseTableView } from './NotionDatabaseTableView';
import { AIReasoningLabModal, AI_REASONING_MINDMAP_DATA } from './AIReasoningLabModal';
const ProcrastinationLabModal = lazy(() => import('./ProcrastinationLabModal').then(m => ({ default: m.ProcrastinationLabModal })));
import { SystemsThinkingLabModal, SYSTEMS_THINKING_MINDMAP_DATA } from './SystemsThinkingLabModal';
import {
  type MindMapNodeData,
  getNoteMindMap,
  saveNoteMindMap,
  createMindMapForNote,
  listAllNoteMindMapSummaries,
} from '../../utils/noteMindMapStore';

export type { MindMapNodeData };

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '').replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return `rgba(46, 125, 91, ${alpha})`;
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

// Target Notion / Second Brain Databases for ThoughtFlow Integration (Image 4)
export interface DatabaseTarget {
  id: string;
  name: string;
  pillar: PillarId;
  type: 'task' | 'note';
  tags: string[];
  icon: string;
}

export const NOTION_DATABASE_TARGETS: DatabaseTarget[] = [
  {
    id: 'db-videos',
    name: 'Videos & Content Plan',
    pillar: 'mental',
    type: 'task',
    tags: ['youtube', 'video', 'content'],
    icon: '🎬'
  },
  {
    id: 'db-website',
    name: 'Website Maintenance & Dev',
    pillar: 'mental',
    type: 'task',
    tags: ['engineering', 'maintenance', 'dev'],
    icon: '💻'
  },
  {
    id: 'db-articles',
    name: 'Articles & Second Brain',
    pillar: 'mental',
    type: 'note',
    tags: ['writing', 'notes', 'second-brain'],
    icon: '📚'
  },
  {
    id: 'db-tasks',
    name: 'Tasks & Projects',
    pillar: 'financial',
    type: 'task',
    tags: ['tasks', 'projects', 'action'],
    icon: '✅'
  }
];


export const PRODUCTIVITY_MAP_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-map-of-productivity',
  text: 'Productive Work',
  icon: 'workflow',
  pillar: 'mental',
  status: 'in-progress',
  color: '#2E7D5B',
  notes: '# The Map of Productivity\n\nProductive Work is the compound multiplier between **Efficiency** (how fast and cleanly you work) and **Effectiveness** (how high-yield and compounding your direction is).\n\n$\\text{Productive Work} = \\text{Efficiency} \\times \\text{Effectiveness}$',
  children: [
    {
      id: 'branch-efficiency',
      text: 'Efficiency (Time Worked × Speed)',
      icon: 'zap',
      pillar: 'physical',
      color: '#E11D48',
      arrowLabel: 'Execution Speed',
      status: 'in-progress',
      notes: '## Efficiency Engine\nDoing things right. Compressing execution cycles through biological discipline, friction-free systems, and AI leverage.',
      children: [
        {
          id: 'eff-time-worked',
          text: 'Time Worked',
          color: '#E11D48',
          status: 'in-progress',
          children: [
            {
              id: 'eff-discipline',
              text: 'Discipline & Focus',
              status: 'done',
              notes: 'Daily habit consistency, eliminating low-value distractions, single-tasking protocol.'
            },
            {
              id: 'eff-energy',
              text: 'Energy & Circadian Sharpness',
              status: 'in-progress',
              notes: 'Biological prime time scheduling (DEVOT framework), sleep hygiene, 40Hz binaural beats.'
            }
          ]
        },
        {
          id: 'eff-speed',
          text: 'Speed of Output',
          color: '#E11D48',
          status: 'in-progress',
          children: [
            {
              id: 'eff-systems',
              text: 'Systems & SOPs',
              status: 'done',
              notes: 'Clear operational checklists, zero-friction task intake, deterministic triage.'
            },
            {
              id: 'eff-skills',
              text: 'Skill Mastery',
              status: 'in-progress',
              notes: 'Deliberate practice, fluid muscle memory, rapid prototyping workflows.'
            },
            {
              id: 'eff-tools',
              text: 'Tools & AI Leverage',
              status: 'in-progress',
              notes: 'Using modern AI agents, automated atomizers, and battle-tested scaffolds.',
              children: [
                {
                  id: 'eff-tools-ai',
                  text: 'AI Accelerators',
                  status: 'done',
                  notes: 'Sankalp AI atomizer, prompt-wise decomposition, automated cognitive triage.'
                },
                {
                  id: 'eff-tools-templates',
                  text: 'Reusable Templates',
                  status: 'done',
                  notes: 'Pre-structured mind maps, Notion database schema templates, GTD pipelines.'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'branch-effectiveness',
      text: 'Effectiveness (Output ÷ Input ROI)',
      icon: 'target',
      pillar: 'financial',
      color: '#2563EB',
      arrowLabel: 'Strategic Yield',
      status: 'in-progress',
      notes: '## Effectiveness Compass\nDoing the right things. Selecting disproportionately high-leverage problems where 20% of effort compounds into 80% of systemic outcomes.',
      children: [
        {
          id: 'eff-opportunities',
          text: 'High-Leverage Opportunities',
          color: '#2563EB',
          status: 'in-progress',
          children: [
            {
              id: 'eff-pareto-8020',
              text: '80/20 Rule (Pareto Principle)',
              status: 'done',
              notes: 'Isolate the 20% vital needle-movers yielding 80% of breakthrough results. Ruthlessly prune the trivial 80%.'
            },
            {
              id: 'eff-asymmetry',
              text: 'Asymmetric Compounding',
              status: 'in-progress',
              notes: 'Invest in assets with uncapped upside: scalable software, evergreen documentation, and automated systems.'
            },
            {
              id: 'eff-distribution',
              text: 'Scalable Systems & Network Effects',
              status: 'in-progress',
              notes: 'Building architectures that serve 10x or 100x scale without linear operational drag.'
            }
          ]
        },
        {
          id: 'eff-feedback-loops',
          text: 'Tight Feedback Loops',
          color: '#2563EB',
          status: 'in-progress',
          children: [
            {
              id: 'eff-rapid-telemetry',
              text: 'Rapid Telemetry & Iteration',
              status: 'done',
              notes: 'Real-time 7-day velocity charts, friction defect logs, continuous calibration.'
            },
            {
              id: 'eff-mentorship',
              text: 'Mentorship & Model Validation',
              status: 'in-progress',
              notes: 'Reviewing against battle-tested models, peer retrospectives, removing blind spots.'
            },
            {
              id: 'eff-parkinsons-deadlines',
              text: "Parkinson's Law Timeboxing",
              status: 'done',
              notes: 'Artificially compressed deadlines (e.g. 2h vs 8h) forcing focus onto the essential critical path.'
            }
          ]
        }
      ]
    }
  ]
};


export const CHRIS_BAILEY_12_HACKS_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-chris-bailey-12-hacks',
  text: '12 Hacks for Extreme Productivity (Chris Bailey)',
  icon: 'zap',
  pillar: 'mental',
  status: 'in-progress',
  color: '#2E7D5B',
  notes: "# 12 Hacks for Extreme Productivity\n\n**Author:** Chris Bailey (*The Productivity Project* & *Hyperfocus*)\n\n### The Core Axiom:\n> \"You don't always have a productivity problem. Sometimes you have an **attention problem**.\\n> Too many meetings. Too many tasks. Too much switching.\\n> So instead of working harder, make your work easier to focus on.\"",
  children: [
    {
      id: 'cb-branch-attention-shields',
      text: '1. Attention Shields & Boundaries',
      icon: 'shield',
      pillar: 'mental',
      color: '#0EA5E9',
      arrowLabel: 'Protect Focus',
      status: 'in-progress',
      children: [
        {
          id: 'cb-fewer-meetings',
          text: '#1 Have Fewer Meetings',
          status: 'done',
          notes: 'Meetings quietly consume the time you need to actually work. Ask: "Does this really need a meeting?" Cancel the unnecessary ones. Keep the essential ones short and focused.'
        },
        {
          id: 'cb-be-selfish',
          text: '#3 Be Selfish Daily',
          status: 'done',
          notes: 'You don\'t need 8 hours of uninterrupted productivity. You need periods where nothing else gets your attention. Shut out the world, put distractions away, and work deeply on what matters most.'
        },
        {
          id: 'cb-say-no',
          text: '#7 Say "No Because..."',
          status: 'done',
          notes: 'Every yes takes your time, attention, and energy. If something doesn\'t align with your priorities, it\'s okay to decline. Protect your time before others spend it for you.'
        },
        {
          id: 'cb-digital-detox',
          text: '#8 Digital Detox',
          status: 'done',
          notes: 'Schedule regular periods away from digital screens. Go for a walk, get coffee, or chat without any devices. Reset mental clarity to attack the next block.'
        }
      ]
    },
    {
      id: 'cb-branch-urgency',
      text: '2. Urgency & Time Horizons',
      icon: 'clock',
      pillar: 'financial',
      color: '#E11D48',
      arrowLabel: 'Compress Time',
      status: 'in-progress',
      children: [
        {
          id: 'cb-mini-crisis',
          text: '#2 Create a Mini Crisis',
          status: 'done',
          notes: 'Give yourself unlimited time and work tends to expand. Instead: Set a deadline. Work inside that smaller window. A little pressure forces you to notice what actually matters. Less time. More focus.'
        },
        {
          id: 'cb-10min-meeting',
          text: '#7b Richard Branson\'s 10-Minute Meeting',
          status: 'done',
          notes: 'One topic. One decision. 10 minutes. Short meetings force clearer thinking, quicker decisions, and better preparation.'
        },
        {
          id: 'cb-time-blocking',
          text: '#9 Time Blocking',
          status: 'done',
          notes: 'Set aside dedicated chunks of time for specific activities. Plan your day in blocks and commit to each window.'
        }
      ]
    },
    {
      id: 'cb-branch-energy',
      text: '3. Energy & Biological State',
      icon: 'flame',
      pillar: 'physical',
      color: '#F59E0B',
      arrowLabel: 'Body & Neurochemistry',
      status: 'in-progress',
      children: [
        {
          id: 'cb-sweat',
          text: '#4 Start With Sweat',
          status: 'done',
          notes: 'Before demanding more from your brain, move your body. Morning exercise boosts energy, clarity, and momentum. Don\'t underestimate what changing your physical state does for your mental state.'
        },
        {
          id: 'cb-biological-scheduling',
          text: '#7c Biological Prime Time Scheduling',
          status: 'done',
          notes: '10 AM: Hardest Tasks (Peak energy), 12 PM: Creative Tasks, 2 PM: Admin Tasks, 4 PM: Meetings and Low-Cognition syncs.'
        }
      ]
    },
    {
      id: 'cb-branch-execution',
      text: '4. Execution Momentum & Antifragility',
      icon: 'target',
      pillar: 'mental',
      color: '#10B981',
      arrowLabel: 'Momentum',
      status: 'in-progress',
      children: [
        {
          id: 'cb-ditch-perfection',
          text: '#5 Ditch Perfectionism',
          status: 'done',
          notes: 'Perfectionism feels productive, but waiting until everything is perfect keeps you stuck. Aim for: Good enough -> Done -> Improve. Progress creates momentum.'
        },
        {
          id: 'cb-eat-frog',
          text: '#6 Eat That Frog',
          status: 'done',
          notes: 'Do the one task you really don\'t want to do first. Start with the hardest task. Once it\'s finished, everything else feels lighter.'
        },
        {
          id: 'cb-ivy-lee',
          text: '#8b Ivy Lee It (#1 to #6)',
          status: 'done',
          notes: 'Before tomorrow begins, write down 6 priorities. Execute strictly #1 -> #2 -> #3 -> #4 -> #5 -> #6 in order. Don\'t jump around. Move unfinished tasks to tomorrow.'
        },
        {
          id: 'cb-batch-conquer',
          text: '#9b Batch & Conquer',
          status: 'done',
          notes: 'Constant switching drains mental energy. Group similar tasks: Emails, Calls, Admin. Fewer switches mean more attention stays on the work.'
        },
        {
          id: 'cb-4-quarter',
          text: '#10 The 4-Quarter Comeback',
          status: 'done',
          notes: 'Bad morning? Don\'t throw away the entire day. Divide your day into 4 quarters. Missed one? Reset at the next. You don\'t need to wait for tomorrow to get back on track.'
        }
      ]
    }
  ]
};

export const WARREN_BUFFETT_5_RULES_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-warren-buffett-5-rules',
  text: 'Warren Buffett: 5 Golden Rules for Effective Productivity',
  icon: '⭐',
  pillar: 'financial',
  status: 'done',
  color: '#2E7D5B',
  notes: '# 5 Golden Rules for Effective Productivity\n\n**Author:** Warren Buffett (Investor & Entrepreneur)\n*Written by Elevated Path*\n\n### The Real Productivity Lesson:\n> "High productivity isn\'t about squeezing more tasks into your day. It\'s about making better decisions about where your limited attention goes."',
  children: [
    {
      id: 'wb-rule-1-5-25',
      text: '#1 The 5/25 Rule',
      icon: '🎯',
      pillar: 'mental',
      color: '#10B981',
      arrowLabel: 'Ruthless Focus',
      status: 'done',
      notes: 'Write down 25 goals you want to achieve. Choose your 5 most important ones. Focus on those 5. Everything else becomes a distraction until you\'ve made meaningful progress on your priorities.\n\n**Razor:** More goals ≠ more progress.',
      children: [
        {
          id: 'wb-1-brainstorm',
          text: '1. Write Down 25 Goals',
          status: 'done',
          notes: 'List every potential objective across career, business, and skill-building.'
        },
        {
          id: 'wb-1-top-5',
          text: '2. Select Top 5 Priorities',
          status: 'done',
          notes: 'Identify the top 5 highest-leverage goals that truly compound.'
        },
        {
          id: 'wb-1-avoid-list',
          text: '3. Avoid Other 20 at All Costs',
          status: 'done',
          notes: 'Secondary goals are your most dangerous distractions because they sound productive but dilute breakthrough progress.'
        }
      ]
    },
    {
      id: 'wb-rule-2-keep-it-small',
      text: '#2 Keep It Small',
      icon: '🔍',
      pillar: 'mental',
      color: '#3B82F6',
      arrowLabel: 'Radical Simplicity',
      status: 'done',
      notes: 'Complexity slows you down. Large systems can become: slow to think, resistant to change, hard to manage.\n\n**The Lesson:** Don\'t automatically make things bigger. Ask: "Can I make this simpler?" Less complexity can mean faster decisions and greater effectiveness.',
      children: [
        {
          id: 'wb-2-complexity-penalty',
          text: 'Large Systems Slow Down',
          status: 'done',
          notes: 'Bloated architectures lead to analysis paralysis and friction.'
        },
        {
          id: 'wb-2-make-it-simpler',
          text: 'Ask: "Can I make this simpler?"',
          status: 'done',
          notes: 'Constantly prune unnecessary steps, tools, and layers.'
        },
        {
          id: 'wb-2-speed-advantage',
          text: 'Speed & Agility Premium',
          status: 'done',
          notes: 'Small, modular systems decide and execute orders of magnitude faster.'
        }
      ]
    },
    {
      id: 'wb-rule-3-be-different',
      text: '#3 Be Different',
      icon: '🧭',
      pillar: 'relational',
      color: '#F59E0B',
      arrowLabel: 'Contrarian Edge',
      status: 'done',
      notes: 'Don\'t automatically copy what everyone else is doing. The obvious path is simply the crowded path.\n\n**Insight:** True alpha and asymmetric outcomes emerge from independent thinking, not following herd consensus.',
      children: [
        {
          id: 'wb-3-crowded-path',
          text: 'Avoid the Crowded Path',
          status: 'done',
          notes: 'If everyone is doing it the same way, the competitive advantage is zero.'
        },
        {
          id: 'wb-3-independent-conviction',
          text: 'Independent Conviction',
          status: 'done',
          notes: 'Think from first principles rather than social proof.'
        }
      ]
    },
    {
      id: 'wb-rule-4-never-suck-thumb',
      text: '#4 Never Suck Your Thumb',
      icon: '⚡',
      pillar: 'physical',
      color: '#EC4899',
      arrowLabel: 'Decisive Action',
      status: 'done',
      notes: 'Any unnecessary sitting and thinking is "thumb sucking".\n\n**Cadence:** Evaluate → Decide → Then act. End hesitation and overthinking. Movement generates empirical signal.',
      children: [
        {
          id: 'wb-4-evaluate-promptly',
          text: 'Evaluate Efficiently',
          status: 'done',
          notes: 'Gather core facts without waiting for impossible 100% certainty.'
        },
        {
          id: 'wb-4-make-the-call',
          text: 'Decide With Finality',
          status: 'done',
          notes: 'Make the decision cleanly and commit resources.'
        },
        {
          id: 'wb-4-bias-for-action',
          text: 'Then Act Immediately',
          status: 'done',
          notes: 'Inaction disguised as contemplation is pure procrastination.'
        }
      ]
    },
    {
      id: 'wb-rule-5-know-when-to-quit',
      text: '#5 Know When to Quit',
      icon: '🛑',
      pillar: 'spiritual',
      color: '#8B5CF6',
      arrowLabel: 'Protect Compounding',
      status: 'done',
      notes: 'Not every loss deserves another attempt. Repeating the same mistake makes the loss bigger.\n\n**The Strategy:** Quitting the wrong path protects future progress and preserves compounding energy.',
      children: [
        {
          id: 'wb-5-cut-losses',
          text: 'Stop Digging Holes',
          status: 'done',
          notes: 'Recognize sunk-cost fallacies early and terminate unviable experiments.'
        },
        {
          id: 'wb-5-protect-compounding',
          text: 'Protect Compounding Energy',
          status: 'done',
          notes: 'Reallocate capital and attention to paths with structural tailwinds.'
        }
      ]
    },
    {
      id: 'wb-core-lesson-attention',
      text: 'Summary: Real Productivity Lesson',
      icon: '✨',
      pillar: 'mental',
      color: '#065F46',
      arrowLabel: 'Attention as Rare Asset',
      status: 'done',
      notes: '"High productivity isn\'t about squeezing more tasks into your day. It\'s about making better decisions about where your limited attention goes."',
      children: [
        {
          id: 'wb-lesson-decision-quality',
          text: 'Better Decisions > More Hours',
          status: 'done',
          notes: 'Output is governed by the leverage of your decisions, not the quantity of calendar slots filled.'
        }
      ]
    }
  ]
};

export const FAMOUS_PEOPLE_7_TECHNIQUES_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-famous-people-7-techniques',
  text: 'Master Productivity: 7 Best Techniques (Famous Founders)',
  icon: '🚀',
  pillar: 'mental',
  status: 'done',
  color: '#2E7D5B',
  notes: '# 7 Best Productivity Techniques Shared by Famous People\n\n**Curated by:** Elevated Path\n**Featuring:** Steve Jobs, Warren Buffett, Benjamin Franklin, Bill Gates, Jeff Bezos, Bruce Lee, Richard Branson\n\n> "True productivity is not working harder, but architecting your focus around high-leverage principles that scale."',
  children: [
    {
      id: 'fp-1-buffett-5-25',
      text: '#1 Warren Buffett: The 5/25 Rule',
      icon: '🎯',
      pillar: 'mental',
      color: '#10B981',
      arrowLabel: 'Protect Attention',
      status: 'done',
      notes: 'Your brain has limited attention. Every goal competes for your mental resources, making progress slower. Focusing on fewer priorities reduces decision fatigue and allows deeper work on what matters most.\n\n**Apply It:**\n• List top 25 goals.\n• Circle the 5 that matter most.\n• Avoid the remaining 20 until the first 5 are complete.',
      children: [
        {
          id: 'fp-1-sub-list-25',
          text: 'List Top 25 Goals',
          status: 'done',
          notes: 'Externalize all ambitions across professional and personal vectors.'
        },
        {
          id: 'fp-1-sub-circle-5',
          text: 'Circle 5 Must-Wins',
          status: 'done',
          notes: 'Select the 5 compounding drivers that render everything else secondary.'
        },
        {
          id: 'fp-1-sub-avoid-20',
          text: 'Avoid 20 At All Costs',
          status: 'done',
          notes: 'Never touch items 6-25; they are seductive time-traps that dilute top performance.'
        }
      ]
    },
    {
      id: 'fp-2-franklin-two-questions',
      text: '#2 Benjamin Franklin: Two Questions Technique',
      icon: '❓',
      pillar: 'mental',
      color: '#F59E0B',
      arrowLabel: 'Daily Reflection',
      status: 'done',
      notes: 'Regular self-reflection improves self-awareness. Research shows people who review their actions learn faster because reflection helps the brain recognize mistakes, reinforce good decisions, and build better habits over time.\n\n**Ask Yourself:**\n• Morning: "What good shall I do today?"\n• Evening: "What good have I done today?"',
      children: [
        {
          id: 'fp-2-sub-morning',
          text: 'Morning: "What good shall I do today?"',
          status: 'done',
          notes: 'Sets proactive intentional direction before reactive firefighting starts.'
        },
        {
          id: 'fp-2-sub-evening',
          text: 'Evening: "What good have I done today?"',
          status: 'done',
          notes: 'Honest audit of compounding habits, errors caught, and progress locked in.'
        }
      ]
    },
    {
      id: 'fp-3-jobs-keep-it-simple',
      text: '#3 Steve Jobs: Keep It Simple Rule',
      icon: '🔍',
      pillar: 'mental',
      color: '#3B82F6',
      arrowLabel: 'Subtractive Design',
      status: 'done',
      notes: 'Complexity increases cognitive load, forcing your brain to process unnecessary information. Simplicity removes distractions, making decisions faster and execution easier. The best systems aren\'t those with the most features - they\'re the easiest to use.\n\n**Ask Yourself:**\n"What can I remove instead of adding more?"',
      children: [
        {
          id: 'fp-3-sub-cognitive-load',
          text: 'Cut Cognitive Overload',
          status: 'done',
          notes: 'Excessive options and intricate systems paralyze executive action.'
        },
        {
          id: 'fp-3-sub-what-to-remove',
          text: 'Ask: "What can I remove?"',
          status: 'done',
          notes: 'Ruthlessly strip out redundant meetings, tasks, and code dependencies.'
        }
      ]
    },
    {
      id: 'fp-4-gates-four-buckets',
      text: '#4 Bill Gates: The Four Buckets Rule',
      icon: '🪣',
      pillar: 'mental',
      color: '#EC4899',
      arrowLabel: 'Attention Residue Guard',
      status: 'done',
      notes: 'Constantly switching between unrelated tasks drains focus. Psychologists call this attention residue, part of your mind stays stuck on the previous task. Grouping similar work helps your brain stay focused longer and perform better.\n\n**Apply It:**\nDivide your day into four dedicated blocks, with each block focused on one type of work.',
      children: [
        {
          id: 'fp-4-sub-residue',
          text: 'Zero Attention Residue',
          status: 'done',
          notes: 'Context switches incur a 23-minute mental penalty; keep like with like.'
        },
        {
          id: 'fp-4-sub-dedicated-blocks',
          text: '4 Dedicated Daily Buckets',
          status: 'done',
          notes: 'Bucket 1 Deep Work, Bucket 2 Meetings, Bucket 3 Comms, Bucket 4 Strategy.'
        }
      ]
    },
    {
      id: 'fp-5-bezos-two-pizza',
      text: '#5 Jeff Bezos: The Two-Pizza Rule',
      icon: '🍕',
      pillar: 'relational',
      color: '#EF4444',
      arrowLabel: 'Lean Coordination',
      status: 'done',
      notes: 'As teams grow larger, communication becomes more complicated. More people create more conversations, slower decisions, and less accountability. Smaller teams move faster because everyone stays involved and information flows more efficiently.\n\n**Rule:**\nIf two pizzas can\'t feed the team, it\'s probably too big. (Optimal: 5-8 people)',
      children: [
        {
          id: 'fp-5-sub-size',
          text: 'Optimal 5-8 Person Units',
          status: 'done',
          notes: 'High cohesion, instant peer alignment, and zero bureaucratic bloat.'
        },
        {
          id: 'fp-5-sub-velocity',
          text: 'High Execution Velocity',
          status: 'done',
          notes: 'Decentralized autonomous cells decide and ship without consensus dragging.'
        }
      ]
    },
    {
      id: 'fp-6-lee-10000-attempts',
      text: '#6 Bruce Lee: The 10,000 Attempts Rule',
      icon: '🥋',
      pillar: 'physical',
      color: '#8B5CF6',
      arrowLabel: 'Deliberate Practice',
      status: 'done',
      notes: 'Mastery doesn\'t come from talent alone. It comes from deliberate practice repeating a skill, receiving feedback, correcting mistakes, and improving each attempt. Every repetition teaches your brain what to keep and what to change.\n\n**Remember:**\nDon\'t fear failure. Fear not practicing enough.',
      children: [
        {
          id: 'fp-6-sub-reps',
          text: 'Deliberate Repetition',
          status: 'done',
          notes: 'Repetition with active feedback loops shapes automatic neural mastery.'
        },
        {
          id: 'fp-6-sub-fear',
          text: 'Fear Not Practicing Enough',
          status: 'done',
          notes: 'Mistakes are feedback; inaction is failure.'
        }
      ]
    },
    {
      id: 'fp-7-branson-10-min-meeting',
      text: '#7 Richard Branson: The 10-Minute Meeting Rule',
      icon: '⏱️',
      pillar: 'financial',
      color: '#065F46',
      arrowLabel: 'Parkinson Enforcement',
      status: 'done',
      notes: 'Meetings often become longer simply because more time is available. This reflects Parkinson\'s Law: work expands to fill the time allotted. Short meetings force clearer thinking, quicker decisions, and better preparation.\n\n**Rule:**\n• One topic.\n• One decision.\n• 10 minutes.',
      children: [
        {
          id: 'fp-7-sub-parkinson',
          text: 'Parkinson\'s Law Defense',
          status: 'done',
          notes: 'Tight artificial constraints compress rambling into dense clarity.'
        },
        {
          id: 'fp-7-sub-one-topic-one-decision',
          text: '1 Topic • 1 Decision • 10 Mins',
          status: 'done',
          notes: 'Enter with clear context; leave with committed ownership.'
        }
      ]
    }
  ]
};

export const TOP_PERFORMERS_10_FRAMEWORKS_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-top-performers-10-frameworks',
  text: '10 Frameworks Used for Time Management (Top Performers)',
  icon: '⏳',
  pillar: 'mental',
  status: 'done',
  color: '#2E7D5B',
  notes: '# 10 Frameworks Used for Time Management (by Top Performers)\n\n**Curated by:** Elevated Path\n**Cover:** Steve Jobs\n\n> "Time management is not about filling every second with frantic action. It is about protecting your cognitive prime, setting boundary horizons, and eliminating friction."',
  children: [
    {
      id: 'tm-1-eisenhower',
      text: '#1 The Eisenhower Matrix',
      icon: '🔲',
      pillar: 'mental',
      color: '#EF4444',
      status: 'done',
      notes: 'Categorize tasks into four boxes: Do It Now (Urgent + Important), Schedule It (Important, Not Urgent), Delegate It (Urgent, Not Important), Eliminate It (Not Urgent, Not Important).'
    },
    {
      id: 'tm-2-batching',
      text: '#2 Task Batching',
      icon: '📦',
      pillar: 'mental',
      color: '#3B82F6',
      status: 'done',
      notes: 'Work expands to fill time given. Set tight deadlines. Group into: Batch One (Admin), Batch Two (Sales Calls), Batch Three (Face-to-Face Meetings), Batch Four (Product Development).'
    },
    {
      id: 'tm-3-seinfeld',
      text: '#3 The Seinfeld Strategy',
      icon: '🗓️',
      pillar: 'habit',
      color: '#10B981',
      status: 'done',
      notes: 'Manage time by turning goals into daily measurable habits. Keep up the daily streak for as long as you can and never take 2 days off. One day is okay, two days are not.'
    },
    {
      id: 'tm-4-pomodoro',
      text: '#4 The Pomodoro Technique',
      icon: '🍅',
      pillar: 'mental',
      color: '#F59E0B',
      status: 'done',
      notes: 'Work in 25-minute sprints, then take a 5-minute rest without screens. Pair this with task batching to power through your to-do list with uninterrupted cadence.'
    },
    {
      id: 'tm-5-333-method',
      text: '#5 The 3/3/3 Method',
      icon: '🎯',
      pillar: 'mental',
      color: '#8B5CF6',
      status: 'done',
      notes: 'Oliver Burkeman (Four Thousand Weeks): Spend 3 hours on your most important thing, complete 3 shorter tasks you\'ve been avoiding, and work on 3 maintenance activities to keep life in order.'
    },
    {
      id: 'tm-6-2-minute-rule',
      text: '#6 The 2-Minute Rule',
      icon: '⚡',
      pillar: 'mental',
      color: '#EC4899',
      status: 'done',
      notes: 'If a task can be completed in 2 minutes, do it now. Beating procrastination doesn\'t come from big wins; it comes from small regular wins that build momentum and clear mental clutter.'
    },
    {
      id: 'tm-7-biological-scheduling',
      text: '#7 Biological Scheduling',
      icon: '⏰',
      pillar: 'physical',
      color: '#065F46',
      status: 'done',
      notes: 'Identify peak productivity hours based on your natural energy cycles: 10 AM Hardest Tasks (Peak Focus), 12 PM Creative Tasks, 2 PM Admin Tasks, 4 PM Meetings.'
    },
    {
      id: 'tm-8-digital-detox',
      text: '#8 Digital Detox',
      icon: '🧘',
      pillar: 'spiritual',
      color: '#14B8A6',
      status: 'done',
      notes: 'Schedule regular periods of time away from digital devices a few times per day (walk, coffee, chat without screens) to restore superior mental clarity before attacking the next work block.'
    },
    {
      id: 'tm-9-time-blocking',
      text: '#9 Time Blocking',
      icon: '🧱',
      pillar: 'mental',
      color: '#6366F1',
      status: 'done',
      notes: 'Set aside certain chunks of time on your calendar to focus on a specific task or activity, and commit to it (e.g. 9 AM–11 AM first draft). Protect boundaries.'
    },
    {
      id: 'tm-10-888-rule',
      text: '#10 The 8/8/8 Rule',
      icon: '🧭',
      pillar: 'mental',
      color: '#D97706',
      status: 'done',
      notes: 'When choosing tasks to spend time on, ask yourself how you will feel in: 8 Minutes, 8 Months, and 8 Years. This long-horizon razor filters trivial fires from true compounding investments.'
    }
  ]
};

export const ELEVATED_PATH_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-elevated-path',
  text: 'Elevated Path: Neuroscience & Mastery',
  icon: 'brain',
  pillar: 'mental',
  color: '#2E7D5B',
  status: 'in-progress',
  notes: '# Elevated Path: Neuroscience, Habits & Rapid Mastery\n\nCurated behavioral psychology, brain energy economics, and high-velocity frameworks from Elevated Path (elev8tedpath).\n\nKey Tenet: **"When you work with the nervous system instead of against it, behavior change becomes sustainable and performance improves naturally."**',
  children: [
    {
      id: 'ep-neuroscience-habits',
      text: '1. Neuroscience of Habits (Dr. Andrew Huberman)',
      icon: 'flame',
      pillar: 'physical',
      color: '#10B981',
      arrowLabel: 'Calorie Conservation',
      notes: '## Dr. Andrew Huberman: How to Build Habits Using Neuroscience\n\n- **Habits are not built in 21 days**: They are automated brain shortcuts, not continuous willpower decisions.\n- **Brain Energy Economics**: The brain accounts for only **1.9% of total body mass**, yet consumes **21% of resting metabolic energy** (Kidney: 8%, Heart: 8.9%, Skeletal Muscle: 21.2%, Adipose: 5.4%, Liver: 17.6%, Other: 17.9%).\n- **Calorie Conservation Drive**: Learning new behaviors is metabolically expensive. When repeated in the same context, the nervous system automates them to make them *cheaper and faster to run*.\n- **Forest Trail Metaphor**: Repetition carves a clear path. Eventually, the cue activates the circuit before you consciously decide.',
      children: [
        {
          id: 'ep-neurological-loop',
          text: 'The 4-Stage Neurological Loop',
          notes: '1. **Cue (Trigger)**: Sensory context that kicks brain into auto mode.\n2. **Craving (Stimulation)**: Anticipation of neurochemical reward.\n3. **Routine (Action/Movement)**: The physical or cognitive execution.\n4. **Reward (Outcome)**: Reinforces neural pathways for future repetition.'
        },
        {
          id: 'ep-why-habits-fail',
          text: 'Why Habit Plans Fail (All-or-Nothing Trap)',
          notes: 'Big, rigid habit goals spike perceived threat in the amygdala. When energy drops, the nervous system defaults to familiar comfort patterns. Solution: Lower the threat level and make the habit impossible to fail.'
        },
        {
          id: 'ep-smarter-neural-design',
          text: 'Smarter Neural Design Protocol',
          notes: '1. **Control the Cue**: Anchor trigger to existing physical environment.\n2. **Reduce Friction**: Remove starting obstacles in advance.\n3. **Lower Threat Level**: Start with trivial micro-actions.'
        }
      ]
    },
    {
      id: 'ep-elastic-habits',
      text: '2. Elastic Habits: Mini • Plus • Elite (Stephen Guise)',
      icon: 'sliders',
      pillar: 'mental',
      color: '#F59E0B',
      arrowLabel: '3-Level System',
      notes: '## The 3-Level Elastic Habit System (Stephen Guise)\n\nNever break the chain due to fatigue. Win the day by participating at any level:\n\n- **🟢 Mini**: Low-energy baseline (e.g. 20 push-ups, 2 pages read, 2 min stretching). *Impossible to fail.*\n- **🔵 Plus**: Moderate standard target (e.g. 20-min workout, 1 full chapter). *Consistent wiring.*\n- **🟣 Elite**: High-energy peak (e.g. 60-min training session, 1 entire module). *Stretch growth.*\n\n*Core Axiom: "Consistency wires the brain. Intensity is optional."*',
      children: [
        {
          id: 'ep-elastic-rule',
          text: 'The Single Rule: Win by Participating',
          notes: 'On low-energy or high-stress days, celebrate hitting the Mini. On peak flow days, push to Elite. You maintain 100% streak continuity either way.'
        },
        {
          id: 'ep-elastic-examples',
          text: 'Multi-Pillar Elastic Examples',
          notes: '- **Fitness**: Mini (20 push-ups) → Plus (20m workout) → Elite (60m session)\n- **Reading**: Mini (2 pages) → Plus (1 chapter) → Elite (50 pages + notes)\n- **Coding**: Mini (1 commit/fix) → Plus (1 feature branch) → Elite (full sprint ship)'
        }
      ]
    },
    {
      id: 'ep-5min-breakers',
      text: '3. Beat Procrastination in <5 Minutes',
      icon: 'zap',
      pillar: 'mental',
      color: '#0EA5E9',
      arrowLabel: 'Limbic Override',
      notes: '## 5 Rapid Anti-Procrastination Breakers (Elevated Path)\n\nWhen tasks feel overwhelming, willpower fails. These 5 rapid psychological tools bypass the amygdala starting barrier.',
      children: [
        {
          id: 'ep-to-start-list',
          text: '#1 The "To-Start" List',
          notes: 'Replace daunting to-do outcomes with their simplest 60-second physical start:\n- *Write article* → **Write first sentence**\n- *Go for run* → **Put on running shoes**\n- *Record video* → **Set up camera**\n- *Clean apartment* → **Clean kitchen table**'
        },
        {
          id: 'ep-temptation-bundling',
          text: '#2 Temptation Bundling (Dr. Katy Milkman)',
          notes: 'Pair what you HAVE to do with what you WANT to do:\n- Walk on treadmill while watching favorite Netflix show\n- Fold laundry while listening to gripping investigative podcast\n- Rule: The indulgence is strictly prohibited outside the task.'
        },
        {
          id: 'ep-5min-rule',
          text: '#3 The 5-Minute Rule',
          notes: 'Starting is the hardest part. Set a timer for 5 minutes. Work on the avoided task. After 5 minutes, you can stop if you want. **95% of the time, you will want to keep going now that you have started.**'
        },
        {
          id: 'ep-do-nothing-rule',
          text: '#4 The "Do Nothing" Principle (Raymond Chandler)',
          notes: 'Give yourself 2 options: 1. Do the task, or 2. Do NOTHING (literally sit in silence).\nWhen secondary stimulation (phone, snacks, browsing) is stripped away, healthy boredom makes the task look appealing.'
        },
        {
          id: 'ep-add-accountability',
          text: '#5 Add Accountability',
          notes: 'Tell a friend: *"Hey! I am starting [Task] now. Can you text me in 60 minutes to make sure I made progress?"* Social commitment closes the intention-action gap.'
        }
      ]
    },
    {
      id: 'ep-feynman-technique',
      text: '4. Feynman Technique: Learn Anything Faster',
      icon: 'book',
      pillar: 'mental',
      color: '#8B5CF6',
      arrowLabel: '4-Step Mastery',
      notes: '## Richard Feynman 4-Step Accelerated Learning Engine\n\nTrue understanding comes from breaking ideas down into their simplest form—no jargon, no fluff.\n\n"Keep it simple, make it stick."',
      children: [
        {
          id: 'ep-feynman-step1',
          text: 'Step 1: Choose Concept & Brain Dump',
          notes: 'Write the chosen topic at the top of a blank page. Quickly brain dump everything you currently know without self-censorship.'
        },
        {
          id: 'ep-feynman-step2',
          text: 'Step 2: Teach It Simply (To a 10-Year-Old Child)',
          notes: 'Write an explanation in plain, everyday language. Any time you stumble or resort to complex technical jargon, you have spotted a gap in your own understanding.'
        },
        {
          id: 'ep-feynman-step3',
          text: 'Step 3: Fill in Gaps & Review Source Material',
          notes: 'Return directly to books, papers, or documentation. Study the unclear parts until mastered, then rewrite them in simple terms.'
        },
        {
          id: 'ep-feynman-step4',
          text: 'Step 4: Test & Archive Without Notes',
          notes: 'Explain the concept smoothly out loud or on paper without looking at notes. Formulate vivid analogies. Archive the crystallized insight in your Second Brain.'
        }
      ]
    },
    {
      id: 'ep-5x5-rule',
      text: '5. The 5x5 Rule: Perspective & Emotional Control',
      icon: 'compass',
      pillar: 'spiritual',
      color: '#14B8A6',
      arrowLabel: 'Perspective Razor',
      notes: "## #7 The 5x5 Rule (Elevated Path Master Series)\n\n\"Will this matter in 5 years? If no, don't spend more than 5 minutes being upset about it.\"\n\nConserves prefrontal energy from customer friction, minor bugs, and everyday setbacks.",
      children: [
        {
          id: 'ep-5x5-matrix',
          text: 'The 5x5 Situation Matrix',
          notes: '- Stressed over a client email? → *Will it matter in 5 years? No → Move on.*\n- Frustrated by minor teammate friction? → *Will it matter in 5 years? No → Move on.*\n- Tough short-term business setback? → *Will it matter in 5 years? No → Adapt & move on.*'
        },
        {
          id: 'ep-5x5-steps',
          text: '5-Step Execution Protocol',
          notes: "1. **Pause** before reacting\n2. **Ask** the 5x5 question\n3. **Act**, don't overthink\n4. **Reframe** instantly\n5. **Repeat** daily"
        }
      ]
    },
    {
      id: 'ep-12-time-wasters',
      text: '6. 12 Time Wasters Clock (Véronique Barrot)',
      icon: 'workflow',
      pillar: 'relational',
      color: '#F43F5E',
      arrowLabel: '12 Traps',
      notes: '## 12 Time Wasters Clock (Véronique Barrot - Linked & Lift)\n\nDiagnose and eliminate recurring behavioral leaks that masquerade as lack of time.',
      children: [
        { id: 'ep-tw-1', text: '1. Being a Perfectionist', notes: 'Perfection is an illusion that hinders progress & creativity.' },
        { id: 'ep-tw-2', text: '2. Lack of Priorities', notes: 'Without clear priorities, everything seems important.' },
        { id: 'ep-tw-3', text: '3. Waiting for Inspiration', notes: 'Inspiration is cultivated through action.' },
        { id: 'ep-tw-4', text: '4. Doing Everything Yourself', notes: 'Delegation is not a sign of weakness but of smart leadership.' },
        { id: 'ep-tw-5', text: '5. Worrying About Opinions', notes: 'Instead focus on what is good for you.' },
        { id: 'ep-tw-6', text: '6. Not Living Your Life', notes: 'Every moment in others\' shadow is time lost.' },
        { id: 'ep-tw-7', text: '7. Fearing Failure', notes: 'Failure is a stepping stone towards success.' },
        { id: 'ep-tw-8', text: '8. Complaining', notes: 'It drains energy and solves nothing. Action does.' },
        { id: 'ep-tw-9', text: '9. Having Unfinished Tasks', notes: 'Each unfinished task clutters your focus.' },
        { id: 'ep-tw-10', text: '10. Trying to Please Everybody', notes: 'It\'s an impossible task that diverts you from your true path.' },
        { id: 'ep-tw-11', text: '11. Comparing Yourself to Others', notes: 'Your journey is unique. Honour it.' },
        { id: 'ep-tw-12', text: '12. Repeating the Same Mistakes', notes: 'Repeating the same mistakes keeps you in place.' }
      ]
    }
  ]
};

// ==========================================
// INSTAGRAM ALBUM — 7 PILLARS LIFE MINDMAP (Image 1 Xiaomi HyperOS Reference)
// ==========================================
export const INSTAGRAM_ALBUM_7_PILLARS_MINDMAP_DATA: MindMapNodeData = {
  id: 'root-instagram-album-life',
  text: 'Instagram Album',
  color: '#F59E0B',
  icon: 'target',
  pillar: 'physical',
  status: 'in-progress',
  notes: '# Instagram Album — 7 Pillars Life Mindmap\n\nAuthentic Xiaomi HyperOS mindmap mapping the Physical, Mental, Financial, and Social life operating system with curved spline connectors.',
  children: [
    {
      id: 'ia-physical',
      text: 'Physical',
      color: '#F59E0B',
      pillar: 'physical',
      children: [
        {
          id: 'ia-athletic',
          text: 'Athletic',
          children: [
            { id: 'ia-ath-adv', text: 'Advice', notes: 'Progressive overload, workout splits, active recovery.' },
            { id: 'ia-ath-skills', text: 'Skills & advice', notes: 'Movement mechanics, speed pacing, cardiovascular stamina.' },
            { id: 'ia-ath-ted', text: 'ted advice', notes: 'Biometric optimization, cold therapy, sleep hygiene.' }
          ]
        },
        {
          id: 'ia-lookmaxxing',
          text: 'Lookmaxxing · celebrate · handsome (Face · Skin · Hair)',
          notes: 'Facial symmetry exercises, skin cleansing & hydration, precision hair styling, executive posture.'
        },
        {
          id: 'ia-food',
          text: 'Food',
          notes: 'Clean whole-food protein (eggs, dal, paneer), zero seed oils, 2.5L+ hydration, essential electrolytes.'
        },
        {
          id: 'ia-sport',
          text: 'Sport',
          children: [
            { id: 'ia-sport-goal', text: 'Sport Goal & General', notes: 'Athletic agility, high-pressure decision making, tactical IQ.' },
            { id: 'ia-chess', text: 'Chess', notes: 'Positional evaluation, tactical calculation, rapid blitz sharpness.' },
            { id: 'ia-cricket', text: 'Cricket', notes: 'Hand-eye coordination, batting technique, endurance.' },
            { id: 'ia-football', text: 'Football', notes: 'Explosive sprints, pitch awareness, team coordination.' }
          ]
        }
      ]
    },
    {
      id: 'ia-mental',
      text: 'Mental',
      color: '#F59E0B',
      pillar: 'mental',
      isCollapsed: true,
      children: [
        { id: 'ia-ment-1', text: 'Focus & Deep Work Protocol (40Hz binaural sprints)' },
        { id: 'ia-ment-2', text: 'Dopamine Regulation & Digital Fasting' },
        { id: 'ia-ment-3', text: 'DSA Problem Solving (LeetCode & C++ Algorithmic Thinking)' },
        { id: 'ia-ment-4', text: 'Academics & Core Engineering Curriculum' },
        { id: 'ia-ment-5', text: 'Second Brain Markdown Wiki & Mind Mapping' },
        { id: 'ia-ment-6', text: 'First Principles & Systems Thinking' },
        { id: 'ia-ment-7', text: 'Stoicism & Emotional Equanimity' },
        { id: 'ia-ment-8', text: 'Memory Retention & Active Recall' },
        { id: 'ia-ment-9', text: 'Critical Decision Logic (Eisenhower & RICE)' },
        { id: 'ia-ment-10', text: 'Daily Reading & Book Roadmap' },
        { id: 'ia-ment-11', text: 'Nightly Reflection & Evening Chronicle' },
        { id: 'ia-ment-12', text: 'Cognitive Energy & Circadian Alignment' }
      ]
    },
    {
      id: 'ia-financial',
      text: 'Financial',
      color: '#F59E0B',
      pillar: 'financial',
      isCollapsed: true,
      children: [
        { id: 'ia-fin-1', text: 'HFT & Quantitative Finance Preparation' },
        { id: 'ia-fin-2', text: 'Algo Trading Python (Backtrader & Zipline)' },
        { id: 'ia-fin-3', text: 'TradingView Pine Script Custom Indicators' },
        { id: 'ia-fin-4', text: 'IITM Degree (Statistics → Python → ML)' },
        { id: 'ia-fin-5', text: 'High-Leverage Production Software Development' },
        { id: 'ia-fin-6', text: 'Long-Term Compounding Asset Allocation' },
        { id: 'ia-fin-7', text: 'GSoC Open-Source Contribution' },
        { id: 'ia-fin-8', text: 'Passive Income & Financial Runway ($ make money while sleeping)' }
      ]
    },
    {
      id: 'ia-social',
      text: 'Social',
      color: '#F59E0B',
      pillar: 'relational',
      children: [
        {
          id: 'ia-soc-goal',
          text: 'Goal',
          children: [
            { id: 'ia-soc-comm', text: 'Communication', notes: 'Clear diction, attentive active listening, charisma.' },
            { id: 'ia-soc-adv', text: 'Advice', notes: 'High-value counsel from experienced mentors.' },
            { id: 'ia-soc-g', text: 'Goal', notes: 'Long-term compounding alliances and genuine respect.' }
          ]
        },
        {
          id: 'ia-soc-family',
          text: 'Family',
          children: [
            { id: 'ia-fam-marriage', text: '- Marriage · Wedding · Partner Goal', notes: 'Shared core values, unwavering integrity, long-term life partnership.' }
          ]
        },
        {
          id: 'ia-soc-girl',
          text: 'Girl',
          children: [
            { id: 'ia-girl-goal', text: 'Goal', notes: 'Emotional maturity, high standards, genuine connection.' },
            { id: 'ia-girl-impress', text: 'How to impress', notes: 'Authentic confidence, spotless grooming, intellectual depth, unwavering character.' }
          ]
        },
        {
          id: 'ia-soc-clothes',
          text: 'Clothes & color p',
          notes: 'Color theory, tailored silhouettes, minimalist capsule wardrobe.'
        },
        {
          id: 'ia-soc-geo',
          text: 'Geo · History · Politics',
          notes: 'Global macro history, geopolitical shifts, political economics.'
        },
        {
          id: 'ia-soc-content',
          text: 'Content Creation',
          notes: 'Sharing deep engineering principles and verifiable life frameworks.'
        },
        {
          id: 'ia-soc-brand',
          text: 'Personal Brand',
          notes: 'Sovereign public reputation, GitHub authority, verified life systems.'
        }
      ]
    }
  ]
};

// Preset Templates
const TEMPLATES: Record<string, { name: string; description: string; data: MindMapNodeData }> = {
  'instagram-album-life': {
    name: 'Instagram Album: 7 Pillars of Life (Xiaomi HyperOS)',
    description: 'Authentic Xiaomi Mindmap with Physical, Mental (12), Financial (8), and Social curved spline branches',
    data: INSTAGRAM_ALBUM_7_PILLARS_MINDMAP_DATA
  },
  'sankalp-life-os': {
    name: 'Sankalp: 5 Life Pillars Architecture',
    description: 'Comprehensive Life Operating System mapping Physical, Mental, Financial, Relational & Spiritual dimensions',
    data: {
      id: 'root-sankalp-life-os',
      text: 'Sankalp Life OS',
      icon: 'target',
      pillar: 'mental',
      status: 'in-progress',
      notes: '# Sankalp Life Operating System\n\nUnified blueprint aligning personal vitality, second brain knowledge, business trajectory, and deep inner peace.',
      children: [
        {
          id: 'pillar-phys',
          text: '1. Physical (Vitality & Energy)',
          pillar: 'physical',
          children: [
            { id: 'phys-1', text: 'Circadian Sleep Hygiene (7.5-8h consistent wake time)' },
            { id: 'phys-2', text: 'Daily Movement & Resistance Training' },
            { id: 'phys-3', text: 'Whole Food Fueling & Hydration' }
          ]
        },
        {
          id: 'pillar-ment',
          text: '2. Mental (Second Brain & Mastery)',
          pillar: 'mental',
          children: [
            { id: 'ment-1', text: 'Second Brain (PARA Organization)' },
            { id: 'ment-2', text: '40Hz Deep Work Flow Sprints' },
            { id: 'ment-3', text: 'Accelerated Learning & Feynman Synthesis' }
          ]
        },
        {
          id: 'pillar-fin',
          text: '3. Financial (Business & Capital)',
          pillar: 'financial',
          children: [
            { id: 'fin-1', text: 'Core Product Architecture & Execution' },
            { id: 'fin-2', text: 'Revenue Engine & Customer Value' },
            { id: 'fin-3', text: 'Long-Term Compounding Investments' }
          ]
        },
        {
          id: 'pillar-rel',
          text: '4. Relational (People & Impact)',
          pillar: 'relational',
          children: [
            { id: 'rel-1', text: 'Family & Intimate Circle' },
            { id: 'rel-2', text: 'Peer Collaborators & Mentors' },
            { id: 'rel-3', text: 'Community Value Contribution' }
          ]
        },
        {
          id: 'pillar-spi',
          text: '5. Spiritual (Philosophy & Peace)',
          pillar: 'spiritual',
          children: [
            { id: 'spi-1', text: 'Daily Evening Chronicle & Win Logging' },
            { id: 'spi-2', text: 'Digital Detox & Prefrontal Micro-Resets' },
            { id: 'spi-3', text: 'The 5x5 Perspective Filter' }
          ]
        }
      ]
    }
  },
  'second-brain-para': {
    name: 'Second Brain: PARA Knowledge Architecture',
    description: 'Tiago Forte PARA method: Projects, Areas, Resources, and Archives with actionable links',
    data: {
      id: 'root-para',
      text: 'Second Brain (PARA)',
      icon: 'book',
      pillar: 'mental',
      notes: '# Second Brain (PARA Framework)\n\nOrganize digital information based on actionability rather than rigid classification.',
      children: [
        {
          id: 'para-p',
          text: 'Projects (Active Deadlines)',
          children: [
            { id: 'p-1', text: 'Sankalp Life OS Production Release' },
            { id: 'p-2', text: 'Portfolio Website Modernization' }
          ]
        },
        {
          id: 'para-a',
          text: 'Areas (Ongoing Standards)',
          children: [
            { id: 'a-1', text: 'Health & Physical Fitness' },
            { id: 'a-2', text: 'Software Engineering Mastery' },
            { id: 'a-3', text: 'Personal Finances & Runway' }
          ]
        },
        {
          id: 'para-r',
          text: 'Resources (Topics of Interest)',
          children: [
            { id: 'r-1', text: 'Cognitive Science & Habit Loops' },
            { id: 'r-2', text: 'Distributed Systems Architecture' },
            { id: 'r-3', text: 'UI/UX Design Systems' }
          ]
        },
        {
          id: 'para-arc',
          text: 'Archives (Completed & Inactive)',
          children: [
            { id: 'arc-1', text: 'Past University Semesters' },
            { id: 'arc-2', text: 'Completed Client Deliverables' }
          ]
        }
      ]
    }
  },
  'elevated-path-mastery': {
    name: 'Elevated Path: Neuroscience, Habits & 5-Min Breakers',
    description: 'Dr. Huberman Brain Energy, Elastic Habits (Mini/Plus/Elite), 5-Min Breakers, 4-Step Feynman & 12 Time Wasters',
    data: ELEVATED_PATH_MINDMAP_DATA
  },
  'famous-people-7-techniques': {
    name: 'Master Productivity: 7 Best Techniques (Famous Founders)',
    description: 'Steve Jobs, Warren Buffett, Benjamin Franklin, Bill Gates, Jeff Bezos, Bruce Lee & Richard Branson',
    data: FAMOUS_PEOPLE_7_TECHNIQUES_MINDMAP_DATA
  },

  'top-performers-10-frameworks': {
    name: '10 Frameworks Used for Time Management (Top Performers)',
    description: 'Eisenhower, Batching, Seinfeld, Pomodoro, 3/3/3, 2-Minute Rule, Biological Scheduling & 8/8/8 Rule',
    data: TOP_PERFORMERS_10_FRAMEWORKS_MINDMAP_DATA
  },

  'warren-buffett-5-rules': {
    name: 'Warren Buffett: 5 Golden Rules for Effective Productivity',
    description: 'The 5/25 Rule, Keep It Small, Be Different, Never Suck Your Thumb, and Know When to Quit',
    data: WARREN_BUFFETT_5_RULES_MINDMAP_DATA
  },

  'chris-bailey-12-hacks': {
    name: 'Chris Bailey: 12 Hacks for Extreme Productivity',
    description: 'The Attention Engine: Overcome meetings, task switching, and procrastination with 12 battle-tested rules',
    data: CHRIS_BAILEY_12_HACKS_MINDMAP_DATA
  },

  'map-of-productivity': {
    name: 'The Map of Productivity (Efficiency × Effectiveness)',
    description: 'Cognitive Science Framework balancing Speed/Systems/AI with High-Leverage 80/20 & Parkinson Deadlines',
    data: PRODUCTIVITY_MAP_MINDMAP_DATA
  },

  'systems-thinking': {
    name: 'Systems Thinking: See the Whole. Solve the Real.',
    description: '10 Core Principles: The Iceberg Model, Feedback Loops, Bottlenecks & Flow Management',
    data: SYSTEMS_THINKING_MINDMAP_DATA
  },
  'ai-hierarchical-chaining': {
    name: 'AI Hierarchical Learning & Chaining (Unit 2)',
    description: 'Layered representation + Forward (data-driven) vs Backward (goal-driven) chaining',
    data: AI_REASONING_MINDMAP_DATA
  },
  'youtube-content-plan': {
    name: 'YouTube Content Plan (ThoughtFlow)',
    description: 'Brainstorm videos visually and push directly to Videos database with sub-items',
    data: {
      id: 'root-tf-youtube',
      text: 'Content Plan',
      icon: 'notion',
      pillar: 'mental',
      status: 'in-progress',
      tags: ['youtube', 'content', 'videos'],
      notes: '# YouTube Content Plan\n\nFull multi-track production roadmap synced directly with the Videos Notion Database with sub-item hierarchy preserved.',
      children: [
        {
          id: 'tf-tutorials',
          text: 'Tutorials',
          icon: 'notion',
          pillar: 'mental',
          status: 'in-progress',
          arrowLabel: 'How-To',
          children: [
            {
              id: 'tf-notion-tips',
              text: 'Notion Tips',
              icon: 'notion',
              pillar: 'mental',
              status: 'in-progress',
              arrowLabel: 'Notion',
              children: [
                { id: 'tf-tip-1', text: 'How to Build a Dashboard', icon: 'notion', status: 'in-progress', notes: 'Complete tutorial on building an aesthetic, highly functional command center.' },
                { id: 'tf-tip-2', text: 'Notion Formulas for Beginners', icon: 'notion', status: 'in-progress', notes: 'Deconstruct Notion Formula 2.0 with practical date arithmetic and progress bars.' },
                { id: 'tf-tip-3', text: 'My Second Brain Setup', icon: 'notion', status: 'in-progress', notes: 'Walkthrough of PARA architecture + daily habit tracker linking.' }
              ]
            },
            {
              id: 'tf-prod-setups',
              text: 'Productivity Setups',
              icon: 'notion',
              pillar: 'mental',
              status: 'in-progress',
              children: [
                { id: 'tf-ps-1', text: 'Time Blocking with Google Calendar', status: 'todo' },
                { id: 'tf-ps-2', text: 'Minimal Desk Setup 2026', status: 'todo' }
              ]
            },
            {
              id: 'tf-templates',
              text: 'Template Walkthroughs',
              icon: 'notion',
              pillar: 'mental',
              status: 'in-progress',
              children: [
                { id: 'tf-tw-1', text: 'Free Student OS Template Tour', status: 'done' },
                { id: 'tf-tw-2', text: 'Freelance CRM & Invoicing Kit', status: 'todo' }
              ]
            }
          ]
        },
        {
          id: 'tf-reviews',
          text: 'Reviews',
          icon: 'notion',
          pillar: 'mental',
          status: 'in-progress',
          arrowLabel: 'Gear & Tech',
          children: [
            {
              id: 'tf-rev-gadgets',
              text: 'Gadgets & Gear',
              children: [
                { id: 'tf-rg-1', text: 'Xiaomi 15 Ultra vs iPhone 16 Pro Camera Shootout', status: 'todo' },
                { id: 'tf-rg-2', text: 'E-Ink Tablet for Note Taking: Remarkable 2 Review', status: 'todo' }
              ]
            },
            {
              id: 'tf-rev-software',
              text: 'Software & Apps',
              children: [
                { id: 'tf-rs-1', text: 'Sankalp vs Notion vs Obsidian in 2026', status: 'in-progress' }
              ]
            }
          ]
        },
        {
          id: 'tf-vlogs',
          text: 'Vlogs',
          icon: 'notion',
          pillar: 'relational',
          status: 'in-progress',
          arrowLabel: 'Lifestyle',
          children: [
            { id: 'tf-vl-1', text: 'Day in the Life of a Solopreneur Developer', status: 'todo' },
            { id: 'tf-vl-2', text: 'My Sunday Reset & Weekly Review Ritual', status: 'in-progress' }
          ]
        }
      ]
    }
  },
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
    'business-growth-flywheel': {
    name: 'Business & Financial Flywheel',
    description: 'High-leverage business scaling model: Offer, Acquisition, Unit Economics, Cashflow',
    data: {
      id: 'root-biz',
      text: 'Business & Wealth Engine',
      notes: '# Business & Financial Flywheel\n\nSystematic architecture for generating enterprise value, healthy cashflow, and scalable distribution.',
      pillar: 'financial',
      children: [
        {
          id: 'biz-offer',
          text: 'Core Value Offer',
          arrowLabel: 'Product',
          notes: '## Irresistible Product / Service\n- Grand Slam Offer: High value, low perceived effort, rapid time-to-value\n- High retention rate (>85%)\n- Pricing power & margin defensibility',
          children: [
            { id: 'bo-1', text: 'Problem-Solution Fit: Urgent acute pain point', status: 'done' },
            { id: 'bo-2', text: 'Unit Economics: LTV/CAC ratio > 3.5x', status: 'in-progress' },
            { id: 'bo-3', text: 'Time-to-Value: First dopamine hit in < 5 mins', status: 'todo' }
          ]
        },
        {
          id: 'biz-dist',
          text: 'Distribution & Inbound',
          arrowLabel: 'Growth',
          notes: '## Repeatable Client Acquisition\n- Organic content flywheel & SEO\n- Direct outbound & strategic partnerships\n- Paid acquisition with positive day-30 payback',
          children: [
            { id: 'bd-1', text: 'Content Engine: 3 educational deep-dives/week', status: 'in-progress' },
            { id: 'bd-2', text: 'Referral Flywheel: Delight existing users into advocates', status: 'todo' },
            { id: 'bd-3', text: 'Conversion Landing Pages: A/B tested headline hooks', status: 'todo' }
          ]
        },
        {
          id: 'biz-cash',
          text: 'Cashflow & Reinvestment',
          arrowLabel: 'Capital',
          notes: '## Profit & Capital Allocation\n- 6-month runway buffer reserve\n- Automatic tax and profit split (Profit First method)\n- Reinvestment into leverage & talent',
          children: [
            { id: 'bc-1', text: 'Automated 20% Profit & Tax Vault allocation', status: 'done' },
            { id: 'bc-2', text: 'Monthly OpEx audit: Kill unutilized SaaS subscriptions', status: 'in-progress' }
          ]
        }
      ]
    }
  },
  'fitness-vitality-blueprint': {
    name: 'Fitness & Physical Vitality Blueprint',
    description: 'Biological foundation: Progressive overload, nutrient timing, sleep hygiene & habits',
    data: {
      id: 'root-fitness',
      text: 'Fitness & Physical Vitality',
      notes: '# Physical Vitality Blueprint\n\nThe human brain consumes 21% of resting metabolic energy. Peak cognitive execution requires optimized biology.',
      pillar: 'physical',
      children: [
        {
          id: 'fit-strength',
          text: 'Progressive Overload',
          arrowLabel: 'Musculoskeletal',
          notes: '## Strength Progression\n- Compound movements: Squat, Deadlift, Bench/Press, Pull-ups\n- Tracking volume and mechanical tension weekly',
          children: [
            { id: 'fs-1', text: '4x Weekly Hypertrophy / Strength Split', status: 'done' },
            { id: 'fs-2', text: 'Post-Workout Mobility & Joint Decompression', status: 'in-progress' }
          ]
        },
        {
          id: 'fit-fuel',
          text: 'Nutrient Timing & Hydration',
          arrowLabel: 'Fuel',
          notes: '## Cellular Energy Supply\n- 1g protein per lb target bodyweight\n- Morning hydration with sea salt & electrolytes\n- Elimination of ultra-processed inflammatory oils',
          children: [
            { id: 'ff-1', text: 'Morning 500ml hydration with lemon & mineral salts', status: 'done' },
            { id: 'ff-2', text: 'Target protein intake distributed across 3 meals', status: 'in-progress' }
          ]
        },
        {
          id: 'fit-recovery',
          text: 'Sleep Hygiene & Nervous System',
          arrowLabel: 'Recovery',
          notes: '## Parasympathetic Rebound\n- 7.5 to 8.5 hours in complete darkness (<19°C)\n- Zero screen time / blue light 60 mins before bed\n- Morning sunlight viewing within 30 mins of waking',
          children: [
            { id: 'fr-1', text: 'Circadian Sunlight Viewing (10 mins outside)', status: 'done' },
            { id: 'fr-2', text: 'Digital Sunset at 10:00 PM (No phone in bedroom)', status: 'todo' }
          ]
        }
      ]
    }
  },
  'feynman-learning-hub': {
    name: 'Feynman Technique: 4-Step Accelerated Learning',
    description: 'Elevated Path: Choose Topic -> Teach a 12yo -> Fill in Gaps -> Test & Archive',
    data: {
      id: 'root-feynman',
      text: 'Feynman Learning Studio',
      notes: '# The Feynman Technique for Accelerated Learning\n\nTrue understanding is the ability to simplify complexity into kindergarten language.',
      pillar: 'mental',
      children: [
        {
          id: 'fey-1',
          text: '1. Select & Deconstruct Topic',
          arrowLabel: 'Step 1',
          notes: '## Step 1: Write Down Everything You Know\nState the core concept at the top of a blank page. Write what you know without looking at any references.',
          children: [
            { id: 'f1-1', text: 'Define the boundary of what you want to learn', status: 'done' },
            { id: 'f1-2', text: 'State the single core problem this concept solves', status: 'done' }
          ]
        },
        {
          id: 'fey-2',
          text: '2. Teach It to a 12-Year-Old',
          arrowLabel: 'Step 2',
          notes: '## Step 2: Use Plain Language & Analogies\nIf you use jargon or complex academic terms, you are hiding your ignorance. Explain it using physical metaphors.',
          children: [
            { id: 'f2-1', text: 'Remove all technical buzzwords and acronyms', status: 'in-progress' },
            { id: 'f2-2', text: 'Create 2 physical analogies (e.g. water pipes for electrical circuits)', status: 'todo' }
          ]
        },
        {
          id: 'fey-3',
          text: '3. Fill In The Gaps (Elevated Path)',
          arrowLabel: 'Step 3',
          notes: '## Step 3: Fill In The Gaps\nGo back through your explanation. Which parts were unclear?\nReturn to the source material, study those specific areas, and rewrite them in simpler terms.',
          children: [
            { id: 'f3-1', text: 'Identify where your explanation hesitated or stalled', status: 'in-progress' },
            { id: 'f3-2', text: 'Return to original source material only for the foggy parts', status: 'todo' },
            { id: 'f3-3', text: 'Rewrite the fuzzy explanation until it is crystalline', status: 'todo' }
          ]
        },
        {
          id: 'fey-4',
          text: '4. Test & Archive (Elevated Path)',
          arrowLabel: 'Step 4',
          notes: '## Step 4: Test & Archive\nTest yourself by explaining the concept to someone else without looking at your notes.\nIf you cannot do it smoothly, go back and refine.\nOnce satisfied, archive your explanation into Second Brain notes for permanent recall.',
          children: [
            { id: 'f4-1', text: 'Explain aloud to a peer or rubber duck with zero notes', status: 'todo' },
            { id: 'f4-2', text: '1-click export crystal explanation into Second Brain Knowledge Base', status: 'todo' }
          ]
        }
      ]
    }
  },
  'second-brain-workspace': {
    name: 'Life OS & Second Brain Hub',
    description: 'Star-diagram mapping personal and team databases into a unified visual map',
    data: {
      id: 'root-notion-ws',
      text: 'Second Brain Hub',
      notes: '# Second Brain & Knowledge Hub\n\nCentral hub connecting personal and team knowledge in one visual map.',
      children: [
        {
          id: 'b-creative',
          text: 'Creative Writing',
          icon: 'notion',
          notes: '## Creative Writing Hub\n- Novel drafts & worldbuilding\n- Blog posts & essays\n- Character design sheets',
          tags: ['writing', 'creative'],
          arrowLabel: 'Content',
          children: [
            { id: 'b-cw-1', text: 'Novel Drafts & Worldbuilding', icon: 'notion', notes: 'Chapter 1: The First Spark\nSetting the stage in the cyberpunk realm.' },
            { id: 'b-cw-2', text: 'Blog Publications & Essays', icon: 'notion', notes: 'SEO-optimized deep dives on focus and productivity.' }
          ]
        },
        {
          id: 'b-collab',
          text: 'Collaborative Work',
          icon: 'notion',
          notes: '## Team Workflows & Sync\n- Weekly standups\n- Cross-functional roadmaps\n- Sprint deliverables',
          tags: ['team', 'sync'],
          arrowLabel: 'Team',
          children: [
            { id: 'b-collab-1', text: 'Product Specs & PRDs', icon: 'notion', notes: 'Feature requirements for Q4 AI Mind Map engine.' },
            { id: 'b-collab-2', text: 'Sprint Review & Retros', icon: 'notion', notes: 'Velocity tracking and actionable retrospectives.' }
          ]
        },
        {
          id: 'b-personal',
          text: 'Personal Organization',
          icon: 'notion',
          notes: '## Daily Habits & Life Design\n- Morning routines\n- Second brain captures\n- Health & workout log',
          tags: ['life', 'habits'],
          arrowLabel: 'Habits',
          children: [
            { id: 'b-po-1', text: 'Daily Journal & Reflections', icon: 'notion', notes: 'Evening chronicle and gratitude entries.' },
            { id: 'b-po-2', text: 'Habit Tracker Matrix', icon: 'notion', notes: 'Tracking 7 key atomic daily habits.' }
          ]
        },
        {
          id: 'b-pro',
          text: 'Professional Use',
          icon: 'notion',
          notes: '## Career & Consulting\n- Executive deliverables\n- Client contracts\n- Skill mastery plan',
          tags: ['career', 'work'],
          arrowLabel: 'Career',
          children: [
            { id: 'b-pro-1', text: 'Strategic Roadmaps', icon: 'notion', notes: 'Quarterly OKRs and high-impact deliverables.' },
            { id: 'b-pro-2', text: 'Client Project Portfolios', icon: 'notion', notes: 'Case studies, scope definitions, and client feedback.' }
          ]
        },
        {
          id: 'b-knowledge',
          text: 'Knowledge Base',
          icon: 'notion',
          notes: '## Second Brain Wiki\n- Technical architectures\n- Book notes & highlights\n- Mental models directory',
          tags: ['wiki', 'research'],
          arrowLabel: 'Knowledge',
          children: [
            { id: 'b-kb-1', text: 'Engineering Architecture Wiki', icon: 'notion', notes: 'System diagrams, API specs, and DB schemas.' },
            { id: 'b-kb-2', text: 'Book Notes & Synthesis', icon: 'notion', notes: 'Summary notes from Atomic Habits and Deep Work.' }
          ]
        },
        {
          id: 'b-academic',
          text: 'Academic Purpose',
          icon: 'notion',
          notes: '## Academic Research & Study\n- Research papers & citations\n- Cognitive psychology notes\n- Exam prep flashcards',
          tags: ['study', 'academic'],
          arrowLabel: 'Study',
          children: [
            { id: 'b-acad-1', text: 'Research Papers & Literature', icon: 'notion', notes: 'Peer-reviewed studies on working memory and spaced retrieval.' }
          ]
        },
        {
          id: 'b-faqs',
          text: 'FAQs & Workflows',
          icon: 'notion',
          notes: '## Standard Operating Procedures\n- Onboarding workflows\n- Troubleshooting playbook\n- CI/CD release guides',
          tags: ['sop', 'docs'],
          arrowLabel: 'Ops',
          children: [
            { id: 'b-faq-1', text: 'Standard Operating Procedures', icon: 'notion', notes: 'Step-by-step deployment and verification checklists.' }
          ]
        }
      ]
    }
  },
  'thoughtflow-db': {
    name: 'ThoughtFlow Database Sync',
    description: 'Tree editor with direct bidirectional Notion and Second Brain database sync',
    data: {
      id: 'root-thoughtflow',
      text: 'ThoughtFlow Second Brain',
      icon: 'notion',
      notes: '# ThoughtFlow Mind Mapping Engine\n\nPreserves database hierarchy across maps, pages, and databases.',
      children: [
        {
          id: 'tf-db',
          text: 'Notion Databases',
          arrowLabel: 'Databases',
          icon: 'notion',
          children: [
            { id: 'tf-db-1', text: 'Tasks & Projects Database', icon: 'notion', notes: 'Synced with status, quadrant, and priority tags.' },
            { id: 'tf-db-2', text: 'Second Brain Notes & Wiki', icon: 'notion', notes: 'Markdown notes with bi-directional wiki-links.' },
            { id: 'tf-db-3', text: 'Habits & Streaks Registry', icon: 'notion', notes: 'Daily cadence tracking with streak counters.' }
          ]
        },
        {
          id: 'tf-views',
          text: 'Interactive Views',
          arrowLabel: 'Views',
          icon: 'notion',
          children: [
            { id: 'tf-v-1', text: 'Curved Organic Mind Map', icon: 'notion', notes: 'HyperOS / XMind bezier curves.' },
            { id: 'tf-v-2', text: 'Notion Toggle Outliner', icon: 'notion', notes: 'Native collapsible heading toggles.' },
            { id: 'tf-v-3', text: '2D Whiteboard Canvas', icon: 'notion', notes: 'Freeform spatial card layout.' }
          ]
        },
        {
          id: 'tf-sync',
          text: 'Sync Engine',
          arrowLabel: 'Engine',
          icon: 'notion',
          children: [
            { id: 'tf-s-1', text: 'Push Nodes to Notes DB', icon: 'notion', notes: 'Recursively converts all branches into Second Brain notes.' },
            { id: 'tf-s-2', text: 'Side-Peek Note Inspection', icon: 'notion', notes: 'View and edit full markdown without leaving the canvas.' },
            { id: 'tf-s-3', text: 'Notion /embed Page Snippet', icon: 'notion', notes: 'Interactive responsive iframe embed.' }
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

/**
 * Intelligent Document & Text Ingestion Engine
 * Parses raw text, markdown bullet points, or document outlines into a hierarchical mind map tree.
 */
function parseRawTextToMindMap(title: string, rawText: string): MindMapNodeData {
  const lines = rawText.split('\n').filter(l => l.trim().length > 0);
  if (lines.length === 0) {
    return {
      id: `root-${Date.now()}`,
      text: title || 'Concept Map',
      children: [
        { id: `c-1`, text: 'Core Pillar 1' },
        { id: `c-2`, text: 'Core Pillar 2' },
        { id: `c-3`, text: 'Core Pillar 3' }
      ]
    };
  }

  interface StackItem {
    depth: number;
    node: MindMapNodeData;
  }

  const root: MindMapNodeData = {
    id: `root-${Date.now()}`,
    text: title || (lines[0].replace(/^[#\-*+\d.\s]+/, '').trim() || 'Concept Map'),
    children: []
  };

  const stack: StackItem[] = [{ depth: -1, node: root }];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const indentMatch = rawLine.match(/^(\s*)/);
    const leadingSpaces = indentMatch ? indentMatch[1].length : 0;
    
    let depth = Math.floor(leadingSpaces / 2);
    const headingMatch = rawLine.match(/^(#{1,6})\s+/);
    if (headingMatch) {
      depth = headingMatch[1].length - 1;
    }

    const cleanText = rawLine.replace(/^[#\-*+\d.\s]+/, '').trim();
    if (!cleanText) continue;

    if (i === 0 && cleanText.toLowerCase() === root.text.toLowerCase()) continue;

    const newNode: MindMapNodeData = {
      id: `node-${i}-${Date.now()}`,
      text: cleanText,
      children: []
    };

    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) {
      stack.pop();
    }

    const parent = stack[stack.length - 1].node;
    if (!parent.children) parent.children = [];
    parent.children.push(newNode);
    stack.push({ depth, node: newNode });
  }

  if (!root.children || root.children.length === 0) {
    root.children = lines.slice(0, 6).map((l, idx) => ({
      id: `c-${idx}`,
      text: l.replace(/^[#\-*+\d.\s]+/, '').trim()
    }));
  }

  return root;
}

/**
 * Domain-specific AI Mind Map Synthesis Engine
 */
function synthesizeTopicMindMap(topic: string, _depth: 'standard' | 'deep'): MindMapNodeData {
  const t = topic.toLowerCase().trim();

  // 1. Xiaomi Ecosystem & Instagram Album 7 Pillars Match (Image 1)
  if (t.includes('instagram') || t.includes('album') || t.includes('7 pillar') || t.includes('pillar') || t.includes('xiaomi') || t.includes('hyperos') || t.includes('redmi') || t.includes('miui')) {
    return INSTAGRAM_ALBUM_7_PILLARS_MINDMAP_DATA;
  }

  // 2. Systems Thinking Match
  if (t.includes('system thinking') || t.includes('systems thinking') || t.includes('iceberg') || t.includes('feedback loop') || t.includes('bottleneck') || t.includes('little\'s law')) {
    return SYSTEMS_THINKING_MINDMAP_DATA;
  }

  // 3. AI Hierarchical Learning & Forward/Backward Chaining Match (Unit 2)
  if (t.includes('hierarchical') || t.includes('chaining') || t.includes('forward') || t.includes('backward') || t.includes('inference rule') || t.includes('unit 2') || t.includes('reasoning')) {
    return AI_REASONING_MINDMAP_DATA;
  }

  // 2. Full-Stack / Software Architecture
  if (t.includes('software') || t.includes('web') || t.includes('architecture') || t.includes('full-stack') || t.includes('system design')) {
    return {
      id: 'root-arch',
      text: topic || 'System Architecture Blueprint',
      children: [
        {
          id: 'a-front',
          text: 'Frontend Experience',
          children: [
            { id: 'f-ui', text: 'React 19 + Vite 8 Client' },
            { id: 'f-state', text: 'Zustand & Dexie Local-First DB' },
            { id: 'f-design', text: 'Tailwind CSS v4 + Nature Tokens' }
          ]
        },
        {
          id: 'a-backend',
          text: 'Backend & Services',
          children: [
            { id: 'b-api', text: 'REST & Edge Microservices' },
            { id: 'b-auth', text: 'Supabase JWT Authentication' },
            { id: 'b-db', text: 'PostgreSQL & Realtime Sync Engine' }
          ]
        },
        {
          id: 'a-devops',
          text: 'Infrastructure & CI/CD',
          children: [
            { id: 'd-ci', text: 'GitHub Actions Quality Gate' },
            { id: 'd-deploy', text: 'Vercel Edge Global CDN' },
            { id: 'd-pwa', text: 'Offline Workbox PWA' }
          ]
        }
      ]
    };
  }

  // 3. Marketing & Product Launch Strategy
  if (t.includes('market') || t.includes('launch') || t.includes('growth') || t.includes('campaign') || t.includes('sales')) {
    return {
      id: 'root-marketing',
      text: topic || 'Go-to-Market Blueprint',
      children: [
        {
          id: 'm-target',
          text: 'Target Persona & Positioning',
          children: [
            { id: 'm-p1', text: 'Early Adopter Developers & Knowledge Workers' },
            { id: 'm-val', text: 'Value Axiom: Zero Distraction Deep Work' }
          ]
        },
        {
          id: 'm-channels',
          text: 'Acquisition Channels',
          children: [
            { id: 'c-organic', text: 'Open-Source Dev Community & GitHub' },
            { id: 'c-content', text: 'Cognitive Science & Flow State Content' },
            { id: 'c-referral', text: 'Incentivized Executive Sync Invites' }
          ]
        },
        {
          id: 'm-kpis',
          text: 'Milestones & Key Metrics',
          children: [
            { id: 'k-retention', text: '30-Day Active Habit Retention > 65%' },
            { id: 'k-velocity', text: 'Daily Task Velocity Index > 8.5' }
          ]
        }
      ]
    };
  }

  // 4. General / Universal First-Principles Decomposition
  const capitalized = topic.charAt(0).toUpperCase() + topic.slice(1);
  return {
    id: `root-synth-${Date.now()}`,
    text: capitalized || 'Strategic Blueprint',
    children: [
      {
        id: 'g-foundations',
        text: 'Foundational Pillars',
        children: [
          { id: 'f-1', text: `${capitalized} Core Objectives` },
          { id: 'f-2', text: 'Key Constraints & Boundary Rules' },
          { id: 'f-3', text: 'Stakeholder Alignment' }
        ]
      },
      {
        id: 'g-execution',
        text: 'Execution Architecture',
        children: [
          { id: 'e-1', text: 'Phase 1: Discovery & Rapid Prototyping' },
          { id: 'e-2', text: 'Phase 2: Core Engineering & Testing' },
          { id: 'e-3', text: 'Phase 3: Rollout & Verification' }
        ]
      },
      {
        id: 'g-risks',
        text: 'Risk Governance & Safeguards',
        children: [
          { id: 'r-1', text: 'Failure Mode Prevention (Pre-Mortem)' },
          { id: 'r-2', text: 'Feedback Loops & Continuous Tuning' }
        ]
      }
    ]
  };
}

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
  icon?: string;
  noteId?: string;
  tags?: string[];
  arrowLabel?: string;
  pillar?: string;
  status?: 'todo' | 'in-progress' | 'done';
  parentId?: string;
}

export interface HyperMindMapViewProps {
  onEditTask?: (task: Item) => void;
  onSaveAsNote?: (title: string, content: string) => void;
  initialTemplate?: string;
  className?: string;
  activeNoteId?: string | null;
  onSelectNoteMap?: (noteId: string | null) => void;
  onNavigateToNotes?: () => void;
}

export const HyperMindMapView: React.FC<HyperMindMapViewProps> = ({
  onEditTask: _onEditTask,
  onSaveAsNote,
  initialTemplate = 'project-planning',
  className = '',
  activeNoteId = null,
  onSelectNoteMap,
  onNavigateToNotes,
}) => {
  const items = useStore(state => state.items);
  const addItem = useStore(state => state.addItem);
  const updateItem = useStore(state => state.updateItem);

  // Storage key
  const STORAGE_KEY = 'sankalp_mindmap_tree_v2';

  const loadWorkspaceFallbackMap = (): MindMapNodeData => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return TEMPLATES[initialTemplate]?.data || TEMPLATES['instagram-album-life']?.data || TEMPLATES['project-planning']?.data || INSTAGRAM_ALBUM_7_PILLARS_MINDMAP_DATA;
  };

  // Notion Side-Peek Drawer State (Mindmap.so Image 2)
  const [showSidePeek, setShowSidePeek] = useState<boolean>(false);
  const [sidePeekNodeId, setSidePeekNodeId] = useState<string | null>(null);

  // Notion Importer & Collaboration Modals
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [showCollabCursors, setShowCollabCursors] = useState<boolean>(false);

  // Outline Mode Style: 'notion-toggles' (Method 1) | 'standard'
  const [outlineStyle, setOutlineStyle] = useState<'notion-toggles' | 'standard'>('notion-toggles');

  // State: Root Mind Map Data (keyed by activeNoteId if associated with a Note, else Workspace map)
  const [rootData, setRootData] = useState<MindMapNodeData>(() => {
    if (activeNoteId) {
      const existingNoteMap = getNoteMindMap(activeNoteId);
      if (existingNoteMap) return existingNoteMap;
    }
    return loadWorkspaceFallbackMap();
  });

  // Render-time sync when activeNoteId prop changes (avoids setState-in-effect warnings and stale map leaks)
  const [prevActiveNoteId, setPrevActiveNoteId] = useState<string | null>(activeNoteId);
  if (activeNoteId !== prevActiveNoteId) {
    setPrevActiveNoteId(activeNoteId);
    if (activeNoteId) {
      const existing = getNoteMindMap(activeNoteId);
      if (existing) {
        setRootData(existing);
      } else {
        const linkedNote = items.find((i) => i.id === activeNoteId);
        if (linkedNote) {
          setRootData(createMindMapForNote(linkedNote));
        } else {
          setRootData(loadWorkspaceFallbackMap());
        }
      }
    } else {
      setRootData(loadWorkspaceFallbackMap());
    }
  }

  // Active view mode: 'mindmap' (visual diagram) | 'outline' (bulleted hierarchical editor)
  const [viewMode, setViewMode] = useState<'mindmap' | 'outline'>('mindmap');



  // Color Theme
  const [colorTheme, setColorTheme] = useState<ColorTheme>('hyperos');

  // Canvas Viewport & Auto-Fit Measurement Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const initialFitDoneRef = useRef(false);
  const lastFittedRootIdRef = useRef<string | null>(null);

  // Canvas Pan & Zoom (Starts with reasonable defaults, immediately auto-fits to bounding box)
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  // Selected Node & Inline Editing
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  // ThoughtFlow Nodes Outliner Drawer (Image 2)
  const [showNodesDrawer, setShowNodesDrawer] = useState<boolean>(false);
  const [nodeFilterQuery, setNodeFilterQuery] = useState<string>('');

  // ThoughtFlow Notion Database Table Split View (Image 1)
  const [showSplitTable, setShowSplitTable] = useState<boolean>(false);
  const [showTemplateMenu, setShowTemplateMenu] = useState<boolean>(false);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState<boolean>(false);

  // ThoughtFlow Node Context Dropdown Popover (Image 4)
  const [nodeContextMenuId, setNodeContextMenuId] = useState<string | null>(null);

  // ThoughtFlow Drag & Drop Reparenting (Image 3)
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

  // AI Generator Modal State
  const [showAiModal, setShowAiModal] = useState(false);
  const [showReasoningLab, setShowReasoningLab] = useState(false);
  const [showProcrastinationLab, setShowProcrastinationLab] = useState(false);
  const [showSystemsThinkingLab, setShowSystemsThinkingLab] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiRawDoc, setAiRawDoc] = useState('');
  const [aiDepth, setAiDepth] = useState<'standard' | 'deep'>('deep');
  const [isGenerating, setIsGenerating] = useState(false);

  // Success Feedback Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist to Note-specific map registry or standalone Workspace map without altering Note prose
  useEffect(() => {
    try {
      if (activeNoteId) {
        saveNoteMindMap(activeNoteId, rootData);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(rootData));
      }
    } catch {
      // ignore
    }
  }, [rootData, activeNoteId]);

  const linkedNote = useMemo(
    () => (activeNoteId ? items.find((i) => i.id === activeNoteId && !i.deletedAt) || null : null),
    [items, activeNoteId]
  );

  const noteMindMapOptions = useMemo(() => {
    void rootData;
    const notesMap = new Map(
      items
        .filter((i) => (i.type === 'note' || i.type === 'idea' || i.type === 'knowledge' || i.type === 'reference') && !i.deletedAt)
        .map((n) => [n.id, n])
    );
    return listAllNoteMindMapSummaries().map((s) => ({
      ...s,
      noteTitle: notesMap.get(s.noteId)?.title || s.rootText,
    }));
  }, [items, rootData]);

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
  const updateNodeRecursively = useCallback(function updateNode(
    parent: MindMapNodeData,
    targetId: string,
    updater: (node: MindMapNodeData) => MindMapNodeData
  ): MindMapNodeData {
    if (parent.id === targetId) {
      return updater(parent);
    }
    if (!parent.children || parent.children.length === 0) {
      return parent;
    }
    return {
      ...parent,
      children: parent.children.map(child => updateNode(child, targetId, updater))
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
      text: 'Sankalp Life OS',
      children: pillarBranches
    };

    setRootData(newRoot);
    setSelectedNodeId('root-lifeos');
    showToast('Loaded 5 Life Pillars and live tasks into Mind Map!');
  }, [items]);

  // AI Generation Handler
  const handleExecuteAiGeneration = useCallback(() => {
    setIsGenerating(true);
    setTimeout(() => {
      let generated: MindMapNodeData;
      if (aiRawDoc.trim().length > 0) {
        generated = parseRawTextToMindMap(aiTopic.trim() || 'Document Knowledge Map', aiRawDoc);
      } else {
        const topic = aiTopic.trim() || 'Xiaomi Ecosystem Overview';
        generated = synthesizeTopicMindMap(topic, aiDepth);
      }

      setRootData(generated);
      setSelectedNodeId(generated.id);
      setIsGenerating(false);
      setShowAiModal(false);
      setAiRawDoc('');

      showToast(`AI Mind Map generated for "${generated.text}"!`);
    }, 450);
  }, [aiRawDoc, aiTopic, aiDepth]);

  // Node lookup and path tracing for Side-Peek
  const findNodeById = useCallback(function findNode(root: MindMapNodeData, id: string): MindMapNodeData | null {
    if (root.id === id) return root;
    if (root.children) {
      for (const child of root.children) {
        const found = findNode(child, id);
        if (found) return found;
      }
    }
    return null;
  }, []);

  const getBreadcrumbs = useCallback(function tracePath(root: MindMapNodeData, targetId: string, currentPath: string[] = []): string[] | null {
    const newPath = [...currentPath, root.text];
    if (root.id === targetId) return newPath;
    if (root.children) {
      for (const child of root.children) {
        const p = tracePath(child, targetId, newPath);
        if (p) return p;
      }
    }
    return null;
  }, []);

  const activeSidePeekNode = useMemo(() => {
    const targetId = sidePeekNodeId || selectedNodeId || rootData.id;
    return findNodeById(rootData, targetId);
  }, [rootData, sidePeekNodeId, selectedNodeId, findNodeById]);

  const breadcrumbs = useMemo(() => {
    if (!activeSidePeekNode) return ['Workspace'];
    const p = getBreadcrumbs(rootData, activeSidePeekNode.id);
    return p || [rootData.text];
  }, [rootData, activeSidePeekNode, getBreadcrumbs]);

  // Method 2: Mindmap.so Single Note Importer
  const handleImportSingleItem = useCallback((item: Item) => {
    const newNode: MindMapNodeData = {
      id: `node-item-${item.id}`,
      text: item.title || 'Untitled Page',
      notes: item.body || '',
      noteId: item.id,
      pillar: item.pillar || 'mental',
      icon: item.type === 'note' ? 'notion' : undefined,
      tags: item.tags || []
    };

    setRootData(prev => {
      const targetId = selectedNodeId || prev.id;
      return updateNodeRecursively(prev, targetId, parent => ({
        ...parent,
        children: [...(parent.children || []), newNode]
      }));
    });
    setSelectedNodeId(newNode.id);
    showToast(`Imported "${item.title}" to Mind Map!`);
  }, [selectedNodeId, updateNodeRecursively]);

  // Method 2: Mindmap.so Full Star Workspace Generator (Image 3)
  const handleImportAllAsStarMap = useCallback(() => {
    const grouped: Record<string, Item[]> = {};
    items.forEach(it => {
      const p = it.pillar || 'general';
      if (!grouped[p]) grouped[p] = [];
      grouped[p].push(it);
    });

    const categoryNames: Record<string, string> = {
      mental: 'Knowledge Base',
      physical: 'Personal Organization',
      career: 'Professional Use',
      financial: 'Collaborative Work',
      relationships: 'Creative Writing',
      general: 'Academic Purpose'
    };

    const branches: MindMapNodeData[] = Object.entries(grouped).map(([pillar, itms]) => ({
      id: `branch-${pillar}`,
      text: categoryNames[pillar] || `${pillar.toUpperCase()} Hub`,
      icon: 'notion',
      notes: `## ${categoryNames[pillar] || pillar} Collection\nContains ${itms.length} synced pages from your Second Brain database.`,
      children: itms.slice(0, 5).map(it => ({
        id: `node-${it.id}`,
        text: it.title || 'Untitled Item',
        notes: it.body || '',
        noteId: it.id,
        pillar: it.pillar,
        tags: it.tags
      }))
    }));

    const starMap: MindMapNodeData = {
      id: 'root-notion-star',
      text: 'Notion Workspace',
      icon: 'notion',
      notes: '# Notion Workspace Mind Map\n\nGenerated automatically from all active pages and databases.',
      children: branches.length > 0 ? branches : TEMPLATES['notion-workspace'].data.children
    };

    setRootData(starMap);
    setSelectedNodeId(starMap.id);

    showToast('Imported Second Brain as Notion Star Mind Map!');
  }, [items]);

  // Method 3: ThoughtFlow Recursive Push to Second Brain DB
  const handlePushToDatabaseRecursive = useCallback((targetNode: MindMapNodeData) => {
    const pushNodeAndChildren = (n: MindMapNodeData, parentTitle?: string) => {
      const bodyWithHierarchy = `${n.notes || ''}${parentTitle ? `\n\n*Parent Branch: ${parentTitle}*` : ''}`;
      
      if (n.noteId) {
        updateItem(n.noteId, {
          title: n.text,
          body: bodyWithHierarchy,
          updatedAt: Date.now()
        });
      } else {
        addItem({
          title: n.text,
          body: bodyWithHierarchy,
          type: 'note',
          pillar: (n.pillar as any) || 'mental',
          tags: ['mindmap', ...(n.tags || [])]
        });
      }

      if (n.children) {
        n.children.forEach(c => pushNodeAndChildren(c, n.text));
      }
    };

    pushNodeAndChildren(targetNode);
    showToast(`Pushed "${targetNode.text}" and children to Second Brain DB!`);
  }, [addItem, updateItem]);

  // 2. TREE LAYOUT ALGORITHM
  const layout = useMemo<{ root: LayoutNode; allNodes: LayoutNode[] }>(() => {
    const palette = COLOR_PALETTES[colorTheme];
    const LEVEL_GAP = 100;
    const NODE_GAP_Y = 34;

    // Helper to estimate text width generously so node labels never truncate prematurely
    const estimateWidth = (text: string, depth: number) => {
      if (depth === 0) return Math.max(220, text.length * 13 + 84);
      if (depth === 1) return Math.max(170, text.length * 11 + 72);
      return Math.max(140, text.length * 9.5 + 64);
    };

    const estimateHeight = (depth: number) => {
      if (depth === 0) return 48;
      if (depth === 1) return 38;
      return 34;
    };

    // Step A: Convert to layout tree & compute dimensions
    const buildLayoutTree = (
      node: MindMapNodeData,
      depth: number,
      branchIndex: number,
      parentId?: string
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
        buildLayoutTree(child, depth + 1, depth === 0 ? idx : branchIndex, node.id)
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
        branchColor: bColor,
        icon: node.icon,
        noteId: node.noteId,
        tags: node.tags,
        arrowLabel: node.arrowLabel,
        pillar: node.pillar,
        status: node.status,
        parentId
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
    assignPositions(root, 50, root.subtreeHeight / 2);

    return { root, allNodes };
  }, [rootData, colorTheme]);

  // ThoughtFlow Nodes Drawer filtered list (Image 2)
  const filteredNodes = useMemo(() => {
    if (!nodeFilterQuery.trim()) return layout.allNodes;
    const q = nodeFilterQuery.toLowerCase();
    return layout.allNodes.filter(n => n.text.toLowerCase().includes(q) || (n.notes && n.notes.toLowerCase().includes(q)));
  }, [layout.allNodes, nodeFilterQuery]);

  // Center canvas on node when clicked in drawer or table
  const handleSelectAndCenterNode = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId);
    const target = layout.allNodes.find(n => n.id === nodeId);
    if (target) {
      setPan({
        x: -target.x * zoom + 320,
        y: -target.y * zoom + 260
      });
    }
  }, [layout.allNodes, zoom]);

  // ThoughtFlow Drag & Drop Reparenting Handler (Image 3)
  const handleReparentNode = useCallback((sourceId: string | null, targetParentId: string) => {
    if (!sourceId || sourceId === targetParentId) return;

    const isDescendant = (parent: MindMapNodeData, targetId: string): boolean => {
      if (!parent.children) return false;
      return parent.children.some(c => c.id === targetId || isDescendant(c, targetId));
    };

    const sourceNode = findNodeById(rootData, sourceId);
    if (!sourceNode || isDescendant(sourceNode, targetParentId)) {
      showToast('Cannot move a branch into its own sub-branch');
      return;
    }

    const removeSource = (parent: MindMapNodeData): MindMapNodeData => {
      if (!parent.children) return parent;
      return {
        ...parent,
        children: parent.children.filter(c => c.id !== sourceId).map(removeSource)
      };
    };

    const addUnderTarget = (parent: MindMapNodeData): MindMapNodeData => {
      if (parent.id === targetParentId) {
        return {
          ...parent,
          isCollapsed: false,
          children: [...(parent.children || []), sourceNode]
        };
      }
      if (!parent.children) return parent;
      return {
        ...parent,
        children: parent.children.map(addUnderTarget)
      };
    };

    const cleanTree = removeSource(rootData);
    const newTree = addUnderTarget(cleanTree);
    setRootData(newTree);
    showToast(`Moved "${sourceNode.text}" under "${targetParentId}"! 🌿`);
  }, [rootData, findNodeById]);

  // ThoughtFlow Send to Target Database with sub-item hierarchy preserved (Image 4)
  const handlePushNodeToTargetDatabase = useCallback(async (
    targetNode: MindMapNodeData,
    target: DatabaseTarget
  ) => {
    let count = 0;

    const pushRecursive = async (n: MindMapNodeData, parentDbId?: string): Promise<string> => {
      count++;
      const existingId = n.noteId;
      let itemId = existingId;

      if (existingId) {
        await updateItem(existingId, {
          title: n.text,
          body: n.notes || '',
          pillar: target.pillar,
          parentId: parentDbId,
          status: (n.status as any) || 'in-progress',
          tags: Array.from(new Set([...(n.tags || []), ...target.tags, 'notion-synced'])),
          updatedAt: Date.now()
        });
      } else {
        itemId = await addItem({
          title: n.text,
          body: n.notes || '',
          type: target.type,
          pillar: target.pillar,
          parentId: parentDbId,
          status: (n.status as any) || 'in-progress',
          tags: Array.from(new Set([...(n.tags || []), ...target.tags, 'notion-synced']))
        });
      }

      if (n.children && n.children.length > 0) {
        for (const c of n.children) {
          await pushRecursive(c, itemId);
        }
      }

      return itemId || '';
    };

    const markTreeWithNotion = (n: MindMapNodeData): MindMapNodeData => ({
      ...n,
      icon: 'notion',
      pillar: target.pillar,
      tags: Array.from(new Set([...(n.tags || []), ...target.tags])),
      children: n.children ? n.children.map(markTreeWithNotion) : []
    });

    await pushRecursive(targetNode);
    setRootData(prev => updateNodeRecursively(prev, targetNode.id, markTreeWithNotion));
    setNodeContextMenuId(null);
    showToast(`Sent "${targetNode.text}" and ${count - 1} sub-items to ${target.name}! 🚀`);
  }, [addItem, updateItem, updateNodeRecursively]);

  const handleUpdateNodeStatus = useCallback((nodeId: string, status: 'todo' | 'in-progress' | 'done') => {
    setRootData(prev => updateNodeRecursively(prev, nodeId, n => ({
      ...n,
      status
    })));
  }, [updateNodeRecursively]);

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
          if (e.key === ' ' && target.children && target.children.length > 0) {
            toggleCollapse(target.id);
          } else {
            setEditingNodeId(target.id);
            setEditingText(target.text);
          }
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const target = layout.allNodes.find(n => n.id === selectedNodeId);
        if (target && target.children && target.children.length > 0 && !target.isCollapsed) {
          setSelectedNodeId(target.children[0].id);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const target = layout.allNodes.find(n => n.id === selectedNodeId);
        if (target && target.parentId) {
          setSelectedNodeId(target.parentId);
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const target = layout.allNodes.find(n => n.id === selectedNodeId);
        if (target && target.parentId) {
          const parent = layout.allNodes.find(n => n.id === target.parentId);
          if (parent && parent.children) {
            const idx = parent.children.findIndex(c => c.id === target.id);
            if (idx >= 0 && idx < parent.children.length - 1) {
              setSelectedNodeId(parent.children[idx + 1].id);
            }
          }
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const target = layout.allNodes.find(n => n.id === selectedNodeId);
        if (target && target.parentId) {
          const parent = layout.allNodes.find(n => n.id === target.parentId);
          if (parent && parent.children) {
            const idx = parent.children.findIndex(c => c.id === target.id);
            if (idx > 0) {
              setSelectedNodeId(parent.children[idx - 1].id);
            }
          }
        }
      } else if (e.key === 'Escape') {
        setSelectedNodeId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, editingNodeId, addChildNode, addSiblingNode, deleteNode, handleFinishEditing, toggleCollapse, layout.allNodes]);

  // Pan Canvas Handlers
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    setShowTemplateMenu(false);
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

  // Auto-fit mind map calculation: guarantees all nodes fit comfortably inside the visible viewport without scrolling
  const fitMindMapToScreen = useCallback(() => {
    const el = containerRef.current;
    if (!el || layout.allNodes.length === 0) return false;

    const rect = el.getBoundingClientRect();
    const viewportWidth = rect.width || el.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1200);
    const viewportHeight = rect.height || el.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 800);

    // If container not yet measured, defer
    if (viewportWidth < 50 || viewportHeight < 50) return false;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const n of layout.allNodes) {
      if (n.x < minX) minX = n.x;
      if (n.x + n.width > maxX) maxX = n.x + n.width;
      if (n.y < minY) minY = n.y;
      if (n.y + n.height > maxY) maxY = n.y + n.height;
    }

    // Generous breathing room around outer node borders
    minX -= 28;
    maxX += 36;
    minY -= 28;
    maxY += 28;

    const treeWidth = Math.max(120, maxX - minX);
    const treeHeight = Math.max(100, maxY - minY);

    // Viewport padding (clean borders since toolbar is docked at the top)
    const paddingLeft = Math.max(36, Math.min(60, viewportWidth * 0.04));
    const paddingRight = Math.max(36, Math.min(60, viewportWidth * 0.04));
    const paddingTop = 36;
    const paddingBottom = 36;

    const availableWidth = Math.max(150, viewportWidth - (paddingLeft + paddingRight));
    const availableHeight = Math.max(150, viewportHeight - (paddingTop + paddingBottom));

    const scaleX = availableWidth / treeWidth;
    const scaleY = availableHeight / treeHeight;
    const fitZoom = Math.min(scaleX, scaleY);
    
    // Zoom range: down to 0.25 for large trees, capped at 1.0 so small trees don't become excessively giant
    const newZoom = Math.min(1.0, Math.max(0.25, fitZoom));

    const renderedTreeWidth = treeWidth * newZoom;
    const renderedTreeHeight = treeHeight * newZoom;

    // LEFT-ANCHORED MIND MAP ALIGNMENT:
    // Mind maps branch out from left to right.
    // If the tree fits comfortably, anchor the root at paddingLeft so we don't leave a massive blank desert on the left of wide screens.
    let newPanX = paddingLeft - minX * newZoom;
    if (renderedTreeWidth > availableWidth) {
      newPanX = (viewportWidth - renderedTreeWidth) / 2 - minX * newZoom;
    }

    // Vertically center the tree with balanced headroom:
    // For smaller trees, keep them comfortably centered or in natural upper-middle focal plane
    const centerOffsetY = Math.min(
      paddingTop + (availableHeight - renderedTreeHeight) / 2,
      Math.max(paddingTop, viewportHeight * 0.16)
    );
    const newPanY = centerOffsetY - minY * newZoom;

    setZoom(Number(newZoom.toFixed(3)));
    setPan({
      x: Math.round(newPanX),
      y: Math.round(newPanY)
    });
    return true;
  }, [layout.allNodes]);

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(2.5, prev + 0.15));
  const handleZoomOut = () => setZoom(prev => Math.max(0.4, prev - 0.15));
  const handleFitView = () => {
    fitMindMapToScreen();
  };

  // Automatically fit whole mindmap into visible canvas on initial mount, container resize, and when root template changes
  useEffect(() => {
    const el = containerRef.current;
    if (!el || viewMode !== 'mindmap' || layout.allNodes.length === 0) return;

    let hasFitted = false;

    const tryFit = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 50 && rect.height > 50) {
        fitMindMapToScreen();
        hasFitted = true;
        initialFitDoneRef.current = true;
        lastFittedRootIdRef.current = rootData.id;
      }
    };

    // Immediate attempt
    tryFit();

    // Use ResizeObserver to reliably fit when container achieves layout or resizes
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 50 && entry.contentRect.height > 50) {
          if (!hasFitted || lastFittedRootIdRef.current !== rootData.id) {
            tryFit();
          }
        }
      }
    });

    observer.observe(el);

    const raf = requestAnimationFrame(tryFit);
    const timer = setTimeout(tryFit, 100);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [viewMode, rootData.id, layout.allNodes.length, fitMindMapToScreen]);

  // Keep responsive when window resizes
  useEffect(() => {
    const handleResize = () => {
      fitMindMapToScreen();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [fitMindMapToScreen]);

  // Mouse wheel directly zooms in and out towards cursor without panning or scrolling
  useEffect(() => {
    const el = containerRef.current;
    if (!el || viewMode !== 'mindmap') return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();

      const factor = e.deltaY < 0 ? 1.08 : 0.92;

      setZoom(currentZoom => {
        const nextZoom = Math.min(2.5, Math.max(0.25, Number((currentZoom * factor).toFixed(3))));
        if (nextZoom === currentZoom) return currentZoom;

        const rect = el.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;

        setPan(prevPan => {
          const scale = nextZoom / currentZoom;
          const nextPanX = cx - (cx - prevPan.x) * scale;
          const nextPanY = cy - (cy - prevPan.y) * scale;
          return {
            x: Math.round(nextPanX),
            y: Math.round(nextPanY)
          };
        });

        return nextZoom;
      });
    };

    el.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheelNative);
    };
  }, [viewMode]);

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

  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const exportDropdownRef = useRef<HTMLDivElement>(null);

  const [showLabsDropdown, setShowLabsDropdown] = useState(false);
  const labsDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
        setShowExportDropdown(false);
      }
      if (labsDropdownRef.current && !labsDropdownRef.current.contains(e.target as Node)) {
        setShowLabsDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyMarkdown = () => {
    const md = generateMarkdownOutline(rootData);
    navigator.clipboard.writeText(md);
    showToast('Markdown Outline copied to clipboard!');
  };

  const handleExportMarkdown = () => {
    const outline = generateMarkdownOutline(rootData);
    const fullDoc = `# ${rootData.text}\n\n*Exported from Sankalp Mind Map*\n\n${outline}`;
    const blob = new Blob([fullDoc], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeTitle = rootData.text.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    link.download = `sankalp-mindmap-${safeTitle || 'export'}.md`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Mind Map exported to Markdown (.md) 📄');
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(rootData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeTitle = rootData.text.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
    link.download = `sankalp-mindmap-${safeTitle || 'backup'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Mind Map JSON backup downloaded 💾');
  };

  const handleSaveToNotes = () => {
    const outline = generateMarkdownOutline(rootData);
    const content = `# ${rootData.text}\n\n*Created via Sankalp Xiaomi HyperOS Mind Map*\n\n${outline}`;
    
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
    <div className={`flex flex-col h-full w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] select-none overflow-hidden relative ${className}`}>
      
      {/* DOCKED TOP MIND MAP COMMAND BAR (Clean integrated header, never floats over or slices canvas nodes) */}
      <div className="h-11 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between shrink-0 z-30 gap-2 relative overflow-visible shadow-2xs">
        {/* LEFT: View Mode & Drawer Controls & Shortcut Hint */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Visual / Outline Switcher */}
          <div className="flex items-center ui-segmented p-0.5 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('mindmap')}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'mindmap'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-ink)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Interactive Visual Mind Map Canvas"
            >
              <Share2 size={13} className="rotate-90" />
              <span className="hidden 2xl:inline">Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('outline')}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'outline'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-ink)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Hierarchical Document & Bullet Editor"
            >
              <List size={13} />
              <span className="hidden 2xl:inline">Outline</span>
            </button>
          </div>

          <div className="w-px h-5 bg-[var(--border-default)] mx-0.5 shrink-0" />

          {/* Nodes Drawer Toggle */}
          <button
            type="button"
            onClick={() => setShowNodesDrawer(prev => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              showNodesDrawer
                ? 'ui-badge-accent'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]'
            }`}
            title="Toggle ThoughtFlow Nodes Drawer"
          >
            <ListOrdered size={13} />
            <span className="hidden 2xl:inline">Nodes</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] font-mono font-bold">
              {layout.allNodes.length}
            </span>
          </button>

          {/* Table View Toggle */}
          <button
            type="button"
            onClick={() => setShowSplitTable(prev => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              showSplitTable
                ? 'ui-badge-accent'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]'
            }`}
            title="Toggle Database Table Split View"
          >
            <Columns size={13} />
            <span className="hidden 2xl:inline">Table</span>
          </button>

          {/* Keyboard Shortcuts & Help Popover */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowShortcutsHelp(!showShortcutsHelp)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer select-none"
              title="Keyboard Shortcuts & Editing Guide"
            >
              <HelpCircle size={12} className="text-[var(--accent-ink)]" />
              <span className="hidden 2xl:inline font-mono font-medium">Shortcuts</span>
            </button>

            {showShortcutsHelp && (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-2 left-0 w-72 rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs space-y-2"
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-[var(--border-default)]">
                  <span className="font-bold text-[var(--text-primary)] font-mono text-[11px] uppercase tracking-wider">
                    Mind Map Controls
                  </span>
                  <button 
                    type="button" 
                    aria-label="Close shortcuts guide"
                    onClick={() => setShowShortcutsHelp(false)}
                    className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
                <div className="space-y-1.5 text-[11.5px] font-mono text-[var(--text-secondary)]">
                  <div className="flex items-center justify-between"><kbd className="kbd">Tab</kbd><span>Add child node</span></div>
                  <div className="flex items-center justify-between"><kbd className="kbd">Enter</kbd><span>Add sibling node</span></div>
                  <div className="flex items-center justify-between"><kbd className="kbd">Dbl-Click</kbd><span>Edit node text</span></div>
                  <div className="flex items-center justify-between"><kbd className="kbd">Del / Backspace</kbd><span>Delete node</span></div>
                  <div className="flex items-center justify-between"><kbd className="kbd">Drag &amp; Drop</kbd><span>Reorder / reparent</span></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CENTER: Main Actions Dock */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Templates Popover Dropdown */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowTemplateMenu(prev => !prev)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-all cursor-pointer"
              title="Mind Map Templates"
            >
              <BookOpen size={13} className="text-[var(--accent-ink)]" />
              <span className="hidden 2xl:inline">Templates</span>
              <ChevronDown size={11} className={`transition-transform ${showTemplateMenu ? 'rotate-180' : ''}`} />
            </button>

            {showTemplateMenu && (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1.5 left-0 w-64 rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[var(--border-default)] px-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Mind Map Templates
                  </span>
                  <button
                    type="button"
                    aria-label="Close templates menu"
                    onClick={() => setShowTemplateMenu(false)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 rounded cursor-pointer"
                  >
                    <X size={11} />
                  </button>
                </div>

                {/* Sync Pillars Action */}
                <button
                  type="button"
                  onClick={() => {
                    handleLoadFromLifeOS();
                    setShowTemplateMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 mb-1.5 rounded-xl sankalp-btn-soft text-xs font-bold transition-colors cursor-pointer"
                >
                  <Sparkles size={13} />
                  <span>Sync 4 Life Pillars</span>
                </button>

                {/* Templates List */}
                <div className="max-h-56 overflow-y-auto space-y-0.5">
                  {Object.entries(TEMPLATES).map(([key, t]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setRootData(t.data);
                        setSelectedNodeId(t.data.id);
                        showToast(`Loaded ${t.name}`);
                        setShowTemplateMenu(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-[var(--bg-surface-elevated)] text-left text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <span className="truncate">{t.name}</span>
                      <ChevronRight size={11} className="text-[var(--text-muted)] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AI Generate Button */}
          <button
            type="button"
            onClick={() => setShowAiModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl sankalp-btn-primary text-xs font-bold active:scale-95 transition-all cursor-pointer shrink-0"
            title="AI Mind Map Generator"
          >
            <Sparkles size={12} className="animate-pulse" />
            <span className="hidden 2xl:inline">AI Generate</span>
          </button>

          {/* AI Cognitive Labs Dropdown (Anti-Procrastination, Reasoning, Systems Thinking) */}
          <div className="relative shrink-0" ref={labsDropdownRef}>
            <button
              type="button"
              onClick={() => setShowLabsDropdown(prev => !prev)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-[var(--accent-ink)] hover:bg-[var(--bg-surface-elevated)] transition-all cursor-pointer"
              title="Cognitive & AI Labs: Anti-Procrastination, Reasoning, Systems Thinking"
            >
              <FlaskConical size={13} className="text-[var(--accent-ink)]" />
              <span className="hidden 2xl:inline">AI Labs</span>
              <ChevronDown size={11} className={`transition-transform ${showLabsDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showLabsDropdown && (
              <div 
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full mt-1.5 left-0 w-64 rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="px-2 py-1.5 border-b border-[var(--border-default)] mb-1 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Cognitive Science Labs
                  </span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] font-bold">
                    3 Labs
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowLabsDropdown(false);
                    setShowProcrastinationLab(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer group"
                >
                  <div className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Flame size={13} />
                  </div>
                  <div>
                    <div className="text-[12px] font-bold text-[var(--text-primary)]">Anti-Procrastination</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">Diagnose friction & 2-min micro-starters</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowLabsDropdown(false);
                    setShowReasoningLab(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer group"
                >
                  <div className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Brain size={13} />
                  </div>
                  <div>
                    <div className="text-[12px] font-bold text-[var(--text-primary)]">AI Reasoning Lab</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">Forward & backward chaining deduction</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowLabsDropdown(false);
                    setShowSystemsThinkingLab(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer group"
                >
                  <div className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Workflow size={13} />
                  </div>
                  <div>
                    <div className="text-[12px] font-bold text-[var(--text-primary)]">Systems Thinking</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">Causal loops & iceberg architecture</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Import Markdown / Document */}
          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer shrink-0"
            title="Import Markdown Outline or Notes"
          >
            <FileDown size={13} className="text-[var(--accent-ink)]" />
            <span className="hidden 2xl:inline">Import</span>
          </button>

          {/* 1-Click Export Dropdown */}
          <div className="relative" ref={exportDropdownRef}>
            <button
              type="button"
              onClick={() => setShowExportDropdown(prev => !prev)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer shrink-0"
              title="Export Mind Map to Markdown Outline or JSON"
            >
              <Download size={13} className="text-[var(--accent-ink)]" />
              <span className="hidden 2xl:inline">Export</span>
            </button>
            {showExportDropdown && (
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-xl p-1.5 z-50 animate-in fade-in duration-150">
                <button
                  type="button"
                  onClick={() => { setShowExportDropdown(false); handleExportMarkdown(); }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-left font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                >
                  <FileText size={13} className="text-[var(--accent-ink)]" />
                  <span>Markdown Outline (.md)</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setShowExportDropdown(false); handleCopyMarkdown(); }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-left font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                >
                  <Copy size={13} className="text-sky-500" />
                  <span>Copy Outline to Clipboard</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setShowExportDropdown(false); handleExportJSON(); }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-left font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                >
                  <Download size={13} className="text-amber-500" />
                  <span>Full Backup (.json)</span>
                </button>
              </div>
            )}
          </div>

          {/* Side-Peek Toggle */}
          <button
            type="button"
            aria-label="Toggle side-peek note inspector"
            onClick={() => setShowSidePeek(prev => !prev)}
            className={`p-1.5 rounded-xl transition-all cursor-pointer shrink-0 ${
              showSidePeek
                ? 'ui-badge-accent'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]'
            }`}
            title="Toggle Side-Peek note inspector"
          >
            {showSidePeek ? <PanelRightClose size={13} /> : <PanelRightOpen size={13} />}
          </button>

          {/* Share Button */}
          <button
            type="button"
            aria-label="Share mind map"
            onClick={() => setShowShareModal(true)}
            className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer shrink-0"
            title="Share & Collaborate"
          >
            <Share2 size={13} />
          </button>

          {/* Palette Themes */}
          <div className="flex items-center gap-1 bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl p-1 shrink-0">
            {(Object.keys(COLOR_PALETTES) as ColorTheme[]).map(themeKey => (
              <button
                key={themeKey}
                type="button"
                aria-label={`Use ${COLOR_PALETTES[themeKey].name} canvas palette`}
                onClick={() => setColorTheme(themeKey)}
                className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer ${
                  colorTheme === themeKey ? 'scale-125 ring-2 ring-[var(--accent-primary)]' : 'hover:scale-110 opacity-75'
                }`}
                style={{ backgroundColor: COLOR_PALETTES[themeKey].branches[0] }}
                title={COLOR_PALETTES[themeKey].name}
              />
            ))}
          </div>

          {/* Copy Markdown Button */}
          <button
            type="button"
            aria-label="Copy mind map as Markdown outline"
            onClick={handleCopyMarkdown}
            className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer shrink-0"
            title="Copy as Markdown outline"
          >
            <Copy size={13} />
          </button>

          {/* Save Note Button */}
          <button
            type="button"
            onClick={handleSaveToNotes}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl sankalp-btn-primary text-xs font-bold transition-all cursor-pointer shrink-0"
            title="Save Mind Map to Notes & Knowledge"
          >
            <BookOpen size={12} />
            <span className="hidden 2xl:inline">Save</span>
          </button>
        </div>

        {/* RIGHT: Zoom & Fit Controls (On <2xl screens, floating canvas zoom cluster handles this; on >=2xl both are available) */}
        <div className="hidden 2xl:flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="Zoom in"
            onClick={handleZoomIn}
            className="p-1.5 rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={handleZoomOut}
            className="p-1.5 rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut size={14} />
          </button>
          <div className="px-1.5 py-0.5 text-xs font-mono font-bold text-[var(--text-secondary)] tabular-nums">
            {Math.round(zoom * 100)}%
          </div>
          <button
            type="button"
            aria-label="Fit mind map to center"
            onClick={handleFitView}
            className="p-1.5 rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
            title="Fit to Center"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>

      {/* MIND MAP CONTEXT BAR: Workspace Map vs Note-Specific Mind Maps */}
      <div className="min-h-[36px] border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/85 px-3 sm:px-4 py-1 flex items-center justify-between gap-2 flex-wrap z-20 shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold shrink-0">
            Map Scope:
          </span>
          <button
            type="button"
            onClick={() => onSelectNoteMap?.(null)}
            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
              !activeNoteId
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-2xs'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
            }`}
          >
            Workspace Mind Map
          </button>

          {noteMindMapOptions.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[10.5px] text-[var(--text-muted)] px-1">Note Maps:</span>
              {noteMindMapOptions.slice(0, 6).map((opt) => (
                <button
                  key={opt.noteId}
                  type="button"
                  onClick={() => onSelectNoteMap?.(opt.noteId)}
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer max-w-[190px] truncate ${
                    activeNoteId === opt.noteId
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-2xs'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  }`}
                  title={`${opt.noteTitle} (${opt.branchCount} branches, ${opt.nodeCount} nodes)`}
                >
                  {opt.noteTitle}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {linkedNote && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
              <FileText size={12} className="text-[var(--accent-ink)]" />
              <span className="truncate max-w-[200px]">Linked to: {linkedNote.title}</span>
            </span>
          )}
          {onNavigateToNotes && (
            <button
              type="button"
              onClick={onNavigateToNotes}
              className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] cursor-pointer transition-colors"
            >
              Notes Workspace →
            </button>
          )}
        </div>
      </div>

      {/* MAIN WORKSPACE AREA (SPLIT SCREEN FOR NOTION SIDE-PEEK & DATABASE TABLE) */}
      <div className="flex-1 relative overflow-hidden flex">
        
        {/* Left: ThoughtFlow Nodes Outliner Drawer */}
        {showNodesDrawer && (
          <div className="w-56 sm:w-64 border-r border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-md flex flex-col shrink-0 z-20 animate-in slide-in-from-left-4 duration-200">
            <div className="p-2.5 border-b border-[var(--border-default)] flex items-center justify-between gap-1.5 bg-[var(--bg-surface-elevated)]">
              <button
                type="button"
                aria-label="Collapse nodes drawer"
                onClick={() => setShowNodesDrawer(false)}
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                title="Collapse Nodes Drawer"
              >
                <ArrowLeft size={13} />
              </button>
              <div className="relative flex-1">
                <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={nodeFilterQuery}
                  onChange={(e) => setNodeFilterQuery(e.target.value)}
                  placeholder="Q Nodes"
                  className="w-full pl-6 pr-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[11px] font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)]"
                />
              </div>
              <button
                type="button"
                aria-label="Add node"
                onClick={() => addChildNode(selectedNodeId || rootData.id)}
                className="p-1.5 rounded-lg sankalp-btn-primary transition-colors cursor-pointer"
                title="Add node"
              >
                <Plus size={12} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {filteredNodes.map(node => (
                <div
                  key={node.id}
                  onClick={() => handleSelectAndCenterNode(node.id)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl cursor-pointer text-xs font-semibold transition-all group ${
                    selectedNodeId === node.id
                      ? 'ui-badge-accent font-bold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]'
                  }`}
                  style={{ paddingLeft: `${Math.min(node.depth * 10 + 8, 40)}px` }}
                >
                  <span className="w-3.5 h-3.5 rounded bg-[var(--bg-surface-elevated)] flex items-center justify-center font-mono text-[8px] font-black shrink-0">
                    📄
                  </span>
                  <span className="truncate flex-1 text-[11px]">{node.text}</span>
                  {node.children && node.children.length > 0 && (
                    <span className="text-[9px] px-1 py-0.2 rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] font-mono shrink-0">
                      {node.children.length}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Left Primary View Container (Mind Map Canvas or Outline Editor) */}
        <div className="flex-1 relative overflow-hidden h-full">
          {/* VIEW A: VISUAL MIND MAP (XIAOMI HYPEROS BEZIER TREE) */}
        {viewMode === 'mindmap' && (
          <div
            ref={containerRef}
            className="w-full h-full relative cursor-grab active:cursor-grabbing select-none overflow-hidden"
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
          >
            {/* Clean Distraction-Free Mind Map Canvas Surface */}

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
              {/* SVG CONNECTOR BRANCHES (Organic Bezier Curves & Automatic Arrows) */}
              <svg 
                className="overflow-visible pointer-events-none absolute inset-0 z-0 w-full h-full"
                style={{ width: '100%', height: '100%' }}
              >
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
                    const fullPath = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`;

                    return (
                      <g key={`${node.id}-${child.id}`} className="transition-opacity duration-200">
                        {/* Clean Connecting Branch Bezier Line with zero obstructions */}
                        <path
                          d={fullPath}
                          fill="none"
                          stroke={child.branchColor}
                          strokeWidth={child.depth === 1 ? 3 : child.depth === 2 ? 2.1 : 1.4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={child.depth === 1 ? 0.92 : child.depth === 2 ? 0.76 : 0.56}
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
                const isDragOver = dragOverNodeId === node.id;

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
                    draggable={!isEditing && !isRoot}
                    onDragStart={(e) => {
                      e.stopPropagation();
                      e.dataTransfer.setData('text/plain', node.id);
                      setDraggingNodeId(node.id);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (draggingNodeId && draggingNodeId !== node.id) {
                        setDragOverNodeId(node.id);
                      }
                    }}
                    onDragLeave={(e) => {
                      e.stopPropagation();
                      if (dragOverNodeId === node.id) {
                        setDragOverNodeId(null);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (draggingNodeId && draggingNodeId !== node.id) {
                        handleReparentNode(draggingNodeId, node.id);
                      }
                      setDraggingNodeId(null);
                      setDragOverNodeId(null);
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
                    {/* NODE CONTENT CONTAINER — Explicit Depth Visual & Color Hierarchy */}
                    <div
                      className={`w-full h-full flex items-center justify-between transition-all cursor-pointer ${
                        isRoot
                          ? 'px-5 py-2.5 rounded-full border-2 font-black text-sm sm:text-base tracking-wide flex items-center gap-2'
                          : node.depth === 1
                          ? `px-3.5 py-2 rounded-xl border-[1.5px] font-bold text-[13px] ${
                              isSelected
                                ? 'ring-2 ring-offset-2 ring-offset-[var(--bg-canvas)] shadow-lg scale-[1.02]'
                                : 'hover:scale-[1.02]'
                            }`
                          : node.depth === 2
                          ? `px-3 py-1.5 rounded-xl border font-semibold text-xs ${
                              isSelected
                                ? 'ring-2 ring-offset-2 ring-offset-[var(--bg-canvas)] shadow-md scale-[1.02]'
                                : 'hover:scale-[1.02]'
                            }`
                          : `px-2.5 py-1 rounded-lg border font-medium text-[11.5px] ${
                              isSelected
                                ? 'ring-2 ring-offset-2 ring-offset-[var(--bg-canvas)] shadow-sm scale-[1.02]'
                                : 'hover:scale-[1.01]'
                            }`
                      } ${isDragOver ? 'ring-4 ring-[var(--accent-primary)] ring-offset-2 border-dashed border-[var(--accent-primary)] scale-105 shadow-xl bg-[var(--bg-surface-elevated)]' : ''}`}
                      style={{
                        backgroundColor: isRoot
                          ? (node.branchColor || '#2E7D5B')
                          : node.depth === 1
                          ? hexToRgba(node.branchColor, 0.16)
                          : node.depth === 2
                          ? hexToRgba(node.branchColor, 0.08)
                          : 'var(--bg-surface)',
                        color: isRoot
                          ? '#FFFFFF'
                          : node.depth >= 3
                          ? 'var(--text-secondary)'
                          : 'var(--text-primary)',
                        borderColor: isRoot
                          ? (node.branchColor || '#2E7D5B')
                          : isSelected
                          ? node.branchColor
                          : node.depth === 1
                          ? hexToRgba(node.branchColor, 0.58)
                          : node.depth === 2
                          ? hexToRgba(node.branchColor, 0.30)
                          : 'var(--border-default)',
                        borderLeftWidth: !isRoot ? (node.depth === 1 ? '4px' : node.depth === 2 ? '3px' : '2px') : undefined,
                        borderLeftColor: !isRoot ? node.branchColor : undefined,
                        boxShadow: isRoot
                          ? `0 0 24px ${hexToRgba(node.branchColor || '#2E7D5B', 0.35)}, 0 8px 20px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.28)`
                          : node.depth === 1
                          ? '0 4px 12px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.06)'
                          : node.depth === 2
                          ? 'var(--shadow-sm)'
                          : 'none',
                        outline: isSelected ? `2px solid ${node.branchColor}` : undefined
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
                          className="w-full bg-transparent border-none outline-none text-xs font-bold text-[var(--text-primary)] px-0"
                          autoFocus
                        />
                      ) : (
                        <div className="flex items-center gap-2 min-w-0 flex-1 tracking-tight">
                          <span 
                            className={`rounded-full shrink-0 transition-transform group-hover/node:scale-125 ${
                              isRoot ? 'w-2.5 h-2.5' : node.depth === 1 ? 'w-2.5 h-2.5' : node.depth === 2 ? 'w-2 h-2' : 'w-1.5 h-1.5 opacity-80'
                            }`}
                            style={{ backgroundColor: isRoot ? '#FFFFFF' : node.branchColor }} 
                          />
                          <span
                            className={`whitespace-nowrap select-none ${
                              isRoot
                                ? 'font-extrabold text-sm sm:text-[15px]'
                                : node.depth === 1
                                ? 'font-bold text-[13px]'
                                : node.depth === 2
                                ? 'font-semibold text-xs'
                                : 'font-medium text-[11.5px]'
                            }`}
                          >
                            {node.text}
                          </span>
                          {node.notes && (
                            <button
                              type="button"
                              aria-label="Open node notes in Side-Peek"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSidePeekNodeId(node.id);
                                setShowSidePeek(true);
                              }}
                              className="text-[var(--accent-ink)] opacity-75 hover:opacity-100 hover:scale-110 cursor-pointer shrink-0 transition-all p-0.5" 
                              title="Has notes — Open in Side-Peek"
                            >
                              <FileText size={11} />
                            </button>
                          )}
                        </div>
                      )}

                      {/* THOUGHTFLOW HOVER ACTION BUTTONS */}
                      {!isEditing && (
                        <div className="flex items-center gap-1 ml-1 opacity-0 group-hover/node:opacity-100 transition-opacity shrink-0">
                          <button
                            type="button"
                            aria-label={`Add child under ${node.text}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              addChildNode(node.id);
                            }}
                            className="w-4 h-4 rounded-full sankalp-btn-primary flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                            title="Add child node (+)"
                          >
                            <Plus size={10} strokeWidth={2.5} />
                          </button>

                          <button
                            type="button"
                            aria-label={`More options for ${node.text}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setNodeContextMenuId(nodeContextMenuId === node.id ? null : node.id);
                            }}
                            className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                              nodeContextMenuId === node.id
                                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                                : 'bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                            title="More options / Push to database"
                          >
                            <MoreHorizontal size={10} />
                          </button>
                        </div>
                      )}

                      {/* Collapse / Expand Toggle Button */}
                      {hasChildren && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCollapse(node.id);
                          }}
                          className={`ml-1.5 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                            node.isCollapsed
                              ? 'px-2 py-0.5 min-w-[20px] h-5 bg-amber-500/20 text-amber-500 border border-amber-500/50 hover:bg-amber-500/30 font-bold text-[10px]'
                              : 'w-4 h-4 bg-[var(--bg-surface-elevated)] hover:scale-110'
                          }`}
                          title={node.isCollapsed ? `Expand (${node.children.length} subtopics)` : 'Collapse subtopics'}
                        >
                          {node.isCollapsed ? (
                            <span>{node.children.length}</span>
                          ) : (
                            <span className="w-1.5 h-0.5 bg-current rounded-full" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* DRAG-AND-DROP REPARENTING TOOLTIP INDICATOR */}
                    {isDragOver && (
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full sankalp-btn-primary text-[9px] font-bold shadow-md z-30 animate-pulse pointer-events-none">
                        Drop to move under "{node.text}"
                      </div>
                    )}

                    {/* THOUGHTFLOW NODE CONTEXT DROPDOWN POPOVER */}
                    {nodeContextMenuId === node.id && (
                      <div 
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-full left-0 mt-2 w-64 rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                      >
                        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[var(--border-default)] px-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Node Actions
                          </span>
                          <button
                            type="button"
                            aria-label="Close node actions"
                            onClick={() => setNodeContextMenuId(null)}
                            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 rounded cursor-pointer"
                          >
                            <X size={11} />
                          </button>
                        </div>

                        {/* Quick Editor Actions */}
                        <div className="space-y-1 mb-2 pb-2 border-b border-[var(--border-default)]">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNodeId(node.id);
                              setEditingText(node.text);
                              setNodeContextMenuId(null);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[var(--bg-surface-elevated)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
                          >
                            <Edit3 size={13} className="text-[var(--accent-ink)]" />
                            <span>Edit Node Text</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              addChildNode(node.id);
                              setNodeContextMenuId(null);
                            }}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[var(--bg-surface-elevated)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
                          >
                            <Plus size={13} className="text-[var(--accent-ink)]" />
                            <span>Add Child Subtopic</span>
                          </button>
                          {!isRoot && (
                            <button
                              type="button"
                              onClick={() => {
                                deleteNode(node.id);
                                setNodeContextMenuId(null);
                              }}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-rose-500/10 text-xs font-semibold text-rose-500 transition-colors cursor-pointer"
                            >
                              <Trash2 size={13} />
                              <span>Delete Node</span>
                            </button>
                          )}
                        </div>

                        <div className="px-1 pb-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5 font-mono">
                            <Brain size={12} />
                            Sync to Second Brain
                          </span>
                        </div>

                        <div className="space-y-1">
                          {NOTION_DATABASE_TARGETS.map(target => {
                            const IconComponent = target.id === 'db-articles' ? Brain : target.id === 'db-tasks' ? Briefcase : target.id === 'db-videos' ? Workflow : FileText;
                            return (
                              <button
                                key={target.id}
                                type="button"
                                onClick={() => handlePushNodeToTargetDatabase(node, target)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[var(--bg-surface-elevated)] text-left transition-colors cursor-pointer group"
                              >
                                <div className="w-5 h-5 rounded-lg ui-icon-accent flex items-center justify-center shrink-0">
                                  <IconComponent size={11} />
                                </div>
                                <div className="flex-1 truncate">
                                  <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] truncate">
                                    {target.name}
                                  </div>
                                  <div className="text-[10px] text-[var(--text-muted)] capitalize">
                                    {target.pillar} • {target.type}
                                  </div>
                                </div>
                                <ChevronRight size={12} className="text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-1.5 mt-1.5 border-t border-[var(--border-default)] flex items-center justify-between px-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSidePeekNodeId(node.id);
                              setShowSidePeek(true);
                              setNodeContextMenuId(null);
                            }}
                            className="text-[11px] font-bold text-[var(--accent-ink)] hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <PanelRightOpen size={11} />
                            <span>Side-Peek</span>
                          </button>
                          {!isRoot && (
                            <button
                              type="button"
                              onClick={() => {
                                deleteNode(node.id);
                                setNodeContextMenuId(null);
                              }}
                              className="text-[11px] text-rose-500 hover:underline cursor-pointer flex items-center gap-1"
                            >
                              <Trash2 size={11} />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* HOVER QUICK CONTROLS (Side-Peek / Add Child / Add Sibling / Delete) */}
                    {isSelected && !isEditing && (
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[var(--popover)] border border-[var(--border-default)] shadow-md text-xs z-30 animate-in fade-in zoom-in-95 duration-100 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSidePeekNodeId(node.id);
                            setShowSidePeek(true);
                          }}
                          className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--text-primary)] text-[var(--bg-base)] hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                          title="View Notion contents in Side-Peek"
                        >
                          <PanelRightOpen size={10} />
                          <span>Peek</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addChildNode(node.id);
                          }}
                          className="px-2 py-0.5 rounded-full text-[11px] font-bold sankalp-btn-primary transition-colors flex items-center gap-1 cursor-pointer"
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
                            className="px-2 py-0.5 rounded-full text-[11px] font-semibold hover:bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                            title="Add Sibling (Enter)"
                          >
                            <span>Sibling</span>
                          </button>
                        )}

                        <button
                          type="button"
                          aria-label="Edit node text"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingNodeId(node.id);
                            setEditingText(node.text);
                          }}
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded cursor-pointer"
                          title="Edit Text (F2 / Space)"
                        >
                          <Edit3 size={11} />
                        </button>

                        <button
                          type="button"
                          aria-label="Open Side-Peek Note Inspector"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSidePeekNodeId(node.id);
                            setShowSidePeek(true);
                          }}
                          className="p-1 text-[var(--accent-ink)] hover:opacity-80 rounded cursor-pointer"
                          title="Open Side-Peek Note Inspector"
                        >
                          <FileText size={11} />
                        </button>

                        {!isRoot && (
                          <button
                            type="button"
                            aria-label="Delete node"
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

              {/* FLOATING ACTIVE NODE FUNCTION EDITOR BAR */}
              {selectedNodeId && (() => {
                const selectedNode = layout.allNodes.find(n => n.id === selectedNodeId);
                if (!selectedNode) return null;

                const COLOR_SWATCHES = [
                  { name: 'Emerald', hex: '#10B981' },
                  { name: 'Sky', hex: '#0284C7' },
                  { name: 'Purple', hex: '#8B5CF6' },
                  { name: 'Amber', hex: '#F59E0B' },
                  { name: 'Rose', hex: '#F43F5E' },
                  { name: 'Indigo', hex: '#6366F1' },
                  { name: 'Slate', hex: '#64748B' }
                ];

                return (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[var(--popover)]/95 backdrop-blur-md border border-[var(--border-default)] rounded-2xl shadow-2xl px-4 py-2 flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-150 max-w-[94vw] overflow-x-auto"
                  >
                    <div className="flex items-center gap-2 pr-2.5 border-r border-[var(--border-default)] shrink-0">
                      <span className="text-xs font-bold text-[var(--text-primary)] max-w-[120px] truncate">
                        {selectedNode.text}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full ui-badge-accent font-mono font-bold">
                        L{selectedNode.depth}
                      </span>
                    </div>

                    {/* Color Swatches */}
                    <div className="flex items-center gap-1.5 pr-2.5 border-r border-[var(--border-default)] shrink-0">
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider font-mono mr-0.5">Color:</span>
                      {COLOR_SWATCHES.map(color => (
                        <button
                          key={color.hex}
                          type="button"
                          aria-label={`Set node color ${color.name}`}
                          onClick={() => {
                            setRootData(prev => updateNodeRecursively(prev, selectedNode.id, n => ({ ...n, branchColor: color.hex, color: color.hex })));
                            showToast(`Color updated to ${color.name}`);
                          }}
                          className="w-4 h-4 rounded-full border border-[var(--border-strong)] hover:scale-125 transition-transform cursor-pointer"
                          style={{ backgroundColor: color.hex }}
                          title={`Set node color: ${color.name}`}
                        />
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => addChildNode(selectedNode.id)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl sankalp-btn-primary text-xs font-bold transition-colors cursor-pointer"
                        title="Add Child Node (Tab)"
                      >
                        <Plus size={12} />
                        <span>Child</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => addSiblingNode(selectedNode.id)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-bold transition-colors cursor-pointer"
                        title="Add Sibling Node (Enter)"
                      >
                        <ArrowRight size={12} />
                        <span>Sibling</span>
                      </button>

                      <button
                        type="button"
                        aria-label="Edit node label"
                        onClick={() => {
                          setEditingNodeId(selectedNode.id);
                          setEditingText(selectedNode.text);
                        }}
                        className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                        title="Edit Node Label"
                      >
                        <Edit3 size={13} />
                      </button>

                      <button
                        type="button"
                        aria-label="Open Markdown notes"
                        onClick={() => {
                          setSidePeekNodeId(selectedNode.id);
                          setShowSidePeek(true);
                        }}
                        className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--accent-ink)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                        title="Open Full Markdown Notes"
                      >
                        <FileText size={13} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePushNodeToTargetDatabase(selectedNode, NOTION_DATABASE_TARGETS[0])}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 text-xs font-bold transition-colors cursor-pointer border border-sky-500/20"
                        title="Sync node and sub-tree directly into Second Brain Notes"
                      >
                        <Brain size={12} />
                        <span>Sync to Second Brain</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await addItem({
                            title: selectedNode.text,
                            body: selectedNode.notes || `Created from Mind Map node "${selectedNode.text}"`,
                            pillar: (selectedNode.pillar as any) || 'mental',
                            quadrant: 'do',
                            status: 'todo',
                            type: 'task',
                            tags: ['mindmap-task']
                          });
                          showToast(`Created task "${selectedNode.text}" in Q1 Dashboard! ✅`);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl status-badge-success hover:opacity-85 text-xs font-bold transition-colors cursor-pointer"
                        title="Create Actionable Task from this node directly in your Dashboard Q1"
                      >
                        <CheckSquare size={12} />
                        <span>+ Task</span>
                      </button>

                      {selectedNode.depth > 0 && (
                        <button
                          type="button"
                          aria-label="Delete selected node"
                          onClick={() => deleteNode(selectedNode.id)}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Delete Node (Delete)"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}

                      <button
                        type="button"
                        aria-label="Close floating inspector"
                        onClick={() => setSelectedNodeId(null)}
                        className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer ml-0.5"
                        title="Close Inspector"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* XIAOMI HYPEROS FLOATING CANVAS DOCK (Image 1 Parity) */}
            <div className="absolute bottom-5 left-5 z-30 flex items-center gap-2 pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  if (selectedNodeId && selectedNodeId !== rootData.id) {
                    deleteNode(selectedNodeId);
                  }
                }}
                disabled={!selectedNodeId || selectedNodeId === rootData.id}
                className="p-3 rounded-full bg-black/50 hover:bg-black/75 dark:bg-white/10 dark:hover:bg-white/20 text-slate-300 hover:text-rose-400 disabled:opacity-25 disabled:pointer-events-none transition-all backdrop-blur-md border border-white/10 shadow-lg cursor-pointer"
                title={selectedNodeId && selectedNodeId !== rootData.id ? "Delete selected topic" : "Select a topic to delete"}
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="absolute bottom-5 right-5 z-30 flex items-center gap-1 p-1 rounded-full bg-black/50 hover:bg-black/70 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-white/10 shadow-lg pointer-events-auto">
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-2.5 rounded-full text-slate-200 hover:text-white hover:bg-white/15 transition-all cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-2.5 rounded-full text-slate-200 hover:text-white hover:bg-white/15 transition-all cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <button
                type="button"
                onClick={handleFitView}
                className="p-2.5 rounded-full text-slate-200 hover:text-white hover:bg-white/15 transition-all cursor-pointer"
                title="Fit to Screen"
              >
                <Maximize2 size={15} />
              </button>
            </div>

          </div>
        )}

        {/* VIEW B: HIERARCHICAL OUTLINE VIEW */}
        {viewMode === 'outline' && (
          <div className="w-full h-full overflow-y-auto p-6 max-w-3xl mx-auto">
            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-[var(--border-default)] gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <span>{rootData.text}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full ui-badge-accent font-mono">
                      {outlineStyle === 'notion-toggles' ? 'Nested Toggles' : 'Outline'}
                    </span>
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {outlineStyle === 'notion-toggles' 
                      ? 'Method 1: Collapsible heading toggles with nested supporting notes and databases'
                      : 'Clean indented bullet list with live bidirectional mind map sync'}
                  </p>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  {/* Outline Style Selector */}
                  <div className="flex items-center ui-segmented p-0.5 rounded-xl text-xs">
                    <button
                      type="button"
                      onClick={() => setOutlineStyle('notion-toggles')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        outlineStyle === 'notion-toggles'
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-ink)] shadow-2xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      title="Collapsible /toggle heading blocks"
                    >
                      ▶ Nested Toggles
                    </button>
                    <button
                      type="button"
                      onClick={() => setOutlineStyle('standard')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        outlineStyle === 'standard'
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-ink)] shadow-2xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      title="Standard indented bullet list"
                    >
                      • Simple List
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setViewMode('mindmap')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
                  >
                    <Share2 size={13} className="rotate-90" />
                    <span>Back to Mind Map</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addChildNode(rootData.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl sankalp-btn-primary text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    <Plus size={13} />
                    <span>Add Topic</span>
                  </button>
                </div>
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
                    onOpenSidePeek={(id) => {
                      setSidePeekNodeId(id);
                      setShowSidePeek(true);
                    }}
                    isNotionToggleStyle={outlineStyle === 'notion-toggles'}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        </div>

        {/* RIGHT A: NOTION DATABASE TABLE SPLIT-VIEW */}
        {showSplitTable && (
          <div className="w-full sm:w-[360px] md:w-[420px] lg:w-[480px] h-full shrink-0 border-l border-[var(--border-default)] animate-in slide-in-from-right-4 duration-200">
            <NotionDatabaseTableView
              rootNode={rootData}
              selectedNodeId={selectedNodeId}
              onSelectNode={handleSelectAndCenterNode}
              onOpenSidePeek={(id) => {
                setSidePeekNodeId(id);
                setShowSidePeek(true);
              }}
              onAddChild={addChildNode}
              onDeleteNode={deleteNode}
              onUpdateText={(id, txt) => {
                setRootData(prev => updateNodeRecursively(prev, id, n => ({ ...n, text: txt })));
              }}
              onUpdateStatus={handleUpdateNodeStatus}
              onPushAllToDatabase={() => {
                handlePushNodeToTargetDatabase(rootData, NOTION_DATABASE_TARGETS[0]);
              }}
              onClose={() => setShowSplitTable(false)}
            />
          </div>
        )}

        {/* NOTION SIDE-PEEK DRAWER */}
        {showSidePeek && (
          <NotionSidePeekPanel
            node={activeSidePeekNode}
            breadcrumbs={breadcrumbs}
            onClose={() => setShowSidePeek(false)}
            onUpdateTitle={(id, newTitle) => {
              setRootData(prev => updateNodeRecursively(prev, id, n => ({ ...n, text: newTitle })));
            }}
            onUpdateNotes={(id, newNotes) => {
              setRootData(prev => updateNodeRecursively(prev, id, n => ({ ...n, notes: newNotes })));
            }}
            onUpdateProperty={(id, prop, val) => {
              setRootData(prev => updateNodeRecursively(prev, id, n => ({ ...n, [prop]: val })));
            }}
            onPushToDatabase={handlePushToDatabaseRecursive}
            onOpenInNotes={(noteId, title) => {
              showToast(`Note "${title || noteId}" synced to Second Brain!`);
            }}
          />
        )}
      </div>

      {/* FEEDBACK TOAST */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[var(--text-primary)] text-[var(--bg-base)] text-xs font-bold shadow-xl animate-in fade-in slide-in-from-top-2 duration-150 flex items-center gap-2">
          <Check size={14} className="text-[var(--status-success)]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* NOTION PAGES & DATABASE IMPORTER MODAL */}
      {showImportModal && (
        <NotionImporterModal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          onImportItem={handleImportSingleItem}
          onImportAllAsStarMap={handleImportAllAsStarMap}
          onSelectTemplate={(key) => {
            if (TEMPLATES[key]) {
              setRootData(TEMPLATES[key].data);
              setSelectedNodeId(TEMPLATES[key].data.id);
              showToast(`Loaded ${TEMPLATES[key].name}!`);
            }
          }}
          onImportPastedText={(text) => {
            const parsed = parseRawTextToMindMap('Notion Workspace Outline', text);
            setRootData(parsed);
            setSelectedNodeId(parsed.id);
            showToast('Converted Notion outline into Mind Map!');
          }}
        />
      )}

      {/* NOTION SHARE & /embed MODAL */}
      {showShareModal && (
        <NotionShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          showCollabCursors={showCollabCursors}
          onToggleCollabCursors={setShowCollabCursors}
          rootTitle={rootData.text}
        />
      )}

      {/* AI COGNITIVE REASONING LAB MODAL */}
      {showReasoningLab && (
        <AIReasoningLabModal
          isOpen={showReasoningLab}
          onClose={() => setShowReasoningLab(false)}
          onLoadAsMindMap={(data) => {
            setRootData(data);
            setSelectedNodeId(data.id);
            showToast('Loaded AI Hierarchical Learning & Chaining Mind Map!');
          }}
          onSaveToNotes={onSaveAsNote}
        />
      )}

      {/* AI MIND MAP GENERATOR MODAL */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-mindmap-modal-title"
            className="w-full max-w-xl bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-default)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between bg-[var(--bg-surface-elevated)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl ui-icon-accent flex items-center justify-center">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 id="ai-mindmap-modal-title" className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <span>AI Mind Map Generator</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full ui-badge-accent">
                      Xiaomi HyperOS Engine
                    </span>
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Transform dense specifications, documents, or prompts into structured mind maps
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close AI Mind Map Generator"
                onClick={() => setShowAiModal(false)}
                className="min-w-[32px] min-h-[32px] flex items-center justify-center p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Topic / Prompt */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Concept, Product, or Subject
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g. Xiaomi Ecosystem Overview, Q4 Product Launch, System Architecture..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors"
                    autoFocus
                  />
                </div>
              </div>

              {/* Quick Topic Chips */}
              <div>
                <span className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-2">
                  Quick Presets:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Hierarchical Learning & Chaining in AI',
                    'Xiaomi Ecosystem Overview',
                    'Xiaomi 14 Ultra Camera & Specs',
                    'Project Planning & Milestones',
                    'System Architecture & Cloud APIs',
                    'Go-To-Market Growth Strategy',
                    'Sankalp 5 Life Pillars'
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAiTopic(preset)}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                        aiTopic === preset
                          ? 'sankalp-btn-primary border-transparent font-bold shadow-xs'
                          : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Document Ingestion / Raw Markdown */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    <FileText size={13} />
                    <span>Or Ingest Raw Specs / Document (Optional)</span>
                  </label>
                  {aiRawDoc && (
                    <button
                      type="button"
                      onClick={() => setAiRawDoc('')}
                      className="text-[11px] text-rose-500 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <textarea
                  value={aiRawDoc}
                  onChange={(e) => setAiRawDoc(e.target.value)}
                  rows={4}
                  placeholder="Paste raw markdown notes, product manuals, bullet lists (- or *), or technical documentation here. The engine will parse headers, sub-points, and specs directly into branch nodes..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors resize-none"
                />
              </div>

              {/* Tree Depth / Detail Level */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Depth & Structure Detail
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAiDepth('standard')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      aiDepth === 'standard'
                        ? 'ui-badge-accent font-bold'
                        : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="text-xs font-bold">Standard Blueprint</div>
                    <div className="text-[11px] font-normal opacity-80">2–3 levels, clean & concise overview</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiDepth('deep')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      aiDepth === 'deep'
                        ? 'ui-badge-accent font-bold'
                        : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="text-xs font-bold">Deep Dive Analysis</div>
                    <div className="text-[11px] font-normal opacity-80">3–4 levels, exhaustive breakdown</div>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[var(--border-default)] flex items-center justify-end gap-2 bg-[var(--bg-surface-elevated)]">
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                className="px-4 py-2 rounded-xl border border-[var(--border-default)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteAiGeneration}
                disabled={isGenerating}
                className="flex items-center gap-2 px-5 py-2 rounded-xl sankalp-btn-primary text-xs font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>Synthesizing Mind Map...</span>
                  </>
                ) : (
                  <>
                    <Wand2 size={13} />
                    <span>Generate Mind Map</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Cognitive Reasoning Lab Modal (Unit 2 / Forward & Backward Chaining) */}
      {showReasoningLab && (
        <AIReasoningLabModal
          isOpen={showReasoningLab}
          onClose={() => setShowReasoningLab(false)}
          onLoadAsMindMap={(data) => {
            setRootData(data);
            setShowReasoningLab(false);
            showToast('Loaded AI Reasoning & Chaining Architecture into Mind Map! 🧠');
          }}
          onSaveToNotes={async (title, content) => {
            await addItem({
              title,
              body: content,
              type: 'note',
              pillar: 'mental',
              tags: ['ai-reasoning', 'hierarchical-learning', 'chaining', 'unit-2']
            });
            showToast(`Saved "${title}" into your Sankalp Notes! 📝`);
          }}
        />
      )}

      {/* Procrastination to Productivity Science Lab Modal */}
      {showProcrastinationLab && (
        <Suspense fallback={null}>
          <ProcrastinationLabModal
            isOpen={showProcrastinationLab}
            onClose={() => setShowProcrastinationLab(false)}
            onLoadAsMindMap={(data) => {
              setRootData(data);
              setShowProcrastinationLab(false);
              showToast('Loaded Psychology of Procrastination into Mind Map! ⚡');
            }}
            onSaveToNotes={async (title, content) => {
              await addItem({
                title,
                body: content,
                type: 'note',
                pillar: 'mental',
                tags: ['procrastination', 'psychology', 'productivity', 'emotion-regulation', 'neuroscience']
              });
              showToast(`Saved "${title}" to your Notes & Knowledge! 📝`);
            }}
            onStartFocus={(taskTitle) => {
              setShowProcrastinationLab(false);
              showToast(`Focus initiated on "${taskTitle}"! 🚀`);
            }}
          />
        </Suspense>
      )}

      {/* Systems Thinking Lab Modal (See the Whole. Solve the Real.) */}
      {showSystemsThinkingLab && (
        <SystemsThinkingLabModal
          isOpen={showSystemsThinkingLab}
          onClose={() => setShowSystemsThinkingLab(false)}
          onLoadAsMindMap={(data) => {
            setRootData(data);
            setSelectedNodeId(data.id);
            setShowSystemsThinkingLab(false);
            showToast('Loaded Systems Thinking Architecture into Mind Map! 🌐');
          }}
          onSaveToNotes={async (title, content) => {
            await addItem({
              title,
              body: content,
              type: 'note',
              pillar: 'mental',
              tags: ['systems-thinking', 'mental-models', 'iceberg-model', 'flow-management']
            });
            showToast(`Saved "${title}" into your Sankalp Notes! 📝`);
          }}
        />
      )}
    </div>
  );
};

// OUTLINE ITEM NODE SUB-COMPONENT (Supports both Notion Toggles and Clean Outline)
interface OutlineItemProps {
  node: MindMapNodeData;
  level: number;
  onAddChild: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateText: (id: string, text: string) => void;
  onOpenSidePeek: (id: string) => void;
  isNotionToggleStyle?: boolean;
}

const OutlineItemNode: React.FC<OutlineItemProps> = ({
  node,
  level,
  onAddChild,
  onDelete,
  onUpdateText,
  onOpenSidePeek,
  isNotionToggleStyle = true
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [val, setVal] = useState(node.text);
  const [isExpanded, setIsExpanded] = useState(!node.isCollapsed);

  const hasChildren = node.children && node.children.length > 0;

  return (
    <div 
      style={{ marginLeft: isNotionToggleStyle ? `${(level - 1) * 16}px` : `${(level - 1) * 20}px` }} 
      className={`space-y-1 ${isNotionToggleStyle && level > 1 ? 'border-l-2 border-[var(--border-default)] pl-2.5 my-1' : ''}`}
    >
      <div className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[var(--bg-surface-elevated)] group transition-colors">
        
        {/* Toggle Arrow or Bullet Point */}
        {isNotionToggleStyle ? (
          <button
            type="button"
            aria-label={isExpanded ? 'Collapse toggle' : 'Expand toggle'}
            onClick={() => setIsExpanded(prev => !prev)}
            className="w-4 h-4 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-transform cursor-pointer shrink-0"
            title={isExpanded ? 'Collapse toggle' : 'Expand toggle'}
          >
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown size={13} className="text-[var(--accent-ink)]" />
              ) : (
                <ChevronRight size={13} />
              )
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-strong)]" />
            )}
          </button>
        ) : (
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
        )}

        {/* Notion Page Icon */}
        {isNotionToggleStyle && (
          <span className="w-4 h-4 rounded bg-[var(--bg-surface-elevated)] flex items-center justify-center font-mono text-[9px] font-black shrink-0">
            📄
          </span>
        )}
        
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
            className="flex-1 bg-transparent border-b border-[var(--border-focus)] text-xs font-bold text-[var(--text-primary)] px-1 outline-none"
            autoFocus
          />
        ) : (
          <div className="flex-1 flex items-center gap-2 cursor-pointer" onClick={() => setIsEditing(true)}>
            <span 
              className={`truncate tracking-tight ${
                isNotionToggleStyle && level === 1
                  ? 'text-sm font-black text-[var(--text-primary)]'
                  : isNotionToggleStyle && level === 2
                  ? 'text-xs font-bold text-[var(--text-primary)]'
                  : 'text-xs font-semibold text-[var(--text-secondary)]'
              }`}
            >
              {node.text}
            </span>

            {node.arrowLabel && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 font-bold">
                {node.arrowLabel}
              </span>
            )}

            {node.notes && (
              <span 
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSidePeek(node.id);
                }}
                className="text-[10px] opacity-70 hover:opacity-100" 
                title="Has Notes (Click to open Side-Peek)"
              >
                📝
              </span>
            )}
          </div>
        )}

        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          <button
            type="button"
            aria-label={`Open ${node.text} in Side-Peek`}
            onClick={() => onOpenSidePeek(node.id)}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded cursor-pointer"
            title="Open Side-Peek"
          >
            <PanelRightOpen size={12} />
          </button>
          <button
            type="button"
            aria-label={`Add subtopic to ${node.text}`}
            onClick={() => onAddChild(node.id)}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-ink)] rounded cursor-pointer"
            title="Add Subtopic"
          >
            <Plus size={12} />
          </button>
          <button
            type="button"
            aria-label={`Edit ${node.text}`}
            onClick={() => setIsEditing(true)}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded cursor-pointer"
            title="Edit"
          >
            <Edit3 size={12} />
          </button>
          <button
            type="button"
            aria-label={`Delete ${node.text}`}
            onClick={() => onDelete(node.id)}
            className="p-1 text-[var(--text-muted)] hover:text-rose-500 rounded cursor-pointer"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Supporting Content Box */}
      {isNotionToggleStyle && node.notes && isExpanded && (
        <div className="ml-6 my-1 p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border-l-2 border-[var(--accent-primary)] text-xs text-[var(--text-secondary)] font-sans space-y-1">
          <div className="line-clamp-2 text-[11px] leading-relaxed opacity-85">
            {node.notes}
          </div>
          <button
            type="button"
            onClick={() => onOpenSidePeek(node.id)}
            className="text-[10px] font-bold text-[var(--accent-ink)] hover:underline cursor-pointer"
          >
            View in Side-Peek →
          </button>
        </div>
      )}

      {/* Recursive Children (Rendered if expanded) */}
      {(!isNotionToggleStyle || isExpanded) && node.children && node.children.map(child => (
        <OutlineItemNode
          key={child.id}
          node={child}
          level={level + 1}
          onAddChild={onAddChild}
          onDelete={onDelete}
          onUpdateText={onUpdateText}
          onOpenSidePeek={onOpenSidePeek}
          isNotionToggleStyle={isNotionToggleStyle}
        />
      ))}
    </div>
  );
};

export default HyperMindMapView;
