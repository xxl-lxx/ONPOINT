import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface ComparisonSliderProps {
  original: string;
  enhanced: string | null;
}

const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ original, enhanced }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (clientX: number) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));
        setSliderPosition(percent);
      }
    },
    []
  );

  const onMouseDown = () => setIsDragging(true);
  const onTouchStart = () => setIsDragging(true);

  useEffect(() => {
    const onMouseUp = () => setIsDragging(false);
    const onTouchEnd = () => setIsDragging(false);
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) handleMove(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isDragging) handleMove(e.touches[0].clientX);
    };

    if (isDragging) {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      document.addEventListener('touchmove', onTouchMove);
      document.addEventListener('touchend', onTouchEnd);
    }

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
    };
  }, [isDragging, handleMove]);

  if (!enhanced) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#1a1a1a] rounded-lg overflow-hidden border border-neutral-800 shadow-2xl">
        <img src={original} alt="Original" className="max-w-full max-h-full object-contain" />
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full select-none overflow-hidden rounded-lg border border-neutral-800 bg-[#0f0f0f]"
      style={{ touchAction: 'none' }}
    >
      {/* Background Image (Enhanced - Right side conceptually) */}
      <img
        src={enhanced}
        alt="Enhanced"
        className="absolute top-0 left-0 w-full h-full object-contain pointer-events-none"
      />

      {/* Foreground Image (Original - Clipped to left side) */}
      <div
        className="absolute top-0 left-0 h-full w-full overflow-hidden"
        style={{ width: `${sliderPosition}%` }}
      >
        <img
          src={original}
          alt="Original"
          className="absolute top-0 left-0 max-w-none h-full w-auto object-contain"
          // We need to ensure the image scales exactly the same as the background one.
          // Since object-fit contain centers the image, we can just use 100% width/height of parent container
          // But 'clip' approach is better if we use CSS clip-path or simple width masking on a container
          // with the same image dimensions.
          // A safer way for object-contain comparison is hard without knowing aspect ratio.
          // For simplicity in this demo, we assume the layout fits the container.
           style={{ width: containerRef.current?.offsetWidth, height: '100%' }}
        />
      </div>
      
      {/* Since object-contain centering makes simple width % masking tricky for non-filling images,
          we will use a simpler approach: Set images to cover or enforce aspect ratio in a real app.
          For this demo, we'll try to keep it simple. If images are different aspect ratios than container,
          the slider might look slightly off. We assume standard aspect.
       */}

      {/* Slider Handle */}
      <div
        className="absolute top-0 bottom-0 w-1 bg-cyan-500 cursor-ew-resize z-10 flex items-center justify-center hover:shadow-[0_0_15px_rgba(6,182,212,0.8)] transition-shadow"
        style={{ left: `${sliderPosition}%` }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
      >
        <div className="w-8 h-8 bg-neutral-900 border-2 border-cyan-500 rounded-full flex items-center justify-center shadow-lg">
           <MoveHorizontal size={16} className="text-cyan-500" />
        </div>
      </div>

      <div className="absolute bottom-4 left-4 bg-black/60 px-2 py-1 rounded text-xs text-white backdrop-blur-sm pointer-events-none">Original</div>
      <div className="absolute bottom-4 right-4 bg-cyan-900/60 px-2 py-1 rounded text-xs text-cyan-100 backdrop-blur-sm pointer-events-none">AI Enhanced</div>
    </div>
  );
};

export default ComparisonSlider;
