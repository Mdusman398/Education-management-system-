import React from 'react';
import educationLogo from '../../assets/images/edu sphere.png';

const BackgroundWrapper = ({ children }) => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-4 sm:p-6">

      {/* Decorative blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-80 h-80 bg-indigo-400 rounded-full mix-blend-multiply filter blur-[120px] opacity-15 animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-15 pointer-events-none" />

      {/* Logo — responsive */}
      <div className="relative z-10 mb-5 select-none">
        <img
          src={educationLogo}
          alt="EduSphere"
          className="w-32 sm:w-40 md:w-48 h-auto object-contain mx-auto"
        />
      </div>

      {/* Card */}
      <div className="relative z-10 w-full flex justify-center">
        {children}
      </div>
    </div>
  );
};

export default BackgroundWrapper;
