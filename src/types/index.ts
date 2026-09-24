export interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

export interface PatientDemographics {
  age: number;
  gender: string;
  weight?: number;
  height?: number;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Visit {
  id: string;
  date: string; // ISO string
  type: 'diagnosis' | 'medication' | 'surgery' | 'correction';
  chiefComplaint: string;
  symptoms: string[];
  vitals?: {
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
  };
  notes: string;
  medications?: Medication[];
  previous_entry_id?: string; // For corrections (immutable logic)
}

export interface Patient {
  id: string; // UUID
  demographics: PatientDemographics;
  history: Visit[];
}

export interface AI_Alert {
  type: 'error' | 'warning' | 'info';
  message: string;
}

export interface AI_Response {
  alerts: AI_Alert[];
  suggested_tests: string[];
  differential_diagnoses: string[];
}
