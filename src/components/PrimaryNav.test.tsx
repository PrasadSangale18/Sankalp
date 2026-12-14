import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PrimaryNav, PRIMARY_GROUPS, MORE_ITEMS } from './PrimaryNav';

describe('PrimaryNav Component (Hick\'s Law Responsive Navigation)', () => {
  it('exports a valid PrimaryNav functional component', () => {
    expect(typeof PrimaryNav).toBe('function');
    expect(PrimaryNav.name).toBe('PrimaryNav');
  });

  it('renders a valid React navigation element with expected props', () => {
    const element = React.createElement(PrimaryNav, {
      currentSection: 'tasks',
      onNavigate: vi.fn(),
    });

    expect(React.isValidElement(element)).toBe(true);
    expect(element.props.currentSection).toBe('tasks');
  });

  it('enforces Hick\'s Law: maximum 5-7 primary choices visible at top level', () => {
    // Hick's Law: Decision time grows logarithmically with choices.
    // Count total primary top-level items across all groups
    const totalPrimaryItems = PRIMARY_GROUPS.reduce((acc, g) => acc + g.items.length, 0);
    
    // Exactly 5 primary items
    expect(totalPrimaryItems).toBe(5);
    expect(totalPrimaryItems).toBeLessThanOrEqual(7);

    // Primary items + 1 'More' trigger = 6 total visible top-level choices
    const totalTopLevelChoices = totalPrimaryItems + 1;
    expect(totalTopLevelChoices).toBeLessThanOrEqual(7);

    // All additional items are progressively disclosed under More
    expect(MORE_ITEMS.length).toBeGreaterThan(0);
    expect(MORE_ITEMS.map(i => i.id)).toEqual(['journal', 'organizer', 'architecture']);
  });

  it('groups related items visually into Execution and Knowledge categories', () => {
    expect(PRIMARY_GROUPS).toHaveLength(2);
    expect(PRIMARY_GROUPS[0].name).toBe('Execution');
    expect(PRIMARY_GROUPS[0].items.map(i => i.id)).toEqual(['tasks', 'focus', 'habits']);

    expect(PRIMARY_GROUPS[1].name).toBe('Knowledge');
    expect(PRIMARY_GROUPS[1].items.map(i => i.id)).toEqual(['notes', 'mindmap']);
  });

  it('renders primary navigation items as semantic links with href attributes', () => {
    const html = renderToStaticMarkup(
      <PrimaryNav currentSection="tasks" onNavigate={vi.fn()} />
    );
    expect(html).toContain('<a href="/focus"');
    expect(html).toContain('<a href="/notes"');
    expect(html).toContain('<a href="/canvas"');
    expect(html).toContain('aria-current="page"');
  });
});
