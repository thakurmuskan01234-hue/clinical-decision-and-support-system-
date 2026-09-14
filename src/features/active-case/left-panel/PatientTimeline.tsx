import React from 'react';
import { Patient } from '../../../types';
import { Badge } from '../../../components/Badge';

interface PatientTimelineProps {
  patient: Patient;
}

export const PatientTimeline: React.FC<PatientTimelineProps> = ({ patient }) => {
  return (
    <div className="flex flex-col">
      <div className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60 mb-4">Timeline</div>
      <div className="relative pl-4 border-l border-[#E5E7EB] ml-2 pb-4">
        {patient.history.length === 0 && (
          <div className="text-sm text-[#1A1A1A]/40 mb-4">No prior visits recorded.</div>
        )}
        {patient.history.map((visit) => {
          const isCorrection = !!visit.previous_entry_id;
          const originalVisit = isCorrection ? patient.history.find(v => v.id === visit.previous_entry_id) : null;

          return (
            <div key={visit.id} className="mb-6 relative">
              <div className="w-2 h-2 rounded-full bg-[#0F766E] absolute -left-[21px] top-1.5" />
              
              {isCorrection && originalVisit && (
                <div className="mb-3 opacity-60">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] text-[#1A1A1A]/60">{originalVisit.date.split('T')[0]}</span>
                    <Badge variant="neutral">Visit</Badge>
                    <Badge variant="warning">Correction Added Below</Badge>
                  </div>
                  <div className="text-sm font-medium line-through mb-1">{originalVisit.chiefComplaint}</div>
                  <div className="font-serif text-sm line-through">{originalVisit.notes}</div>
                </div>
              )}

              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] text-[#1A1A1A]/60">{visit.date.split('T')[0]}</span>
                <Badge variant="neutral">Visit</Badge>
                {isCorrection && <Badge variant="info">Correction</Badge>}
              </div>
              <div className="text-sm font-medium mb-1">{visit.chiefComplaint}</div>
              <div className="font-serif text-sm">{visit.notes}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
