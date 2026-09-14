import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { PatientTable } from '../features/dashboard/PatientTable';
import { NewPatientModal } from '../features/dashboard/NewPatientModal';
import { Toast } from '../components/Toast';
import { usePatientStore } from '../store/usePatientStore';

export const Dashboard: React.FC = () => {
  const { patientsList, loadPatients, setActivePatient } = usePatientStore();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const filteredPatients = patientsList.filter(p => 
    p.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRegister = () => {
    setIsModalOpen(false);
    setToastMessage('Patient registration simulated');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col min-w-[1024px]">
      <Header />
      <div className="w-full max-w-[1400px] mx-auto p-6 flex-1 flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-semibold">Patients</h1>
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>New Patient Registration</Button>
        </div>
        
        <div>
          <Input 
            type="text" 
            placeholder="Search by patient name or ID" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <PatientTable patients={filteredPatients} />
      </div>

      <NewPatientModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onRegister={handleRegister} 
      />
      
      {toastMessage && (
        <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
      )}
    </div>
  );
};
