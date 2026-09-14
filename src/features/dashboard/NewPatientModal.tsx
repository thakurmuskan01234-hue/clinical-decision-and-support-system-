import React from 'react';
import { Modal } from '../../components/Modal';
import { Input } from '../../components/Input';
import { TextArea } from '../../components/TextArea';
import { Button } from '../../components/Button';

interface NewPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: () => void;
}

export const NewPatientModal: React.FC<NewPatientModalProps> = ({ isOpen, onClose, onRegister }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegister();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-lg font-semibold text-[#0F766E] mb-4">New Patient Registration</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="block text-xs font-medium text-[#1A1A1A]/80 mb-1">Full Name</label>
          <Input type="text" required placeholder="John Doe" />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#1A1A1A]/80 mb-1">Age</label>
            <Input type="number" required placeholder="Years" min="0" max="150" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#1A1A1A]/80 mb-1">Gender</label>
            <select className="h-9 w-full px-2 border border-[#E5E7EB] rounded-sm text-sm focus:border-[#0F766E] focus:outline-none bg-white">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#1A1A1A]/80 mb-1">Hereditary Risks</label>
          <TextArea placeholder="Any known family history of illnesses..." className="min-h-[80px]" />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">Register Patient</Button>
        </div>
      </form>
    </Modal>
  );
};
