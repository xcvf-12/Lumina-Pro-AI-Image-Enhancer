
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import Dropzone from './components/Dropzone';
import ComparisonSlider from './components/ComparisonSlider';
import { enhanceImage } from './services/geminiService';
import { EnhancedImage, EnhancementPreset, ProcessingState } from './types';

const LOADING_MESSAGES = [
  "Analyzing pixels and structures...",
  "Applying professional lighting curves...",
  "Sharpening textures and details...",
  "Harmonizing color palettes...",
  "Finalizing your masterpiece..."
];

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [enhancedResult, setEnhancedResult] = useState<EnhancedImage | null>(null);
  const [history, setHistory] = useState<EnhancedImage[]>([]);
  const [processing, setProcessing] = useState<ProcessingState>({ isProcessing: false, message: '' });
  const [selectedPreset, setSelectedPreset] = useState<EnhancementPreset>(EnhancementPreset.SHARPEN);
  const [customPrompt, setCustomPrompt] = useState('');

  const handleFileSelect = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setOriginalImage(result);
      setMimeType(file.type);
      setEnhancedResult(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleEnhance = async () => {
    if (!originalImage) return;

    setProcessing({ isProcessing: true, message: LOADING_MESSAGES[0] });
    
    // Cycle messages
    let msgIndex = 1;
    const interval = setInterval(() => {
      setProcessing(prev => ({ ...prev, message: LOADING_MESSAGES[msgIndex % LOADING_MESSAGES.length] }));
      msgIndex++;
    }, 2000);

    try {
      const prompt = selectedPreset === EnhancementPreset.CUSTOM 
        ? customPrompt 
        : `Enhance this image: ${selectedPreset}. Focus on clarity, professional finish, and high-end aesthetic.`;
      
      const enhancedUrl = await enhanceImage(originalImage, mimeType, prompt);
      
      const newEntry: EnhancedImage = {
        id: Date.now().toString(),
        originalUrl: originalImage,
        enhancedUrl,
        prompt,
        preset: selectedPreset,
        timestamp: Date.now()
      };

      setEnhancedResult(newEntry);
      setHistory(prev => [newEntry, ...prev].slice(0, 10));
    } catch (err) {
      alert("Failed to enhance image. Please try again.");
    } finally {
      clearInterval(interval);
      setProcessing({ isProcessing: false, message: '' });
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setEnhancedResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Decorative Blurs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-600/10 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2 -z-10"></div>

      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        {!originalImage ? (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
              Bring clarity to your <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">visual story</span>
            </h2>
            <p className="text-slate-400 text-lg md:text-xl max-w-2xl mb-12">
              Transform low-resolution or dull photos into studio-quality masterpieces using cutting-edge Gemini AI vision technology.
            </p>
            <div className="w-full max-w-2xl">
              <Dropzone onFileSelect={handleFileSelect} />
            </div>
            
            <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { label: 'Studio Light', icon: '✨' },
                { label: 'HD Upscale', icon: '📐' },
                { label: 'Color Grade', icon: '🎨' },
                { label: 'Sharp Detail', icon: '🔍' }
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-2 grayscale opacity-50">
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in zoom-in-95 duration-500">
            {/* Left Column: Preview/Result */}
            <div className="lg:col-span-8 space-y-6">
              <div className="relative">
                {enhancedResult ? (
                  <ComparisonSlider original={enhancedResult.originalUrl} enhanced={enhancedResult.enhancedUrl} />
                ) : (
                  <div className="relative group rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
                    <img src={originalImage} alt="Original" className="w-full aspect-video object-contain" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={handleReset} className="bg-white/10 hover:bg-white/20 backdrop-blur px-4 py-2 rounded-full text-white text-sm font-medium transition-all">
                        Change Image
                      </button>
                    </div>
                    {processing.isProcessing && (
                      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8">
                        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-6"></div>
                        <p className="text-xl font-semibold text-white mb-2">{processing.message}</p>
                        <p className="text-slate-400 text-sm">Please do not refresh the page.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleReset}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    title="Start Over"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                {enhancedResult && (
                  <div className="flex items-center gap-3">
                    <a 
                      href={enhancedResult.enhancedUrl} 
                      download="lumina-enhanced.png"
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download Result
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Controls */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl sticky top-24">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  Enhancement Settings
                </h3>

                <div className="space-y-4">
                  <label className="block text-sm font-medium text-slate-400">Select Preset</label>
                  <div className="grid grid-cols-1 gap-2">
                    {Object.values(EnhancementPreset).map((preset) => (
                      <button
                        key={preset}
                        onClick={() => setSelectedPreset(preset)}
                        className={`text-left px-4 py-3 rounded-xl border transition-all ${
                          selectedPreset === preset
                            ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="font-semibold text-sm">{preset}</div>
                      </button>
                    ))}
                  </div>

                  {selectedPreset === EnhancementPreset.CUSTOM && (
                    <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                      <label className="block text-sm font-medium text-slate-400">Custom Request</label>
                      <textarea
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="e.g. Enhance details and give it a rainy neon cyberpunk mood..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none h-24 resize-none"
                      />
                    </div>
                  )}

                  <button
                    disabled={processing.isProcessing}
                    onClick={handleEnhance}
                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 mt-4 ${
                      processing.isProcessing
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-600/20'
                    }`}
                  >
                    {processing.isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Enhance Now
                      </>
                    )}
                  </button>
                </div>

                {/* History Section */}
                {history.length > 0 && (
                  <div className="mt-8 pt-8 border-t border-slate-800">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Recent Sessions</h4>
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                      {history.map((entry) => (
                        <button
                          key={entry.id}
                          onClick={() => setEnhancedResult(entry)}
                          className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                            enhancedResult?.id === entry.id ? 'border-indigo-500 scale-105' : 'border-slate-800 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={entry.enhancedUrl} className="w-full h-full object-cover" alt="History thumbnail" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-8 border-t border-slate-900 bg-slate-950 mt-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-slate-800 rounded flex items-center justify-center">
               <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-slate-500 text-sm">© 2024 Lumina AI Technologies. Powered by Gemini.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-slate-500 hover:text-white text-xs uppercase font-bold tracking-widest">Privacy</a>
            <a href="#" className="text-slate-500 hover:text-white text-xs uppercase font-bold tracking-widest">Terms</a>
            <a href="#" className="text-slate-500 hover:text-white text-xs uppercase font-bold tracking-widest">Security</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
