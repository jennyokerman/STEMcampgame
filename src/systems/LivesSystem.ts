import type { LivesConfig } from '../config/types';

/**
 * Tracks player lives/health and fires events on damage and game-over.
 */
export class LivesSystem {
  private config: LivesConfig;
  private lives: number;
  private invincible = false;

  onLivesChanged?: (lives: number) => void;
  onDamage?: (livesRemaining: number) => void;
  onGameOver?: () => void;

  constructor(config: LivesConfig) {
    this.config = config;
    this.lives = config.startingLives;
  }

  getLives(): number {
    return this.lives;
  }

  isInvincible(): boolean {
    return this.invincible;
  }

  takeDamage(amount = 1): boolean {
    if (this.invincible || this.lives <= 0) return false;

    this.lives = Math.max(0, this.lives - amount);
    this.onLivesChanged?.(this.lives);
    this.onDamage?.(this.lives);

    if (this.lives <= 0) {
      this.onGameOver?.();
      return true;
    }

    this.invincible = true;
    setTimeout(() => {
      this.invincible = false;
    }, this.config.invincibilityMs);

    return true;
  }

  reset(): void {
    this.lives = this.config.startingLives;
    this.invincible = false;
    this.onLivesChanged?.(this.lives);
  }
}
