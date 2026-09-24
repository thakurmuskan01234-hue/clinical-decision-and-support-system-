import { Patient } from '../types';

export function anonymizePatientData(patient: Patient) {
  const anonymousId = crypto.randomUUID();

  const redactText = (text?: string): string => {
    if (!text) return '';
    let redacted = text.replace(/\b\d{10,12}\b/g, '[REDACTED_ID]');
    redacted = redacted.replace(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, '[REDACTED_NAME]');
    return redacted;
  };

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
      type: visit.type,
      chiefComplaint: redactText(visit.chiefComplaint),
      symptoms: visit.symptoms.map(redactText),
      vitals: visit.vitals,
      notes: redactText(visit.notes),
      medications: visit.medications,
    }))
  };
}
