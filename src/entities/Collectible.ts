import Phaser from 'phaser';
import type { CollectibleDef, ThemeConfig } from '../config/types';
import type { PhysicsSystem } from '../systems/PhysicsSystem';

export class CollectibleManager {
  private group: Phaser.Physics.Arcade.Group;
  private totalCount = 0;

  constructor(
    scene: Phaser.Scene,
    physics: PhysicsSystem,
    theme: ThemeConfig,
    defs: CollectibleDef[],
  ) {
    this.group = physics.addGroup();
    this.totalCount = defs.length;

    for (const def of defs) {
      const item = scene.add.sprite(def.x, def.y, theme.assets.collectible);
      item.setOrigin(0.5, 1);
      physics.enableBody(item);
      const body = item.body as Phaser.Physics.Arcade.Body;
      body.allowGravity = false;
      body.setImmovable(true);
      this.group.add(item);

      scene.tweens.add({
        targets: item,
        y: def.y - 6,
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  getGroup(): Phaser.Physics.Arcade.Group {
    return this.group;
  }

  getRemainingCount(): number {
    return this.group.countActive(true);
  }

  getTotalCount(): number {
    return this.totalCount;
  }

  collect(item: Phaser.GameObjects.GameObject): void {
    const sprite = item as Phaser.GameObjects.Sprite;
    sprite.setActive(false).setVisible(false);
    const body = sprite.body as Phaser.Physics.Arcade.Body | null;
    if (body) body.enable = false;
  }
}
