import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'critical' | 'warning' | 'info' | 'neutral';
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', className = '', ...props }) => {
  const baseClasses = "h-5 px-1.5 text-[11px] font-medium rounded-sm uppercase tracking-wide inline-flex items-center justify-center shrink-0";
  const variants = {
    critical: "bg-[#DC2626] text-white",
    warning: "bg-[#B45309] text-white",
    info: "bg-[#0F766E] text-white",
    neutral: "bg-[#F8F9FA] text-[#1A1A1A] border border-[#E5E7EB]"
  };
  return <span className={`${baseClasses} ${variants[variant]} ${className}`} {...props} />;
};
