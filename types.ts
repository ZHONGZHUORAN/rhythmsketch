export enum DrumType {
  KICK = 'kick',
  SNARE = 'snare',
  HIHAT_CLOSED = 'hihat_closed',
  HIHAT_OPEN = 'hihat_open',
  TOM1 = 'tom1',
  TOM2 = 'tom2',
  FLOOR_TOM = 'floor_tom',
  CRASH = 'crash',
  RIDE = 'ride',
}

export interface Drum {
  id: DrumType;
  name: string;
  key: string; // Keyboard key
  soundUrl: string;
  description: string;
  icon?: string;
}

export interface SequencerStep {
  tick: number; // 0-15 for a 16-step bar
  drumId: DrumType;
}

export interface RhythmPattern {
  name: string;
  bpm: number;
  steps: SequencerStep[]; // Array of active steps
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeSignature?: [number, number]; // e.g. [4, 4]
}

export type AudioBuffers = Record<DrumType, AudioBuffer | null>;

export interface ScoreFeedback {
  text: string;
  type: 'perfect' | 'good' | 'miss' | 'idle';
  combo: number;
  score: number;
}