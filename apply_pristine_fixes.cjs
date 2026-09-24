const fs = require('fs');

const fixFile = (path, name) => {
  let content = fs.readFileSync(path, 'utf8');

  // 3a - Add imports
  content = content.replace(
    "import { Mic } from 'lucide-react';",
    "import { Mic } from 'lucide-react';\nimport { useState, useEffect } from 'react';\nimport { useSpeechToText } from '../../../hooks/useSpeechToText';"
  );

  // 3b - Convert component to accept props
  content = content.replace(
    `export const ${name}: React.FC = () => {`,
    `interface Props {\n  value?: string;\n  onChange?: (value: string) => void;\n}\n\nexport const ${name}: React.FC<Props> = ({ value, onChange }) => {`
  );

  // 3c - Inside the component body, before return, add:
  content = content.replace(
    "  return (",
    "  const { startListening, isListening, error, transcript } = useSpeechToText();\n  const [lang, setLang] = useState<'en-IN' | 'hi-IN'>('en-IN');\n\n  useEffect(() => {\n    if (transcript && onChange) {\n      onChange(value ? `${value} ${transcript}` : transcript);\n    }\n  }, [transcript, onChange, value]);\n\n  return ("
  );

  // 3d - Replace ONLY the existing <button ...> block
  content = content.replace(
    `<button aria-label="Start voice input" className="h-9 w-9 border border-[#E5E7EB] rounded-sm flex items-center justify-center text-[#1A1A1A]/60 hover:text-[#0F766E] hover:border-[#0F766E] focus:outline-none focus:ring-1 focus:ring-[#0F766E]">\n          <Mic size={16} />\n        </button>`,
    `<div className="flex items-center gap-1">\n          <select\n            value={lang}\n            onChange={(e) => setLang(e.target.value as 'en-IN' | 'hi-IN')}\n            className="text-[11px] border border-[#E5E7EB] rounded-sm px-1 py-0.5 text-[#1A1A1A]/60 focus:outline-none focus:ring-1 focus:ring-[#0F766E]"\n            aria-label="Voice input language"\n          >\n            <option value="en-IN">EN</option>\n            <option value="hi-IN">HI</option>\n          </select>\n          <button\n            aria-label="Start voice input"\n            onClick={() => startListening(lang)}\n            disabled={isListening || !!error}\n            className={\`h-9 w-9 border border-[#E5E7EB] rounded-sm flex items-center justify-center text-[#1A1A1A]/60 hover:text-[#0F766E] hover:border-[#0F766E] focus:outline-none focus:ring-1 focus:ring-[#0F766E] \${error ? 'opacity-40 cursor-not-allowed' : ''}\`}\n          >\n            <Mic size={16} />\n          </button>\n        </div>`
  );

  // 3e - Wire the existing <TextArea> to controlled state
  content = content.replace(
    `<TextArea className="min-h-[200px] font-serif" placeholder="Observations, thoughts, differential ideas..." />`,
    `<TextArea className="min-h-[200px] font-serif" placeholder="Observations, thoughts, differential ideas..." value={value} onChange={(e) => onChange?.(e.target.value)} />`
  );
  content = content.replace(
    `<TextArea className="min-h-[120px]" placeholder="Type patient's current complaints here..." />`,
    `<TextArea className="min-h-[120px]" placeholder="Type patient's current complaints here..." value={value} onChange={(e) => onChange?.(e.target.value)} />`
  );

  fs.writeFileSync(path, content);
};

fixFile('src/features/active-case/right-panel/ClinicalNotes.tsx', 'ClinicalNotes');
fixFile('src/features/active-case/right-panel/CurrentConcerns.tsx', 'CurrentConcerns');

console.log('Restored');
