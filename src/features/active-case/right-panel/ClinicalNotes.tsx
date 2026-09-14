import React from 'react';
import { TextArea } from '../../../components/TextArea';
import { Mic } from 'lucide-react';

export const ClinicalNotes: React.FC = () => {
  return (
    <div className="flex flex-col gap-2 relative">
      <div className="flex items-center justify-between">
        <label className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60">Doctor's Clinical Notes</label>
        <button aria-label="Start voice input" className="h-9 w-9 border border-[#E5E7EB] rounded-sm flex items-center justify-center text-[#1A1A1A]/60 hover:text-[#0F766E] hover:border-[#0F766E] focus:outline-none focus:ring-1 focus:ring-[#0F766E]">
          <Mic size={16} />
        </button>
      </div>
      <TextArea className="min-h-[200px] font-serif" placeholder="Observations, thoughts, differential ideas..." />
    </div>
  );
};
