import { describe, it, expect } from 'vitest';
import { 
  generateMindMap, 
  generateFlashcards, 
  generateQuiz, 
  convertMindMapToFlashcards, 
  convertMindMapToQuiz 
} from './cogniGuideEngine';

describe('CogniGuide AI Generation Engine', () => {
  it('generates high-fidelity mind map from domain topic keywords', () => {
    const result = generateMindMap('Cognitive Biases and fallacies in thinking');
    expect(result.centralTopic).toContain('Cognitive Biases');
    expect(result.branches.length).toBeGreaterThanOrEqual(3);
    expect(result.branches[0].subtopics.length).toBeGreaterThan(0);
    expect(result.branches[0].color).toBeDefined();
  });

  it('generates structured mind map from raw document text', () => {
    const rawNotes = `
# Operating Systems Architecture
Core Kernel: Manages memory, processes, and device drivers with ring 0 privileges.
Concurrency: Solves race conditions, deadlocks, and starvation using semaphores and mutexes.
File Systems: Ext4, APFS, and NTFS organize disk blocks into inodes and directory trees.
Virtual Memory: Translates logical addresses to physical RAM using page tables and TLB cache.
    `;
    const result = generateMindMap(rawNotes, { maxBranches: 4 });
    expect(result.centralTopic).toContain('Operating Systems');
    expect(result.branches.length).toBeGreaterThanOrEqual(3);
  });

  it('generates active recall flashcards with question, answer, and key takeaways', () => {
    const cards = generateFlashcards('Distributed Systems and Raft consensus', 5);
    expect(cards.length).toBe(5);
    expect(cards[0].question).toBeDefined();
    expect(cards[0].answer).toBeDefined();
    expect(cards[0].category).toBeDefined();
    expect(cards[0].easeFactor).toBe(2.5);
    expect(cards[0].status).toBe('new');
  });

  it('generates interactive multiple-choice practice quiz with 4 options and rationale', () => {
    const questions = generateQuiz('Deep Work and Ultradian focus rhythms', 3);
    expect(questions.length).toBeGreaterThanOrEqual(2);
    expect(questions[0].options.length).toBe(4);
    expect(['A', 'B', 'C', 'D']).toContain(questions[0].correctAnswer);
    expect(questions[0].explanation.length).toBeGreaterThan(10);
  });

  it('converts generated mind map directly into active recall flashcard deck', () => {
    const map = generateMindMap('Cognitive Biases');
    const flashcards = convertMindMapToFlashcards(map);
    expect(flashcards.length).toBeGreaterThan(5);
    expect(flashcards[0].question).toContain(map.centralTopic);
  });

  it('converts generated mind map directly into practice quiz questions', () => {
    const map = generateMindMap('Distributed Systems');
    const quiz = convertMindMapToQuiz(map);
    expect(quiz.length).toBeGreaterThan(0);
    expect(quiz[0].options.length).toBe(4);
    expect(quiz[0].correctAnswer).toBe('A');
  });
});
