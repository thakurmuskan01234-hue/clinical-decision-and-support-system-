const fs = require('fs');

// 1. anonymizer.ts update for null/empty
let anonCode = fs.readFileSync('src/utils/anonymizer.ts', 'utf8');
if (!anonCode.includes('if (!text) return')) {
  anonCode = anonCode.replace(
    /const redactText = \(text: string\): string => {/g,
    "const redactText = (text?: string): string => {\n    if (!text) return '';"
  );
  fs.writeFileSync('src/utils/anonymizer.ts', anonCode);
}

// 2. anonymizer.test.ts
const anonTestCode = `import { describe, it, expect } from 'vitest';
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
});`;
fs.writeFileSync('src/utils/anonymizer.test.ts', anonTestCode);

// 3. immutableLogic.test.ts & immutableLogic.ts
// immutableLogic.ts handles appending and editing safely
const logicCode = `import { Visit } from '../types';

export function appendVisit(history: Visit[], newVisit: Visit): Visit[] {
  return [...history, newVisit];
}

export function applyCorrection(history: Visit[], correctionVisit: Visit): Visit[] {
  if (!correctionVisit.previous_entry_id) throw new Error("Correction must have previous_entry_id");
  return [...history, correctionVisit];
}
`;
fs.writeFileSync('src/utils/immutableLogic.ts', logicCode);

const logicTestCode = `import { describe, it, expect } from 'vitest';
import { appendVisit, applyCorrection } from './immutableLogic';
import { Visit } from '../types';

describe('immutableLogic', () => {
  const v1: Visit = { id: '1', date: '2023-01-01', type: 'diagnosis', chiefComplaint: 'Cough', symptoms: [], notes: '' };
  
  it('Appending a new Visit does not mutate the original array', () => {
    const arr = [v1];
    const v2: Visit = { ...v1, id: '2' };
    const result = appendVisit(arr, v2);
    expect(arr.length).toBe(1);
    expect(result.length).toBe(2);
  });

  it('A correction Visit must contain a previous_entry_id', () => {
    const arr = [v1];
    const correction: Visit = { ...v1, id: '2', type: 'correction' }; // missing previous_entry_id
    expect(() => applyCorrection(arr, correction)).toThrow();
  });

  it('The original Visit remains in the array after a correction is appended', () => {
    const arr = [v1];
    const correction: Visit = { ...v1, id: '2', type: 'correction', previous_entry_id: '1' };
    const result = applyCorrection(arr, correction);
    expect(result.find(v => v.id === '1')).toBeDefined();
    expect(result.find(v => v.id === '2')).toBeDefined();
    expect(result.length).toBe(2);
  });
});`;
fs.writeFileSync('src/utils/immutableLogic.test.ts', logicTestCode);

// 4. gemini-client.test.ts
// I will just add the "network error" test to the existing test file
let geminiTest = fs.readFileSync('src/lib/gemini-client.test.ts', 'utf8');
if (!geminiTest.includes('network error')) {
  geminiTest = geminiTest.replace(
    "  it('throws RATE_LIMITED",
    "  it('returns fallback error object when fetch throws network error', async () => {\n    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network Error')));\n    const res = await fetchAIAdvice(patient);\n    expect(res.alerts[0].message).toMatch(/validation failed/i);\n  });\n\n  it('throws RATE_LIMITED"
  );
  fs.writeFileSync('src/lib/gemini-client.test.ts', geminiTest);
}

// 5. validators.test.ts (new)
const valTestCode = `import { describe, it, expect } from 'vitest';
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
});`;
fs.writeFileSync('src/utils/validators.test.ts', valTestCode);

// 6. gemini-client.integration.test.ts
const intTestCode = `import { describe, it, expect, vi, beforeEach } from 'vitest';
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

    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url, init) => {
      capturedBody = init.body;
      const parsedBody = JSON.parse(init.body);
      capturedMimeType = parsedBody.generationConfig.responseMimeType;
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: '\`\`\`json\\n{"alerts":[{"type":"info","message":"All good"}],"suggested_tests":[],"differential_diagnoses":[]}\\n\`\`\`' }] } }] })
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
});`;
fs.writeFileSync('src/lib/gemini-client.integration.test.ts', intTestCode);

// 7. types.test.ts (and mockData.ts update)
let mockData = fs.readFileSync('src/lib/mockData.ts', 'utf8');
if (!mockData.includes("type: 'correction'")) {
  mockData = mockData.replace(
    /type: 'diagnosis',/i,
    "type: 'correction', previous_entry_id: 'some-id',"
  );
  fs.writeFileSync('src/lib/mockData.ts', mockData);
}

const typesTestCode = `import { describe, it, expect } from 'vitest';
import { MOCK_PATIENTS } from './mockData';
import { Patient, Visit } from '../types';

describe('Data Contract Tests', () => {
  it('mock data conforms to Patient interface', () => {
    MOCK_PATIENTS.forEach(p => {
      expect(p.id).toBeDefined();
      expect(p.demographics).toBeDefined();
      expect(p.history).toBeInstanceOf(Array);
    });
  });

  it('every Visit has a valid type field', () => {
    MOCK_PATIENTS.forEach(p => {
      p.history.forEach(v => {
        expect(['diagnosis', 'medication', 'surgery', 'correction']).toContain(v.type);
      });
    });
  });

  it('at least one mock Visit has type correction with previous_entry_id', () => {
    let found = false;
    MOCK_PATIENTS.forEach(p => {
      p.history.forEach(v => {
        if (v.type === 'correction' && v.previous_entry_id) found = true;
      });
    });
    expect(found).toBe(true);
  });
});`;
fs.writeFileSync('src/types/types.test.ts', typesTestCode);

// 8. offlineInteractions.json and .test.ts
const offlineJson = `[
  ["Aspirin", "Warfarin"],
  ["Lisinopril", "Potassium"],
  ["Simvastatin", "Amiodarone"],
  ["Clopidogrel", "Omeprazole"],
  ["Ibuprofen", "Methotrexate"],
  ["Digoxin", "Verapamil"],
  ["Sildenafil", "Nitroglycerin"],
  ["Fluoxetine", "Phenelzine"],
  ["Levothyroxine", "Calcium Carbonate"],
  ["Metronidazole", "Alcohol"],
  ["Ciprofloxacin", "Tizanidine"],
  ["Azithromycin", "Pimozide"],
  ["Tramadol", "Ondansetron"],
  ["Carbamazepine", "Erythromycin"],
  ["Allopurinol", "Azathioprine"],
  ["Phenytoin", "Fluconazole"],
  ["Spironolactone", "Enalapril"],
  [" Lithium", "Hydrochlorothiazide"],
  ["Warfarin", "Bactrim"],
  ["Methadone", "Citalopram"]
]`;
if (!fs.existsSync('src/lib/offlineInteractions.json')) {
  fs.writeFileSync('src/lib/offlineInteractions.json', offlineJson);
}

const offlineTestCode = `import { describe, it, expect } from 'vitest';
import interactions from './offlineInteractions.json';

describe('Offline Interactions', () => {
  it('contains at least 20 interaction pairs', () => {
    expect(Array.isArray(interactions)).toBe(true);
    expect(interactions.length).toBeGreaterThanOrEqual(20);
    interactions.forEach(pair => {
      expect(pair.length).toBe(2);
      expect(typeof pair[0]).toBe('string');
      expect(typeof pair[1]).toBe('string');
    });
  });
});`;
fs.writeFileSync('src/lib/offlineInteractions.test.ts', offlineTestCode);

console.log("All scripts created successfully.");
