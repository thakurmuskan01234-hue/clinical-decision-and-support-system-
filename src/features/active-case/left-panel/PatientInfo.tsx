import React from 'react';
import { Patient } from '../../../types';
import { Card } from '../../../components/Card';

interface PatientInfoProps {
  patient: Patient;
}

export const PatientInfo: React.FC<PatientInfoProps> = ({ patient }) => {
  return (
    <Card>
      <div className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60 mb-2">Patient</div>
      <div className="font-mono text-xs mb-1">ID: {patient.id}</div>
      <div className="text-sm font-medium">Age: {patient.demographics.age} | Sex: {patient.demographics.gender}</div>
      
      {(patient.demographics.weight || patient.demographics.height) && (
        <div className="text-sm text-[#1A1A1A]/80 mt-1">
          {patient.demographics.weight && `Weight: ${patient.demographics.weight}kg `}
          {patient.demographics.height && `Height: ${patient.demographics.height}cm`}
        </div>
      )}

      {/* Since hereditary risk isn't in the Patient interface explicitly yet, we just provide a placeholder if we wanted to map it */}
      {/* Assuming we check for a mock field if added in future or pass as prop. We skip the badge for now as per exact types. */}
    </Card>
  );
};
