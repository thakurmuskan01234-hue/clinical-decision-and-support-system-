import React from 'react';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', ...props }) => {
  return (
    <div className={`bg-white border border-[#E5E7EB] rounded-md p-3 ${className}`} {...props} />
  );
};
