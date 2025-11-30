import React from 'react';
import { Info } from 'lucide-react';

interface TutorialCardProps {
  children: React.ReactNode;
  show: boolean;
  className?: string;
}

export const TutorialCard: React.FC<TutorialCardProps> = ({ children, show, className = '' }) => {
  if (!show) return null;
  return (
    <div className={`mt-2 p-3 bg-cyan-950/40 border border-cyan-500/50 rounded-lg text-xs text-cyan-100 flex gap-2 items-start animate-in fade-in slide-in-from-top-2 ${className}`}>
      <Info size={14} className="mt-0.5 shrink-0 text-cyan-400" />
      <div className="leading-relaxed opacity-90">{children}</div>
    </div>
  );
};