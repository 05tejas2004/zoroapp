import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center">
      <div className="w-16 h-16 border-4 border-[#E8F2EB] border-t-[#2D5A3D] rounded-full animate-spin"></div>
    </div>
  );
};

export default LoadingSpinner;

