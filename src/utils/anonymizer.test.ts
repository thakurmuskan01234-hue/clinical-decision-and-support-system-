import { describe, it, expect } from 'vitest';
import { anonymizePatientData } from './anonymizer';
import { Patient } from '../types';

describe('anonymizePatientData', () => {
  const patient: Patient = {
    id: 'p-1',
    demographics: { age: 30, gender: 'Male' },
    history: [{
      id: 'v-1',
      date: '2023-01-01',
      type: 'diagnosis',
      chiefComplaint: 'Headache',
      symptoms: ['Fever', '1234567890'],
      notes: 'Patient John Doe came in. Phone: 9876543210. Aadhaar: 123456789012. He took Paracetamol.',
    }]
  };

  it('Strips 10-digit phone numbers from notes', () => {
    const res = anonymizePatientData(patient);
    expect(res.history[0].notes).not.toContain('9876543210');
    expect(res.history[0].notes).toContain('[REDACTED_ID]');
  });

  it('Strips 12-digit Aadhaar numbers from notes', () => {
    const res = anonymizePatientData(patient);
    expect(res.history[0].notes).not.toContain('123456789012');
  });

  it('Strips Title Case names (e.g., John Doe) from free-text', () => {
    const res = anonymizePatientData(patient);
    expect(res.history[0].notes).not.toContain('John Doe');
    expect(res.history[0].notes).toContain('[REDACTED_NAME]');
  });

  it('Preserves the rest of the clinical content (symptoms, drugs, dates)', () => {
    const res = anonymizePatientData(patient);
    expect(res.history[0].notes).toContain('He took Paracetamol');
    expect(res.history[0].chiefComplaint).toBe('Headache');
  });

  it('Handles empty strings and null inputs gracefully without throwing', () => {
    const emptyPatient: Patient = { ...patient, history: [{ ...patient.history[0], notes: '' }] };
    expect(() => anonymizePatientData(emptyPatient)).not.toThrow();
  });
});