import React, { useState } from 'react';
import { RenderSettings, RenderMode, CameraAngle } from '../types';
import { Box, Image, Layers, ShieldCheck, Zap, PenTool, Palette } from 'lucide-react';
import { TutorialCard } from './TutorialCard';
import AngleSelector from './AngleSelector';

interface ControlsProps {
  settings: RenderSettings;
  updateSettings: (key: keyof RenderSettings, value: any) => void;
  showTutorial: boolean;
  sourceImage?: string | null;
}

const ControlSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, icon, children, defaultOpen=true }) => (
  <div className="mb-6 border-b border-neutral-800 pb-6 last:border-0">
    <div className="flex items-center gap-2 mb-4 text-cyan-500 font-semibold tracking-wide uppercase text-xs">
      {icon}
      <span>{title}</span>
    </div>
    {children}
  </div>
);

export const RightPanel: React.FC<ControlsProps> = ({ settings, updateSettings, showTutorial, sourceImage }) => {
  const [activeTab, setActiveTab] = useState<'3d' | 'bg' | 'sketch'>('3d');

  const handleTabChange = (tab: '3d' | 'bg' | 'sketch', mode: RenderMode) => {
    setActiveTab(tab);
    updateSettings('renderMode', mode);
  };

  return (
    <div className="w-80 bg-[#141414] border-l border-neutral-800 flex flex-col h-full overflow-y-auto p-5">
      
      {/* Feature Selector Tabs */}
      <div className="flex p-1 bg-neutral-900 rounded-lg mb-6">
        <button 
          onClick={() => handleTabChange('3d', RenderMode.FULL_RENDER)}
          className={`flex-1 py-2 text-[10px] font-medium rounded-md flex flex-col items-center justify-center gap-1 transition-all ${activeTab === '3d' ? 'bg-cyan-900/40 text-cyan-100 shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          <Box size={14} />
          <span>3D View</span>
        </button>
        <button 
          onClick={() => handleTabChange('bg', RenderMode.BACKGROUND_ONLY)}
          className={`flex-1 py-2 text-[10px] font-medium rounded-md flex flex-col items-center justify-center gap-1 transition-all ${activeTab === 'bg' ? 'bg-cyan-900/40 text-cyan-100 shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          <Image size={14} />
          <span>Background</span>
        </button>
        <button 
          onClick={() => handleTabChange('sketch', RenderMode.SKETCH_RENDER)}
          className={`flex-1 py-2 text-[10px] font-medium rounded-md flex flex-col items-center justify-center gap-1 transition-all ${activeTab === 'sketch' ? 'bg-cyan-900/40 text-cyan-100 shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          <PenTool size={14} />
          <span>Sketch Color</span>
        </button>
      </div>

      {activeTab === '3d' && (
        <>
          <ControlSection title="3D View Simulator" icon={<Box size={14} />}>
            <div className="mb-4">
               <p className="text-[10px] text-neutral-500 mb-2">Adjust the camera angle reference for the AI.</p>
               <AngleSelector 
                  angle={settings.cameraAngle}
                  onChange={(angle) => updateSettings('cameraAngle', angle)}
                  sourceImage={sourceImage}
               />
            </div>
             <TutorialCard show={showTutorial}>
              The <strong>3D Simulator</strong> generates a proxy model from your image. Drag the car to rotate the view. The AI will render your design from this exact new angle while keeping the design features consistent.
            </TutorialCard>
          </ControlSection>

           <ControlSection title="Geometry Safety" icon={<ShieldCheck size={14} />}>
            <div className="mb-4">
               <div className="flex justify-between text-xs text-neutral-400 mb-2">
                 <span>Fidelity Strength</span>
                 <span>{settings.designLockStrength}%</span>
               </div>
               <input
                 type="range"
                 min={0}
                 max={100}
                 value={settings.designLockStrength}
                 onChange={(e) => updateSettings('designLockStrength', Number(e.target.value))}
                 className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
               />
            </div>
             <TutorialCard show={showTutorial}>
              High fidelity ensures the car shape matches your sketch exactly.
            </TutorialCard>
          </ControlSection>
        </>
      )}

      {activeTab === 'bg' && (
        <>
           <ControlSection title="Background Context" icon={<Layers size={14} />}>
            <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 mb-4">
              <div className="flex items-center gap-2 mb-2 text-xs text-green-400">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Subject Detected: Car
              </div>
              <p className="text-[10px] text-neutral-500">
                The AI will isolate the vehicle interior/exterior and only regenerate the environment.
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-xs text-neutral-400 mb-2 font-medium">Environment Prompt</label>
              <textarea
                value={settings.backgroundPrompt}
                onChange={(e) => updateSettings('backgroundPrompt', e.target.value)}
                placeholder="e.g. Modern concrete garage, Sunset beach road, White minimalist studio..."
                className="w-full h-24 bg-neutral-800 border border-neutral-700 rounded-lg p-3 text-xs text-neutral-200 outline-none focus:ring-1 focus:ring-cyan-500 resize-none"
              />
            </div>
            
            <TutorialCard show={showTutorial}>
              Use <strong>Background Replacement</strong> to place your car in a new context without changing the car's design or lighting significantly.
            </TutorialCard>
          </ControlSection>
        </>
      )}

      {activeTab === 'sketch' && (
         <>
          <ControlSection title="Sketch Config" icon={<Palette size={14} />}>
            
            {/* Type Selector */}
            <div className="flex bg-neutral-900 rounded p-1 mb-4">
               {['Exterior', 'Interior'].map((type) => (
                 <button
                   key={type}
                   onClick={() => updateSettings('sketchType', type)}
                   className={`flex-1 py-1.5 text-xs rounded transition-colors ${settings.sketchType === type ? 'bg-neutral-700 text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
                 >
                   {type}
                 </button>
               ))}
            </div>

            {/* Color Picker */}
            <div className="mb-4">
              <label className="block text-xs text-neutral-400 mb-2">Primary Color</label>
              <div className="flex items-center gap-3 bg-neutral-900 p-2 rounded border border-neutral-800">
                 <input 
                  type="color" 
                  value={settings.sketchColor}
                  onChange={(e) => updateSettings('sketchColor', e.target.value)}
                  className="w-8 h-8 rounded border-0 p-0 bg-transparent cursor-pointer"
                 />
                 <span className="text-xs font-mono text-neutral-300 uppercase">{settings.sketchColor}</span>
              </div>
            </div>

            {/* Material Selector */}
             <div className="mb-4">
              <label className="block text-xs text-neutral-400 mb-2">Material / Finish</label>
              <select 
                value={settings.sketchMaterial}
                onChange={(e) => updateSettings('sketchMaterial', e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 rounded p-2 outline-none focus:border-cyan-500"
              >
                {settings.sketchType === 'Exterior' ? (
                  <>
                    <option value="Metallic Paint">Metallic Paint</option>
                    <option value="Matte Finish">Matte Finish</option>
                    <option value="Pearlescent">Pearlescent</option>
                    <option value="Glossy Piano Black">Glossy Piano Black</option>
                    <option value="Two-Tone">Two-Tone</option>
                  </>
                ) : (
                  <>
                    <option value="Nappa Leather">Nappa Leather</option>
                    <option value="Alcantara / Suede">Alcantara / Suede</option>
                    <option value="Sustainable Fabric">Sustainable Fabric</option>
                    <option value="Carbon Fiber Trim">Carbon Fiber Trim</option>
                    <option value="Wood Veneer">Wood Veneer</option>
                  </>
                )}
              </select>
            </div>
            
            <TutorialCard show={showTutorial}>
              <strong>Sketch Mode</strong> keeps your original lines perfectly intact. It intelligently fills details like headlights, grilles, or dashboard screens based on the sketch context.
            </TutorialCard>
          </ControlSection>

          <ControlSection title="Geometry Safety" icon={<ShieldCheck size={14} />}>
            <div className="mb-4">
               <div className="flex justify-between text-xs text-neutral-400 mb-2">
                 <span>Line Preservation</span>
                 <span>{settings.designLockStrength}%</span>
               </div>
               <input
                 type="range"
                 min={50}
                 max={100}
                 value={settings.designLockStrength}
                 onChange={(e) => updateSettings('designLockStrength', Number(e.target.value))}
                 className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
               />
               <p className="text-[10px] text-neutral-500 mt-2">
                 Higher values ensure the AI strictly follows your pencil/pen lines.
               </p>
            </div>
          </ControlSection>
         </>
      )}

      {/* Details Section - Always Visible */}
      <ControlSection title="Detail Enhancement" icon={<Zap size={14} />}>
        <div className="mb-4">
          <div className="flex justify-between text-xs text-neutral-400 mb-2">
            <span>Detail Clarity</span>
            <span>{settings.detailSharpening}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.detailSharpening}
            onChange={(e) => updateSettings('detailSharpening', Number(e.target.value))}
            className="w-full h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>
      </ControlSection>

    </div>
  );
};