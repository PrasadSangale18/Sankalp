import type { MindMapResult, FlashcardItem, QuizQuestion } from './cogniGuideEngine';

export interface MindMapHubCategory {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  iconName: string;
  subhubsCount: number;
}

export interface MindMapHubTemplate {
  id: string;
  hubId: string;
  title: string;
  subtitle: string;
  description: string;
  language: 'en' | 'it' | 'fr' | 'es' | 'de' | 'hi';
  languageLabel: string;
  tags: string[];
  nodeCount: number;
  estMinutes: number;
  data: {
    centralTopic: string;
    overview: string;
    branches: Array<{
      title: string;
      summary: string;
      color?: string;
      subtopics: Array<{
        title: string;
        details: string;
        examples?: string[];
      }>;
    }>;
    flashcards: Array<{
      question: string;
      answer: string;
      category: string;
      keyTakeaway: string;
    }>;
    quizzes: Array<{
      question: string;
      options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
      correctAnswer: 'A' | 'B' | 'C' | 'D';
      explanation: string;
    }>;
  };
}

export const MIND_MAP_HUBS: MindMapHubCategory[] = [
  {
    id: 'technology-and-programming',
    title: 'Technology & Programming',
    subtitle: 'Distributed systems, system design, algorithm structures & cloud',
    description: 'Master backend architectures, algorithmic complexity, container orchestration, and state machine consensus protocols.',
    color: '#2563EB',
    iconName: 'Cpu',
    subhubsCount: 14
  },
  {
    id: 'academic-and-exams',
    title: 'Academic & Exams',
    subtitle: 'Exam revision, university lecture outlines & scientific foundations',
    description: 'High-yield active recall templates for cellular biology, calculus, physics mechanics, and university exam preparation.',
    color: '#8B5CF6',
    iconName: 'GraduationCap',
    subhubsCount: 18
  },
  {
    id: 'health-wellness-and-medicine',
    title: 'Health, Wellness & Medicine',
    subtitle: 'Circadian biology, nutritional biochemistry, sleep & physiology',
    description: 'Science-backed templates for sleep optimization, VO2 max conditioning, cellular metabolism, and autonomic nervous system regulation.',
    color: '#10B981',
    iconName: 'HeartPulse',
    subhubsCount: 12
  },
  {
    id: 'personal-finance-and-life-skills',
    title: 'Personal Finance & Life Skills',
    subtitle: 'Asset allocation, cash flow, compounding, negotiation & habits',
    description: 'Boglehead index investing, emergency liquidity buffers, behavioral budgeting, and high-leverage life operating systems.',
    color: '#059669',
    iconName: 'Wallet',
    subhubsCount: 11
  },
  {
    id: 'general-topic-mind-maps',
    title: 'General Topic & Mental Models',
    subtitle: 'Cognitive biases, first principles, decision matrices & logic',
    description: 'Deconstruct complex reality with Kahneman prospect theory, Occam\'s razor, second-order thinking, and inversion.',
    color: '#2E7D5B',
    iconName: 'Brain',
    subhubsCount: 16
  },
  {
    id: 'business-and-professional',
    title: 'Business & Professional',
    subtitle: 'Product roadmaps, competitive moats, GTM funnels & leadership',
    description: 'Executive strategy templates covering Porter\'s Five Forces, OKR hierarchy, product requirement documents, and unit economics.',
    color: '#D97706',
    iconName: 'Briefcase',
    subhubsCount: 15
  },
  {
    id: 'creative-design-and-media',
    title: 'Creative, Design & Media',
    subtitle: 'Nielsen-Norman UX heuristics, design systems, storytelling & video',
    description: 'User interface architecture, visual hierarchy principles, narrative three-act structure, and multi-channel content funnels.',
    color: '#EC4899',
    iconName: 'Palette',
    subhubsCount: 10
  },
  {
    id: 'language-and-communication',
    title: 'Language & Communication',
    subtitle: 'Second language acquisition, persuasive rhetoric & technical writing',
    description: 'Accelerated linguistic fluency, spaced output practice, executive presentation structure, and concise documentation.',
    color: '#06B6D4',
    iconName: 'MessageSquare',
    subhubsCount: 9
  }
];

export const MIND_MAP_TEMPLATES: MindMapHubTemplate[] = [
  // 1. TECHNOLOGY & PROGRAMMING
  {
    id: 'tech-distributed-systems',
    hubId: 'technology-and-programming',
    title: 'Distributed Systems & Raft Consensus',
    subtitle: 'CAP theorem, quorum majorities, leader election, and log replication',
    description: 'Complete mental framework for high-availability distributed datastores and consensus protocols.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Distributed Systems', 'Raft', 'CAP Theorem', 'Backend'],
    nodeCount: 16,
    estMinutes: 25,
    data: {
      centralTopic: 'Distributed Systems Architecture',
      overview: 'Theoretical theorems, consensus mechanics, and fault-tolerance patterns governing multi-node computing clusters.',
      branches: [
        {
          title: 'Core Theorems & Trade-offs',
          summary: 'Mathematical physical limits in asynchronous networks.',
          color: '#2563EB',
          subtopics: [
            { title: 'CAP Theorem', details: 'Network partitions force a trade-off between strict Consistency and 100% Availability.', examples: ['CP: Spanner, ZooKeeper', 'AP: DynamoDB, Cassandra'] },
            { title: 'PACELC Extended Theorem', details: 'If Partition, choose A or C; Else, trade Latency against Consistency.', examples: ['MongoDB write concerns'] },
            { title: 'FLP Impossibility', details: 'No deterministic consensus protocol can guarantee safety and liveness with crash failures.' }
          ]
        },
        {
          title: 'Raft Consensus Protocol',
          summary: 'Understandable consensus using leader election and replicated state machines.',
          color: '#8B5CF6',
          subtopics: [
            { title: 'Leader Election', details: 'Heartbeat timeouts trigger election terms. Majority vote (N/2 + 1) grants leadership.', examples: ['etcd', 'Consul'] },
            { title: 'Log Replication', details: 'Leader writes uncommitted entry, broadcasts AppendEntries, commits upon quorum ACK.' },
            { title: 'Split-Brain Protection', details: 'Minority partitions cannot reach quorum, preventing divergent branch history.' }
          ]
        },
        {
          title: 'Resilience Patterns',
          summary: 'Surviving real-world hardware and network degradation.',
          color: '#10B981',
          subtopics: [
            { title: 'Circuit Breaker Pattern', details: 'Fails fast when error rates cross trip threshold, preventing downstream collapse.', examples: ['Resilience4j', 'Envoy'] },
            { title: 'Consistent Hashing', details: 'Circular keyspace mapping that limits re-shuffling to K/N items during cluster autoscaling.' },
            { title: 'Idempotency Keys', details: 'Ensures repeated retry requests yield identical outcomes without duplicate execution.' }
          ]
        }
      ],
      flashcards: [
        { question: 'What does the CAP Theorem state?', answer: 'In the presence of a network partition (P), a distributed system must choose between Consistency (C) and Availability (A).', category: 'Theorems', keyTakeaway: 'You cannot choose CA because network partitions cannot be prevented.' },
        { question: 'How does Raft maintain consistency during a network partition?', answer: 'Raft requires a strict majority quorum (N/2 + 1) to commit log entries. The partition with the minority of nodes cannot commit writes, preventing split-brain anomalies.', category: 'Consensus', keyTakeaway: 'Split-brain is avoided by quorum majorities.' },
        { question: 'What is the purpose of Consistent Hashing?', answer: 'Consistent Hashing maps both keys and servers to a circular ring, so adding or removing a node only redistributes K/N keys rather than all keys.', category: 'Partitioning', keyTakeaway: 'Prevents massive cache invalidation during cluster autoscaling.' }
      ],
      quizzes: [
        {
          question: 'Under a network partition, an AP system prioritizes which guarantee at the expense of strict linearizability?',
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
        }
      ]
    }
  },

  // 2. ACADEMIC & EXAMS
  {
    id: 'acad-cellular-respiration',
    hubId: 'academic-and-exams',
    title: 'Cellular Respiration & Bioenergetics',
    subtitle: 'Glycolysis, Krebs cycle, electron transport chain, and ATP synthase',
    description: 'High-yield university biology outline breaking down eukaryotic energy synthesis.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Biology', 'Biochemistry', 'Pre-Med', 'Exams'],
    nodeCount: 15,
    estMinutes: 20,
    data: {
      centralTopic: 'Cellular Respiration',
      overview: 'Metabolic pathway by which cells convert biochemical energy from nutrients into ATP.',
      branches: [
        {
          title: 'Glycolysis (Cytoplasm)',
          summary: 'Anaerobic breakdown of glucose into pyruvate.',
          color: '#8B5CF6',
          subtopics: [
            { title: 'Energy Investment Phase', details: 'Consumes 2 ATP to phosphorylate glucose into fructose-1,6-bisphosphate.' },
            { title: 'Energy Payoff Phase', details: 'Yields 4 ATP (net 2 ATP) and 2 NADH per glucose molecule via substrate-level phosphorylation.' },
            { title: 'Pyruvate Oxidation', details: 'Pyruvate converted to Acetyl-CoA, releasing CO2 and producing 1 NADH per pyruvate.' }
          ]
        },
        {
          title: 'Krebs Cycle (Mitochondrial Matrix)',
          summary: 'Cyclic oxidation producing high-energy electron carriers.',
          color: '#2563EB',
          subtopics: [
            { title: 'Citrate Synthesis', details: 'Acetyl-CoA (2C) combines with Oxaloacetate (4C) to form Citrate (6C).' },
            { title: 'Decarboxylation & Yield', details: 'Per turn: generates 3 NADH, 1 FADH2, 1 ATP/GTP, releasing 2 CO2 waste molecules.' }
          ]
        },
        {
          title: 'Oxidative Phosphorylation (Inner Membrane)',
          summary: 'Chemiosmotic proton gradient driving ATP Synthase.',
          color: '#10B981',
          subtopics: [
            { title: 'Electron Transport Chain (ETC)', details: 'Complexes I-IV transfer electrons from NADH/FADH2 to O2, pumping H+ into intermembrane space.' },
            { title: 'Proton Motive Force', details: 'Electrochemical gradient created across the inner mitochondrial membrane.' },
            { title: 'ATP Synthase Molecular Motor', details: 'Protons flow back down gradient, rotating the F1/F0 subunit to generate ~26-28 ATP.' }
          ]
        }
      ],
      flashcards: [
        { question: 'What is the net ATP yield of Glycolysis per glucose molecule?', answer: 'Net 2 ATP (4 ATP generated minus 2 ATP invested during activation phase).', category: 'Glycolysis', keyTakeaway: 'Occurs in the cytoplasm without requiring oxygen.' },
        { question: 'What serves as the final electron acceptor in aerobic respiration?', answer: 'Molecular Oxygen (O2), which accepts electrons and protons at Complex IV to form H2O.', category: 'ETC', keyTakeaway: 'Without O2, electron flow backs up and oxidative phosphorylation halts.' },
        { question: 'Where does the Krebs Cycle occur in eukaryotic cells?', answer: 'Inside the Mitochondrial Matrix.', category: 'Krebs Cycle', keyTakeaway: 'Produces the majority of NADH and FADH2 electron carriers.' }
      ],
      quizzes: [
        {
          question: 'What directly powers the rotation of the ATP Synthase rotor to phosphorylate ADP into ATP?',
          options: [
            { id: 'A', text: 'Direct hydrolysis of glucose' },
            { id: 'B', text: 'Proton flow down the electrochemical gradient through the F0 channel' },
            { id: 'C', text: 'Direct absorption of solar photons' },
            { id: 'D', text: 'Active transport of sodium ions' }
          ],
          correctAnswer: 'B',
          explanation: 'Peter Mitchell\'s chemiosmotic hypothesis proved that the proton motive force directly drives the mechanical rotation of ATP Synthase.'
        }
      ]
    }
  },

  // 2B. AI & COMPUTER SCIENCE EXAMS (UNIT 2)
  {
    id: 'academic-ai-hierarchical-chaining',
    hubId: 'academic-and-exams',
    title: 'Hierarchical Learning & Chaining in AI (Unit 2)',
    subtitle: 'Layered representation, forward inference rules & backward goal recursion',
    description: 'High-yield computer science exam review deconstructing deep learning layers, HRL sub-goals, and the 10-point forward vs backward chaining matrix.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Artificial Intelligence', 'Hierarchical Learning', 'Forward Chaining', 'Backward Chaining', 'Unit 2', 'Prolog', 'Exam Prep'],
    nodeCount: 18,
    estMinutes: 20,
    data: {
      centralTopic: 'Hierarchical Learning & Chaining in AI',
      overview: 'How AI structures knowledge into layers from simple to complex, and reasons over it using forward data-driven and backward goal-driven inference.',
      branches: [
        {
          title: 'Hierarchical Learning Mechanics',
          summary: 'Decomposing complex problems into step-by-step layered abstractions.',
          color: '#8B5CF6',
          subtopics: [
            { title: 'Layered Representation', details: 'Lower layers extract basic primitives (edges, phonemes); higher layers combine them into semantic abstractions (objects, intent).' },
            { title: 'Task Decomposition', details: 'Complex multi-stage problems are broken into modular subtasks that can be solved and trained independently.' },
            { title: 'Domains & Transferability', details: 'CNNs (edges → shapes → objects), Hierarchical RL (meta-controller → motor primitives), NLP (tokens → syntax → semantics).' }
          ]
        },
        {
          title: 'Forward Chaining (Data-Driven)',
          summary: 'Bottom-up reasoning from known facts to derived conclusions.',
          color: '#2563EB',
          subtopics: [
            { title: 'Inference Engine Cycle', details: 'Match rule IF conditions with known facts in database → fire rules → assert new conclusions into memory.' },
            { title: 'Applications & Characteristics', details: 'Used in expert production systems (CLIPS, Drools), real-time monitoring and event planning. High memory requirement.' }
          ]
        },
        {
          title: 'Backward Chaining (Goal-Driven)',
          summary: 'Top-down reasoning from hypothesis to supporting evidence.',
          color: '#2E7D5B',
          subtopics: [
            { title: 'Goal Decomposition', details: 'Start with query goal → find rules that conclude it → recursively treat preconditions as sub-goals to verify.' },
            { title: 'Applications & Characteristics', details: 'Used in Prolog logic programming, medical diagnostic systems (MYCIN), and automated theorem proving. Highly focused memory.' }
          ]
        }
      ],
      flashcards: [
        { question: 'What is the primary starting point difference between Forward and Backward Chaining?', answer: 'Forward chaining starts with known facts; Backward chaining starts with a hypothesis/goal to be proven.', category: 'Inference', keyTakeaway: 'Data-driven (bottom-up) vs Goal-driven (top-down).' },
        { question: 'Why does Forward Chaining consume more working memory than Backward Chaining?', answer: 'It asserts and stores all intermediate derived facts as rules fire, whereas backward chaining only tracks sub-goals relevant to the active hypothesis.', category: 'Memory', keyTakeaway: 'Broad exploration stores large fact sets.' },
        { question: 'Give a classic example of Backward Chaining in medical diagnosis.', answer: 'Goal: "Does patient have Flu?" -> System looks for rule concluding Flu, then queries whether Fever and Cough facts are present.', category: 'Clinical Example', keyTakeaway: 'Validates disease by working backward to test symptoms.' }
      ],
      quizzes: [
        {
          question: 'Which AI reasoning method is most suitable for a real-time server telemetry alert system monitoring thousands of incoming log facts?',
          options: [
            { id: 'A', text: 'Backward Chaining' },
            { id: 'B', text: 'Forward Chaining' },
            { id: 'C', text: 'Hierarchical Clustering only' },
            { id: 'D', text: 'Simulated Annealing' }
          ],
          correctAnswer: 'B',
          explanation: 'Forward chaining is data-driven, making it ideal when continuous streams of raw facts arrive and need to trigger threshold rules.'
        }
      ]
    }
  },

  // 3. HEALTH, WELLNESS & MEDICINE
  {
    id: 'health-circadian-biology',
    hubId: 'health-wellness-and-medicine',
    title: 'Circadian Biology & Sleep Architecture',
    subtitle: 'Suprachiasmatic nucleus, melatonin cycle, sleep spindles, and REM',
    description: 'Evidence-based framework for circadian entrainment, slow-wave sleep, and neurocognitive restoration.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Sleep', 'Circadian Rhythms', 'Huberman', 'Neuroscience'],
    nodeCount: 14,
    estMinutes: 18,
    data: {
      centralTopic: 'Circadian Biology & Sleep Science',
      overview: 'Biological pacemaking systems coordinating hormone secretion, body temperature, and neural sleep stages.',
      branches: [
        {
          title: 'Master Clock Entrainment',
          summary: 'How light resets the suprachiasmatic nucleus (SCN).',
          color: '#10B981',
          subtopics: [
            { title: 'Morning Photonic Stimulus', details: 'Viewing 10,000+ lux sunlight within 30 minutes of waking triggers cortisol peak and starts 16h melatonin timer.' },
            { title: 'Intrinsically Photosensitive Retinal Ganglion Cells (ipRGCs)', details: 'Melanopsin-expressing neurons projecting directly to the hypothalamic master clock.' },
            { title: 'Evening Blue Light Attenuation', details: 'Avoiding 460nm-480nm spectrum after sunset prevents acute melatonin suppression.' }
          ]
        },
        {
          title: 'Sleep Architecture Stages',
          summary: 'Non-REM slow-wave memory consolidation and REM emotional regulation.',
          color: '#2563EB',
          subtopics: [
            { title: 'Stage N3 (Slow-Wave Sleep)', details: 'Delta waves (0.5-4 Hz), growth hormone release, glymphatic brain waste clearance.' },
            { title: 'REM Sleep & Atonia', details: 'Desynchronized beta-like waves, vivid dreaming, motor inhibition, emotional depotentiation.' },
            { title: '90-Minute Ultradian Sleep Cycles', details: '4-6 cycles per night; early night dominated by N3 SWS, late night by REM.' }
          ]
        },
        {
          title: 'Circadian Metabolic Synchrony',
          summary: 'Peripheral organ clocks in liver, pancreas, and muscle.',
          color: '#F59E0B',
          subtopics: [
            { title: 'Time-Restricted Eating', details: 'Limiting caloric intake to active diurnal window preserves insulin sensitivity.' },
            { title: 'Core Body Temperature Curve', details: 'A drop of 1-2°F is required for sleep initiation; morning temperature rise triggers wakefulness.' }
          ]
        }
      ],
      flashcards: [
        { question: 'What is the role of the Suprachiasmatic Nucleus (SCN)?', answer: 'The SCN in the hypothalamus acts as the body\'s master circadian clock, entrained primarily by photonic light input via melanopsin retinal ganglion cells.', category: 'Master Clock', keyTakeaway: 'Early morning sunlight is the primary zeitgeber (time-giver).' },
        { question: 'What biological process occurs primarily during Stage N3 Slow-Wave Sleep?', answer: 'Physical tissue repair, growth hormone secretion, and glymphatic clearance of neurotoxic metabolic waste (e.g., beta-amyloid).', category: 'Sleep Stages', keyTakeaway: 'Early-night sleep debt impairs cellular physical restoration.' }
      ],
      quizzes: [
        {
          question: 'Why is viewing bright sunlight within 30-60 minutes of waking biologically critical?',
          options: [
            { id: 'A', text: 'It suppresses vitamin D synthesis' },
            { id: 'B', text: 'It sets an internal circadian timer that promotes natural melatonin release ~14-16 hours later' },
            { id: 'C', text: 'It lowers core body temperature instantly' },
            { id: 'D', text: 'It forces the brain into immediate alpha wave drowsiness' }
          ],
          correctAnswer: 'B',
          explanation: 'Morning light entrains the SCN, anchors the cortisol awakening response, and establishes the timing for nocturnal melatonin secretion.'
        }
      ]
    }
  },

  {
    id: 'health-procrastination-psychology',
    hubId: 'health-wellness-and-medicine',
    title: 'Psychology of Procrastination & Emotion Regulation',
    subtitle: 'Amygdala threat avoidance, 4 archetypes, and clinical behavioral activation',
    description: 'Evidence-based cognitive science framework converting emotional delay into effortless productivity using the 2-Minute Rule, implementation intentions, and self-compassion.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Procrastination', 'Psychology', 'Productivity', 'Emotion Regulation', 'Neuroscience'],
    nodeCount: 16,
    estMinutes: 20,
    data: {
      centralTopic: 'Psychology of Procrastination to Productivity',
      overview: 'Procrastination is an emotion-regulation coping mechanism, not a lack of willpower or time management. Grounded in Wikipedia, Psychology Today, Cleveland Clinic, and Verywell Mind.',
      branches: [
        {
          title: 'Nature & Root Cause',
          summary: 'Why delay is an affective coping mechanism rather than poor time management.',
          color: '#10B981',
          subtopics: [
            { title: 'Emotion Regulation Problem', details: 'Driven by tactical avoidance of negative emotional states: anxiety, boredom, fear of failure, and vulnerability.' },
            { title: 'The Avoidance Relief Loop', details: 'Delaying provides immediate temporary relief, creating operant conditioning that reinforces chronic postponement.' },
            { title: 'Prevalence & Impact', details: 'Chronically affects ~20% of adults; elevates stress, guilt, and degrades long-term health and academic/career outcomes.' }
          ]
        },
        {
          title: 'Neuroscience & Brain Factors',
          summary: 'The battle between the limbic amygdala and the prefrontal cortex.',
          color: '#2563EB',
          subtopics: [
            { title: 'Amygdala Threat Response', details: 'Treats daunting or ambiguous tasks as physical threats, activating behavioral freeze and flight.' },
            { title: 'Prefrontal Cortex Tug-of-War', details: 'Conflict between long-term planning systems (PFC) and immediate hedonic comfort systems (limbic).' },
            { title: 'Temporal Discounting', details: 'Distant rewards feel neurologically trivial compared to immediate comfort of low-stakes micro-distractions.' }
          ]
        },
        {
          title: 'The 4 Procrastinator Archetypes',
          summary: 'The 4 psychological profiles identified in clinical literature.',
          color: '#F59E0B',
          subtopics: [
            { title: 'The Perfectionist', details: 'Avoids flaw and criticism; holds work hostage to unattainable ideals. Antidote: Messy First Draft & 80% Rule.' },
            { title: 'The Avoider', details: 'Avoids discomfort, vulnerability, or judgment. Antidote: Affective labeling ("Name it to tame it") & 120s Rule.' },
            { title: 'The Thrill-Seeker', details: 'Urgency addict relying on last-minute cortisol surges. Antidote: Gamified micro-deadlines & timed sprints.' },
            { title: 'The Overwhelmed', details: 'Working memory saturation before monolithic boulders. Antidote: Single atomic physical step reduction.' }
          ]
        },
        {
          title: 'Evidence-Based Productivity Strategies',
          summary: 'Clinical behavioral interventions proven to restore executive momentum.',
          color: '#8B5CF6',
          subtopics: [
            { title: 'The 2-Minute Micro-Action Rule', details: 'Shrink entry threshold until starting requires negligible activation energy. Momentum sustains flow.' },
            { title: 'Implementation Intentions (If-Then)', details: 'Pre-deciding context ("IF it is 9 AM, THEN I open doc and write 1 line") transfers control to environmental triggers.' },
            { title: 'Self-Compassion & Forgiveness', details: 'Wohl et al. showed forgiving past delay halts secondary shame spirals and significantly increases subsequent follow-through.' }
          ]
        }
      ],
      flashcards: [
        {
          question: 'Why is procrastination classified as an emotion-regulation failure rather than poor time management?',
          answer: 'Procrastination is driven by avoiding distressing emotions (anxiety, dread, fear of failure, boredom). Planners and clocks cannot fix the limbic distress triggered by a task; only emotional regulation and friction reduction can.',
          category: 'Core Psychology',
          keyTakeaway: 'Address the feeling, not just the clock.'
        },
        {
          question: 'What neurobiological conflict occurs during task procrastination?',
          answer: 'The amygdala perceives the daunting task as an emotional threat and activates avoidance behaviors, while the prefrontal cortex (responsible for long-term goals) loses control due to temporal discounting and cognitive fatigue.',
          category: 'Neuroscience',
          keyTakeaway: 'Amygdala (threat avoidance) overpowers Prefrontal Cortex.'
        },
        {
          question: 'Name the 4 primary types of procrastinators identified in psychological literature.',
          answer: '1. Perfectionist (fears mistakes/imperfection)\n2. Avoider (avoids anxiety/judgment/discomfort)\n3. Thrill-Seeker (relies on last-minute adrenaline rush)\n4. Overwhelmed (freezes when task scale exceeds working memory).',
          category: 'Typology',
          keyTakeaway: 'Each archetype requires a tailored behavioral antidote.'
        }
      ],
      quizzes: [
        {
          question: 'According to empirical studies (e.g. Wohl et al.), what was the measured effect of students forgiving themselves for procrastinating on their first exam?',
          options: [
            { id: 'A', text: 'They procrastinated significantly more on the next exam' },
            { id: 'B', text: 'They procrastinated significantly LESS on subsequent exams' },
            { id: 'C', text: 'It had zero effect on their behavior' },
            { id: 'D', text: 'They completely dropped out of university' }
          ],
          correctAnswer: 'B',
          explanation: 'Self-forgiveness dissolves the guilt, shame, and self-recrimination that trigger secondary avoidance, empowering students to engage with fresh motivation.'
        }
      ]
    }
  },

  // 4. PERSONAL FINANCE & LIFE SKILLS
  {
    id: 'finance-asset-allocation',
    hubId: 'personal-finance-and-life-skills',
    title: 'Asset Allocation & Index Investing',
    subtitle: 'Boglehead 3-fund portfolio, modern portfolio theory, and fee drag',
    description: 'Systematic passive wealth accumulation based on low-cost total market indexing and mathematical rebalancing.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Finance', 'Investing', 'Bogleheads', 'Wealth'],
    nodeCount: 14,
    estMinutes: 20,
    data: {
      centralTopic: 'Asset Allocation & Long-Term Investing',
      overview: 'Evidence-based framework for capital preservation, market diversification, and compounding equity returns.',
      branches: [
        {
          title: 'The Boglehead Core Philosophy',
          summary: 'Low-cost, broad-market index funds outperform 90%+ of active managers.',
          color: '#059669',
          subtopics: [
            { title: 'Total Market Indexing', details: 'Capturing global economic growth through comprehensive index capitalization (VTI / VXUS).' },
            { title: 'Minimizing Expense Ratios & Drag', details: 'A 1% management fee erodes over 28% of total portfolio value over a 30-year compounding horizon.' },
            { title: 'Eliminating Market Timing', details: 'Time in the market consistently beats timing the market; missing the 10 best days cuts returns in half.' }
          ]
        },
        {
          title: 'Portfolio Construction',
          summary: 'Balancing risk tolerance against investment time horizon.',
          color: '#2563EB',
          subtopics: [
            { title: 'Three-Fund Portfolio Structure', details: 'Total US Stock Market + Total International Stock Market + Total Bond Market.' },
            { title: 'Systematic Rebalancing', details: 'Annual rebalancing mathematically forces selling appreciated assets to buy underperforming assets.' },
            { title: 'Emergency Cash Reserves', details: '3-6 months of non-negotiable living expenses held in high-yield liquid instruments (Treasuries / HYSA).' }
          ]
        }
      ],
      flashcards: [
        { question: 'What is the mathematical impact of a 1% annual fee on a 30-year investment horizon?', answer: 'A 1% fee consumes roughly 25-30% of total terminal wealth due to the compound loss of reinvested earnings.', category: 'Fee Drag', keyTakeaway: 'Always choose ultra-low-cost index funds with <0.05% expense ratios.' },
        { question: 'What components make up the classic Boglehead Three-Fund Portfolio?', answer: '1) Total Domestic Stock Index, 2) Total International Stock Index, and 3) Total Bond Market Index.', category: 'Portfolio Construction', keyTakeaway: 'Maximum diversification with minimum complexity.' }
      ],
      quizzes: [
        {
          question: 'According to decades of financial research by Jack Bogle and SPIVA, what percentage of active fund managers fail to beat their benchmark index over 15 years?',
          options: [
            { id: 'A', text: 'Under 25%' },
            { id: 'B', text: 'Approximately 50%' },
            { id: 'C', text: 'Over 85% to 90%' },
            { id: 'D', text: 'Zero, all active managers beat index funds' }
          ],
          correctAnswer: 'C',
          explanation: 'SPIVA data proves that after accounting for fees, trading friction, and taxes, ~90% of actively managed funds underperform simple low-cost broad index benchmarks.'
        }
      ]
    }
  },

  // 5. GENERAL TOPIC & MENTAL MODELS
  {
    id: 'general-cognitive-biases',
    hubId: 'general-topic-mind-maps',
    title: 'Cognitive Biases & Mental Models',
    subtitle: 'System 1 vs System 2, confirmation bias, sunk cost, and loss aversion',
    description: 'Essential toolkit for rational decision-making, critical thinking, and objective analysis.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Mental Models', 'Psychology', 'Kahneman', 'Decision Making'],
    nodeCount: 16,
    estMinutes: 22,
    data: {
      centralTopic: 'Cognitive Biases & Mental Models',
      overview: 'Systematic patterns of deviation from norm or rationality in judgment, decision-making, and critical thinking.',
      branches: [
        {
          title: 'Decision-Making Biases',
          summary: 'Cognitive shortcuts leading to systematic misjudgment under uncertainty.',
          color: '#2E7D5B',
          subtopics: [
            { title: 'Confirmation Bias', details: 'Searching for, interpreting, and recalling information confirming prior beliefs while ignoring disconfirming data.' },
            { title: 'Sunk Cost Fallacy', details: 'Continuing an endeavor based on cumulative invested resources rather than prospective future utility.' },
            { title: 'Loss Aversion', details: 'Psychological pain of losing is ~2x more powerful than equivalent pleasure of winning.' }
          ]
        },
        {
          title: 'Reasoning Frameworks',
          summary: 'Mental models that cut through noise to uncover truth.',
          color: '#2563EB',
          subtopics: [
            { title: 'First-Principles Thinking', details: 'Boiling a problem down to its most fundamental truths that cannot be deduced any further, then reasoning up.' },
            { title: 'Inversion (Jacobi)', details: 'Instead of asking how to achieve success, ask how to guarantee failure, then systematically avoid those mistakes.' },
            { title: 'Second-Order Thinking', details: 'Asking "And then what?" to anticipate unintended downstream consequences.' }
          ]
        }
      ],
      flashcards: [
        { question: 'What is Inversion as a mental model?', answer: 'Inversion involves approaching problems backward: analyzing what would cause catastrophic failure and systematically eliminating those risks, rather than only planning for success.', category: 'Mental Models', keyTakeaway: '"Invert, always invert" — Carl Jacobi.' },
        { question: 'What is First-Principles Thinking?', answer: 'Deconstructing a problem into its fundamental physical or mathematical invariants, then building a solution up from those core truths without relying on analogy.', category: 'First Principles', keyTakeaway: 'Differentiates true innovation from copycat iteration.' }
      ],
      quizzes: [
        {
          question: 'Elon Musk famously used First-Principles Thinking to calculate battery cost for Tesla by:',
          options: [
            { id: 'A', text: 'Negotiating bulk volume discounts with existing suppliers' },
            { id: 'B', text: 'Pricing the raw London Metal Exchange constituent materials (carbon, nickel, aluminum, polymers) on the spot market' },
            { id: 'C', text: 'Copying consumer laptop battery manufacturing pipelines' },
            { id: 'D', text: 'Waiting for government subsidies to lower prices' }
          ],
          correctAnswer: 'B',
          explanation: 'Instead of accepting the historical $600/kWh battery price, he broke the battery down to raw material spot prices (~$80/kWh) and engineered manufacturing from first principles.'
        }
      ]
    }
  },

  // 6. BUSINESS & PROFESSIONAL
  {
    id: 'biz-product-management',
    hubId: 'business-and-professional',
    title: 'Product Management & PRD Formulation',
    subtitle: 'Problem definition, user journeys, acceptance criteria, and North Star metric',
    description: 'End-to-end blueprint for crafting actionable Product Requirement Documents (PRDs) and prioritizing roadmaps.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Product Management', 'PRD', 'Agile', 'Strategy'],
    nodeCount: 15,
    estMinutes: 20,
    data: {
      centralTopic: 'Product Management Lifecycle',
      overview: 'Systematic methodology to discover, validate, specify, and launch software products that solve acute user pain points.',
      branches: [
        {
          title: 'Problem Discovery & Validation',
          summary: 'Validating real user friction before writing specifications.',
          color: '#D97706',
          subtopics: [
            { title: 'The Mom Test', details: 'Asking customers about specific past behaviors and workarounds rather than speculative future opinions.' },
            { title: 'Jobs-To-Be-Done (JTBD)', details: 'Understanding the underlying functional, emotional, and social job the user hires the product to complete.' },
            { title: 'Opportunity Solution Tree', details: 'Mapping desired outcomes to user opportunities, solutions, and concrete assumption tests.' }
          ]
        },
        {
          title: 'PRD Core Architecture',
          summary: 'Structure of an executive, unambiguous Product Requirement Document.',
          color: '#2563EB',
          subtopics: [
            { title: 'Problem Statement & Context', details: 'Quantifying user pain, business opportunity, and target persona.' },
            { title: 'Non-Goals (Out of Scope)', details: 'Explicitly defining what the product will NOT do to prevent scope creep.' },
            { title: 'Acceptance Criteria & Edge Cases', details: 'Unambiguous Given-When-Then rules defining Definition of Done for engineering.' }
          ]
        }
      ],
      flashcards: [
        { question: 'Why is defining "Non-Goals" critical in a PRD?', answer: 'Non-goals establish explicit project boundaries, preventing scope creep and aligning cross-functional teams on what is deliberately excluded from the current milestone.', category: 'PRD Specifications', keyTakeaway: 'Strategy is about deciding what NOT to do.' },
        { question: 'What is the North Star Metric?', answer: 'The single key metric that best captures the core value your product delivers to customers, serving as a primary guiding compass for company-wide focus.', category: 'Metrics', keyTakeaway: 'Connects customer value directly to long-term business retention.' }
      ],
      quizzes: [
        {
          question: 'According to Rob Fitzpatrick\'s "The Mom Test", which interview question yields the most reliable user research data?',
          options: [
            { id: 'A', text: '"Would you buy a product that automatically organizes your notes?"' },
            { id: 'B', text: '"How much would you pay for an AI mind map tool?"' },
            { id: 'C', text: '"Tell me about the last time you tried to organize your notes. What software did you use and what failed?"' },
            { id: 'D', text: '"Do you think AI is the future of productivity?"' }
          ],
          correctAnswer: 'C',
          explanation: 'The Mom Test proves that asking about actual past behaviors and concrete workarounds reveals true willingness to solve problems, while speculative questions elicit false politeness.'
        }
      ]
    }
  },

  // 7. CREATIVE, DESIGN & MEDIA
  {
    id: 'creative-ux-heuristics',
    hubId: 'creative-design-and-media',
    title: 'Nielsen-Norman UX Heuristics & Interface Design',
    subtitle: 'System feedback, error prevention, recognition vs recall, and visual hierarchy',
    description: 'Gold-standard usability heuristics for web, mobile, and software user experience design.',
    language: 'en',
    languageLabel: 'English',
    tags: ['UI/UX', 'Design', 'Heuristics', 'Usability'],
    nodeCount: 14,
    estMinutes: 18,
    data: {
      centralTopic: 'UI/UX Usability Heuristics',
      overview: 'Ten foundational usability principles established by Jakob Nielsen for user interface design.',
      branches: [
        {
          title: 'System Feedback & Control',
          summary: 'Keeping users informed and in command of interface state.',
          color: '#EC4899',
          subtopics: [
            { title: 'Visibility of System Status', details: 'Providing immediate, clear feedback for user actions within appropriate timeframes (loaders, badges, toasts).' },
            { title: 'Match Between System & Real World', details: 'Using words, phrases, and concepts familiar to the user rather than internal technical jargon.' },
            { title: 'User Control & Freedom', details: 'Providing clear emergency exits, undo mechanisms, and non-destructive cancellation.' }
          ]
        },
        {
          title: 'Cognitive Load Reduction',
          summary: 'Minimizing memory burden and preventing human error.',
          color: '#8B5CF6',
          subtopics: [
            { title: 'Recognition Rather Than Recall', details: 'Minimizing cognitive load by making elements, actions, and options visible rather than forcing memory recall.' },
            { title: 'Error Prevention Before Recovery', details: 'Eliminating error-prone conditions or confirming risky actions before execution.' },
            { title: 'Consistency & Standards', details: 'Following platform conventions so users do not have to wonder whether different words mean the same thing.' }
          ]
        }
      ],
      flashcards: [
        { question: 'What is the difference between Recognition and Recall in UX design?', answer: 'Recognition is recognizing a visible option (e.g. icon or dropdown), requiring low cognitive effort. Recall requires retrieving information from memory without cues, placing high cognitive strain on the user.', category: 'Usability Heuristics', keyTakeaway: 'Always prefer visible recognition over forced memory recall.' },
        { question: 'What does "Visibility of System Status" require?', answer: 'The interface must always inform users about what is happening through appropriate feedback within reasonable time (e.g., progress bars, state indicators, instant response).', category: 'Heuristics', keyTakeaway: 'Never leave the user guessing if an action was received.' }
      ],
      quizzes: [
        {
          question: 'Which design pattern best demonstrates the UX heuristic "Error Prevention"?',
          options: [
            { id: 'A', text: 'Displaying a 404 page with a humorous illustration' },
            { id: 'B', text: 'Disabling a "Submit Payment" button until all required credit card fields are validated' },
            { id: 'C', text: 'Sending an email after a failed database transaction' },
            { id: 'D', text: 'Adding a 20-page legal disclaimer at signup' }
          ],
          correctAnswer: 'B',
          explanation: 'Disabling invalid submission states or providing real-time field validation prevents the user from committing an error in the first place, rather than recovering after the fact.'
        }
      ]
    }
  },

  // 8. LANGUAGE & COMMUNICATION
  {
    id: 'lang-second-language-acquisition',
    hubId: 'language-and-communication',
    title: 'Second Language Acquisition & Spaced Output',
    subtitle: 'Krashen input hypothesis, comprehensible output, and phoneme tuning',
    description: 'Cognitive linguistics framework for accelerated second language fluency and vocabulary retention.',
    language: 'en',
    languageLabel: 'English',
    tags: ['Linguistics', 'Language', 'Polyglot', 'Learning'],
    nodeCount: 14,
    estMinutes: 20,
    data: {
      centralTopic: 'Language Acquisition Science',
      overview: 'Evidence-based cognitive mechanisms for rapid second language mastery, phonological tuning, and spoken fluency.',
      branches: [
        {
          title: 'Input & Processing Theory',
          summary: 'Krashen\'s Comprehensible Input (i+1) hypothesis.',
          color: '#06B6D4',
          subtopics: [
            { title: 'Comprehensible Input (i+1)', details: 'Acquisition occurs when consuming messages that are understood, but contain grammar/vocabulary slightly beyond current level.' },
            { title: 'Affective Filter Hypothesis', details: 'Anxiety, low motivation, and self-consciousness act as cognitive mental blocks against language acquisition.' },
            { title: 'Spaced Repetition Sentence Mining', details: 'Extracting full natural sentences with target words rather than isolated dictionary definitions.' }
          ]
        },
        {
          title: 'Output & Neuromuscular Tuning',
          summary: 'Swain\'s Output Hypothesis and articulation practice.',
          color: '#2563EB',
          subtopics: [
            { title: 'Pushed Output Hypothesis', details: 'Speaking and writing force learners to move from semantic processing to syntactic grammatical structure.' },
            { title: 'Shadowing Technique', details: 'Speaking simultaneously while listening to native audio to tune motor articulation and intonation.' }
          ]
        }
      ],
      flashcards: [
        { question: 'What is Stephen Krashen\'s Comprehensible Input (i+1) hypothesis?', answer: 'Language learners acquire grammar and vocabulary naturally when exposed to messages they understand, where "i" is their current level and "+1" is the next level of challenge.', category: 'Linguistics', keyTakeaway: 'Immersion must be understandable to trigger acquisition.' },
        { question: 'Why is sentence mining superior to studying isolated flashcard vocabulary words?', answer: 'Sentence mining provides authentic grammatical context, natural prepositions, collocations, and emotional narrative memory anchors.', category: 'Study Strategies', keyTakeaway: 'Never learn words in a vacuum; learn complete sentences.' }
      ],
      quizzes: [
        {
          question: 'What is the primary benefit of the "Shadowing" technique in language learning?',
          options: [
            { id: 'A', text: 'It replaces the need to study grammar completely' },
            { id: 'B', text: 'It trains neuromuscular articulation, prosody, rhythm, and auditory reflexes by speaking simultaneously with native audio' },
            { id: 'C', text: 'It translates foreign text directly into native language' },
            { id: 'D', text: 'It is strictly used for silent reading comprehension' }
          ],
          correctAnswer: 'B',
          explanation: 'Professor Alexander Arguelles\' shadowing method builds rapid neuromuscular fluency and prosody by having the learner echo native audio with a fraction-of-a-second lag.'
        }
      ]
    }
  },

  // MULTILINGUAL TEMPLATES (Italian, French, Spanish, German)
  {
    id: 'it-storia-rinascimento',
    hubId: 'academic-and-exams',
    title: 'Il Rinascimento Italiano (Mappa Concettuale)',
    subtitle: 'Umanesimo, Firenze medicea, arte prospettica e rivoluzione scientifica',
    description: 'Mappa concettuale completa sul Rinascimento italiano per studenti e maturità.',
    language: 'it',
    languageLabel: 'Italiano',
    tags: ['Storia', 'Rinascimento', 'Maturità', 'Arte'],
    nodeCount: 14,
    estMinutes: 18,
    data: {
      centralTopic: 'Il Rinascimento Italiano',
      overview: 'Periodo storico e culturale di straordinaria fioritura artistica, letteraria e filosofica tra il XIV e il XVI secolo.',
      branches: [
        {
          title: 'Umanesimo e Centralità dell\'Uomo',
          summary: 'Riscoperta dei classici latini e greci.',
          color: '#8B5CF6',
          subtopics: [
            { title: 'Antropocentrismo', details: 'L\'uomo al centro dell\'universo come artefice del proprio destino (Homo Faber).' },
            { title: 'Filologia e Riscoperta', details: 'Lorenzo Valla dimostra la falsità della Donazione di Costantino.' }
          ]
        },
        {
          title: 'La Rivoluzione Artistica',
          summary: 'Prospettiva lineare geometrica e mimesi naturale.',
          color: '#2563EB',
          subtopics: [
            { title: 'Brunelleschi e la Prospettiva', details: 'Regole matematiche per rappresentare la profondità tridimensionale su superficie piana.' },
            { title: 'I Grandi Maestri', details: 'Leonardo da Vinci (lo sfumato), Michelangelo (il non-finito), Raffaello Sanzio.' }
          ]
        }
      ],
      flashcards: [
        { question: 'Cosa si intende per Antropocentrismo rinascimentale?', answer: 'La visione filosofica che pone l\'essere umano e la sua razionalità al centro del cosmo, in contrasto con il teocentrismo medievale.', category: 'Filosofia', keyTakeaway: 'Homo faber ipsius fortunae.' }
      ],
      quizzes: [
        {
          question: 'Chi teorizzò la prospettiva lineare a punto di fuga unico a Firenze nel primo Quattrocento?',
          options: [
            { id: 'A', text: 'Filippo Brunelleschi' },
            { id: 'B', text: 'Giotto' },
            { id: 'C', text: 'Caravaggio' },
            { id: 'D', text: 'Sandro Botticelli' }
          ],
          correctAnswer: 'A',
          explanation: 'Brunelleschi condusse i celebri esperimenti della tavoletta prospettica davanti al Battistero di San Giovanni.'
        }
      ]
    }
  },
  {
    id: 'fr-philosophie-lumieres',
    hubId: 'academic-and-exams',
    title: 'Le Siècle des Lumières (Carte Mentale)',
    subtitle: 'Raison critique, Encyclopédie, séparation des pouvoirs et tolérance',
    description: 'Carte heuristique sur la philosophie des Lumières au XVIIIe siècle.',
    language: 'fr',
    languageLabel: 'Français',
    tags: ['Philosophie', 'Lumières', 'Histoire', 'Bac'],
    nodeCount: 14,
    estMinutes: 20,
    data: {
      centralTopic: 'Le Siècle des Lumières',
      overview: 'Mouvement intellectuel européen du XVIIIe siècle visant à éclairer l\'humanité par la raison et la science.',
      branches: [
        {
          title: 'Principes Fondamentaux',
          summary: 'La suprématie de la raison contre l\'obscurantisme.',
          color: '#06B6D4',
          subtopics: [
            { title: 'La Raison Critique', details: 'Rejet du dogmatisme religieux et des superstitions au profit de la méthode empirique.' },
            { title: 'L\'Encyclopédie de Diderot', details: 'Vaste projet de vulgarisation des savoirs techniques et philosophiques.' }
          ]
        },
        {
          title: 'Pensée Politique et Droits',
          summary: 'Fondements de la démocratie moderne.',
          color: '#2563EB',
          subtopics: [
            { title: 'Montesquieu (Séparation des Pouvoirs)', details: 'Législatif, exécutif et judiciaire doivent être séparés pour garantir la liberté.' },
            { title: 'Rousseau (Contrat Social)', details: 'La souveraineté réside dans la volonté générale du peuple.' }
          ]
        }
      ],
      flashcards: [
        { question: 'Quel principe politique majeur Montesquieu développe-t-il dans "De l\'esprit des lois" ?', answer: 'La théorie de la séparation des pouvoirs (législatif, exécutif et judiciaire).', category: 'Politique', keyTakeaway: 'Indispensable contre la tyrannie.' }
      ],
      quizzes: [
        {
          question: 'Quel est l\'objectif principal du projet de l\'Encyclopédie dirigé par Diderot et d\'Alembert ?',
          options: [
            { id: 'A', text: 'Rassembler et diffuser l\'ensemble des connaissances humaines pour émanciper les esprits' },
            { id: 'B', text: 'Défendre la monarchie absolue de droit divin' },
            { id: 'C', text: 'Remplacer les universités par des monastères' },
            { id: 'D', text: 'Imposer une langue universelle unique' }
          ],
          correctAnswer: 'A',
          explanation: 'L\'Encyclopédie visait à libérer les esprits par la connaissance rationnelle des arts, des métiers et des sciences.'
        }
      ]
    }
  }
];

/**
 * Filter templates by hub category, keyword query, and language
 */
export function getFilteredTemplates(hubId?: string, query?: string, language?: string): MindMapHubTemplate[] {
  return MIND_MAP_TEMPLATES.filter(tpl => {
    if (hubId && hubId !== 'all' && tpl.hubId !== hubId) {
      return false;
    }
    if (language && language !== 'all' && tpl.language !== language) {
      return false;
    }
    if (query && query.trim()) {
      const q = query.toLowerCase().trim();
      const matchTitle = tpl.title.toLowerCase().includes(q);
      const matchSubtitle = tpl.subtitle.toLowerCase().includes(q);
      const matchTags = tpl.tags.some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchSubtitle && !matchTags) return false;
    }
    return true;
  });
}

/**
 * Convert a catalog template into full MindMapResult
 */
export function templateToMindMapResult(template: MindMapHubTemplate): MindMapResult {
  return {
    id: `mm-${template.id}-${Date.now()}`,
    centralTopic: template.data.centralTopic,
    overview: template.data.overview,
    branches: template.data.branches.map((b, bIdx) => ({
      id: `b-${bIdx + 1}`,
      title: b.title,
      summary: b.summary,
      color: b.color || '#2563EB',
      subtopics: b.subtopics.map((s, sIdx) => ({
        id: `s-${bIdx + 1}-${sIdx + 1}`,
        title: s.title,
        details: s.details,
        examples: s.examples
      }))
    })),
    sourceLength: template.title.length,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Convert a catalog template into full FlashcardItems
 */
export function templateToFlashcardItems(template: MindMapHubTemplate): FlashcardItem[] {
  return template.data.flashcards.map((f, idx) => ({
    id: `fc-tpl-${idx + 1}`,
    question: f.question,
    answer: f.answer,
    category: f.category,
    keyTakeaway: f.keyTakeaway,
    easeFactor: 2.5,
    intervalDays: 1,
    status: 'new'
  }));
}

/**
 * Convert a catalog template into full QuizQuestions
 */
export function templateToQuizQuestions(template: MindMapHubTemplate): QuizQuestion[] {
  return template.data.quizzes.map((q, idx) => ({
    id: `qz-tpl-${idx + 1}`,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    category: template.data.centralTopic,
    difficulty: (idx === 0 ? 'easy' : 'medium')
  }));
}
