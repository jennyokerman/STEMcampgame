import Phaser from 'phaser';
import type { ThemeColors } from '../config/types';

/**
 * Particle bursts and tweens for gameplay feedback.
 */
export class EffectsSystem {
  private scene: Phaser.Scene;
  private colors: ThemeColors;

  constructor(scene: Phaser.Scene, colors: ThemeColors, particleTexture: string) {
    this.scene = scene;
    this.colors = colors;

    if (!scene.textures.exists(particleTexture)) {
      const gfx = scene.make.graphics({ x: 0, y: 0 });
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(4, 4, 4);
      gfx.generateTexture(particleTexture, 8, 8);
      gfx.destroy();
    }
  }

  playLand(x: number, y: number, particleTexture: string): void {
    this.burst(x, y, particleTexture, this.colors.platform, 6, 80);
  }

  playDamage(x: number, y: number, particleTexture: string): void {
    this.burst(x, y, particleTexture, this.colors.enemy, 12, 140);
    this.scene.cameras.main.shake(120, 0.004);
  }

  playCollect(x: number, y: number, particleTexture: string): void {
    this.burst(x, y, particleTexture, this.colors.collectible, 10, 120);
  }

  playWin(x: number, y: number, particleTexture: string): void {
    this.burst(x, y, particleTexture, this.colors.goal, 24, 200);
    this.burst(x, y, particleTexture, this.colors.particle, 16, 160);
  }

  tweenPop(target: Phaser.GameObjects.GameObject): void {
    this.scene.tweens.add({
      targets: target,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 100,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  tweenFadeOut(target: Phaser.GameObjects.GameObject, onComplete?: () => void): void {
    this.scene.tweens.add({
      targets: target,
      alpha: 0,
      scale: 0.5,
      duration: 250,
      ease: 'Power2',
      onComplete: () => onComplete?.(),
    });
  }

  private burst(
    x: number,
    y: number,
    texture: string,
    color: string,
    count: number,
    speed: number,
  ): void {
    const particles = this.scene.add.particles(x, y, texture, {
      speed: { min: speed * 0.4, max: speed },
      angle: { min: 0, max: 360 },
      scale: { start: 0.6, end: 0 },
      lifespan: 400,
      quantity: count,
      tint: Phaser.Display.Color.HexStringToColor(color).color,
      emitting: false,
    });

    particles.explode(count);
    this.scene.time.delayedCall(500, () => particles.destroy());
  }
}
