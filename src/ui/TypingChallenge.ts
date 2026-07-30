import Phaser from 'phaser';

export interface TypingChallengeOptions {
  word: string;
  x: number;
  y: number;
  onComplete: () => void;
  onFail: () => void;
  timeLimitSec?: number;
  /** When true, a wrong key clears progress and starts the word over. */
  resetOnWrong?: boolean;
}

/**
 * On-screen typing challenge: letters light up as typed, wrong keys flash red.
 */
export class TypingChallenge {
  private scene: Phaser.Scene;
  private word: string;
  private progress = 0;
  private letterTexts: Phaser.GameObjects.Text[] = [];
  private container: Phaser.GameObjects.Container;
  private failed = false;
  private completed = false;
  private timerEvent?: Phaser.Time.TimerEvent;
  private timerText?: Phaser.GameObjects.Text;
  private onComplete: () => void;
  private onFail: () => void;
  private resetOnWrong: boolean;
  private keyHandler: (e: KeyboardEvent) => void;

  constructor(scene: Phaser.Scene, options: TypingChallengeOptions) {
    this.scene = scene;
    this.word = options.word.toLowerCase();
    this.onComplete = options.onComplete;
    this.onFail = options.onFail;
    this.resetOnWrong = options.resetOnWrong ?? true;

    this.container = scene.add.container(options.x, options.y);

    const letterSpacing = 28;
    const totalWidth = this.word.length * letterSpacing;
    const startX = -totalWidth / 2;

    for (let i = 0; i < this.word.length; i++) {
      const letter = scene.add
        .text(startX + i * letterSpacing + 14, 0, this.word[i].toUpperCase(), {
          fontFamily: 'monospace',
          fontSize: '28px',
          color: '#94a3b8',
        })
        .setOrigin(0.5);
      this.letterTexts.push(letter);
      this.container.add(letter);
    }

    if (options.timeLimitSec) {
      this.timerText = scene.add
        .text(0, 40, `${options.timeLimitSec}s`, {
          fontFamily: 'sans-serif',
          fontSize: '18px',
          color: '#fbbf24',
        })
        .setOrigin(0.5);
      this.container.add(this.timerText);

      let remaining = options.timeLimitSec;
      this.timerEvent = scene.time.addEvent({
        delay: 1000,
        repeat: options.timeLimitSec - 1,
        callback: () => {
          remaining -= 1;
          this.timerText?.setText(`${remaining}s`);
          if (remaining <= 0) {
            this.fail();
          }
        },
      });
    }

    this.keyHandler = (e: KeyboardEvent) => this.handleKey(e);
    window.addEventListener('keydown', this.keyHandler);
  }

  private handleKey(e: KeyboardEvent): void {
    if (this.failed || this.completed) return;
    if (e.key.length !== 1) return;

    const expected = this.word[this.progress];
    const typed = e.key.toLowerCase();

    if (typed === expected) {
      this.letterTexts[this.progress].setColor('#4ade80');
      this.progress += 1;
      if (this.progress >= this.word.length) {
        this.completed = true;
        this.timerEvent?.remove();
        window.removeEventListener('keydown', this.keyHandler);
        this.onComplete();
      }
    } else {
      if (this.resetOnWrong) {
        this.resetWord();
      } else {
        this.flashWrong();
      }
    }
  }

  private resetWord(): void {
    this.progress = 0;
    for (const letter of this.letterTexts) {
      letter.setColor('#ef4444');
    }
    this.scene.time.delayedCall(250, () => {
      if (!this.completed && !this.failed) {
        for (const letter of this.letterTexts) {
          letter.setColor('#94a3b8');
        }
      }
    });
  }

  private flashWrong(): void {
    const current = this.letterTexts[this.progress];
    current.setColor('#ef4444');
    this.scene.time.delayedCall(200, () => {
      if (!this.completed && !this.failed) {
        current.setColor('#94a3b8');
      }
    });
  }

  fail(): void {
    if (this.failed || this.completed) return;
    this.failed = true;
    this.timerEvent?.remove();
    window.removeEventListener('keydown', this.keyHandler);
    this.onFail();
  }

  destroy(): void {
    this.timerEvent?.remove();
    window.removeEventListener('keydown', this.keyHandler);
    this.container.destroy();
  }

  getContainer(): Phaser.GameObjects.Container {
    return this.container;
  }
}
