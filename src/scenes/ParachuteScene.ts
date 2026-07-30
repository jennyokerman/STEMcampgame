import Phaser from 'phaser';
import { TypingChallenge } from '../ui/TypingChallenge';
import { getPlayerProfile, goToResult } from '../utils/gameState';
import { createParachutePlayer } from '../utils/playerSetup';

export class ParachuteScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private parachute?: Phaser.GameObjects.Sprite;
  private typing!: TypingChallenge;
  private fallSpeed = 19.5;
  private hasParachute = false;
  private waterY = 470;
  private promptText!: Phaser.GameObjects.Text;
  private failed = false;

  constructor() {
    super({ key: 'ParachuteScene' });
  }

  create(): void {
    const profile = getPlayerProfile(this);
    this.failed = false;
    this.hasParachute = false;
    this.fallSpeed = 19.5;

    this.add.rectangle(480, 270, 960, 540, 0x7dd3fc);
    for (let i = 0; i < 5; i++) {
      this.add.ellipse(150 + i * 180, 80 + i * 30, 120, 40, 0xffffff, 0.7);
    }
    this.add.rectangle(480, 520, 960, 80, 0x1d4ed8);

    this.player = createParachutePlayer(this, 480, 80, profile.character);

    this.promptText = this.add
      .text(480, 30, 'Type PARACHUTE before you hit the water!', {
        fontSize: '18px',
        color: '#1e3a5f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.typing = new TypingChallenge(this, {
      word: 'parachute',
      x: 480,
      y: 460,
      timeLimitSec: 20,
      resetOnWrong: true,
      onComplete: () => this.deployParachute(),
      onFail: () => this.gameOver(),
    });

    this.add
      .text(480, 510, '20 seconds! Wrong letter = start over. Hit water = GAME OVER', {
        fontSize: '14px',
        color: '#1e40af',
      })
      .setOrigin(0.5);
  }

  private deployParachute(): void {
    if (this.hasParachute || this.failed) return;
    this.hasParachute = true;
    this.fallSpeed = 18;
    this.promptText.setText('Parachute deployed!');

    this.parachute = this.add.sprite(this.player.x, this.player.y - 40, 'tex_parachute');
    this.parachute.setDepth(4);

    this.time.delayedCall(3500, () => {
      if (!this.failed) {
        this.scene.start('SharkScene');
      }
    });
  }

  private gameOver(): void {
    if (this.failed) return;
    this.failed = true;
    this.fallSpeed = 0;
    goToResult(this, false);
  }

  update(): void {
    if (this.failed) return;

    const dt = this.game.loop.delta / 1000;
    this.player.y += this.fallSpeed * dt;

    if (this.parachute) {
      this.parachute.setPosition(this.player.x, this.player.y - 40);
    }

    if (!this.hasParachute && this.player.y >= this.waterY) {
      this.typing.destroy();
      this.gameOver();
    }
  }

  shutdown(): void {
    this.typing?.destroy();
  }
}
