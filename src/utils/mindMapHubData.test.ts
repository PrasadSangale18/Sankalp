import { describe, it, expect } from 'vitest';
import { 
  MIND_MAP_HUBS, 
  MIND_MAP_TEMPLATES, 
  getFilteredTemplates, 
  templateToMindMapResult, 
  templateToFlashcardItems, 
  templateToQuizQuestions 
} from './mindMapHubData';

describe('CogniGuide Mind Map Hub & Templates Catalog', () => {
  it('contains all 8 official Mind Map Hub categories', () => {
    expect(MIND_MAP_HUBS.length).toBe(8);
    const hubIds = MIND_MAP_HUBS.map(h => h.id);
    expect(hubIds).toContain('technology-and-programming');
    expect(hubIds).toContain('academic-and-exams');
    expect(hubIds).toContain('health-wellness-and-medicine');
    expect(hubIds).toContain('personal-finance-and-life-skills');
    expect(hubIds).toContain('general-topic-mind-maps');
    expect(hubIds).toContain('business-and-professional');
    expect(hubIds).toContain('creative-design-and-media');
    expect(hubIds).toContain('language-and-communication');
  });

  it('filters templates by hub category correctly', () => {
    const techTemplates = getFilteredTemplates('technology-and-programming');
    expect(techTemplates.length).toBeGreaterThan(0);
    expect(techTemplates.every(t => t.hubId === 'technology-and-programming')).toBe(true);
  });

  it('filters templates by keyword search query', () => {
    const searchResults = getFilteredTemplates('all', 'Distributed Systems');
    expect(searchResults.length).toBeGreaterThan(0);
    expect(searchResults[0].title).toContain('Distributed Systems');
  });

  it('filters multilingual templates by language tag', () => {
    const itResults = getFilteredTemplates('all', '', 'it');
    expect(itResults.length).toBeGreaterThan(0);
    expect(itResults[0].language).toBe('it');
    expect(itResults[0].title).toContain('Rinascimento');

    const frResults = getFilteredTemplates('all', '', 'fr');
    expect(frResults.length).toBeGreaterThan(0);
    expect(frResults[0].language).toBe('fr');
    expect(frResults[0].title).toContain('Lumières');
  });

  it('converts hub template to full MindMapResult structure', () => {
    const tpl = MIND_MAP_TEMPLATES[0];
    const mapResult = templateToMindMapResult(tpl);
    expect(mapResult.centralTopic).toBe(tpl.data.centralTopic);
    expect(mapResult.branches.length).toBeGreaterThan(0);
    expect(mapResult.branches[0].subtopics.length).toBeGreaterThan(0);
  });

  it('converts hub template to active recall Flashcard items', () => {
    const tpl = MIND_MAP_TEMPLATES[0];
    const flashcards = templateToFlashcardItems(tpl);
    expect(flashcards.length).toBeGreaterThan(0);
    expect(flashcards[0].question).toBeDefined();
    expect(flashcards[0].answer).toBeDefined();
    expect(flashcards[0].easeFactor).toBe(2.5);
  });

  it('converts hub template to multiple-choice Quiz questions', () => {
    const tpl = MIND_MAP_TEMPLATES[0];
    const quizzes = templateToQuizQuestions(tpl);
    expect(quizzes.length).toBeGreaterThan(0);
    expect(quizzes[0].options.length).toBe(4);
    expect(['A', 'B', 'C', 'D']).toContain(quizzes[0].correctAnswer);
  });
});
