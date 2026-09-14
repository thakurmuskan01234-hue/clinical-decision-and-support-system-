import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Header } from '../components/Header';
import { PatientInfo } from '../features/active-case/left-panel/PatientInfo';
import { PatientWorries } from '../features/active-case/left-panel/PatientWorries';
import { PatientTimeline } from '../features/active-case/left-panel/PatientTimeline';
import { CurrentConcerns } from '../features/active-case/right-panel/CurrentConcerns';
import { ClinicalNotes } from '../features/active-case/right-panel/ClinicalNotes';
import { PrescriptionPad } from '../features/active-case/right-panel/PrescriptionPad';
import { ActionBar } from '../features/active-case/right-panel/ActionBar';
import { AIVigilancePanel, AIState } from '../features/ai/AIVigilancePanel';
import { MOCK_PATIENTS, MOCK_AI_RESPONSE } from '../lib/mockData';
import { Toast } from '../components/Toast';

export const ActiveCase: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const patient = MOCK_PATIENTS.find(p => p.id === patientId);

  const [aiState, setAiState] = useState<AIState>('empty');
  const [toastMessage, setToastMessage] = useState('');

  if (!patient) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white min-w-[1024px]">
        Patient not found
      </div>
    );
  }

  const handleSave = () => {
    setToastMessage('Record saved (simulated)');
  };

  const handleAnalyze = () => {
    setAiState('loading');
    setTimeout(() => {
      setAiState('active');
    }, 2000);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-white min-w-[1024px]">
      <Header />
      
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT PANEL */}
        <div className="w-[35%] bg-[#F8F9FA] border-r border-[#E5E7EB] overflow-y-auto p-4 space-y-4 shrink-0">
          <PatientInfo patient={patient} />
          <PatientWorries patient={patient} />
          <PatientTimeline patient={patient} />
          <div className="border-t border-[#E5E7EB] my-4"></div>
          <AIVigilancePanel state={aiState} response={MOCK_AI_RESPONSE} />
        </div>
        
        {/* RIGHT PANEL */}
        <div className="w-[65%] bg-white overflow-y-auto p-4 flex flex-col gap-4">
          <CurrentConcerns />
          <ClinicalNotes />
          <PrescriptionPad />
          <ActionBar onSave={handleSave} onAnalyze={handleAnalyze} isAnalyzing={aiState === 'loading'} />
        </div>
      </div>

      {toastMessage && (
        <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
      )}
    </div>
  );
};
