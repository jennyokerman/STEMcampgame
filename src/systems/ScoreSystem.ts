import type { ScoreConfig } from '../config/types';

/**
 * Basic score tracking — stubbed for optional use.
 */
export class ScoreSystem {
  private config: ScoreConfig;
  private score = 0;

  onScoreChanged?: (score: number) => void;

  constructor(config: ScoreConfig) {
    this.config = config;
  }

  getScore(): number {
    return this.score;
  }

  isEnabled(): boolean {
    return this.config.enabled;
  }

  addCollectPoints(): void {
    if (!this.config.enabled) return;
    this.add(this.config.collectPoints);
  }

  addDefeatPoints(): void {
    if (!this.config.enabled) return;
    this.add(this.config.defeatEnemyPoints);
  }

  addSurviveBonus(): void {
    if (!this.config.enabled) return;
    this.add(this.config.surviveBonus);
  }

  add(points: number): void {
    this.score += points;
    this.onScoreChanged?.(this.score);
  }

  reset(): void {
    this.score = 0;
    this.onScoreChanged?.(this.score);
  }
}
