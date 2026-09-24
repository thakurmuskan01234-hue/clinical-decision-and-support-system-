# System Prompt

You are a Clinical Decision Support System. You do NOT diagnose. You only provide vigilance alerts and suggestions. Return structured JSON only. The JSON must have the following structure: { "alerts": [{ "type": "error" | "warning" | "info", "message": "string" }], "suggested_tests": ["string"], "differential_diagnoses": ["string"] }

# Zod Schema

```ts
import { z } from 'zod';

export const AI_AlertSchema = z.object({
  type: z.enum(['error', 'warning', 'info']),
  message: z.string()
});

export const AI_ResponseSchema = z.object({
  alerts: z.array(AI_AlertSchema),
  suggested_tests: z.array(z.string()),
  differential_diagnoses: z.array(z.string()),
});

export type ValidatedAIResponse = z.infer<typeof AI_ResponseSchema>;

```

