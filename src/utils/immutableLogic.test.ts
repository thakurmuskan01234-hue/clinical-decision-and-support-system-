import { describe, it, expect } from 'vitest';
import { appendImmutableRecord } from './immutableLogic';
import { Visit } from '../types';

describe('immutableLogic', () => {
  const v1: Visit = { id: '1', date: '2023-01-01', type: 'diagnosis', chiefComplaint: 'Cough', symptoms: [], notes: '' };
  
  it('Appending a new Visit does not mutate the original array', () => {
    const arr = [v1];
    const v2: Visit = { ...v1, id: '2' };
    const result = appendImmutableRecord(arr, v2);
    expect(arr.length).toBe(1);
    expect(result.length).toBe(2);
  });

  it('A correction Visit must contain a previous_entry_id', () => {
    const arr = [v1];
    const correction: Visit = { ...v1, id: '2', type: 'correction' }; // missing previous_entry_id
    expect(() => appendImmutableRecord(arr, correction)).toThrow();
  });

  it('The original Visit remains in the array after a correction is appended', () => {
    const arr = [v1];
    const correction: Visit = { ...v1, id: '2', type: 'correction', previous_entry_id: '1' };
    const result = appendImmutableRecord(arr, correction);
    expect(result.find(v => v.id === '1')).toBeDefined();
    expect(result.find(v => v.id === '2')).toBeDefined();
    expect(result.length).toBe(2);
  });
});