import React from 'react';

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className = '', ...props }) => {
  return (
    <input 
      className={`h-9 w-full px-2 border border-[#E5E7EB] rounded-sm text-sm focus:border-[#0F766E] focus:outline-none bg-white ${className}`} 
      {...props} 
    />
  );
};
