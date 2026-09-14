# Architecture Overview

## Immutable Logic
Hippocrates employs an append-only architecture for patient records. Any modifications or corrections to existing records are appended as new entries referencing the original entry. This ensures:
- **Auditability:** Complete history of all entries.
- **Trust:** Prevents accidental or malicious deletion of crucial medical data.
- **Compliance:** Meets medical record-keeping standards for traceability.

## AI Vigilance System
The AI (Google Gemini) acts in a purely advisory, vigilance role.
- **Data Anonymization:** Before sending data to the AI, all PII (Personally Identifiable Information) is stripped. A temporary UUID is sent instead.
- **Validation:** AI responses are strictly validated against a predefined Zod schema to prevent application crashes from unexpected outputs.
- **Doctor Authority:** The doctor retains the final say. AI suggestions for alerts, tests, or differential diagnoses are purely supportive.
