
import React, { useState, useRef } from 'react';
import { Upload, Lock, Unlock, Eye, Layout, Image as ImageIcon, Download, RefreshCcw, Wand2, PenTool, CircleHelp, MessageSquare, Sparkles, Palette, X } from 'lucide-react';
import { GeometryLocks, RenderSettings, RenderMode, CameraAngle } from './types';
import ComparisonSlider from './components/ComparisonSlider';
import { RightPanel } from './components/Controls';
import { TutorialCard } from './components/TutorialCard';
import { generateRender, optimizePrompt } from './services/geminiService';

const DEFAULT_SETTINGS: RenderSettings = {
  mainPrompt: '',
  renderMode: RenderMode.FULL_RENDER,
  cameraAngle: { yaw: 0, pitch: 10, label: 'Front View' }, 
  backgroundPrompt: '',
  // Sketch Defaults
  sketchType: 'Exterior',
  sketchColor: '#ef4444', // Default Red
  sketchMaterial: 'Metallic Paint',
  
  styleReferenceImage: null,
  styleStrength: 80,
  
  designLockStrength: 85,
  detailSharpening: 40,
};

export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [showTutorial, setShowTutorial] = useState(false);
  
  const [locks, setLocks] = useState<GeometryLocks>({
    perspective: true,
    proportions: true,
    details: true,
  });

  const [settings, setSettings] = useState<RenderSettings>(DEFAULT_SETTINGS);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const styleInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setOriginalFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setOriginalImage(ev.target?.result as string);
        setEnhancedImage(null); // Reset enhanced on new upload
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStyleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        updateSettings('styleReferenceImage', ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearStyleReference = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateSettings('styleReferenceImage', null);
    if (styleInputRef.current) styleInputRef.current.value = '';
  };

  const updateSettings = (key: keyof RenderSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const toggleLock = (key: keyof GeometryLocks) => {
    setLocks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleOptimizePrompt = async () => {
    if (isOptimizing) return;
    setIsOptimizing(true);
    try {
      const optimized = await optimizePrompt(settings.mainPrompt);
      updateSettings('mainPrompt', optimized);
    } catch (err) {
      console.error("Failed to optimize prompt", err);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleGenerate = async () => {
    if (!originalFile) return;
    
    setIsProcessing(true);
    setError(null);
    
    try {
      const resultBase64 = await generateRender(originalFile, settings, locks);
      setEnhancedImage(resultBase64);
    } catch (err: any) {
      setError(err.message || "Failed to generate image");
      // Fallback for demo purposes if API Key not set
      if (!process.env.API_KEY) {
        setError("Missing API Key. Please configure process.env.API_KEY to use Gemini.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (enhancedImage) {
      const link = document.createElement('a');
      link.href = enhancedImage;
      link.download = 'autorender_enhanced.png';
      link.click();
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#0f0f0f] text-slate-200 font-sans overflow-hidden">
      
      {/* Left Sidebar: Assets & Layers */}
      <div className="w-72 bg-[#141414] border-r border-neutral-800 flex flex-col shrink-0">
        <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-cyan-600 rounded-md flex items-center justify-center font-bold text-white text-xs">AI</div>
            <span className="font-bold text-neutral-100 tracking-tight">AutoRender</span>
          </div>
          <button 
            onClick={() => setShowTutorial(!showTutorial)}
            className={`transition-colors p-1 rounded-full ${showTutorial ? 'text-cyan-400 bg-cyan-950/50' : 'text-neutral-500 hover:text-neutral-300'}`}
            title="Toggle Tutorial"
          >
            <CircleHelp size={18} />
          </button>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
          {/* 1. Input Source */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">Input Source</h3>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-neutral-700 bg-neutral-900 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500/50 hover:bg-neutral-800 transition-colors group mb-4"
            >
              <Upload className="w-8 h-8 text-neutral-600 group-hover:text-cyan-500 mb-2 transition-colors" />
              <span className="text-xs text-neutral-400 group-hover:text-neutral-200 text-center">
                Click to Upload <br/> Sketch/Render
              </span>
              <input ref={fileInputRef} type="file" className="hidden" accept="image/png, image/jpeg, image/tiff" onChange={handleFileUpload} />
            </div>
            
            <TutorialCard show={showTutorial}>
              Start by uploading a sketch. This is the foundation for the <strong>Automated Styling</strong>.
            </TutorialCard>

            {originalImage && (
               <div className="mt-2 relative group rounded-md overflow-hidden border border-neutral-700">
                  <img src={originalImage} alt="Thumbnail" className="w-full h-24 object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-1 right-1 bg-black/70 text-[10px] px-1 rounded">Source</div>
               </div>
            )}
          </div>

          {/* 2. Text Prompt */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <MessageSquare size={12} className="text-cyan-500" />
                <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Style Prompt</h3>
              </div>
              
              <button 
                onClick={handleOptimizePrompt}
                disabled={isOptimizing}
                className="flex items-center gap-1.5 text-[10px] bg-gradient-to-r from-purple-900/50 to-pink-900/50 hover:from-purple-800 hover:to-pink-800 text-purple-200 px-2 py-1 rounded-full border border-purple-500/30 transition-all shadow-sm hover:shadow-purple-500/20 disabled:opacity-50"
              >
                {isOptimizing ? (
                  <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Sparkles size={10} />
                )}
                Magic Enhance
              </button>
            </div>
            
            <textarea
              className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-xs text-neutral-200 focus:ring-1 focus:ring-cyan-500 outline-none resize-none placeholder-neutral-600 leading-relaxed min-h-[100px]"
              rows={5}
              placeholder="Describe materials, lighting... e.g. Matte silver paint, studio lighting..."
              value={settings.mainPrompt}
              onChange={(e) => updateSettings('mainPrompt', e.target.value)}
            />
          </div>

          {/* 3. Visual Style Reference */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Palette size={12} className="text-cyan-500" />
              <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Visual Style Ref</h3>
            </div>
            
            <div 
              onClick={() => !settings.styleReferenceImage && styleInputRef.current?.click()}
              className={`relative rounded-lg overflow-hidden border transition-all ${
                settings.styleReferenceImage 
                  ? 'border-cyan-500/50 h-32' 
                  : 'border-dashed border-neutral-700 bg-neutral-900 h-20 hover:bg-neutral-800 cursor-pointer flex items-center justify-center'
              }`}
            >
              {settings.styleReferenceImage ? (
                <>
                  <img src={settings.styleReferenceImage} alt="Style Ref" className="w-full h-full object-cover" />
                  <button 
                    onClick={clearStyleReference}
                    className="absolute top-1 right-1 bg-black/50 hover:bg-red-900/80 text-white rounded p-1 backdrop-blur-sm transition-colors"
                  >
                    <X size={12} />
                  </button>
                  <div className="absolute bottom-0 inset-x-0 bg-black/60 p-1 text-[9px] text-center text-neutral-300">
                    Style Reference
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1">
                   <ImageIcon size={16} className="text-neutral-600" />
                   <span className="text-[10px] text-neutral-500">Upload Reference Image</span>
                </div>
              )}
              <input ref={styleInputRef} type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleStyleUpload} />
            </div>

            {settings.styleReferenceImage && (
              <div className="mt-3">
                 <div className="flex justify-between text-[10px] text-neutral-400 mb-1">
                    <span>Style Influence</span>
                    <span>{settings.styleStrength}%</span>
                 </div>
                 <input
                   type="range"
                   min={0}
                   max={100}
                   value={settings.styleStrength}
                   onChange={(e) => updateSettings('styleStrength', Number(e.target.value))}
                   className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                 />
                 <TutorialCard show={showTutorial}>
                    The AI will extract <strong>color palette, lighting style, and brush strokes</strong> from this reference image and apply them to your sketch.
                 </TutorialCard>
              </div>
            )}
          </div>

          <div className="mb-8">
            <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">Consistency Locks</h3>
            <div className="space-y-2">
              {[
                { key: 'perspective', label: 'Perspective' },
                { key: 'proportions', label: 'Proportions' },
                { key: 'details', label: 'Key Details (Lights)' }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-2 rounded bg-neutral-900 border border-neutral-800">
                  <span className="text-xs text-neutral-300">{item.label}</span>
                  <button 
                    onClick={() => toggleLock(item.key as keyof GeometryLocks)}
                    className={`p-1 rounded ${locks[item.key as keyof GeometryLocks] ? 'text-cyan-500 bg-cyan-950/30' : 'text-neutral-600'}`}
                  >
                    {locks[item.key as keyof GeometryLocks] ? <Lock size={14} /> : <Unlock size={14} />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User Info / Credits */}
        <div className="p-4 border-t border-neutral-800 text-[10px] text-neutral-600">
          <div>Mode: Professional</div>
          <div className="mt-1">v2.1 (Auto-Prompting)</div>
        </div>
      </div>

      {/* Center: Canvas Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-[#0a0a0a] relative">
        {/* Top Bar inside Canvas */}
        <div className="h-12 border-b border-neutral-800 flex items-center justify-between px-6 bg-[#141414]">
           <div className="flex items-center gap-4 text-xs text-neutral-400">
             <button className="flex items-center gap-1 hover:text-white"><Layout size={14}/> View</button>
             <button className="flex items-center gap-1 hover:text-white"><Eye size={14}/> Zoom 100%</button>
           </div>
           
           <div className="flex items-center gap-2">
             <div className="text-[10px] bg-cyan-900/20 text-cyan-400 border border-cyan-900/50 px-2 py-0.5 rounded-full flex items-center gap-1">
                {settings.renderMode === RenderMode.SKETCH_RENDER ? 'Mode: Sketch Colorization' : 
                 settings.renderMode === RenderMode.BACKGROUND_ONLY ? 'Mode: BG Replacement' : 'Mode: Full Render'}
             </div>
           </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 p-6 flex items-center justify-center overflow-hidden relative">
          {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-red-900/90 text-white px-4 py-2 rounded shadow-lg text-sm border border-red-500">
              {error}
            </div>
          )}
          
          <div className="w-full h-full max-w-5xl max-h-[80vh] relative">
            {originalImage ? (
               <ComparisonSlider original={originalImage} enhanced={enhancedImage} />
            ) : (
               <div className="w-full h-full border-2 border-dashed border-neutral-800 rounded-xl flex flex-col items-center justify-center text-neutral-600">
                  <ImageIcon size={48} className="mb-4 opacity-20" />
                  <p>Upload an image to start rendering</p>
               </div>
            )}
            
            {/* Loading Overlay */}
            {isProcessing && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-20 flex items-center justify-center flex-col">
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                <div className="text-cyan-400 font-mono text-sm animate-pulse mt-2">
                    {settings.renderMode === RenderMode.SKETCH_RENDER ? 'Colorizing Sketch...' : 
                     settings.renderMode === RenderMode.BACKGROUND_ONLY ? 'Replacing Environment...' : 'Rendering Geometry...'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="h-16 bg-[#141414] border-t border-neutral-800 flex items-center justify-center gap-4 px-6 z-10 relative">
           {showTutorial && (
             <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80">
                <TutorialCard show={true} className="bg-cyan-950/80 backdrop-blur">
                  Click <strong>Generate</strong> to apply your prompts and angles.
                </TutorialCard>
             </div>
           )}

           <button 
             onClick={handleGenerate}
             disabled={!originalImage || isProcessing}
             className={`flex items-center gap-2 px-8 py-2.5 rounded-lg font-semibold text-sm transition-all shadow-lg
               ${!originalImage || isProcessing 
                  ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-500 hover:to-blue-500 hover:shadow-cyan-500/20'
               }`}
           >
             <Wand2 size={16} />
             {isProcessing ? 'Processing...' : enhancedImage ? 'Re-Generate' : 'Generate'}
           </button>

           <div className="w-px h-8 bg-neutral-800 mx-2"></div>

           <button 
            onClick={() => setEnhancedImage(null)} // "Reset" visualization logic
            className="p-2.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors" title="Reset View">
             <RefreshCcw size={18} />
           </button>

           <button 
            onClick={handleDownload}
            disabled={!enhancedImage}
            className="p-2.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-green-400 hover:bg-neutral-700 transition-colors disabled:opacity-50" title="Export">
             <Download size={18} />
           </button>
        </div>
      </div>

      {/* Right Sidebar: Controls */}
      <RightPanel settings={settings} updateSettings={updateSettings} showTutorial={showTutorial} sourceImage={originalImage} />
      
    </div>
  );
}
