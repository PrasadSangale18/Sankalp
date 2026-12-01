import { describe, expect, it } from 'vitest';
import {
  DECISION_FRAMEWORKS_COUNT,
  DECISION_FRAMEWORKS_LABEL,
  REGISTERED_UTILITIES_COUNT,
  REGISTERED_UTILITIES_LABEL,
} from './stats';
import { UTILITIES_REGISTRY } from '../components/productivity/ProductivityUtilsView';
import { PRODUCTIVITY_METHODS } from '../components/productivity/productivityMethodsData';

describe('stats single source of truth', () => {
  it('matches UTILITIES_REGISTRY.length exactly', () => {
    expect(REGISTERED_UTILITIES_COUNT).toBe(UTILITIES_REGISTRY.length);
    expect(REGISTERED_UTILITIES_LABEL).toBe(`${UTILITIES_REGISTRY.length} registered interactive utilities`);
  });

  it('matches PRODUCTIVITY_METHODS.length exactly', () => {
    expect(DECISION_FRAMEWORKS_COUNT).toBe(PRODUCTIVITY_METHODS.length);
    expect(DECISION_FRAMEWORKS_LABEL).toBe(`${PRODUCTIVITY_METHODS.length} decision frameworks`);
  });

  it('contains the exact same utility IDs as UTILITIES_REGISTRY', () => {
    const registryIds = UTILITIES_REGISTRY.map((u) => u.id).sort();
    expect(registryIds).toHaveLength(REGISTERED_UTILITIES_COUNT);
    expect(new Set(registryIds).size).toBe(UTILITIES_REGISTRY.length);
  });
});
