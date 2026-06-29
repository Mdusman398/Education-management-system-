import React from 'react';
import { Loader2 } from 'lucide-react';
import educationLogo from '../../assets/images/edu sphere.png';

const LoadingScreen = ({ text = 'Loading...', variant = 'full' }) => {
  const isFull = variant === 'full';

  return (
    <div
      className={`flex flex-col items-center justify-center transition-all duration-300 ${
        isFull
          ? 'fixed inset-0 z-[9999] bg-white'
          : 'min-h-[280px] w-full rounded-2xl py-10 bg-white/60 backdrop-blur-sm'
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6">

        {/* Logo — responsive size */}
        <img
          src={educationLogo}
          alt="EduSphere"
          className={`object-contain animate-in fade-in zoom-in duration-700 ${
            isFull
              ? 'w-40 sm:w-48 md:w-56 h-auto'
              : 'w-28 sm:w-32 h-auto'
          }`}
        />

        {/* Spinner */}
        <Loader2
          size={isFull ? 28 : 20}
          className="text-indigo-600 animate-spin"
        />

        {/* Text */}
        {text && (
          <p className={`font-semibold text-slate-400 animate-pulse text-center ${
            isFull ? 'text-sm' : 'text-xs'
          }`}>
            {text}
          </p>
        )}
      </div>

      {/* Glows — full only */}
      {isFull && (
        <>
          <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-50 rounded-full blur-3xl -mr-36 -mt-36 -z-10 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-50 rounded-full blur-3xl -ml-36 -mb-36 -z-10 pointer-events-none" />
        </>
      )}
    </div>
  );
};

export default LoadingScreen;
