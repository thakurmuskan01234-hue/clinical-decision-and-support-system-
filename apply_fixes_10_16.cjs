const fs = require('fs');

// Fix 10
fs.writeFileSync('.env', 'VITE_GEMINI_API_KEY=AIzaSyDummyKeyForTestingOrAskUserToProvide\n');

// Fix 11 & 12
let store = fs.readFileSync('src/store/usePatientStore.ts', 'utf8');
store = store.replace(
  /initializeStore: async \(\) => \{[\s\S]*?\},/g,
  `initializeStore: async () => {
    try {
      const patients = await getAllPatients();
      if (patients.length === 0) {
        for (const patient of MOCK_PATIENTS) {
          await savePatient(patient);
        }
        set({ patientsList: MOCK_PATIENTS });
      } else {
        set({ patientsList: patients });
      }
    } catch (error) {
      console.error('[PatientStore] IndexedDB unavailable:', error);
      set({ patientsList: MOCK_PATIENTS });
    }
  },`
);
store = store.replace(
  /loadPatients: async \(\) => \{[\s\S]*?\},/g,
  `loadPatients: async () => {
    try {
      const patients = await getAllPatients();
      set({ patientsList: patients });
    } catch (error) {
      console.error('[PatientStore] IndexedDB load failed:', error);
    }
  },`
);
store = store.replace(
  /appendVisit: async \(visit\) => \{[\s\S]*?const \{ patientsList \} = get\(\);\n    const newList = patientsList\.map\(p => p\.id === updatedPatient\.id \? updatedPatient : p\);\n    set\(\{ patientsList: newList \}\);\n  \},/g,
  `appendVisit: async (visit) => {
    const { currentPatient } = get();
    if (!currentPatient) return;
    try {
      const updatedHistory = appendImmutableRecord(currentPatient.history, visit);
      const updatedPatient = { ...currentPatient, history: updatedHistory };
      await savePatient(updatedPatient);
      set({ currentPatient: updatedPatient });
      const { patientsList } = get();
      const newList = patientsList.map(p => p.id === updatedPatient.id ? updatedPatient : p);
      set({ patientsList: newList });
    } catch (error) {
      console.error('[PatientStore] IndexedDB append failed:', error);
      throw error;
    }
  },`
);
fs.writeFileSync('src/store/usePatientStore.ts', store);

// Fix 13 - gemini-client.ts
let gc = fs.readFileSync('src/lib/gemini-client.ts', 'utf8');
gc = gc.replace(
  `export const fetchAIAdvice = async (patientData: Patient): Promise<AI_Response> => {`,
  `export const fetchAIAdvice = async (patientData: Patient, signal?: AbortSignal): Promise<AI_Response> => {`
);
gc = gc.replace(
  `body: JSON.stringify(requestBody),\n    });`,
  `body: JSON.stringify(requestBody),\n      signal,\n    });`
);
fs.writeFileSync('src/lib/gemini-client.ts', gc);

// Fix 13 & 14 - ActiveCase.tsx
let ac = fs.readFileSync('src/pages/ActiveCase.tsx', 'utf8');
ac = ac.replace(
  `const [isAnalyzing, setIsAnalyzing] = useState(false);`,
  `const [isAnalyzing, setIsAnalyzing] = useState(false);\n  const [liveChiefComplaint, setLiveChiefComplaint] = useState('');\n  const [liveNotes, setLiveNotes] = useState('');`
);
ac = ac.replace(
  /<CurrentConcerns \/>/,
  `<CurrentConcerns value={liveChiefComplaint} onChange={(e: any) => setLiveChiefComplaint(e.target.value)} />`
);
ac = ac.replace(
  /<ClinicalNotes \/>/,
  `<ClinicalNotes value={liveNotes} onChange={(e: any) => setLiveNotes(e.target.value)} />`
);
ac = ac.replace(
  /const handleSave = async \(\) => \{[\s\S]*?setToastMessage\('Error saving record'\);\n    \}\n  \};/,
  `const handleSave = async () => {
    if (!patient) return;
    try {
      await appendVisit({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'diagnosis',
        chiefComplaint: liveChiefComplaint,
        symptoms: [],
        notes: liveNotes,
        previous_entry_id: undefined
      });
      setToastMessage('Record saved immutably.');
    } catch (e) {
      setToastMessage('Error saving record');
    }
  };`
);
ac = ac.replace(
  /const handleAnalyze = async \(\) => \{[\s\S]*?setAiState\('loading'\);[\s\S]*?try \{[\s\S]*?\} finally \{[\s\S]*?setIsAnalyzing\(false\);[\s\S]*?\}[\s\S]*?\};/,
  `const handleAnalyze = async () => {
    if (isAnalyzing || !patient) return;
    setIsAnalyzing(true);
    setAiState('loading');
  
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const advice = await fetchAIAdvice(patient, controller.signal);
      setAiResponse(advice);
      setAiState('active');
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setToastMessage('Analysis timed out. Please try again.');
      } else {
        const msg = error instanceof Error ? error.message : 'UNKNOWN';
        if (msg === 'INVALID_API_KEY') {
          setToastMessage('Invalid API Key. Please check configuration.');
        } else if (msg === 'RATE_LIMITED') {
          setToastMessage('System busy, please try again.');
        } else {
          setToastMessage('Failed to analyze case.');
        }
      }
      setAiState('empty');
    } finally {
      clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };`
);
fs.writeFileSync('src/pages/ActiveCase.tsx', ac);

// Fix 14 - CurrentConcerns and ClinicalNotes
let cc = fs.readFileSync('src/features/active-case/right-panel/CurrentConcerns.tsx', 'utf8');
cc = cc.replace(/export const CurrentConcerns: React\.FC = \(\) => \{/, 'export const CurrentConcerns: React.FC<{value?: string, onChange?: any}> = ({value, onChange}) => {');
cc = cc.replace(/<TextArea className="min-h-\[120px\]" placeholder="Type patient's current complaints here\.\.\." \/>/, '<TextArea className="min-h-[120px]" placeholder="Type patient\'s current complaints here..." value={value} onChange={onChange} />');
fs.writeFileSync('src/features/active-case/right-panel/CurrentConcerns.tsx', cc);

let cn = fs.readFileSync('src/features/active-case/right-panel/ClinicalNotes.tsx', 'utf8');
cn = cn.replace(/export const ClinicalNotes: React\.FC = \(\) => \{/, 'export const ClinicalNotes: React.FC<{value?: string, onChange?: any}> = ({value, onChange}) => {');
cn = cn.replace(/<TextArea className="min-h-\[200px\] font-serif" placeholder="Observations, thoughts, differential ideas\.\.\." \/>/, '<TextArea className="min-h-[200px] font-serif" placeholder="Observations, thoughts, differential ideas..." value={value} onChange={onChange} />');
fs.writeFileSync('src/features/active-case/right-panel/ClinicalNotes.tsx', cn);

// Fix 15 - Tests
const valTest = `import { describe, it, expect } from 'vitest';
import { AI_ResponseSchema } from './validators';

describe('AI_ResponseSchema', () => {
  it('accepts valid response', () => {
    const result = AI_ResponseSchema.safeParse({
      alerts: [{ type: 'warning', message: 'x' }],
      suggested_tests: ['CBC'],
      differential_diagnoses: ['flu'],
    });
    expect(result.success).toBe(true);
  });

  it('rejects unknown alert type', () => {
    const result = AI_ResponseSchema.safeParse({
      alerts: [{ type: 'critical', message: 'x' }],
      suggested_tests: [],
      differential_diagnoses: [],
    });
    expect(result.success).toBe(false);
  });

  it('rejects alerts as strings (legacy shape)', () => {
    const result = AI_ResponseSchema.safeParse({
      alerts: ['warning: x'],
      suggested_tests: [],
      differential_diagnoses: [],
    });
    expect(result.success).toBe(false);
  });
});`;
fs.writeFileSync('src/utils/validators.test.ts', valTest);

let anonTest = fs.readFileSync('src/utils/anonymizer.test.ts', 'utf8');
anonTest = anonTest.replace(/}\);\n}\);/, `});

  it('redacts Aadhaar-like 12-digit numbers', () => {
    const p = { ...mockPatient, history: [{ ...mockPatient.history[0], notes: 'Aadhaar 123456789012' }] };
    const out = anonymizePatientData(p);
    expect(out.history[0].notes).not.toContain('123456789012');
  });

  it('leaves safe short text intact', () => {
    const p = { ...mockPatient, history: [{ ...mockPatient.history[0], notes: 'Fever and cough' }] };
    const out = anonymizePatientData(p);
    expect(out.history[0].notes).toBe('Fever and cough');
  });

  it('generates a fresh UUID per call', () => {
    const a = anonymizePatientData(mockPatient).anonymous_id;
    const b = anonymizePatientData(mockPatient).anonymous_id;
    expect(a).not.toBe(b);
  });
});`);
fs.writeFileSync('src/utils/anonymizer.test.ts', anonTest);

const gcTest = `import { describe, it, expect, vi, beforeEach } from 'vitest';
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

  it('throws RATE_LIMITED after retry on persistent 429', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    await expect(fetchAIAdvice(patient)).rejects.toThrow('RATE_LIMITED');
  });
});`;
fs.writeFileSync('src/lib/gemini-client.test.ts', gcTest);

// Fix 16
let val = fs.readFileSync('src/utils/validators.ts', 'utf8');
let prompt = fs.readFileSync('PROMPTS.md', 'utf8');
prompt = prompt.replace('(see src/utils/validators.ts)', "\n```ts\n" + val + "\n```\n");
fs.writeFileSync('PROMPTS.md', prompt);

console.log("Fixes 10-16 applied.");
