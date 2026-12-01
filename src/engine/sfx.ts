/**
 * Lightweight 16-bit procedural Web Audio API sound effects synthesizer.
 * Zero external audio dependencies; respects mute toggle cleanly.
 */
class RetroSfxEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delaySec = 0,
    slideToFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playSnap() {
    this.playTone(392, 0.06, 'triangle', 0.09, 0, 587);
    this.playTone(784, 0.07, 'square', 0.035, 0.045);
  }

  public playRemove() {
    this.playTone(440, 0.07, 'triangle', 0.07, 0, 260);
  }

  public playClick() {
    this.playTone(520, 0.04, 'sine', 0.05, 0, 620);
  }

  public playPacketLaunch() {
    this.playTone(300, 0.1, 'sine', 0.045, 0, 480);
  }

  public playBlockedShield() {
    this.playTone(523.25, 0.09, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.09, 0.07);
    this.playTone(783.99, 0.16, 'sine', 0.08, 0.14);
  }

  public playAllowedChime() {
    this.playTone(587.33, 0.08, 'sine', 0.065, 0);
    this.playTone(880, 0.14, 'sine', 0.065, 0.06);
  }

  public playFalsePositiveBonk() {
    this.playTone(260, 0.12, 'sawtooth', 0.06, 0, 190);
    this.playTone(195, 0.18, 'triangle', 0.08, 0.11, 150);
  }

  public playBreachAlert() {
    this.playTone(330, 0.13, 'sawtooth', 0.065, 0, 220);
    this.playTone(246, 0.15, 'sawtooth', 0.065, 0.12, 165);
    this.playTone(174, 0.22, 'square', 0.045, 0.24, 120);
  }

  public playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 3 ? 0.32 : 0.11, 'triangle', 0.09, idx * 0.095);
    });
  }
}

export const sfx = new RetroSfxEngine();
