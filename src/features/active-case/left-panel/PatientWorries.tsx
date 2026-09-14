import React from 'react';
import { Patient } from '../../../types';
import { Card } from '../../../components/Card';

interface PatientWorriesProps {
  patient: Patient;
}

export const PatientWorries: React.FC<PatientWorriesProps> = ({ patient }) => {
  const lastVisit = patient.history.length > 0 ? patient.history[patient.history.length - 1] : null;
  const worries = lastVisit && lastVisit.symptoms.length > 0 ? lastVisit.symptoms.join(', ') : 'None recorded';

  return (
    <Card>
      <div className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60 mb-2">Patient's Own Worries</div>
      <div className="font-serif text-sm italic">
        "{worries}"
      </div>
    </Card>
  );
};
