import { describe, it, expect } from 'vitest';
import { 
  SystemsThinkingLabModal, 
  SYSTEMS_THINKING_MINDMAP_DATA 
} from './SystemsThinkingLabModal';

describe('SystemsThinkingLabModal & Systems Engineering Architecture', () => {
  it('exports a valid functional React component', () => {
    expect(typeof SystemsThinkingLabModal).toBe('function');
  });

  it('contains the comprehensive 10-law system dynamics mind map hierarchy from the Pinterest infographic', () => {
    expect(SYSTEMS_THINKING_MINDMAP_DATA.text).toBe('System Thinking: See the Whole. Solve the Real.');
    expect(SYSTEMS_THINKING_MINDMAP_DATA.children?.length).toBe(10);

    const principles = SYSTEMS_THINKING_MINDMAP_DATA.children?.map(c => c.text) || [];
    expect(principles).toContain('1. Hidden Causes (The Iceberg Model)');
    expect(principles).toContain('2. Chain Reactions (Second-Order Thinking)');
    expect(principles).toContain('3. Bottlenecks (Theory of Constraints)');
    expect(principles).toContain('4. Feedback Loops (Reinforcing vs Balancing)');
    expect(principles).toContain('5. Optimization (High-Leverage Points)');
    expect(principles).toContain('6. Logic (Cause & Effect Relationships)');
    expect(principles).toContain('7. Flow Management (Laminar Progress)');
    expect(principles).toContain('8. Bottleneck Detection (Find Blockers First)');
    expect(principles).toContain('9. Scalability (Design to Grow Without Breaking)');
    expect(principles).toContain('10. Resource Planning (Time, Energy, Capital, Focus)');
  });

  it('includes sub-nodes detailing the Iceberg Model under Hidden Causes', () => {
    const hiddenCauses = SYSTEMS_THINKING_MINDMAP_DATA.children?.find(c => c.text.includes('Hidden Causes'));
    expect(hiddenCauses).toBeDefined();
    expect(hiddenCauses?.children?.length).toBe(4);
    
    const subnodeTexts = hiddenCauses?.children?.map(s => s.text) || [];
    expect(subnodeTexts.some(t => t.includes('Events'))).toBe(true);
    expect(subnodeTexts.some(t => t.includes('Patterns'))).toBe(true);
    expect(subnodeTexts.some(t => t.includes('System Structures'))).toBe(true);
    expect(subnodeTexts.some(t => t.includes('Mental Models'))).toBe(true);
  });

  it('includes Flow Management principles incorporating Little\'s Law and WIP limits', () => {
    const flowMgmt = SYSTEMS_THINKING_MINDMAP_DATA.children?.find(c => c.text.includes('Flow Management'));
    expect(flowMgmt).toBeDefined();
    const subnodeTexts = flowMgmt?.children?.map(s => s.text) || [];
    expect(subnodeTexts.some(t => t.includes("Little's Law"))).toBe(true);
  });
});
