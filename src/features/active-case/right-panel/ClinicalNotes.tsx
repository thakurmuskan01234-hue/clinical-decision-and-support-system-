import React from 'react';
import { TextArea } from '../../../components/TextArea';
import { Mic } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useSpeechToText } from '../../../hooks/useSpeechToText';

interface Props {
  value?: string;
  onChange?: (value: string) => void;
}

export const ClinicalNotes: React.FC<Props> = ({ value, onChange }) => {
  const { startListening, isListening, error, transcript, resetTranscript } = useSpeechToText();
  const [lang, setLang] = useState<'en-IN' | 'hi-IN'>('en-IN');
  const lastConsumedRef = useRef<string>('');

  useEffect(() => {
    if (!transcript || transcript === lastConsumedRef.current) return;
    lastConsumedRef.current = transcript;
    if (onChange) {
      onChange(value ? `${value} ${transcript}` : transcript);
    }
    resetTranscript();
  }, [transcript, onChange, value, resetTranscript]);

  return (
    <div className="flex flex-col gap-2 relative">
      <div className="flex items-center justify-between">
        <label className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60">Doctor's Clinical Notes</label>
        <div className="flex items-center gap-1">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as 'en-IN' | 'hi-IN')}
            className="text-[11px] border border-[#E5E7EB] rounded-sm px-1 py-0.5 text-[#1A1A1A]/60 focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
            aria-label="Voice input language"
          >
            <option value="en-IN">EN</option>
            <option value="hi-IN">HI</option>
          </select>
          <button
            aria-label="Start voice input"
            onClick={() => startListening(lang)}
            disabled={isListening || !!error}
            className={`h-9 w-9 border border-[#E5E7EB] rounded-sm flex items-center justify-center text-[#1A1A1A]/60 hover:text-[#0F766E] hover:border-[#0F766E] focus:outline-none focus:ring-1 focus:ring-[#0F766E] ${error ? 'opacity-40 cursor-not-allowed' : ''}`}
          >
            <Mic size={16} />
          </button>
        </div>
      </div>
      <TextArea className="min-h-[200px] font-serif" placeholder="Observations, thoughts, differential ideas..." value={value} onChange={(e) => onChange?.(e.target.value)} />
    </div>
  );
};
