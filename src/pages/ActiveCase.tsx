import React, { useState, useEffect } from 'react';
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
import { Toast } from '../components/Toast';
import { usePatientStore } from '../store/usePatientStore';
import { fetchAIAdvice } from '../lib/gemini-client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { AI_Response, Medication, Patient } from '../types';

export const ActiveCase: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  
  const { patientsList, currentPatient, setActivePatient, appendVisit } = usePatientStore();
  const patient = currentPatient?.id === patientId ? currentPatient : patientsList.find(p => p.id === patientId);

  useEffect(() => {
    if (patient && currentPatient?.id !== patient.id) {
      setActivePatient(patient);
    }
  }, [patient, currentPatient, setActivePatient]);

  const [aiState, setAiState] = useState<AIState>('empty');
  const [aiResponse, setAiResponse] = useState<AI_Response | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [liveChiefComplaint, setLiveChiefComplaint] = useState('');
  const [liveNotes, setLiveNotes] = useState('');
  const [liveMedications, setLiveMedications] = useState<Medication[]>([]);
  const [toastMessage, setToastMessage] = useState('');

  if (!patient) {
    return (
      <div className="p-8 text-sm text-[#1A1A1A]/60">
        Loading patient record…
      </div>
    );
  }

  const handleSave = async () => {
    if (!patient) return;
    try {
      await appendVisit({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'diagnosis',
        chiefComplaint: liveChiefComplaint,
        symptoms: [],
        notes: liveNotes,
        medications: liveMedications.length > 0 ? liveMedications : undefined,
        previous_entry_id: undefined
      });
      setToastMessage('Record saved immutably.');
    } catch (e) {
      setToastMessage('Error saving record');
    }
  };

  const handleAnalyze = async () => {
    if (isAnalyzing || !patient) return;
    setIsAnalyzing(true);
    setAiState('loading');
  
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const hasDraft =
      liveNotes.trim().length > 0 ||
      liveChiefComplaint.trim().length > 0 ||
      liveMedications.length > 0;

    const workingPatient: Patient = hasDraft
      ? {
          ...patient,
          history: [
            ...patient.history,
            {
              id: 'draft-in-flight',
              date: new Date().toISOString(),
              type: 'diagnosis',
              chiefComplaint: liveChiefComplaint,
              symptoms: [],
              notes: liveNotes,
              medications: liveMedications.length > 0 ? liveMedications : undefined,
            },
          ],
        }
      : patient;

    const advice = await fetchAIAdvice(workingPatient, controller.signal);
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
          <ErrorBoundary fallback={<div className="p-4 text-sm">AI panel unavailable. Notes and prescriptions remain functional.</div>}>
            <AIVigilancePanel state={aiState} response={aiResponse || { alerts: [], suggested_tests: [], differential_diagnoses: [] }} />
          </ErrorBoundary>
        </div>
        
        {/* RIGHT PANEL */}
        <div className="w-[65%] bg-white overflow-y-auto p-4 flex flex-col gap-4">
          <CurrentConcerns value={liveChiefComplaint} onChange={setLiveChiefComplaint} />
          <ClinicalNotes value={liveNotes} onChange={setLiveNotes} />
          <PrescriptionPad value={liveMedications} onChange={setLiveMedications} />
          <ActionBar onSave={handleSave} onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
        </div>
      </div>

      {toastMessage && (
        <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
      )}
    </div>
  );
};
