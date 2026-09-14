import React from 'react';

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className = '', ...props }) => {
  return (
    <textarea 
      className={`w-full px-2 py-2 border border-[#E5E7EB] rounded-sm text-sm focus:border-[#0F766E] focus:outline-none bg-white resize-none ${className}`} 
      {...props} 
    />
  );
};
