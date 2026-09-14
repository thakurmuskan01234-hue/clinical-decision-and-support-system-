import React from 'react';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useNavigate } from 'react-router-dom';

export const LoginForm: React.FC = () => {
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <label className="block text-xs font-medium text-[#1A1A1A]/80 mb-1">Doctor ID</label>
        <Input type="text" placeholder="Enter Doctor ID" />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#1A1A1A]/80 mb-1">Hospital Code</label>
        <Input type="text" placeholder="Enter Hospital Code" />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#1A1A1A]/80 mb-1">Password</label>
        <Input type="password" placeholder="••••••••" />
      </div>
      <Button variant="primary" type="submit" className="w-full mt-4">
        Authenticate
      </Button>
    </form>
  );
};
