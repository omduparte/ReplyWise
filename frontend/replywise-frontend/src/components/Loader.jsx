// src/components/Loader.jsx
import React from 'react';

const Loader = ({ size = 'md', text = 'Loading...', fullScreen = false }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
    xl: 'w-16 h-16 border-4'
  };

  const spinner = (
    <div className="relative">
      <div className={`${sizeClasses[size]} border-blue-200 rounded-full`}></div>
      <div className={`absolute top-0 left-0 ${sizeClasses[size]} border-blue-600 border-t-transparent rounded-full animate-spin`}></div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="flex justify-center">{spinner}</div>
          <p className="mt-4 text-gray-600 font-medium">{text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center space-x-3">
      {spinner}
      <span className="text-gray-600 font-medium">{text}</span>
    </div>
  );
};

export default Loader;