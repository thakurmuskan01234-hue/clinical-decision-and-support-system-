import { describe, it, expect } from 'vitest';
import { AI_ResponseSchema } from './validators';

describe('validators', () => {
  it('Zod schema rejects alerts that are string[] instead of AI_Alert[]', () => {
    const badData = { alerts: ['alert1'], suggested_tests: [], differential_diagnoses: [] };
    const res = AI_ResponseSchema.safeParse(badData);
    expect(res.success).toBe(false);
  });

  it('Zod schema accepts the exact structure defined in the System Prompt', () => {
    const goodData = { alerts: [{ type: 'info', message: 'test' }], suggested_tests: ['t1'], differential_diagnoses: ['d1'] };
    const res = AI_ResponseSchema.safeParse(goodData);
    expect(res.success).toBe(true);
  });

  it('Zod schema rejects missing required fields', () => {
    const badData = { alerts: [] }; // missing others
    const res = AI_ResponseSchema.safeParse(badData);
    expect(res.success).toBe(false);
  });
});