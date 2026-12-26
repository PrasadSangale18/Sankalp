import type { Item } from '../types';
import { PILLARS, QUADRANTS } from '../theme/tokens';

export type PromptTemplate = 
  | 'task_management'
  | 'goal_setting'
  | 'time_management'
  | 'brainstorming'
  | 'decision_making'
  | 'breakdown'
  | 'schedule'
  | 'first_principles'
  | 'blockers';

export interface PromptOptions {
  scope: 'today' | 'open' | 'pillar' | 'all' | 'single';
  template: PromptTemplate;
  task?: Item;
  customInstructions?: string;
}

/**
 * Generates an executive-grade prompt for external AI models (ChatGPT, Claude, Gemini, DeepSeek)
 * tailored to Task Management, Goal Setting, Time Management, Brainstorming, and Decision Making.
 */
export function generateExternalAIPrompt(
  items: Item[],
  options: PromptOptions
): string {
  const { scope, template, task, customInstructions } = options;

  let targetItems: Item[] = [];

  if (scope === 'single' && task) {
    targetItems = task.isPrivate ? [] : [task];
  } else if (scope === 'today') {
    const todayStart = new Date().setHours(0, 0, 0, 0);
    const todayEnd = new Date().setHours(23, 59, 59, 999);
    targetItems = items.filter(i => 
      i.type === 'task' && 
      !i.deletedAt && 
      !i.isPrivate &&
      i.status !== 'done' && 
      (i.isPriority || i.priority === 'critical' || i.priority === 'high' || (i.deadline && i.deadline >= todayStart && i.deadline <= todayEnd) || i.quadrant === 'do')
    );
    if (targetItems.length === 0) {
      targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isPrivate && i.status !== 'done').slice(0, 5);
    }
  } else if (scope === 'open') {
    targetItems = items.filter(i => i.type === 'task' && !i.deletedAt && !i.isPrivate && i.status !== 'done');
  } else {
    targetItems = items.filter(i => !i.deletedAt && !i.isPrivate);
  }

  const itemsFormatted = targetItems.map((item, idx) => {
    const pillarName = PILLARS.find(p => p.id === item.pillar)?.name || 'General';
    const quadrantLabel = QUADRANTS.find(q => q.id === item.quadrant)?.name || 'Tasks';
    const priority = item.priority || (item.isPriority ? 'high' : 'normal');
    const est = item.estMinutes ? `${item.estMinutes}m` : 'unestimated';
    const due = item.deadline ? `due: ${new Date(item.deadline).toISOString().split('T')[0]}` : 'no deadline';

    let details = `${idx + 1}. [${item.type.toUpperCase()}] "${item.title}"\n   - Pillar: ${pillarName} | Quadrant: ${quadrantLabel} | Priority: ${priority.toUpperCase()} | Time: ${est} | ${due}`;
    if (item.body) {
      details += `\n   - Context / Notes: ${item.body.replace(/\n/g, ' ')}`;
    }
    return details;
  }).join('\n\n');

  // 1. TASK MANAGEMENT
  if (template === 'task_management' || template === 'breakdown') {
    return `# AI TASK MANAGEMENT & DECOMPOSITION ARCHITECTURE PROMPT

Act as an Elite Chief of Staff, Agile Project Manager, and First-Principles Task Decomposition Specialist.

I am providing you with active tasks exported from **Sankalp**.
Your mission is to resolve task ambiguity, eliminate cognitive friction, and produce an ultra-clear, sequenced atomic execution plan.

## TARGET TASKS & WORKLOAD:
${itemsFormatted || 'No tasks provided.'}

${customInstructions ? `## USER CONSTRAINTS & PREFERENCES:\n${customInstructions}\n` : ''}

## REQUIRED OUTPUT FRAMEWORK:
1. **Desired Outcome & Definition of Done:** What exact measurable criteria declare each task 100% finished?
2. **80/20 High-Leverage Focus:** Identify the single 20% deliverable that unlocks 80% of tangible progress.
3. **Atomic Sub-tasks (15–45 minutes each):**
   - Provide an ordered checklist of sub-tasks.
   - For each sub-task specify: [Estimated Duration], [Eisenhower Action: DO / DECIDE / DELEGATE], and [Immediate Physical Action].
4. **Pre-Mortem & Potential Blockers:** What could cause procrastination or execution delays, and how should I mitigate it immediately?
5. **Immediate 2-Minute Momentum Starter:** The exact micro-action I should do right now in 120 seconds to enter flow state.

Format the response in clean, executive-ready Markdown with checkboxes.`;
  }

  // 2. GOAL SETTING
  if (template === 'goal_setting') {
    return `# EXECUTIVE GOAL SETTING & OKR ROADMAP PROMPT

Act as a Principal Strategy Advisor and Executive Performance Coach specializing in OKRs (Objectives and Key Results) and High-Leverage Strategic Planning.

Here is my active workload, goals, and knowledge base from **Sankalp**:

## WORKLOAD & ASPIRATIONS:
${itemsFormatted || 'No items provided.'}

${customInstructions ? `## STRATEGIC GOALS & AMBITIONS:\n${customInstructions}\n` : ''}

## REQUIRED GOAL ARCHITECTURE:
1. **Objective Synthesis (Inspiring & Qualitative):** Define 1–3 clear, high-impact Objectives across relevant life/work pillars.
2. **Key Results (Quantitative & Measurable):** For each Objective, articulate 3 Key Results with baseline, target metrics, and verification methods.
3. **Goal-to-Task Pipeline:** Bridge high-level goals into 14-day execution sprints with concrete project milestones.
4. **Inversion Analysis (Charlie Munger Principle):** What specific habits, behaviors, or distractions would guarantee failure? How will I prevent them?
5. **Weekly Cadence & Review Scorecard:** How should I score progress every Sunday evening to maintain momentum?

Format the output with clear headers, tables, and milestone timelines.`;
  }

  // 3. TIME MANAGEMENT
  if (template === 'time_management' || template === 'schedule') {
    return `# EXECUTIVE TIME-BLOCKED DAILY SCHEDULE & CIRCADIAN ALIGNMENT PROMPT

Act as an Elite Productivity Coach and Circadian Chronobiology Specialist.

Here is my active workload exported from **Sankalp**:

## TODAY'S ACTIVE WORKLOAD:
${itemsFormatted || 'No tasks provided.'}

${customInstructions ? `## DAILY CONSTRAINTS & ROUTINE:\n${customInstructions}\n` : ''}

## TIME MANAGEMENT ARCHITECTURE:
1. **Circadian Energy Calibration:**
   - Morning (Peak Alertness): Allocate to high-cognitive-load, critical deep work (Eisenhower Q1 / Q2).
   - Midday (Downturn): Tactical breaks, movement, hydration.
   - Afternoon (Secondary Window): Collaborative tasks, administrative processing, review.
2. **Deep Work Ultra-Blocks (90 min max):**
   - Strictly cap deep work to 4 hours per day to prevent cognitive burnout.
   - Insert mandatory 15-minute buffers between blocks.
3. **Parkinson's Law Time Boxing:** Set tight, realistic time limits to prevent task expansion.
4. **Executive Schedule Table:**
   - Time Slot | Task Title | Energy Level | Quadrant | Focus Mode (Deep / Shallow)

Format the schedule in an organized markdown table ready to paste into my daily planner.`;
  }

  // 4. BRAINSTORMING
  if (template === 'brainstorming') {
    return `# FIRST-PRINCIPLES BRAINSTORMING & LATERAL IDEATION PROMPT

Act as a World-Class Innovation Architect, Design Thinking Facilitator, and Lateral Ideation Expert.

Here are the concepts, ideas, and challenges from **Sankalp**:

## CURRENT CONCEPTS & CONTEXT:
${itemsFormatted || 'No context provided.'}

${customInstructions ? `## BRAINSTORMING PROMPT / PROBLEM STATEMENT:\n${customInstructions}\n` : ''}

## DIVERGENT-TO-CONVERGENT IDEATION PROTOCOL:
1. **First-Principles Deconstruction:** Strip the problem down to fundamental truths and physics. What assumptions are we falsely accepting?
2. **SCAMPER Exploration:**
   - **S**ubstitute: What components or steps can be swapped?
   - **C**ombine: What unrelated disciplines or features can be merged?
   - **A**dapt: What works in another industry that we can borrow?
   - **M**odify/Magnify: What happens if we scale this 10x or reduce it 10x?
   - **P**ut to another use: How can this solve an adjacent problem?
   - **E**liminate: What happens if we remove the most complex element?
   - **R**everse: How would our competitor or opposite approach this?
3. **Mind Map Architecture:** Organize the resulting ideas into 3 core conceptual branches (Immediate Bets, High-Risk Moonshots, Counter-Intuitive Hacks).
4. **Top 3 Actionable Prototypes:** Which 3 ideas should be tested within the next 48 hours with minimal effort?

Deliver creative, non-obvious, high-conviction ideas formatted in clean Markdown.`;
  }

  // 5. DECISION MAKING
  if (template === 'decision_making' || template === 'first_principles' || template === 'blockers') {
    return `# HIGH-STAKES DECISION MATRIX & PRE-MORTEM AUDIT PROMPT

Act as a Strategic Decision Scientist and Principal Risk Evaluator.

Here are the conflicting options, tasks, or choices from **Sankalp**:

## DECISION CONTEXT & ITEMS:
${itemsFormatted || 'No items provided.'}

${customInstructions ? `## THE DILEMMA / CHOICE AT HAND:\n${customInstructions}\n` : ''}

## EXECUTIVE DECISION FRAMEWORK:
1. **Decision Duel (Pairwise Trade-off):** Compare competing options directly. What is the fundamental trade-off (Speed vs. Quality, Risk vs. Reward, Focus vs. Breadth)?
2. **Regret Minimization Framework (Jeff Bezos 80-Year-Old Lens):** Projecting forward decades from now, which path minimizes future regret?
3. **The 10/10/10 Rule:**
   - How will I feel about this choice in 10 minutes?
   - In 10 months?
   - In 10 years?
4. **Cost of Inaction Pre-Mortem:** If I do nothing and default to procrastination for 6 months, what is the exact compounded damage?
5. **Final Recommendation & Clear First Step:** Provide an unambiguous choice and the immediate irreversible action to commit.

Provide a decisive, structured analysis in clean Markdown.`;
  }

  return `# Sankalp General Productivity Prompt
${itemsFormatted}`;
}

/**
 * Exports data to human-readable Markdown format
 */
export function exportToMarkdown(items: Item[]): string {
  const activeTasks = items.filter(i => i.type === 'task' && !i.deletedAt);
  const notes = items.filter(i => i.type !== 'task' && !i.deletedAt);

  let md = `# Sankalp Data Export\n`;
  md += `Exported on: ${new Date().toLocaleString()}\n`;
  md += `Total Items: ${items.length} (Active Tasks: ${activeTasks.length}, Notes & Knowledge: ${notes.length})\n\n`;

  md += `## 1. Active Tasks by Priority & Quadrant\n\n`;

  QUADRANTS.forEach(q => {
    const qTasks = activeTasks.filter(t => t.quadrant === q.id);
    md += `### ${q.name} (${q.label})\n`;
    if (qTasks.length === 0) {
      md += `*No tasks in this quadrant.*\n\n`;
      return;
    }
    qTasks.forEach(t => {
      const check = t.status === 'done' ? '[x]' : '[ ]';
      const prio = t.priority ? `[${t.priority.toUpperCase()}]` : '';
      const est = t.estMinutes ? `(${t.estMinutes}m)` : '';
      const due = t.deadline ? `Due: ${new Date(t.deadline).toISOString().split('T')[0]}` : '';
      md += `- ${check} ${prio} **${t.title}** ${est} ${due}\n`;
      if (t.body) {
        md += `  > ${t.body.replace(/\n/g, '\n  > ')}\n`;
      }
    });
    md += `\n`;
  });

  md += `## 2. Notes & Knowledge Base\n\n`;
  if (notes.length === 0) {
    md += `*No notes exported.*\n\n`;
  } else {
    notes.forEach(n => {
      const pillar = PILLARS.find(p => p.id === n.pillar)?.name || 'General';
      md += `### [${n.type.toUpperCase()}] ${n.title}\n`;
      md += `*Pillar: ${pillar}* | *Tags: ${n.tags ? n.tags.join(', ') : 'none'}*\n\n`;
      if (n.body) {
        md += `${n.body}\n\n`;
      }
      md += `---\n\n`;
    });
  }

  return md;
}

/**
 * Exports tasks & workspace data to CSV format with UTF-8 BOM compatible with Google Sheets & Excel
 */
export function exportToCSV(items: Item[]): string {
  const headers = [
    'ID',
    'Title',
    'Type',
    'Status',
    'Pillar',
    'Quadrant',
    'Priority',
    'Est Minutes',
    'Deadline',
    'Completed At',
    'Habit Streak',
    'Tags',
    'Notes / Description',
    'Created At'
  ];
  
  const sanitizeCsvCell = (raw: unknown): string => {
    const str = String(raw ?? '').replace(/\r?\n/g, ' ');
    const safe = sanitizeSpreadsheetCell(str);
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const rows = items.map(i => {
    const completedStr = i.completedAt ? new Date(i.completedAt).toISOString().split('T')[0] : '';
    const deadlineStr = i.deadline ? new Date(i.deadline).toISOString().split('T')[0] : '';
    const createdStr = i.createdAt ? new Date(i.createdAt).toISOString().split('T')[0] : '';
    const streakStr = i.habitStreak !== undefined ? `${i.habitStreak}` : '';

    return [
      sanitizeCsvCell(i.id),
      sanitizeCsvCell(i.title || ''),
      sanitizeCsvCell(i.type || 'task'),
      sanitizeCsvCell(i.status || 'todo'),
      sanitizeCsvCell(i.pillar || ''),
      sanitizeCsvCell(i.quadrant || ''),
      sanitizeCsvCell(i.priority || (i.isPriority ? 'high' : 'normal')),
      sanitizeCsvCell(i.estMinutes || ''),
      sanitizeCsvCell(deadlineStr),
      sanitizeCsvCell(completedStr),
      sanitizeCsvCell(streakStr),
      sanitizeCsvCell((i.tags || []).join(';')),
      sanitizeCsvCell(i.body || ''),
      sanitizeCsvCell(createdStr)
    ].join(',');
  });

  // \uFEFF UTF-8 Byte Order Mark ensures Microsoft Excel and Google Sheets render emojis and UTF-8 characters properly
  return '\uFEFF' + [headers.join(','), ...rows].join('\n');
}

/**
 * Exports data to native Microsoft Excel SpreadsheetML (.xls/.xlsx compatible XML)
 */
export function exportToExcelXML(items: Item[]): string {
  const escapeXml = (str: string) => {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  const headers = [
    'Title',
    'Type',
    'Status',
    'Pillar',
    'Quadrant',
    'Priority',
    'Est Minutes',
    'Deadline',
    'Completed At',
    'Habit Streak',
    'Tags',
    'Notes / Description',
    'Created At'
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Borders/>
   <Font ss:FontName="Segoe UI" ss:Size="10" ss:Color="#111827"/>
   <Interior/>
   <NumberFormat/>
   <Protection/>
  </Style>
  <Style ss:ID="Header">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D1D5DB"/>
   </Borders>
   <Font ss:FontName="Segoe UI" ss:Bold="1" ss:Size="11" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1E293B" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="DateStyle">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <NumberFormat ss:Format="yyyy-mm-dd"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Sankalp Workspace">
  <Table ss:DefaultColumnWidth="120" ss:DefaultRowHeight="20">
   <Row ss:Height="24">
`;

  headers.forEach(h => {
    xml += `    <Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>\n`;
  });
  xml += `   </Row>\n`;

  items.forEach(i => {
    const title = escapeXml(sanitizeSpreadsheetCell(i.title || ''));
    const type = escapeXml(sanitizeSpreadsheetCell((i.type || 'task').toUpperCase()));
    const status = escapeXml(sanitizeSpreadsheetCell((i.status || 'todo').toUpperCase()));
    const pillar = escapeXml(sanitizeSpreadsheetCell(i.pillar || 'general'));
    const quadrant = escapeXml(sanitizeSpreadsheetCell(i.quadrant || 'unassigned'));
    const priority = escapeXml(sanitizeSpreadsheetCell((i.priority || (i.isPriority ? 'high' : 'normal')).toUpperCase()));
    const est = i.estMinutes || 0;
    const deadline = i.deadline ? new Date(i.deadline).toISOString().split('T')[0] : '';
    const completed = i.completedAt ? new Date(i.completedAt).toISOString().split('T')[0] : '';
    const streak = i.habitStreak !== undefined ? i.habitStreak : '';
    const tags = escapeXml(sanitizeSpreadsheetCell((i.tags || []).join(', ')));
    const body = escapeXml(sanitizeSpreadsheetCell((i.body || '').replace(/\r?\n/g, ' ')));
    const created = i.createdAt ? new Date(i.createdAt).toISOString().split('T')[0] : '';

    xml += `   <Row>\n`;
    xml += `    <Cell><Data ss:Type="String">${title}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${type}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${status}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${pillar}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${quadrant}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${priority}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="Number">${est}</Data></Cell>\n`;
    xml += `    <Cell ss:StyleID="DateStyle"><Data ss:Type="String">${deadline}</Data></Cell>\n`;
    xml += `    <Cell ss:StyleID="DateStyle"><Data ss:Type="String">${completed}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${streak}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${tags}</Data></Cell>\n`;
    xml += `    <Cell><Data ss:Type="String">${body}</Data></Cell>\n`;
    xml += `    <Cell ss:StyleID="DateStyle"><Data ss:Type="String">${created}</Data></Cell>\n`;
    xml += `   </Row>\n`;
  });

  xml += `  </Table>
 </Worksheet>
</Workbook>`;

  return xml;
}

/**
 * Formats all items as Tab-Separated Values (TSV) for instant 1-click clipboard paste into Google Sheets
 */
export function exportToGoogleSheetsTSV(items: Item[]): string {
  const headers = ['Title', 'Type', 'Status', 'Pillar', 'Quadrant', 'Priority', 'EstMinutes', 'Deadline', 'Tags', 'Notes'];
  const rows = items.map(i => {
    const cleanTitle = sanitizeSpreadsheetCell((i.title || '').replace(/\t/g, ' '));
    const cleanNotes = sanitizeSpreadsheetCell((i.body || '').replace(/\t|\r?\n/g, ' '));
    const cleanTags = sanitizeSpreadsheetCell((i.tags || []).join('; '));
    const deadline = i.deadline ? new Date(i.deadline).toISOString().split('T')[0] : '';
    return [
      cleanTitle,
      i.type || 'task',
      i.status || 'todo',
      i.pillar || '',
      i.quadrant || '',
      i.priority || (i.isPriority ? 'high' : 'normal'),
      i.estMinutes || '',
      deadline,
      cleanTags,
      cleanNotes
    ].join('\t');
  });

  return [headers.join('\t'), ...rows].join('\n');
}

/**
 * Generates an executive PDF report and opens the native browser print / Save-as-PDF dialog
 */
export function printExecutivePDFReport(items: Item[]) {
  const activeTasks = items.filter(i => (i.type === 'task' || !i.type) && !i.deletedAt);
  const completedTasks = activeTasks.filter(t => t.status === 'done');
  const pendingTasks = activeTasks.filter(t => t.status !== 'done');
  const habits = items.filter(i => i.habitAnchor !== undefined && !i.deletedAt);
  const notes = items.filter(i => i.type === 'note' || i.type === 'knowledge' || i.type === 'idea');
  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const escHtml = (s: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const safeQuadrantClass = (q?: string) =>
    q === 'do' || q === 'decide' || q === 'delegate' || q === 'delete' ? q : 'decide';

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    window.print();
    return;
  }

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Sankalp Executive Productivity Report — ${escHtml(dateStr)}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      line-height: 1.5;
      margin: 0;
      padding: 0;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .brand {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: #0f172a;
    }
    .sub {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }
    .stat-card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 10px 14px;
      background: #f8fafc;
    }
    .stat-val {
      font-size: 20px;
      font-weight: 700;
      color: #0f172a;
    }
    .stat-lbl {
      font-size: 10px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    h2 {
      font-size: 15px;
      font-weight: 700;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
      margin-top: 24px;
      margin-bottom: 12px;
      color: #0f172a;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
      margin-bottom: 20px;
    }
    th {
      text-align: left;
      background: #f1f5f9;
      padding: 8px 10px;
      font-weight: 600;
      border-bottom: 1px solid #cbd5e1;
      color: #334155;
    }
    td {
      padding: 7px 10px;
      border-bottom: 1px solid #f1f5f9;
    }
    .badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .badge-do { background: #fee2e2; color: #991b1b; }
    .badge-decide { background: #e0e7ff; color: #3730a3; }
    .badge-delegate { background: #fef3c7; color: #92400e; }
    .badge-delete { background: #f1f5f9; color: #475569; }
    .badge-done { background: #dcfce7; color: #166534; }
    .badge-todo { background: #f1f5f9; color: #475569; }
    .footer {
      margin-top: 32px;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
      font-size: 10px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">SANKALP — Autonomous Life Operating System</div>
      <div class="sub">Executive Productivity & Second Brain Report • ${dateStr}</div>
    </div>
    <div style="text-align: right;">
      <div style="font-size: 12px; font-weight: 700;">Local-First Client Sandbox</div>
      <div class="sub">Local-First Client Export</div>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-val">${completedTasks.length} / ${activeTasks.length}</div>
      <div class="stat-lbl">Tasks Shipped</div>
    </div>
    <div class="stat-card">
      <div class="stat-val">${Math.round((completedTasks.length / Math.max(1, activeTasks.length)) * 100)}%</div>
      <div class="stat-lbl">Completion Velocity</div>
    </div>
    <div class="stat-card">
      <div class="stat-val">${habits.length}</div>
      <div class="stat-lbl">Compounding Habits</div>
    </div>
    <div class="stat-card">
      <div class="stat-val">${notes.length}</div>
      <div class="stat-lbl">Second Brain Notes</div>
    </div>
  </div>

  <h2>1. Eisenhower Action Matrix — Active Priorities</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 40%;">Task Title</th>
        <th>Quadrant</th>
        <th>Pillar</th>
        <th>Priority</th>
        <th>Est. Time</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${pendingTasks.slice(0, 20).map(t => `
        <tr>
          <td><strong>${escHtml(t.title)}</strong></td>
          <td><span class="badge badge-${safeQuadrantClass(t.quadrant)}">${escHtml((t.quadrant || 'decide').toUpperCase())}</span></td>
          <td>${escHtml(t.pillar || 'general')}</td>
          <td>${escHtml((t.priority || (t.isPriority ? 'high' : 'normal')).toUpperCase())}</td>
          <td>${t.estMinutes ? Number(t.estMinutes) + 'm' : '—'}</td>
          <td><span class="badge badge-todo">IN PROGRESS</span></td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h2>2. Compounding Daily Habits & Streaks</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 45%;">Habit Anchor</th>
        <th>Pillar</th>
        <th>Emergency Minimum (Elastic)</th>
        <th>Streak</th>
      </tr>
    </thead>
    <tbody>
      ${habits.slice(0, 10).map(h => `
        <tr>
          <td><strong>${escHtml(h.title)}</strong></td>
          <td>${escHtml(h.pillar || 'general')}</td>
          <td>${escHtml(h.elasticMinimum || '2-minute version')}</td>
          <td>${Number(h.habitStreak) || 0} days</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    <div>Generated by Sankalp (https://aisankalp.vercel.app/)</div>
    <div>Page 1 of 1 • Local-First Offline-Ready PWA</div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 350);
    };
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

/**
 * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
 */
export function sanitizeSpreadsheetCell(value: string): string {
  const s = value || '';
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

/**
 * Exports items to a Microsoft Word (.doc) rich HTML document
 */
export function exportToWordDoc(items: Item[]): string {
  const esc = (s: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const dateStr = new Date().toISOString().split('T')[0];
  const rowsHtml = items
    .map((i) => {
      const pillarLabel =
        i.pillar === 'physical' ? 'Body' : i.pillar === 'mental' ? 'Mind' : i.pillar === 'relational' ? 'Social' : i.pillar === 'financial' ? 'Money' : i.pillar === 'spiritual' ? 'Spiritual' : 'General';
      return `<tr>
        <td style="padding:6px 8px;border:1px solid #d1d5db;">${esc(i.title)}</td>
        <td style="padding:6px 8px;border:1px solid #d1d5db;">${esc(i.type || 'task')}</td>
        <td style="padding:6px 8px;border:1px solid #d1d5db;">${esc(i.status || 'todo')}</td>
        <td style="padding:6px 8px;border:1px solid #d1d5db;">${esc(pillarLabel)}</td>
        <td style="padding:6px 8px;border:1px solid #d1d5db;">${esc(i.priority || 'normal')}</td>
        <td style="padding:6px 8px;border:1px solid #d1d5db;">${esc((i.body || '').slice(0, 300))}</td>
      </tr>`;
    })
    .join('');

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>Sankalp Data Export</title></head>
<body style="font-family:Calibri,Arial,sans-serif;color:#111827;">
  <h1 style="color:#205C43;margin-bottom:4px;">Sankalp Life OS — Executive Data Export</h1>
  <p style="color:#4b5563;font-size:12px;margin-top:0;">Generated: ${dateStr} • Records: ${items.length}</p>
  <table style="border-collapse:collapse;width:100%;font-size:12px;">
    <thead>
      <tr style="background:#EAF2E8;color:#205C43;">
        <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Title</th>
        <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Type</th>
        <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Status</th>
        <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Pillar</th>
        <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Priority</th>
        <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Notes</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;
}

/**
 * Exports items to Plain Text (.txt)
 */
export function exportToPlainText(items: Item[]): string {
  const dateStr = new Date().toISOString().split('T')[0];
  const lines: string[] = [
    `SANKALP LIFE OS EXPORT (${dateStr})`,
    `Records: ${items.length}`,
    '='.repeat(48),
    '',
  ];
  items.forEach((i, idx) => {
    lines.push(`${idx + 1}. [${(i.status || 'todo').toUpperCase()}] ${i.title} (${i.type || 'task'})`);
    if (i.body) lines.push(`   ${i.body.replace(/\n/g, ' ')}`);
  });
  return lines.join('\n');
}

/**
 * Exports items to structured JSON (.json)
 */
export function exportToJSON(items: Item[]): string {
  return JSON.stringify(
    {
      schemaVersion: 'sankalp-v1',
      exportedAt: new Date().toISOString(),
      count: items.length,
      items,
    },
    null,
    2
  );
}

/**
 * Utility to trigger browser file download
 */
export function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
