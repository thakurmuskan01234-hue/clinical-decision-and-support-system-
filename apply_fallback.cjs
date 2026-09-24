const fs = require('fs');
let code = fs.readFileSync('src/lib/gemini-client.ts', 'utf8');

const replacement = `const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const SYSTEM_PROMPT = \`You are a Clinical Decision Support System. You do NOT diagnose. You only provide vigilance alerts and suggestions. Pay special attention to: (1) drug-drug interactions between listed medications, (2) contraindications against the patient's past history and diagnoses, (3) duplicate therapy, (4) dosage concerns relative to the patient's age and weight. Return structured JSON only. The JSON must have the following structure: { "alerts": [{ "type": "error" | "warning" | "info", "message": "string" }], "suggested_tests": ["string"], "differential_diagnoses": ["string"] }\`;

export const fetchAIAdvice = async (patientData: Patient, signal?: AbortSignal): Promise<AI_Response> => {
  const anonymized = anonymizePatientData(patientData);
  console.log('[GeminiAPI] Request:', anonymized);
  console.log("[AI] Key Loaded:", !!import.meta.env.VITE_GEMINI_API_KEY);

  const requestBody = {
    contents: [
      {
        parts: [
          { text: SYSTEM_PROMPT },
          { text: JSON.stringify(anonymized) }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.2,
    }
  };

  const makeRequest = async (retryRateLimit = false, modelIndex = 0): Promise<Response> => {
    if (modelIndex >= MODELS.length) {
      throw new Error('All fallback models failed');
    }
    const model = MODELS[modelIndex];
    const url = \`https://generativelanguage.googleapis.com/v1/models/\${model}:generateContent?key=\${GEMINI_API_KEY}\`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal,
    });

    if (response.status === 429) {
      if (!retryRateLimit) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        return makeRequest(true, modelIndex);
      }
      throw new Error('RATE_LIMITED');
    }

    if (response.status === 503 || response.status === 404) {
      console.log(\`[GeminiAPI] Model \${model} returned \${response.status}, trying next fallback\`);
      return makeRequest(false, modelIndex + 1);
    }

    if (!response.ok) {
      if (response.status === 400 || response.status === 401 || response.status === 403) {
        throw new Error('INVALID_API_KEY');
      }
      throw new Error(\`HTTP error \${response.status}\`);
    }

    return response;
  };`;

code = code.replace(/const GEMINI_API_KEY = [\s\S]*?try \{/, replacement + '\n\n  try {');
fs.writeFileSync('src/lib/gemini-client.ts', code);
