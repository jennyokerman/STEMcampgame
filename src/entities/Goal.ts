import Phaser from 'phaser';
import type { GoalDef, ThemeConfig } from '../config/types';
import type { PhysicsSystem } from '../systems/PhysicsSystem';

export class Goal {
  readonly sprite: Phaser.GameObjects.Sprite;

  constructor(
    scene: Phaser.Scene,
    physics: PhysicsSystem,
    theme: ThemeConfig,
    def: GoalDef,
  ) {
    this.sprite = scene.add.sprite(def.x, def.y, theme.assets.goal);
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setAlpha(0.85);

    physics.enableBody(this.sprite, true);

    scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 0.7, to: 1 },
      scaleX: { from: 0.95, to: 1.05 },
      scaleY: { from: 0.95, to: 1.05 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
