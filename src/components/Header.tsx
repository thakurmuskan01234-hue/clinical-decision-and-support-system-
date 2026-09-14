import React from 'react';
import { useDoctorStore } from '../store/useDoctorStore';
import { Button } from './Button';
import { useNavigate } from 'react-router-dom';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { currentDoctor, logout } = useDoctorStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="h-12 bg-white border-b border-[#E5E7EB] px-4 flex items-center justify-between shrink-0">
      <div className="text-[#0F766E] font-bold text-lg">Hippocrates</div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-[#1A1A1A]/80">
          Dr. {currentDoctor?.name || 'Unknown'} | Hospital: City Clinic
        </span>
        <Button variant="secondary" onClick={handleLogout}>Logout</Button>
      </div>
    </div>
  );
};
