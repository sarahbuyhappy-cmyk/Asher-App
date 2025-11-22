class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  // Initialize AudioContext (must be called after user interaction)
  public init(): void {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3; // Master volume
      this.masterGain.connect(this.ctx.destination);
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playTone(frequency: number, duration: number = 1): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'sine'; // Sine wave for pure, gentle tone
    osc.frequency.value = frequency;

    // Connect Oscillator -> Local Gain -> Master Gain
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    const now = this.ctx.currentTime;

    // Envelope for soft start and end (avoid clicking)
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(1, now + 0.05); // Attack
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration); // Decay

    osc.start(now);
    osc.stop(now + duration);
  }

  public playSuccessChord(): void {
    // C Major Arpeggio (C4 - E4 - G4)
    this.playTone(261.63, 0.4);
    setTimeout(() => this.playTone(329.63, 0.4), 200);
    setTimeout(() => this.playTone(392.00, 0.8), 400);
  }

  public playErrorSound(): void {
    // Low frequency gentle thud
    if (!this.ctx || !this.masterGain) return;
    
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.5);
    
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    gainNode.gain.setValueAtTime(0, this.ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, this.ctx.currentTime + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }
}

export const audioService = new AudioService();