import React, { useEffect, useState, useRef, useCallback } from 'react';
import { DrumType, RhythmPattern, ScoreFeedback } from './types';
import { DRUM_KIT, INITIAL_PATTERN, PATTERN_LIBRARY } from './constants';
import { audioService } from './services/audioService';
import { generatePattern, explainDrumConcept } from './services/geminiService';
import DrumPad from './components/DrumPad';
import Sequencer from './components/Sequencer';
import { Music, Sparkles, HelpCircle, Loader2, Trophy, Flame } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [activeDrums, setActiveDrums] = useState<Set<string>>(new Set());
  const [currentPattern, setCurrentPattern] = useState<RhythmPattern>(INITIAL_PATTERN);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTick, setCurrentTick] = useState(0); // 0-15
  const [isLoading, setIsLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [activeTab, setActiveTab] = useState<'practice' | 'generate' | 'learn'>('practice');
  const [explanation, setExplanation] = useState<string | null>(null);
  
  // Metronome & Scoring State
  const [isMetronomeOn, setIsMetronomeOn] = useState(true);
  const [feedback, setFeedback] = useState<ScoreFeedback>({ 
    text: "Start Playing!", type: 'idle', combo: 0, score: 0 
  });
  
  // Track notes already hit in the current tick to avoid double scoring
  const hitNotesRef = useRef<Set<string>>(new Set());

  // Interval reference
  const timerRef = useRef<number | null>(null);

  const initAudio = () => {
    audioService.init();
  };

  // ----------------------
  // SCORING LOGIC
  // ----------------------
  const handleHitAssessment = useCallback((drumId: string) => {
    if (!isPlaying) return;

    // Check if there is a note for this drum at currentTick
    // We allow a "grace window" roughly equal to the tick duration
    // Since we use setInterval, we align checks to the `currentTick` state.
    
    const requiredSteps = currentPattern.steps.filter(s => s.tick === currentTick && s.drumId === drumId);
    
    if (requiredSteps.length > 0) {
      if (hitNotesRef.current.has(drumId)) return; // Already hit this tick

      hitNotesRef.current.add(drumId);
      
      setFeedback(prev => ({
        text: "Perfect!",
        type: 'perfect',
        combo: prev.combo + 1,
        score: prev.score + 100 + (prev.combo * 10)
      }));
    } else {
       // Hit when no note was expected (optional: punish score?)
       // For a learning app, maybe just say "Good" if it's on beat but wrong drum? 
       // For now, let's reset combo if completely off-rhythm.
       // Simplifying: If no note at all at this tick for ANY drum, maybe off-beat.
       // Let's keep it lenient. Only reset if clearly wrong.
       setFeedback(prev => ({
         ...prev,
         text: "Miss",
         type: 'miss',
         combo: 0
       }));
    }
  }, [isPlaying, currentPattern, currentTick]);

  // ----------------------
  // PLAYBACK & INPUT
  // ----------------------
  const playDrum = useCallback((drumId: string) => {
    initAudio();
    audioService.playDrum(drumId as DrumType);
    
    // Score check
    handleHitAssessment(drumId);

    // Visual feedback
    setActiveDrums(prev => {
        const newSet = new Set(prev);
        newSet.add(drumId);
        return newSet;
    });

    setTimeout(() => {
        setActiveDrums(prev => {
            const newSet = new Set(prev);
            newSet.delete(drumId);
            return newSet;
        });
    }, 100);
  }, [handleHitAssessment]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      const key = e.key.toLowerCase();
      const drum = DRUM_KIT.find(d => 
        d.key === key || (d.key === 'space' && e.code === 'Space')
      );
      if (drum) {
        e.preventDefault();
        playDrum(drum.id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playDrum]);

  // ----------------------
  // SEQUENCER LOOP
  // ----------------------
  useEffect(() => {
    if (isPlaying) {
      const msPerBeat = 60000 / currentPattern.bpm;
      const msPerTick = msPerBeat / 4; // 16th notes

      timerRef.current = window.setInterval(() => {
        setCurrentTick(prevTick => {
          const nextTick = (prevTick + 1) % 16;
          
          // Reset hit tracker for the new tick
          hitNotesRef.current.clear();
          
          // 1. Play Pattern Notes
          const stepsToPlay = currentPattern.steps.filter(s => s.tick === nextTick);
          stepsToPlay.forEach(step => {
            audioService.playDrum(step.drumId);
            // Visual trigger for sequencer playback
            setActiveDrums(prev => new Set(prev).add(step.drumId));
            setTimeout(() => setActiveDrums(prev => {
                const n = new Set(prev);
                n.delete(step.drumId);
                return n;
            }), 100);
          });

          // 2. Play Metronome
          if (isMetronomeOn && nextTick % 4 === 0) {
            // Beat 1 (nextTick 0) is high pitch, others low
            audioService.playClick(nextTick === 0);
          }
          
          return nextTick;
        });
      }, msPerTick);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCurrentTick(0);
      setFeedback(prev => ({ ...prev, type: 'idle', text: "Ready?" }));
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentPattern, isMetronomeOn]);


  // ----------------------
  // HANDLERS
  // ----------------------
  const handleGeneratePattern = async () => {
    if (!aiPrompt.trim()) return;
    setIsLoading(true);
    try {
      const newPattern = await generatePattern(aiPrompt);
      setCurrentPattern(newPattern);
      setActiveTab('practice');
      setIsPlaying(false);
    } catch (error) {
      console.error(error);
      alert("Failed to generate pattern. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLearnDrum = async (drumName: string) => {
    setIsLoading(true);
    try {
      const text = await explainDrumConcept(drumName);
      setExplanation(text);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePatternChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = PATTERN_LIBRARY.find(p => p.name === e.target.value);
    if (selected) {
        setCurrentPattern(selected);
        setIsPlaying(false);
        setFeedback({ text: "New Track!", type: 'idle', combo: 0, score: 0 });
    }
  };

  // ----------------------
  // UI RENDER
  // ----------------------
  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-8 font-sans" onClick={initAudio}>
      
      {/* Header */}
      <header className="w-full max-w-4xl flex justify-between items-center mb-6 border-b-2 border-black pb-4">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tighter flex items-center gap-2">
            <Music className="w-8 h-8" />
            Rhythm Sketch
        </h1>
        <div className="hidden sm:block text-sm font-bold border-2 border-black px-3 py-1 rounded-full shadow-sketch-sm bg-white">
            Keys: Space(Kick), S(Snare), Q(Hat)
        </div>
      </header>

      <main className="w-full max-w-4xl flex flex-col gap-6">
        
        {/* Navigation Tabs */}
        <div className="flex gap-4 border-b border-gray-300 pb-1 overflow-x-auto">
            <button 
                onClick={() => setActiveTab('practice')}
                className={`pb-2 px-2 font-bold transition-colors whitespace-nowrap ${activeTab === 'practice' ? 'border-b-4 border-black' : 'text-gray-400 hover:text-black'}`}
            >
                Practice Arena
            </button>
            <button 
                onClick={() => setActiveTab('generate')}
                className={`pb-2 px-2 font-bold transition-colors whitespace-nowrap ${activeTab === 'generate' ? 'border-b-4 border-black' : 'text-gray-400 hover:text-black'}`}
            >
                AI Composer
            </button>
            <button 
                onClick={() => setActiveTab('learn')}
                className={`pb-2 px-2 font-bold transition-colors whitespace-nowrap ${activeTab === 'learn' ? 'border-b-4 border-black' : 'text-gray-400 hover:text-black'}`}
            >
                Knowledge
            </button>
        </div>

        {activeTab === 'practice' && (
            <>
                {/* Control Panel */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-end sm:items-center bg-white border-2 border-black p-4 rounded-lg shadow-sketch-sm">
                    <div className="flex flex-col gap-1 w-full sm:w-auto">
                        <label className="text-xs font-bold text-gray-500 uppercase">Select Rhythm</label>
                        <select 
                            className="bg-transparent font-bold text-lg outline-none cursor-pointer hover:underline w-full"
                            value={currentPattern.name}
                            onChange={handlePatternChange}
                        >
                            {PATTERN_LIBRARY.map(p => (
                                <option key={p.name} value={p.name}>{p.name} ({p.bpm} BPM)</option>
                            ))}
                            {/* If current pattern is custom AI generated */}
                            {!PATTERN_LIBRARY.find(p => p.name === currentPattern.name) && (
                                <option value={currentPattern.name}>{currentPattern.name} (Custom)</option>
                            )}
                        </select>
                    </div>

                    <div className="flex items-center gap-4">
                         <div className="flex items-center gap-2 mr-4">
                            <label className="text-sm font-bold cursor-pointer select-none flex items-center gap-2">
                                <input 
                                    type="checkbox" 
                                    checked={isMetronomeOn} 
                                    onChange={(e) => setIsMetronomeOn(e.target.checked)}
                                    className="accent-black w-4 h-4"
                                />
                                Metronome
                            </label>
                         </div>
                         
                         {/* Score Display */}
                         <div className="flex flex-col items-end min-w-[100px]">
                            <div className="flex items-center gap-1 text-xs font-bold text-gray-500">
                                <Trophy size={12} /> SCORE
                            </div>
                            <div className="text-xl font-bold font-mono">{feedback.score.toString().padStart(5, '0')}</div>
                         </div>
                    </div>
                </div>

                {/* Feedback Monitor */}
                <div className="h-12 flex justify-center items-center relative">
                    {feedback.type !== 'idle' && (
                        <div className={`
                            text-2xl font-bold flex items-center gap-2 animate-bounce
                            ${feedback.type === 'perfect' ? 'text-green-600' : ''}
                            ${feedback.type === 'miss' ? 'text-red-500' : ''}
                        `}>
                            {feedback.type === 'perfect' && <Flame className="w-6 h-6" />}
                            {feedback.text} 
                            {feedback.combo > 1 && <span className="text-black ml-2 text-lg border-2 border-black rounded px-1 bg-white shadow-sketch-sm">x{feedback.combo}</span>}
                        </div>
                    )}
                </div>

                <Sequencer 
                    pattern={currentPattern}
                    isPlaying={isPlaying}
                    onTogglePlay={() => {
                        setIsPlaying(!isPlaying);
                        if (!isPlaying) initAudio(); // Ensure context is ready
                    }}
                    currentTick={currentTick}
                />
                
                {/* Drum Pad Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 justify-items-center">
                    {DRUM_KIT.map((drum) => (
                        <DrumPad 
                            key={drum.id}
                            drum={drum}
                            onPlay={playDrum}
                            isActive={activeDrums.has(drum.id)}
                        />
                    ))}
                </div>
            </>
        )}

        {activeTab === 'generate' && (
             <div className="bg-paper border-2 border-black p-6 rounded-lg shadow-sketch">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <Sparkles className="w-6 h-6" /> Generate a Beat
                </h2>
                <p className="mb-4 text-gray-700">Describe a rhythm you want to learn (e.g., "Slow Jazz Swing", "90s Boom Bap Hip Hop").</p>
                
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="e.g. A fast drum & bass beat"
                        className="flex-1 border-2 border-black p-3 rounded font-bold outline-none focus:shadow-sketch transition-all"
                        disabled={isLoading}
                    />
                    <button 
                        onClick={handleGeneratePattern}
                        disabled={isLoading || !aiPrompt}
                        className="bg-black text-white font-bold px-6 py-3 rounded border-2 border-black hover:bg-white hover:text-black transition-all shadow-sketch active:shadow-none active:translate-x-1 active:translate-y-1 disabled:opacity-50"
                    >
                        {isLoading ? <Loader2 className="animate-spin" /> : "Create"}
                    </button>
                </div>
             </div>
        )}

        {activeTab === 'learn' && (
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-paper border-2 border-black p-6 rounded-lg shadow-sketch">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <HelpCircle className="w-5 h-5" /> Drum Encyclopedia
                    </h2>
                    <div className="space-y-2">
                        {DRUM_KIT.map(drum => (
                            <button 
                                key={drum.id}
                                onClick={() => handleLearnDrum(drum.name)}
                                className="block w-full text-left px-4 py-2 border border-gray-200 hover:border-black hover:bg-gray-50 rounded transition-colors"
                            >
                                <span className="font-bold">{drum.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-white border-2 border-black p-6 rounded-lg relative min-h-[200px]">
                    {isLoading ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 animate-spin" />
                        </div>
                    ) : (
                        <div>
                            <h3 className="text-lg font-bold mb-2">Explanation</h3>
                            <p className="leading-relaxed text-gray-800">
                                {explanation || "Select a drum part on the left to learn about its role in the rhythm."}
                            </p>
                        </div>
                    )}
                    <div className="absolute -bottom-2 -right-2 w-full h-full border-2 border-black -z-10 rounded-lg bg-gray-100"></div>
                </div>
            </div>
        )}

      </main>

      <footer className="mt-12 text-center text-gray-400 text-sm pb-8">
        Rhythm Sketch • Built with React & Gemini
      </footer>
    </div>
  );
};

export default App;