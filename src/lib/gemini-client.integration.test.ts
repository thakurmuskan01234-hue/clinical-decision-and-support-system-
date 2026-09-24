import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchAIAdvice } from './gemini-client';
import { Patient } from '../types';

describe('Integration tests', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('Tests full flow, stripping PII and asserting MimeType', async () => {
    const patient: Patient = {
      id: 'p-1',
      demographics: { age: 30, gender: 'Male' },
      history: [{
        id: '1', date: '2023', type: 'diagnosis', chiefComplaint: 'Cough', symptoms: [],
        notes: 'John Doe has 123456789012 Aadhaar.'
      }]
    };

    let capturedBody = '';
    let capturedMimeType = '';

    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (_url: any, init: any) => {
      capturedBody = init.body;
      const parsedBody = JSON.parse(init.body);
      capturedMimeType = parsedBody.generationConfig.responseMimeType;
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: '```json\n{"alerts":[{"type":"info","message":"All good"}],"suggested_tests":[],"differential_diagnoses":[]}\n```' }] } }] })
      };
    }));

    const res = await fetchAIAdvice(patient);
    
    // Check PII stripping
    expect(capturedBody).not.toContain('John Doe');
    expect(capturedBody).not.toContain('123456789012');
    expect(capturedBody).toContain('[REDACTED_NAME]');
    expect(capturedBody).toContain('[REDACTED_ID]');

    // Check mime type
    expect(capturedMimeType).toBe('application/json');

    // Check response
    expect(res.alerts[0].message).toBe('All good');
  });
});