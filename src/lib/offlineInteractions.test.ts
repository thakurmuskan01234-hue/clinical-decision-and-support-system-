import { describe, it, expect } from 'vitest';
import interactions from './offlineInteractions.json';

describe('Offline Interactions', () => {
  it('contains at least 20 interaction pairs', () => {
    expect(Array.isArray(interactions)).toBe(true);
    expect(interactions.length).toBeGreaterThanOrEqual(20);
    interactions.forEach(pair => {
      expect(pair.length).toBe(2);
      expect(typeof pair[0]).toBe('string');
      expect(typeof pair[1]).toBe('string');
    });
  });
});