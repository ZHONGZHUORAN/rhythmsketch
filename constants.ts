import { Drum, DrumType, RhythmPattern } from './types';

// Using reliable short links or public assets for drum sounds
const BASE_URL = 'https://raw.githubusercontent.com/RonanQuigley/drum-kit/master/sounds';

export const DRUM_KIT: Drum[] = [
  {
    id: DrumType.CRASH,
    name: 'Crash',
    key: 'r',
    soundUrl: `${BASE_URL}/crash.wav`,
    description: 'Loud, explosive sound for accents.',
  },
  {
    id: DrumType.HIHAT_OPEN,
    name: 'Open HH',
    key: 'w',
    soundUrl: `${BASE_URL}/openhat.wav`,
    description: 'Sizzling, sustained metallic sound.',
  },
  {
    id: DrumType.HIHAT_CLOSED,
    name: 'Closed HH',
    key: 'q',
    soundUrl: `${BASE_URL}/hihat.wav`,
    description: 'Short, crisp click. Keeps the pulse.',
  },
  {
    id: DrumType.TOM1,
    name: 'High Tom',
    key: 't',
    soundUrl: `${BASE_URL}/tom1.wav`,
    description: 'High pitched resonant drum.',
  },
  {
    id: DrumType.TOM2,
    name: 'Mid Tom',
    key: 'y',
    soundUrl: `${BASE_URL}/tom2.wav`,
    description: 'Medium pitched resonant drum.',
  },
  {
    id: DrumType.RIDE,
    name: 'Ride',
    key: 'u',
    soundUrl: `${BASE_URL}/ride.wav`,
    description: 'Sustained shimmering sound for steady rhythms.',
  },
  {
    id: DrumType.SNARE,
    name: 'Snare',
    key: 's',
    soundUrl: `${BASE_URL}/snare.wav`,
    description: 'Sharp, cracking sound. The backbeat.',
  },
  {
    id: DrumType.KICK,
    name: 'Kick',
    key: 'space',
    soundUrl: `${BASE_URL}/kick.wav`,
    description: 'Low, thumping bass sound. The heartbeat.',
  },
  {
    id: DrumType.FLOOR_TOM,
    name: 'Floor Tom',
    key: 'd',
    soundUrl: `${BASE_URL}/tom3.wav`,
    description: 'Deep, booming drum.',
  },
];

export const INITIAL_PATTERN: RhythmPattern = {
  name: "Basic Rock 1",
  bpm: 80,
  difficulty: "Beginner",
  description: "Standard 8th note rock beat. Kick on 1 & 3, Snare on 2 & 4.",
  timeSignature: [4, 4],
  steps: [
    { tick: 0, drumId: DrumType.HIHAT_CLOSED },
    { tick: 0, drumId: DrumType.KICK },
    { tick: 2, drumId: DrumType.HIHAT_CLOSED },
    { tick: 4, drumId: DrumType.HIHAT_CLOSED },
    { tick: 4, drumId: DrumType.SNARE },
    { tick: 6, drumId: DrumType.HIHAT_CLOSED },
    { tick: 8, drumId: DrumType.HIHAT_CLOSED },
    { tick: 8, drumId: DrumType.KICK },
    { tick: 10, drumId: DrumType.HIHAT_CLOSED },
    { tick: 12, drumId: DrumType.HIHAT_CLOSED },
    { tick: 12, drumId: DrumType.SNARE },
    { tick: 14, drumId: DrumType.HIHAT_CLOSED },
  ]
};

export const PATTERN_LIBRARY: RhythmPattern[] = [
  INITIAL_PATTERN,
  {
    name: "Disco Groove",
    bpm: 100,
    difficulty: "Beginner",
    description: "Four-on-the-floor beat common in dance music. Open Hi-Hat on off-beats.",
    timeSignature: [4, 4],
    steps: [
      { tick: 0, drumId: DrumType.KICK },
      { tick: 0, drumId: DrumType.HIHAT_CLOSED },
      { tick: 2, drumId: DrumType.HIHAT_OPEN },
      { tick: 4, drumId: DrumType.KICK },
      { tick: 4, drumId: DrumType.SNARE },
      { tick: 6, drumId: DrumType.HIHAT_OPEN },
      { tick: 8, drumId: DrumType.KICK },
      { tick: 8, drumId: DrumType.HIHAT_CLOSED },
      { tick: 10, drumId: DrumType.HIHAT_OPEN },
      { tick: 12, drumId: DrumType.KICK },
      { tick: 12, drumId: DrumType.SNARE },
      { tick: 14, drumId: DrumType.HIHAT_OPEN },
    ]
  },
  {
    name: "Classic Hip-Hop",
    bpm: 90,
    difficulty: "Intermediate",
    description: "Syncopated kick drum pattern giving it a bouncy feel.",
    timeSignature: [4, 4],
    steps: [
      { tick: 0, drumId: DrumType.HIHAT_CLOSED },
      { tick: 0, drumId: DrumType.KICK },
      { tick: 2, drumId: DrumType.HIHAT_CLOSED },
      { tick: 4, drumId: DrumType.HIHAT_CLOSED },
      { tick: 4, drumId: DrumType.SNARE },
      { tick: 6, drumId: DrumType.HIHAT_CLOSED },
      { tick: 7, drumId: DrumType.KICK },
      { tick: 8, drumId: DrumType.HIHAT_CLOSED },
      { tick: 10, drumId: DrumType.HIHAT_CLOSED },
      { tick: 10, drumId: DrumType.KICK },
      { tick: 12, drumId: DrumType.HIHAT_CLOSED },
      { tick: 12, drumId: DrumType.SNARE },
      { tick: 14, drumId: DrumType.HIHAT_CLOSED },
    ]
  },
  {
    name: "Linear Funk",
    bpm: 95,
    difficulty: "Advanced",
    description: "No two drums hit at the same time. Great for independence.",
    timeSignature: [4, 4],
    steps: [
      { tick: 0, drumId: DrumType.KICK },
      { tick: 2, drumId: DrumType.HIHAT_CLOSED },
      { tick: 4, drumId: DrumType.SNARE },
      { tick: 6, drumId: DrumType.KICK },
      { tick: 8, drumId: DrumType.KICK },
      { tick: 10, drumId: DrumType.HIHAT_CLOSED },
      { tick: 12, drumId: DrumType.SNARE },
      { tick: 14, drumId: DrumType.HIHAT_OPEN },
    ]
  }
];