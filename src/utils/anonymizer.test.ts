import { describe, it, expect } from 'vitest';
import { anonymizePatientData } from './anonymizer';
import { Patient } from '../types';

describe('anonymizePatientData', () => {
  it('should return a new object with an anonymous_id', () => {
    const patient: Patient = {
      id: '123-real-id',
      demographics: { age: 30, gender: 'Male' },
      history: []
    };
    
    // Add a fake name just to ensure it wouldn't be copied (though TS prevents it in standard type, 
    // at runtime a malicious or dirty object might have it)
    const dirtyPatient = { ...patient, name: 'John Doe', aadhaar: '123456789012' } as unknown as Patient;

    const result = anonymizePatientData(dirtyPatient);
    
    expect(result.anonymous_id).toBeDefined();
    expect(result.anonymous_id).not.toBe('123-real-id');
  });

  it('should strictly exclude PII fields from the result', () => {
    const patient: Patient = {
      id: '123',
      demographics: { age: 30, gender: 'Male' },
      history: []
    };
    const dirtyPatient = { ...patient, name: 'John Doe', ssn: '000-00-0000' } as unknown as Patient;
    
    const result = anonymizePatientData(dirtyPatient) as any;
    
    expect(result.name).toBeUndefined();
    expect(result.ssn).toBeUndefined();
    expect(result.id).toBeUndefined();
  });

  it('should correctly copy demographics and history', () => {
    const patient: Patient = {
      id: '123',
      demographics: { age: 45, gender: 'Female' },
      history: [
        {
          id: 'v1',
          date: '2023-01-01',
          chiefComplaint: 'Headache',
          symptoms: ['nausea'],
          notes: 'Patient resting'
        }
      ]
    };
    
    const result = anonymizePatientData(patient);
    
    expect(result.demographics.age).toBe(45);
    expect(result.history.length).toBe(1);
    expect(result.history[0].chiefComplaint).toBe('Headache');
    expect((result.history[0] as any).id).toBeUndefined(); // history ID is not in anonymizer output
  });
});
