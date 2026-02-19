
import React, { useState } from 'react';

interface EditorControlsProps {
  onProcess: (prompt: string) => void;
  onAutoEnhance: () => void;
  onReset: () => void;
  disabled: boolean;
}

const PRESETS = [
  "လှပသော နေဝင်ချိန် နောက်ခံထားပေးပါ",
  "ဆီဆေးပန်းချီပုံစံ ပြောင်းပေးပါ",
  "ဆံပင်အရောင်ကို အပြာရောင် ပြောင်းပေးပါ",
  "လူဘေးမှာ ချစ်စရာကြောင်လေးတစ်ကောင် ထည့်ပေးပါ",
  "ရုပ်ရှင်ဆန်သော အဖြူအမဲပုံစံ ပြောင်းပေးပါ",
  "မျက်မှန် တပ်ပေးပါ"
];

const EditorControls: React.FC<EditorControlsProps> = ({ onProcess, onAutoEnhance, onReset, disabled }) => {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onProcess(prompt);
    }
  };

  return (
    <div className="space-y-6 bg-slate-800/40 border border-slate-700 p-6 rounded-3xl backdrop-blur-sm font-['Padauk']">
      {/* Auto Enhance Special Button */}
      <button
        onClick={onAutoEnhance}
        disabled={disabled}
        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:from-slate-700 disabled:to-slate-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-purple-500/20 transition-all transform active:scale-95 flex items-center justify-center gap-3 mm-text group"
      >
        <svg className={`w-6 h-6 ${disabled ? '' : 'group-hover:rotate-12 transition-transform'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" />
        </svg>
        အလိုအလျောက် အလှပြင်မည် (Auto Enhance)
      </button>

      <div className="relative flex items-center py-2">
        <div className="flex-grow border-t border-slate-700"></div>
        <span className="flex-shrink mx-4 text-slate-500 text-xs font-bold uppercase tracking-widest">သို့မဟုတ်</span>
        <div className="flex-grow border-t border-slate-700"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-base font-bold text-slate-200 mb-3 mm-text">
            စိတ်ကြိုက် ပြင်ဆင်လိုသည်များကို ရေးပါ
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="ဥပမာ - 'ဦးထုပ်ဆောင်းပေးပါ၊ နေကာမျက်မှန် တပ်ပေးပါ'"
            className="w-full h-32 bg-slate-900 border border-slate-700 rounded-2xl p-4 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all placeholder:text-slate-600 leading-relaxed"
            disabled={disabled}
          />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mm-text">အမြန်ရွေးချယ်ရန်</p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPrompt(p)}
                className="text-[13px] bg-slate-700/50 hover:bg-indigo-500/20 hover:text-indigo-400 hover:border-indigo-500/30 text-slate-300 px-4 py-2 rounded-xl transition-all border border-slate-600 leading-normal mm-text"
                disabled={disabled}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={disabled || !prompt.trim()}
            className="flex-[2] bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all transform active:scale-95 flex items-center justify-center gap-2 text-lg mm-text"
          >
            {disabled ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            )}
            ပြင်ဆင်မည်
          </button>
          
          <button
            type="button"
            onClick={onReset}
            disabled={disabled}
            className="flex-1 px-6 py-4 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-2xl transition-all border border-slate-600 mm-text"
          >
            ဖျက်မည်
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditorControls;
