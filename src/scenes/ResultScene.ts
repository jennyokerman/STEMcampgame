import Phaser from 'phaser';
import { hideAllOverlays, showOverlay } from '../ui/overlay';

export class ResultScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ResultScene' });
  }

  create(): void {
    const won: boolean = this.registry.get('lastWon') ?? false;
    this.cameras.main.setBackgroundColor(won ? '#0c4a6e' : '#1c1917');
    hideAllOverlays();

    const title = won
      ? 'CONGRATULATIONS! You survived… for now.'
      : 'GAME OVER!';

    const titleColor = won ? '#4ade80' : '#ef4444';

    showOverlay(
      'gameover',
      `
      <div class="text-center text-white px-6 max-w-lg">
        <h1 id="result-title"
          class="text-3xl md:text-4xl font-bold mb-8 leading-tight"
          style="color: ${titleColor}">
          ${title}
        </h1>
        <button id="btn-restart"
          class="px-10 py-3 rounded-xl text-lg font-bold text-slate-900 bg-sky-400 hover:bg-sky-300 transition-transform hover:scale-105 active:scale-95">
          Restart
        </button>
      </div>
    `,
    );

    const titleEl = document.getElementById('result-title');
    if (titleEl) {
      let visible = true;
      setInterval(() => {
        visible = !visible;
        titleEl.style.opacity = visible ? '1' : '0.2';
      }, 500);
    }

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      hideAllOverlays();
      this.scene.start('MenuScene');
    });
  }
}
