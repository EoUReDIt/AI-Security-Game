import {
  AudioNarrationService,
  AudioNarrationState,
  NarrationClip,
  NarrationRate,
} from '../types/game';
import { NARRATION_CLIPS } from '../data/narration';
import { ACRONYMS } from '../data/acronyms';

/**
 * Decoupled AudioNarrationService.
 * Plays pre-rendered audiobook `.mp3/.ogg` files when `clip.audioUrl` is supplied,
 * and seamlessly falls back to browser Web Speech API (`speechSynthesis`) otherwise.
 */
class PixelGuardAudioService implements AudioNarrationService {
  private state: AudioNarrationState = {
    isSpeaking: false,
    isPaused: false,
    activeClipId: null,
    activeHighlightId: null,
    activeText: null,
    rate: 1.0,
    autoRead: true,
  };

  private listeners = new Set<(state: AudioNarrationState) => void>();
  private currentAudioEl: HTMLAudioElement | null = null;
  private lastSpokenClipId: string | null = null;
  private lastSpokenText: string | null = null;
  private lastHighlightId: string | null = null;
  private speechFallbackTimer: number | null = null;

  private notify() {
    const snapshot = { ...this.state };
    this.listeners.forEach((cb) => cb(snapshot));
  }

  private resolveClip(clipId: string): NarrationClip | null {
    if (NARRATION_CLIPS[clipId]) {
      return NARRATION_CLIPS[clipId];
    }
    // Check acronym clips dynamically
    const acronymMatch = Object.values(ACRONYMS).find((a) => a.ttsClipId === clipId);
    if (acronymMatch) {
      return {
        id: clipId,
        text: `${acronymMatch.term}, ${acronymMatch.expansion}. ${acronymMatch.analogy}`,
        highlightTargetId: 'glossary-popover',
      };
    }
    return null;
  }

  public getState(): AudioNarrationState {
    return { ...this.state };
  }

  public subscribe(listener: (state: AudioNarrationState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public setRate(rate: NarrationRate): void {
    this.state.rate = rate;
    if (this.currentAudioEl) {
      this.currentAudioEl.playbackRate = rate;
    }
    this.notify();
  }

  public setAutoRead(enabled: boolean): void {
    this.state.autoRead = enabled;
    this.notify();
  }

  public stop(): void {
    if (this.speechFallbackTimer !== null) {
      window.clearTimeout(this.speechFallbackTimer);
      this.speechFallbackTimer = null;
    }
    if (this.currentAudioEl) {
      this.currentAudioEl.pause();
      this.currentAudioEl.currentTime = 0;
      this.currentAudioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech synthesis cancellation errors
      }
    }
    this.state.isSpeaking = false;
    this.state.isPaused = false;
    this.state.activeClipId = null;
    this.state.activeHighlightId = null;
    this.notify();
  }

  public pause(): void {
    if (!this.state.isSpeaking || this.state.isPaused) return;
    if (this.currentAudioEl) {
      this.currentAudioEl.pause();
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Fallback: some browsers do not support pause cleanly
      }
    }
    this.state.isPaused = true;
    this.notify();
  }

  public resume(): void {
    if (!this.state.isSpeaking || !this.state.isPaused) return;
    if (this.currentAudioEl) {
      this.currentAudioEl.play().catch(() => {});
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore resume errors
      }
    }
    this.state.isPaused = false;
    this.notify();
  }

  public async replay(): Promise<void> {
    if (this.lastSpokenClipId) {
      await this.speak(this.lastSpokenClipId);
    } else if (this.lastSpokenText) {
      await this.speakText(this.lastSpokenText, this.lastHighlightId ?? undefined);
    }
  }

  public async speak(clipId: string): Promise<void> {
    const clip = this.resolveClip(clipId);
    if (!clip) return;
    this.lastSpokenClipId = clip.id;
    this.lastSpokenText = clip.text;
    this.lastHighlightId = clip.highlightTargetId ?? null;
    await this.playClip(clip);
  }

  public async speakText(text: string, highlightTargetId?: string): Promise<void> {
    this.lastSpokenClipId = null;
    this.lastSpokenText = text;
    this.lastHighlightId = highlightTargetId ?? null;
    await this.playClip({
      id: 'ad_hoc',
      text,
      highlightTargetId,
    });
  }

  private async playClip(clip: NarrationClip): Promise<void> {
    this.stop();

    this.state.isSpeaking = true;
    this.state.isPaused = false;
    this.state.activeClipId = clip.id;
    this.state.activeHighlightId = clip.highlightTargetId ?? null;
    this.state.activeText = clip.text;
    this.notify();

    // 1. Pre-rendered audiobook audio file path (when supplied)
    if (clip.audioUrl) {
      try {
        await this.playAudioFile(clip.audioUrl);
        return;
      } catch {
        // Fall through smoothly to Web Speech API
      }
    }

    // 2. Browser Web Speech API fallback
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      return new Promise<void>((resolve) => {
        try {
          const utterance = new SpeechSynthesisUtterance(clip.text);
          utterance.rate = this.state.rate;
          utterance.pitch = 1.0;

          // Prefer clear English voice when available
          const voices = window.speechSynthesis.getVoices();
          const preferred =
            voices.find((v) => v.lang.startsWith('en') && /natural|samantha|google us english|aria/i.test(v.name)) ||
            voices.find((v) => v.lang.startsWith('en'));
          if (preferred) {
            utterance.voice = preferred;
          }

          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            if (this.speechFallbackTimer !== null) {
              window.clearTimeout(this.speechFallbackTimer);
              this.speechFallbackTimer = null;
            }
            if (this.state.activeClipId === clip.id) {
              this.state.isSpeaking = false;
              this.state.isPaused = false;
              this.state.activeHighlightId = null;
              this.notify();
            }
            resolve();
          };

          utterance.onend = finish;
          utterance.onerror = finish;

          // Safety timeout in case headless or sandboxed browser silently drops speech events
          const estimatedMs = Math.max(2400, (clip.text.length * 65) / this.state.rate);
          this.speechFallbackTimer = window.setTimeout(finish, estimatedMs + 1800);

          window.speechSynthesis.speak(utterance);
        } catch {
          this.finishSilentHighlight(clip.id, clip.text.length).then(resolve);
        }
      });
    }

    // 3. Visual read-along fallback when speechSynthesis is unavailable
    await this.finishSilentHighlight(clip.id, clip.text.length);
  }

  private playAudioFile(url: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const audio = new Audio(url);
      audio.playbackRate = this.state.rate;
      this.currentAudioEl = audio;

      audio.onended = () => {
        this.currentAudioEl = null;
        this.state.isSpeaking = false;
        this.state.isPaused = false;
        this.state.activeHighlightId = null;
        this.notify();
        resolve();
      };
      audio.onerror = () => {
        this.currentAudioEl = null;
        reject(new Error('Audio file failed to play'));
      };
      audio.play().catch((err) => {
        this.currentAudioEl = null;
        reject(err);
      });
    });
  }

  private finishSilentHighlight(clipId: string, textLen: number): Promise<void> {
    return new Promise((resolve) => {
      const ms = Math.max(1800, (textLen * 55) / this.state.rate);
      this.speechFallbackTimer = window.setTimeout(() => {
        if (this.state.activeClipId === clipId) {
          this.state.isSpeaking = false;
          this.state.isPaused = false;
          this.state.activeHighlightId = null;
          this.notify();
        }
        resolve();
      }, ms);
    });
  }
}

export const audioService: AudioNarrationService = new PixelGuardAudioService();
