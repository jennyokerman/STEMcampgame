import Phaser from 'phaser';
import type { PlatformDef, ThemeConfig } from '../config/types';
import type { PhysicsSystem } from '../systems/PhysicsSystem';

export class LevelBuilder {
  readonly staticGroup: Phaser.Physics.Arcade.StaticGroup;

  constructor(
    scene: Phaser.Scene,
    physics: PhysicsSystem,
    theme: ThemeConfig,
    platforms: PlatformDef[],
  ) {
    this.staticGroup = physics.addStaticGroup();

    for (const platform of platforms) {
      const isGround = platform.y >= scene.registry.get('worldHeight') - theme.sizes.ground.height;
      const texture = isGround ? theme.assets.ground : theme.assets.platform;
      const tile = scene.add.tileSprite(
        platform.x + platform.width / 2,
        platform.y + platform.height / 2,
        platform.width,
        platform.height,
        texture,
      );
      this.staticGroup.add(tile);
    }
  }
}
