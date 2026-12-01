"use client";

import { ROTATION_TRACKS } from "@/data/portfolio";
import { audioEngine } from "./audioEngine";

export interface MusicPlayerState {
  isPlaying: boolean;
  trackIndex: number;
  currentTime: number;
  duration: number;
  muted: boolean;
}

type Listener = (state: MusicPlayerState) => void;

class RealMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private trackIndex = 0;
  private isPlaying = false;
  private muted = false;
  private currentTime = 0;
  private duration = 0;
  private listeners = new Set<Listener>();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audio) {
      this.audio = new Audio(ROTATION_TRACKS[this.trackIndex].audioSrc);
      this.audio.preload = "metadata";
      this.audio.volume = 0.78;
      this.audio.muted = this.muted;

      this.audio.addEventListener("timeupdate", () => {
        if (!this.audio) return;
        this.currentTime = this.audio.currentTime;
        this.duration = Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
        this.emit();
      });

      this.audio.addEventListener("loadedmetadata", () => {
        if (!this.audio) return;
        this.duration = Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
        this.emit();
      });

      this.audio.addEventListener("ended", () => {
        // Auto-advance through the 2 AM rotation tape
        const nextIdx = (this.trackIndex + 1) % ROTATION_TRACKS.length;
        this.selectTrack(nextIdx, true);
      });

      this.audio.addEventListener("play", () => {
        this.isPlaying = true;
        this.emit();
      });

      this.audio.addEventListener("pause", () => {
        this.isPlaying = false;
        this.emit();
      });
    }
    return this.audio;
  }

  public getState(): MusicPlayerState {
    return {
      isPlaying: this.isPlaying,
      trackIndex: this.trackIndex,
      currentTime: this.currentTime,
      duration: this.duration,
      muted: this.muted,
    };
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getState();
    this.listeners.forEach((l) => l(snap));
  }

  public togglePlay(): boolean {
    const audio = this.ensureAudio();
    if (!audio) return false;

    if (this.isPlaying) {
      audio.pause();
      audioEngine.playMechanicalClick(true);
      return false;
    } else {
      audioEngine.playMechanicalClick(false);
      void audio.play().catch(() => {
        // Ignore autoplay promise rejection if blocked
      });
      return true;
    }
  }

  public selectTrack(index: number, autoPlay = true): void {
    const clamped = ((index % ROTATION_TRACKS.length) + ROTATION_TRACKS.length) % ROTATION_TRACKS.length;
    const audio = this.ensureAudio();
    if (!audio) return;

    const changed = clamped !== this.trackIndex;
    this.trackIndex = clamped;
    if (changed || !audio.src.endsWith(ROTATION_TRACKS[clamped].audioSrc)) {
      audio.src = ROTATION_TRACKS[clamped].audioSrc;
      audio.currentTime = 0;
      this.currentTime = 0;
      this.duration = 0;
    }

    if (autoPlay) {
      audioEngine.playMechanicalClick(false);
      void audio.play().catch(() => {});
    }
    this.emit();
  }

  public nextTrack(): void {
    this.selectTrack(this.trackIndex + 1, true);
  }

  public prevTrack(): void {
    this.selectTrack(this.trackIndex - 1, true);
  }

  public seek(ratio: number): void {
    const audio = this.ensureAudio();
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = Math.max(0, Math.min(1, ratio)) * audio.duration;
    this.currentTime = audio.currentTime;
    this.emit();
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.audio) {
      this.audio.muted = mute;
    }
    this.emit();
  }
}

export const musicPlayer = new RealMusicPlayer();
