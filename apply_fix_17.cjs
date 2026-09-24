const fs = require('fs');

// 1. Update useSpeechToText.ts
let hook = fs.readFileSync('src/hooks/useSpeechToText.ts', 'utf8');
hook = hook.replace(
  "  error: string | null;\n}",
  "  error: string | null;\n  resetTranscript: () => void;\n}"
);
hook = hook.replace(
  "  return { transcript, isListening, startListening, stopListening, error };\n};",
  "  const resetTranscript = useCallback(() => setTranscript(''), []);\n  return { transcript, isListening, startListening, stopListening, error, resetTranscript };\n};"
);
fs.writeFileSync('src/hooks/useSpeechToText.ts', hook);

// 2. Update ClinicalNotes.tsx & CurrentConcerns.tsx
const fixPanel = (path) => {
  let content = fs.readFileSync(path, 'utf8');
  
  content = content.replace(
    "import { useState, useEffect } from 'react';",
    "import { useState, useEffect, useRef } from 'react';"
  );

  content = content.replace(
    "  const { startListening, isListening, error, transcript } = useSpeechToText();\n  const [lang, setLang] = useState<'en-IN' | 'hi-IN'>('en-IN');\n\n  useEffect(() => {\n    if (transcript && onChange) {\n      onChange(value ? `${value} ${transcript}` : transcript);\n    }\n  }, [transcript, onChange, value]);",
    "  const { startListening, isListening, error, transcript, resetTranscript } = useSpeechToText();\n  const [lang, setLang] = useState<'en-IN' | 'hi-IN'>('en-IN');\n  const lastConsumedRef = useRef<string>('');\n\n  useEffect(() => {\n    if (!transcript || transcript === lastConsumedRef.current) return;\n    lastConsumedRef.current = transcript;\n    if (onChange) {\n      onChange(value ? `${value} ${transcript}` : transcript);\n    }\n    resetTranscript();\n  }, [transcript, onChange, value, resetTranscript]);"
  );

  fs.writeFileSync(path, content);
};

fixPanel('src/features/active-case/right-panel/ClinicalNotes.tsx');
fixPanel('src/features/active-case/right-panel/CurrentConcerns.tsx');
console.log('Fix 17 applied');
