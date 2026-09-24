import React from 'react';
import { Badge } from '../../components/Badge';

export type AIState = 'empty' | 'loading' | 'active';

interface AIVigilancePanelProps {
  state: AIState;
  response: {
    alerts: { type: 'error' | 'warning' | 'info'; message: string }[];
    suggested_tests: string[];
    differential_diagnoses: string[];
  };
}

export const AIVigilancePanel: React.FC<AIVigilancePanelProps> = ({ state, response }) => {
  return (
    <div className="flex flex-col">
      <div className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60 mb-4">AI Vigilance Panel</div>
      
      {state === 'empty' && (
        <div className="text-sm text-[#1A1A1A]/40">Waiting for case analysis...</div>
      )}

      {state === 'loading' && (
        <div className="flex flex-col gap-3">
          <div className="h-12 bg-[#E5E7EB] rounded-sm animate-pulse"></div>
          <div className="h-12 bg-[#E5E7EB] rounded-sm animate-pulse"></div>
          <div className="h-12 bg-[#E5E7EB] rounded-sm animate-pulse"></div>
        </div>
      )}

      {state === 'active' && (
        <div className="flex flex-col gap-4">
          {response.alerts.length === 0 && response.suggested_tests.length === 0 && response.differential_diagnoses.length === 0 && (
            <div className="text-sm text-[#1A1A1A]/40">No findings.</div>
          )}
          {response.alerts.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2"><Badge variant="critical">CRITICAL &middot; {response.alerts.length}</Badge></div>
              {response.alerts.map((alert, i) => (
                <div key={i} className={`bg-white border border-[#E5E7EB] border-l-2 p-2 rounded-sm flex flex-col gap-1 ${alert.type === 'error' ? 'border-l-[#DC2626]' : alert.type === 'warning' ? 'border-l-[#D97706]' : 'border-l-[#0F766E]'}`}>
                  <div className="text-sm">{alert.message}</div>
                </div>
              ))}
            </div>
          )}

          {response.suggested_tests.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2"><Badge variant="warning">SUGGESTED TEST &middot; {response.suggested_tests.length}</Badge></div>
              {response.suggested_tests.map((test, i) => (
                <div key={i} className="bg-white border border-[#E5E7EB] border-l-2 border-l-[#D97706] p-2 rounded-sm flex flex-col gap-1">
                  <div className="text-sm">{test}</div>
                </div>
              ))}
            </div>
          )}

          {response.differential_diagnoses.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2"><Badge variant="info">DIFFERENTIAL &middot; {response.differential_diagnoses.length}</Badge></div>
              {response.differential_diagnoses.map((diag, i) => (
                <div key={i} className="bg-white border border-[#E5E7EB] border-l-2 border-l-[#0F766E] p-2 rounded-sm flex flex-col gap-1">
                  <div className="text-sm">{diag}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
