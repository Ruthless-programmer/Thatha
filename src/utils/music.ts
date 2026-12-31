// Joyful celebratory Web Audio API melody generator (no external audio files needed).
// Plays a warm, festive marimba + celesta + gentle pad rendition of Happy Birthday.

type NoteEvent = {
  freq: number;
  beat: number;
  duration: number;
  gain?: number;
};

const NOTE = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  F3: 174.61,
  C3: 130.81,
  G3: 196.0,
  Bb3: 233.08,
  A3: 220.0,
};

// Warm F-major celebratory arrangement (gentle, festive, timeless)
const MELODY: NoteEvent[] = [
  // "Happy birthday to you"
  { freq: NOTE.C4, beat: 0, duration: 0.7 },
  { freq: NOTE.C4, beat: 0.75, duration: 0.25 },
  { freq: NOTE.D4, beat: 1, duration: 1 },
  { freq: NOTE.C4, beat: 2, duration: 1 },
  { freq: NOTE.F4, beat: 3, duration: 1 },
  { freq: NOTE.E4, beat: 4, duration: 1.9 },

  // "Happy birthday to you"
  { freq: NOTE.C4, beat: 6, duration: 0.7 },
  { freq: NOTE.C4, beat: 6.75, duration: 0.25 },
  { freq: NOTE.D4, beat: 7, duration: 1 },
  { freq: NOTE.C4, beat: 8, duration: 1 },
  { freq: NOTE.G4, beat: 9, duration: 1 },
  { freq: NOTE.F4, beat: 10, duration: 1.9 },

  // "Happy birthday dear Thatha"
  { freq: NOTE.C4, beat: 12, duration: 0.7 },
  { freq: NOTE.C4, beat: 12.75, duration: 0.25 },
  { freq: NOTE.C5, beat: 13, duration: 1 },
  { freq: NOTE.A4, beat: 14, duration: 1 },
  { freq: NOTE.F4, beat: 15, duration: 1 },
  { freq: NOTE.E4, beat: 16, duration: 1 },
  { freq: NOTE.D4, beat: 17, duration: 1.4 },

  // "Happy birthday to you!"
  { freq: NOTE.Bb4, beat: 18.5, duration: 0.7 },
  { freq: NOTE.Bb4, beat: 19.25, duration: 0.25 },
  { freq: NOTE.A4, beat: 19.5, duration: 1 },
  { freq: NOTE.F4, beat: 20.5, duration: 1 },
  { freq: NOTE.G4, beat: 21.5, duration: 1 },
  { freq: NOTE.F4, beat: 22.5, duration: 2.3 },

  // Sparkling celebration tag
  { freq: NOTE.A4, beat: 25.0, duration: 0.45, gain: 0.65 },
  { freq: NOTE.C5, beat: 25.45, duration: 0.45, gain: 0.7 },
  { freq: NOTE.F5, beat: 25.9, duration: 1.6, gain: 0.75 },
];

const CHORDS: Array<{ freqs: number[]; beat: number; duration: number }> = [
  { freqs: [NOTE.F3, NOTE.A3, NOTE.C4], beat: 1, duration: 3 },
  { freqs: [NOTE.C3, NOTE.G3, NOTE.C4], beat: 4, duration: 3 },
  { freqs: [NOTE.C3, NOTE.G3, NOTE.Bb3], beat: 7, duration: 3 },
  { freqs: [NOTE.F3, NOTE.A3, NOTE.C4], beat: 10, duration: 3 },
  { freqs: [NOTE.F3, NOTE.A3, NOTE.C4], beat: 13, duration: 3 },
  { freqs: [NOTE.Bb3, NOTE.D4, NOTE.F4], beat: 16, duration: 3 },
  { freqs: [NOTE.F3, NOTE.A3, NOTE.C4], beat: 19.5, duration: 2 },
  { freqs: [NOTE.C3, NOTE.G3, NOTE.Bb3], beat: 21.5, duration: 1.1 },
  { freqs: [NOTE.F3, NOTE.A3, NOTE.C4, NOTE.F4], beat: 22.5, duration: 4.5 },
];

const BEAT_SECONDS = 0.44;
const LOOP_BEATS = 28.5;

class CelebrationMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private isPlaying = false;
  private scheduledNodes: AudioNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.34;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playBellNote(freq: number, startTime: number, duration: number, volume = 0.24) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = 0.22;

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + Math.max(0.18, duration * 1.15));

    osc.connect(noteGain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(startTime);
    harmonic.start(startTime);
    const end = startTime + duration * 1.2 + 0.08;
    osc.stop(end);
    harmonic.stop(end);

    this.scheduledNodes.push(osc, harmonic);
  }

  private playWarmPad(freqs: number[], startTime: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    freqs.forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.045, startTime + 0.18);
      gain.gain.linearRampToValueAtTime(0.032, startTime + duration * 0.75);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.2);
      this.scheduledNodes.push(osc);
    });
  }

  private playChimeSparkle(startTime: number) {
    const sparkleFreqs = [NOTE.C5, NOTE.F5, NOTE.A5];
    sparkleFreqs.forEach((f, idx) => {
      this.playBellNote(f, startTime + idx * 0.08, 0.55, 0.07);
    });
  }

  private schedulePhrase() {
    if (!this.isPlaying || !this.ctx) return;
    const now = this.ctx.currentTime + 0.06;

    // Gentle festive intro shimmer
    this.playChimeSparkle(now);

    MELODY.forEach((ev) => {
      this.playBellNote(ev.freq, now + ev.beat * BEAT_SECONDS, ev.duration * BEAT_SECONDS, 0.22 * (ev.gain ?? 1));
    });

    CHORDS.forEach((chord) => {
      this.playWarmPad(chord.freqs, now + chord.beat * BEAT_SECONDS, chord.duration * BEAT_SECONDS);
    });

    // Clear old stopped node refs periodically
    if (this.scheduledNodes.length > 260) {
      this.scheduledNodes = this.scheduledNodes.slice(-80);
    }

    this.loopTimer = window.setTimeout(() => {
      this.schedulePhrase();
    }, LOOP_BEATS * BEAT_SECONDS * 1000);
  }

  public async start(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
    } catch {
      return false;
    }

    if (ctx.state !== "running") {
      return false;
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.schedulePhrase();
    return true;
  }

  public pause() {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.scheduledNodes.forEach((node) => {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
      } catch {
        // already stopped
      }
    });
    this.scheduledNodes = [];
  }

  public getPlaying() {
    return this.isPlaying;
  }

  public playPeanutPop() {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running" || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = this.ctx!.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }
}

export const musicPlayer = new CelebrationMusicPlayer();
