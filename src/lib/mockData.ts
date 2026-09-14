import { Doctor, Patient, AI_Response } from '../types';

export const MOCK_DOCTOR: Doctor = {
  id: 'd-1234',
  name: 'Dr. Gregory House',
  specialty: 'Diagnostic Medicine'
};

export const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p-001',
    demographics: {
      age: 45,
      gender: 'Female',
      weight: 68,
      height: 165
    },
    history: [
      {
        id: 'v-001-a',
        date: '2023-10-12T09:00:00Z',
        type: 'diagnosis',
        chiefComplaint: 'Severe headache',
        symptoms: ['nausea', 'photophobia'],
        vitals: { bloodPressure: '130/85', heartRate: 88, temperature: 37.1 },
        notes: 'Patient reports throbbing pain on the left side of the head.'
      },
      {
        id: 'v-001-b',
        date: '2023-10-12T09:15:00Z',
        type: 'correction',
        chiefComplaint: 'Severe headache',
        symptoms: ['nausea', 'photophobia', 'aura'],
        vitals: { bloodPressure: '130/85', heartRate: 88, temperature: 37.1 },
        notes: 'Correction: Added aura to symptoms.',
        previous_entry_id: 'v-001-a'
      }
    ]
  },
  {
    id: 'p-002',
    demographics: {
      age: 28,
      gender: 'Male',
      weight: 75,
      height: 180
    },
    history: [
      {
        id: 'v-002-a',
        date: '2023-11-01T14:30:00Z',
        type: 'medication',
        chiefComplaint: 'Persistent cough',
        symptoms: ['dry cough', 'fatigue'],
        vitals: { bloodPressure: '120/80', heartRate: 72, temperature: 36.8 },
        notes: 'Cough has persisted for 3 weeks. No fever.'
      }
    ]
  },
  {
    id: 'p-003',
    demographics: {
      age: 65,
      gender: 'Male',
      weight: 90,
      height: 172
    },
    history: [
      {
        id: 'v-003-a',
        date: '2023-11-15T10:00:00Z',
        type: 'surgery',
        chiefComplaint: 'Chest pain',
        symptoms: ['shortness of breath', 'tightness in chest'],
        vitals: { bloodPressure: '160/95', heartRate: 105, temperature: 37.0 },
        notes: 'Pain radiates to the left arm. Onset during mild exertion.'
      }
    ]
  }
];

export const MOCK_AI_RESPONSE: AI_Response = {
  alerts: [
    { type: 'error', message: 'Critical: Elevated blood pressure (160/95) requires immediate attention.' },
    { type: 'warning', message: 'Warning: Chest pain radiating to left arm is strongly indicative of cardiac ischemia.' }
  ],
  suggested_tests: ['ECG', 'Troponin levels', 'Chest X-ray'],
  differential_diagnoses: [
    'Acute Myocardial Infarction',
    'Unstable Angina',
    'Pulmonary Embolism'
  ]
};
