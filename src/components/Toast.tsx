import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="fixed top-4 right-4 bg-white border border-[#E5E7EB] rounded-md px-3 py-2 text-sm z-50">
      {message}
    </div>
  );
};
