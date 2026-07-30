import Phaser from 'phaser';

export class HeartsHud {
  private hearts: Phaser.GameObjects.Text[] = [];
  private maxLives: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    lives: number,
    maxLives = 3,
  ) {
    this.maxLives = maxLives;
    for (let i = 0; i < maxLives; i++) {
      const heart = scene.add
        .text(x + i * 32, y, '♥', {
          fontSize: '28px',
          color: i < lives ? '#ef4444' : '#334155',
        })
        .setScrollFactor(0)
        .setDepth(100);
      this.hearts.push(heart);
    }
  }

  setLives(lives: number): void {
    for (let i = 0; i < this.maxLives; i++) {
      this.hearts[i].setColor(i < lives ? '#ef4444' : '#334155');
    }
  }

  destroy(): void {
    this.hearts.forEach((h) => h.destroy());
  }
}
