import React from 'react';
import { LoginForm } from '../features/auth/LoginForm';

export const Login: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center min-w-[1024px]">
      <div className="w-[380px] border border-[#E5E7EB] rounded-md p-6 bg-white">
        <h1 className="text-2xl font-bold text-[#0F766E]">Hippocrates</h1>
        <p className="text-xs text-[#1A1A1A]/60 uppercase tracking-wide">Clinical Decision Support System</p>
        <div className="my-4 border-t border-[#E5E7EB]"></div>
        <LoginForm />
      </div>
    </div>
  );
};
