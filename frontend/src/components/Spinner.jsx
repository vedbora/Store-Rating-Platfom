import React from 'react';

export const Spinner = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-[3px]',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex justify-center items-center">
      <div
        className={`${sizeClasses[size]} border-amber-100 border-t-amber-600 rounded-full animate-spin`}
      />
    </div>
  );
};

export const FullPageSpinner = () => {
  return (
    <div className="flex justify-center items-center min-h-[400px] w-full">
      <Spinner size="lg" />
    </div>
  );
};

export default Spinner;
