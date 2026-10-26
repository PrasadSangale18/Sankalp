/**
 * CogniGuide AI Generation Engine
 * Powers automated extraction of Mind Maps, Spaced-Repetition Flashcards, and Practice Quizzes
 * from raw notes, documents, and syllabus topics.
 */

export interface MindMapBranch {
  id: string;
  title: string;
  summary?: string;
  color?: string;
  subtopics: {
    id: string;
    title: string;
    details?: string;
    examples?: string[];
  }[];
}

export interface MindMapResult {
  id: string;
  centralTopic: string;
  overview: string;
  branches: MindMapBranch[];
  sourceLength?: number;
  generatedAt: string;
}

export interface FlashcardItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  keyTakeaway?: string;
  example?: string;
  easeFactor?: number;
  intervalDays?: number;
  status?: 'new' | 'learning' | 'review' | 'mastered';
}

export interface QuizOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  category: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

const BRANCH_COLORS = [
  '#2E7D5B', // Nature Green (Sankalp)
  '#2563EB', // CogniGuide Royal Blue
  '#8B5CF6', // Hyper Purple
  '#F59E0B', // Amber
  '#EC4899', // Rose Pink
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#F97316'  // Orange
];

/**
 * Curated domain knowledge patterns for instant generation
 */
const DOMAIN_TOPICS: Record<string, {
  central: string;
  overview: string;
  branches: Array<{ title: string; summary: string; subtopics: Array<{ title: string; details: string; examples?: string[] }> }>;
  flashcards: Array<{ question: string; answer: string; category: string; keyTakeaway: string }>;
  quizzes: Array<{ question: string; options: QuizOption[]; correctAnswer: 'A' | 'B' | 'C' | 'D'; explanation: string }>;
}> = {
  'cognitive-biases': {
    central: 'Cognitive Biases & Mental Models',
    overview: 'Systematic patterns of deviation from norm or rationality in judgment, decision-making, and critical thinking.',
    branches: [
      {
        title: 'Decision-Making Biases',
        summary: 'Shortcuts leading to systemic misjudgment under uncertainty.',
        subtopics: [
          { title: 'Confirmation Bias', details: 'Searching for, interpreting, and recalling information confirming prior beliefs.', examples: ['Filtering echo chambers', 'Ignoring contradictory metric anomalies'] },
          { title: 'Sunk Cost Fallacy', details: 'Continuing an endeavor based on cumulative invested resources rather than prospective value.', examples: ['Refusing to refactor obsolete architecture', 'Staying in stagnant projects'] },
          { title: 'Loss Aversion', details: 'Psychological pain of losing is twice as powerful as the pleasure of gaining.', examples: ['Holding losing positions', 'Avoiding high-ROI upside risk'] }
        ]
      },
      {
        title: 'Social & Belief Biases',
        summary: 'Cognitive distortions amplified by group dynamics and perception.',
        subtopics: [
          { title: 'Dunning-Kruger Effect', details: 'Incompetent individuals overestimate ability, while experts underestimate confidence.', examples: ['Junior devs proposing full rewrites', 'Experts caveating assertions'] },
          { title: 'Halo Effect', details: 'One positive trait unfairly influences overall evaluation of an individual or tool.', examples: ['Assuming charismatic leaders write clean code'] },
          { title: 'In-Group Favoritism', details: 'Pattern of favoring members of one\'s in-group over out-group members.', examples: ['Tribal tech stack wars (React vs Vue)'] }
        ]
      },
      {
        title: 'Probability & Frequency',
        summary: 'Failure of intuition when dealing with mathematical probability.',
        subtopics: [
          { title: 'Availability Heuristic', details: 'Overestimating likelihood of events with greater availability in memory.', examples: ['Fearing plane crashes over car accidents', 'Catastrophizing rare bugs'] },
          { title: 'Survivorship Bias', details: 'Focusing on successful outcomes while disregarding non-visible failures.', examples: ['Copying habits of unicorn founders while ignoring 99% bankrupt startups'] }
        ]
      }
    ],
    flashcards: [
      { question: 'What is Confirmation Bias and how does it compromise objectivity?', answer: 'Confirmation Bias is the cognitive tendency to search for, interpret, and recall information in a way that confirms prior beliefs while discarding conflicting evidence.', category: 'Decision Making', keyTakeaway: 'Actively seek disconfirming hypotheses.' },
      { question: 'What is the Sunk Cost Fallacy?', answer: 'The irrational continuation of an endeavor purely because of resources (time, money, effort) already invested, rather than prospective future ROI.', category: 'Economics & Logic', keyTakeaway: 'Historical costs are gone forever; decide based solely on future utility.' },
      { question: 'Explain Kahneman & Tversky\'s Loss Aversion principle.', answer: 'Losses sting roughly 2x more psychologically than equivalent gains feel pleasant. A $100 loss hurts as much as a $200 win satisfies.', category: 'Behavioral Economics', keyTakeaway: 'Loss aversion causes undue conservatism and risk paralysis.' },
      { question: 'What characterizes the Dunning-Kruger Effect?', answer: 'A cognitive bias where people with low competence at a task overestimate their skill, because they lack the metacognition required to recognize their deficiency.', category: 'Metacognition', keyTakeaway: 'Confidence often peaks at early surface knowledge (Mount Stupid).' },
      { question: 'What is Survivorship Bias?', answer: 'The logical error of concentrating on entities that passed a selection process while overlooking those that failed, skewing perceived probabilities of success.', category: 'Statistics', keyTakeaway: 'Always analyze the invisible graveyard of failures.' }
    ],
    quizzes: [
      {
        question: 'A software engineer continues maintaining a failing monolithic architecture because "we already spent 6 months building it." Which bias is this?',
        options: [
          { id: 'A', text: 'Availability Heuristic' },
          { id: 'B', text: 'Sunk Cost Fallacy' },
          { id: 'C', text: 'Dunning-Kruger Effect' },
          { id: 'D', text: 'Halo Effect' }
        ],
        correctAnswer: 'B',
        explanation: 'Sunk Cost Fallacy occurs when decisions are driven by past irreversible investments rather than future expected utility.'
      },
      {
        question: 'Why do humans experience Loss Aversion according to Prospect Theory?',
        options: [
          { id: 'A', text: 'People value absolute wealth instead of changes in state' },
          { id: 'B', text: 'Psychological asymmetry makes losses approximately twice as impactful as equivalent gains' },
          { id: 'C', text: 'Humans calculate probabilities with linear mathematical accuracy' },
          { id: 'D', text: 'Risk tolerance increases exponentially during bull markets' }
        ],
        correctAnswer: 'B',
        explanation: 'Prospect theory demonstrated that value functions are steeper for losses than for gains, creating a ~2:1 psychological ratio.'
      },
      {
        question: 'Which of the following is the best practical antidote to Confirmation Bias?',
        options: [
          { id: 'A', text: 'Deliberately steelmanning and searching for disconfirming evidence' },
          { id: 'B', text: 'Asking peer groups that share your intuition for verification' },
          { id: 'C', text: 'Trusting gut feeling under rapid deadlines' },
          { id: 'D', text: 'Focusing exclusively on positive customer reviews' }
        ],
        correctAnswer: 'A',
        explanation: 'Steelmanning opposing arguments and intentionally trying to disprove your own thesis breaks the confirmation feedback loop.'
      }
    ]
  },
  'distributed-systems': {
    central: 'Distributed Systems Architecture',
    overview: 'Core principles, consensus protocols, and fault-tolerance patterns governing networks of interconnected computers.',
    branches: [
      {
        title: 'Core Theorems & Limits',
        summary: 'Fundamental physical and theoretical bounds of distributed systems.',
        subtopics: [
          { title: 'CAP Theorem', details: 'A distributed store can yield at most two of Consistency, Availability, and Partition Tolerance.', examples: ['CP: Spanner/ZooKeeper', 'AP: DynamoDB/Cassandra'] },
          { title: 'PACELC Theorem', details: 'Expands CAP: If Partition (P), choose Availability (A) or Consistency (C); Else (E), trade Latency (L) vs Consistency (C).', examples: ['MongoDB tuneable writes'] },
          { title: 'FLM Impossibility', details: 'Deterministic consensus is impossible in an asynchronous network with even one crash failure.', examples: ['Necessity of randomized/heartbeat protocols'] }
        ]
      },
      {
        title: 'Consensus Protocols',
        summary: 'Algorithms enabling nodes to agree on a state machine log.',
        subtopics: [
          { title: 'Raft Consensus', details: 'Leader election, log replication, and safety through randomized timeouts and majority quorums.', examples: ['etcd', 'Consul'] },
          { title: 'Paxos Protocol', details: 'Two-phase prepare/promise and accept/ack protocol designed by Leslie Lamport.', examples: ['Google Chubby'] },
          { title: 'Two-Phase Commit (2PC)', details: 'Atomic transaction protocol: Prepare phase followed by Commit/Abort broadcast.', examples: ['Distributed RDBMS'] }
        ]
      },
      {
        title: 'Resilience & Scale',
        summary: 'Engineering patterns to survive real-world network partitions and node crashes.',
        subtopics: [
          { title: 'Circuit Breaker Pattern', details: 'Prevents cascading failures by short-circuiting calls to degraded downstream services.', examples: ['Resilience4j', 'Envoy proxy'] },
          { title: 'Idempotency Keys', details: 'Ensuring identical retry requests produce identical side-effects without duplicate actions.', examples: ['Stripe payment API'] },
          { title: 'Consistent Hashing', details: 'Minimizes hash slot remapping when cluster nodes are added or removed dynamically.', examples: ['Chord DHT', 'Memcached routing'] }
        ]
      }
    ],
    flashcards: [
      { question: 'What does the CAP Theorem state?', answer: 'In the presence of a network partition (P), a distributed system must choose between Consistency (all nodes see latest data) and Availability (every request gets a non-error response).', category: 'Theorems', keyTakeaway: 'You cannot choose CA because network partitions are unavoidable.' },
      { question: 'How does Raft maintain consistency during a network partition?', answer: 'Raft requires a strict majority quorum (N/2 + 1) to commit log entries. The partition with the minority of nodes cannot commit writes, preventing split-brain anomalies.', category: 'Consensus', keyTakeaway: 'Split-brain is avoided by quorum majorities.' },
      { question: 'What is an Idempotent API operation?', answer: 'An operation that can be applied multiple times without changing the result beyond the initial application (e.g. HTTP PUT/DELETE with idempotency tokens).', category: 'API Design', keyTakeaway: 'Vital for safe network retries over flaky connections.' },
      { question: 'What is the purpose of Consistent Hashing?', answer: 'Consistent Hashing maps both keys and servers to a circular ring, so adding or removing a node only redistributes K/N keys rather than all keys.', category: 'Partitioning', keyTakeaway: 'Prevents massive cache invalidation during cluster autoscaling.' },
      { question: 'Explain the Circuit Breaker pattern states.', answer: 'Closed (normal traffic passes), Open (calls fail fast immediately after trip threshold), and Half-Open (trial requests test if upstream service has recovered).', category: 'Fault Tolerance', keyTakeaway: 'Prevents cascading latency collapse in microservices.' }
    ],
    quizzes: [
      {
        question: 'Under network partition, an AP system prioritizes which guarantee at the expense of strict linearizability?',
        options: [
          { id: 'A', text: 'Partition Isolation' },
          { id: 'B', text: 'Availability' },
          { id: 'C', text: 'Two-Phase Commit' },
          { id: 'D', text: 'Zero Latency' }
        ],
        correctAnswer: 'B',
        explanation: 'An AP system continues returning responses during network splits, accepting that some nodes may return stale data.'
      },
      {
        question: 'In a 5-node Raft cluster, what is the minimum quorum needed to elect a leader and commit logs?',
        options: [
          { id: 'A', text: '2 nodes' },
          { id: 'B', text: '3 nodes' },
          { id: 'C', text: '4 nodes' },
          { id: 'D', text: '5 nodes' }
        ],
        correctAnswer: 'B',
        explanation: 'Quorum formula is floor(N/2) + 1. For N=5, floor(5/2) + 1 = 2 + 1 = 3 nodes.'
      },
      {
        question: 'Why does Consistent Hashing outperform simple modular hashing (hash(key) % N)?',
        options: [
          { id: 'A', text: 'It uses 256-bit encryption for every key' },
          { id: 'B', text: 'Adding/removing a server only reassigns ~1/N keys rather than remapping the entire keyspace' },
          { id: 'C', text: 'It eliminates the need for replication' },
          { id: 'D', text: 'It guarantees zero network latency' }
        ],
        correctAnswer: 'B',
        explanation: 'Modular hashing shuffles almost 100% of keys when N changes; consistent hashing ring topology reassigns only neighbor segments.'
      }
    ]
  },
  'deep-work': {
    central: 'Deep Work & Focus Mastery',
    overview: 'The ability to focus without distraction on cognitively demanding tasks, maximizing output per unit time.',
    branches: [
      {
        title: 'Cognitive Science',
        summary: 'How neural focus states and context switching govern intellectual output.',
        subtopics: [
          { title: 'Attention Residue', details: 'When switching from Task A to Task B, your attention does not follow immediately; fragments stay stuck.', examples: ['Quickly checking Slack or email'] },
          { title: 'Ultradian Rhythms', details: 'Human focus operates in natural 90-minute biological cycles followed by 20-minute rest troughs.', examples: ['90-minute uninterrupted sprints'] },
          { title: 'Myelin Sheathing', details: 'Deep focused practice triggers oligodendrocytes to wrap myelin around neural circuits, accelerating skill.', examples: ['Deliberate practice with zero noise'] }
        ]
      },
      {
        title: 'Execution Rituals',
        summary: 'Concrete operating rules to enforce deep cognitive states.',
        subtopics: [
          { title: 'Time-Blocking', details: 'Pre-allocating dedicated calendar blocks for solitary deep work before reactive inputs arrive.', examples: ['8 AM - 11 AM protected deep block'] },
          { title: 'Shutdown Ritual', details: 'Explicit evening checklist that reviews active open loops, closes tabs, and frees working memory.', examples: ['Daily review & clean desktop'] },
          { title: 'Eat the Frog (MIT)', details: 'Executing the most demanding, highest-leverage task as the first milestone of the morning.', examples: ['Writing core architecture specs first'] }
        ]
      },
      {
        title: 'Distraction Defense',
        summary: 'Systemic barriers against notification fatigue and dopamine hijacking.',
        subtopics: [
          { title: 'Batching Reactive Comms', details: 'Checking email and messages only during 2 bounded 30-minute windows per day.', examples: ['11:30 AM and 4:30 PM comms window'] },
          { title: 'Productive Meditation', details: 'Occupying physical body with routine activity (walking) while holding single problem in focus.', examples: ['Walking problem-solving sessions'] }
        ]
      }
    ],
    flashcards: [
      { question: 'What is Attention Residue as identified by Dr. Sophie Leroy?', answer: 'When you switch from Task A to Task B, part of your attention remains fixated on Task A. Even a quick 5-second inbox peek leaves residual drag that degrades cognitive performance for 15-20 minutes.', category: 'Neuroscience', keyTakeaway: 'Eliminate intermittent checking during deep blocks.' },
      { question: 'What is the optimal length of an ultradian focus sprint?', answer: '90 minutes of focused effort followed by a 15-20 minute cognitive rest period, aligned with natural human ultradian rhythms.', category: 'Chronobiology', keyTakeaway: 'Work in natural waves, not endless flat grinds.' },
      { question: 'Why is a formal shutdown ritual essential for mental stamina?', answer: 'According to the Zeigarnik Effect, uncompleted tasks linger in working memory. A shutdown ritual explicitly documents and schedules pending items, signaling to the brain that it is safe to disengage.', category: 'Rituals', keyTakeaway: 'Close open loops before evening rest.' }
    ],
    quizzes: [
      {
        question: 'What occurs cognitively when you glance at your phone for 10 seconds during an intense coding session?',
        options: [
          { id: 'A', text: 'You recharge your working memory buffer' },
          { id: 'B', text: 'Attention residue is created, lowering IQ and focus efficiency for the next 15-20 minutes' },
          { id: 'C', text: 'Dopamine baseline remains completely unaffected' },
          { id: 'D', text: 'Task switching improves subconscious problem resolution' }
        ],
        correctAnswer: 'B',
        explanation: 'Dr. Sophie Leroy\'s research proved that task-switching leaves attention residue on the prior stimuli, degrading executive function.'
      },
      {
        question: 'The Zeigarnik Effect demonstrates that humans naturally:',
        options: [
          { id: 'A', text: 'Forget completed tasks slower than uncompleted tasks' },
          { id: 'B', text: 'Intrusively remember incomplete tasks until closed or formally scheduled' },
          { id: 'C', text: 'Work best under continuous 8-hour unbroken sessions' },
          { id: 'D', text: 'Require external music to reach flow state' }
        ],
        correctAnswer: 'B',
        explanation: 'Bluma Zeigarnik discovered that our brains hold uncompleted tasks in active high-tension memory, causing mental exhaustion if not systematically captured.'
      }
    ]
  }
};

/**
 * Heuristic Document Parser: Splits paragraphs, bullet points, headers into hierarchical clusters
 */
function parseRawDocument(text: string): { title: string; sections: Array<{ heading: string; bullets: string[] }> } {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) {
    return { title: 'Untitled Subject', sections: [] };
  }

  // Attempt to find main title from first line or markdown header
  let title = lines[0].replace(/^[#*\-•\s]+/, '').slice(0, 60);
  const sections: Array<{ heading: string; bullets: string[] }> = [];
  let currentSection = { heading: 'Core Concepts', bullets: [] as string[] };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Check if line is a header (# Header, Capitalized line, or ends with :)
    if (/^#{1,3}\s+/.test(line) || (/^[A-Z0-9\s-]{4,40}:?$/.test(line) && !line.includes('.'))) {
      if (currentSection.bullets.length > 0) {
        sections.push(currentSection);
      }
      currentSection = { heading: line.replace(/^[#*\-•\s]+/, '').replace(/:$/, ''), bullets: [] };
    } else {
      // Clean bullet or sentence
      const clean = line.replace(/^[*\-•\d.]+\s*/, '').trim();
      if (clean.length > 8) {
        currentSection.bullets.push(clean);
      }
    }
  }

  if (currentSection.bullets.length > 0) {
    sections.push(currentSection);
  }

  return { title, sections: sections.slice(0, 6) };
}

/**
 * 1. AI Mind Map Generator
 */
export function generateMindMap(promptOrText: string, options?: { maxBranches?: number }): MindMapResult {
  const clean = promptOrText.trim();
  const lower = clean.toLowerCase();
  const maxBranches = options?.maxBranches || 4;

  // Check domain knowledge templates only for short prompt queries (not full custom documents)
  const isMultiLineDoc = clean.includes('\n') && clean.split('\n').filter(l => l.trim().length > 0).length >= 3;

  if (!isMultiLineDoc) {
    for (const [key, data] of Object.entries(DOMAIN_TOPICS)) {
      if (lower.includes(key) || 
          (key === 'cognitive-biases' && (lower.includes('cognitive bias') || lower.includes('fallacy') || lower.includes('kahneman'))) ||
          (key === 'distributed-systems' && (lower.includes('distributed system') || lower.includes('raft') || lower.includes('paxos') || lower.includes('cap theorem'))) ||
          (key === 'deep-work' && (lower.includes('deep work') || lower.includes('focus mastery') || lower.includes('cal newport') || lower.includes('ultradian')))) {
        
        return {
          id: `mm-${Date.now()}`,
          centralTopic: data.central,
          overview: data.overview,
          branches: data.branches.slice(0, maxBranches).map((b, idx) => ({
            id: `branch-${idx + 1}`,
            title: b.title,
            summary: b.summary,
            color: BRANCH_COLORS[idx % BRANCH_COLORS.length],
            subtopics: b.subtopics.map((s, sIdx) => ({
              id: `sub-${idx + 1}-${sIdx + 1}`,
              title: s.title,
              details: s.details,
              examples: s.examples
            }))
          })),
          sourceLength: clean.length,
          generatedAt: new Date().toISOString()
        };
      }
    }
  }

  // Parse custom text / document
  const parsed = parseRawDocument(clean);
  const mainTitle = parsed.title || clean.slice(0, 40) || 'Synthesized Knowledge Map';

  const generatedBranches: MindMapBranch[] = [];
  
  // If only 1 section was found but it contains 3+ distinct bullet items (e.g. "Topic: description"),
  // promote each item to its own branch!
  let rawSections = parsed.sections;
  if (rawSections.length === 1 && rawSections[0].bullets.length >= 3) {
    rawSections = rawSections[0].bullets.map((bullet) => {
      const parts = bullet.split(/[:–—]/);
      const heading = parts[0]?.trim() || 'Concept';
      const detail = parts.slice(1).join(':').trim() || bullet;
      return {
        heading,
        bullets: [detail, `Implementation details for ${heading.toLowerCase()}`]
      };
    });
  }

  if (rawSections.length === 0) {
    rawSections = [
      { heading: 'Key Principles', bullets: [clean.slice(0, 120), 'Fundamental core mechanics', 'System boundaries and constraints'] },
      { heading: 'Practical Application', bullets: ['Implementation protocols', 'Execution checkpoints', 'Real-world case studies'] },
      { heading: 'Common Failure Modes', bullets: ['Critical edge cases', 'Overlooked assumptions', 'Recovery strategies'] }
    ];
  }

  rawSections.slice(0, maxBranches).forEach((sec, idx) => {
    const subtopics = sec.bullets.slice(0, 4).map((b, bIdx) => {
      const parts = b.split(/[:–—]/);
      const subTitle = parts[0]?.trim() || `Concept ${bIdx + 1}`;
      const details = parts[1]?.trim() || b;
      return {
        id: `sub-${idx + 1}-${bIdx + 1}`,
        title: subTitle.slice(0, 45),
        details: details.slice(0, 160),
        examples: [`Real-world implementation of ${subTitle.toLowerCase()}`]
      };
    });

    generatedBranches.push({
      id: `branch-${idx + 1}`,
      title: sec.heading.slice(0, 35),
      summary: `Core principles and breakdown for ${sec.heading.toLowerCase()}.`,
      color: BRANCH_COLORS[idx % BRANCH_COLORS.length],
      subtopics: subtopics.length > 0 ? subtopics : [{ id: `sub-${idx + 1}-1`, title: 'Core Mechanics', details: 'Foundational concept driver' }]
    });
  });

  return {
    id: `mm-${Date.now()}`,
    centralTopic: mainTitle,
    overview: `Structured cognitive outline synthesizing ${generatedBranches.length} core thematic branches from input material.`,
    branches: generatedBranches,
    sourceLength: clean.length,
    generatedAt: new Date().toISOString()
  };
}

/**
 * 2. Active Recall Flashcards Generator
 */
export function generateFlashcards(promptOrText: string, count: number = 10): FlashcardItem[] {
  const clean = promptOrText.trim();
  const lower = clean.toLowerCase();
  const isMultiLineDoc = clean.includes('\n') && clean.split('\n').filter(l => l.trim().length > 0).length >= 3;

  // Check domain knowledge templates only for short prompt queries
  if (!isMultiLineDoc) {
    for (const [key, data] of Object.entries(DOMAIN_TOPICS)) {
      if (lower.includes(key) || 
          (key === 'cognitive-biases' && (lower.includes('cognitive bias') || lower.includes('fallacy') || lower.includes('kahneman'))) ||
          (key === 'distributed-systems' && (lower.includes('distributed system') || lower.includes('raft') || lower.includes('cap theorem'))) ||
          (key === 'deep-work' && (lower.includes('deep work') || lower.includes('focus mastery') || lower.includes('ultradian')))) {
        
        const cards: FlashcardItem[] = data.flashcards.map((f, i) => ({
          id: `fc-${i + 1}`,
          question: f.question,
          answer: f.answer,
          category: f.category,
          keyTakeaway: f.keyTakeaway,
          easeFactor: 2.5,
          intervalDays: 1,
          status: 'new'
        }));
        return cards.slice(0, count);
      }
    }
  }

  // Extract from parsed document or sentences
  const parsed = parseRawDocument(clean);
  const flashcards: FlashcardItem[] = [];
  let cardIdx = 1;

  parsed.sections.forEach(sec => {
    sec.bullets.forEach(b => {
      if (cardIdx > count) return;
      const parts = b.split(/[:–—]/);
      let q = '';
      let a = '';
      if (parts.length >= 2) {
        q = `What is ${parts[0].trim()} and what role does it play in ${sec.heading}?`;
        a = parts[1].trim();
      } else {
        q = `Explain the concept: "${b.slice(0, 60)}..." in the context of ${sec.heading}.`;
        a = b;
      }

      flashcards.push({
        id: `fc-${cardIdx}`,
        question: q,
        answer: a,
        category: sec.heading,
        keyTakeaway: `Key understanding for ${sec.heading.toLowerCase()}.`,
        easeFactor: 2.5,
        intervalDays: 1,
        status: 'new'
      });
      cardIdx++;
    });
  });

  // Fallback synthesis if text is short
  if (flashcards.length === 0) {
    const topic = clean.slice(0, 40) || 'Active Recall';
    return [
      {
        id: 'fc-1',
        question: `What is the core definition and primary objective of ${topic}?`,
        answer: `${topic} serves as a foundational discipline designed to optimize systematic outcomes, reduce friction, and guarantee reliable performance.`,
        category: 'Core Fundamentals',
        keyTakeaway: 'Always ground complex topics in primary principles.',
        easeFactor: 2.5,
        intervalDays: 1,
        status: 'new'
      },
      {
        id: 'fc-2',
        question: `What are the common failure modes or bottlenecks when applying ${topic}?`,
        answer: `Primary bottlenecks stem from premature optimization, failure to anticipate edge cases, lack of structured verification, and cognitive fatigue.`,
        category: 'Failure Analysis',
        keyTakeaway: 'Invert the problem: analyze how things fail first.',
        easeFactor: 2.5,
        intervalDays: 1,
        status: 'new'
      },
      {
        id: 'fc-3',
        question: `What practical milestone confirms mastery over ${topic}?`,
        answer: `Mastery is demonstrated when you can deconstruct the concept to first principles, teach it clearly to a novice, and build robust implementations under constraints.`,
        category: 'Mastery & Transfer',
        keyTakeaway: 'Feynman technique is the ultimate benchmark of recall.',
        easeFactor: 2.5,
        intervalDays: 1,
        status: 'new'
      }
    ];
  }

  return flashcards.slice(0, count);
}

/**
 * 3. Interactive Practice Quiz Generator
 */
export function generateQuiz(promptOrText: string, count: number = 5): QuizQuestion[] {
  const clean = promptOrText.trim();
  const lower = clean.toLowerCase();
  const isMultiLineDoc = clean.includes('\n') && clean.split('\n').filter(l => l.trim().length > 0).length >= 3;

  // Check domain knowledge templates only for short prompt queries
  if (!isMultiLineDoc) {
    for (const [key, data] of Object.entries(DOMAIN_TOPICS)) {
      if (lower.includes(key) || 
          (key === 'cognitive-biases' && (lower.includes('cognitive bias') || lower.includes('fallacy') || lower.includes('kahneman'))) ||
          (key === 'distributed-systems' && (lower.includes('distributed system') || lower.includes('raft') || lower.includes('cap theorem'))) ||
          (key === 'deep-work' && (lower.includes('deep work') || lower.includes('focus mastery') || lower.includes('ultradian')))) {
        
        const quizzes: QuizQuestion[] = data.quizzes.map((q, i) => ({
          id: `qz-${i + 1}`,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          category: data.central,
          difficulty: (i === 0 ? 'easy' : i === 1 ? 'medium' : 'hard') as any
        }));
        return quizzes.slice(0, count);
      }
    }
  }

  // Generate intelligent questions from parsed text
  const parsed = parseRawDocument(clean);
  const questions: QuizQuestion[] = [];
  const topic = parsed.title || clean.slice(0, 40) || 'Topic';

  parsed.sections.forEach((sec, idx) => {
    if (questions.length >= count) return;
    const bullet = sec.bullets[0] || `${sec.heading} plays a critical operational role.`;
    const parts = bullet.split(/[:–—]/);
    const keyTerm = parts[0]?.trim() || sec.heading;
    const meaning = parts[1]?.trim() || bullet;

    questions.push({
      id: `qz-${idx + 1}`,
      question: `Regarding ${topic}, what is the primary significance of "${keyTerm}"?`,
      options: [
        { id: 'A', text: meaning },
        { id: 'B', text: `It represents a legacy approach that has been deprecated in modern workflows` },
        { id: 'C', text: `It only applies to theoretical simulations and holds no practical utility` },
        { id: 'D', text: `It creates unpredictable side effects and should be avoided entirely` }
      ],
      correctAnswer: 'A',
      explanation: `${keyTerm} is defined as: ${meaning}. Options B, C, and D mischaracterize its purpose and operational context.`,
      category: sec.heading,
      difficulty: 'medium'
    });
  });

  // Ensure minimum question count
  if (questions.length === 0) {
    questions.push(
      {
        id: 'qz-1',
        question: `What is the most effective approach to mastering ${topic}?`,
        options: [
          { id: 'A', text: 'Passive reading and highlighting notes without testing' },
          { id: 'B', text: 'Active recall, spaced repetition, and first-principles synthesis' },
          { id: 'C', text: 'Cramming all material the night before execution' },
          { id: 'D', text: 'Memorizing terminology without conceptual understanding' }
        ],
        correctAnswer: 'B',
        explanation: 'Cognitive science consistently proves that active recall and spaced repetition dramatically outperform passive reading for long-term memory consolidation.',
        category: 'Learning Science',
        difficulty: 'easy'
      },
      {
        id: 'qz-2',
        question: `When building systems or workflows around ${topic}, what should be prioritized first?`,
        options: [
          { id: 'A', text: 'Complex visual styling and edge-case decorations' },
          { id: 'B', text: 'Core functional invariants, constraints, and deterministic outputs' },
          { id: 'C', text: 'Premature optimization for theoretical billion-user scale' },
          { id: 'D', text: 'Ignoring user feedback in favor of assumptions' }
        ],
        correctAnswer: 'B',
        explanation: 'Engineering best practices mandate locking down functional invariants and core mechanics before adding surface complexity.',
        category: 'System Design',
        difficulty: 'medium'
      }
    );
  }

  return questions.slice(0, count);
}

/**
 * Converts any Mind Map result into Flashcards in 1-click
 */
export function convertMindMapToFlashcards(mindMap: MindMapResult): FlashcardItem[] {
  const cards: FlashcardItem[] = [];
  let id = 1;

  mindMap.branches.forEach(branch => {
    // Branch summary card
    if (branch.summary) {
      cards.push({
        id: `fc-mm-${id++}`,
        question: `In ${mindMap.centralTopic}, what is the scope of "${branch.title}"?`,
        answer: branch.summary,
        category: branch.title,
        keyTakeaway: `Key pillar for ${branch.title}.`,
        easeFactor: 2.5,
        intervalDays: 1,
        status: 'new'
      });
    }

    // Subtopic cards
    branch.subtopics.forEach(sub => {
      cards.push({
        id: `fc-mm-${id++}`,
        question: `What is ${sub.title} and how does it fit under ${branch.title}?`,
        answer: `${sub.details || sub.title}${sub.examples && sub.examples.length > 0 ? ` (e.g. ${sub.examples.join(', ')})` : ''}`,
        category: branch.title,
        keyTakeaway: sub.title,
        easeFactor: 2.5,
        intervalDays: 1,
        status: 'new'
      });
    });
  });

  return cards;
}

/**
 * Converts any Mind Map result into Quiz Questions in 1-click
 */
export function convertMindMapToQuiz(mindMap: MindMapResult): QuizQuestion[] {
  const quizzes: QuizQuestion[] = [];
  let id = 1;

  mindMap.branches.forEach((branch, bIdx) => {
    branch.subtopics.slice(0, 2).forEach((sub, sIdx) => {
      // Find distractor titles from other branches
      const otherBranches = mindMap.branches.filter(b => b.id !== branch.id);
      const distractor1 = otherBranches[0]?.subtopics[0]?.title || 'Unrelated cosmetic modification';
      const distractor2 = otherBranches[1]?.subtopics[0]?.title || 'Deprecated legacy procedure';

      quizzes.push({
        id: `qz-mm-${id++}`,
        question: `Which concept under "${branch.title}" is described as: "${sub.details || sub.title}"?`,
        options: [
          { id: 'A', text: sub.title },
          { id: 'B', text: distractor1 },
          { id: 'C', text: distractor2 },
          { id: 'D', text: 'None of the above' }
        ],
        correctAnswer: 'A',
        explanation: `${sub.title} directly addresses this definition within the "${branch.title}" pillar.`,
        category: branch.title,
        difficulty: (bIdx === 0 ? 'easy' : sIdx === 0 ? 'medium' : 'hard')
      });
    });
  });

  return quizzes;
}
