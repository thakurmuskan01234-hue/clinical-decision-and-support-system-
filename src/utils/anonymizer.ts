import { Patient } from '../types';

export function anonymizePatientData(patient: Patient) {
  // Extract only demographics and history, omitting any accidental PII
  // We generate a temporary UUID to represent the patient anonymously
  const anonymousId = crypto.randomUUID();
  
  return {
    anonymous_id: anonymousId,
    demographics: {
      age: patient.demographics.age,
      gender: patient.demographics.gender,
      weight: patient.demographics.weight,
      height: patient.demographics.height,
    },
    history: patient.history.map(visit => ({
      date: visit.date,
      chiefComplaint: visit.chiefComplaint,
      symptoms: visit.symptoms,
      vitals: visit.vitals,
      notes: visit.notes
    }))
  };
}
