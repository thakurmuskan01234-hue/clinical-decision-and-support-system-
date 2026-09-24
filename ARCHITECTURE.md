# Architecture

Data Flow:
UI -> Zustand -> Anonymizer (redact PII) -> Gemini API -> Zod Validator -> Zustand -> UI

- Zustand stores: useDoctorStore, usePatientStore
- Persistence: localforage/IndexedDB
- AI: Raw fetch to Gemini 1.5 Flash, responseMimeType: application/json
- Fallback: Safe empty AI_Response on validation failure
- Immutable logic: appendImmutableRecord ensures no mutation of past visits.
