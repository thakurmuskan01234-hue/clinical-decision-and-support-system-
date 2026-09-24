import React from 'react';
import { Medication } from '../../../types';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';

interface Props {
  value: Medication[];
  onChange: (value: Medication[]) => void;
}

export const PrescriptionPad: React.FC<Props> = ({ value, onChange }) => {

  const addMed = () => {
    onChange([...value, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const removeMed = (indexToRemove: number) => {
    onChange(value.filter((_, i) => i !== indexToRemove));
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[11px] uppercase tracking-wide text-[#1A1A1A]/60">Prescription</label>
      
      {value.length > 0 && (
        <div className="flex flex-col gap-2 mb-2">
          {value.map((med, index) => (
            <div key={index} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 items-center">
              <Input placeholder="Medicine name" defaultValue={med.name} />
              <Input placeholder="Dosage" defaultValue={med.dosage} />
              <Input placeholder="Frequency" defaultValue={med.frequency} />
              <Input placeholder="Duration" defaultValue={med.duration} />
              <Button aria-label="Remove medicine" variant="secondary" onClick={() => removeMed(index)} className="px-2 w-9 h-9">X</Button>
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
