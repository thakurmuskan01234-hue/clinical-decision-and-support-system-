import React, { useState } from 'react';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';

interface Med {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export const PrescriptionPad: React.FC = () => {
  const [meds, setMeds] = useState<Med[]>([]);

  const addMed = () => {
    setMeds([...meds, { id: crypto.randomUUID(), name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const removeMed = (id: string) => {
    setMeds(meds.filter(m => m.id !== id));
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60">Prescription</label>
      
      {meds.length > 0 && (
        <div className="flex flex-col gap-2 mb-2">
          {meds.map(med => (
            <div key={med.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 items-center">
              <Input placeholder="Medicine name" defaultValue={med.name} />
              <Input placeholder="Dosage" defaultValue={med.dosage} />
              <Input placeholder="Frequency" defaultValue={med.frequency} />
              <Input placeholder="Duration" defaultValue={med.duration} />
              <Button aria-label="Remove medicine" variant="secondary" onClick={() => removeMed(med.id)} className="px-2 w-9 h-9">X</Button>
            </div>
          ))}
        </div>
      )}
      
      <div>
        <Button variant="secondary" onClick={addMed}>+ Add Medicine</Button>
      </div>
    </div>
  );
};
