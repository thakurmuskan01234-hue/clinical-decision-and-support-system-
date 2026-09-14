import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', className = '', ...props }) => {
  const baseClasses = "h-9 px-3 rounded-sm text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[#0F766E] transition-colors flex items-center justify-center";
  const variants = {
    primary: "bg-[#0F766E] text-white hover:bg-[#0d5f58]",
    secondary: "bg-white border border-[#E5E7EB] text-[#1A1A1A] hover:bg-[#F8F9FA]",
    danger: "bg-[#DC2626] text-white hover:bg-[#b91c1c]"
  };
  return <button className={`${baseClasses} ${variants[variant]} ${className}`} {...props} />;
};
