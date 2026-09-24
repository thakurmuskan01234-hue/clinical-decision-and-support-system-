const fs = require('fs');
const path = require('path');

// FIX 1
let loginForm = fs.readFileSync('src/features/auth/LoginForm.tsx', 'utf8');
loginForm = loginForm.replace(
  "import { useNavigate } from 'react-router-dom';",
  "import { useNavigate } from 'react-router-dom';\nimport { useDoctorStore } from '../../store/useDoctorStore';\nimport { MOCK_DOCTOR } from '../../lib/mockData';"
);
loginForm = loginForm.replace(
  "const navigate = useNavigate();",
  "const navigate = useNavigate();\n  const login = useDoctorStore((s) => s.login);"
);
loginForm = loginForm.replace(
  "e.preventDefault();\n    navigate('/dashboard');",
  "e.preventDefault();\n    login(MOCK_DOCTOR);\n    navigate('/dashboard');"
);
fs.writeFileSync('src/features/auth/LoginForm.tsx', loginForm);

// FIX 2
fs.writeFileSync('src/vite-env.d.ts', '/// <reference types="vite/client" />\n');
let gc = fs.readFileSync('src/lib/gemini-client.ts', 'utf8');
gc = gc.replace('/// <reference types="vite/client" />\n', '');

// FIX 5
gc = gc.replace(
  /if \(response\.status === 429 && !retry\) \{[\s\S]*?return makeRequest\(true\);\n    \}/,
  "if (response.status === 429) {\n      if (!retry) {\n        await new Promise(resolve => setTimeout(resolve, 2000));\n        return makeRequest(true);\n      }\n      throw new Error('RATE_LIMITED');\n    }"
);
gc = gc.replace(
  /if \(error instanceof Error && error\.message === 'INVALID_API_KEY'\) \{[\s\S]*?throw error;\n    \}/,
  "if (error instanceof Error && (error.message === 'INVALID_API_KEY' || error.message === 'RATE_LIMITED')) {\n      throw error;\n    }"
);
fs.writeFileSync('src/lib/gemini-client.ts', gc);

// FIX 3, 4, 8, 9
let ac = fs.readFileSync('src/pages/ActiveCase.tsx', 'utf8');
ac = ac.replace(
  "const [lastAnalyzed, setLastAnalyzed] = useState<number>(0);",
  "const [isAnalyzing, setIsAnalyzing] = useState(false);"
);
ac = ac.replace(
  /<div className="h-screen w-full flex items-center justify-center bg-white min-w-\[1024px\]">\s*Patient not found\s*<\/div>/,
  '<div className="p-8 text-sm text-[#1A1A1A]/60">\n        Loading patient record…\n      </div>'
);
ac = ac.replace(
  /const handleAnalyze = async \(\) => \{[\s\S]*?setAiState\('empty'\);\n    \}\n  \};/,
  `const handleAnalyze = async () => {
    if (isAnalyzing || !patient) return;
    setIsAnalyzing(true);
    setAiState('loading');
  
    try {
      const advice = await Promise.race([
        fetchAIAdvice(patient),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('ANALYZE_TIMEOUT')), 5000)
        ),
      ]);
      setAiResponse(advice);
      setAiState('active');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'UNKNOWN';
      if (msg === 'INVALID_API_KEY') {
        setToastMessage('Invalid API Key. Please check configuration.');
      } else if (msg === 'RATE_LIMITED') {
        setToastMessage('System busy, please try again.');
      } else {
        setToastMessage('Failed to analyze case.');
      }
      setAiState('empty');
    } finally {
      setIsAnalyzing(false);
    }
  };`.replace(/\r\n/g, '\n')
);
ac = ac.replace(
  /<ErrorBoundary fallback=\{<div className="p-4 text-sm text-\[#DC2626\]">AI Engine crashed\. Please refresh\.<\/div>\}>/,
  '<ErrorBoundary fallback={<div className="p-4 text-sm">AI panel unavailable. Notes and prescriptions remain functional.</div>}>'
);
ac = ac.replace(
  /isAnalyzing=\{aiState === 'loading'\}/,
  'isAnalyzing={isAnalyzing}'
);
fs.writeFileSync('src/pages/ActiveCase.tsx', ac);

// FIX 6
let md = fs.readFileSync('src/lib/mockData.ts', 'utf8');
md = md.replace(/export const MOCK_AI_RESPONSE: AI_Response[\s\S]*?\]\n\};\n?/, '');
md = md.replace("import { Doctor, Patient, AI_Response } from '../types';", "import { Doctor, Patient } from '../types';");
fs.writeFileSync('src/lib/mockData.ts', md);

// FIX 7
['src/features/active-case/right-panel/CurrentConcerns.tsx', 'src/features/active-case/right-panel/ClinicalNotes.tsx'].forEach(p => {
  let c = fs.readFileSync(p, 'utf8');
  c = c.replace(
    "const { startListening, isListening } = useSpeechToText();",
    "const { startListening, isListening, error } = useSpeechToText();"
  );
  c = c.replace(
    "disabled={isListening}",
    "disabled={isListening || !!error}"
  );
  c = c.replace(
    /className="h-9 w-9 border border-\[#E5E7EB\] rounded-sm flex items-center justify-center text-\[#1A1A1A\]\/60 hover:text-\[#0F766E\] hover:border-\[#0F766E\] focus:outline-none focus:ring-1 focus:ring-\[#0F766E\] disabled:opacity-50"/,
    'className={"h-9 w-9 border border-[#E5E7EB] rounded-sm flex items-center justify-center text-[#1A1A1A]/60 hover:text-[#0F766E] hover:border-[#0F766E] focus:outline-none focus:ring-1 focus:ring-[#0F766E] disabled:opacity-50" + (error ? " opacity-40 cursor-not-allowed" : "")}'
  );
  fs.writeFileSync(p, c);
});

// FIX 8
let app = fs.readFileSync('src/App.tsx', 'utf8');
if (!app.includes("import { ErrorBoundary }")) {
  app = app.replace(
    "import { ActiveCase } from './pages/ActiveCase';",
    "import { ActiveCase } from './pages/ActiveCase';\nimport { ErrorBoundary } from './components/ErrorBoundary';"
  );
}
app = app.replace(
  /<Route path="\/active-case\/:patientId" element=\{<ActiveCase \/>\} \/>/,
  '<Route path="/active-case/:patientId" element={<ErrorBoundary fallback={<div className="p-8">Case view failed to load. Please return to Dashboard.</div>}><ActiveCase /></ErrorBoundary>} />'
);
fs.writeFileSync('src/App.tsx', app);

console.log("Fixes applied.");
