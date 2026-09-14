import React from 'react';
import { Button } from '../../../components/Button';

interface ActionBarProps {
  onSave: () => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export const ActionBar: React.FC<ActionBarProps> = ({ onSave, onAnalyze, isAnalyzing }) => {
  return (
    <div className="mt-auto pt-4 border-t border-[#E5E7EB] flex justify-end gap-2 shrink-0">
      <Button variant="secondary" onClick={onSave}>Save Immutable Record</Button>
      <Button variant="primary" onClick={onAnalyze} disabled={isAnalyzing}>
        {isAnalyzing ? 'Analyzing...' : 'Analyze Case'}
      </Button>
    </div>
  );
};
