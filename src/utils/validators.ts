import { z } from 'zod';

export const AI_ResponseSchema = z.object({
  alerts: z.array(z.string()),
  suggested_tests: z.array(z.string()),
  differential_diagnoses: z.array(z.string()),
});

export type ValidatedAIResponse = z.infer<typeof AI_ResponseSchema>;
