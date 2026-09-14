import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { usePatientStore } from './store/usePatientStore';
import { Dashboard } from './pages/Dashboard';
import { ActiveCase } from './pages/ActiveCase';

export const App = () => {
  const initializeStore = usePatientStore(state => state.initializeStore);
  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/active-case/:patientId" element={<ActiveCase />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
