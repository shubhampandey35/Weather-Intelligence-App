import React from 'react';
import { AlertCircle, RefreshCw, Search, WifiOff, MapPin } from 'lucide-react';

interface ErrorDisplayProps {
  message: string;
  onRetry?: () => void;
  onResetSearch?: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  message,
  onRetry,
  onResetSearch,
}) => {
  const isNetworkError = message.toLowerCase().includes('network') || message.toLowerCase().includes('connect');
  const isNotFound = message.toLowerCase().includes('found') || message.toLowerCase().includes('invalid');

  return (
    <div className="bg-slate-900/90 border border-rose-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto my-8 shadow-2xl text-center backdrop-blur-md">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center mb-4">
        {isNetworkError ? (
          <WifiOff className="w-8 h-8" />
        ) : (
          <AlertCircle className="w-8 h-8" />
        )}
      </div>

      <h3 className="text-2xl font-bold text-white tracking-tight">
        {isNotFound ? 'City Not Found' : isNetworkError ? 'Network Error' : 'Weather Data Unavailable'}
      </h3>

      <p className="text-sm text-slate-300 max-w-md mx-auto mt-2 leading-relaxed">
        {message}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold shadow-lg shadow-sky-500/25 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        )}

        {onResetSearch && (
          <button
            onClick={onResetSearch}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold transition-all"
          >
            <Search className="w-4 h-4 text-sky-400" />
            <span>Search Popular Cities</span>
          </button>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-sky-400" />
        <span>Tip: Try searching for major cities like &quot;London&quot;, &quot;Tokyo&quot;, or &quot;New York&quot;</span>
      </div>
    </div>
  );
};
