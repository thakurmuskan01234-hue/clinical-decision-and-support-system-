import { describe, it, expect } from 'vitest';
import { appendImmutableRecord } from './immutableLogic';
import { Visit } from '../types';

describe('appendImmutableRecord', () => {
  const initialHistory: Visit[] = [
    {
      id: 'v1',
      date: '2023-01-01',
      chiefComplaint: 'Fever',
      symptoms: ['chills'],
      notes: 'Take rest'
    }
  ];

  it('should return a new array containing the new visit', () => {
    const newVisit: Visit = {
      id: 'v2',
      date: '2023-01-05',
      chiefComplaint: 'Cough',
      symptoms: ['dry cough'],
      notes: 'Prescribed syrup'
    };

    const result = appendImmutableRecord(initialHistory, newVisit);
    
    expect(result.length).toBe(2);
    expect(result[1].id).toBe('v2');
  });

  it('should not mutate the existing history array', () => {
    const newVisit: Visit = {
      id: 'v2',
      date: '2023-01-05',
      chiefComplaint: 'Cough',
      symptoms: ['dry cough'],
      notes: 'Prescribed syrup'
    };
    
    const historyCopy = [...initialHistory];
    appendImmutableRecord(initialHistory, newVisit);
    
    expect(initialHistory).toEqual(historyCopy);
    expect(initialHistory.length).toBe(1);
  });

  it('should correctly handle corrections with previous_entry_id', () => {
    const correctionVisit: Visit = {
      id: 'v3',
      date: '2023-01-06',
      chiefComplaint: 'Fever',
      symptoms: ['chills', 'sweating'],
      notes: 'Corrected symptoms',
      previous_entry_id: 'v1'
    };

    const result = appendImmutableRecord(initialHistory, correctionVisit);
    
    expect(result.length).toBe(2);
    expect(result[0].id).toBe('v1'); // original is still there
    expect(result[1].previous_entry_id).toBe('v1');
  });
});
