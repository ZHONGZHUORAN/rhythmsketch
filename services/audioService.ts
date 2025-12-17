import { DRUM_KIT } from '../constants';
import { DrumType, AudioBuffers } from '../types';

class AudioService {
  private context: AudioContext | null = null;
  private buffers: AudioBuffers = {} as AudioBuffers;
  private masterGain: GainNode | null = null;

  constructor() {
    // Initialize buffers with null
    Object.values(DrumType).forEach((type) => {
      this.buffers[type as DrumType] = null;
    });
  }

  // Initialize context on first user interaction
  init() {
    if (!this.context) {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.context.createGain();
      this.masterGain.connect(this.context.destination);
      this.loadSounds();
    }
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  async loadSounds() {
    if (!this.context) return;

    const promises = DRUM_KIT.map(async (drum) => {
      try {
        const response = await fetch(drum.soundUrl);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.context!.decodeAudioData(arrayBuffer);
        this.buffers[drum.id] = audioBuffer;
      } catch (error) {
        console.error(`Failed to load sound for ${drum.name}`, error);
      }
    });

    await Promise.all(promises);
  }

  playDrum(drumId: DrumType) {
    if (!this.context || !this.buffers[drumId]) return;

    const source = this.context.createBufferSource();
    source.buffer = this.buffers[drumId];
    
    // Create a gain node for this specific sound
    const gainNode = this.context.createGain();
    gainNode.gain.value = 1.0; 

    source.connect(gainNode);
    gainNode.connect(this.masterGain!);
    
    // Very slight random pitch variation for realism
    source.playbackRate.value = 0.98 + Math.random() * 0.04; 
    
    source.start(0);
  }

  // Synthesized Metronome "Woodblock" sound
  playClick(high: boolean) {
    if (!this.context) return;
    
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    // High pitch for downbeat (beat 1), low for others
    osc.frequency.value = high ? 1200 : 800;
    osc.type = 'sine';
    
    gain.gain.setValueAtTime(0.5, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.1);
    
    osc.start(this.context.currentTime);
    osc.stop(this.context.currentTime + 0.1);
  }

  get currentTime() {
    return this.context?.currentTime || 0;
  }
}

export const audioService = new AudioService();