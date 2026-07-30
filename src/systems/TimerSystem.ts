import Phaser from 'phaser';
import type { TimerConfig } from '../config/types';

export type TimerEventCallback = (remaining: number) => void;

/**
 * Countdown or count-up timer with expiry events.
 */
export class TimerSystem {
  private config: TimerConfig;
  private elapsed = 0;
  private running = false;
  private expired = false;

  onTick?: TimerEventCallback;
  onExpire?: () => void;

  constructor(_scene: Phaser.Scene, config: TimerConfig) {
    this.config = config;
  }

  start(): void {
    if (!this.config.enabled) return;
    this.elapsed = 0;
    this.running = true;
    this.expired = false;
  }

  pause(): void {
    this.running = false;
  }

  resume(): void {
    if (!this.config.enabled || this.expired) return;
    this.running = true;
  }

  reset(): void {
    this.elapsed = 0;
    this.expired = false;
    this.running = false;
  }

  update(_time: number, delta: number): void {
    if (!this.config.enabled || !this.running || this.expired) return;

    this.elapsed += delta / 1000;

    if (this.config.mode === 'countdown') {
      const remaining = Math.max(0, this.config.duration - this.elapsed);
      this.onTick?.(remaining);

      if (remaining <= 0) {
        this.expired = true;
        this.running = false;
        this.onExpire?.();
      }
    } else {
      this.onTick?.(this.elapsed);
    }
  }

  getElapsed(): number {
    return this.elapsed;
  }

  getRemaining(): number {
    if (this.config.mode === 'countup') return this.elapsed;
    return Math.max(0, this.config.duration - this.elapsed);
  }

  isExpired(): boolean {
    return this.expired;
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
