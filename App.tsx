
import React, { useState } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import EditorControls from './components/EditorControls';
import ChatInterface from './components/ChatInterface';
import HistoryCarousel from './components/HistoryCarousel';
import CompareSlider from './components/CompareSlider';
import { processImageWithGemini, generateVideoFromProcess } from './services/geminiService';
import { AppStatus, ImageState, View } from './types';

// The global `aistudio` object is already provided by the environment with specific modifiers.
// Removing the local declaration to resolve the "identical modifiers" error.

const AUTO_ENHANCE_PROMPT = "Professional image enhancement: improve overall quality, sharpness, color balance, and lighting. Make it look vibrant and clean without changing original content structure.";

const App: React.FC = () => {
  const [view, setView] = useState<View>('editor');
  const [imageState, setImageState] = useState<ImageState>({
    original: null,
    modified: null,
    history: []
  });
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  
  // Video specific states
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [videoStatus, setVideoStatus] = useState({ message: '', progress: 0 });
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  const isProcessing = status === AppStatus.PROCESSING;

  const handleImageSelect = (base64: string) => {
    setImageState({
      original: base64,
      modified: null,
      history: []
    });
    setError(null);
    setIsComparing(false);
    setGeneratedVideoUrl(null);
  };

  const handleProcess = async (prompt: string) => {
    if (!imageState.original) return;

    setStatus(AppStatus.PROCESSING);
    setError(null);

    try {
      const sourceImage = imageState.modified || imageState.original;
      const result = await processImageWithGemini(sourceImage, prompt);
      
      setImageState(prev => ({
        ...prev,
        modified: result,
        history: [result, ...prev.history].slice(0, 10)
      }));
      setStatus(AppStatus.IDLE);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "အမှားအယွင်းတစ်ခု ဖြစ်ပွားခဲ့ပါသည်။ ကျေးဇူးပြု၍ ပြန်လည်ကြိုးစားပေးပါ။");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleGenerateVideo = async () => {
    if (!imageState.original || !imageState.modified) return;

    try {
      // Use any to bypass TS checks for the global aistudio provided by environment
      const aiStudio = (window as any).aistudio;
      const hasKey = await aiStudio.hasSelectedApiKey();
      if (!hasKey) {
        await aiStudio.openSelectKey();
      }

      setIsVideoLoading(true);
      setVideoStatus({ message: 'ဗီဒီယိုဖန်တီးရန် ပြင်ဆင်နေပါသည်...', progress: 0 });
      setError(null);
      
      const videoUrl = await generateVideoFromProcess(
        imageState.original, 
        imageState.modified, 
        (message, progress) => setVideoStatus({ message, progress })
      );
      
      setGeneratedVideoUrl(videoUrl);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        await (window as any).aistudio.openSelectKey();
      }
      setError("ဗီဒီယို ဖန်တီးရာတွင် အမှားတစ်ခု ဖြစ်ပွားခဲ့ပါသည်။ Paid API Key အသုံးပြုထားခြင်း ဟုတ်မဟုတ် စစ်ဆေးပေးပါ။");
    } finally {
      setIsVideoLoading(false);
    }
  };

  const handleAutoEnhance = () => {
    handleProcess(AUTO_ENHANCE_PROMPT);
  };

  const handleReset = () => {
    setImageState({
      original: null,
      modified: null,
      history: []
    });
    setStatus(AppStatus.IDLE);
    setError(null);
    setIsComparing(false);
    setGeneratedVideoUrl(null);
  };

  const handleSelectHistory = (img: string | null) => {
    setImageState(prev => ({
      ...prev,
      modified: img
    }));
  };

  const downloadImage = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `ai-photo-${Date.now()}.png`;
    link.click();
  };

  const downloadVideo = () => {
    if (!generatedVideoUrl) return;
    const link = document.createElement('a');
    link.href = generatedVideoUrl;
    link.download = `process-video-${Date.now()}.mp4`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-900 pb-24 selection:bg-indigo-500/30 font-['Padauk']">
      <div className={`transition-all duration-700 ${isProcessing || isVideoLoading ? 'blur-sm opacity-50 scale-[0.98]' : ''}`}>
        <Header />
      </div>

      {/* View Switcher */}
      <div className={`max-w-6xl mx-auto px-4 mt-6 transition-all duration-700 ${isProcessing || isVideoLoading ? 'blur-md opacity-30 pointer-events-none' : ''}`}>
        <div className="flex bg-slate-800/50 p-1 rounded-2xl border border-slate-700 w-fit mx-auto sm:mx-0">
          <button 
            onClick={() => setView('editor')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all mm-text ${view === 'editor' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            ဓာတ်ပုံပြင်ဆင်မည်
          </button>
          <button 
            onClick={() => setView('chat')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all mm-text ${view === 'chat' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            AI နှင့် စကားပြောမည်
          </button>
        </div>
      </div>
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {view === 'chat' ? (
          <div className="max-w-3xl mx-auto py-4">
            <ChatInterface />
          </div>
        ) : (
          <>
            {!imageState.original ? (
              <div className="max-w-3xl mx-auto space-y-12 py-12">
                <div className="text-center space-y-6">
                  <h2 className="text-4xl sm:text-6xl font-extrabold text-white leading-[1.4] mm-text">
                    သင်၏ စိတ်ကူးများကို <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">လက်တွေ့ပုံဖော်ပါ</span>
                  </h2>
                  <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed opacity-90">
                    ဓာတ်ပုံတစ်ပုံ တင်လိုက်ရုံဖြင့် AI က သင်အလိုရှိသလို ချက်ချင်းပြောင်းလဲပေးမည် ဖြစ်ပါသည်။
                  </p>
                </div>
                <ImageUploader 
                  onImageSelect={handleImageSelect} 
                  disabled={status === AppStatus.UPLOADING} 
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                {/* Preview Section */}
                <div className="space-y-6 relative z-20">
                  <div className="relative group bg-slate-800 rounded-[2.5rem] overflow-hidden border border-slate-700 shadow-2xl flex items-center justify-center min-h-[450px]">
                    {/* Image Processing Loading */}
                    {isProcessing && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-30 flex flex-col items-center justify-center text-center p-8 transition-all animate-in fade-in duration-500">
                        <div className="relative">
                          <div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-6" />
                          <div className="absolute inset-0 w-20 h-20 border-4 border-purple-500/10 border-b-purple-500 rounded-full animate-spin [animation-duration:3s]" />
                        </div>
                        <p className="text-indigo-400 font-bold text-xl mm-text">AI က ပြင်ဆင်ပေးနေပါသည်...</p>
                        <p className="text-slate-400 text-base mt-2 mm-text">ခေတ္တစောင့်ဆိုင်းပေးပါ၊ ခဏအတွင်း ပြီးစီးပါမည်။</p>
                      </div>
                    )}

                    {/* Video Generation Loading */}
                    {isVideoLoading && (
                      <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-2xl z-30 flex flex-col items-center justify-center text-center p-10 transition-all animate-in zoom-in duration-500">
                        <div className="w-28 h-28 mb-10 relative">
                          <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
                          <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                          <div className="absolute inset-4 border-2 border-purple-500/30 rounded-full animate-pulse" />
                          <svg className="absolute inset-0 m-auto w-12 h-12 text-indigo-400 animate-bounce" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                          </svg>
                        </div>
                        
                        <div className="w-full max-w-xs space-y-4">
                          <h3 className="text-2xl font-bold text-white mm-text">ဗီဒီယို ဖန်တီးနေပါသည်</h3>
                          
                          {/* Progress Bar Container */}
                          <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner border border-slate-700">
                            <div 
                              className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 transition-all duration-1000 ease-in-out"
                              style={{ width: `${videoStatus.progress}%` }}
                            />
                          </div>
                          
                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            <span className="mm-text">တိုးတက်မှု အခြေအနေ</span>
                            <span>{videoStatus.progress}%</span>
                          </div>
                          
                          <p className="text-indigo-400 font-bold mm-text min-h-[1.5em] transition-all duration-500">
                            {videoStatus.message}
                          </p>
                          
                          <p className="text-slate-500 text-xs mm-text opacity-75 pt-4 border-t border-slate-800/50">
                            ဗီဒီယိုဖန်တီးခြင်းသည် AI နည်းပညာအရ စက္ကန့်အနည်းငယ်မှ မိနစ်အနည်းငယ်အထိ ကြာမြင့်နိုင်ပါသည်။
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {isComparing && imageState.modified ? (
                      <CompareSlider before={imageState.original} after={imageState.modified} />
                    ) : (
                      <img 
                        src={imageState.modified || imageState.original} 
                        alt="Editor preview" 
                        className={`max-w-full max-h-[70vh] object-contain transition-all duration-700 ${isProcessing || isVideoLoading ? 'scale-[1.1] blur-md opacity-40 grayscale-[0.3]' : 'group-hover:scale-[1.02]'}`}
                        decoding="async"
                      />
                    )}

                    {!isProcessing && !isVideoLoading && (
                      <div className="absolute top-6 right-6 flex flex-col gap-3">
                        {imageState.modified && (
                          <button 
                            onClick={() => setIsComparing(!isComparing)}
                            className={`p-3 rounded-2xl shadow-xl backdrop-blur-md border transition-all active:scale-90 ${isComparing ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-indigo-500'}`}
                            title="Compare View"
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                          </button>
                        )}
                        
                        {/* Video Generation Trigger */}
                        {imageState.modified && (
                          <button 
                            onClick={handleGenerateVideo}
                            className="bg-slate-900/90 hover:bg-purple-600 p-3 rounded-2xl text-white shadow-xl backdrop-blur-md border border-slate-700 hover:border-purple-500 transition-all active:scale-90"
                            title="Generate Process Video"
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          </button>
                        )}

                        {imageState.modified && (
                          <button 
                            onClick={() => downloadImage(imageState.modified!)}
                            className="bg-slate-900/90 hover:bg-indigo-600 p-3 rounded-2xl text-white shadow-xl backdrop-blur-md border border-slate-700 hover:border-indigo-500 transition-all active:scale-90"
                            title="Download Image"
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Video Result View */}
                  {generatedVideoUrl && !isVideoLoading && (
                    <div className="bg-slate-800/40 p-6 rounded-3xl border border-indigo-500/30 animate-in slide-in-from-top-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                            </svg>
                          </div>
                          <span className="font-bold mm-text text-indigo-400">ပြုပြင်မှုပြ ဗီဒီယို</span>
                        </div>
                        <button 
                          onClick={downloadVideo}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all mm-text shadow-lg shadow-indigo-500/20"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          ဗီဒီယို သိမ်းဆည်းမည်
                        </button>
                      </div>
                      <video 
                        src={generatedVideoUrl} 
                        controls 
                        className="w-full rounded-2xl shadow-2xl border border-slate-700 bg-black aspect-[9/16] max-h-[400px]"
                      />
                    </div>
                  )}

                  <div className={`flex items-center justify-center gap-6 text-[13px] font-bold text-slate-500 bg-slate-800/20 py-3 rounded-2xl border border-slate-800 mm-text transition-all duration-700 ${isProcessing || isVideoLoading ? 'blur-md opacity-20' : ''}`}>
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500" /> မူလပုံကို ထိန်းသိမ်းထားသည်
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500" /> အရည်အသွေးမြင့် ပုံရိပ်
                    </div>
                  </div>
                </div>

                {/* Controls Section */}
                <div className={`space-y-8 transition-all duration-700 ${isProcessing || isVideoLoading ? 'blur-lg opacity-40 pointer-events-none grayscale-[0.5]' : ''}`}>
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-5 rounded-2xl flex items-start gap-4 animate-in fade-in slide-in-from-top-4">
                      <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-sm leading-relaxed mm-text">{error}</div>
                    </div>
                  )}

                  <EditorControls 
                    onProcess={handleProcess} 
                    onAutoEnhance={handleAutoEnhance}
                    onReset={handleReset}
                    disabled={status === AppStatus.PROCESSING || isVideoLoading} 
                  />

                  <HistoryCarousel 
                    history={imageState.history}
                    original={imageState.original}
                    current={imageState.modified}
                    onSelect={handleSelectHistory}
                  />
                  
                  {/* Billing Doc Link for Video Generation */}
                  <div className="bg-slate-800/20 p-4 rounded-2xl border border-slate-700/50">
                    <p className="text-[11px] text-slate-500 mm-text leading-relaxed">
                      ဗီဒီယိုဖန်တီးခြင်းသည် Veo Model ကိုအသုံးပြုထားသဖြင့် Paid Project မှ API Key လိုအပ်ပါသည်။ 
                      <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline ml-1">အသေးစိတ်ဖတ်ရှုရန်</a>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Mobile Bottom Bar */}
      {view === 'editor' && imageState.original && status !== AppStatus.PROCESSING && !isVideoLoading && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 lg:hidden flex gap-3 z-40 animate-in slide-in-from-bottom-full duration-500">
           <button 
            onClick={() => downloadImage(imageState.modified || imageState.original!)}
            className="flex-1 bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-500/30 active:scale-95 transition-all text-lg mm-text"
          >
            ပုံကို သိမ်းဆည်းမည်
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
