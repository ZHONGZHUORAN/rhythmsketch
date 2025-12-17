import React, { useEffect, useRef, useState } from 'react';
import { DrumType, RhythmPattern } from '../types';
import { DRUM_KIT } from '../constants';
import { Play, Square, RefreshCcw } from 'lucide-react';

interface SequencerProps {
  pattern: RhythmPattern;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentTick: number; // 0-15
}

const Sequencer: React.FC<SequencerProps> = ({ pattern, isPlaying, onTogglePlay, currentTick }) => {
  
  // Create a grid of 16 steps x 9 drums
  // We only show active drums in the pattern to save space in this mobile-friendly view?
  // Or show a fixed set of main drums (Kick, Snare, HiHats)
  
  const mainDrums = [
    DrumType.HIHAT_CLOSED,
    DrumType.HIHAT_OPEN,
    DrumType.SNARE,
    DrumType.KICK,
    DrumType.TOM1,
    DrumType.FLOOR_TOM
  ];

  return (
    <div className="w-full bg-paper border-2 border-black p-4 rounded-lg shadow-sketch mb-6">
      <div className="flex justify-between items-center mb-4">
        <div>
            <h2 className="text-2xl font-bold">{pattern.name}</h2>
            <p className="text-xs text-gray-500">{pattern.difficulty} • {pattern.bpm} BPM</p>
        </div>
        <button 
            onClick={onTogglePlay}
            className={`
                flex items-center justify-center w-12 h-12 rounded-full border-2 border-black 
                transition-all duration-100
                ${isPlaying ? 'bg-black text-white' : 'bg-white text-black shadow-sketch hover:shadow-sketch-lg'}
            `}
        >
            {isPlaying ? <Square size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
        </button>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[600px]">
            {/* Header Row (Ticks) */}
            <div className="flex mb-2 pl-20">
                {Array.from({ length: 16 }).map((_, i) => (
                    <div key={i} className="flex-1 text-center text-[10px] text-gray-400 font-mono">
                        {(i % 4 === 0) ? (i/4 + 1) : '·'}
                    </div>
                ))}
            </div>

            {/* Rows */}
            {mainDrums.map((drumId) => {
                const drumInfo = DRUM_KIT.find(d => d.id === drumId);
                if (!drumInfo) return null;

                return (
                    <div key={drumId} className="flex items-center mb-2 group">
                        <div className="w-20 text-right pr-3 font-bold text-sm truncate shrink-0">
                            {drumInfo.name}
                        </div>
                        <div className="flex-1 flex gap-1 h-8 bg-gray-50/50 rounded border border-gray-200 relative">
                             {/* Playhead overlay */}
                             <div 
                                className="absolute top-0 bottom-0 w-[6.25%] bg-black/10 border-l-2 border-black transition-all duration-75 z-0"
                                style={{ left: `${(currentTick / 16) * 100}%` }}
                            ></div>

                            {Array.from({ length: 16 }).map((_, tickIndex) => {
                                const isActive = pattern.steps.some(s => s.tick === tickIndex && s.drumId === drumId);
                                const isCurrent = currentTick === tickIndex;
                                
                                return (
                                    <div 
                                        key={tickIndex}
                                        className={`
                                            flex-1 h-full border-r border-dashed border-gray-200 last:border-r-0 z-10
                                            flex items-center justify-center
                                        `}
                                    >
                                        <div className={`
                                            w-3 h-3 rounded-full transition-all duration-150
                                            ${isActive 
                                                ? (isCurrent ? 'bg-black scale-150' : 'bg-black/60') 
                                                : 'bg-transparent'}
                                        `}></div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
      </div>
      
      <p className="mt-2 text-sm italic text-gray-500 border-t border-gray-200 pt-2">
         {pattern.description}
      </p>
    </div>
  );
};

export default Sequencer;