
import React from 'react';

interface HistoryCarouselProps {
  history: string[];
  original: string | null;
  current: string | null;
  onSelect: (img: string | null) => void;
}

const HistoryCarousel: React.FC<HistoryCarouselProps> = ({ history, original, current, onSelect }) => {
  if (!original) return null;

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 font-['Padauk']">
      <div className="flex items-center gap-2 px-1">
        <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mm-text">ပြုပြင်မှုမှတ်တမ်း</h4>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 pt-2 px-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {/* Original Image Card */}
        <button 
          onClick={() => onSelect(null)}
          className={`relative flex-shrink-0 w-28 h-28 rounded-2xl overflow-hidden border-2 flex flex-col items-center justify-center transition-all duration-300 group ${
            current === null || current === original
              ? 'border-indigo-500 bg-indigo-500/10 ring-4 ring-indigo-500/10' 
              : 'border-slate-700 bg-slate-800 hover:border-slate-500'
          }`}
        >
          <div className="absolute inset-0 opacity-20 bg-slate-900 group-hover:opacity-10 transition-opacity" />
          <svg className={`w-8 h-8 mb-2 transition-transform duration-300 ${current === null ? 'scale-110 text-indigo-400' : 'text-slate-500 group-hover:scale-110'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className={`text-[11px] font-bold mm-text ${current === null ? 'text-indigo-400' : 'text-slate-500'}`}>မူလပုံ</span>
        </button>

        {/* History Items */}
        {history.map((h, i) => {
          const isSelected = current === h;
          const versionNumber = history.length - i;
          
          return (
            <button 
              key={h} 
              onClick={() => onSelect(h)}
              className={`relative flex-shrink-0 w-28 h-28 rounded-2xl overflow-hidden border-2 transition-all duration-300 transform bg-slate-800 ${
                isSelected 
                  ? 'border-indigo-500 scale-105 shadow-xl shadow-indigo-500/30 ring-4 ring-indigo-500/10' 
                  : 'border-slate-700 opacity-70 hover:opacity-100 hover:scale-[1.02]'
              }`}
            >
              {/* Image with Lazy Loading & Async Decoding */}
              <img 
                src={h} 
                alt={`Version ${versionNumber}`} 
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
              
              <div className="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-sm text-[9px] text-white px-2 py-0.5 rounded-full border border-slate-700 font-bold">
                ဗားရှင်း {versionNumber}
              </div>
              {isSelected && (
                <div className="absolute top-2 left-2 bg-indigo-500 text-white p-1 rounded-lg shadow-lg">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default HistoryCarousel;
