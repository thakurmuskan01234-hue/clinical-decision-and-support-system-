import React from 'react';
import { Patient } from '../../types';
import { useNavigate } from 'react-router-dom';

interface PatientTableProps {
  patients: Patient[];
}

export const PatientTable: React.FC<PatientTableProps> = ({ patients }) => {
  const navigate = useNavigate();

  return (
    <div className="w-full overflow-x-auto border border-[#E5E7EB] rounded-sm">
      <table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="bg-[#F8F9FA] text-[11px] uppercase tracking-wide text-[#1A1A1A]/60 border-b border-[#E5E7EB]">
          <tr>
            <th className="px-4 py-2 font-medium">ID</th>
            <th className="px-4 py-2 font-medium">Age/Sex</th>
            <th className="px-4 py-2 font-medium">Last Visit</th>
            <th className="px-4 py-2 font-medium">Last Diagnosis</th>
            <th className="px-4 py-2 font-medium">Alerts</th>
          </tr>
        </thead>
        <tbody>
          {patients.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#1A1A1A]/40">
                No patients match your search.
              </td>
            </tr>
          )}
          {patients.map(patient => {
            const lastVisit = patient.history.length > 0 ? patient.history[patient.history.length - 1] : null;
            return (
              <tr 
                key={patient.id} 
                className="h-10 border-b last:border-b-0 border-[#E5E7EB] hover:bg-[#F8F9FA] cursor-pointer"
                onClick={() => navigate(`/active-case/${patient.id}`)}
              >
                <td className="px-4 py-2">{patient.id}</td>
                <td className="px-4 py-2">{patient.demographics.age} / {patient.demographics.gender.charAt(0)}</td>
                <td className="px-4 py-2">{lastVisit ? lastVisit.date.split('T')[0] : 'N/A'}</td>
                <td className="px-4 py-2 truncate max-w-[200px]">{lastVisit ? lastVisit.chiefComplaint : 'N/A'}</td>
                <td className="px-4 py-2">
                  {patient.id === 'p-003' ? (
                    <div className="w-2 h-2 rounded-full bg-[#DC2626]"></div>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
