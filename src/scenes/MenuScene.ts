import Phaser from 'phaser';
import { hideAllOverlays, showOverlay } from '../ui/overlay';
import type { CharacterType } from '../utils/gameState';
import { setLives, setPlayerProfile } from '../utils/gameState';

export class MenuScene extends Phaser.Scene {
  private selectedCharacter: CharacterType = 'girl';

  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0f172a');
    hideAllOverlays();

    showOverlay(
      'menu',
      `
      <div class="text-center text-white px-6 max-w-2xl">
        <h1 class="text-4xl md:text-5xl font-bold mb-2 text-sky-400">
          Survive Everything
        </h1>
        <p class="text-slate-400 mb-6">Fight. Fall. Feed the shark. Swim for your life.</p>

        <div class="mb-4">
          <label class="block text-slate-300 text-sm mb-2">Your character name</label>
          <input id="player-name" type="text" maxlength="16" placeholder="Enter your name"
            class="w-full max-w-xs mx-auto px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-white text-center focus:outline-none focus:border-sky-400" />
        </div>

        <p class="text-slate-300 mb-3 text-sm">Pick your character</p>
        <div class="flex justify-center gap-4 mb-6">
          <button id="pick-girl"
            class="char-btn px-5 py-4 rounded-xl border-2 border-sky-400 bg-slate-800/80 transition-transform hover:scale-105">
            <div class="text-4xl mb-1">👧</div>
            <div class="text-sm font-semibold">Girl</div>
            <div class="text-xs text-slate-400">Curly hair</div>
          </button>
          <button id="pick-boy"
            class="char-btn px-5 py-4 rounded-xl border-2 border-slate-600 bg-slate-800/80 transition-transform hover:scale-105">
            <div class="text-4xl mb-1">🧢</div>
            <div class="text-sm font-semibold">Boy</div>
            <div class="text-xs text-slate-400">Camo &amp; cap</div>
          </button>
        </div>

        <button id="btn-start"
          class="px-10 py-3 rounded-xl text-lg font-bold text-slate-900 bg-sky-400 hover:bg-sky-300 transition-transform hover:scale-105 active:scale-95">
          START
        </button>

        <p class="mt-6 text-slate-500 text-xs max-w-md mx-auto">
          Airplane: arrows + SPACE shoot + A kick &bull;
          Type words fast &bull;
          Swim to the island!
        </p>
      </div>
    `,
    );

    this.highlightSelection();

    document.getElementById('pick-girl')?.addEventListener('click', () => {
      this.selectedCharacter = 'girl';
      this.highlightSelection();
    });

    document.getElementById('pick-boy')?.addEventListener('click', () => {
      this.selectedCharacter = 'boy';
      this.highlightSelection();
    });

    document.getElementById('btn-start')?.addEventListener('click', () => {
      const nameInput = document.getElementById('player-name') as HTMLInputElement;
      const name = nameInput?.value.trim() || 'Survivor';

      setPlayerProfile(this, { name, character: this.selectedCharacter });
      setLives(this, 3);
      hideAllOverlays();
      this.scene.start('AirplaneScene');
    });
  }

  private highlightSelection(): void {
    const girlBtn = document.getElementById('pick-girl');
    const boyBtn = document.getElementById('pick-boy');
    if (!girlBtn || !boyBtn) return;

    if (this.selectedCharacter === 'girl') {
      girlBtn.className =
        'char-btn px-5 py-4 rounded-xl border-2 border-sky-400 bg-sky-900/40 transition-transform hover:scale-105';
      boyBtn.className =
        'char-btn px-5 py-4 rounded-xl border-2 border-slate-600 bg-slate-800/80 transition-transform hover:scale-105';
    } else {
      boyBtn.className =
        'char-btn px-5 py-4 rounded-xl border-2 border-sky-400 bg-sky-900/40 transition-transform hover:scale-105';
      girlBtn.className =
        'char-btn px-5 py-4 rounded-xl border-2 border-slate-600 bg-slate-800/80 transition-transform hover:scale-105';
    }
  }
}
