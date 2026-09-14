import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white border border-[#E5E7EB] rounded-md w-[480px] p-5 relative">
        <button aria-label="Close dialog" onClick={onClose} className="absolute top-4 right-4 text-[#1A1A1A]/60 hover:text-[#1A1A1A] focus:outline-none">
          <X size={16} />
        </button>
        {children}
      </div>
    </div>
  );
};
