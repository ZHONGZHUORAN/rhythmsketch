import React, { useEffect, useState } from 'react';
import { Drum } from '../types';

interface DrumPadProps {
  drum: Drum;
  onPlay: (drumId: string) => void;
  isActive: boolean; // Externally triggered (e.g., from sequencer)
}

const DrumPad: React.FC<DrumPadProps> = ({ drum, onPlay, isActive }) => {
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    if (isActive) {
      setIsPressed(true);
      const timer = setTimeout(() => setIsPressed(false), 100);
      return () => clearTimeout(timer);
    }
  }, [isActive]);

  const handleInteraction = () => {
    setIsPressed(true);
    onPlay(drum.id);
    setTimeout(() => setIsPressed(false), 100);
  };

  // Map keyboard key to specific visual styles/positions could be added here
  // For now, a generic sketchy box
  
  return (
    <div
      onMouseDown={handleInteraction}
      className={`
        relative select-none cursor-pointer transition-all duration-75
        flex flex-col items-center justify-center
        w-24 h-24 sm:w-28 sm:h-28 rounded-lg
        border-2 border-black
        bg-paper
        ${isPressed 
          ? 'translate-x-[2px] translate-y-[2px] shadow-none' 
          : 'shadow-sketch hover:-translate-y-1 hover:shadow-sketch-lg'}
      `}
    >
      <span className="text-3xl font-bold mb-1">{drum.key.toUpperCase() === 'SPACE' ? '␣' : drum.key.toUpperCase()}</span>
      <span className="text-sm font-medium text-gray-600">{drum.name}</span>
      
      {/* Decorative scribbles */}
      <div className="absolute top-1 right-1 w-2 h-2 rounded-full border border-black opacity-20"></div>
      <div className="absolute bottom-1 left-1 w-1 h-1 bg-black rounded-full opacity-20"></div>
    </div>
  );
};

export default DrumPad;