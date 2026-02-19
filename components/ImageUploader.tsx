
import React, { useRef } from 'react';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
  disabled: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      onClick={disabled ? undefined : handleClick}
      className={`relative group cursor-pointer border-2 border-dashed border-slate-700 rounded-3xl p-10 transition-all duration-300 ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-indigo-500 hover:bg-slate-800/50'}`}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*" 
        disabled={disabled}
      />
      
      <div className="flex flex-col items-center justify-center space-y-5 text-center">
        <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center group-hover:bg-indigo-500/10 transition-colors">
          <svg className="w-10 h-10 text-slate-400 group-hover:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-white font-['Padauk']">ဓာတ်ပုံ တင်ပါ</h3>
          <p className="text-slate-400 font-['Padauk']">ဓာတ်ပုံရွေးချယ်ပါ သို့မဟုတ် ဤနေရာသို့ ဆွဲထည့်ပါ</p>
        </div>
        <button className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all font-['Padauk'] shadow-lg shadow-indigo-600/20">
          ဓာတ်ပုံရွေးမည်
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;
