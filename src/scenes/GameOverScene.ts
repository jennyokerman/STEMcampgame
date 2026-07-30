import Phaser from 'phaser';
import { gameConfig } from '../config';
import type { GameSessionResult } from '../config/types';
import { hideAllOverlays, showOverlay } from '../ui/overlay';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  create(): void {
    const result: GameSessionResult = this.registry.get('lastResult') ?? {
      won: false,
      score: 0,
      timeElapsed: 0,
      livesRemaining: 0,
    };

    const { theme } = gameConfig;
    this.cameras.main.setBackgroundColor(theme.colors.background);
    hideAllOverlays();

    const title = result.won ? 'You Win!' : 'Game Over';
    const titleColor = result.won ? theme.colors.player : theme.colors.enemy;
    const minutes = Math.floor(result.timeElapsed / 60);
    const seconds = Math.floor(result.timeElapsed % 60);
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    showOverlay(
      'gameover',
      `
      <div class="text-center text-white px-6 max-w-md">
        <h1 class="text-4xl font-bold mb-2" style="color: ${titleColor}">${title}</h1>
        <p class="text-slate-300 mb-6">Great effort — tweak the config and try again!</p>
        <div class="bg-slate-800/80 rounded-xl p-5 mb-8 space-y-2 text-left text-sm">
          <p>Score: <strong class="float-right">${result.score}</strong></p>
          <p>Time: <strong class="float-right">${timeStr}</strong></p>
          <p>Lives left: <strong class="float-right">${result.livesRemaining}</strong></p>
        </div>
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <button id="btn-retry"
            class="px-6 py-3 rounded-xl font-semibold text-slate-900"
            style="background-color: ${theme.colors.uiAccent}">
            Play Again
          </button>
          <button id="btn-menu"
            class="px-6 py-3 rounded-xl font-semibold bg-slate-700 hover:bg-slate-600 transition-colors">
            Main Menu
          </button>
        </div>
      </div>
    `,
    );

    document.getElementById('btn-retry')?.addEventListener('click', () => {
      this.scene.start('GameScene');
    });

    document.getElementById('btn-menu')?.addEventListener('click', () => {
      this.scene.start('MenuScene');
    });
  }
}
