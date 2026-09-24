import { create } from 'zustand';
import { Patient, Visit } from '../types';
import { getAllPatients, savePatient } from '../lib/localforage-config';
import { appendImmutableRecord } from '../utils/immutableLogic';
import { MOCK_PATIENTS } from '../lib/mockData';

interface PatientState {
  currentPatient: Patient | null;
  patientsList: Patient[];
  loadPatients: () => Promise<void>;
  setActivePatient: (patient: Patient) => void;
  appendVisit: (visit: Visit) => Promise<void>;
  initializeStore: () => Promise<void>;
}

export const usePatientStore = create<PatientState>((set, get) => ({
  currentPatient: null,
  patientsList: [],
  loadPatients: async () => {
    try {
      const patients = await getAllPatients();
      set({ patientsList: patients });
    } catch (error) {
      console.error('[PatientStore] IndexedDB load failed:', error);
    }
  },
  setActivePatient: (patient) => set({ currentPatient: patient }),
  appendVisit: async (visit) => {
    const { currentPatient } = get();
    if (!currentPatient) return;
    try {
      const updatedHistory = appendImmutableRecord(currentPatient.history, visit);
      const updatedPatient = { ...currentPatient, history: updatedHistory };
      await savePatient(updatedPatient);
      set({ currentPatient: updatedPatient });
      const { patientsList } = get();
      const newList = patientsList.map(p => p.id === updatedPatient.id ? updatedPatient : p);
      set({ patientsList: newList });
    } catch (error) {
      console.error('[PatientStore] IndexedDB append failed:', error);
      throw error;
    }
  },
  initializeStore: async () => {
    try {
      const patients = await getAllPatients();
      if (patients.length === 0) {
        for (const patient of MOCK_PATIENTS) {
          await savePatient(patient);
        }
        set({ patientsList: MOCK_PATIENTS });
      } else {
        set({ patientsList: patients });
      }
    } catch (error) {
      console.error('[PatientStore] IndexedDB unavailable:', error);
      set({ patientsList: MOCK_PATIENTS });
    }
  },
}));
