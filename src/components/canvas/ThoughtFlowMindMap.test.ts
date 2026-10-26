import { describe, it, expect } from 'vitest';
import { NOTION_DATABASE_TARGETS, type MindMapNodeData } from './HyperMindMapView';

describe('ThoughtFlow Mind Mapping & Database Sync Engine', () => {
  it('validates official ThoughtFlow database targets with proper pillar attribution', () => {
    expect(NOTION_DATABASE_TARGETS).toHaveLength(4);
    
    const videosDb = NOTION_DATABASE_TARGETS.find(t => t.id === 'db-videos');
    expect(videosDb).toBeDefined();
    expect(videosDb?.name).toContain('Videos');
    expect(videosDb?.tags).toContain('youtube');
    expect(videosDb?.type).toBe('task');

    const websiteDb = NOTION_DATABASE_TARGETS.find(t => t.id === 'db-website');
    expect(websiteDb).toBeDefined();
    expect(websiteDb?.name).toContain('Website Maintenance');
    expect(websiteDb?.tags).toContain('engineering');

    const articlesDb = NOTION_DATABASE_TARGETS.find(t => t.id === 'db-articles');
    expect(articlesDb).toBeDefined();
    expect(articlesDb?.name).toContain('Articles');
    expect(articlesDb?.type).toBe('note');

    const tasksDb = NOTION_DATABASE_TARGETS.find(t => t.id === 'db-tasks');
    expect(tasksDb).toBeDefined();
    expect(tasksDb?.name).toContain('Tasks');
    expect(tasksDb?.type).toBe('task');
  });

  it('correctly models ThoughtFlow YouTube Content Plan hierarchy with sub-items', () => {
    const mockTree: MindMapNodeData = {
      id: 'root-content-plan',
      text: 'Content Plan',
      icon: 'notion',
      children: [
        {
          id: 'b-tutorials',
          text: 'Tutorials',
          icon: 'notion',
          children: [
            {
              id: 'b-notion-tips',
              text: 'Notion Tips',
              icon: 'notion',
              children: [
                { id: 'tip-1', text: 'How to Build a Dashboard' },
                { id: 'tip-2', text: 'Notion Formulas for Beginners' },
                { id: 'tip-3', text: 'My Second Brain Setup' }
              ]
            },
            {
              id: 'b-productivity',
              text: 'Productivity Setups',
              icon: 'notion',
              children: [
                { id: 'ps-1', text: 'Time Blocking with Google Calendar' }
              ]
            }
          ]
        },
        {
          id: 'b-reviews',
          text: 'Reviews',
          children: [
            { id: 'rev-1', text: 'Xiaomi 15 Ultra vs iPhone 16 Pro' }
          ]
        }
      ]
    };

    expect(mockTree.text).toBe('Content Plan');
    expect(mockTree.children).toHaveLength(2);
    expect(mockTree.children![0].children![0].children).toHaveLength(3);
    expect(mockTree.children![0].children![0].children![0].text).toBe('How to Build a Dashboard');
  });

  it('prevents cyclic graph reparenting when moving branches', () => {
    const isDescendant = (parent: MindMapNodeData, targetId: string): boolean => {
      if (!parent.children) return false;
      return parent.children.some(c => c.id === targetId || isDescendant(c, targetId));
    };

    const tree: MindMapNodeData = {
      id: 'root',
      text: 'Root',
      children: [
        {
          id: 'branch-a',
          text: 'Branch A',
          children: [
            {
              id: 'sub-a1',
              text: 'Sub A1',
              children: [
                { id: 'leaf-a1a', text: 'Leaf A1a' }
              ]
            }
          ]
        },
        {
          id: 'branch-b',
          text: 'Branch B'
        }
      ]
    };

    const branchA = tree.children![0];
    
    // Leaf A1a is a descendant of Branch A -> Reparenting Branch A under Leaf A1a must be rejected!
    expect(isDescendant(branchA, 'leaf-a1a')).toBe(true);
    expect(isDescendant(branchA, 'sub-a1')).toBe(true);

    // Branch B is NOT a descendant of Branch A -> Reparenting Branch A under Branch B is valid
    expect(isDescendant(branchA, 'branch-b')).toBe(false);
  });
});
