import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchAIAdvice } from './gemini-client';
import { Patient } from '../types';

const patient: Patient = {
  id: 'p-001',
  demographics: { age: 45, gender: 'Female' },
  history: [],
};

describe('fetchAIAdvice', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('returns safe fallback on malformed JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: 'not json' }] } }] }),
    }));
    const res = await fetchAIAdvice(patient);
    expect(res.alerts[0].message).toMatch(/validation failed/i);
  });

  it('throws INVALID_API_KEY on 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await expect(fetchAIAdvice(patient)).rejects.toThrow('INVALID_API_KEY');
  });

  it('returns fallback error object when fetch throws network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network Error')));
    const res = await fetchAIAdvice(patient);
    expect(res.alerts[0].message).toMatch(/validation failed/i);
  });

  it('throws RATE_LIMITED after retry on persistent 429', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    await expect(fetchAIAdvice(patient)).rejects.toThrow('RATE_LIMITED');
  });

  it('parses valid JSON response successfully', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"alerts":[{"type":"info","message":"Test alert"}],"suggested_tests":["Test test"],"differential_diagnoses":["Test diff"]}' }] } }] }),
    }));
    const res = await fetchAIAdvice(patient);
    expect(res.alerts[0].message).toBe('Test alert');
    expect(res.suggested_tests[0]).toBe('Test test');
  });

  it('strips markdown and parses successfully', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '```json\n{"alerts":[{"type":"info","message":"Test alert"}],"suggested_tests":[],"differential_diagnoses":[]}\n```' }] } }] }),
    }));
    const res = await fetchAIAdvice(patient);
    expect(res.alerts[0].message).toBe('Test alert');
  });
});