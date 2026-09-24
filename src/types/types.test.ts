import { describe, it, expect } from 'vitest';
import { MOCK_PATIENTS } from '../lib/mockData';
import { Patient, Visit } from './index';

describe('Data Contract Tests', () => {
  it('mock data conforms to Patient interface', () => {
    MOCK_PATIENTS.forEach((p: Patient) => {
      expect(p.id).toBeDefined();
      expect(p.demographics).toBeDefined();
      expect(p.history).toBeInstanceOf(Array);
    });
  });

  it('every Visit has a valid type field', () => {
    MOCK_PATIENTS.forEach((p: Patient) => {
      p.history.forEach((v: Visit) => {
        expect(['diagnosis', 'medication', 'surgery', 'correction']).toContain(v.type);
      });
    });
  });

  it('at least one mock Visit has type correction with previous_entry_id', () => {
    let found = false;
    MOCK_PATIENTS.forEach((p: Patient) => {
      p.history.forEach((v: Visit) => {
        if (v.type === 'correction' && v.previous_entry_id) found = true;
      });
    });
    expect(found).toBe(true);
  });
});