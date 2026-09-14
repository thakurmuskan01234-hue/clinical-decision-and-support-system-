import localforage from 'localforage';
import { Patient } from '../types';

// Configure localforage to use IndexedDB
localforage.config({
  driver: localforage.INDEXEDDB,
  name: 'Hippocrates',
  version: 1.0,
  storeName: 'patients_store', // Should be alphanumeric, with underscores.
  description: 'Immutable Patient Records'
});

export const savePatient = async (patient: Patient): Promise<Patient> => {
  return await localforage.setItem(patient.id, patient);
};

export const getPatient = async (id: string): Promise<Patient | null> => {
  return await localforage.getItem<Patient>(id);
};

export const getAllPatients = async (): Promise<Patient[]> => {
  const patients: Patient[] = [];
  await localforage.iterate((value: Patient) => {
    patients.push(value);
  });
  return patients;
};
