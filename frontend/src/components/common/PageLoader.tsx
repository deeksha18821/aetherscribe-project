import React from 'react';
import { Loader2 } from 'lucide-react';

export const PageLoader: React.FC<{ message?: string }> = ({
  message = 'Loading clinical workspace...',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex flex-col items-center justify-center space-y-4 p-8 text-center"
    >
      <div className="relative">
        <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center animate-pulse">
          <Loader2 className="w-6 h-6 text-sky-400 animate-spin" />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-400">{message}</p>
      <span className="sr-only">Loading content, please wait...</span>
    </div>
  );
};
