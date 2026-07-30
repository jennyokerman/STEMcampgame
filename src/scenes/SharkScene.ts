import Phaser from 'phaser';
import { TypingChallenge } from '../ui/TypingChallenge';
import {
  addDropShadow,
  addLightBeam,
  addVignette,
} from '../utils/LightingEffects';
import { getPlayerProfile, goToResult } from '../utils/gameState';
import { createSharkScenePlayer } from '../utils/playerSetup';

export class SharkScene extends Phaser.Scene {
  private typing!: TypingChallenge;
  private cookieReady = false;
  private feedUnlocked = false;
  private cookieSprite?: Phaser.GameObjects.Sprite;
  private feedPrompt?: Phaser.GameObjects.Text;
  private shark!: Phaser.GameObjects.Sprite;
  private sharkShadow!: Phaser.GameObjects.Ellipse;
  private sharkHoverTween?: Phaser.Tweens.Tween;
  private failed = false;
  private timeRemaining = 15;
  private timerText!: Phaser.GameObjects.Text;
  private timerEvent?: Phaser.Time.TimerEvent;
  private cKey?: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'SharkScene' });
  }

  create(): void {
    const profile = getPlayerProfile(this);

    this.drawUnderwaterEnvironment();

    createSharkScenePlayer(this, 120, 400, profile.character);

    // Head LEFT, tail RIGHT — shark faces the character on the left
    this.shark = this.add.sprite(720, 355, 'tex_shark').setFlipX(false).setDepth(6);

    addDropShadow(this, 120, 430, 52, 14, 4);
    this.sharkShadow = addDropShadow(this, 720, 400, 120, 22, 4);

    const bubble = this.add.graphics().setDepth(10);
    bubble.fillStyle(0xffffff, 0.95);
    bubble.fillRoundedRect(280, 100, 400, 90, 12);
    bubble.lineStyle(2, 0x1e293b, 1);
    bubble.strokeRoundedRect(280, 100, 400, 90, 12);
    bubble.fillStyle(0xffffff, 0.15);
    bubble.fillRoundedRect(288, 108, 384, 28, 8);

    this.add
      .text(480, 125, '🦈 "What is my favorite food?"', {
        fontSize: '20px',
        color: '#1e293b',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.add
      .text(480, 155, 'Type COOKIE, then press C again to feed! Wrong letter = start over.', {
        fontSize: '14px',
        color: '#475569',
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.timerText = this.add
      .text(480, 220, `${this.timeRemaining}s`, {
        fontSize: '24px',
        color: '#fbbf24',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.typing = new TypingChallenge(this, {
      word: 'cookie',
      x: 480,
      y: 280,
      resetOnWrong: true,
      onComplete: () => this.onTypedCookie(),
      onFail: () => this.fail(),
    });

    this.timerEvent = this.time.addEvent({
      delay: 1000,
      repeat: 14,
      callback: () => {
        this.timeRemaining -= 1;
        this.timerText.setText(`${this.timeRemaining}s`);
        if (this.timeRemaining <= 0) this.fail();
      },
    });

    this.cKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.C);

    // Subtle shark hover — stays in place until fed
    this.sharkHoverTween = this.tweens.add({
      targets: this.shark,
      y: 348,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private drawUnderwaterEnvironment(): void {
    const bg = this.add.graphics().setDepth(0);
    bg.fillGradientStyle(0x0ea5e9, 0x0ea5e9, 0x0c4a6e, 0x020617, 1);
    bg.fillRect(0, 0, 960, 540);

    // Caustic light patches on the seabed
    for (let i = 0; i < 6; i++) {
      const cx = 80 + i * 160;
      addLightBeam(this, cx, 0, 90, 520, 0x7dd3fc, 0.06, 1);
    }

    // Surface shimmer from above
    for (let i = 0; i < 5; i++) {
      this.add
        .ellipse(120 + i * 200, 40 + i * 8, 140, 30, 0xffffff, 0.04)
        .setDepth(1);
    }

    // Floating particles
    for (let i = 0; i < 30; i++) {
      this.add
        .circle(
          Phaser.Math.Between(0, 960),
          Phaser.Math.Between(0, 540),
          Phaser.Math.Between(1, 3),
          0xffffff,
          Phaser.Math.FloatBetween(0.15, 0.45),
        )
        .setDepth(2);
    }

    // Seabed
    const floor = this.add.graphics().setDepth(3);
    floor.fillStyle(0x0f172a, 0.6);
    floor.fillRect(0, 440, 960, 100);
    floor.fillStyle(0x1e293b, 0.4);
    floor.fillEllipse(480, 460, 900, 40);

    addVignette(this, 20);
  }

  private onTypedCookie(): void {
    this.cookieReady = true;
    this.feedUnlocked = false;
    this.timerEvent?.remove();
    this.timerText.setText('Feed time!');
    const profile = getPlayerProfile(this);

    this.cookieSprite = this.add.sprite(160, 370, 'tex_cookie').setScale(1.2).setDepth(8);

    this.add
      .text(160, 400, `${profile.name} pulls a cookie from their pocket!`, {
        fontSize: '13px',
        color: '#fde68a',
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.feedPrompt = this.add
      .text(480, 340, 'Press C again to feed the shark!', {
        fontSize: '22px',
        color: '#4ade80',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.tweens.add({
      targets: this.feedPrompt,
      alpha: 0.4,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    // The last letter of COOKIE is C — wait so that key doesn't instantly feed.
    this.time.delayedCall(500, () => {
      this.feedUnlocked = true;
    });
  }

  private fail(): void {
    if (this.failed) return;
    this.failed = true;
    this.timerEvent?.remove();
    goToResult(this, false);
  }

  update(): void {
    this.sharkShadow.setPosition(this.shark.x, this.shark.y + 42);

    if (this.failed || !this.cookieReady || !this.feedUnlocked) return;

    if (Phaser.Input.Keyboard.JustDown(this.cKey!)) {
      this.feedShark();
    }
  }

  private feedShark(): void {
    this.feedPrompt?.destroy();
    this.sharkHoverTween?.stop();

    const mouth = this.getSharkMouth();

    this.tweens.add({
      targets: this.cookieSprite,
      x: mouth.x,
      y: mouth.y,
      duration: 500,
      onComplete: () => {
        this.cookieSprite?.destroy();
        // Swim away tail-first (moves right, tail on the right side leads)
        this.tweens.add({
          targets: [this.shark, this.sharkShadow],
          x: 1150,
          duration: 1500,
          onComplete: () => {
            this.time.delayedCall(500, () => this.scene.start('SwimScene'));
          },
        });
      },
    });
  }

  /** Mouth is on the head (left side of sprite — faces the player). */
  private getSharkMouth(): { x: number; y: number } {
    const mouthOffsetX = this.shark.displayWidth * 0.42;
    return {
      x: this.shark.x - mouthOffsetX,
      y: this.shark.y + 8,
    };
  }

  shutdown(): void {
    this.sharkHoverTween?.stop();
    this.typing?.destroy();
    this.timerEvent?.remove();
  }
}
